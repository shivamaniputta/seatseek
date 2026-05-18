export const mockTrains = [
  { id: '17406', name: 'Krishna Express', from: 'Tirupati', to: 'Adilabad', status: 'Running', delay: '10m', currentStation: 'WL' },
  { id: '17202', name: 'Golconda Express', from: 'Secunderabad', to: 'Guntur', status: 'Running', delay: '0m', currentStation: 'KMT' },
  { id: '12951', name: 'Mumbai Rajdhani', from: 'Mumbai Central', to: 'New Delhi', status: 'Running', delay: '5m', currentStation: 'BZA' },
  { id: '11019', name: 'Konark Express', from: 'CSMT', to: 'Bhubaneswar', status: 'Running', delay: '20m', currentStation: 'DKJ' },
];

export const mockStations = [
  { id: 'GLA', name: 'Garla' },
  { id: 'KMT', name: 'Khammam' },
  { id: 'WL', name: 'Warangal' },
  { id: 'DKJ', name: 'Dornakal Junction' },
  { id: 'BZA', name: 'Vijayawada' },
];

export const mockCoaches = [
  { id: '17406-B3', trainId: '17406', coachId: 'B3', density: 112, status: 'Critical', lastUpdate: '2 mins ago', nextStation: 'WL', recommendation: 'Dispatch RPF at WL immediately.' },
  { id: '12951-B2', trainId: '12951', coachId: 'B2', density: 94, status: 'High', lastUpdate: '1 min ago', nextStation: 'BZA', recommendation: 'Monitor closely. Alert TC.' },
  { id: '17406-S1', trainId: '17406', coachId: 'S1', density: 76, status: 'Moderate', lastUpdate: '5 mins ago', nextStation: 'WL', recommendation: 'Check tickets at next stop.' },
  { id: '11019-S2', trainId: '11019', coachId: 'S2', density: 45, status: 'Low', lastUpdate: '10 mins ago', nextStation: 'DKJ', recommendation: 'Normal operations.' },
  { id: '17202-1A', trainId: '17202', coachId: '1A', density: 60, status: 'Low', lastUpdate: '3 mins ago', nextStation: 'KMT', recommendation: 'Normal operations.' },
  { id: '17406-2A', trainId: '17406', coachId: '2A', density: 85, status: 'High', lastUpdate: '4 mins ago', nextStation: 'WL', recommendation: 'Alert TC for check.' },
];

export const mockAlerts = [
  { id: 'ALT-001', severity: 'Critical', description: 'Overcrowding detected in 17406 B3 (112%).', location: 'Approaching WL', timestamp: '2026-05-18T10:15:00Z', assigned: 'RPF-WL-01', status: 'Active' },
  { id: 'ALT-002', severity: 'High', description: 'Suspicious activity reported in 12951 B2.', location: 'Near BZA', timestamp: '2026-05-18T10:30:00Z', assigned: 'Unassigned', status: 'Active' },
  { id: 'ALT-003', severity: 'Moderate', description: 'Ticketless travel cluster in 17406 S1.', location: 'Departed KMT', timestamp: '2026-05-18T09:45:00Z', assigned: 'TC-17406', status: 'In Progress' },
  { id: 'ALT-004', severity: 'Critical', description: 'Emergency chain pulled in 11019 S2.', location: 'At DKJ', timestamp: '2026-05-18T08:15:00Z', assigned: 'RPF-DKJ-02', status: 'Resolved' },
];

export const mockIncidentLog = [
  { id: 'LOG-001', type: 'Alert Created', description: 'Critical overcrowding alert ALT-001 generated for 17406 B3.', timestamp: '10:15 AM' },
  { id: 'LOG-002', type: 'Dispatch', description: 'RPF team RPF-WL-01 dispatched to WL station for 17406.', timestamp: '10:18 AM' },
  { id: 'LOG-003', type: 'Escalation', description: 'Alert ALT-002 escalated to High priority.', timestamp: '10:35 AM' },
  { id: 'LOG-004', type: 'Resolution', description: 'Alert ALT-004 resolved by RPF-DKJ-02.', timestamp: '08:45 AM' },
];
