import { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Bell, Share2, RefreshCw, CheckCircle2,
  Users, MapPin, Navigation, Info, ChevronDown, ChevronUp, AlertCircle,
  Clock, TrendingUp, ShieldCheck, Zap, Calendar, BellRing,
  TrainFront
} from 'lucide-react';
import { getLiveStatus, getCoachDensity, getTrainRoute } from '../services/api';

// --- Helpers ---
const getDensityColor = (density) => {
  if (density === 'Low') return 'text-green-400';
  if (density === 'Medium') return 'text-yellow-400';
  if (density === 'High') return 'text-red-400';
  return 'text-gray-400';
};

const getDensityBg = (density) => {
  if (density === 'Low') return 'bg-green-500/20';
  if (density === 'Medium') return 'bg-yellow-500/20';
  if (density === 'High') return 'bg-red-500/20';
  return 'bg-gray-500/20';
};

const getDensityBorder = (density) => {
  if (density === 'Low') return 'border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.3)]';
  if (density === 'Medium') return 'border-yellow-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
  if (density === 'High') return 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
  return 'border-white/20';
};

export default function TrainDashboardPage() {
  const { trainNo } = useParams();
  const navigate = useNavigate();
  const [liveData, setLiveData] = useState(null);
  const [densityData, setDensityData] = useState([]);
  const [routeData, setRouteData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState('auto');

  const dateOptions = useMemo(() => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return {
      today: today.toISOString().split('T')[0].replace(/-/g, ''),
      yesterday: yesterday.toISOString().split('T')[0].replace(/-/g, '')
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
          getTrainRoute(trainNo)
        ]);
        
        const status = Array.isArray(statusData) ? statusData[0] : statusData;
        setLiveData(status || null);
        setDensityData(Array.isArray(density) ? density : []);
        setRouteData(Array.isArray(route) ? route : []);
        setError(null);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
        setError("Unable to connect to train intelligence platform.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [trainNo, selectedDate, dateOptions]);

  if (loading && !liveData) return <LoadingSkeleton />;
  if (error && !liveData) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!liveData) return <ErrorState message="No intelligence data available." onRetry={() => window.location.reload()} />;

  return (
    <div className="min-h-screen bg-[#0a0c10] text-white selection:bg-blue-500/30 font-sans pb-32">
      {/* Visual Header */}
      <header className="sticky top-0 z-50 bg-[#161b22]/95 backdrop-blur-md border-b border-white/5 shadow-2xl">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/search')} className="p-2 hover:bg-white/5 rounded-full transition-all">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-black tracking-tight leading-none mb-1">
                {liveData.trainNumber} <span className="text-blue-500">{liveData.trainName}</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
                {liveData.originCode} <ArrowLeft className="inline w-3 h-3 rotate-180 mx-1" /> {liveData.destinationCode}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative group">
               <button className="px-4 py-1.5 bg-blue-600 rounded-full text-xs font-black shadow-lg shadow-blue-600/20 hover:scale-105 transition-all flex items-center gap-2">
                 <Calendar className="w-3.5 h-3.5" />
                 {selectedDate === 'auto' ? 'Live' : selectedDate.toUpperCase()}
               </button>
               <div className="absolute top-full right-0 mt-2 w-32 bg-[#161b22] border border-white/10 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none group-hover:pointer-events-auto overflow-hidden">
                  <button onClick={() => setSelectedDate('today')} className="w-full text-left px-4 py-2 text-[10px] font-black uppercase hover:bg-blue-600 transition-colors">Today</button>
                  <button onClick={() => setSelectedDate('yesterday')} className="w-full text-left px-4 py-2 text-[10px] font-black uppercase hover:bg-blue-600 transition-colors border-t border-white/5">Yesterday</button>
               </div>
            </div>

          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto pt-6 space-y-8">
        {/* Section 1: The High-Fidelity Train Animation */}
        <section className="px-4">
          <div className="bg-[#161b22] rounded-3xl p-8 border border-white/5 shadow-inner relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-[100px]" />
             
             <div className="flex items-center justify-between mb-8">
                <div>
                   <h2 className="text-lg font-black flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-400" />
                      COACH OCCUPANCY
                   </h2>
                   <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Real-time density analysis</p>
                </div>
                {densityData.length > 0 && (
                   <div className="flex gap-4">
                      <LegendItem color="bg-green-500" label="Low" />
                      <LegendItem color="bg-yellow-500" label="Med" />
                      <LegendItem color="bg-orange-500" label="High" />
                      <LegendItem color="bg-red-500 animate-pulse" label="Critical" />
                   </div>
                )}
             </div>

             {densityData.length === 0 ? (
                /* Grey Placeholder for Unsupported Trains */
                <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
                   <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                      <AlertCircle className="w-7 h-7 text-gray-500" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-gray-300">SeatSeek is currently not implemented for this train.</p>
                      <p className="text-xs text-gray-500 mt-1">Coach crowd visualization is only available for 30 supported trains.</p>
                   </div>
                   <div className="flex gap-2 flex-wrap justify-center mt-4 opacity-30">
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                      <div className="w-20 h-16 rounded-xl bg-gray-500/10 border border-gray-500/20" />
                   </div>
                </div>
             ) : (
                /* Supported Trains - Exact Match to Screenshot Layout */
                <>
                   {/* Horizontal Scrollable Train */}
                   <div className="relative overflow-x-auto no-scrollbar py-6 border-b border-white/5">
                      <div className="flex items-center gap-2 min-w-max px-4">
                         {/* Locomotive */}
                         <motion.div 
                           initial={{ x: -100, opacity: 0 }}
                           animate={{ x: 0, opacity: 1 }}
                           className="w-24 h-16 bg-gradient-to-r from-blue-700 to-blue-900 rounded-l-2xl rounded-r-lg flex flex-col items-center justify-center border-2 border-blue-500/50 relative shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                         >
                            <div className="absolute top-2 right-2 w-2 h-2 bg-blue-400 rounded-full blur-[2px] animate-pulse" />
                            <Zap className="w-6 h-6 text-blue-200" />
                            <span className="text-[8px] font-black text-blue-300 uppercase tracking-widest mt-1">ENGINE</span>
                         </motion.div>

                         {/* Coaches */}
                         {densityData.map((coach, idx) => {
                            const isEOG = coach.coachType === 'EOG';
                            if (isEOG) {
                               return (
                                  <div key={coach.coach} className="flex flex-col items-center justify-center w-16 h-16 rounded-lg bg-gray-500/5 border border-gray-500/15 opacity-40">
                                     <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">EOG</span>
                                  </div>
                               );
                            }

                            let borderColor = 'border-green-500/50 shadow-[0_0_12px_rgba(34,197,94,0.2)]';
                            let textColor = 'text-green-400';
                            if (coach.status === 'Critical') {
                               borderColor = 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse';
                               textColor = 'text-red-400';
                            } else if (coach.status === 'High') {
                               borderColor = 'border-orange-500/60 shadow-[0_0_12px_rgba(249,115,22,0.3)]';
                               textColor = 'text-orange-400';
                            } else if (coach.density === 'Medium' || coach.status === 'Moderate') {
                               borderColor = 'border-yellow-500/60 shadow-[0_0_12px_rgba(234,179,8,0.3)]';
                               textColor = 'text-yellow-400';
                            }

                            return (
                               <motion.div
                                 key={coach.coach}
                                 initial={{ y: 20, opacity: 0 }}
                                 animate={{ y: 0, opacity: 1 }}
                                 transition={{ delay: idx * 0.05 }}
                                 className={`relative w-20 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer hover:-translate-y-2 group bg-[#0a0c10]/40 ${borderColor}`}
                               >
                                  <span className="text-sm font-black text-white group-hover:scale-115 transition-transform">{coach.coach}</span>
                                  <div className="w-10 h-[1px] bg-white/10 my-1" />
                                  <span className={`text-[10px] font-black ${textColor}`}>{coach.passengers}</span>
                               </motion.div>
                            );
                         })}
                      </div>
                   </div>

                   {/* Composition Label */}
                   <div className="text-center py-4 text-[9px] font-black text-gray-500 uppercase tracking-[0.25em]">
                      COMPOSITION · ESTIMATED LAYOUT
                   </div>

                   {/* Grid of Coach Cards */}
                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                      {densityData.filter(c => c.coachType !== 'EOG').map((coach, idx) => {
                         let statusLabel = 'LOW';
                         let statusColorClass = 'text-green-400';
                         let progressBg = 'bg-green-500';
                         let cardBorder = 'border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.04)]';
                         
                         if (coach.status === 'Critical') {
                            statusLabel = 'CRITICAL';
                            statusColorClass = 'text-red-500 animate-pulse font-black';
                            progressBg = 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]';
                            cardBorder = 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.12)] animate-[pulse_2s_infinite]';
                         } else if (coach.status === 'High') {
                            statusLabel = 'HIGH';
                            statusColorClass = 'text-orange-500 font-bold';
                            progressBg = 'bg-orange-500';
                            cardBorder = 'border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.08)]';
                         } else if (coach.density === 'Medium' || coach.status === 'Moderate') {
                            statusLabel = 'MEDIUM';
                            statusColorClass = 'text-yellow-500 font-semibold';
                            progressBg = 'bg-yellow-500';
                            cardBorder = 'border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.08)]';
                         }

                         return (
                            <motion.div
                              key={coach.coach}
                              initial={{ opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: idx * 0.04 }}
                              className={`p-5 rounded-2xl bg-[#161b22] border-2 backdrop-blur-md flex flex-col justify-between h-32 transition-all hover:scale-[1.02] duration-300 ${cardBorder}`}
                            >
                               <div className="flex items-center justify-between">
                                  <span className="text-lg font-black text-white">{coach.coach}</span>
                                  <span className={`text-[10px] font-black uppercase tracking-widest ${statusColorClass}`}>
                                     {statusLabel}
                                  </span>
                               </div>

                               <div className="my-2">
                                  <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                                     <div
                                       className={`h-full rounded-full transition-all duration-700 ${progressBg}`}
                                       style={{ width: `${Math.min(coach.densityPct, 100)}%` }}
                                     />
                                  </div>
                               </div>

                               <div className="flex items-center justify-between text-[11px] font-black text-gray-400">
                                  <span>
                                     <span className={statusColorClass}>{coach.passengers}</span>
                                     <span className="text-gray-600 font-semibold"> / {coach.capacity || 113} passengers</span>
                                  </span>
                                  <span className={statusColorClass}>{coach.densityPct}%</span>
                               </div>
                            </motion.div>
                         );
                      })}
                   </div>
                </>
             )}
          </div>
        </section>


        {/* Section 2: Journey Timeline */}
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
              {/* Timeline Header */}
              <div className="grid grid-cols-3 px-6 py-4 border-b border-white/5 text-[8px] font-black text-gray-500 uppercase tracking-[0.2em]">
                 <span>Arrival</span>
                 <span className="text-center text-blue-500">Day 1 • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                 <span className="text-right">Departure</span>
              </div>

              <div className="relative p-4 md:p-8">
                 {/* Vertical Progress Rail */}
                 <div className="absolute left-1/2 top-4 md:top-8 bottom-4 md:bottom-8 w-[2px] bg-white/5 -translate-x-1/2 overflow-hidden">
                    {/* Energy Flow Animation */}
                    <motion.div 
                      animate={{ y: ["0%", "100%"] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="w-full h-24 bg-gradient-to-b from-transparent via-blue-500 to-transparent opacity-40"
                    />
                    {/* Active Path Glow */}
                    <div className="absolute inset-0 bg-gradient-to-b from-blue-500/20 via-blue-500/10 to-transparent" />
                 </div>

                 <div className="space-y-12">
                    {(liveData.stations || routeData).map((station, i) => {
                       const isCurrent = liveData.currentStation?.includes(station.stationCode);
                       const isPast = !isCurrent && i < (liveData.stations || routeData).findIndex(s => liveData.currentStation?.includes(s.stationCode));

                       return (
                          <div key={i} className={`relative grid grid-cols-3 items-center group py-3 px-6 transition-all duration-500 ${isCurrent ? 'bg-blue-500/[0.04]' : ''} ${isPast ? 'opacity-40' : ''}`}>
                             {isCurrent && (
                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                             )}
                             {/* Left: Arr Time */}
                             <div className="text-right pr-3 md:pr-8">
                                <div className={`text-xs md:text-sm font-bold transition-colors ${isCurrent ? 'text-blue-400' : 'text-gray-400'}`}>{station.arrivalTime || '--:--'}</div>
                                {Number(liveData.delay) > 0 && isPast && (
                                   <div className="text-[9px] font-bold text-red-500 italic mt-0.5">{addMinutes(station.arrivalTime, liveData.delay)}</div>
                                )}
                             </div>

                             {/* Middle: Active Train / Node */}
                             <div className="relative z-10 flex items-center justify-center justify-self-center w-6 md:w-8 h-6 md:h-8">
                                {isCurrent ? (
                                   <motion.div 
                                     animate={{ y: [-3, 3, -3] }}
                                     transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                     className="relative flex items-center justify-center"
                                   >
                                      {/* Pulse Effect */}
                                      <div className="absolute inset-0 w-8 md:w-10 h-8 md:h-10 bg-blue-500/20 rounded-full blur-md animate-pulse" />
                                      {/* Glowing Rail Path behind train */}
                                      <div className="absolute w-[2px] h-12 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                                      {/* Futuristic Train Icon */}
                                      <div className="relative z-20 p-1 md:p-1.5 bg-[#0a0c10] border border-blue-500/50 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                                         <TrainFront className="w-3 md:w-4 h-3 md:h-4 text-blue-400" />
                                      </div>
                                   </motion.div>
                                ) : (
                                   <div className={`w-2 md:w-2.5 h-2 md:h-2.5 rounded-full border-2 border-[#0a0c10] transition-all duration-500 ${isPast ? 'bg-blue-500/60' : 'bg-gray-800'}`} />
                                )}
                             </div>

                             {/* Right: Stn Info + Dep Time */}
                             <div className="pl-3 md:pl-8 flex flex-col md:flex-row items-start md:justify-between w-full gap-2">
                                <div className={`transition-all duration-500 mb-0.5 md:mb-0 w-[60%] md:w-auto ${isCurrent ? 'md:scale-105 md:translate-x-1' : ''}`}>
                                   <h4 className={`text-[11px] md:text-sm font-black leading-tight tracking-tight transition-colors line-clamp-1 md:line-clamp-none ${isCurrent ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]' : 'text-white'}`} title={station.stationName}>
                                      {station.stationName}
                                   </h4>
                                   <div className="flex items-center gap-1.5 md:gap-2 mt-0.5 md:mt-1">
                                      <span className="text-[8px] md:text-[9px] text-gray-500 font-bold">{station.distance} KM</span>
                                      <span className={`px-1 md:px-1.5 py-0.5 rounded text-[7px] md:text-[8px] font-black border transition-colors ${isCurrent ? 'bg-blue-600/20 border-blue-500/30 text-blue-300' : 'bg-white/5 border-white/10 text-gray-400'}`}>PF {station.platform || '1'}</span>
                                   </div>
                                </div>
                                <div className="text-left md:text-right">
                                   <div className={`text-[11px] md:text-sm font-bold transition-colors ${isCurrent ? 'text-blue-400' : 'text-gray-400'}`}>{station.departureTime || '--:--'}</div>
                                   {Number(liveData.delay) > 0 && isPast && (
                                      <div className="text-[9px] font-bold text-red-500 italic mt-0.5">{addMinutes(station.departureTime, liveData.delay)}</div>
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

      {/* Floating Bottom Tracker */}
      <footer className="fixed bottom-6 left-4 right-4 z-50">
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

// --- Components ---

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-[9px] font-black text-gray-500 uppercase">{label}</span>
    </div>
  );
}

function HeaderTab({ icon: Icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all whitespace-nowrap text-xs font-bold ${active ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

function addMinutes(time, mins) {
  if (!time || !mins || isNaN(mins)) return time;
  const separator = time.includes(':') ? ':' : '.';
  const [h, m] = time.split(separator).map(Number);
  const date = new Date();
  date.setHours(h, m + Number(mins));
  return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }).replace(':', separator);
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
      <h2 className="text-2xl font-black mb-2">Tracking Interrupted</h2>
      <p className="text-gray-400 mb-8 max-w-xs">{message}</p>
      <button onClick={onRetry} className="px-10 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 hover:scale-105 transition-all">Retry</button>
    </div>
  );
}
