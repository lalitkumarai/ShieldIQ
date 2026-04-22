const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  text: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const transactionSchema = new mongoose.Schema({
  // Transaction details
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  merchantName: {
    type: String,
    required: true,
    trim: true,
  },
  merchantCategory: {
    type: String,
    trim: true,
  },
  description: String,

  // User info
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  userEmail: String,

  // Location & Device
  location: String,
  country: String,
  latitude: Number,
  longitude: Number,
  device: String,
  ipAddress: String,

  // ML Classification
  label: {
    type: String,
    enum: ['legit', 'suspicious', 'fraud'],
    default: 'legit',
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  fraudProbability: {
    type: Number,
    min: 0,
    max: 1,
    default: 0,
  },
  reasons: [String],

  // Case management
  investigationStatus: {
    type: String,
    enum: ['pending', 'investigating', 'resolved', 'dismissed'],
    default: 'pending',
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: [noteSchema],

  // Transaction metadata
  transactionType: {
    type: String,
    enum: ['purchase', 'transfer', 'withdrawal', 'deposit', 'refund'],
    default: 'purchase',
  },
  channel: {
    type: String,
    enum: ['online', 'pos', 'atm', 'mobile', 'wire'],
    default: 'online',
  },
}, {
  timestamps: true,
});

// Indexes for performance
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ label: 1 });
transactionSchema.index({ riskScore: -1 });
transactionSchema.index({ userId: 1 });
transactionSchema.index({ merchantName: 'text', userName: 'text', description: 'text' });

module.exports = mongoose.model('Transaction', transactionSchema);
