import React from 'react';
import { motion } from 'framer-motion';
import { mockIncidentLog } from '../data/mockData';
import { FileText, Download, Activity, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';

const RPFLog = () => {
  const getEventIcon = (type) => {
    switch(type) {
      case 'Alert Created': return <ShieldAlert size={16} className="text-red-500" />;
      case 'Dispatch': return <Activity size={16} className="text-blue-500" />;
      case 'Escalation': return <AlertCircle size={16} className="text-orange-500" />;
      case 'Resolution': return <CheckCircle size={16} className="text-green-500" />;
      default: return <FileText size={16} className="text-[var(--text-muted)]" />;
    }
  };

  const getEventBorder = (type) => {
    switch(type) {
      case 'Alert Created': return 'border-red-500/30 shadow-[0_0_12px_rgba(239,68,68,0.06)] bg-red-500/[0.02]';
      case 'Dispatch': return 'border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.06)] bg-blue-500/[0.02]';
      case 'Escalation': return 'border-orange-500/30 shadow-[0_0_12px_rgba(249,115,22,0.06)] bg-orange-500/[0.02]';
      case 'Resolution': return 'border-green-500/30 shadow-[0_0_12px_rgba(34,197,94,0.06)] bg-green-500/[0.02]';
      default: return 'border-[var(--border-primary)] bg-[var(--card-bg)]';
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 pb-8 transition-colors duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-1">Official Incident Timeline</h2>
          <p className="text-sm text-[var(--text-secondary)]">Auto-generated activity logs for audit and compliance</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[var(--card-bg)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] font-bold rounded-xl border border-[var(--border-primary)] transition-all active:scale-95 text-sm shadow-sm">
          <Download size={18} className="text-blue-500" />
          <span>Export Audit Log</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-[var(--card-bg)] backdrop-blur-md border border-[var(--border-primary)] rounded-2xl p-6 md:p-8 custom-scrollbar transition-all duration-300">
        <div className="relative pl-6 md:pl-8 border-l-2 border-[var(--border-primary)] space-y-8">
          {mockIncidentLog.map((log, idx) => (
            <motion.div 
              key={log.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="relative"
            >
              {/* Timeline Dot */}
              <div className="absolute -left-[35px] md:-left-[43px] top-1.5 w-4 h-4 rounded-full bg-[var(--bg-primary)] border-2 border-[var(--border-primary)] flex items-center justify-center transition-colors duration-300">
                <div className={`w-2 h-2 rounded-full ${
                  log.type === 'Alert Created' ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]' :
                  log.type === 'Dispatch' ? 'bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.8)]' :
                  log.type === 'Escalation' ? 'bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.8)]' :
                  'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.8)]'
                }`}></div>
              </div>

              <div className={`border ${getEventBorder(log.type)} rounded-xl p-5 hover:bg-[var(--card-hover)] transition-all duration-300`}>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border-primary)] flex items-center justify-center transition-colors duration-300">
                      {getEventIcon(log.type)}
                    </div>
                    <span className="font-extrabold text-[var(--text-primary)] tracking-wide">{log.type}</span>
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2.5 py-1 rounded-md border border-[var(--border-primary)] w-fit">
                    {log.timestamp} • {log.id}
                  </div>
                </div>
                <p className="text-[var(--text-secondary)] text-sm ml-1 leading-relaxed">
                  {log.description}
                </p>
              </div>
            </motion.div>
          ))}
          
          <div className="relative pt-4">
             <div className="absolute -left-[35px] md:-left-[43px] top-5 w-4 h-4 rounded-full bg-[var(--bg-primary)] border border-[var(--border-primary)] transition-colors duration-300"></div>
             <div className="text-[var(--text-muted)] text-sm italic ml-1 font-medium">End of logs for current operational session.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RPFLog;
