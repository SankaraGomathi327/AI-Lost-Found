const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'itemType',
      index: true,
    },
    itemType: {
      type: String,
      required: true,
      enum: ['LostItem', 'FoundItem'],
    },
    claimantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      index: true,
    },
    evidence: {
      description: { type: String, required: true },
      hiddenAnswer: { type: String, default: '' },
      serialNumber: { type: String, default: '' },
      proofDocumentUrl: { type: String, default: '' },
      additionalDetails: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    verificationAttemptsCount: {
      type: Number,
      default: 1,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewerNote: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Claim', claimSchema);
