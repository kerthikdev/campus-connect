const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, enum: ['exam', 'academic', 'event', 'holiday', 'fee', 'general'], default: 'general' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetRole: { type: String, enum: ['all', 'student', 'faculty'], default: 'all' },
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);
