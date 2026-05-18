import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Shield, MapPin, Train, X, CheckCircle, Eye } from 'lucide-react';
import { mockAlerts, mockCoaches } from '../data/mockData';

const RPFDashboard = () => {
  const [activeAlert, setActiveAlert] = useState(mockAlerts[0]);
  const [alertResolved, setAlertResolved] = useState(false);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [selectedDangerCoach, setSelectedDangerCoach] = useState(null);
  const [dispatchedCoaches, setDispatchedCoaches] = useState([]);
  const [monitoredCoaches, setMonitoredCoaches] = useState([]);
  const [dispatchSuccess, setDispatchSuccess] = useState(false);

  const dangerCoaches = mockCoaches.filter(c => c.density >= 80);

  const handleDispatch = (coach) => {
    setSelectedDangerCoach(coach);
    setShowDispatchModal(true);
    setDispatchSuccess(false);
  };

  const confirmDispatch = () => {
    if (selectedDangerCoach) {
      setDispatchedCoaches(prev => [...prev, selectedDangerCoach.id || `${selectedDangerCoach.trainId}-${selectedDangerCoach.coachId}`]);
      setDispatchSuccess(true);
      setTimeout(() => {
        setShowDispatchModal(false);
        setDispatchSuccess(false);
      }, 1500);
    }
  };

  const handleMonitor = (coach) => {
    const coachKey = coach.id || `${coach.trainId}-${coach.coachId}`;
    if (!monitoredCoaches.includes(coachKey)) {
      setMonitoredCoaches(prev => [...prev, coachKey]);
    }
  };

  const handleResolve = () => {
    setAlertResolved(true);
  };

  const isDispatched = (coach) => {
    const key = coach.id || `${coach.trainId}-${coach.coachId}`;
    return dispatchedCoaches.includes(key);
  };

  const isMonitored = (coach) => {
    const key = coach.id || `${coach.trainId}-${coach.coachId}`;
    return monitoredCoaches.includes(key);
  };

  return (
    <div className="flex flex-col gap-6 h-full pb-8 transition-colors duration-300">
      {/* SECTION A - Emergency Alert Banner */}
      <AnimatePresence mode="wait">
        {!alertResolved ? (
          <motion.div 
            key="alert-active"
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="w-full rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent shadow-[0_0_40px_rgba(239,68,68,0.05)] relative"
          >
            <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]"></div>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 p-6 pl-7">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-red-500/20 flex items-center justify-center border border-red-500/40 shrink-0 mt-0.5">
                  <AlertTriangle className="text-red-500 animate-pulse" size={22} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest leading-none">
                      Critical
                    </span>
                    <span className="text-red-500 dark:text-red-400/70 text-xs font-mono font-semibold">{activeAlert.id}</span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                    {activeAlert.description}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-xs mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5">
                    <MapPin size={12} className="text-red-500 shrink-0" />
                    <span>{activeAlert.location}</span>
                    <span className="text-[var(--text-muted)] mx-0.5">•</span>
                    <span>Station: <span className="text-[var(--text-primary)] font-bold">WL</span></span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 pl-14 md:pl-0">
                <button 
                  onClick={() => handleDispatch({ trainId: '17406', coachId: 'B3', nextStation: 'WL', density: 112 })}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] active:scale-95 uppercase tracking-wider"
                >
                  Dispatch Team
                </button>
                <button 
                  onClick={handleResolve}
                  className="px-5 py-2.5 bg-[var(--card-bg)] hover:bg-green-600 text-[var(--text-secondary)] hover:text-white text-xs font-bold rounded-lg transition-all border border-[var(--border-primary)] hover:border-green-500/50 uppercase tracking-wider active:scale-95"
                >
                  Resolve
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="alert-resolved"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full rounded-2xl border border-green-500/30 bg-green-500/5 p-5 flex items-center gap-4 relative"
          >
            <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-green-500"></div>
            <CheckCircle className="text-green-500 shrink-0 ml-2" size={22} />
            <div>
              <h3 className="text-sm font-bold text-green-500 dark:text-green-400">Alert Resolved Successfully</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{activeAlert.id} — {activeAlert.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION B - Network Safety Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Critical Coaches', value: 3, color: 'text-red-500 dark:text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
          { label: 'High Density', value: 8, color: 'text-orange-500 dark:text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
          { label: 'Delayed Trains', value: 12, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
          { label: 'Trains Monitored', value: 45, color: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
          { label: 'Alerts Resolved', value: alertResolved ? 19 : 18, color: 'text-green-500 dark:text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' }
        ].map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }}
            className={`p-4 rounded-2xl border ${stat.border} ${stat.bg} backdrop-blur-md flex flex-col justify-center items-center text-center`}
          >
            <div className={`text-3xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider font-semibold">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* SECTION C - Danger Zone Table (Full Width) */}
      <div className="rounded-2xl bg-[var(--card-bg)] backdrop-blur-xl border border-[var(--border-primary)] overflow-hidden flex flex-col flex-1 min-h-[400px] transition-all duration-300">
        <div className="p-5 border-b border-[var(--border-primary)] flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Shield size={20} className="text-orange-500 dark:text-orange-400" />
            Network Safety Danger Zones
          </h3>
          <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-primary)]">
            Real-Time Telemetry
          </span>
        </div>
        
        <div className="overflow-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[var(--bg-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-primary)]">
                <th className="p-4 font-bold pl-6">Train</th>
                <th className="p-4 font-bold">Coach</th>
                <th className="p-4 font-bold">Current Location</th>
                <th className="p-4 font-bold">Density Status</th>
                <th className="p-4 font-bold">Threat Level</th>
                <th className="p-4 font-bold text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody>
              {dangerCoaches.map((coach, idx) => (
                <motion.tr 
                  key={coach.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="border-b border-[var(--border-primary)] hover:bg-[var(--card-hover)] transition-colors"
                >
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <Train className="text-blue-500 dark:text-blue-400" size={18} />
                      </div>
                      <div>
                        <div className="font-bold text-[var(--text-primary)]">{coach.trainId}</div>
                        <div className="text-xs text-[var(--text-muted)] font-medium">Express Route</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1.5 rounded-lg font-bold border ${
                      coach.density >= 100 
                        ? 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]' 
                        : 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30'
                    }`}>
                      {coach.coachId}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
                      <MapPin size={14} className="text-blue-500 dark:text-blue-400" />
                      <span>{coach.nextStation}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border-primary)]">
                        <div 
                          className={`h-full rounded-full ${
                            coach.density >= 100 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-orange-500'
                          }`}
                          style={{ width: `${Math.min(coach.density, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-[var(--text-primary)]">{coach.density}%</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                      coach.density >= 100 
                        ? 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 animate-pulse' 
                        : 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${coach.density >= 100 ? 'bg-red-500' : 'bg-orange-500'}`} />
                      {coach.density >= 100 ? 'CRITICAL' : 'HIGH'}
                    </span>
                  </td>
                  <td className="p-4 text-right pr-6">
                    <div className="flex justify-end gap-2">
                      {isDispatched(coach) ? (
                        <span className="px-4 py-2 bg-green-500/20 text-green-600 dark:text-green-400 text-xs font-bold rounded-lg border border-green-500/30 flex items-center gap-1.5">
                          <CheckCircle size={14} /> Dispatched
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleDispatch(coach)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors shadow-[0_0_10px_rgba(59,130,246,0.2)] active:scale-95"
                        >
                          Dispatch
                        </button>
                      )}
                      {isMonitored(coach) ? (
                        <span className="px-4 py-2 bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-lg border border-amber-500/30 flex items-center gap-1.5">
                          <Eye size={14} /> Monitoring
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleMonitor(coach)}
                          className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-amber-500/20 text-[var(--text-secondary)] hover:text-amber-600 dark:hover:text-amber-400 text-xs font-semibold rounded-lg border border-[var(--border-primary)] hover:border-amber-500/30 transition-colors active:scale-95"
                        >
                          Monitor
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispatch Modal */}
      <AnimatePresence>
        {showDispatchModal && selectedDangerCoach && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-2xl p-6 w-full max-w-md shadow-2xl transition-colors duration-300"
            >
              <AnimatePresence mode="wait">
                {!dispatchSuccess ? (
                  <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-[var(--text-primary)]">Confirm Dispatch</h3>
                      <button onClick={() => setShowDispatchModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                        <X size={20} />
                      </button>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                      <div className="p-4 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-primary)] text-sm text-[var(--text-primary)] leading-relaxed">
                        You are dispatching a team to Train <span className="font-bold text-blue-500 dark:text-blue-400">{selectedDangerCoach.trainId}</span>, Coach <span className="font-bold text-blue-500 dark:text-blue-400">{selectedDangerCoach.coachId}</span> at station <span className="font-bold text-blue-500 dark:text-blue-400">{selectedDangerCoach.nextStation}</span>.
                      </div>
                      
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded border-[var(--border-primary)] bg-[var(--bg-secondary)] text-blue-600 focus:ring-blue-500/50" />
                          Notify Next Station RPF Team
                        </label>
                        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded border-[var(--border-primary)] bg-[var(--bg-secondary)] text-blue-600 focus:ring-blue-500/50" />
                          Send Alert to onboard TC
                        </label>
                        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded border-[var(--border-primary)] bg-[var(--bg-secondary)] text-blue-600 focus:ring-blue-500/50" />
                          Auto-log Incident
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => setShowDispatchModal(false)} className="flex-1 py-2.5 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-medium hover:bg-[var(--card-bg)] border border-[var(--border-primary)] transition-colors active:scale-95">
                        Cancel
                      </button>
                      <button onClick={confirmDispatch} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 transition-colors shadow-[0_0_15px_rgba(59,130,246,0.3)] active:scale-95">
                        Confirm Dispatch
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-8 gap-4"
                  >
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/40">
                      <CheckCircle className="text-green-500" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">RPF Team Dispatched!</h3>
                    <p className="text-sm text-[var(--text-secondary)] text-center">
                      Team dispatched to <span className="text-blue-500 dark:text-blue-400 font-semibold">{selectedDangerCoach.nextStation}</span> for Train {selectedDangerCoach.trainId}, Coach {selectedDangerCoach.coachId}.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RPFDashboard;
