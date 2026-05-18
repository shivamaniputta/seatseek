import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, ShieldAlert, Activity, LogOut, Train } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = () => {
  const { user, logout } = useAdminAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = user?.role === 'rpf' 
    ? [
        { name: 'RPF Dashboard', path: '/admin/rpf', icon: LayoutDashboard },
        { name: 'Live Alerts', path: '/admin/rpf/alerts', icon: ShieldAlert },
        { name: 'Incident Log', path: '/admin/rpf/log', icon: Activity },
      ]
    : [
        { name: 'TC Dashboard', path: '/admin/tc', icon: LayoutDashboard },
      ];

  return (
    <motion.aside 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-primary)] flex flex-col h-screen transition-colors duration-300"
    >
      <div className="p-6 flex items-center gap-3 border-b border-[var(--border-primary)]">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-[var(--border-primary)] overflow-hidden shrink-0">
          <img 
            src="/seetseek-logo.png" 
            alt="SeatSeek" 
            className="w-full h-full object-contain scale-[1.6] transition-all"
          />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-wider">SEATSEEK</h1>
          <p className="text-xs text-blue-500 dark:text-blue-400 font-bold uppercase tracking-widest">Command Center</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                isActive 
                  ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.15)] font-semibold' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--card-bg)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border-primary)]">
        <div className="flex items-center gap-3 px-4 py-3 mb-4 rounded-lg bg-[var(--card-bg)] border border-[var(--border-primary)]">
          <div className="w-8 h-8 rounded-full bg-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">{user?.name}</p>
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">{user?.role}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-red-500 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20 active:scale-95 font-semibold text-sm"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
