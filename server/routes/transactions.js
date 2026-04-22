const express = require('express');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/transactions - List with pagination, filtering, search
router.get('/', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 15, sort = '-createdAt', label, search, status } = req.query;
    const query = {};

    if (label && label !== 'all') query.label = label;
    if (status) query.investigationStatus = status;
    if (search) {
      query.$or = [
        { merchantName: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Transaction.countDocuments(query);
    const transactions = await Transaction.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      transactions,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/transactions/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json(tx);
  } catch (error) {
    next(error);
  }
});

// POST /api/transactions - Create / ingest
router.post('/', protect, async (req, res, next) => {
  try {
    const transaction = await Transaction.create(req.body);

    // Auto-generate alert for suspicious/fraud
    if (transaction.label !== 'legit' && transaction.riskScore > 50) {
      await Alert.create({
        title: `${transaction.label === 'fraud' ? '🚨 Fraud' : '⚠️ Suspicious'} Transaction Detected`,
        message: `$${transaction.amount.toLocaleString()} at ${transaction.merchantName} by ${transaction.userName || 'Unknown'} — Risk: ${transaction.riskScore}%`,
        severity: transaction.riskScore > 80 ? 'critical' : transaction.riskScore > 60 ? 'high' : 'medium',
        type: 'fraud',
        transactionId: transaction._id,
        metadata: {
          amount: transaction.amount,
          location: transaction.location,
          riskScore: transaction.riskScore,
          merchantName: transaction.merchantName,
        },
      });
    }

    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/transactions/:id/status - Update investigation status
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const tx = await Transaction.findByIdAndUpdate(
      req.params.id,
      { investigationStatus: status, assignedTo: req.user._id },
      { new: true }
    );
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json(tx);
  } catch (error) {
    next(error);
  }
});

// POST /api/transactions/:id/notes - Add note
router.post('/:id/notes', protect, async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });

    tx.notes.push({
      text: req.body.text,
      author: req.user._id,
    });
    await tx.save();
    res.json(tx);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
