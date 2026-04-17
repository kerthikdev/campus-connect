const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, default: 'General' },
  description: { type: String },
  type: { type: String, enum: ['PDF', 'PPT', 'DOC', 'VIDEO', 'OTHER'], default: 'PDF' },
  fileUrl: { type: String },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  downloads: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Material', materialSchema);
