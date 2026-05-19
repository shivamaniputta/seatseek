/**
 * LiveDangerZoneTable
 * Pulls real simulation data and renders a danger-zone table for the RPF dashboard.
 * This is a NEW standalone component — RPFDashboard.jsx is NOT modified.
 *
 * Usage:
 *   import LiveDangerZoneTable from '../../components/simulation/LiveDangerZoneTable';
 *   <LiveDangerZoneTable />
 */

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Train, MapPin, AlertTriangle, CheckCircle, Eye, RefreshCw } from 'lucide-react';
import { fetchAllSimTrains, fetchTrainSimulation } from '../../services/simulationApi';

const COACH_CAPACITY = 113;

function buildDangerCoaches(trains) {
  const rows = [];
  for (const t of trains) {
    if (!t.coaches) continue;
    for (const c of t.coaches) {
      if (c.coachType === 'EOG' || c.coachType === 'PC') continue;
      if (c.densityPct >= 80) {
        rows.push({
          key: `${t.trainNo}-${c.coachId}`,
          trainNo: t.trainNo,
          trainName: t.trainName,
          coachId: c.coachId,
          passengers: c.passengers,
          capacity: c.capacity,
          densityPct: c.densityPct,
          status: c.status,
          recommendation: c.recommendation,
        });
      }
    }
  }
  // Sort: Critical first, then by density desc
  return rows.sort((a, b) => {
    const order = { Critical: 0, High: 1, Moderate: 2, Low: 3 };
    const diff = (order[a.status] ?? 9) - (order[b.status] ?? 9);
    if (diff !== 0) return diff;
    return b.densityPct - a.densityPct;
  });
}

export default function LiveDangerZoneTable() {
  const [dangerRows, setDangerRows]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [lastUpdated, setLastUpdated]   = useState(null);
  const [dispatched, setDispatched]     = useState(new Set());
  const [monitored, setMonitored]       = useState(new Set());

  const load = useCallback(async () => {
    try {
      // Get summary first, then fetch full coach data for each train
      const summaries = await fetchAllSimTrains();
      const trainData = await Promise.all(
        summaries.map(s => fetchTrainSimulation(s.trainNo))
      );
      const danger = buildDangerCoaches(trainData.filter(Boolean));
      setDangerRows(danger);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('[LiveDangerZoneTable]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [load]);

  const toggleDispatched = (key) =>
    setDispatched(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s; });

  const toggleMonitored = (key) =>
    setMonitored(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s; });

  return (
    <div className="rounded-2xl bg-[var(--card-bg)] backdrop-blur-xl border border-[var(--border-primary)] overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="p-5 border-b border-[var(--border-primary)] flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <Shield size={20} className="text-orange-500" />
          Live Simulation Danger Zones
        </h3>
        <div className="flex items-center gap-3">
          {loading && <RefreshCw size={14} className="text-[var(--text-muted)] animate-spin" />}
          <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-primary)]">
            {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Loading…'}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto max-h-[480px]">
        <table className="w-full text-left border-collapse min-w-[750px]">
          <thead>
            <tr className="bg-[var(--bg-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-primary)]">
              <th className="p-4 font-bold pl-6">Train</th>
              <th className="p-4 font-bold">Coach</th>
              <th className="p-4 font-bold">Passengers</th>
              <th className="p-4 font-bold">Density</th>
              <th className="p-4 font-bold">Threat</th>
              <th className="p-4 font-bold text-right pr-6">Action</th>
            </tr>
          </thead>
          <tbody>
            {dangerRows.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-[var(--text-muted)] text-sm">
                  No danger zones detected across the network.
                </td>
              </tr>
            )}
            <AnimatePresence>
              {dangerRows.map((row, idx) => (
                <motion.tr
                  key={row.key}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b border-[var(--border-primary)] hover:bg-[var(--card-hover)] transition-colors"
                >
                  {/* Train */}
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <Train className="text-blue-500" size={16} />
                      </div>
                      <div>
                        <div className="font-bold text-[var(--text-primary)] text-sm">{row.trainNo}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{row.trainName}</div>
                      </div>
                    </div>
                  </td>

                  {/* Coach */}
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-lg font-bold text-sm border
                      ${row.status === 'Critical'
                        ? 'bg-red-500/15 text-red-500 border-red-500/30'
                        : 'bg-orange-500/15 text-orange-500 border-orange-500/30'
                      }`}
                    >
                      {row.coachId}
                    </span>
                  </td>

                  {/* Passengers */}
                  <td className="p-4 text-sm font-semibold text-[var(--text-primary)]">
                    {row.passengers}
                    <span className="text-[var(--text-muted)] font-normal">/{row.capacity}</span>
                  </td>

                  {/* Density bar */}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border-primary)]">
                        <div
                          className={`h-full rounded-full transition-all duration-500
                            ${row.status === 'Critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-orange-500'}`}
                          style={{ width: `${Math.min(row.densityPct, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-[var(--text-primary)]">{row.densityPct}%</span>
                    </div>
                  </td>

                  {/* Threat badge */}
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border
                      ${row.status === 'Critical'
                        ? 'bg-red-500/15 text-red-500 border-red-500/30 animate-pulse'
                        : 'bg-orange-500/15 text-orange-500 border-orange-500/30'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${row.status === 'Critical' ? 'bg-red-500' : 'bg-orange-500'}`} />
                      {row.status === 'Critical' ? 'CRITICAL' : 'HIGH'}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="p-4 text-right pr-6">
                    <div className="flex justify-end gap-2">
                      {dispatched.has(row.key) ? (
                        <span className="px-3 py-1.5 bg-green-500/15 text-green-500 text-xs font-bold rounded-lg border border-green-500/30 flex items-center gap-1">
                          <CheckCircle size={12} /> Dispatched
                        </span>
                      ) : (
                        <button
                          onClick={() => toggleDispatched(row.key)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors shadow-[0_0_10px_rgba(59,130,246,0.2)] active:scale-95"
                        >
                          Dispatch
                        </button>
                      )}
                      {monitored.has(row.key) ? (
                        <span className="px-3 py-1.5 bg-amber-500/15 text-amber-500 text-xs font-bold rounded-lg border border-amber-500/30 flex items-center gap-1">
                          <Eye size={12} /> Monitoring
                        </span>
                      ) : (
                        <button
                          onClick={() => toggleMonitored(row.key)}
                          className="px-3 py-1.5 bg-[var(--bg-secondary)] hover:bg-amber-500/15 text-[var(--text-secondary)] hover:text-amber-500 text-xs font-semibold rounded-lg border border-[var(--border-primary)] hover:border-amber-500/30 transition-colors active:scale-95"
                        >
                          Monitor
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
