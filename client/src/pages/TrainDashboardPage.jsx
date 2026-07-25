import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Users, Navigation, AlertCircle,
  Zap, Calendar, TrainFront, X, AlertTriangle, Info
} from 'lucide-react';
import { getLiveStatus, getCoachDensity, getTrainRoute } from '../services/api';

// ─── Status helper (single source of truth) ─────────────────────────────────
const getCoachStatus = (coach) => {
  if (coach.status === 'Critical') return {
    statusLabel: 'CRITICAL', isCritical: true,
    barColor: '#ef4444',
    cardBorder: 'border-red-500/60',
    cardGlow: 'shadow-[0_0_28px_rgba(239,68,68,0.35)]',
    statusColor: 'text-red-400',
  };
  if (coach.status === 'High') return {
    statusLabel: 'HIGH', isCritical: false,
    barColor: '#f97316',
    cardBorder: 'border-orange-500/40',
    cardGlow: 'shadow-[0_0_18px_rgba(249,115,22,0.2)]',
    statusColor: 'text-orange-400',
  };
  if (coach.density === 'Medium' || coach.status === 'Moderate') return {
    statusLabel: 'MEDIUM', isCritical: false,
    barColor: '#eab308',
    cardBorder: 'border-yellow-500/35',
    cardGlow: 'shadow-[0_0_15px_rgba(234,179,8,0.15)]',
    statusColor: 'text-yellow-400',
  };
  return {
    statusLabel: 'LOW', isCritical: false,
    barColor: '#22c55e',
    cardBorder: 'border-green-500/30',
    cardGlow: 'shadow-[0_0_12px_rgba(34,197,94,0.1)]',
    statusColor: 'text-green-400',
  };
};

// ─── Coach Detail Modal ──────────────────────────────────────────────────────
function CoachModal({ coach, onClose }) {
  const status = coach ? getCoachStatus(coach) : null;

  return (
    <AnimatePresence>
      {coach && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Card */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              key="modal"
              initial={{ opacity: 0, scale: 0.85, y: 48 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 48 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              className={`pointer-events-auto w-full max-w-sm rounded-3xl bg-[#161b22] border-2 p-6 relative overflow-hidden ${status.cardBorder} ${status.cardGlow}`}
            >
              {/* BG orb */}
              <div
                className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-15 pointer-events-none"
                style={{ background: status.barColor }}
              />

              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  {status.isCritical && (
                    <motion.span
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 0.7, repeat: Infinity }}
                      className="text-2xl"
                    >⚠️</motion.span>
                  )}
                  <div>
                    <h3 className="text-2xl font-black text-white">Coach {coach.coach}</h3>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-0.5">
                      {coach.coachType || 'General'} Class
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all shrink-0"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Status badge */}
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-5 ${status.statusColor}`}
                style={{ background: `${status.barColor}1a`, border: `1px solid ${status.barColor}40` }}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full inline-block ${status.isCritical ? 'animate-pulse' : ''}`}
                  style={{ background: status.barColor }}
                />
                {status.statusLabel}
              </div>

              {/* Stats 2×2 grid */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Passengers', value: coach.passengers, colored: true },
                  { label: 'Capacity',   value: coach.capacity || 113, colored: false },
                  { label: 'Density',    value: `${coach.densityPct}%`, colored: true },
                  { label: 'Available',  value: Math.max(0, (coach.capacity || 113) - coach.passengers), colored: false },
                ].map(({ label, value, colored }) => (
                  <div key={label} className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">{label}</p>
                    <p className="text-2xl font-black" style={{ color: colored ? status.barColor : '#fff' }}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Occupancy bar */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-gray-500">Occupancy</span>
                  <span style={{ color: status.barColor }}>{Math.min(coach.densityPct, 100)}%</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(coach.densityPct, 100)}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${status.barColor}88, ${status.barColor})` }}
                  />
                </div>
              </div>

              {/* Critical warning note */}
              {status.isCritical && (
                <div className="mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-red-300 font-medium leading-relaxed">
                    This coach is critically overcrowded. Consider boarding a less crowded coach for a safer journey.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Wheel sub-component ─────────────────────────────────────────────────────
function Wheel({ color = '#3b82f6' }) {
  return (
    <div
      className="w-4 h-4 rounded-full bg-[#0a0c10] relative shrink-0"
      style={{ border: `2px solid ${color}55` }}
    >
      <div className="absolute inset-[3px] rounded-full" style={{ background: `${color}22` }} />
    </div>
  );
}

// ─── Side-view Train visualization ──────────────────────────────────────────
function TrainVisualization({ densityData, onCoachClick }) {
  return (
    <div className="relative overflow-x-auto no-scrollbar select-none">
      <div className="relative min-w-max">

        {/* Coaches + Locomotive row */}
        <div className="flex items-end gap-1 px-4 pt-6 pb-0">

          {/* ── Locomotive ── */}
          <motion.div
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center shrink-0"
          >
            {/* Spacer so warning emojis align */}
            <div className="h-6 mb-0.5" />

            {/* Body */}
            <div
              className="relative w-28 h-20 flex flex-col items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 60%, #172554 100%)',
                clipPath: 'polygon(0% 0%, 82% 0%, 100% 28%, 100% 100%, 0% 100%)',
                borderRadius: '12px 4px 4px 12px',
                boxShadow: '0 0 22px rgba(59,130,246,0.4)',
                border: '2px solid rgba(96,165,250,0.5)',
              }}
            >
              {/* Headlight pulse */}
              <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-blue-200 rounded-full blur-[2px] animate-pulse" />
              {/* Windows */}
              <div className="absolute top-2 left-3 flex gap-1">
                <div className="w-4 h-3 rounded-sm bg-blue-300/20 border border-blue-300/30" />
                <div className="w-4 h-3 rounded-sm bg-blue-300/20 border border-blue-300/30" />
              </div>
              <Zap className="w-5 h-5 text-blue-200 mt-3" />
              <span className="text-[7px] font-black text-blue-300 uppercase tracking-widest mt-0.5">ENGINE</span>
            </div>

            {/* Wheels */}
            <div className="flex justify-between px-3 w-full mt-1 gap-1">
              <Wheel color="#3b82f6" />
              <Wheel color="#3b82f6" />
              <Wheel color="#3b82f6" />
            </div>
          </motion.div>

          {/* ── Coaches ── */}
          {densityData.map((coach, idx) => {
            if (coach.coachType === 'EOG') {
              return (
                <div key={`eog-${idx}`} className="flex flex-col items-center shrink-0">
                  <div className="h-6 mb-0.5" />
                  <div
                    className="w-14 h-20 flex flex-col items-center justify-center opacity-25"
                    style={{
                      background: '#1e2433',
                      borderRadius: '4px',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <span className="text-[7px] text-gray-500 font-black uppercase tracking-widest">EOG</span>
                  </div>
                  <div className="flex justify-between px-1 w-full mt-1">
                    <Wheel color="#4b5563" />
                    <Wheel color="#4b5563" />
                  </div>
                </div>
              );
            }

            const { barColor, isCritical } = getCoachStatus(coach);

            return (
              <motion.div
                key={coach.coach}
                initial={{ y: 32, opacity: 0 }}
                animate={
                  isCritical
                    ? { y: 0, opacity: 1, x: [0, -4, 4, -3, 3, -1, 1, 0] }
                    : { y: 0, opacity: 1 }
                }
                transition={
                  isCritical
                    ? {
                        y: { duration: 0.45, delay: idx * 0.04 },
                        opacity: { duration: 0.45, delay: idx * 0.04 },
                        x: { duration: 0.55, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' },
                      }
                    : { duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }
                }
                className="flex flex-col items-center cursor-pointer group shrink-0"
                onClick={() => onCoachClick(coach)}
                title={`Coach ${coach.coach} — tap for details`}
              >
                {/* Warning emoji row */}
                <div className="h-6 flex items-center justify-center mb-0.5">
                  {isCritical && (
                    <motion.span
                      animate={{ scale: [1, 1.25, 1], rotate: [-5, 5, -5, 0] }}
                      transition={{ duration: 0.75, repeat: Infinity }}
                      className="text-sm leading-none"
                    >
                      ⚠️
                    </motion.span>
                  )}
                </div>

                {/* Coach body */}
                <div
                  className="relative w-[60px] h-20 flex flex-col items-center justify-center group-hover:-translate-y-2 group-hover:scale-105 transition-all duration-200"
                  style={{
                    background: `linear-gradient(170deg, ${barColor}1a 0%, ${barColor}08 100%)`,
                    borderRadius: '5px',
                    border: `2px solid ${barColor}65`,
                    boxShadow: isCritical
                      ? `0 0 18px ${barColor}55, inset 0 1px 0 ${barColor}22`
                      : `0 0 8px ${barColor}28, inset 0 1px 0 ${barColor}12`,
                  }}
                >
                  {/* Windows */}
                  <div className="flex gap-0.5 mb-1">
                    <div className="w-3 h-2 rounded-sm" style={{ background: `${barColor}28`, border: `1px solid ${barColor}45` }} />
                    <div className="w-3 h-2 rounded-sm" style={{ background: `${barColor}28`, border: `1px solid ${barColor}45` }} />
                  </div>

                  {/* Coach label */}
                  <span className="text-[10px] font-black text-white group-hover:scale-110 transition-transform">{coach.coach}</span>

                  {/* Divider */}
                  <div className="w-9 h-px my-1" style={{ background: `${barColor}30` }} />

                  {/* Passenger count */}
                  <span className="text-[9px] font-black" style={{ color: barColor }}>{coach.passengers}</span>

                  {/* Door */}
                  <div
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[2px] h-3 rounded-full opacity-25"
                    style={{ background: barColor }}
                  />

                  {/* Tap hint icon */}
                  <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-50 transition-opacity">
                    <Info className="w-2.5 h-2.5 text-white" />
                  </div>
                </div>

                {/* Wheels */}
                <div className="flex justify-between px-1 w-full mt-1">
                  <Wheel color={barColor} />
                  <Wheel color={barColor} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Rail Track ── */}
        <div className="mx-4 mt-1 relative h-3">
          {/* Top rail */}
          <div className="absolute inset-x-0 top-0 h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }} />
          {/* Bottom rail */}
          <div className="absolute inset-x-0 bottom-0 h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }} />
          {/* Sleepers */}
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute top-0 bottom-0 w-[3px] rounded-sm"
              style={{ left: `${(i / 39) * 100}%`, background: 'rgba(255,255,255,0.04)' }}
            />
          ))}
        </div>

      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function TrainDashboardPage() {
  const { trainNo } = useParams();
  const navigate    = useNavigate();

  const [liveData,     setLiveData]     = useState(null);
  const [densityData,  setDensityData]  = useState([]);
  const [routeData,    setRouteData]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [selectedDate, setSelectedDate] = useState('auto');
  const [selectedCoach,setSelectedCoach]= useState(null);

  const dateOptions = useMemo(() => {
    const today     = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return {
      today:     today.toISOString().split('T')[0].replace(/-/g, ''),
      yesterday: yesterday.toISOString().split('T')[0].replace(/-/g, ''),
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const dateParam = selectedDate === 'auto' ? '' : dateOptions[selectedDate];
        const [statusData, density, route] = await Promise.all([
          getLiveStatus(trainNo, dateParam),
          getCoachDensity(trainNo),
          getTrainRoute(trainNo),
        ]);
        const status = Array.isArray(statusData) ? statusData[0] : statusData;
        setLiveData(status || null);
        setDensityData(Array.isArray(density) ? density.slice(0, 4) : []);
        setRouteData(Array.isArray(route)   ? route   : []);
        setError(null);
      } catch (err) {
        console.error('Dashboard Fetch Error:', err);
        setError('Unable to connect to train intelligence platform.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [trainNo, selectedDate, dateOptions]);

  if (loading && !liveData) return <LoadingSkeleton />;
  if (error   && !liveData) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!liveData)             return <ErrorState message="No intelligence data available." onRetry={() => window.location.reload()} />;

  return (
    <div className="min-h-screen bg-[#0a0c10] text-white font-sans pb-32">
      {/* Coach detail modal */}
      <CoachModal coach={selectedCoach} onClose={() => setSelectedCoach(null)} />

      {/* ── Sticky Sub-Header (sits below the main Navbar) ── */}
      <header className="sticky top-16 z-40 bg-[#161b22]/95 backdrop-blur-md border-b border-white/5 shadow-2xl">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/search')} className="p-2 hover:bg-white/5 rounded-full transition-all">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-black tracking-tight leading-none mb-1">
                {liveData.trainNumber}{' '}
                <span className="text-blue-500">{liveData.trainName}</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
                {liveData.originCode}
                <ArrowLeft className="inline w-3 h-3 rotate-180 mx-1" />
                {liveData.destinationCode}
              </p>
            </div>
          </div>

          <div className="relative group">
            <button className="px-4 py-1.5 bg-blue-600 rounded-full text-xs font-black shadow-lg shadow-blue-600/20 hover:scale-105 transition-all flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              {selectedDate === 'auto' ? 'Live' : selectedDate.toUpperCase()}
            </button>
            <div className="absolute top-full right-0 mt-2 w-32 bg-[#161b22] border border-white/10 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto overflow-hidden transition-all">
              <button onClick={() => setSelectedDate('today')}     className="w-full text-left px-4 py-2 text-[10px] font-black uppercase hover:bg-blue-600 transition-colors">Today</button>
              <button onClick={() => setSelectedDate('yesterday')} className="w-full text-left px-4 py-2 text-[10px] font-black uppercase hover:bg-blue-600 transition-colors border-t border-white/5">Yesterday</button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto pt-36 space-y-8">

        {/* ── Section 1: Coach Occupancy ── */}
        <section className="px-4">
          <div className="bg-[#161b22] rounded-3xl p-6 border border-white/5 shadow-inner relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[100px] pointer-events-none" />

            {/* Section header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  COACH OCCUPANCY
                </h2>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                  Real-time density analysis · Tap a coach for details
                </p>
              </div>
              {densityData.length > 0 && (
                <div className="flex gap-4 flex-wrap justify-end">
                  <LegendItem color="bg-green-500"              label="Low"      />
                  <LegendItem color="bg-yellow-500"             label="Med"      />
                  <LegendItem color="bg-orange-500"             label="High"     />
                  <LegendItem color="bg-red-500 animate-pulse"  label="Critical" />
                </div>
              )}
            </div>

            {densityData.length === 0 ? (
              /* Unsupported train */
              <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
                <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <AlertCircle className="w-7 h-7 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-300">SeatSeek is currently not implemented for this train.</p>
                  <p className="text-xs text-gray-500 mt-1">Coach crowd visualization is only available for 30 supported trains.</p>
                </div>
                <div className="flex gap-2 flex-wrap justify-center mt-4 opacity-30">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* ── Real side-view train ── */}
                <TrainVisualization densityData={densityData} onCoachClick={setSelectedCoach} />

                {/* Composition label */}
                <div className="text-center py-4 text-[9px] font-black text-gray-500 uppercase tracking-[0.22em]">
                  COMPOSITION · ESTIMATED LAYOUT — TAP ANY COACH FOR DETAILS
                </div>

                {/* ── Coach cards grid ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                  {densityData.filter(c => c.coachType !== 'EOG').map((coach, idx) => {
                    const { statusLabel, statusColor, cardBorder, cardGlow, barColor, isCritical } = getCoachStatus(coach);
                    const pct = Math.min(coach.densityPct, 100);

                    return (
                      <motion.div
                        key={coach.coach}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={
                          isCritical
                            ? { opacity: 1, scale: 1, x: [0, -5, 5, -4, 4, -2, 2, 0] }
                            : { opacity: 1, scale: 1 }
                        }
                        transition={
                          isCritical
                            ? {
                                opacity: { duration: 0.3, delay: idx * 0.04 },
                                scale:   { duration: 0.3, delay: idx * 0.04 },
                                x:       { duration: 0.6, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' },
                              }
                            : { duration: 0.35, delay: idx * 0.04 }
                        }
                        onClick={() => setSelectedCoach(coach)}
                        className={`relative p-5 rounded-2xl bg-[#0f1520] border-2 flex flex-col justify-between h-36 cursor-pointer hover:scale-[1.03] transition-all duration-300 overflow-hidden ${cardBorder} ${cardGlow}`}
                      >
                        {/* BG color blob */}
                        <div
                          className="absolute -bottom-5 -right-5 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none"
                          style={{ background: barColor }}
                        />

                        {/* Top row: label + status */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {isCritical && (
                              <motion.span
                                animate={{ scale: [1, 1.3, 1], rotate: [-6, 6, -6, 0] }}
                                transition={{ duration: 0.75, repeat: Infinity }}
                                className="text-lg leading-none"
                              >⚠️</motion.span>
                            )}
                            <span className="text-lg font-black text-white">{coach.coach}</span>
                          </div>
                          <span className={`text-[10px] font-black uppercase tracking-widest ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>

                        {/* Progress bar */}
                        <div>
                          <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/10 mb-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.85, delay: idx * 0.04 + 0.15, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{
                                background: `linear-gradient(90deg, ${barColor}88, ${barColor})`,
                                boxShadow: isCritical ? `0 0 8px ${barColor}80` : 'none',
                              }}
                            />
                          </div>

                          {/* Passengers / % */}
                          <div className="flex items-center justify-between text-[11px] font-black text-gray-400">
                            <span>
                              <span style={{ color: barColor }}>{coach.passengers}</span>
                              <span className="text-gray-600 font-semibold"> / {coach.capacity || 113} passengers</span>
                            </span>
                            <span style={{ color: barColor }}>{coach.densityPct}%</span>
                          </div>
                        </div>

                        {/* Tap hint */}
                        <div className="absolute bottom-2.5 right-3 opacity-15">
                          <Info className="w-3 h-3 text-white" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

        {/* ── Section 2: Journey Timeline ── */}
        <section className="px-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400" />
              LIVE JOURNEY
            </h2>
            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${Number(liveData.delay) > 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
              {Number(liveData.delay) > 0 ? `${liveData.delay}M DELAY` : 'ON TIME'}
            </div>
          </div>

          <div className="bg-[#161b22] rounded-3xl border border-white/5 overflow-hidden">
            <div className="grid grid-cols-3 px-6 py-4 border-b border-white/5 text-[8px] font-black text-gray-500 uppercase tracking-[0.2em]">
              <span>Arrival</span>
              <span className="text-center text-blue-500">
                Day 1 · {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              <span className="text-right">Departure</span>
            </div>

            <div className="relative p-4 md:p-8">
              {/* Vertical rail */}
              <div className="absolute left-1/2 top-4 md:top-8 bottom-4 md:bottom-8 w-[2px] bg-white/5 -translate-x-1/2 overflow-hidden">
                <motion.div
                  animate={{ y: ['0%', '100%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  className="w-full h-24 bg-gradient-to-b from-transparent via-blue-500 to-transparent opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-blue-500/20 via-blue-500/10 to-transparent" />
              </div>

              <div className="space-y-12">
                {(liveData.stations || routeData).map((station, i) => {
                  const isCurrent = liveData.currentStation?.includes(station.stationCode);
                  const isPast    = !isCurrent && i < (liveData.stations || routeData).findIndex(
                    s => liveData.currentStation?.includes(s.stationCode)
                  );

                  return (
                    <div
                      key={i}
                      className={`relative grid grid-cols-3 items-center py-3 px-6 transition-all duration-500 ${isCurrent ? 'bg-blue-500/[0.04]' : ''} ${isPast ? 'opacity-40' : ''}`}
                    >
                      {isCurrent && (
                        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                      )}

                      {/* Arrival time */}
                      <div className="text-right pr-3 md:pr-8">
                        <div className={`text-xs md:text-sm font-bold ${isCurrent ? 'text-blue-400' : 'text-gray-400'}`}>
                          {station.arrivalTime || '--:--'}
                        </div>
                        {Number(liveData.delay) > 0 && isPast && (
                          <div className="text-[9px] font-bold text-red-500 italic mt-0.5">
                            {addMinutes(station.arrivalTime, liveData.delay)}
                          </div>
                        )}
                      </div>

                      {/* Center: node / moving train */}
                      <div className="relative z-10 flex items-center justify-center justify-self-center w-6 md:w-8 h-6 md:h-8">
                        {isCurrent ? (
                          <motion.div
                            animate={{ y: [-3, 3, -3] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            className="relative flex items-center justify-center"
                          >
                            <div className="absolute inset-0 w-8 md:w-10 h-8 md:h-10 bg-blue-500/20 rounded-full blur-md animate-pulse" />
                            <div className="absolute w-[2px] h-12 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                            <div className="relative z-20 p-1 md:p-1.5 bg-[#0a0c10] border border-blue-500/50 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                              <TrainFront className="w-3 md:w-4 h-3 md:h-4 text-blue-400" />
                            </div>
                          </motion.div>
                        ) : (
                          <div className={`w-2 md:w-2.5 h-2 md:h-2.5 rounded-full border-2 border-[#0a0c10] transition-all duration-500 ${isPast ? 'bg-blue-500/60' : 'bg-gray-800'}`} />
                        )}
                      </div>

                      {/* Station info + departure */}
                      <div className="pl-3 md:pl-8 flex flex-col md:flex-row items-start md:justify-between w-full gap-2">
                        <div className={`transition-all duration-500 mb-0.5 md:mb-0 w-[60%] md:w-auto ${isCurrent ? 'md:scale-105 md:translate-x-1' : ''}`}>
                          <h4
                            className={`text-[11px] md:text-sm font-black leading-tight tracking-tight line-clamp-1 md:line-clamp-none ${isCurrent ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]' : 'text-white'}`}
                            title={station.stationName}
                          >
                            {station.stationName}
                          </h4>
                          <div className="flex items-center gap-1.5 md:gap-2 mt-0.5 md:mt-1">
                            <span className="text-[8px] md:text-[9px] text-gray-500 font-bold">{station.distance} KM</span>
                            <span className={`px-1 md:px-1.5 py-0.5 rounded text-[7px] md:text-[8px] font-black border ${isCurrent ? 'bg-blue-600/20 border-blue-500/30 text-blue-300' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                              PF {station.platform || '1'}
                            </span>
                          </div>
                        </div>
                        <div className="text-left md:text-right">
                          <div className={`text-[11px] md:text-sm font-bold ${isCurrent ? 'text-blue-400' : 'text-gray-400'}`}>
                            {station.departureTime || '--:--'}
                          </div>
                          {Number(liveData.delay) > 0 && isPast && (
                            <div className="text-[9px] font-bold text-red-500 italic mt-0.5">
                              {addMinutes(station.departureTime, liveData.delay)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Floating bottom tracker ── */}
      <footer className="fixed bottom-6 left-4 right-4 z-40">
        <div className="max-w-md mx-auto bg-[#161b22]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/30">
              <TrainFront className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Next Arrival</p>
              <p className="text-sm font-black text-white">{liveData.nextStation || 'Destination'}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Estimated</p>
            <p className="text-lg font-black text-blue-500">{liveData.eta || '--:--'}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Small reusable components ───────────────────────────────────────────────

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-[9px] font-black text-gray-500 uppercase">{label}</span>
    </div>
  );
}

function addMinutes(time, mins) {
  if (!time || !mins || isNaN(mins)) return time;
  const sep = time.includes(':') ? ':' : '.';
  const [h, m] = time.split(sep).map(Number);
  const d = new Date();
  d.setHours(h, m + Number(mins));
  return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }).replace(':', sep);
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0c10] p-6 space-y-8 animate-pulse">
      <div className="h-20 bg-white/5 rounded-3xl w-full" />
      <div className="h-64 bg-white/5 rounded-3xl w-full" />
      <div className="h-96 bg-white/5 rounded-3xl w-full" />
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-2xl font-black mb-2 text-white">Tracking Interrupted</h2>
      <p className="text-gray-400 mb-8 max-w-xs">{message}</p>
      <button
        onClick={onRetry}
        className="px-10 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 hover:scale-105 transition-all"
      >
        Retry
      </button>
    </div>
  );
}
