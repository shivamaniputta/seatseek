/**
 * Simulation API Routes
 * Safe, isolated endpoints — do NOT touch existing /api/* routes.
 * Mount: /api/simulation
 */

const express = require('express');
const router = express.Router();
const engine = require('../simulation/engine');

// GET /api/simulation/trains  — summary of all 30 supported trains
router.get('/trains', (req, res) => {
  try {
    const data = engine.getAllTrains();
    res.json({ success: true, count: data.length, trains: data });
  } catch (err) {
    console.error('[Simulation] /trains error:', err);
    res.status(500).json({ success: false, error: 'Simulation engine error' });
  }
});

// GET /api/simulation/train/:trainNo  — full coach data for one train
router.get('/train/:trainNo', (req, res) => {
  try {
    const { trainNo } = req.params;
    const data = engine.getTrainData(trainNo);
    if (!data) {
      return res.status(404).json({
        success: false,
        supported: false,
        message: 'SeatSeek is currently not implemented for this train.',
      });
    }
    res.json({ success: true, supported: true, ...data });
  } catch (err) {
    console.error('[Simulation] /train error:', err);
    res.status(500).json({ success: false, error: 'Simulation engine error' });
  }
});

// GET /api/simulation/alerts  — latest auto-generated alerts
router.get('/alerts', (req, res) => {
  try {
    const alerts = engine.getAlerts();
    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    console.error('[Simulation] /alerts error:', err);
    res.status(500).json({ success: false, error: 'Simulation engine error' });
  }
});

module.exports = router;
