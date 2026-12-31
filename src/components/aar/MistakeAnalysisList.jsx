import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export function MistakeAnalysisList({ commonMistakes = [], onPracticeMistake = () => {} }) {
  const defaultMistakes = [
    {
      mistake: 'Premature Engagement on Civilian Drone',
      count: 4,
      severity: 'CRITICAL',
      doctrineFix: 'Enforce RF warning & optical confirmation prior to authorizing kinetic weapons in mixed airspace.',
    },
    {
      mistake: 'Hesitation on High-Speed Attack Dives',
      count: 3,
      severity: 'HIGH',
      doctrineFix: 'If closing rate exceeds 15 m/s inside 35m perimeter, transition immediately from RF jam to intercept.',
    },
    {
      mistake: 'Ammo Expended on Ghost Tracks',
      count: 3,
      severity: 'MEDIUM',
      doctrineFix: 'Cross-check EO/IR thermal channel: EW phantom tracks lack optical and thermal signatures.',
    },
    {
      mistake: 'Delayed Pickup in Degraded Radar Conditions',
      count: 2,
      severity: 'MEDIUM',
      doctrineFix: 'Expand optical scan sectors when radar confidence falls below 60% due to clutter.',
    },
  ];

  const displayList = commonMistakes.length > 0 ? commonMistakes : defaultMistakes;

  const badgeStyle = (sev, count) => {
    if (sev === 'CRITICAL' || count >= 4) return 'bg-[#E5484D]/15 text-[#FF6B70] border-[#E5484D]/35';
    if (sev === 'HIGH') return 'bg-[#F5A623]/15 text-[#F5B841] border-[#F5A623]/35';
    return 'bg-white/[0.06] text-[#B6BCC6] border-white/[0.1]';
  };

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623]">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-white">
              Recurring Tactical Deficiencies
            </h3>
            <p className="text-[11px] text-[#8C919B]">
              Automated pattern diagnosis and targeted remediation drills
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-[#F5B841] px-2.5 py-0.5 rounded-full bg-[#F5A623]/12 border border-[#F5A623]/30">
          {displayList.length} patterns
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {displayList.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] hover:border-white/[0.16] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-medium ${badgeStyle(item.severity, item.count)}`}>
                  {item.severity || 'MEDIUM'}
                </span>
                <span className="text-[10px] font-mono text-[#6D727D] tabular-nums">
                  {item.count} events
                </span>
              </div>
              <div className="text-sm font-heading font-semibold text-white">
                {item.mistake}
              </div>
              <p className="text-xs text-[#A3A8B3] leading-relaxed">
                {item.doctrineFix || 'Conduct targeted retraining scenarios under degraded sensor conditions.'}
              </p>
            </div>

            <button
              onClick={() => onPracticeMistake(item.mistake)}
              className="self-start h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-[#C6F135] text-[#D8DCE3] hover:text-[#0B0C0E] border border-white/[0.08] text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Drill Weakness</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
