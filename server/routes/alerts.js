const express = require('express');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/alerts
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, severity, sort = '-createdAt', limit = 50 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;
    if (severity) query.severity = severity;

    const alerts = await Alert.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .populate('transactionId', 'amount merchantName label');

    res.json({ alerts });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/alerts/:id - Update alert
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.body.status === 'resolved') {
      update.resolvedBy = req.user._id;
      update.resolvedAt = new Date();
    }
    const alert = await Alert.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
