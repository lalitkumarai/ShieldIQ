const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');

const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// POST /api/ml/predict - Proxy to FastAPI ML service
router.post('/predict', protect, async (req, res, next) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict`, req.body, {
      timeout: 10000,
    });
    res.json(response.data);
  } catch (error) {
    // Fallback: Simple rule-based prediction
    const { amount, hour, is_foreign, is_new_device } = req.body;
    let score = 0;
    const reasons = [];

    if (amount > 5000) { score += 30; reasons.push('Unusually high transaction amount'); }
    if (amount > 10000) { score += 20; reasons.push('Amount exceeds $10,000 threshold'); }
    if (hour < 6 || hour > 23) { score += 15; reasons.push('Transaction at unusual hour'); }
    if (is_foreign) { score += 20; reasons.push('Foreign transaction detected'); }
    if (is_new_device) { score += 15; reasons.push('New device used'); }

    score = Math.min(score, 100);
    const label = score > 70 ? 'fraud' : score > 40 ? 'suspicious' : 'legit';

    res.json({
      fraud_probability: score / 100,
      label,
      risk_score: score,
      reasons,
    });
  }
});

module.exports = router;
