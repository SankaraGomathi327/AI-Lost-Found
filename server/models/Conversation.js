const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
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
    claimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    status: {
      type: String,
      enum: ['active', 'closed', 'blocked'],
      default: 'active',
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
