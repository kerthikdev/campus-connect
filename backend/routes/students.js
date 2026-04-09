const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const { Assignment, Submission } = require('../models/Assignment');
const Announcement = require('../models/Announcement');
const { Book } = require('../models/BookDept');

// GET /api/student/dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const student = await User.findById(req.user.id).select('-password');
    const courses = await Course.find({ students: req.user.id }).populate('faculty', 'name');

    // Compute attendance per course
    const subjects = await Promise.all(courses.map(async (course) => {
      const total = await Attendance.countDocuments({ student: req.user.id, course: course._id });
      const attended = await Attendance.countDocuments({ student: req.user.id, course: course._id, present: true });
      const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
      return {
        _id: course._id,
        name: course.name,
        code: course.code,
        color: course.color,
        total,
        attended,
        attendance: pct,
        status: pct >= 75 ? 'safe' : pct >= 65 ? 'warning' : 'low',
      };
    }));

    // Pending assignments
    const pendingAssignments = await Assignment.find({
      course: { $in: courses.map(c => c._id) },
      deadline: { $gte: new Date() },
      status: 'active',
    }).populate('course', 'name code').sort({ deadline: 1 });

    // Check which are submitted
    const submittedIds = await Submission.find({
      student: req.user.id,
      assignment: { $in: pendingAssignments.map(a => a._id) }
    }).distinct('assignment');

    const assignmentsWithStatus = pendingAssignments.map(a => {
      const isSubmitted = submittedIds.some(id => id.toString() === a._id.toString());
      const daysLeft = Math.ceil((new Date(a.deadline) - new Date()) / (1000 * 60 * 60 * 24));
      return {
        _id: a._id,
        title: a.title,
        subject: a.course.name,
        subjectCode: a.course.code,
        deadline: new Date(a.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        daysLeft,
        status: isSubmitted ? 'submitted' : 'pending',
        priority: daysLeft <= 2 ? 'urgent' : daysLeft <= 5 ? 'high' : 'medium',
      };
    });

    const overallAttendance = subjects.length > 0
      ? Math.round(subjects.reduce((a, s) => a + s.attendance, 0) / subjects.length)
      : 0;

    res.json({
      student,
      subjects,
      assignments: assignmentsWithStatus,
      overallAttendance,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/student/attendance
router.get('/attendance', auth, async (req, res) => {
  try {
    const courses = await Course.find({ students: req.user.id });
    const subjects = await Promise.all(courses.map(async (course) => {
      const total = await Attendance.countDocuments({ student: req.user.id, course: course._id });
      const attended = await Attendance.countDocuments({ student: req.user.id, course: course._id, present: true });
      const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
      return {
        _id: course._id, name: course.name, code: course.code, color: course.color,
        total, attended, attendance: pct,
        status: pct >= 75 ? 'safe' : pct >= 65 ? 'warning' : 'low',
      };
    }));
    const overall = subjects.length > 0 ? Math.round(subjects.reduce((a, s) => a + s.attendance, 0) / subjects.length) : 0;
    res.json({ subjects, overall });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/student/assignments
router.get('/assignments', auth, async (req, res) => {
  try {
    const courses = await Course.find({ students: req.user.id });
    const assignments = await Assignment.find({ course: { $in: courses.map(c => c._id) } })
      .populate('course', 'name code').sort({ deadline: 1 });

    const submissions = await Submission.find({ student: req.user.id }).distinct('assignment');

    const result = assignments.map(a => {
      const isSubmitted = submissions.some(id => id.toString() === a._id.toString());
      const daysLeft = Math.ceil((new Date(a.deadline) - new Date()) / (1000 * 60 * 60 * 24));
      return {
        _id: a._id,
        title: a.title,
        subject: a.course.name,
        subjectCode: a.course.code,
        deadline: new Date(a.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        daysLeft: Math.max(0, daysLeft),
        status: isSubmitted ? 'submitted' : (daysLeft < 0 ? 'overdue' : 'pending'),
        priority: daysLeft <= 2 ? 'urgent' : daysLeft <= 5 ? 'high' : 'medium',
        description: a.description,
      };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/student/assignments/:id/submit
router.post('/assignments/:id/submit', auth, async (req, res) => {
  try {
    const existing = await Submission.findOne({ assignment: req.params.id, student: req.user.id });
    if (existing) return res.status(400).json({ message: 'Already submitted' });
    const submission = new Submission({ assignment: req.params.id, student: req.user.id });
    await submission.save();
    res.json({ message: 'Submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/student/announcements
router.get('/announcements', auth, async (req, res) => {
  try {
    const announcements = await Announcement.find({ targetRole: { $in: ['all', 'student'] } })
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/student/books
router.get('/books', auth, async (req, res) => {
  try {
    const books = await Book.find().populate('course', 'name code');
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
