const mongoose = require('mongoose');

const hackathonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organization: { type: String },
  deadline: { type: Date },
  status: { type: String, enum: ['Open', 'Ongoing', 'Closed'], default: 'Open' },
  link: { type: String, default: '#' },
  featured: { type: Boolean, default: false },
  archived: { type: Boolean, default: false },
  clicks: { type: Number, default: 0 },
  category: { type: String, default: 'hackathon' },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Hackathon', hackathonSchema);
