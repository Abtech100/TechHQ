const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organization: { type: String },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  deadline: { type: Date },
  eligibility: { type: String },
  description: { type: String },
  link: { type: String, default: '#' },
  featured: { type: Boolean, default: false },
  expired: { type: Boolean, default: false },
  clicks: { type: Number, default: 0 },
  category: { type: String, default: 'scholarship' }
}, { timestamps: true });

module.exports = mongoose.model('Scholarship', scholarshipSchema);
