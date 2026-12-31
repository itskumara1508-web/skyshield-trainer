/**
 * SkyShield Ops - Advanced AAR Analytics Widgets
 * Includes:
 *   1. SkillRadarChart — 5-Axis Tactical Competency Radar vs DSSC Benchmark
 *   2. SortieComparator — Side-by-side comparison of any 2 archived sorties with delta badges
 *   3. AIDebriefCard — Auto-generated debrief summary + persistent Instructor Notes
 *   4. EventTimelineLog — Click-to-seek chronological replay event log with search
 */

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';
import {
  GitCompare,
  Sparkles,
  Save,
  Check,
  Search,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

/**
 * 1. 5-Axis Tactical Competency Radar Chart
 */
export function SkillRadarChart({ session }) {
  const latency = session?.avgDetectionLatency ?? 3.4;
  const speedScore = Math.max(25, Math.min(100, Math.round(100 - latency * 8)));
  const accuracy = session?.classificationAccuracy ?? 92;
  const roe = session?.roeAdherence ?? 90;
  const overall = session?.overallScore ?? 88;
  const ewScore = Math.max(40, Math.min(100, Math.round((overall + accuracy) / 2 - 2)));

  const data = [
    { skill: 'Acquisition', score: speedScore, benchmark: 85 },
    { skill: 'IFF ID', score: accuracy, benchmark: 90 },
    { skill: 'ROE Control', score: roe, benchmark: 92 },
    { skill: 'EW Defense', score: ewScore, benchmark: 82 },
    { skill: 'Overall', score: overall, benchmark: 86 },
  ];

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-3">
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div>
          <h3 className="font-heading text-sm font-semibold text-white">
            Competency Radar
          </h3>
          <p className="text-[11px] text-[#8C919B]">Active sortie vs DSSC target benchmark</p>
        </div>
        <span className="text-[10px] font-mono text-[#C6F135] px-2.5 py-0.5 rounded-full bg-[#C6F135]/12 border border-[#C6F135]/30">
          5-AXIS
        </span>
      </div>

      <div className="h-64 w-full text-[11px] font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey="skill" tick={{ fill: '#D8DCE3', fontSize: 10 }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6D727D', fontSize: 9 }} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: 'rgba(15,16,20,0.94)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '12px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
            <Radar name="This Sortie" dataKey="score" stroke="#C6F135" fill="#C6F135" fillOpacity={0.28} strokeWidth={2} />
            <Radar name="DSSC Target" dataKey="benchmark" stroke="#56B4E9" fill="#56B4E9" fillOpacity={0.08} strokeDasharray="4 3" strokeWidth={1.5} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * 2. Side-by-Side Sortie Comparison Panel
 */
export function SortieComparator({ sessions = [] }) {
  const [idA, setIdA] = useState(sessions[0]?.id || '');
  const [idB, setIdB] = useState(sessions[1]?.id || sessions[0]?.id || '');

  useEffect(() => {
    if (!idA && sessions[0]) setIdA(sessions[0].id);
    if (!idB && (sessions[1] || sessions[0])) setIdB((sessions[1] || sessions[0]).id);
  }, [sessions]);

  if (sessions.length === 0) return null;

  const sA = sessions.find((s) => s.id === idA) || sessions[0];
  const sB = sessions.find((s) => s.id === idB) || sessions[Math.min(1, sessions.length - 1)];

  const metrics = [
    { label: 'Overall Score', a: sA?.overallScore ?? 0, b: sB?.overallScore ?? 0, unit: '%', higherBetter: true },
    { label: 'IFF Accuracy', a: sA?.classificationAccuracy ?? 0, b: sB?.classificationAccuracy ?? 0, unit: '%', higherBetter: true },
    { label: 'ROE Adherence', a: sA?.roeAdherence ?? 0, b: sB?.roeAdherence ?? 0, unit: '%', higherBetter: true },
    { label: 'Detection Latency', a: sA?.avgDetectionLatency ?? 3.5, b: sB?.avgDetectionLatency ?? 3.5, unit: 's', higherBetter: false },
  ];

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <GitCompare className="w-4 h-4 text-[#C6F135]" />
          <h3 className="font-heading text-sm font-semibold text-white">
            Side-by-Side Sortie Comparison
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#8C919B]">Delta = A vs B</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-mono text-[#C6F135] block mb-1">SORTIE A (PRIMARY)</label>
          <select
            value={sA?.id}
            onChange={(e) => setIdA(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-[#0E1014] border border-[#C6F135]/40 text-xs text-white outline-none"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.scenarioName} ({s.overallScore}%)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-mono text-[#56B4E9] block mb-1">SORTIE B (BASELINE)</label>
          <select
            value={sB?.id}
            onChange={(e) => setIdB(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-[#0E1014] border border-[#56B4E9]/40 text-xs text-white outline-none"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.scenarioName} ({s.overallScore}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        {metrics.map((m) => {
          const diff = +(m.a - m.b).toFixed(1);
          const good = m.higherBetter ? diff >= 0 : diff <= 0;
          const pctA = m.unit === '%' ? m.a : Math.min(100, Math.round((m.a / 10) * 100));
          const pctB = m.unit === '%' ? m.b : Math.min(100, Math.round((m.b / 10) * 100));

          return (
            <div key={m.label} className="p-3 rounded-xl bg-white/[0.025] border border-white/[0.07] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D8DCE3] font-medium">{m.label}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    good ? 'bg-[#2ED47A]/15 text-[#2ED47A]' : 'bg-[#E5484D]/15 text-[#FF6B70]'
                  }`}
                >
                  {diff >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {diff > 0 ? `+${diff}` : diff}{m.unit}
                </span>
              </div>

              <div className="space-y-1.5 font-mono text-[10px] tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="w-4 text-[#C6F135]">A</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div className="h-full rounded-full bg-[#C6F135]" style={{ width: `${pctA}%` }} />
                  </div>
                  <span className="w-10 text-right text-white">{m.a}{m.unit}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 text-[#56B4E9]">B</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div className="h-full rounded-full bg-[#56B4E9]" style={{ width: `${pctB}%` }} />
                  </div>
                  <span className="w-10 text-right text-[#A3A8B3]">{m.b}{m.unit}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 3. Automated Tactical Debrief Summary + Persistent Instructor Notes
 */
export function AIDebriefCard({ session }) {
  const storageKey = session ? `skyshield_aar_note_${session.id}` : 'skyshield_aar_note_default';
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      setNote(localStorage.getItem(storageKey) || '');
      setSaved(false);
    } catch {
      setNote('');
    }
  }, [storageKey]);

  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, note);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  if (!session) return null;

  const score = session.overallScore ?? 0;
  const lat = session.avgDetectionLatency ?? 3.4;
  const roe = session.roeAdherence ?? 90;

  const verdict =
    score >= 85
      ? 'Strong perimeter command performance with disciplined engagement sequencing.'
      : score >= 65
      ? 'Satisfactory readiness with targeted improvements needed in speed or EW verification.'
      : 'Remediation recommended prior to next live-tier qualification.';

  const tip =
    lat > 4.0
      ? 'Detection latency exceeded the 4.0s benchmark. Practice [SPACE] acquisition drills in degraded radar conditions.'
      : roe < 85
      ? 'ROE score dipped below 85%. Confirm optical/ADS-B signatures before authorizing hard-kill engagement.'
      : 'Maintain this tempo under denser multi-axis swarms at Adaptive Level +1.';

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C6F135]" />
          <h3 className="font-heading text-sm font-semibold text-white">
            Automated Tactical Debrief
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#2ED47A]">AUTO-SUMMARY</span>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#C6F135]/[0.07] border border-[#C6F135]/25 space-y-1.5 text-xs text-[#F4F5F7] leading-relaxed">
        <p>{verdict}</p>
        <p className="text-[#D8DCE3]">
          <strong className="text-[#C6F135]">Next Focus:</strong> {tip}
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-medium text-[#8C919B] block">
          Instructor Remarks (Saved Locally)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add coaching notes, radio callout feedback, or follow-up drill targets..."
          className="w-full h-24 p-3 rounded-xl bg-[#0E1014] border border-white/[0.08] focus:border-[#C6F135]/50 text-xs text-white placeholder:text-[#5D626D] outline-none resize-none"
        />
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="h-8 px-3.5 rounded-xl bg-white/[0.06] hover:bg-[#C6F135] text-white hover:text-[#0B0C0E] border border-white/[0.1] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saved ? 'Saved' : 'Save Note'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Click-to-Seek Chronological Replay Event Log
 */
export function EventTimelineLog({ events = [], currentTime = 0, onSeek = () => {} }) {
  const [query, setQuery] = useState('');
  const filtered = events
    .filter((ev) => !query || ev.event?.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.time - b.time);

  return (
    <div className="ops-card rounded-[22px] p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#C6F135]" />
          <h3 className="font-heading text-sm font-semibold text-white">
            Replay Event Log ({filtered.length})
          </h3>
        </div>
        <div className="relative">
          <Search className="w-3 h-3 text-[#6D727D] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter events..."
            className="h-7 w-40 pl-7 pr-2.5 rounded-full bg-white/[0.045] border border-white/[0.08] text-[11px] text-white placeholder:text-[#6D727D] outline-none"
          />
        </div>
      </div>

      <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
        {filtered.length === 0 ? (
          <div className="text-center py-6 text-[#6D727D]">No matching timeline events.</div>
        ) : (
          filtered.map((ev, i) => {
            const isNear = Math.abs(ev.time - currentTime) < 1.2;
            const dot =
              ev.event?.includes('NEUTRALIZED') || ev.event?.includes('KINETIC')
                ? 'bg-[#E5484D]'
                : ev.event?.includes('DETECTED')
                ? 'bg-[#56B4E9]'
                : 'bg-[#F5A623]';

            return (
              <button
                key={i}
                onClick={() => onSeek(ev.time)}
                className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isNear
                    ? 'bg-[#C6F135]/12 border-[#C6F135]/50 text-white'
                    : 'bg-white/[0.025] border-white/[0.06] hover:border-white/[0.14] text-[#D8DCE3]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${dot}`} />
                  <span className="truncate">{ev.event?.replace(/_/g, ' ')}</span>
                </span>
                <span className="text-[#C6F135] shrink-0 tabular-nums">T+{ev.time.toFixed(1)}s</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
