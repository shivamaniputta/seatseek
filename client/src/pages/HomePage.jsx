import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, ArrowRight, Frown, Clock, HelpCircle,
  Radio, Cpu, Cloud, Smartphone, Smile, Zap, Shield, ChevronRight,
  Camera, BrainCircuit, Monitor, Database, Sparkles, LayoutDashboard, Users, Play
} from 'lucide-react';
import { getBarColor, getCoachGlowClass } from '../data/mockData';

/* ─── Animation helpers ─────────────────── */
const fadeUp = (delay = 0) => ({
  initial:   { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport:  { once: true, amount: 0.15 },
  transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] },
});

const s = { /* inline style shortcuts */
  textPrimary:   { color: 'var(--text-primary)' },
  textSecondary: { color: 'var(--text-secondary)' },
  textMuted:     { color: 'var(--text-muted)' },
  accent:        { color: 'var(--accent-light)' },
  bg:            { background: 'var(--bg-primary)' },
  bgSecondary:   { background: 'var(--bg-secondary)' },
  bgElevated:    { background: 'var(--bg-elevated)' },
  border:        { borderColor: 'var(--border-primary)' },
};

/* ─── Coach Density Card (Hero) ─────────── */
function HeroCoachCard() {
  const coaches = [
    { id: 'C1', density: 22,  label: 'Low',       type: '1A',  color: 'var(--success)' },
    { id: 'C2', density: 55,  label: 'Moderate',  type: '2A',  color: 'var(--warning)' },
    { id: 'C3', density: 88,  label: 'High',      type: '3A',  color: '#f97316'        },
    { id: 'C4', density: 61,  label: 'Moderate',  type: 'SL',  color: 'var(--warning)' },
    { id: 'C5', density: 110, label: 'Very High', type: 'UR',  color: 'var(--danger)'  },
  ];

  return (
    <div className="card p-6 relative overflow-hidden" style={{ borderColor: 'var(--border-accent)' }}>
      {/* Live badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 badge badge-green coach-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
        Live
      </div>

      <p className="text-xs font-bold tracking-widest uppercase mb-0.5" style={s.textMuted}>Crowd Density Monitor</p>
      <h3 className="text-base font-bold mb-5" style={s.textPrimary}>12002 · Shatabdi Express</h3>

      <div className="space-y-3.5">
        {coaches.map((coach, idx) => (
          <motion.div
            key={coach.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3"
          >
            {/* Coach badge */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 border"
              style={{
                color: coach.color,
                borderColor: `color-mix(in srgb, ${coach.color} 35%, transparent)`,
                background: `color-mix(in srgb, ${coach.color} 10%, transparent)`,
              }}
            >
              {coach.type}
            </div>

            {/* Bar */}
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5">
                <span style={s.textSecondary}>{coach.label}</span>
                <span className="font-semibold" style={{ color: coach.color }}>
                  {Math.min(coach.density, 100)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border-primary)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(coach.density, 100)}%` }}
                  transition={{ duration: 1, delay: 0.5 + idx * 0.1, ease: 'easeOut' }}
                  className="h-full rounded-full relative"
                  style={{ background: coach.color }}
                >
                  <div className="absolute inset-0 shimmer" />
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div
        className="mt-5 pt-4 flex items-center justify-between text-xs"
        style={{ borderTop: '1px solid var(--border-primary)' }}
      >
        <span style={s.textMuted}>Rani Kamalapati → New Delhi</span>
        <span className="font-semibold" style={s.accent}>5 coaches · Live</span>
      </div>
    </div>
  );
}

/* ─── Problem Cards ─────────────────────── */
function ProblemSection() {
  const items = [
    { icon: Frown,       title: 'No Visibility',      desc: 'You board blind, with no idea which coach is packed.', color: 'var(--accent-light)' },
    { icon: Clock,       title: 'Wasted Time',         desc: 'Walking coach-to-coach searching for a seat — fixed.', color: 'var(--accent-light)' },
    { icon: HelpCircle,  title: 'Stressful Boarding',  desc: 'Peak hours feel chaotic. SeatSeek makes it calm.', color: 'var(--accent-light)' },
  ];

  return (
    <section className="py-20" style={{ background: 'var(--bg-secondary)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {items.map((item, i) => (
            <motion.div
              key={item.title}
              {...fadeUp(i * 0.1)}
              whileHover={{ y: -5, boxShadow: `0 8px 24px color-mix(in srgb, ${item.color} 15%, transparent)` }}
              className="card p-6 flex items-start gap-5 relative overflow-hidden group transition-all duration-300"
              style={{ borderTop: `3px solid color-mix(in srgb, ${item.color} 40%, transparent)` }}
            >
              {/* Subtle background glow on hover */}
              <div 
                className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-15 transition-opacity duration-500 pointer-events-none"
                style={{ background: item.color }}
              />
              
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-sm"
                style={{ 
                  background: `color-mix(in srgb, ${item.color} 12%, transparent)`, 
                  color: item.color,
                  border: `1px solid color-mix(in srgb, ${item.color} 20%, transparent)`
                }}
              >
                <item.icon style={{ width: '1.4rem', height: '1.4rem' }} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold text-base mb-1.5 transition-colors duration-300 group-hover:text-[var(--text-primary)]" style={s.textPrimary}>{item.title}</h4>
                <p className="text-sm leading-relaxed" style={s.textSecondary}>{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Animated Flow Components ─────────── */
const VLine = ({ h = "h-8", delay = 0 }) => (
  <motion.div 
    initial={{ height: 0, opacity: 0 }}
    whileInView={{ height: h === "h-8" ? 32 : (h === "h-6" ? 24 : 16), opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
  />
);

const ArchCard = ({ icon: Icon, title, desc, list, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.5 }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -5 }}
    className={`relative z-10 flex flex-col items-center text-center p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-accent)] shadow-[0_0_15px_rgba(99,102,241,0.15)] hover:shadow-[0_0_30px_rgba(99,102,241,0.35)] transition-all duration-300 group ${className}`}
    style={{
      backdropFilter: 'blur(12px)',
    }}
  >
    <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[var(--accent)] to-transparent opacity-5 group-hover:opacity-15 transition-opacity duration-300 pointer-events-none" />
    <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4 bg-[var(--bg-primary)] border border-[var(--border-accent)] shadow-[0_0_20px_rgba(99,102,241,0.4)] group-hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] transition-shadow duration-300 shrink-0">
      <Icon className="w-6 h-6 text-[var(--accent-light)] group-hover:text-indigo-300 transition-colors duration-300" />
    </div>
    <h4 className="font-bold text-sm mb-2 text-[var(--text-primary)]">{title}</h4>
    {desc && <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{desc}</p>}
    {list && (
      <ul className="text-xs text-[var(--text-secondary)] mt-2 space-y-1.5 text-left w-full bg-[var(--bg-primary)] p-3 rounded-lg border border-[var(--border-primary)] shadow-inner">
        {list.map((item, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-light)] mt-1 shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    )}
  </motion.div>
);

/* ─── How It Works (Architecture) ──────── */
function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden" style={s.bg}>
       {/* Background accents */}
       <div className="absolute top-1/4 left-0 w-96 h-96 bg-[var(--accent)] rounded-full blur-[120px] opacity-10 pointer-events-none" />
       <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#a5b4fc] rounded-full blur-[120px] opacity-10 pointer-events-none" />
       
       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
         <motion.div {...fadeUp()} className="text-center mb-16">
           <p className="section-label">Architecture</p>
           <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4" style={s.textPrimary}>
             How SeatSeek Works
           </h2>
           <p className="text-base max-w-xl mx-auto" style={s.textSecondary}>
             From edge AI processing to cloud predictions — a modern enterprise architecture built for Indian Railways.
           </p>
         </motion.div>
         
         <div className="flex flex-col items-center w-full">
            <ArchCard 
              icon={Camera} 
              title="Camera Module" 
              desc="Captures images inside the railway coach." 
              className="w-full sm:w-[320px]"
            />
            
            <div className="hidden md:block"><VLine delay={0.1} /></div>
            <div className="md:hidden h-4" />
            
            <ArchCard 
              icon={Cpu} 
              title="Raspberry Pi Edge Device" 
              list={['Image Processing', 'AI Model Inference', 'Passenger Detection']} 
              className="w-full sm:w-[320px]"
              delay={0.1}
            />
            
            {/* Desktop Split Flow */}
            <div className="hidden md:block w-full max-w-[850px]">
               <div className="flex flex-col items-center w-full">
                 <VLine delay={0.2} h="h-6" />
                 <div className="relative w-full h-[2px]">
                   <motion.div 
                     initial={{ scaleX: 0 }}
                     whileInView={{ scaleX: 1 }}
                     transition={{ duration: 0.5, delay: 0.3 }}
                     viewport={{ once: true }}
                     className="absolute top-0 left-[25%] right-[25%] h-[2px] bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-400 origin-center shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                   />
                 </div>
                 <div className="flex w-full">
                   <div className="w-1/2 flex flex-col items-center relative pt-6">
                      <motion.div 
                         initial={{ height: 0 }}
                         whileInView={{ height: 24 }}
                         transition={{ duration: 0.3, delay: 0.5 }}
                         viewport={{ once: true }}
                         className="absolute top-0 left-[50%] w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 -translate-x-1/2 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                      />
                      <ArchCard 
                        icon={Monitor} 
                        title="LCD Display" 
                        desc="Displays crowd level outside the coach for passengers." 
                        className="w-[280px]"
                        delay={0.5}
                      />
                   </div>
                   <div className="w-1/2 flex flex-col items-center relative pt-6">
                      <motion.div 
                         initial={{ height: 0 }}
                         whileInView={{ height: 24 }}
                         transition={{ duration: 0.3, delay: 0.5 }}
                         viewport={{ once: true }}
                         className="absolute top-0 left-[50%] w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 -translate-x-1/2 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                      />
                      <ArchCard 
                        icon={Cloud} 
                        title="Cloud Backend" 
                        desc="Uploads processed density data securely over the internet." 
                        className="w-[320px]"
                        delay={0.5}
                      />
                      
                      <VLine delay={0.6} h="h-6" />
                      <div className="relative w-full h-[2px]">
                        <motion.div 
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          transition={{ duration: 0.5, delay: 0.7 }}
                          viewport={{ once: true }}
                          className="absolute top-0 left-[25%] right-[25%] h-[2px] bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-400 origin-center shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                        />
                      </div>
                      <div className="flex w-full gap-4 px-4">
                        <div className="w-1/2 flex flex-col items-center relative pt-6">
                          <motion.div 
                             initial={{ height: 0 }}
                             whileInView={{ height: 24 }}
                             transition={{ duration: 0.3, delay: 0.8 }}
                             viewport={{ once: true }}
                             className="absolute top-0 left-[50%] w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 -translate-x-1/2 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                          />
                          <ArchCard 
                            icon={Sparkles} 
                            title="AI Prediction Engine" 
                            desc="Predicts crowd density for upcoming stations." 
                            className="w-full text-center"
                            delay={0.8}
                          />
                        </div>
                        <div className="w-1/2 flex flex-col items-center relative pt-6">
                          <motion.div 
                             initial={{ height: 0 }}
                             whileInView={{ height: 24 }}
                             transition={{ duration: 0.3, delay: 0.8 }}
                             viewport={{ once: true }}
                             className="absolute top-0 left-[50%] w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 -translate-x-1/2 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                          />
                          <ArchCard 
                            icon={LayoutDashboard} 
                            title="Web Dashboard" 
                            list={['Live status', 'History', 'Predictions', 'Analytics']} 
                            className="w-full"
                            delay={0.8}
                          />
                        </div>
                      </div>
                   </div>
                 </div>
               </div>
            </div>

            {/* Mobile Fallback Flow */}
            <div className="md:hidden flex flex-col items-center w-full mt-4 space-y-4">
              <ArchCard icon={Monitor} title="LCD Display" desc="Displays crowd level outside the coach for passengers." className="w-full sm:w-[320px]" delay={0.2} />
              <ArchCard icon={Cloud} title="Cloud Backend" desc="Uploads processed density data securely over the internet." className="w-full sm:w-[320px]" delay={0.3} />
              <ArchCard icon={Sparkles} title="AI Prediction Engine" desc="Predicts crowd density for upcoming stations." className="w-full sm:w-[320px]" delay={0.4} />
              <ArchCard icon={LayoutDashboard} title="Web Dashboard" list={['Live status', 'History', 'Predictions', 'Analytics']} className="w-full sm:w-[320px]" delay={0.5} />
            </div>
         </div>
       </div>
    </section>
  );
}

/* ─── Demo Video Section ─────────────────── */
function DemoVideoSection() {
  const workflowFeatures = [
    'Passenger Detection using Camera Module',
    'Edge AI Processing on Raspberry Pi',
    'Crowd Density Classification',
    'Cloud Synchronization',
    'AI Crowd Prediction',
    'Live Dashboard for Passengers',
  ];

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
      {/* Subtle grid pattern background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div {...fadeUp()} className="text-center mb-12">
          <p className="section-label text-cyan-400">WATCH</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4" style={s.textPrimary}>
            Demo Video
          </h2>
          <p style={s.textSecondary} className="text-base max-w-xl mx-auto">
            See SeatSeek in action—from passenger detection to live coach occupancy updates.
          </p>
        </motion.div>

        {/* Video Player Container */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[1100px] mx-auto aspect-video rounded-[24px] cursor-pointer group"
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            boxShadow: '0 20px 40px -10px rgba(0,0,0,0.5), 0 0 40px rgba(56,189,248,0.1)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
          whileHover={{ scale: 1.01 }}
          onClick={() => alert('Demo video playback would start here!')}
        >
          {/* Animated gradient blobs behind player inside the container */}
          <div className="absolute inset-0 overflow-hidden rounded-[24px] pointer-events-none">
            <div className="absolute -top-32 -left-32 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[80px]" />
            <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[80px]" />
          </div>
          
          <div className="absolute inset-0 rounded-[24px] backdrop-blur-[2px]" />

          {/* Centered Play Button */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative flex items-center justify-center">
              {/* Pulse animation rings */}
              <motion.div 
                animate={{ scale: [1, 1.5, 2], opacity: [0.5, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                className="absolute w-20 h-20 bg-cyan-400 rounded-full"
              />
              <motion.div 
                animate={{ scale: [1, 1.3, 1.8], opacity: [0.4, 0, 0] }}
                transition={{ duration: 2, delay: 0.5, repeat: Infinity, ease: 'easeOut' }}
                className="absolute w-20 h-20 bg-blue-500 rounded-full"
              />
              
              {/* Actual button */}
              <motion.div
                className="relative z-10 w-20 h-20 rounded-full flex items-center justify-center pointer-events-auto shadow-[0_0_30px_rgba(34,211,238,0.5)]"
                style={{ background: 'linear-gradient(135deg, #22d3ee 0%, #3b82f6 100%)' }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play className="w-8 h-8 text-white ml-1 fill-white" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Below the Video: Feature Description */}
        <div className="max-w-2xl mx-auto mt-16 text-center sm:text-left">
          <motion.h4 {...fadeUp()} className="text-lg font-semibold mb-6 text-center" style={s.textPrimary}>
            Experience the complete SeatSeek workflow:
          </motion.h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-sm w-fit mx-auto" style={s.textSecondary}>
            {workflowFeatures.map((feature, idx) => (
              <motion.li 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * idx, duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 shadow-[0_0_8px_#22d3ee]" />
                {feature}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─── Why SeatSeek ─────────────────────── */
function WhySeatSeek() {
  const benefits = [
    { icon: Smile,  title: 'Less Stress',      desc: 'Know before you go. Pick your coach from your phone.',          color: 'var(--success)' },
    { icon: Zap,    title: 'Faster Boarding',  desc: 'No more walking the platform searching for a free seat.',       color: 'var(--accent-light)' },
    { icon: Shield, title: 'Safer Travel',     desc: 'Avoid dangerously overcrowded coaches automatically.',          color: '#f59e0b' },
  ];

  return (
    <section className="py-24" style={s.bg}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...fadeUp()} className="text-center mb-14">
          <p className="section-label">Benefits</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight" style={s.textPrimary}>
            Why Travelers Love SeatSeek
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <motion.div key={b.title} {...fadeUp(i * 0.1)} className="card-hover p-8 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
                style={{ color: b.color, background: `color-mix(in srgb, ${b.color} 12%, transparent)` }}
              >
                <b.icon style={{ width: '1.6rem', height: '1.6rem' }} />
              </div>
              <h4 className="text-lg font-bold mb-2.5" style={s.textPrimary}>{b.title}</h4>
              <p className="text-sm leading-relaxed" style={s.textSecondary}>{b.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Tech Stack Strip ─────────────────── */
function TechStrip() {
  const stack = ['Raspberry Pi', 'Edge AI', 'PostgreSQL', 'React', 'Node.js', 'Tailwind CSS', 'Framer Motion'];
  return (
    <section className="py-12" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-primary)' }}>
      <div className="max-w-4xl mx-auto px-4 text-center">
        <p className="text-xs font-bold tracking-widest uppercase mb-5" style={s.textMuted}>Powered By</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {stack.map(t => (
            <span
              key={t}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-colors duration-200"
              style={{
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-primary)',
                background: 'var(--bg-elevated)',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Banner ────────────────────────── */
function CTABanner() {
  return (
    <section className="py-28 relative overflow-hidden" style={s.bgSecondary}>
      {/* Radial glows */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, color-mix(in srgb, var(--accent) 8%, transparent), transparent)',
        }}
      />
      <motion.div {...fadeUp()} className="relative max-w-3xl mx-auto px-4 text-center">
        <p className="section-label justify-center mb-4">Ready to Board Smart?</p>
        <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-5 leading-tight" style={s.textPrimary}>
          Your next journey starts with the right coach.
        </h2>
        <p className="text-base mb-10 max-w-lg mx-auto" style={s.textSecondary}>
          Find trains between stations, check live crowd density, and board with confidence — all for free.
        </p>
        <Link to="/search">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="btn-primary text-base"
            style={{ padding: '0.9rem 2.5rem', borderRadius: 'var(--radius-xl)', fontSize: '1rem' }}
          >
            <Search style={{ width: '1.1rem', height: '1.1rem' }} />
            Search Trains Now
          </motion.button>
        </Link>
      </motion.div>
    </section>
  );
}

/* ─── Main Page ─────────────────────────── */
export default function HomePage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen">
      {/* ── Background ── */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0" style={s.bg} />
        <div className="animated-grid absolute inset-0" />
        {/* Accent orbs */}
        <div
          className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full orb"
          style={{ background: 'var(--accent)', opacity: 0.06 }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full orb"
          style={{ background: 'var(--accent-light)', opacity: 0.05 }}
        />
      </div>

      {/* ── Hero Section ── */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left: Copy */}
            <div className="max-w-xl">


              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="font-black tracking-tighter leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.6rem, 5vw, 3.8rem)', color: 'var(--text-primary)' }}
              >
                Find the Least<br />
                <span
                  className="animate-gradient-text"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent-light), var(--accent), #a5b4fc)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Crowded Coach
                </span>
                <span style={{ color: 'var(--text-primary)' }}>.</span>
              </motion.h1>

              {/* Sub */}
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-lg leading-relaxed mb-10"
                style={s.textSecondary}
              >
                Real-time crowd density powered by IoT sensors. Know before you board — every coach, every train.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-3"
              >
                <Link to="/search">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary text-sm"
                    style={{ padding: '0.8rem 1.75rem', fontSize: '0.95rem' }}
                  >
                    <Search style={{ width: '1rem', height: '1rem' }} />
                    Search Trains
                  </motion.button>
                </Link>
                <a href="#how-it-works">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-secondary text-sm"
                    style={{ padding: '0.8rem 1.75rem', fontSize: '0.95rem' }}
                  >
                    How It Works
                    <ChevronRight style={{ width: '1rem', height: '1rem' }} />
                  </motion.button>
                </a>
              </motion.div>


            </div>

            {/* Right: Coach card */}
            <motion.div
              initial={{ opacity: 0, x: 32, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md mx-auto lg:ml-auto"
            >
              <HeroCoachCard />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Spacer divider */}
      <div className="section-divider" />

      {/* ── Sections ── */}
      <ProblemSection />
      <HowItWorks />
      <DemoVideoSection />
      <WhySeatSeek />
      <TechStrip />
      <CTABanner />
    </div>
  );
}
