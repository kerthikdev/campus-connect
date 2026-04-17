const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String },
  message: { type: String }, // alias for body
  category: { type: String, default: 'general' },
  type: { type: String, enum: ['exam', 'academic', 'event', 'holiday', 'fee', 'general'], default: 'general' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // alias for createdBy
  targetRole: { type: String, enum: ['all', 'student', 'faculty'], default: 'all' },
}, { timestamps: true });

// Virtual to return whichever field has content
announcementSchema.virtual('text').get(function () {
  return this.message || this.body || '';
});

module.exports = mongoose.model('Announcement', announcementSchema);
