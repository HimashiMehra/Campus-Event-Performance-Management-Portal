const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter event title'],
      trim: true
    },
    type: {
      type: String,
      required: [true, 'Please specify event type (conference or cultural)'],
      enum: ['conference', 'cultural']
    },
    description: {
      type: String,
      required: [true, 'Please enter event description']
    },
    venue: {
      type: String,
      required: [true, 'Please enter event venue'],
      trim: true
    },
    startTime: {
      type: Date,
      required: [true, 'Please enter event start time']
    },
    endTime: {
      type: Date,
      required: [true, 'Please enter event end time']
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },

    // Conference-only fields
    sessionType: {
      type: String,
      enum: ['Keynote', 'Panel', 'Workshop', 'Breakout']
    },
    speakerName: {
      type: String,
      trim: true
    },
    speakerBio: {
      type: String
    },
    track: {
      type: String,
      trim: true
    },
    level: {
      type: String,
      trim: true
    },
    seatCapacity: {
      type: Number
    },
    registeredCount: {
      type: Number,
      default: 0
    },

    // Cultural-only field
    totalPerformanceWindowMinutes: {
      type: Number,
      default: 0
    },

    // Created by reference
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual field "status": returns 'upcoming', 'live', or 'past'
eventSchema.virtual('status').get(function () {
  const now = new Date();
  if (this.startTime && now < this.startTime) {
    return 'upcoming';
  } else if (this.startTime && this.endTime && now >= this.startTime && now <= this.endTime) {
    return 'live';
  } else {
    return 'past';
  }
});

module.exports = mongoose.model('Event', eventSchema);
