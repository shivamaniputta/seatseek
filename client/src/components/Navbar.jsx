import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { label: 'Home',          to: '/' },
  { label: 'Search Trains', to: '/search' },
  { label: 'Dashboard',     to: '/dashboard' },
  { label: 'About',         to: '/about' },
];

/* ─── Sliding Pill Toggle ─────────────────────────────────────────────────── */
function ThemeToggle({ theme, toggleTheme }) {
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle theme"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        width: '88px',
        height: '32px',
        borderRadius: '9999px',
        padding: '3px',
        cursor: 'pointer',
        border: 'none',
        outline: 'none',
        flexShrink: 0,
        /* Track colour changes with mode */
        background: isDark ? '#1e1f2e' : '#e0f2fe',
        boxShadow: isDark
          ? 'inset 0 2px 4px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
          : 'inset 0 2px 4px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.07)',
        transition: 'background 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      {/* Sliding thumb — LEFT in dark, RIGHT in light */}
      <motion.span
        animate={{ x: isDark ? 0 : 56 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
        style={{
          position: 'absolute',
          left: '3px',
          width: '26px',
          height: '26px',
          borderRadius: '9999px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          background: isDark
            ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
            : 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
          boxShadow: isDark
            ? '0 0 10px rgba(99,102,241,0.65)'
            : '0 0 10px rgba(251,191,36,0.75)',
          transition: 'background 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: -30, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0,   scale: 1   }}
              exit={{    opacity: 0, rotate:  30, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Moon style={{ width: '13px', height: '13px', color: '#fff' }} />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: 30,  scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0,   scale: 1   }}
              exit={{    opacity: 0, rotate: -30, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Sun style={{ width: '13px', height: '13px', color: '#fff' }} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>

      {/* Label — appears on the OPPOSITE side of the thumb */}
      <span
        style={{
          position: 'absolute',
          /* Dark: thumb is LEFT  → label is on the RIGHT */
          /* Light: thumb is RIGHT → label is on the LEFT */
          left:  isDark ? 'auto' : '10px',
          right: isDark ? '10px' : 'auto',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.04em',
          color: isDark ? 'rgba(200,200,255,0.55)' : 'rgba(12,100,130,0.7)',
          pointerEvents: 'none',
          userSelect: 'none',
          transition: 'left 0.4s, right 0.4s, color 0.4s',
          whiteSpace: 'nowrap',
        }}
      >
        {isDark ? 'Dark' : 'Light'}
      </span>
    </button>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────────────────── */
export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  return (
    <motion.nav
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background:           scrolled ? 'var(--nav-bg)'                  : 'transparent',
        borderBottom:         scrolled ? '1px solid var(--nav-border)'    : '1px solid transparent',
        backdropFilter:       scrolled ? 'blur(24px) saturate(180%)'      : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(24px) saturate(180%)'      : 'none',
      }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* h-16 = 64px. All items must not overflow this row. */}
        <div className="flex items-center justify-between h-16 gap-2 overflow-hidden">

          {/* ── Logo (always visible, never shrinks) ── */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shrink-0 glow-pulse"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.05))',
                border: '1px solid rgba(99,102,241,0.35)',
              }}
            >
              <img
                src="/seetseek-logo.png"
                alt="SeatSeek"
                className="w-full h-full object-contain scale-[1.6]"
              />
            </div>
            <span className="text-[1rem] font-bold tracking-tight hidden sm:inline" style={{ color: 'var(--text-primary)' }}>
              Seat<span style={{ color: 'var(--accent-light)' }}>Seek</span>
            </span>
          </Link>

          {/* ── Desktop Nav Links (hidden below lg to prevent squish) ── */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
            {navLinks.map(link => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className="relative px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap"
                  style={{ color: isActive ? 'var(--accent-light)' : 'var(--text-secondary)' }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-accent)' }}
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* ── Right Actions (always visible, isolated from each other) ── */}
          <div className="hidden md:flex items-center gap-2 shrink-0" style={{ isolation: 'isolate' }}>

            {/* Sliding theme toggle */}
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />

            {/* Railway stuff */}
            <Link to="/admin/login" className="shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-secondary text-sm whitespace-nowrap"
                style={{ padding: '0.45rem 0.9rem', borderRadius: 'var(--radius-lg)', boxShadow: 'none' }}
              >
                Railway stuff
              </motion.button>
            </Link>

            {/* Try Now CTA */}
            <Link to="/search" className="shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary text-sm whitespace-nowrap"
                style={{ padding: '0.45rem 0.9rem', borderRadius: 'var(--radius-lg)' }}
              >
                <Zap style={{ width: '0.85rem', height: '0.85rem' }} />
                Try Now
              </motion.button>
            </Link>
          </div>

          {/* ── Mobile: toggle + hamburger ── */}
          <div className="flex items-center gap-2 md:hidden shrink-0">
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            <button
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onClick={() => setMenuOpen(v => !v)}
            >
              {menuOpen
                ? <X    style={{ width: '1.2rem', height: '1.2rem' }} />
                : <Menu style={{ width: '1.2rem', height: '1.2rem' }} />}
            </button>
          </div>

        </div>
      </div>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden"
            style={{
              background: 'var(--nav-bg)',
              borderTop: '1px solid var(--nav-border)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(link => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{
                      color:      isActive ? 'var(--accent-light)' : 'var(--text-secondary)',
                      background: isActive ? 'var(--accent-glow)' : 'transparent',
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="pt-2 space-y-2">
                <Link to="/admin/login" className="block">
                  <button
                    className="btn-secondary w-full"
                    style={{ padding: '0.75rem', borderRadius: 'var(--radius-lg)', boxShadow: 'none' }}
                  >
                    Railway stuff
                  </button>
                </Link>
                <Link to="/search" className="block">
                  <button
                    className="btn-primary w-full"
                    style={{ padding: '0.75rem', borderRadius: 'var(--radius-lg)' }}
                  >
                    <Zap style={{ width: '1rem', height: '1rem' }} />
                    Try SeatSeek Now
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
