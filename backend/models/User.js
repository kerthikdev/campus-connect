const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'faculty', 'admin'], required: true },
  avatar: { type: String, default: '' }, // initials e.g. "AJ"
  // Student fields
  rollNo: { type: String },
  year: { type: String },
  major: { type: String },
  gpa: { type: Number },
  semester: { type: Number, default: 6 },
  // Faculty fields
  dept: { type: String },
  designation: { type: String },
  // Admin fields
  adminRole: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
