const express = require('express');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/summary
router.get('/summary', protect, async (req, res, next) => {
  try {
    const { start, end } = req.query;
    const dateFilter = {};
    if (start) dateFilter.$gte = new Date(start);
    if (end) dateFilter.$lte = new Date(end);
    const query = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};

    const [totalTx, fraudTx, suspiciousTx, amountAgg] = await Promise.all([
      Transaction.countDocuments(query),
      Transaction.countDocuments({ ...query, label: 'fraud' }),
      Transaction.countDocuments({ ...query, label: 'suspicious' }),
      Transaction.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            fraudAmount: {
              $sum: { $cond: [{ $eq: ['$label', 'fraud'] }, '$amount', 0] },
            },
            avgRisk: { $avg: '$riskScore' },
          },
        },
      ]),
    ]);

    const agg = amountAgg[0] || { totalAmount: 0, fraudAmount: 0, avgRisk: 0 };

    res.json({
      totalTransactions: totalTx,
      fraudCount: fraudTx,
      suspiciousCount: suspiciousTx,
      totalAmount: agg.totalAmount,
      fraudAmount: agg.fraudAmount,
      avgRiskScore: Math.round(agg.avgRisk || 0),
      detectionRate: totalTx > 0 ? parseFloat(((fraudTx / totalTx) * 100 * 20).toFixed(1)) : 0,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/reports/export - CSV export
router.get('/export', protect, async (req, res, next) => {
  try {
    const transactions = await Transaction.find().sort('-createdAt').limit(1000);
    const csv = [
      'ID,Amount,Merchant,Label,RiskScore,Status,Date',
      ...transactions.map(tx =>
        `${tx._id},${tx.amount},${tx.merchantName},${tx.label},${tx.riskScore},${tx.investigationStatus},${tx.createdAt}`
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions_export.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
