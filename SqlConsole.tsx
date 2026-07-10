import React, { useEffect, useState, useRef } from 'react';
import { db, SqlLogEntry } from '../lib/db';
import { Terminal, Trash2, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

export default function SqlConsole() {
  const [logs, setLogs] = useState<SqlLogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeToSqlLogs((updatedLogs) => {
      setLogs(updatedLogs);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isOpen && consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const getLogTypeBadgeColor = (type: SqlLogEntry['type']) => {
    switch (type) {
      case 'SELECT': return 'bg-blue-900/40 text-blue-300 border-blue-700/50';
      case 'INSERT': return 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50';
      case 'UPDATE': return 'bg-amber-900/40 text-amber-300 border-amber-700/50';
      case 'DELETE': return 'bg-rose-900/40 text-rose-300 border-rose-700/50';
      case 'SCHEMA': return 'bg-purple-900/40 text-purple-300 border-purple-700/50';
      case 'BACKUP': return 'bg-cyan-900/40 text-cyan-300 border-cyan-700/50';
      default: return 'bg-slate-900/40 text-slate-300 border-slate-700/50';
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 no-print font-sans select-none">
      {/* Header Bar */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-slate-950 text-slate-200 px-4 py-2 flex items-center justify-between border-t border-slate-800 cursor-pointer hover:bg-slate-900 transition-colors shadow-2xl"
      >
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-emerald-400 animate-pulse" />
          <span className="font-mono text-xs font-bold tracking-wider">SQLite Local Database Engine (Active)</span>
          <span className="bg-slate-800 text-[10px] text-slate-400 px-1.5 py-0.5 rounded font-mono">
            {logs.length} Queries Logged
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[11px] text-slate-500 hidden sm:inline">منصة الاستعلامات SQLite3 النشطة</span>
          {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </div>
      </div>

      {/* Terminal Content */}
      {isOpen && (
        <div className="bg-slate-950 text-slate-100 h-64 overflow-y-auto px-4 py-3 border-t border-slate-800 font-mono text-xs">
          <div className="space-y-2.5 max-w-7xl mx-auto">
            {logs.length === 0 ? (
              <div className="text-slate-500 text-center py-8">
                -- لا توجد استعلامات مسجلة بعد --
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="border-b border-slate-900 pb-2 flex flex-col md:flex-row md:items-start gap-2 justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${getLogTypeBadgeColor(log.type)}`}>
                        {log.type}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ({log.affectedRows} affected row{log.affectedRows !== 1 ? 's' : ''})
                      </span>
                    </div>
                    <p className="text-emerald-400 font-mono break-all leading-relaxed whitespace-pre-wrap ltr text-left">
                      {log.query}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(log.id, log.query)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-slate-200 transition-colors self-end md:self-start shrink-0"
                    title="نسخ الاستعلام"
                  >
                    {copiedId === log.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>
        </div>
      )}
    </div>
  );
}
