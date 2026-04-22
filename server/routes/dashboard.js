const express = require('express');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', protect, async (req, res, next) => {
  try {
    // Core stats
    const [totalTx, fraudCount, activeAlerts, totalUsers] = await Promise.all([
      Transaction.countDocuments(),
      Transaction.countDocuments({ label: 'fraud' }),
      Alert.countDocuments({ status: 'active' }),
      User.countDocuments(),
    ]);

    // Avg risk score
    const riskAgg = await Transaction.aggregate([
      { $group: { _id: null, avgRisk: { $avg: '$riskScore' } } },
    ]);

    // Transaction trend (last 14 data points)
    const trendData = await Transaction.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%b %d', date: '$createdAt' },
          },
          total: { $sum: 1 },
          fraud: {
            $sum: { $cond: [{ $eq: ['$label', 'fraud'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
      { $project: { date: '$_id', total: 1, fraud: 1, _id: 0 } },
    ]);

    // Distribution
    const distAgg = await Transaction.aggregate([
      { $group: { _id: '$label', count: { $sum: 1 } } },
    ]);
    const colorMap = { legit: '#10b981', suspicious: '#f59e0b', fraud: '#ef4444' };
    const distributionData = distAgg.map((d) => ({
      name: d._id.charAt(0).toUpperCase() + d._id.slice(1),
      value: d.count,
      color: colorMap[d._id] || '#6366f1',
    }));

    // Heatmap (transactions per day/hour)
    const heatmapRaw = await Transaction.aggregate([
      {
        $group: {
          _id: {
            day: { $dayOfWeek: '$createdAt' },
            hour: { $hour: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
    ]);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const heatmapData = heatmapRaw.map((h) => ({
      day: dayNames[h._id.day - 1],
      hour: h._id.hour,
      value: Math.min(h.count * 5, 100),
    }));

    // Risky users (top 5 by avg risk score)
    const riskyUsers = await Transaction.aggregate([
      { $match: { riskScore: { $gt: 30 } } },
      {
        $group: {
          _id: '$userName',
          avgRisk: { $avg: '$riskScore' },
          txCount: { $sum: 1 },
        },
      },
      { $sort: { avgRisk: -1 } },
      { $limit: 5 },
      {
        $project: {
          name: '$_id',
          riskScore: { $round: ['$avgRisk', 0] },
          txCount: 1,
          _id: 0,
        },
      },
    ]);

    res.json({
      totalTransactions: totalTx,
      fraudCount,
      activeAlerts,
      totalUsers,
      riskScore: Math.round(riskAgg[0]?.avgRisk || 0),
      systemHealth: '99.2%',
      txChange: '+12.5%',
      fraudChange: '-3.2%',
      alertChange: `+${activeAlerts}`,
      trendData: trendData.length > 0 ? trendData : undefined,
      distributionData: distributionData.length > 0 ? distributionData : undefined,
      heatmapData: heatmapData.length > 0 ? heatmapData : undefined,
      riskyUsers,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
