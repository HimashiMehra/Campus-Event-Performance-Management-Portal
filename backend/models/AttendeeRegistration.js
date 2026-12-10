const mongoose = require('mongoose');

const attendeeRegistrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please enter attendee name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please enter attendee email'],
      lowercase: true,
      trim: true
    },
    course: {
      type: String,
      trim: true,
      default: ''
    },
    registeredAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate attendee registrations for the same event and email
attendeeRegistrationSchema.index({ event: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('AttendeeRegistration', attendeeRegistrationSchema);
