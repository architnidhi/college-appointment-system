const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  professor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  isBooked: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

availabilitySchema.index({ professor: 1, date: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('Availability', availabilitySchema);
