import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { mockAlerts } from '../data/mockData';
import { AlertTriangle, Clock, MapPin, UserCheck, ShieldAlert, CheckCircle, ArrowUpRight, Check } from 'lucide-react';

const RPFAlerts = () => {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filter, setFilter] = useState('All');
  const [actionFeedback, setActionFeedback] = useState(null);

  const filteredAlerts = filter === 'All' 
    ? alerts 
    : alerts.filter(a => a.status === filter);

  const getSeverityStyle = (severity) => {
    switch(severity) {
      case 'Critical': return 'bg-red-500/20 text-red-500 dark:text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.15)]';
      case 'High': return 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30';
      case 'Moderate': return 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30';
      default: return 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Active': return <ShieldAlert size={16} className="text-red-500 dark:text-red-400" />;
      case 'In Progress': return <Clock size={16} className="text-amber-500 dark:text-amber-400" />;
      case 'Resolved': return <CheckCircle size={16} className="text-green-500 dark:text-green-400" />;
      default: return null;
    }
  };

  const handleAssign = (id) => {
    setAlerts(prev => prev.map(alert => {
      if (alert.id === id) {
        return {
          ...alert,
          assigned: 'RPF-WL-01',
          status: 'In Progress'
        };
      }
      return alert;
    }));
    triggerFeedback('Alert assigned to RPF-WL-01');
  };

  const handleEscalate = (id) => {
    setAlerts(prev => prev.map(alert => {
      if (alert.id === id) {
        return {
          ...alert,
          severity: 'Critical',
          description: alert.description.includes('[ESCALATED]') ? alert.description : `${alert.description} [ESCALATED]`,
          status: 'In Progress'
        };
      }
      return alert;
    }));
    triggerFeedback('Alert escalated to Critical priority');
  };

  const handleResolve = (id) => {
    setAlerts(prev => prev.map(alert => {
      if (alert.id === id) {
        return {
          ...alert,
          status: 'Resolved'
        };
      }
      return alert;
    }));
    triggerFeedback('Alert marked as Resolved successfully');
  };

  const triggerFeedback = (message) => {
    setActionFeedback(message);
    setTimeout(() => {
      setActionFeedback(null);
    }, 3000);
  };

  return (
    <div className="h-full flex flex-col gap-6 relative transition-colors duration-300">
      {/* Toast Feedback */}
      <AnimatePresence>
        {actionFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[var(--bg-elevated)] border border-blue-500/30 px-6 py-3 rounded-full text-blue-600 dark:text-blue-400 text-sm font-semibold shadow-[0_0_30px_rgba(59,130,246,0.15)] backdrop-blur-md flex items-center gap-2 transition-all"
          >
            <Check size={16} className="text-blue-500 dark:text-blue-400" />
            {actionFeedback}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {['All', 'Active', 'In Progress', 'Resolved'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === f 
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.25)]' 
                  : 'bg-[var(--card-bg)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text-primary)] border border-[var(--border-primary)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="text-sm text-[var(--text-secondary)]">
          Showing <span className="text-[var(--text-primary)] font-bold">{filteredAlerts.length}</span> alerts
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 overflow-y-auto pr-2 custom-scrollbar pb-6">
        {filteredAlerts.map((alert, idx) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`p-5 pb-6 rounded-2xl bg-[var(--card-bg)] backdrop-blur-md border ${
              alert.severity === 'Critical' ? 'border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.05)]' : 'border-[var(--border-primary)]'
            } flex flex-col gap-4 relative transition-all duration-300`}
          >
            {/* Status Indicator line */}
            <div className={`absolute top-0 left-0 w-1.5 h-full rounded-l-2xl ${
              alert.status === 'Active' ? 'bg-red-500 animate-pulse' : alert.status === 'In Progress' ? 'bg-amber-500' : 'bg-green-500'
            }`}></div>

            <div className="flex justify-between items-start ml-2">
              <div className="flex gap-3">
                <div className={`px-2 py-1 rounded text-xs font-bold border ${getSeverityStyle(alert.severity)}`}>
                  {alert.severity}
                </div>
                <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-1 rounded border border-[var(--border-primary)]">
                  {getStatusIcon(alert.status)}
                  <span>{alert.status}</span>
                </div>
              </div>
              <div className="text-xs text-[var(--text-muted)] font-mono font-semibold">{alert.id}</div>
            </div>

            <div className="ml-2">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 leading-snug">{alert.description}</h3>
              
              <div className="grid grid-cols-2 gap-y-2 mt-4">
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <MapPin size={14} className="text-blue-500 dark:text-blue-400" />
                  <span>{alert.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Clock size={14} className="text-blue-500 dark:text-blue-400" />
                  <span>{new Date(alert.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] col-span-2">
                  <UserCheck size={14} className="text-blue-500 dark:text-blue-400" />
                  <span>Assigned: <span className="text-[var(--text-primary)] font-semibold">{alert.assigned}</span></span>
                </div>
              </div>
            </div>

            {/* Bottom Actions - Fixed descender clipping issue by adding py-2.5 and h-10 with generous line-height */}
            <div className="mt-2 ml-2 flex gap-2 pt-4 border-t border-[var(--border-primary)]">
              {alert.status !== 'Resolved' && (
                <>
                  <button 
                    onClick={() => handleAssign(alert.id)}
                    className="flex-1 h-10 px-3 text-sm font-bold rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-500/30 hover:bg-blue-500 hover:text-white transition-all flex items-center justify-center active:scale-95"
                  >
                    Assign
                  </button>
                  <button 
                    onClick={() => handleEscalate(alert.id)}
                    className="flex-1 h-10 px-3 text-sm font-bold rounded-lg bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 dark:border-red-500/30 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-1 active:scale-95"
                  >
                    Escalate <ArrowUpRight size={14} className="shrink-0" />
                  </button>
                </>
              )}
              {alert.status !== 'Resolved' && (
                <button 
                  onClick={() => handleResolve(alert.id)}
                  className="flex-1 h-10 px-3 text-sm font-bold rounded-lg bg-green-500/10 dark:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/20 dark:border-green-500/30 hover:bg-green-500 hover:text-white transition-all flex items-center justify-center active:scale-95"
                >
                  Resolve
                </button>
              )}
              {alert.status === 'Resolved' && (
                <div className="w-full text-center text-sm text-green-600 dark:text-green-400 font-bold py-2.5 bg-green-500/10 rounded-lg border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.05)]">
                  Incident Resolved Successfully
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RPFAlerts;
