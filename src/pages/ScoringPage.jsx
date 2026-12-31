/**
 * SkyShield Ops - Redesigned ROE Scoring & Decision-Tree Evaluation Studio
 * Features real drone imagery, SVG circular overall score ring, session selector,
 * 4 telemetry KPI bars, and visual contact-by-contact ROE audit.
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  RotateCcw,
  Download,
  ArrowRight,
  Clock,
  Target,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { dataLayer } from '../data/dataLayer';
import { DecisionTreeVisualizer } from '../components/scoring/DecisionTreeVisualizer';
import { exportSessionReportPDF } from '../components/instructor/ReportExporter';
import { useSettings } from '../context/SettingsContext';

function ScoreRing({ score = 0, grade = 'A' }) {
  const size = 128;
  const stroke = 9;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, score)) / 100) * circ;
  const color = score >= 80 ? '#C6F135' : score >= 60 ? '#F5A623' : '#E5484D';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(11,12,14,0.65)"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-heading text-3xl font-semibold text-white tabular-nums leading-none">
          {score}%
        </span>
        <span className="text-[10px] font-mono mt-1 font-semibold" style={{ color }}>
          GRADE {grade}
        </span>
      </div>
    </div>
  );
}

export function ScoringPage({ onGoToAAR, onRetryScenario }) {
  const { activeTrainee } = useSettings();
  const [sessions, setSessions] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function loadResults() {
      const allSessions = await dataLayer.getSessions();
      setSessions(allSessions);
      const latest = dataLayer.getLatestResult() || allSessions[0] || null;
      setResult(latest);

      if (latest && latest.overallScore >= 80) {
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.58 },
            colors: ['#C6F135', '#2ED47A', '#F5A623', '#FFFFFF'],
          });
        } catch {}
      }
    }
    loadResults();
  }, []);

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-heading font-semibold text-white">No Scored Sorties Yet</h2>
        <p className="text-xs text-[#8C919B]">
          Complete a drill in the 3D Tactical Simulator to generate your ROE evaluation.
        </p>
      </div>
    );
  }

  const penalties = result.civilianFratricideCount || 0;
  const kpis = [
    {
      label: 'Detection Latency',
      value: result.avgDetectionLatency ? `${result.avgDetectionLatency}s` : '--',
      sub: 'Benchmark < 4.0s',
      icon: Clock,
      color: 'text-[#56B4E9]',
      bar: 'bg-[#56B4E9]',
      pct: Math.max(15, Math.min(100, Math.round((1 - (result.avgDetectionLatency || 3.4) / 10) * 100))),
    },
    {
      label: 'IFF Accuracy',
      value: `${result.classificationAccuracy ?? 0}%`,
      sub: 'Mode-5 ID match',
      icon: Target,
      color: 'text-[#2ED47A]',
      bar: 'bg-[#2ED47A]',
      pct: result.classificationAccuracy ?? 0,
    },
    {
      label: 'ROE Adherence',
      value: `${result.roeAdherence ?? 0}%`,
      sub: 'Escalation discipline',
      icon: ShieldCheck,
      color: 'text-[#C6F135]',
      bar: 'bg-[#C6F135]',
      pct: result.roeAdherence ?? 0,
    },
    {
      label: 'ROE Penalties',
      value: penalties > 0 ? `-${penalties * 60}` : '0',
      sub: penalties > 0 ? `${penalties} violation(s)` : 'Clean trigger discipline',
      icon: AlertTriangle,
      color: penalties > 0 ? 'text-[#FF6B70]' : 'text-[#2ED47A]',
      bar: penalties > 0 ? 'bg-[#E5484D]' : 'bg-[#2ED47A]',
      pct: penalties > 0 ? Math.min(100, penalties * 40) : 100,
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {/* REAL-IMAGE HERO BANNER */}
      <div className="relative rounded-[26px] overflow-hidden border border-white/[0.1] bg-[#0E1014] shadow-2xl">
        <img
          src="./media/mq9-reaper.jpg"
          alt="Aerial UAV Evaluation"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(11,12,14,0.96) 0%, rgba(11,12,14,0.84) 55%, rgba(11,12,14,0.68) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C6F135]/15 border border-[#C6F135]/35 text-[11px] font-mono text-[#C6F135]">
              <Award className="w-3.5 h-3.5" />
              <span>ROE Evaluation &amp; Decision-Tree Audit</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-heading font-semibold text-white tracking-tight leading-tight">
              {result.scenarioName || 'Air Defense Sortie'}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#B6BCC6] font-mono">
              <span>Officer: <strong className="text-white">{result.traineeName || activeTrainee?.name || 'Staff Officer'}</strong></span>
              <span className="text-[#5D626D]">·</span>
              <span>Seed: <strong className="text-[#C6F135]">{result.seed || 'STD'}</strong></span>
              <span className="text-[#5D626D]">·</span>
              <span>Duration: <strong className="text-white">{result.duration}s</strong></span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/[0.12] text-xs font-medium text-white">
                {result.badge || 'Qualified Sentry'}
              </span>
              {sessions.length > 1 && (
                <select
                  value={result.id}
                  onChange={(e) => {
                    const found = sessions.find((s) => s.id === e.target.value);
                    if (found) setResult(found);
                  }}
                  className="h-7 px-3 rounded-full bg-[#0B0C0E]/85 border border-white/[0.14] text-[11px] text-[#D8DCE3] outline-none cursor-pointer"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      Switch Sortie: {s.scenarioName} ({s.overallScore}%)
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Circular Score Ring */}
          <div className="flex items-center gap-5">
            <ScoreRing score={result.overallScore} grade={result.grade} />
          </div>
        </div>
      </div>

      {/* 4 KPI BREAKDOWN CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="ops-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#8C919B]">{k.label}</span>
                <Icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <div className={`text-2xl font-heading font-semibold tabular-nums ${k.color}`}>
                {k.value}
              </div>
              <div className="w-full h-1 rounded-full bg-white/[0.08] overflow-hidden">
                <div className={`h-full rounded-full ${k.bar}`} style={{ width: `${k.pct}%` }} />
              </div>
              <div className="text-[10px] font-mono text-[#6D727D]">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* INTERACTIVE REAL-IMAGE DECISION-TREE AUDIT */}
      <DecisionTreeVisualizer contactEvaluations={result.contactEvaluations || []} />

      {/* CLEAN ACTION FOOTER */}
      <div className="ops-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => exportSessionReportPDF(result, activeTrainee)}
          className="h-9 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-[#D8DCE3] flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#C6F135]" />
          <span>Download PDF Dossier</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onRetryScenario}
            className="h-9 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Drill</span>
          </button>

          <button
            onClick={onGoToAAR}
            className="h-9 px-5 rounded-xl ops-lime-btn text-xs flex items-center gap-2 cursor-pointer"
          >
            <span>Open 3D AAR Replay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
