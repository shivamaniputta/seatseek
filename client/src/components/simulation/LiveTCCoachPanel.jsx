/**
 * LiveTCCoachPanel
 * TC Dashboard panel — fetches live coach density for a given train,
 * sorts by urgency, and shows recommended next coach.
 * 
 * This is a NEW standalone component. TCDashboard.jsx is NOT modified.
 *
 * Usage:
 *   import LiveTCCoachPanel from '../../components/simulation/LiveTCCoachPanel';
 *   <LiveTCCoachPanel trainNo="12723" trainName="Telangana Express" />
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Train, AlertTriangle, CheckCircle, Info, Users,
  ChevronRight, X, Wifi, RefreshCw
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useLiveTrainData } from '../../hooks/useLiveTrainData';

const STATUS_ORDER = { Critical: 0, High: 1, Moderate: 2, Low: 3 };

function getDensityClass(status) {
  switch (status) {
    case 'Critical': return 'text-red-500 border-red-500/30 bg-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.15)]';
    case 'High':     return 'text-orange-500 border-orange-500/30 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.15)]';
    case 'Moderate': return 'text-amber-500 border-amber-500/30 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.15)]';
    default:         return 'text-green-500 border-green-500/30 bg-green-500/10';
  }
}

function StatusIcon({ status }) {
  switch (status) {
    case 'Critical': return <AlertTriangle size={16} className="text-red-500 animate-pulse" />;
    case 'High':     return <AlertTriangle size={16} className="text-orange-500" />;
    case 'Moderate': return <Info size={16} className="text-amber-500" />;
    default:         return <CheckCircle size={16} className="text-green-500" />;
  }
}

function PieColor(status) {
  switch (status) {
    case 'Critical': return '#ef4444';
    case 'High':     return '#f97316';
    case 'Moderate': return '#f59e0b';
    default:         return '#22c55e';
  }
}

export default function LiveTCCoachPanel({ trainNo, trainName }) {
  const { data, loading, supported } = useLiveTrainData(trainNo, 10000);
  const [selectedCoach, setSelectedCoach] = useState(null);

  const passengerCoaches = (data?.coaches || [])
    .filter(c => c.coachType !== 'EOG' && c.coachType !== 'PC');

  const sorted = [...passengerCoaches].sort((a, b) =>
    (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9)
  );

  const criticalCount = sorted.filter(c => c.status === 'Critical').length;
  const avgDensity    = sorted.length
    ? Math.round(sorted.reduce((s, c) => s + c.densityPct, 0) / sorted.length)
    : 0;
  const recommended   = [...passengerCoaches].sort((a, b) => a.densityPct - b.densityPct)[0];

  if (loading && !data) {
    return (
      <div className="animate-pulse rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] p-6 space-y-4">
        <div className="h-5 w-40 bg-[var(--bg-secondary)] rounded" />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-[var(--bg-secondary)]" />)}
        </div>
        <div className="h-48 rounded-xl bg-[var(--bg-secondary)]" />
      </div>
    );
  }

  if (supported === false) {
    return (
      <div className="rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] p-6 text-center text-sm text-[var(--text-muted)]">
        Simulation not available for this train.
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Main */}
      <div className="flex-1 space-y-5">
        {/* Mini stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Train', value: trainNo, sub: trainName, color: 'text-blue-500', icon: <Train size={16} className="text-blue-500" /> },
            { label: 'Critical Coaches', value: criticalCount, sub: 'Needs audit', color: 'text-red-500', icon: <AlertTriangle size={16} className="text-red-500 animate-pulse" /> },
            { label: 'Avg Density', value: `${avgDensity}%`, sub: 'Live estimate', color: 'text-amber-500', icon: <Users size={16} className="text-amber-500" /> },
            { label: 'Recommended', value: recommended?.coachId || '—', sub: `${recommended?.densityPct ?? 0}% density`, color: 'text-green-500', icon: <CheckCircle size={16} className="text-green-500" /> },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] shadow-sm"
            >
              <div className="flex items-center gap-2 mb-2 text-[var(--text-secondary)]">
                {s.icon}
                <span className="text-[10px] font-bold uppercase tracking-wider">{s.label}</span>
              </div>
              <div className={`text-xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-[var(--text-muted)] mt-1">{s.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Recommended banner */}
        {recommended && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-500/5 border border-green-500/20 text-sm">
            <CheckCircle size={16} className="text-green-500 shrink-0" />
            <span className="text-[var(--text-secondary)]">
              Recommended next coach: <span className="font-bold text-green-400">{recommended.coachId}</span>
              {' '}· {recommended.passengers}/{recommended.capacity} passengers · {recommended.densityPct}% density
            </span>
          </div>
        )}

        {/* Coach priority table */}
        <div className="rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] overflow-hidden">
          <div className="p-5 border-b border-[var(--border-primary)] flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Train size={16} className="text-blue-500" />
              Coach Priority List
            </h3>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-500">
                <Wifi size={10} /> LIVE
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded-full border border-[var(--border-primary)]">
                Sorted by Urgency
              </span>
            </div>
          </div>

          <div className="overflow-auto max-h-[400px]">
            <table className="w-full text-left border-collapse min-w-[420px]">
              <thead>
                <tr className="bg-[var(--bg-secondary)] text-[10px] uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-primary)]">
                  <th className="p-3 pl-5 font-bold">Coach</th>
                  <th className="p-3 font-bold">Passengers</th>
                  <th className="p-3 font-bold">Density</th>
                  <th className="p-3 font-bold">Status</th>
                  <th className="p-3 text-right pr-5 font-bold">Details</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((coach, idx) => (
                  <motion.tr
                    key={`${coach.coachId}-${idx}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    onClick={() => setSelectedCoach(selectedCoach?.coachId === coach.coachId ? null : coach)}
                    className={`border-b border-[var(--border-primary)] cursor-pointer hover:bg-[var(--card-hover)] transition-colors
                      ${selectedCoach?.coachId === coach.coachId ? 'bg-[var(--bg-secondary)]' : ''}`}
                  >
                    <td className="p-3 pl-5">
                      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border font-bold text-sm transition-all ${getDensityClass(coach.status)}`}>
                        {coach.coachId}
                      </div>
                    </td>
                    <td className="p-3 text-sm font-semibold text-[var(--text-primary)]">
                      {coach.passengers}
                      <span className="text-[var(--text-muted)] font-normal text-xs">/{coach.capacity}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-28 h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border-primary)]">
                          <div
                            className={`h-full rounded-full transition-all duration-500
                              ${coach.status === 'Critical' ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]'
                                : coach.status === 'High' ? 'bg-orange-500'
                                : coach.status === 'Moderate' ? 'bg-amber-500'
                                : 'bg-green-500'}`}
                            style={{ width: `${Math.min(coach.densityPct, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[var(--text-primary)]">{coach.densityPct}%</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <StatusIcon status={coach.status} />
                        <span className="text-xs font-medium text-[var(--text-secondary)]">{coach.status}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right pr-5">
                      <button className="p-1.5 rounded-lg bg-[var(--bg-secondary)] hover:bg-blue-500/10 text-[var(--text-secondary)] hover:text-blue-500 border border-[var(--border-primary)] transition-all">
                        <ChevronRight size={15} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Side Panel */}
      <AnimatePresence>
        {selectedCoach && (
          <motion.div
            initial={{ opacity: 0, x: 30, width: 0 }}
            animate={{ opacity: 1, x: 0, width: 340 }}
            exit={{ opacity: 0, x: 30, width: 0 }}
            className="w-full lg:w-[340px] shrink-0 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="p-5 flex items-center justify-between border-b border-[var(--border-primary)]">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Coach {selectedCoach.coachId} — Live</h3>
              <button onClick={() => setSelectedCoach(null)} className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Donut */}
              <div className="h-40 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Occupied', value: Math.min(selectedCoach.densityPct, 100) },
                        { name: 'Empty', value: Math.max(100 - selectedCoach.densityPct, 0) },
                      ]}
                      cx="50%" cy="50%"
                      innerRadius={48} outerRadius={68}
                      paddingAngle={3} dataKey="value" stroke="none"
                    >
                      <Cell fill={PieColor(selectedCoach.status)} />
                      <Cell fill="var(--border-primary)" />
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-primary)', borderRadius: 10 }}
                      itemStyle={{ color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                  <span className="text-2xl font-extrabold text-[var(--text-primary)]">{selectedCoach.densityPct}%</span>
                  <span className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider">Density</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                  <div className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Directive</div>
                  <p className="text-xs text-[var(--text-primary)] font-semibold leading-relaxed">{selectedCoach.recommendation}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                    <div className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Passengers</div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">{selectedCoach.passengers}/{selectedCoach.capacity}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                    <div className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Status</div>
                    <div className={`text-sm font-bold ${getDensityClass(selectedCoach.status).split(' ')[0]}`}>{selectedCoach.status}</div>
                  </div>
                </div>

                <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-all shadow-[0_0_14px_rgba(59,130,246,0.2)] active:scale-95">
                  Log TC Inspection
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
