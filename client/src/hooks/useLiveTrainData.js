/**
 * SeatSeek Simulation Hooks
 * useLiveTrainData — polls /api/simulation/train/:trainNo every 10s
 * useLiveAlerts    — polls /api/simulation/alerts every 10s
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchTrainSimulation, fetchSimAlerts } from '../services/simulationApi';

// ---- useLiveTrainData -----------------------------------------------

/**
 * @param {string|null} trainNo
 * @param {number} [pollInterval=10000]
 */
export function useLiveTrainData(trainNo, pollInterval = 10000) {
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [supported, setSupported] = useState(null); // null=unknown, true, false

  const poll = useCallback(async () => {
    if (!trainNo) return;
    try {
      setError(null);
      const result = await fetchTrainSimulation(trainNo);
      if (result === null) {
        setSupported(false);
        setData(null);
      } else {
        setSupported(true);
        setData(result);
      }
    } catch (err) {
      setError(err.message);
    }
  }, [trainNo]);

  useEffect(() => {
    if (!trainNo) return;
    setLoading(true);
    setSupported(null);
    poll().finally(() => setLoading(false));

    const timer = setInterval(poll, pollInterval);
    return () => clearInterval(timer);
  }, [trainNo, pollInterval, poll]);

  return { data, loading, error, supported };
}

// ---- useLiveAlerts --------------------------------------------------

/**
 * @param {number} [pollInterval=10000]
 */
export function useLiveAlerts(pollInterval = 10000) {
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(false);
  const hasFetched            = useRef(false);

  const poll = useCallback(async () => {
    try {
      const result = await fetchSimAlerts();
      setAlerts(result);
    } catch {
      // silently ignore — alerts are supplementary
    }
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      setLoading(true);
      hasFetched.current = true;
      poll().finally(() => setLoading(false));
    }
    const timer = setInterval(poll, pollInterval);
    return () => clearInterval(timer);
  }, [pollInterval, poll]);

  return { alerts, loading };
}
