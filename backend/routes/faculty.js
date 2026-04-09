const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const { Assignment, Submission } = require('../models/Assignment');
const Announcement = require('../models/Announcement');
const { Book } = require('../models/BookDept');

// GET /api/faculty/dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const faculty = await User.findById(req.user.id).select('-password');
    const courses = await Course.find({ faculty: req.user.id }).populate('students', 'name rollNo');
    const totalStudents = courses.reduce((a, c) => a + c.students.length, 0);

    const pendingGrading = await Submission.countDocuments({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') },
      status: 'submitted',
    });

    // Today's schedule (static-ish from courses)
    const schedule = courses.map((c, i) => {
      const times = ['09:00','11:00','14:00','16:00'];
      const endTimes = ['10:30','12:30','15:30','17:00'];
      const rooms = ['Lab 204','Room 301','Room 205','Faculty Room'];
      const colors = ['#2D5BFF','#8B5CF6','#10B981','#F59E0B'];
      return {
        _id: c._id,
        subject: c.name,
        time: times[i % 4],
        endTime: endTimes[i % 4],
        room: rooms[i % 4],
        color: colors[i % 4],
        students: c.students.length,
      };
    });

    // Recent submissions
    const recentSubmissions = await Submission.find({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') }
    })
      .populate('student', 'name avatar')
      .populate({ path: 'assignment', populate: { path: 'course', select: 'name' } })
      .sort({ createdAt: -1 }).limit(5);

    // Low attendance alerts
    const lowAttendanceCount = await Attendance.aggregate([
      { $match: { course: { $in: courses.map(c => c._id) } } },
      { $group: { _id: { student: '$student', course: '$course' }, total: { $sum: 1 }, present: { $sum: { $cond: ['$present', 1, 0] } } } },
      { $project: { pct: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } } },
      { $match: { pct: { $lt: 75 } } },
      { $count: 'count' }
    ]);

    res.json({
      faculty,
      courses: courses.length,
      totalStudents,
      pendingGrading,
      lowAttendance: lowAttendanceCount[0]?.count || 0,
      schedule,
      recentSubmissions: recentSubmissions.map(s => ({
        _id: s._id,
        studentName: s.student?.name || 'Unknown',
        studentAvatar: s.student?.avatar || '?',
        assignmentTitle: s.assignment?.title || '',
        course: s.assignment?.course?.name || '',
        submittedAt: s.createdAt,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/faculty/courses/:id/students — for mark attendance
router.get('/courses/:id/students', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('students', 'name rollNo avatar');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Get today's attendance
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    const todayRecords = await Attendance.find({
      course: req.params.id,
      date: { $gte: today, $lt: tomorrow }
    });

    const students = course.students.map(s => {
      const record = todayRecords.find(r => r.student.toString() === s._id.toString());
      return {
        _id: s._id,
        name: s.name,
        rollNo: s.rollNo,
        avatar: s.avatar,
        presentToday: record ? record.present : null,
      };
    });

    res.json({ course: { _id: course._id, name: course.name, code: course.code }, students });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/faculty/attendance — mark attendance
router.post('/attendance', auth, async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    const attendDate = new Date(date); attendDate.setHours(12,0,0,0);
    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, course: courseId, date: attendDate },
        update: { $set: { present: r.present, markedBy: req.user.id } },
        upsert: true
      }
    }));
    await Attendance.bulkWrite(ops);
    res.json({ message: 'Attendance saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/faculty/courses
router.get('/courses', auth, async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/faculty/assignments
router.post('/assignments', auth, async (req, res) => {
  try {
    const { title, description, courseId, deadline, maxMarks, submissionType } = req.body;
    const assignment = new Assignment({
      title, description,
      course: courseId,
      faculty: req.user.id,
      deadline: new Date(deadline),
      maxMarks,
      submissionType,
    });
    await assignment.save();
    const populated = await assignment.populate('course', 'name code');
    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/faculty/assignments
router.get('/assignments', auth, async (req, res) => {
  try {
    const assignments = await Assignment.find({ faculty: req.user.id })
      .populate('course', 'name code')
      .sort({ createdAt: -1 });

    const withCounts = await Promise.all(assignments.map(async (a) => {
      const submitted = await Submission.countDocuments({ assignment: a._id });
      const course = await Course.findById(a.course._id);
      return {
        _id: a._id,
        title: a.title,
        subject: a.course.name,
        subjectCode: a.course.code,
        deadline: new Date(a.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: a.status,
        submittedCount: submitted,
        totalStudents: course?.students.length || 0,
      };
    }));
    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/faculty/notifications
router.get('/notifications', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') }
    })
      .populate('student', 'name avatar')
      .populate({ path: 'assignment', select: 'title' })
      .sort({ createdAt: -1 }).limit(15);

    const notifications = submissions.map(s => ({
      _id: s._id,
      type: 'submission',
      icon: '📄',
      title: `${s.student?.name} submitted '${s.assignment?.title}'`,
      time: formatTime(s.createdAt),
      unread: Date.now() - new Date(s.createdAt).getTime() < 24 * 60 * 60 * 1000,
    }));
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

function formatTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hours ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

module.exports = router;
