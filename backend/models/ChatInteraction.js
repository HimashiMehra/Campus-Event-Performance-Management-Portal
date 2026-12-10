const mongoose = require('mongoose');

const chatInteractionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null // Null if guest user, or User ID if logged in
    },
    queryText: {
      type: String,
      required: true,
      trim: true
    },
    responseSummary: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ChatInteraction', chatInteractionSchema);
