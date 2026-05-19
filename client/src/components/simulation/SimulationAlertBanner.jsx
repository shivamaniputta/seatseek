/**
 * SimulationAlertBanner
 * Displays live simulation alerts at the top of TC/RPF dashboards.
 * Completely self-contained — drop this anywhere without touching existing code.
 *
 * Usage:
 *   import SimulationAlertBanner from '../../components/simulation/SimulationAlertBanner';
 *   <SimulationAlertBanner />
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Bell, BellOff, ChevronDown, ChevronUp } from 'lucide-react';
import { useLiveAlerts } from '../../hooks/useLiveTrainData';

export default function SimulationAlertBanner() {
  const { alerts, loading } = useLiveAlerts(10000);
  const [dismissed, setDismissed] = useState(new Set());
  const [expanded, setExpanded] = useState(false);

  const visible = alerts.filter(a => !dismissed.has(a.id));
  const critical = visible.filter(a => a.severity === 'Critical');
  const high     = visible.filter(a => a.severity === 'High');

  if (loading && alerts.length === 0) return null;
  if (visible.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/5 border border-green-500/20 text-xs text-green-500 font-semibold">
        <BellOff size={14} />
        No active simulation alerts
      </div>
    );
  }

  const shown = expanded ? visible : visible.slice(0, 3);

  return (
    <div className="space-y-2">
      {/* Summary pill */}
      <div className="flex items-center gap-3 text-xs font-bold text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <Bell size={13} className="text-orange-500" />
          Live Alerts
        </span>
        {critical.length > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 border border-red-500/30 animate-pulse">
            {critical.length} Critical
          </span>
        )}
        {high.length > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-500 border border-orange-500/30">
            {high.length} High
          </span>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {shown.map((alert) => (
          <motion.div
            key={alert.id}
            layout
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`relative flex items-start justify-between gap-3 px-4 py-3 rounded-xl border text-sm
              ${alert.severity === 'Critical'
                ? 'bg-red-500/8 border-red-500/30'
                : 'bg-orange-500/8 border-orange-500/30'
              }`}
          >
            <div className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full
              ${alert.severity === 'Critical' ? 'bg-red-500' : 'bg-orange-500'}`}
            />
            <div className="flex items-start gap-3 pl-2 min-w-0">
              <AlertTriangle
                size={15}
                className={`shrink-0 mt-0.5 ${alert.severity === 'Critical' ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}
              />
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text-primary)] leading-snug text-xs line-clamp-2">
                  {alert.description}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5 font-mono">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => setDismissed(prev => new Set([...prev, alert.id]))}
              className="shrink-0 p-1 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {visible.length > 3 && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? 'Show less' : `+${visible.length - 3} more alerts`}
        </button>
      )}
    </div>
  );
}
