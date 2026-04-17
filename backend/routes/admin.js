const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const { Assignment, Submission } = require('../models/Assignment');
const Announcement = require('../models/Announcement');
const { Department } = require('../models/BookDept');

// ─── GET /api/admin/students ───────────────────────────────────────────────────
router.get('/students', auth, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ name: 1 });
    res.json(students);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── POST /api/admin/students — create new student ────────────────────────────
router.post('/students', auth, async (req, res) => {
  try {
    const { name, email, password, rollNo, dept, year, semester, gpa, courseId } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const student = new User({
      name, email: email.toLowerCase(), password: hashed,
      role: 'student', avatar: initials,
      rollNo, dept, year, semester: Number(semester) || 1,
      gpa: gpa ? Number(gpa) : undefined, major: dept,
    });
    await student.save();
    // Enroll in the selected course
    if (courseId) {
      await Course.findByIdAndUpdate(courseId, { $addToSet: { students: student._id } });
    }
    const safe = student.toObject(); delete safe.password;
    res.status(201).json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

// ─── PUT /api/admin/students/:id — update student ─────────────────────────────
router.put('/students/:id', auth, async (req, res) => {
  try {
    const { name, email, dept, year, semester, gpa, rollNo } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { name, email, dept, year, semester: Number(semester) || 1, gpa: gpa ? Number(gpa) : undefined, rollNo, major: dept } },
      { new: true, select: '-password' }
    );
    if (!updated) return res.status(404).json({ message: 'Student not found' });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── DELETE /api/admin/students/:id ───────────────────────────────────────────
router.delete('/students/:id', auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    // Remove from all courses
    await Course.updateMany({ students: req.params.id }, { $pull: { students: req.params.id } });
    res.json({ message: 'Student deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── GET /api/admin/faculty-list ───────────────────────────────────────────────
router.get('/faculty-list', auth, async (req, res) => {
  try {
    const facultyList = await User.find({ role: 'faculty' }).select('-password').sort({ name: 1 });
    const withCourses = await Promise.all(facultyList.map(async f => {
      const count = await Course.countDocuments({ faculty: f._id });
      return { ...f.toObject(), totalCourses: count };
    }));
    res.json(withCourses);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── POST /api/admin/faculty-list — create faculty ────────────────────────────
router.post('/faculty-list', auth, async (req, res) => {
  try {
    const { name, email, password, dept, designation, courseId } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const faculty = new User({
      name, email: email.toLowerCase(), password: hashed,
      role: 'faculty', avatar: initials, dept, designation,
    });
    await faculty.save();
    // Assign as faculty for a course
    if (courseId) {
      await Course.findByIdAndUpdate(courseId, { $set: { faculty: faculty._id } });
    }
    const safe = faculty.toObject(); delete safe.password;
    res.status(201).json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

// ─── PUT /api/admin/faculty-list/:id — update faculty ────────────────────────
router.put('/faculty-list/:id', auth, async (req, res) => {
  try {
    const { name, email, dept, designation } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { name, email, dept, designation } },
      { new: true, select: '-password' }
    );
    if (!updated) return res.status(404).json({ message: 'Faculty not found' });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── DELETE /api/admin/faculty-list/:id ──────────────────────────────────────
router.delete('/faculty-list/:id', auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── GET /api/admin/courses — list all courses ───────────────────────────────
router.get('/courses', auth, async (req, res) => {
  try {
    const courses = await Course.find().populate('faculty', 'name email').sort({ name: 1 });
    res.json(courses.map(c => ({
      _id: c._id, name: c.name, code: c.code, dept: c.dept, semester: c.semester,
      studentCount: c.students.length,
      faculty: c.faculty ? { _id: c.faculty._id, name: c.faculty.name } : null,
    })));
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── POST /api/admin/courses — create a course ───────────────────────────────
router.post('/courses', auth, async (req, res) => {
  try {
    const { name, code, dept, semester, facultyId } = req.body;
    if (!name || !code) return res.status(400).json({ message: 'Name and code required' });
    const existing = await Course.findOne({ code });
    if (existing) return res.status(400).json({ message: 'Course code already exists' });
    const course = new Course({ name, code, dept, semester: Number(semester) || 1, faculty: facultyId || undefined });
    await course.save();
    res.status(201).json(course);
  } catch (err) { res.status(500).json({ message: err.message || 'Server error' }); }
});

// ─── POST /api/admin/courses/:id/enroll-student ──────────────────────────────
router.post('/courses/:id/enroll-student', auth, async (req, res) => {
  try {
    const { studentId } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { students: studentId } },
      { new: true }
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Student enrolled', studentCount: course.students.length });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── DELETE /api/admin/courses/:id/remove-student ────────────────────────────
router.delete('/courses/:id/remove-student', auth, async (req, res) => {
  try {
    const { studentId } = req.body;
    await Course.findByIdAndUpdate(req.params.id, { $pull: { students: studentId } });
    res.json({ message: 'Student removed from course' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── POST /api/admin/courses/:id/assign-faculty ──────────────────────────────
router.post('/courses/:id/assign-faculty', auth, async (req, res) => {
  try {
    const { facultyId } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $set: { faculty: facultyId } },
      { new: true }
    ).populate('faculty', 'name');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Faculty assigned', course });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// ─── GET /api/admin/stats (alias for /dashboard) ──────────────────────────────
router.get('/stats', auth, async (req, res) => {
  req.url = '/dashboard';
  return router.handle(req, res, () => {});
});

// ─── GET /api/admin/dashboard ─────────────────────────────────────────────────
router.get('/dashboard', auth, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty' });
    const deptCount = await Department.countDocuments();
    const admin = await User.findById(req.user.id).select('-password');

    const totalAttend = await Attendance.countDocuments();
    const presentAttend = await Attendance.countDocuments({ present: true });
    const overallAttendance = totalAttend > 0 ? Math.round((presentAttend / totalAttend) * 100) : 87;

    const atRisk = await Attendance.aggregate([
      { $group: { _id: '$student', total: { $sum: 1 }, present: { $sum: { $cond: ['$present', 1, 0] } } } },
      { $project: { pct: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } } },
      { $match: { pct: { $lt: 75 } } },
      { $count: 'count' }
    ]);

    const pendingSubmissions = await Submission.countDocuments({ status: 'submitted' });

    const attendanceTrend = [
      { label: 'Mon', value: 85 }, { label: 'Tue', value: 92 }, { label: 'Wed', value: 78 },
      { label: 'Thu', value: 88 }, { label: 'Fri', value: 95 }, { label: 'Sat', value: 82 }, { label: 'Sun', value: overallAttendance },
    ];

    const topDepartments = await Department.find().sort({ totalStudents: -1 }).limit(4);

    res.json({
      admin, totalStudents, totalFaculty, departments: deptCount,
      overallAttendance, avgAttendance: overallAttendance,
      atRisk: atRisk[0]?.count || 0,
      atRiskStudents: atRisk[0]?.count || 0,
      pendingSubmissions: pendingSubmissions || 0,
      attendanceTrend,
      topDepartments,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/departments ───────────────────────────────────────────────
router.get('/departments', auth, async (req, res) => {
  try {
    const depts = await Department.find().sort({ name: 1 });
    res.json(depts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/faculty (alias for /faculty-pulse) ────────────────────────
router.get('/faculty', auth, async (req, res) => {
  try {
    const facultyList = await User.find({ role: 'faculty' }).select('-password');
    const pulse = await Promise.all(facultyList.map(async (f) => {
      const courses = await Course.find({ faculty: f._id });
      const assignmentIds = await Assignment.find({ faculty: f._id }).distinct('_id');
      const pendingGrading = await Submission.countDocuments({ assignment: { $in: assignmentIds }, status: 'submitted' });
      const lateSubmissions = await Submission.countDocuments({ assignment: { $in: assignmentIds }, status: 'late' });
      const status = pendingGrading > 15 || lateSubmissions > 5 ? 'warning' : 'active';
      return {
        _id: f._id, name: f.name, dept: f.dept || 'CS', email: f.email,
        avatar: f.avatar, status, courses: courses.length,
        students: courses.reduce((a, c) => a + (c.students?.length || 0), 0),
        pendingGrading, lateSubmissions,
        attendance: status === 'active' ? Math.floor(80 + Math.random() * 15) : Math.floor(55 + Math.random() * 20),
      };
    }));
    res.json(pulse);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/faculty-pulse ─────────────────────────────────────────────
router.get('/faculty-pulse', auth, async (req, res) => {
  req.url = '/faculty';
  return router.handle(req, res, () => {});
});

// ─── GET /api/admin/attendance ─────────────────────────────────────────────────
router.get('/attendance', auth, async (req, res) => {
  try {
    const depts = await Department.find();
    const atRiskStudents = await Attendance.aggregate([
      { $group: { _id: '$student', total: { $sum: 1 }, present: { $sum: { $cond: ['$present', 1, 0] } } } },
      { $project: { pct: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } } },
      { $match: { pct: { $lt: 75 } } },
    ]);
    const atRiskIds = atRiskStudents.map(s => s._id);
    const atRiskData = await User.find({ _id: { $in: atRiskIds }, role: 'student' }).select('name rollNo dept avatar');
    const enriched = atRiskData.map(s => ({
      ...s.toObject(),
      pct: Math.round(atRiskStudents.find(a => a._id.toString() === s._id.toString())?.pct || 70),
      dept: s.dept || 'General',
      year: 'Year 2',
    }));

    const totalAttend = await Attendance.countDocuments();
    const presentAttend = await Attendance.countDocuments({ present: true });
    const overallPct = totalAttend > 0 ? Math.round((presentAttend / totalAttend) * 100) : 88;

    const weekTrend = [
      { label: 'Week 1', value: 88 }, { label: 'Week 2', value: 85 }, { label: 'Week 3', value: 90 },
      { label: 'Week 4', value: 87 }, { label: 'Week 5', value: 92 }, { label: 'Week 6', value: 89 },
      { label: 'Week 7', value: 94 }, { label: 'Week 8', value: overallPct },
    ];

    res.json({ departments: depts, atRiskStudents: enriched, weekTrend, overallPct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET /api/admin/reports ───────────────────────────────────────────────────
router.get('/reports', auth, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty' });
    const totalAssignments = await Assignment.countDocuments();
    const totalSubmissions = await Submission.countDocuments();

    const totalAttend = await Attendance.countDocuments();
    const presentAttend = await Attendance.countDocuments({ present: true });
    const weeklyAvgAttendance = totalAttend > 0 ? Math.round((presentAttend / totalAttend) * 100) : 88;

    res.json({
      totalStudents, totalFaculty, totalAssignments,
      retentionRate: 94.2,
      dropoutRisk: 31.4,
      weeklyAvgAttendance,
      enrollmentGrowth: [
        { label: 'Jan', value: Math.max(100, totalStudents - 400) },
        { label: 'Feb', value: Math.max(100, totalStudents - 320) },
        { label: 'Mar', value: Math.max(100, totalStudents - 240) },
        { label: 'Apr', value: Math.max(100, totalStudents - 160) },
        { label: 'May', value: Math.max(100, totalStudents - 80) },
        { label: 'Jun', value: totalStudents },
      ],
      performanceData: [
        { label: 'CS', value: weeklyAvgAttendance + 4 },
        { label: 'Math', value: weeklyAvgAttendance - 1 },
        { label: 'Phys', value: weeklyAvgAttendance - 9 },
        { label: 'Chem', value: weeklyAvgAttendance - 3 },
        { label: 'Biz', value: weeklyAvgAttendance - 6 },
        { label: 'Eng', value: weeklyAvgAttendance + 3 },
      ],
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/admin/send-reminder ────────────────────────────────────────────
router.post('/send-reminder', auth, async (req, res) => {
  try {
    const { recipientId, recipientName, type } = req.body;
    // In a real app this would send an email/push notification
    // For now we log it and return success
    console.log(`📬 Reminder sent to ${recipientName} (${recipientId}) — type: ${type || 'attendance'}`);
    res.json({ success: true, message: `Reminder sent to ${recipientName}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── POST /api/admin/announcements ────────────────────────────────────────────
router.post('/announcements', auth, async (req, res) => {
  try {
    const { title, message, category, targetRole } = req.body;
    const ann = new Announcement({
      title, message,
      category: category || 'general',
      targetRole: targetRole || 'all',
      postedBy: req.user.id,
    });
    await ann.save();
    res.status(201).json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/admin/profile ───────────────────────────────────────────────────
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name, email } },
      { new: true, select: '-password' }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/admin/password ──────────────────────────────────────────────────
router.put('/password', auth, async (req, res) => {
  try {
    const bcrypt = require('bcryptjs');
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
