// require('dotenv').config();
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Course = require('../models/Course');
// const Attendance = require('../models/Attendance');
// const { Assignment, Submission } = require('../models/Assignment');
// const Announcement = require('../models/Announcement');
// const { Book, Department } = require('../models/BookDept');

// async function seed() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log('🌱 Connected to MongoDB — seeding...');

//     // Clear all
//     await Promise.all([User, Course, Attendance, Assignment, Submission, Announcement, Book, Department].map(m => m.deleteMany({})));
//     console.log('🗑️  Cleared existing data');

//     const salt = await bcrypt.genSalt(10);
//     const hashPwd = (p) => bcrypt.hash(p, salt);

//     // ---- USERS ----
//     const adminUser = await new User({
//       name: 'Dr. Julian Vance', email: 'admin@campus.edu', password: await hashPwd('admin123'),
//       role: 'admin', avatar: 'JV', adminRole: 'Dean of Academic Affairs',
//     }).save();

//     const faculty1 = await new User({
//       name: 'Dr. Aris Thorne', email: 'faculty@campus.edu', password: await hashPwd('faculty123'),
//       role: 'faculty', avatar: 'AT', dept: 'Computer Science', designation: 'Associate Professor',
//     }).save();
//     const faculty2 = await new User({
//       name: 'Prof. Rebecca Hall', email: 'rebecca@campus.edu', password: await hashPwd('faculty123'),
//       role: 'faculty', avatar: 'RH', dept: 'Mathematics', designation: 'Professor',
//     }).save();
//     const faculty3 = await new User({
//       name: 'Dr. Samuel Blake', email: 'samuel@campus.edu', password: await hashPwd('faculty123'),
//       role: 'faculty', avatar: 'SB', dept: 'Physics', designation: 'Assistant Professor',
//     }).save();
//     const faculty4 = await new User({
//       name: 'Dr. Priya Sharma', email: 'priya@campus.edu', password: await hashPwd('faculty123'),
//       role: 'faculty', avatar: 'PS', dept: 'Chemistry', designation: 'Associate Professor',
//     }).save();
//     const faculty5 = await new User({
//       name: 'Prof. Kevin Osei', email: 'kevin@campus.edu', password: await hashPwd('faculty123'),
//       role: 'faculty', avatar: 'KO', dept: 'ECE', designation: 'Professor',
//     }).save();

//     const studentData = [
//       { name: 'Alex Johnson', email: 'student@campus.edu', pass: 'student123', rollNo: 'CS2021001', gpa: 3.8 },
//       { name: 'Maria Garcia', email: 'maria@campus.edu', pass: 'student123', rollNo: 'CS2021002', gpa: 3.6 },
//       { name: 'James Wilson', email: 'james@campus.edu', pass: 'student123', rollNo: 'CS2021003', gpa: 3.2 },
//       { name: 'Sarah Chen', email: 'sarah@campus.edu', pass: 'student123', rollNo: 'CS2021004', gpa: 3.9 },
//       { name: 'David Kim', email: 'david@campus.edu', pass: 'student123', rollNo: 'CS2021005', gpa: 3.5 },
//       { name: 'Emma Brown', email: 'emma@campus.edu', pass: 'student123', rollNo: 'CS2021006', gpa: 3.7 },
//       { name: 'Lucas Martinez', email: 'lucas@campus.edu', pass: 'student123', rollNo: 'CS2021007', gpa: 2.9 },
//       { name: 'Olivia Taylor', email: 'olivia@campus.edu', pass: 'student123', rollNo: 'CS2021008', gpa: 3.8 },
//     ];
//     const students = await User.insertMany(await Promise.all(studentData.map(async s => ({
//       name: s.name, email: s.email, password: await hashPwd(s.pass), role: 'student',
//       avatar: s.name.split(' ').map(n => n[0]).join('').toUpperCase(),
//       rollNo: s.rollNo, year: '3rd Year', major: 'Computer Science', gpa: s.gpa, semester: 6,
//     }))));
//     console.log(`✅ ${students.length + 6} users created`); // 8 students + 5 faculty + 1 admin

//     // ---- COURSES ----
//     const studentIds = students.map(s => s._id);
//     const courseData = [
//       { name: 'Data Structures & Algorithms', code: 'CS301', faculty: faculty1._id, color: '#2D5BFF' },
//       { name: 'Operating Systems', code: 'CS302', faculty: faculty1._id, color: '#22C55E' },
//       { name: 'Database Management', code: 'CS303', faculty: faculty2._id, color: '#8B5CF6' },
//       { name: 'Computer Networks', code: 'CS304', faculty: faculty1._id, color: '#F59E0B' },
//       { name: 'Software Engineering', code: 'CS305', faculty: faculty2._id, color: '#EF4444' },
//       { name: 'Machine Learning', code: 'CS306', faculty: faculty1._id, color: '#10B981' },
//     ];
//     const courses = await Course.insertMany(courseData.map(c => ({ ...c, students: studentIds, dept: 'CS', semester: 6 })));
//     console.log(`✅ ${courses.length} courses created`);

//     // ---- ATTENDANCE ----
//     const attendancePcts = [94, 88, 91, 75, 68, 96]; // per course per student
//     const attendanceRecords = [];
//     const today = new Date();

//     for (let ci = 0; ci < courses.length; ci++) {
//       const course = courses[ci];
//       const totalClasses = [48, 44, 42, 40, 38, 30][ci];
//       const pct = attendancePcts[ci];

//       for (let day = totalClasses; day > 0; day--) {
//         const date = new Date(today);
//         date.setDate(today.getDate() - day);
//         date.setHours(10, 0, 0, 0);

//         for (let si = 0; si < students.length; si++) {
//           const rand = Math.random() * 100;
//           const present = rand < pct;
//           attendanceRecords.push({
//             student: students[si]._id,
//             course: course._id,
//             date,
//             present,
//             markedBy: course.faculty,
//           });
//         }
//       }
//     }
//     await Attendance.insertMany(attendanceRecords);
//     console.log(`✅ ${attendanceRecords.length} attendance records created`);

//     // ---- ASSIGNMENTS ----
//     const futureDate = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d; };
//     const pastDate = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return d; };

//     const assignmentsData = [
//       { title: 'Binary Search Tree Implementation', desc: 'Implement BST with insert, delete, traversal. Include complexity analysis.', courseIdx: 0, days: 5 },
//       { title: 'Process Scheduling Simulation', desc: 'Simulate FCFS, SJF, and Round Robin scheduling algorithms.', courseIdx: 1, days: 10 },
//       { title: 'ER Diagram for E-Commerce System', desc: 'Design a complete ER diagram with normalization up to 3NF.', courseIdx: 2, days: 3 },
//       { title: 'Network Topology Design', desc: 'Design star, ring, and mesh topologies for a given scenario.', courseIdx: 3, days: -7 },
//       { title: 'Recursive Algorithm Analysis', desc: 'Analyze time and space complexity of given recursive programs.', courseIdx: 0, days: -14 },
//       { title: 'Linear Regression Model', desc: 'Build a linear regression model from scratch using Python/NumPy.', courseIdx: 5, days: 15 },
//     ];

//     const assignments = await Assignment.insertMany(assignmentsData.map(a => ({
//       title: a.title,
//       description: a.desc,
//       course: courses[a.courseIdx]._id,
//       faculty: courses[a.courseIdx].faculty,
//       deadline: a.days > 0 ? futureDate(a.days) : pastDate(Math.abs(a.days)),
//       maxMarks: 100,
//       status: a.days < 0 ? 'closed' : 'active',
//     })));
//     console.log(`✅ ${assignments.length} assignments created`);

//     // Submissions for past assignments
//     await Submission.insertMany([
//       { assignment: assignments[3]._id, student: students[0]._id, status: 'submitted' },
//       { assignment: assignments[3]._id, student: students[1]._id, status: 'submitted' },
//       { assignment: assignments[3]._id, student: students[3]._id, status: 'graded', grade: 88 },
//       { assignment: assignments[4]._id, student: students[0]._id, status: 'graded', grade: 92 },
//       { assignment: assignments[4]._id, student: students[2]._id, status: 'submitted' },
//     ]);

//     // ---- ANNOUNCEMENTS ----
//     await Announcement.insertMany([
//       { title: 'Mid-Semester Exam Schedule Released', body: 'Mid-semester examinations will be held from April 15-22, 2026. Check your detailed timetable on the portal.', category: 'Examination', type: 'exam', createdBy: adminUser._id, targetRole: 'all' },
//       { title: 'Last Date for Course Add/Drop', body: 'Students can add or drop courses until April 10, 2026. No changes permitted after this date.', category: 'Academic', type: 'academic', createdBy: adminUser._id, targetRole: 'student' },
//       { title: 'Tech Symposium 2026 — Registration Open', body: 'Annual tech symposium on April 25. Present your projects and compete for awards! Register by April 18.', category: 'Event', type: 'event', createdBy: adminUser._id, targetRole: 'all' },
//       { title: 'Public Holiday — Campus Closed', body: 'Campus will remain closed on April 14, 2026 for the national holiday. All activities postponed.', category: 'Holiday', type: 'holiday', createdBy: adminUser._id, targetRole: 'all' },
//       { title: 'Semester Fee Payment Deadline', body: 'Last date to pay semester fees without penalty is April 20, 2026. Pay online via student portal.', category: 'Fee', type: 'fee', createdBy: adminUser._id, targetRole: 'student' },
//     ]);
//     console.log('✅ Announcements created');

//     // ---- BOOKS ----
//     await Book.insertMany([
//       { title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest & Stein', course: courses[0]._id, subjectLabel: 'Data Structures', type: 'Textbook', size: '8.2 MB', icon: '📗', color: '#DCFCE7' },
//       { title: 'Modern Operating Systems', author: 'Andrew S. Tanenbaum', course: courses[1]._id, subjectLabel: 'Operating Systems', type: 'Textbook', size: '6.7 MB', icon: '📘', color: '#DBEAFE' },
//       { title: 'Database System Concepts', author: 'Silberschatz, Korth & Sudarshan', course: courses[2]._id, subjectLabel: 'DBMS', type: 'Textbook', size: '5.4 MB', icon: '📙', color: '#FEF3C7' },
//       { title: 'Computer Networks', author: 'Andrew S. Tanenbaum', course: courses[3]._id, subjectLabel: 'Networks', type: 'Textbook', size: '7.1 MB', icon: '📕', color: '#FEE2E2' },
//       { title: 'Pattern Recognition & ML', author: 'Christopher M. Bishop', course: courses[5]._id, subjectLabel: 'Machine Learning', type: 'Reference', size: '9.3 MB', icon: '📒', color: '#EDE9FE' },
//       { title: 'Clean Code', author: 'Robert C. Martin', course: courses[4]._id, subjectLabel: 'Software Engg.', type: 'Supplementary', size: '3.2 MB', icon: '📓', color: '#FCE7F3' },
//     ]);
//     console.log('✅ Books created');

//     // ---- DEPARTMENTS ----
//     await Department.insertMany([
//       { name: 'Computer Science', dean: 'Prof. Michael Adams', totalStudents: 842, totalFaculty: 24, icon: '💻', color: '#EEF2FF', attendance: 87 },
//       { name: 'Electrical Engineering', dean: 'Dr. Helen Carter', totalStudents: 634, totalFaculty: 18, icon: '⚡', color: '#FEF3C7', attendance: 84 },
//       { name: 'Mathematics', dean: 'Prof. Robert Chen', totalStudents: 412, totalFaculty: 12, icon: '📐', color: '#DCFCE7', attendance: 90 },
//       { name: 'Physics', dean: 'Dr. Lisa White', totalStudents: 289, totalFaculty: 9, icon: '⚛️', color: '#FEE2E2', attendance: 82 },
//       { name: 'Chemistry', dean: 'Prof. James Park', totalStudents: 310, totalFaculty: 11, icon: '🧪', color: '#EDE9FE', attendance: 86 },
//       { name: 'Mechanical Engineering', dean: 'Dr. Ana Torres', totalStudents: 521, totalFaculty: 15, icon: '⚙️', color: '#FCE7F3', attendance: 83 },
//       { name: 'Civil Engineering', dean: 'Dr. Tom Reynolds', totalStudents: 387, totalFaculty: 10, icon: '🏗️', color: '#D1FAE5', attendance: 88 },
//       { name: 'Biotechnology', dean: 'Prof. Sophie Lee', totalStudents: 253, totalFaculty: 8, icon: '🔬', color: '#DBEAFE', attendance: 85 },
//     ]);
//     console.log('✅ Departments created');

//     console.log('\n🎉 Database seeded successfully!');
//     console.log('📧 Login credentials:');
//     console.log('   Student:  student@campus.edu / student123');
//     console.log('   Faculty:  faculty@campus.edu / faculty123');
//     console.log('   Admin:    admin@campus.edu   / admin123');
//     process.exit(0);
//   } catch (err) {
//     console.error('❌ Seed error:', err);
//     process.exit(1);
//   }
// }

// seed();
// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const { Assignment, Submission } = require('../models/Assignment');
const Announcement = require('../models/Announcement');
const { Book, Department } = require('../models/BookDept');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('🌱 Connected to MongoDB Atlas — seeding started...');

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Attendance.deleteMany({}),
      Assignment.deleteMany({}),
      Submission.deleteMany({}),
      Announcement.deleteMany({}),
      Book.deleteMany({}),
      Department.deleteMany({}),
    ]);

    console.log('🗑️ Existing data cleared');

    const salt = await bcrypt.genSalt(10);
    const hashPwd = async (password) => bcrypt.hash(password, salt);

    // ---- USERS ----
    const adminUser = await new User({
      name: 'Dr. Julian Vance',
      email: 'admin@campus.edu',
      password: await hashPwd('admin123'),
      role: 'admin',
      avatar: 'JV',
      adminRole: 'Dean of Academic Affairs',
    }).save();

    const faculty1 = await new User({
      name: 'Dr. Aris Thorne',
      email: 'faculty@campus.edu',
      password: await hashPwd('faculty123'),
      role: 'faculty',
      avatar: 'AT',
      dept: 'Computer Science',
      designation: 'Associate Professor',
    }).save();

    const faculty2 = await new User({
      name: 'Prof. Rebecca Hall',
      email: 'rebecca@campus.edu',
      password: await hashPwd('faculty123'),
      role: 'faculty',
      avatar: 'RH',
      dept: 'Mathematics',
      designation: 'Professor',
    }).save();

    const faculty3 = await new User({
      name: 'Dr. Samuel Blake',
      email: 'samuel@campus.edu',
      password: await hashPwd('faculty123'),
      role: 'faculty',
      avatar: 'SB',
      dept: 'Physics',
      designation: 'Assistant Professor',
    }).save();

    const faculty4 = await new User({
      name: 'Dr. Priya Sharma',
      email: 'priya@campus.edu',
      password: await hashPwd('faculty123'),
      role: 'faculty',
      avatar: 'PS',
      dept: 'Chemistry',
      designation: 'Associate Professor',
    }).save();

    const faculty5 = await new User({
      name: 'Prof. Kevin Osei',
      email: 'kevin@campus.edu',
      password: await hashPwd('faculty123'),
      role: 'faculty',
      avatar: 'KO',
      dept: 'ECE',
      designation: 'Professor',
    }).save();

    const studentData = [
      { name: 'Alex Johnson', email: 'student@campus.edu', pass: 'student123', rollNo: 'CS2021001', gpa: 3.8 },
      { name: 'Maria Garcia', email: 'maria@campus.edu', pass: 'student123', rollNo: 'CS2021002', gpa: 3.6 },
      { name: 'James Wilson', email: 'james@campus.edu', pass: 'student123', rollNo: 'CS2021003', gpa: 3.2 },
      { name: 'Sarah Chen', email: 'sarah@campus.edu', pass: 'student123', rollNo: 'CS2021004', gpa: 3.9 },
      { name: 'David Kim', email: 'david@campus.edu', pass: 'student123', rollNo: 'CS2021005', gpa: 3.5 },
      { name: 'Emma Brown', email: 'emma@campus.edu', pass: 'student123', rollNo: 'CS2021006', gpa: 3.7 },
      { name: 'Lucas Martinez', email: 'lucas@campus.edu', pass: 'student123', rollNo: 'CS2021007', gpa: 2.9 },
      { name: 'Olivia Taylor', email: 'olivia@campus.edu', pass: 'student123', rollNo: 'CS2021008', gpa: 3.8 },
    ];

    const students = await User.insertMany(
      await Promise.all(
        studentData.map(async (student) => ({
          name: student.name,
          email: student.email,
          password: await hashPwd(student.pass),
          role: 'student',
          avatar: student.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .toUpperCase(),
          rollNo: student.rollNo,
          year: '3rd Year',
          major: 'Computer Science',
          gpa: student.gpa,
          semester: 6,
        }))
      )
    );

    console.log(`✅ ${students.length + 6} users created`);

    console.log('🎉 Database seeded successfully!');
    console.log('');
    console.log('📧 Login credentials:');
    console.log('Student: student@campus.edu / student123');
    console.log('Faculty: faculty@campus.edu / faculty123');
    console.log('Admin: admin@campus.edu / admin123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();