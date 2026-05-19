/**
 * SeatSeek Simulation Engine
 * Maintains live train+coach state. Updates every 3 seconds.
 * This is a STANDALONE module — does NOT touch any existing server files.
 */

const { TRAINS, COACH_CAPACITY } = require('../data/trains');

// ---------- Coach type classification ----------
function classifyCoach(coachId) {
  const id = coachId.toUpperCase();
  if (id === 'EOG' || id === 'SLR') return 'EOG';
  if (id.startsWith('GEN') || id === 'GEN') return 'GEN';
  if (id.startsWith('A') || id === 'HA1') return 'AC1';    // 1A / 2A / HA1
  if (id.startsWith('EC')) return 'EC';                    // Executive Chair
  if (id.startsWith('B')) return 'AC3';                    // 3A
  if (id.startsWith('C')) return 'CC';                     // Chair Car
  if (id.startsWith('S')) return 'SL';                     // Sleeper
  if (id.startsWith('G')) return 'GR';                     // Garib Rath
  if (id === 'H1') return 'AC1';
  if (id === 'PC') return 'PC';
  return 'GEN';
}

// ---------- Train type classification ----------
function classifyTrain(trainName) {
  const n = trainName.toLowerCase();
  if (n.includes('rajdhani')) return 'rajdhani';
  if (n.includes('shatabdi')) return 'shatabdi';
  if (n.includes('garib rath')) return 'garib_rath';
  return 'express';
}

// ---------- Base density ranges by coach type & train type ----------
function getBaseRange(coachType, trainType) {
  // [min, max] passengers (can exceed COACH_CAPACITY for overcrowding)
  const ranges = {
    EOG: [0, 0],
    PC:  [5, 20],
    AC1: {
      rajdhani: [70, 100],
      shatabdi: [75, 108],
      default:  [55, 90],
    },
    EC: {
      shatabdi: [80, 112],
      default:  [60, 95],
    },
    AC3: {
      rajdhani:  [80, 105],
      shatabdi:  [80, 108],
      garib_rath:[90, 130],
      default:   [70, 118],
    },
    CC: {
      shatabdi: [78, 110],
      default:  [70, 110],
    },
    SL: {
      rajdhani:  [75, 113],
      express:   [85, 143],
      garib_rath:[90, 143],
      default:   [80, 130],
    },
    GR: {
      garib_rath: [90, 155],
      default:    [85, 140],
    },
    GEN: {
      express:   [100, 167],
      garib_rath:[95, 167],
      default:   [95, 160],
    },
  };

  const r = ranges[coachType];
  if (!r) return [60, 110];
  if (Array.isArray(r)) return r;
  return r[trainType] || r.default || [60, 110];
}

// ---------- Status from passenger count ----------
function calcStatus(passengers) {
  const pct = (passengers / COACH_CAPACITY) * 100;
  if (pct > 100) return 'Critical';
  if (pct >= 71)  return 'High';
  if (pct >= 41)  return 'Moderate';
  return 'Low';
}

// ---------- Recommendation text ----------
function buildRecommendation(coachId, status, passengers) {
  if (status === 'Critical')
    return `Coach ${coachId} is overcrowded (${passengers}/${COACH_CAPACITY}). Dispatch RPF at next station immediately.`;
  if (status === 'High')
    return `Coach ${coachId} has high density. Alert TC to monitor and manage boarding.`;
  if (status === 'Moderate')
    return `Coach ${coachId} is moderately occupied. Standard operations.`;
  return `Coach ${coachId} is comfortable. No action needed.`;
}

// ---------- Alert generation ----------
let alertSeq = 1;
function generateAlert(trainNo, trainName, coachId, passengers, prevPassengers) {
  const pct    = Math.round((passengers / COACH_CAPACITY) * 100);
  const rise   = passengers - prevPassengers;
  const isCrit = passengers > COACH_CAPACITY;
  const isRapid = rise >= 8;

  if (!isCrit && !isRapid) return null;

  const id = `ALT-SIM-${String(alertSeq++).padStart(4, '0')}`;
  let severity = isCrit ? 'Critical' : 'High';
  let description = isCrit
    ? `Overcrowding in ${trainNo} · ${coachId} · ${passengers}/${COACH_CAPACITY} · CRITICAL`
    : `Rapid rise in ${trainNo} · ${coachId}: +${rise} passengers in last cycle`;

  return {
    id,
    severity,
    trainNo,
    trainName,
    coachId,
    passengers,
    capacity: COACH_CAPACITY,
    densityPct: pct,
    description,
    timestamp: new Date().toISOString(),
    status: 'Active',
  };
}

// ---------- State ----------
const liveState = {};   // { [trainNo]: { trainNo, trainName, coaches: [...], updatedAt } }
const alertLog  = [];   // rolling last 50 alerts
const MAX_ALERTS = 50;

// ---------- Init ----------
function initState() {
  for (const train of TRAINS) {
    const trainType = classifyTrain(train.name);
    const coaches = train.coaches.map((coachId) => {
      const type = classifyCoach(coachId);
      const [mn, mx] = getBaseRange(type, trainType);
      const passengers = Math.round(mn + Math.random() * (mx - mn));
      const status = calcStatus(passengers);
      return {
        coachId,
        coachType: type,
        passengers: Math.max(0, passengers),
        capacity: COACH_CAPACITY,
        densityPct: Math.round((passengers / COACH_CAPACITY) * 100),
        status,
        recommendation: buildRecommendation(coachId, status, passengers),
        lastUpdated: new Date().toISOString(),
      };
    });
    liveState[train.trainNo] = {
      trainNo: train.trainNo,
      trainName: train.name,
      coaches,
      updatedAt: new Date().toISOString(),
    };
  }
}

// ---------- Tick update ----------
function tick() {
  const now = new Date().toISOString();
  for (const train of TRAINS) {
    const state = liveState[train.trainNo];
    const trainType = classifyTrain(train.name);

    const updatedCoaches = state.coaches.map((coach) => {
      if (coach.coachType === 'EOG') return coach; // non-passenger coaches stay 0

      const [mn, mx] = getBaseRange(coach.coachType, trainType);
      // Drift ±4 passengers per tick, clamped to realistic range
      const drift = Math.round((Math.random() - 0.45) * 8);
      let newPassengers = Math.max(mn, Math.min(mx, coach.passengers + drift));
      // Occasionally spike a GEN/SL coach
      if ((coach.coachType === 'GEN' || coach.coachType === 'SL') && Math.random() < 0.04) {
        newPassengers = Math.min(mx, newPassengers + Math.round(Math.random() * 15));
      }
      // Occasionally drop
      if (Math.random() < 0.03) {
        newPassengers = Math.max(mn, newPassengers - Math.round(Math.random() * 10));
      }

      const status = calcStatus(newPassengers);
      const densityPct = Math.round((newPassengers / COACH_CAPACITY) * 100);

      // Alert check
      const alert = generateAlert(train.trainNo, train.name, coach.coachId, newPassengers, coach.passengers);
      if (alert) {
        alertLog.unshift(alert);
        if (alertLog.length > MAX_ALERTS) alertLog.pop();
      }

      return {
        ...coach,
        passengers: newPassengers,
        densityPct,
        status,
        recommendation: buildRecommendation(coach.coachId, status, newPassengers),
        lastUpdated: now,
      };
    });

    liveState[train.trainNo] = { ...state, coaches: updatedCoaches, updatedAt: now };
  }
}

// ---------- Start engine ----------
let engineTimer = null;

function startEngine() {
  if (engineTimer) return; // already running
  initState();
  // Tick every 3 seconds
  engineTimer = setInterval(tick, 3000);
  console.log('🚉 SeatSeek Simulation Engine started');
}

// ---------- Public getters ----------
function getAllTrains() {
  return Object.values(liveState).map((t) => {
    const criticalCount = t.coaches.filter(c => c.status === 'Critical').length;
    const highCount     = t.coaches.filter(c => c.status === 'High').length;
    const avgDensity    = (() => {
      const passenger = t.coaches.filter(c => c.coachType !== 'EOG');
      if (!passenger.length) return 0;
      return Math.round(passenger.reduce((a, c) => a + c.densityPct, 0) / passenger.length);
    })();
    return {
      trainNo: t.trainNo,
      trainName: t.trainName,
      criticalCount,
      highCount,
      avgDensity,
      coachCount: t.coaches.length,
      updatedAt: t.updatedAt,
    };
  });
}

function getTrainData(trainNo) {
  return liveState[trainNo] || null;
}

function getAlerts() {
  return alertLog.slice(0, 20); // last 20
}

module.exports = { startEngine, getAllTrains, getTrainData, getAlerts };
