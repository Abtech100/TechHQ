const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  requestType: { type: String, enum: ['editorial', 'scholarship', 'hackathon', 'partnership', 'support', 'feedback'], required: true },
  organization: { type: String, trim: true, maxlength: 160, default: '' },
  subject: { type: String, required: true, trim: true, maxlength: 200 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  consent: { type: Boolean, required: true, default: false },
  status: { type: String, enum: ['open', 'in_progress', 'resolved', 'spam'], default: 'open' },
  sourceIp: { type: String, select: false }
}, { timestamps: true });

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ email: 1, createdAt: -1 });

module.exports = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);
