/**
 * CoachCrowdVisualizer
 * A self-contained React component that displays live crowd density per coach.
 * Uses useLiveTrainData hook — no existing components modified.
 *
 * Usage:
 *   import CoachCrowdVisualizer from '../components/simulation/CoachCrowdVisualizer';
 *   <CoachCrowdVisualizer trainNo="12723" />
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, AlertTriangle, CheckCircle, Info, Wifi, WifiOff } from 'lucide-react';
import { useLiveTrainData } from '../../hooks/useLiveTrainData';

// ---- Status helpers ------------------------------------------------

const STATUS_CONFIG = {
  Low:      { color: 'text-green-500',  bg: 'bg-green-500/10',  border: 'border-green-500/30',  bar: 'bg-green-500',  label: 'LOW',      pulse: false },
  Moderate: { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', bar: 'bg-yellow-500', label: 'MODERATE', pulse: false },
  High:     { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', bar: 'bg-orange-500', label: 'HIGH',     pulse: false },
  Critical: { color: 'text-red-500',    bg: 'bg-red-500/10',    border: 'border-red-500/40',    bar: 'bg-red-500',    label: 'CRITICAL', pulse: true  },
};

const GHOST_CONFIG = { color: 'text-gray-400', bg: 'bg-gray-500/5', border: 'border-gray-500/20', bar: 'bg-gray-500', label: '—', pulse: false };

function getConfig(status) {
  return STATUS_CONFIG[status] || GHOST_CONFIG;
}

// ---- Coach Card ----------------------------------------------------

function CoachCard({ coach, index }) {
  const cfg = getConfig(coach.status);
  const isEOG = coach.coachType === 'EOG';

  if (isEOG) {
    return (
      <div className="flex flex-col items-center justify-center w-16 h-20 rounded-lg bg-gray-500/5 border border-gray-500/15 opacity-40">
        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">EOG</span>
      </div>
    );
  }

  const barWidth = Math.min(coach.densityPct, 139); // cap bar at 139%
  const displayPct = Math.round(barWidth);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className={`relative flex flex-col items-center justify-between w-[72px] h-24 rounded-xl border p-2 transition-all duration-300 cursor-default
        ${cfg.bg} ${cfg.border}
        ${cfg.pulse ? 'animate-[pulse_1.4s_ease-in-out_infinite]' : ''}
      `}
    >
      {/* Coach label */}
      <span className={`text-xs font-black tracking-tight ${cfg.color}`}>{coach.coachId}</span>

      {/* Passenger count */}
      <div className="text-center">
        <div className="text-[11px] font-black text-[var(--text-primary)] leading-none">
          {coach.passengers}
          <span className="text-[9px] text-[var(--text-muted)] font-semibold">/{coach.capacity}</span>
        </div>
        <div className={`text-[9px] font-black mt-0.5 ${cfg.color}`}>{displayPct}%</div>
      </div>

      {/* Density bar */}
      <div className="w-full h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`}
          style={{ width: `${Math.min(displayPct, 100)}%` }}
        />
      </div>

      {/* Critical glow ring */}
      {coach.status === 'Critical' && (
        <div className="absolute inset-0 rounded-xl border border-red-500/60 shadow-[0_0_12px_rgba(239,68,68,0.3)] pointer-events-none" />
      )}
    </motion.div>
  );
}

// ---- Unsupported Placeholder ----------------------------------------

function UnsupportedTrain() {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-500/10 flex items-center justify-center border border-gray-500/20">
        <WifiOff className="w-7 h-7 text-gray-500" />
      </div>
      <div>
        <p className="text-sm font-bold text-[var(--text-secondary)]">SeatSeek is currently not implemented for this train.</p>
        <p className="text-xs text-[var(--text-muted)] mt-1">Coach crowd visualization is only available for 30 supported trains.</p>
      </div>
      {/* Grey placeholder coaches */}
      <div className="flex gap-2 flex-wrap justify-center mt-2 opacity-30">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-[64px] h-20 rounded-xl bg-gray-500/10 border border-gray-500/20" />
        ))}
      </div>
    </div>
  );
}

// ---- Main Visualizer -----------------------------------------------

export default function CoachCrowdVisualizer({ trainNo }) {
  const { data, loading, error, supported } = useLiveTrainData(trainNo, 10000);

  const passengerCoaches = data?.coaches?.filter(c => c.coachType !== 'EOG') || [];
  const criticalCount = passengerCoaches.filter(c => c.status === 'Critical').length;
  const highCount     = passengerCoaches.filter(c => c.status === 'High').length;
  const avgDensity    = passengerCoaches.length
    ? Math.round(passengerCoaches.reduce((a, c) => a + c.densityPct, 0) / passengerCoaches.length)
    : 0;

  // ---- Render states ----

  if (loading && !data) {
    return (
      <div className="animate-pulse space-y-4 py-6">
        <div className="h-6 w-48 bg-[var(--bg-secondary)] rounded-lg" />
        <div className="flex gap-2 overflow-x-auto">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="w-[72px] h-24 rounded-xl bg-[var(--bg-secondary)] shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (supported === false) {
    return <UnsupportedTrain />;
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 py-6 text-sm text-red-500">
        <AlertTriangle size={18} />
        <span>Simulation unavailable: {error}</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-blue-500" />
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
            Live Coach Density
          </h3>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/30 text-[10px] font-bold text-green-500">
            <Wifi size={10} /> LIVE
          </span>
        </div>

        {/* Quick stats */}
        <div className="flex items-center gap-3 text-[11px] font-bold">
          {criticalCount > 0 && (
            <span className="flex items-center gap-1 text-red-500">
              <AlertTriangle size={12} className="animate-pulse" /> {criticalCount} Critical
            </span>
          )}
          {highCount > 0 && (
            <span className="text-orange-500">{highCount} High</span>
          )}
          <span className="text-[var(--text-muted)]">Avg {avgDensity}%</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[10px] font-bold text-[var(--text-muted)]">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <span key={key} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${cfg.bar}`} />
            {cfg.label}
          </span>
        ))}
      </div>

      {/* Coach strip — horizontal scroll */}
      <div className="overflow-x-auto no-scrollbar">
        <div className="flex items-end gap-2 py-2 min-w-max px-1">
          {data.coaches.map((coach, idx) => (
            <CoachCard key={`${coach.coachId}-${idx}`} coach={coach} index={idx} />
          ))}
        </div>
      </div>

      {/* Recommended next coach banner */}
      {passengerCoaches.length > 0 && (() => {
        const sorted = [...passengerCoaches].sort((a, b) => a.densityPct - b.densityPct);
        const best = sorted[0];
        return (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-500/5 border border-blue-500/20 text-sm">
            <CheckCircle size={16} className="text-blue-500 shrink-0" />
            <span className="text-[var(--text-secondary)]">
              <span className="font-bold text-blue-400">{best.coachId}</span> is the least crowded coach
              ({best.passengers}/{best.capacity} · {best.densityPct}%)
            </span>
          </div>
        );
      })()}

      <p className="text-[10px] text-[var(--text-muted)] text-right">
        Updated {data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString() : '—'}
      </p>
    </div>
  );
}
