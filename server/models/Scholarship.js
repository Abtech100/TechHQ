const mongoose = require('mongoose');
const isMediaReference = value => !value || /^https?:\/\//i.test(value) || /^\/uploads\//i.test(value) || /^[a-z0-9/_-]+\.[a-z0-9]{2,8}$/i.test(value);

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
  image: { type: String, default: '', validate: { validator: isMediaReference, message: 'Image must be a valid media reference' } },
  link: { type: String, default: '#', validate: { validator: value => value === '#' || /^https?:\/\//i.test(value), message: 'Link must be an HTTP(S) URL' } },
  clicks: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
