const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileKey: { type: String, default: '' },
  org: { type: String, required: true, trim: true },
  logo: { type: String, default: '🎓' },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  type: { type: String, enum: ['Full Ride', 'Partial', 'Fellowship', 'Grant'], default: 'Partial' },
  status: { type: String, enum: ['open', 'closing', 'closed'], default: 'open' },
  featured: { type: Boolean, default: false },
  deadline: { type: Date, required: true },
  opened: { type: Date, default: Date.now },
  region: { type: String, default: 'global' },
  field: { type: String, default: 'cs' },
  tags: [{ type: String, trim: true }],
  requirements: [{ type: String }],
  image: { type: String, default: '' },
  link: { type: String, default: '#' },
  clicks: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
