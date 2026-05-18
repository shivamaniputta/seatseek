import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Clock, X, AlertTriangle, CheckCircle, Info, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

const notifications = [
  { id: 1, type: 'critical', title: 'Overcrowding Alert', message: 'Coach B3 on 17406 has crossed 112% density.', time: '2m ago', read: false },
  { id: 2, type: 'warning', title: 'High Density Warning', message: 'Coach B2 on 12951 approaching 94% density.', time: '5m ago', read: false },
  { id: 3, type: 'info', title: 'Dispatch Confirmed', message: 'RPF team dispatched to WL for Train 17406.', time: '12m ago', read: true },
  { id: 4, type: 'success', title: 'Alert Resolved', message: 'Emergency chain pull incident at DKJ resolved.', time: '1h ago', read: true },
];

const TopBar = ({ title }) => {
  const { theme, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifList, setNotifList] = useState(notifications);
  const panelRef = useRef(null);

  const unreadCount = notifList.filter(n => !n.read).length;

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = () => {
    setNotifList(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'critical': return <AlertTriangle size={16} className="text-red-500 shrink-0" />;
      case 'warning': return <AlertTriangle size={16} className="text-orange-500 shrink-0" />;
      case 'success': return <CheckCircle size={16} className="text-green-500 shrink-0" />;
      default: return <Info size={16} className="text-blue-500 shrink-0" />;
    }
  };

  return (
    <header className="h-20 bg-[var(--nav-bg)] backdrop-blur-md border-b border-[var(--border-primary)] flex items-center justify-between px-8 sticky top-0 z-50 transition-colors duration-300">
      <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-wide">{title}</h2>

      <div className="flex items-center gap-6">
        <div className="relative group hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
          <input 
            type="text" 
            placeholder="Search trains, coaches..." 
            className="bg-[var(--card-bg)] border border-[var(--border-primary)] rounded-full pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all w-64 group-hover:w-72"
          />
        </div>

        {/* Live Clock */}
        <div className="flex items-center gap-2 text-[var(--text-secondary)] bg-[var(--card-bg)] px-4 py-2 rounded-lg border border-[var(--border-primary)]">
          <Clock size={16} className="text-blue-500 dark:text-blue-400" />
          <span className="text-sm font-mono tracking-wider">
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </span>
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-[var(--card-bg)] transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent hover:border-[var(--border-primary)] active:scale-95"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun size={22} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse" />
          ) : (
            <Moon size={22} className="text-indigo-600 drop-shadow-[0_0_8px_rgba(79,70,229,0.3)]" />
          )}
        </button>

        {/* Bell with Notification Panel */}
        <div className="relative" ref={panelRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-full hover:bg-[var(--card-bg)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Bell size={22} />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-full mt-2 w-96 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-[100]"
              >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--border-primary)]">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Notifications</h3>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-blue-500 dark:text-blue-400 hover:underline transition-all">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setShowNotifications(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-80 overflow-y-auto">
                  {notifList.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`flex items-start gap-3 p-4 border-b border-[var(--border-primary)] hover:bg-[var(--card-bg)] transition-colors cursor-pointer ${!notif.read ? 'bg-blue-500/5' : ''}`}
                    >
                      <div className="mt-0.5">{getIcon(notif.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">{notif.title}</span>
                          {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 animate-ping"></span>}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{notif.message}</p>
                        <span className="text-[10px] text-[var(--text-muted)] mt-1 block">{notif.time}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-[var(--border-primary)] text-center">
                  <button className="text-xs text-blue-500 dark:text-blue-400 font-medium hover:underline transition-all">
                    View All Notifications
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
