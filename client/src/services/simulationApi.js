/**
 * SeatSeek Simulation API Service
 * Frontend-side fetch wrappers for /api/simulation/* endpoints.
 * This is a NEW file — it does NOT modify api.js or any existing service.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'https://seatseek.onrender.com/api';
const SIM_BASE = `${API_BASE}/simulation`;

/**
 * Fetch summary list of all 30 supported trains.
 * @returns {Promise<Array>}
 */
export async function fetchAllSimTrains() {
  const res = await fetch(`${SIM_BASE}/trains`);
  if (!res.ok) throw new Error('Simulation API error: /trains');
  const data = await res.json();
  return data.trains || [];
}

/**
 * Fetch full coach data for a specific train.
 * Returns null if train is not in the supported dataset (unsupported train).
 * @param {string} trainNo
 * @returns {Promise<Object|null>}
 */
export async function fetchTrainSimulation(trainNo) {
  const res = await fetch(`${SIM_BASE}/train/${trainNo}`);
  if (res.status === 404) return null; // unsupported train
  if (!res.ok) throw new Error(`Simulation API error: /train/${trainNo}`);
  return res.json();
}

/**
 * Fetch latest simulation alerts.
 * @returns {Promise<Array>}
 */
export async function fetchSimAlerts() {
  const res = await fetch(`${SIM_BASE}/alerts`);
  if (!res.ok) throw new Error('Simulation API error: /alerts');
  const data = await res.json();
  return data.alerts || [];
}
