const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    lostItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LostItem',
      required: true,
      index: true,
    },
    foundItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoundItem',
      required: true,
      index: true,
    },
    lostUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    foundUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    imageScore: {
      type: Number,
      default: 0,
    },
    textScore: {
      type: Number,
      default: 0,
    },
    locationScore: {
      type: Number,
      default: 0,
    },
    timeScore: {
      type: Number,
      default: 0,
    },
    attributeScore: {
      type: Number,
      default: 0,
    },
    finalScore: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
      index: true,
    },
    confidenceLevel: {
      type: String,
      enum: ['Very High Match', 'High Match', 'Possible Match', 'Weak Match'],
      required: true,
    },
    matchingFactors: [
      {
        type: String,
      },
    ],
    isAlgorithmicFallback: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['suggested', 'viewed', 'interested', 'verification_pending', 'verified', 'rejected', 'expired', 'resolved'],
      default: 'suggested',
      index: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate match records for the same lost/found pair
matchSchema.index({ lostItemId: 1, foundItemId: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
