import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export function TraineeTrendsChart({ sessions = [] }) {
  if (sessions.length === 0) {
    return (
      <div className="ops-card rounded-[22px] p-8 text-center text-[#6D727D] text-xs font-mono">
        No past sessions recorded for trend analysis.
      </div>
    );
  }

  const chartData = [...sessions].reverse().map((s, idx) => ({
    name: `S${idx + 1}`,
    score: s.overallScore,
    accuracy: s.classificationAccuracy,
    roe: s.roeAdherence,
    latency: s.avgDetectionLatency,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="ops-glass-strong p-3 rounded-xl text-xs font-mono space-y-1 border border-white/15">
        <div className="text-white font-semibold mb-1">Sortie {label}</div>
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="text-[#A3A8B3] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="text-white font-semibold tabular-nums">
              {entry.value}{entry.unit || ''}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div>
          <h3 className="font-heading text-sm font-semibold text-white">
            Performance Progression
          </h3>
          <p className="text-[11px] text-[#8C919B] mt-0.5">
            Score, IFF accuracy, and ROE adherence across recent sorties
          </p>
        </div>
        <span className="text-[10px] font-mono text-[#C6F135] px-2.5 py-0.5 rounded-full bg-[#C6F135]/12 border border-[#C6F135]/30 tabular-nums">
          {sessions.length} sorties
        </span>
      </div>

      <div className="h-72 w-full text-[11px] font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id="limeArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C6F135" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#C6F135" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="greenArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2ED47A" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#2ED47A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="name" stroke="#6D727D" tick={{ fill: '#8C919B', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis stroke="#6D727D" tick={{ fill: '#8C919B', fontSize: 10 }} domain={[0, 100]} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '11px' }} />
            <Area type="monotone" dataKey="score" name="Overall Score" unit="%" stroke="#C6F135" strokeWidth={2.2} fill="url(#limeArea)" dot={{ r: 3.5, fill: '#C6F135' }} />
            <Area type="monotone" dataKey="accuracy" name="IFF Accuracy" unit="%" stroke="#2ED47A" strokeWidth={1.8} fill="url(#greenArea)" dot={{ r: 2.5, fill: '#2ED47A' }} />
            <Area type="monotone" dataKey="roe" name="ROE Score" unit="%" stroke="#F5A623" strokeWidth={1.8} fill="none" strokeDasharray="4 3" dot={{ r: 2.5, fill: '#F5A623' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
