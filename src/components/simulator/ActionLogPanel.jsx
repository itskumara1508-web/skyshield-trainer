/**
 * SkyShield Ops - C2 Telemetry & Action Event Feed
 */

import React, { useState } from 'react';
import { useSimulator } from '../../context/SimulatorContext';
import { Terminal } from 'lucide-react';

export default function ActionLogPanel() {
  const { actionLogs } = useSimulator();
  const [filter, setFilter] = useState('all');

  const filteredLogs = actionLogs.filter((log) => {
    if (filter === 'all') return true;
    return log.type === filter;
  });

  const getLevelStyle = (level) => {
    switch (level) {
      case 'danger':
        return 'text-[#FF6B70] bg-[#E5484D]/[0.08] border-l-2 border-[#E5484D]';
      case 'warning':
        return 'text-[#F5B841] bg-[#F5A623]/[0.08] border-l-2 border-[#F5A623]';
      case 'success':
        return 'text-[#2ED47A] bg-[#2ED47A]/[0.08] border-l-2 border-[#2ED47A]';
      default:
        return 'text-[#D8DCE3] bg-white/[0.025] border-l-2 border-white/20';
    }
  };

  return (
    <div className="ops-glass-strong rounded-2xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-[#C6F135] shrink-0" />
          <span className="font-heading text-xs font-semibold text-white truncate">
            Event Feed
          </span>
        </div>
        <div className="flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
          {['all', 'radar', 'weapons'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2 py-0.5 text-[10px] font-medium capitalize rounded-md transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                  : 'text-[#8C919B] hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Log Stream */}
      <div className="flex-1 p-2.5 overflow-y-auto font-mono text-[11px] space-y-1.5">
        {filteredLogs.length === 0 ? (
          <div className="text-[#6D727D] text-center py-6 text-[11px]">
            Awaiting telemetry events...
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`px-2.5 py-1.5 rounded-r-lg transition-all ${getLevelStyle(log.level)}`}
            >
              <div className="flex items-center justify-between text-[9px] opacity-75 mb-0.5">
                <span className="font-semibold tabular-nums">T+{log.timestamp.toFixed(1)}s</span>
                <span className="uppercase">{log.type}</span>
              </div>
              <div className="leading-snug break-words">{log.text}</div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-3.5 py-1.5 border-t border-white/[0.06] flex items-center justify-between text-[9px] font-mono text-[#6D727D]">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C6F135] animate-pulse" />
          C2 STREAM ACTIVE
        </span>
        <span className="tabular-nums">{filteredLogs.length} EVENTS</span>
      </div>
    </div>
  );
}
