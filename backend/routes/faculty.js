const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const { Assignment, Submission } = require('../models/Assignment');
const Announcement = require('../models/Announcement');
const Material = require('../models/Material');

// ─── GET /api/faculty/profile ─────────────────────────────────────────────────
router.get('/profile', auth, async (req, res) => {
  try {
    const faculty = await User.findById(req.user.id).select('-password');
    const courses = await Course.find({ faculty: req.user.id }).populate('students', '_id');
    const totalStudents = courses.reduce((a, c) => a + c.students.length, 0);
    const assignments = await Assignment.find({ faculty: req.user.id });
    const materials = await Material.countDocuments({ faculty: req.user.id });
    const pendingGrading = await Submission.countDocuments({
      assignment: { $in: assignments.map(a => a._id) }, status: 'submitted',
    });

    res.json({ faculty, totalStudents, totalCourses: courses.length, totalAssignments: assignments.length, materials, pendingGrading });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/dashboard ───────────────────────────────────────────────
router.get('/dashboard', auth, async (req, res) => {
  try {
    const faculty = await User.findById(req.user.id).select('-password');
    const courses = await Course.find({ faculty: req.user.id }).populate('students', 'name rollNo');
    const totalStudents = courses.reduce((a, c) => a + c.students.length, 0);

    const pendingGrading = await Submission.countDocuments({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') },
      status: 'submitted',
    });

    const times = ['09:00', '11:00', '14:00', '16:00'];
    const endTimes = ['10:30', '12:30', '15:30', '17:00'];
    const rooms = ['Lab 204', 'Room 301', 'Room 205', 'Faculty Room'];
    const colors = ['#2D5BFF', '#8B5CF6', '#10B981', '#F59E0B'];

    const schedule = courses.map((c, i) => ({
      _id: c._id, subject: c.name, time: times[i % 4], endTime: endTimes[i % 4],
      room: rooms[i % 4], color: colors[i % 4], students: c.students.length,
    }));

    const recentSubmissions = await Submission.find({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') }
    })
      .populate('student', 'name avatar')
      .populate({ path: 'assignment', populate: { path: 'course', select: 'name' } })
      .sort({ createdAt: -1 }).limit(5);

    const lowAttendanceCount = await Attendance.aggregate([
      { $match: { course: { $in: courses.map(c => c._id) } } },
      { $group: { _id: { student: '$student', course: '$course' }, total: { $sum: 1 }, present: { $sum: { $cond: ['$present', 1, 0] } } } },
      { $project: { pct: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } } },
      { $match: { pct: { $lt: 75 } } },
      { $count: 'count' }
    ]);

    res.json({
      faculty, courses: courses.length, totalStudents, pendingGrading,
      lowAttendance: lowAttendanceCount[0]?.count || 0,
      schedule,
      recentSubmissions: recentSubmissions.map(s => ({
        _id: s._id,
        studentName: s.student?.name || 'Unknown',
        studentAvatar: s.student?.avatar || '?',
        assignmentTitle: s.assignment?.title || '',
        course: s.assignment?.course?.name || '',
        submittedAt: s.createdAt,
        status: s.status,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/courses ─────────────────────────────────────────────────
router.get('/courses', auth, async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/courses/:id/students ────────────────────────────────────
router.get('/courses/:id/students', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('students', 'name rollNo avatar');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    const todayRecords = await Attendance.find({ course: req.params.id, date: { $gte: today, $lt: tomorrow } });

    const students = course.students.map(s => {
      const record = todayRecords.find(r => r.student.toString() === s._id.toString());
      return { _id: s._id, name: s.name, registerNumber: s.rollNo, avatar: s.avatar, presentToday: record ? record.present : null };
    });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/faculty/attendance ─────────────────────────────────────────────
router.post('/attendance', auth, async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    const attendDate = new Date(date); attendDate.setHours(12, 0, 0, 0);
    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, course: courseId, date: attendDate },
        update: { $set: { present: r.status === 'present', markedBy: req.user.id } },
        upsert: true,
      }
    }));
    await Attendance.bulkWrite(ops);
    res.json({ message: 'Attendance saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/assignments ─────────────────────────────────────────────
router.get('/assignments', auth, async (req, res) => {
  try {
    const assignments = await Assignment.find({ faculty: req.user.id })
      .populate('course', 'name code').sort({ createdAt: -1 });

    const withCounts = await Promise.all(assignments.map(async (a) => {
      const submitted = await Submission.countDocuments({ assignment: a._id });
      const course = await Course.findById(a.course._id);
      return {
        _id: a._id, title: a.title,
        course: { name: a.course.name, code: a.course.code },
        dueDate: a.deadline,
        deadline: new Date(a.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: a.status, priority: a.priority || 'medium',
        published: a.status === 'active',
        submissionCount: submitted, totalStudents: course?.students?.length || 0,
      };
    }));
    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/faculty/assignments ────────────────────────────────────────────
router.post('/assignments', auth, async (req, res) => {
  try {
    const { title, description, courseId, dueDate, deadline, priority } = req.body;
    // Support both 'dueDate' (from frontend form) and 'deadline'
    const deadlineDate = deadline || dueDate;
    if (!deadlineDate) return res.status(400).json({ message: 'Due date is required' });

    // Get first course if courseId not provided
    let course = courseId;
    if (!course) {
      const firstCourse = await Course.findOne({ faculty: req.user.id });
      if (!firstCourse) return res.status(400).json({ message: 'No courses found. Create a course first.' });
      course = firstCourse._id;
    }

    const assignment = new Assignment({
      title, description, course, faculty: req.user.id,
      deadline: new Date(deadlineDate), priority: priority || 'medium',
    });
    await assignment.save();
    const populated = await assignment.populate('course', 'name code');
    res.status(201).json({
      _id: populated._id, title: populated.title,
      course: { name: populated.course.name, code: populated.course.code },
      dueDate: populated.deadline,
      deadline: new Date(populated.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'active', published: true, submissionCount: 0, totalStudents: 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/materials ───────────────────────────────────────────────
router.get('/materials', auth, async (req, res) => {
  try {
    const materials = await Material.find({ faculty: req.user.id }).sort({ createdAt: -1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/faculty/materials ──────────────────────────────────────────────
router.post('/materials', auth, async (req, res) => {
  try {
    const { title, subject, description, type } = req.body;
    const material = new Material({ title, subject, description, type: type || 'PDF', faculty: req.user.id });
    await material.save();
    res.status(201).json(material);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE /api/faculty/materials/:id ───────────────────────────────────────
router.delete('/materials/:id', auth, async (req, res) => {
  try {
    const material = await Material.findOneAndDelete({ _id: req.params.id, faculty: req.user.id });
    if (!material) return res.status(404).json({ message: 'Material not found' });
    res.json({ message: 'Material deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/faculty/notifications ──────────────────────────────────────────
router.get('/notifications', auth, async (req, res) => {
  try {
    const submissions = await Submission.find({
      assignment: { $in: await Assignment.find({ faculty: req.user.id }).distinct('_id') }
    })
      .populate('student', 'name avatar')
      .populate({ path: 'assignment', select: 'title' })
      .sort({ createdAt: -1 }).limit(15);

    const notifications = submissions.map(s => ({
      _id: s._id, type: 'submission', icon: '📄',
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
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

module.exports = router;
