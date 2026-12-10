const mongoose = require('mongoose');

const groupMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Member name is required'],
      trim: true
    },
    course: {
      type: String,
      default: '',
      trim: true
    },
    year: {
      type: String,
      default: '',
      trim: true
    }
  },
  { _id: false } // Embedded schema, no separate Mongo _id needed per member
);

const performerApplicationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    applicantName: {
      type: String,
      required: true
    },
    applicantEmail: {
      type: String,
      required: true
    },
    course: {
      type: String,
      default: ''
    },
    performanceTitle: {
      type: String,
      trim: true,
      default: ''
    },
    performanceCategory: {
      type: String,
      trim: true,
      default: ''
    },
    performanceType: {
      type: String,
      required: [true, 'Performance type is required (e.g., Solo Dance, Group Singing)'],
      trim: true
    },
    technicalRequirements: {
      type: String,
      trim: true,
      default: ''
    },
    isGroup: {
      type: Boolean,
      default: false
    },
    // Dynamic Group Members Array (populated when isGroup is true)
    groupMembers: [groupMemberSchema],

    durationMinutes: {
      type: Number,
      required: [true, 'Please specify required performance duration in minutes'],
      min: [1, 'Duration must be at least 1 minute']
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    rejectionReason: {
      type: String,
      default: '' // Stored when admin rejects the application
    },
    assignedSlotTime: {
      type: String,
      default: '' // e.g. "06:15 PM - 06:25 PM" (assigned on approval)
    },
    assignedSlotNumber: {
      type: Number,
      default: null // e.g. Slot #1, Slot #2
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('PerformerApplication', performerApplicationSchema);
