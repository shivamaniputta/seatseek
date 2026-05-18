import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { mockTrains, mockCoaches } from '../data/mockData';
import { AlertTriangle, Info, MapPin, Users, Train, CheckCircle, ChevronRight, X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const TCDashboard = () => {
  const [selectedTrain] = useState(mockTrains[0]);
  const [selectedCoach, setSelectedCoach] = useState(null);

  const trainCoaches = mockCoaches.filter(c => c.trainId === selectedTrain.id);
  const sortedCoaches = [...trainCoaches].sort((a, b) => b.density - a.density);

  const getDensityColor = (density) => {
    if (density >= 100) return 'text-red-500 border-red-500/30 bg-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.15)]';
    if (density >= 80) return 'text-orange-500 border-orange-500/30 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.15)]';
    if (density >= 60) return 'text-amber-500 border-amber-500/30 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.15)]';
    return 'text-green-500 border-green-500/30 bg-green-500/10';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Critical': return <AlertTriangle size={18} className="text-red-500 animate-pulse" />;
      case 'High': return <AlertTriangle size={18} className="text-orange-500" />;
      case 'Moderate': return <Info size={18} className="text-amber-500" />;
      default: return <CheckCircle size={18} className="text-green-500" />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full pb-8 transition-colors duration-300">
      {/* Main Content */}
      <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-1 custom-scrollbar">
        
        {/* Train Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all duration-500"></div>
            <div className="flex items-center gap-3 mb-3 text-[var(--text-secondary)]">
              <Train size={18} className="text-blue-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Assigned Train</span>
            </div>
            <div className="text-2xl font-bold text-[var(--text-primary)]">{selectedTrain.id}</div>
            <div className="text-sm text-blue-500 dark:text-blue-400 font-semibold mt-1.5">{selectedTrain.name}</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full blur-2xl group-hover:bg-green-500/10 transition-all duration-500"></div>
            <div className="flex items-center gap-3 mb-3 text-[var(--text-secondary)]">
              <MapPin size={18} className="text-green-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Next Station</span>
            </div>
            <div className="text-2xl font-bold text-[var(--text-primary)]">{selectedTrain.currentStation}</div>
            <div className="text-sm text-green-600 dark:text-green-400 font-semibold mt-1.5">Arriving in {selectedTrain.delay}</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-2xl transition-all duration-500"></div>
            <div className="flex items-center gap-3 mb-3 text-red-500 dark:text-red-400">
              <AlertTriangle size={18} className="animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider">Critical Coaches</span>
            </div>
            <div className="text-3xl font-extrabold text-[var(--text-primary)]">
              {trainCoaches.filter(c => c.density >= 100).length}
            </div>
            <div className="text-xs text-[var(--text-muted)] font-semibold mt-2">Requires immediate audit</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="p-5 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-primary)] shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500"></div>
            <div className="flex items-center gap-3 mb-3 text-[var(--text-secondary)]">
              <Users size={18} className="text-amber-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Avg Density</span>
            </div>
            <div className="text-3xl font-extrabold text-[var(--text-primary)]">
              {Math.round(trainCoaches.reduce((acc, curr) => acc + curr.density, 0) / trainCoaches.length)}%
            </div>
            <div className="text-xs text-[var(--text-muted)] font-semibold mt-2">Platform capacity stable</div>
          </motion.div>
        </div>

        {/* Coach Density Table */}
        <div className="rounded-2xl bg-[var(--card-bg)] backdrop-blur-xl border border-[var(--border-primary)] overflow-hidden flex-1 flex flex-col transition-all duration-300 min-h-[380px]">
          <div className="p-5 border-b border-[var(--border-primary)] flex items-center justify-between">
            <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Train size={18} className="text-blue-500" />
              Coach Priority List
            </h3>
            <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-primary)]">
              Sorted by Urgency
            </span>
          </div>
          
          <div className="overflow-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-[var(--bg-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-primary)] font-bold">
                  <th className="p-4 pl-6 font-bold">Coach</th>
                  <th className="p-4 font-bold">Density</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 text-right pr-6 font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedCoaches.map((coach, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={coach.id}
                    onClick={() => setSelectedCoach(coach)}
                    className={`border-b border-[var(--border-primary)] cursor-pointer hover:bg-[var(--card-hover)] transition-colors ${selectedCoach?.id === coach.id ? 'bg-[var(--bg-secondary)]' : ''}`}
                  >
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold border transition-all duration-300 ${getDensityColor(coach.density)}`}>
                          {coach.coachId}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-full max-w-[150px] h-2 bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border-primary)]">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${coach.density >= 100 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : coach.density >= 80 ? 'bg-orange-500' : 'bg-green-500'}`}
                            style={{ width: `${Math.min(coach.density, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">{coach.density}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(coach.status)}
                        <span className="text-sm font-medium text-[var(--text-secondary)]">{coach.status}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button className="p-2 rounded-lg bg-[var(--bg-secondary)] hover:bg-blue-500/10 text-[var(--text-secondary)] hover:text-blue-500 border border-[var(--border-primary)] transition-all">
                        <ChevronRight size={18} />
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
            initial={{ opacity: 0, y: 40, width: '100%', lg: { x: 40, y: 0, width: 360 } }}
            animate={{ opacity: 1, x: 0, y: 0, width: 360 }}
            exit={{ opacity: 0, x: 40, y: 40, width: 0 }}
            className="w-full lg:w-[360px] h-auto lg:h-full bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-2xl flex flex-col overflow-hidden shrink-0 shadow-2xl transition-colors duration-300"
          >
            <div className="p-5 flex items-center justify-between border-b border-[var(--border-primary)]">
              <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                Coach {selectedCoach.coachId} Overview
              </h3>
              <button onClick={() => setSelectedCoach(null)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-full hover:bg-[var(--bg-secondary)] transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              {/* Donut Chart */}
              <div className="h-44 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Occupied', value: Math.min(selectedCoach.density, 100) },
                        { name: 'Empty', value: Math.max(100 - selectedCoach.density, 0) }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill={selectedCoach.density >= 100 ? '#ef4444' : selectedCoach.density >= 80 ? '#f97316' : '#22c55e'} />
                      <Cell fill="var(--border-primary)" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-primary)', borderRadius: '12px' }}
                      itemStyle={{ color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-3xl font-extrabold text-[var(--text-primary)]">{selectedCoach.density}%</span>
                  <span className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mt-0.5">Density</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                  <div className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Operational Directive</div>
                  <div className="text-sm text-[var(--text-primary)] font-semibold leading-relaxed">{selectedCoach.recommendation}</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                    <div className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Telemetry Sync</div>
                    <div className="text-xs text-[var(--text-primary)] font-bold">{selectedCoach.lastUpdate}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)]">
                    <div className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Target Station</div>
                    <div className="text-xs text-[var(--text-primary)] font-bold">{selectedCoach.nextStation}</div>
                  </div>
                </div>

                <button className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] active:scale-95 mt-4">
                  Log TC Inspection
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TCDashboard;
