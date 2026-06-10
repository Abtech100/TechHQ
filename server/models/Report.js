const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  type: { type: String, enum: ['post', 'comment', 'user'], required: true },
  contentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String }, // Cache title or snippet
  reason: { type: String, required: true },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  offender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['open', 'dismissed', 'actioned'], default: 'open' },
  adminNote: { type: String },
  responseToReporter: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
