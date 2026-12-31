import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export function UnitComparisonChart({ trainees = [] }) {
  if (trainees.length === 0) return null;

  const data = trainees.slice(0, 8).map((t) => ({
    name: t.name.split(' ').slice(-1)[0],
    fullName: t.name,
    score: t.avgScore,
    accuracy: t.classificationAccuracy,
    roe: t.roeAdherence,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const item = data.find((d) => d.name === label);
    return (
      <div className="ops-glass-strong p-3 rounded-xl text-xs font-mono space-y-1 border border-white/15">
        <div className="text-white font-semibold mb-1">{item?.fullName || label}</div>
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="text-[#A3A8B3] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="text-white font-semibold tabular-nums">{entry.value}%</span>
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
            Unit Benchmark
          </h3>
          <p className="text-[11px] text-[#8C919B] mt-0.5">
            Comparative readiness across active officers
          </p>
        </div>
        <span className="text-[10px] font-mono text-[#2ED47A] px-2.5 py-0.5 rounded-full bg-[#2ED47A]/12 border border-[#2ED47A]/30">
          {data.length} officers
        </span>
      </div>

      <div className="h-72 w-full text-[11px] font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 8, left: -14, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="name" stroke="#6D727D" tick={{ fill: '#8C919B', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis stroke="#6D727D" tick={{ fill: '#8C919B', fontSize: 10 }} domain={[0, 100]} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '11px' }} />
            <Bar dataKey="score" name="Avg Score" fill="#C6F135" radius={[5, 5, 0, 0]} maxBarSize={18} />
            <Bar dataKey="accuracy" name="IFF Accuracy" fill="#2ED47A" radius={[5, 5, 0, 0]} maxBarSize={18} />
            <Bar dataKey="roe" name="ROE Score" fill="#F5A623" radius={[5, 5, 0, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
