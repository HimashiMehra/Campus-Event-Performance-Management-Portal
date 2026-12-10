const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please enter session title'],
      trim: true
    },
    sessionType: {
      type: String,
      default: 'Technical Session', // e.g. Keynote, Workshop, Paper Presentation
      trim: true
    },
    startTime: {
      type: String,
      required: [true, 'Please enter session start time']
    },
    endTime: {
      type: String,
      required: [true, 'Please enter session end time']
    },
    location: {
      type: String,
      default: '' // Hall / Room Number
    },
    speakerName: {
      type: String,
      required: [true, 'Please enter speaker name'],
      trim: true
    },
    speakerDesignation: {
      type: String,
      default: ''
    },
    speakerOrganization: {
      type: String,
      default: ''
    },
    speakerBio: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    track: {
      type: String,
      default: 'General' // e.g. AI & ML, Web Dev, Cyber Security
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate'
    },
    seatCapacity: {
      type: Number,
      default: 50
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Session', sessionSchema);
