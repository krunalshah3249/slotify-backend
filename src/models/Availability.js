const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { timestamps: true }
);

availabilitySchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('Availability', availabilitySchema);
