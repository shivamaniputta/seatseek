const express = require('express');
const router = express.Router();

// Mock RPF specific data
let alerts = [
  { id: 'ALT-001', severity: 'Critical', description: 'Overcrowding detected in 17406 B3 (112%).', location: 'Approaching WL', timestamp: '2026-05-18T10:15:00Z', assigned: 'RPF-WL-01', status: 'Active' },
  { id: 'ALT-002', severity: 'High', description: 'Suspicious activity reported in 12951 B2.', location: 'Near BZA', timestamp: '2026-05-18T10:30:00Z', assigned: 'Unassigned', status: 'Active' },
  { id: 'ALT-003', severity: 'Moderate', description: 'Ticketless travel cluster in 17406 S1.', location: 'Departed KMT', timestamp: '2026-05-18T09:45:00Z', assigned: 'TC-17406', status: 'In Progress' },
  { id: 'ALT-004', severity: 'Critical', description: 'Emergency chain pulled in 11019 S2.', location: 'At DKJ', timestamp: '2026-05-18T08:15:00Z', assigned: 'RPF-DKJ-02', status: 'Resolved' },
];

let incidentLog = [
  { id: 'LOG-001', type: 'Alert Created', description: 'Critical overcrowding alert ALT-001 generated for 17406 B3.', timestamp: '10:15 AM' },
  { id: 'LOG-002', type: 'Dispatch', description: 'RPF team RPF-WL-01 dispatched to WL station for 17406.', timestamp: '10:18 AM' },
  { id: 'LOG-003', type: 'Escalation', description: 'Alert ALT-002 escalated to High priority.', timestamp: '10:35 AM' },
  { id: 'LOG-004', type: 'Resolution', description: 'Alert ALT-004 resolved by RPF-DKJ-02.', timestamp: '08:45 AM' },
];

router.get('/alerts', (req, res) => {
  res.status(200).json(alerts);
});

router.post('/dispatch', (req, res) => {
  const { trainId, coachId, nextStation } = req.body;
  
  const newLog = {
    id: `LOG-00${incidentLog.length + 1}`,
    type: 'Dispatch',
    description: `RPF team dispatched to train ${trainId}, coach ${coachId} at station ${nextStation}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  incidentLog.unshift(newLog);

  res.status(200).json({ success: true, message: 'RPF dispatched successfully', log: newLog });
});

router.get('/logs', (req, res) => {
  res.status(200).json(incidentLog);
});

module.exports = router;
