const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    availabilityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Availability',
      required: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bookingSlug: { type: String, required: true, index: true },
    bookedDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    visitorName: { type: String, required: true },
    visitorEmail: { type: String, required: true },
    status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

bookingSchema.index({ bookingSlug: 1, bookedDate: 1, startTime: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
