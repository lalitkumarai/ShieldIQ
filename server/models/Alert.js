const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['active', 'investigating', 'resolved', 'dismissed'],
    default: 'active',
  },
  type: {
    type: String,
    enum: ['fraud', 'anomaly', 'velocity', 'location', 'device', 'amount'],
    default: 'fraud',
  },
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  metadata: {
    amount: Number,
    location: String,
    riskScore: Number,
    merchantName: String,
  },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
}, {
  timestamps: true,
});

alertSchema.index({ createdAt: -1 });
alertSchema.index({ status: 1 });
alertSchema.index({ severity: 1 });

module.exports = mongoose.model('Alert', alertSchema);
