const express = require('express');
const router = express.Router();

// Mock TC specific details & dashboard data
const trainCoaches = [
  { id: '17406-B3', trainId: '17406', coachId: 'B3', density: 112, status: 'Critical', lastUpdate: '2 mins ago', nextStation: 'WL', recommendation: 'Dispatch RPF at WL immediately.' },
  { id: '12951-B2', trainId: '12951', coachId: 'B2', density: 94, status: 'High', lastUpdate: '1 min ago', nextStation: 'BZA', recommendation: 'Monitor closely. Alert TC.' },
  { id: '17406-S1', trainId: '17406', coachId: 'S1', density: 76, status: 'Moderate', lastUpdate: '5 mins ago', nextStation: 'WL', recommendation: 'Check tickets at next stop.' },
  { id: '11019-S2', trainId: '11019', coachId: 'S2', density: 45, status: 'Low', lastUpdate: '10 mins ago', nextStation: 'DKJ', recommendation: 'Normal operations.' },
  { id: '17202-1A', trainId: '17202', coachId: '1A', density: 60, status: 'Low', lastUpdate: '3 mins ago', nextStation: 'KMT', recommendation: 'Normal operations.' },
  { id: '17406-2A', trainId: '17406', coachId: '2A', density: 85, status: 'High', lastUpdate: '4 mins ago', nextStation: 'WL', recommendation: 'Alert TC for check.' },
];

router.get('/coaches/:trainId', (req, res) => {
  const { trainId } = req.params;
  const filtered = trainCoaches.filter(c => c.trainId === trainId);
  res.status(200).json(filtered);
});

router.post('/coaches/log', (req, res) => {
  const { coachId, comment } = req.body;
  res.status(200).json({ success: true, message: `Inspection logged for coach ${coachId}` });
});

module.exports = router;
