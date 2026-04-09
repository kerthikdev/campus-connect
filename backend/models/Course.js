const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  color: { type: String, default: '#2D5BFF' },
  semester: { type: Number, default: 6 },
  dept: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
