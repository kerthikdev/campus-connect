const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  subjectLabel: { type: String },
  type: { type: String, enum: ['Textbook', 'Reference', 'Supplementary', 'Lab Manual'], default: 'Textbook' },
  size: { type: String },
  icon: { type: String, default: '📗' },
  color: { type: String, default: '#DCFCE7' },
  downloadUrl: { type: String },
}, { timestamps: true });

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dean: { type: String, required: true },
  totalStudents: { type: Number, default: 0 },
  totalFaculty: { type: Number, default: 0 },
  icon: { type: String, default: '🏫' },
  color: { type: String, default: '#EEF2FF' },
  attendance: { type: Number, default: 85 },
}, { timestamps: true });

const Book = mongoose.model('Book', bookSchema);
const Department = mongoose.model('Department', departmentSchema);

module.exports = { Book, Department };
