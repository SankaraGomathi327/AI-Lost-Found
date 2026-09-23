const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'itemType',
    },
    itemType: {
      type: String,
      enum: ['LostItem', 'FoundItem'],
    },
    claimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
    },
    reason: {
      type: String,
      enum: [
        'fake_item',
        'scam',
        'incorrect_information',
        'suspicious_claim',
        'harassment',
        'spam',
        'fraud',
        'other',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'resolved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNote: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
