const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  filename: { type: String, default: '' },
  mimeType: { type: String, default: '' },
  size: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now },
});

const foundItemSchema = new mongoose.Schema(
  {
    finderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please specify an item title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Electronics',
        'Mobile Phone',
        'Laptop',
        'Tablet',
        'Wallet',
        'ID / Documents',
        'Keys',
        'Bag / Backpack',
        'Jewelry',
        'Clothing',
        'Books',
        'Accessories',
        'Pets',
        'Vehicles',
        'Other',
      ],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Please describe the found item'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    dateFound: {
      type: Date,
      required: [true, 'Please specify the date found'],
      index: true,
    },
    timeFound: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Please specify approximate location where found'],
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
    },
    locationDescription: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      trim: true,
      default: '',
    },
    brand: {
      type: String,
      trim: true,
      default: '',
    },
    model: {
      type: String,
      trim: true,
      default: '',
    },
    identifyingFeatures: {
      type: String,
      default: '',
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Used', 'Damaged', 'Unknown'],
      default: 'Good',
    },
    currentLocation: {
      type: String,
      default: 'With Finder',
    },
    // Sensitive verification details hidden from public listings
    sensitiveDetails: {
      question: { type: String, default: '' },
      answer: { type: String, default: '', select: false },
      privateNotes: { type: String, default: '', select: false },
    },
    images: [imageSchema],
    status: {
      type: String,
      enum: ['active', 'matched', 'verification_pending', 'claimed', 'recovered', 'closed', 'expired', 'removed'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

foundItemSchema.index({ latitude: 1, longitude: 1 });
foundItemSchema.index({ title: 'text', description: 'text', brand: 'text', color: 'text' });

module.exports = mongoose.model('FoundItem', foundItemSchema);
