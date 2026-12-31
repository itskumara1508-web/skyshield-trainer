/**
 * SkyShield Ops - Feature-Rich AAR Analytics & 3D Replay Studio
 * Includes:
 *   - 4-card live telemetry strip
 *   - Asymmetric 3D Replay with playback speed (0.5x–4x), skip-to-event, & click-to-seek Event Log
 *   - Side-by-Side Sortie Comparator with delta badges
 *   - 5-Axis Competency Radar Chart vs DSSC Target Benchmark
 *   - Automated Tactical Debrief & persistent Instructor Notes
 *   - One-click PDF Dossier + CSV Telemetry Export
 */

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Download,
  Award,
  Target,
  ShieldCheck,
  Clock,
  ChevronRight,
  FileSpreadsheet,
} from 'lucide-react';
import { ReplayViewerCanvas } from '../components/3d/ReplayViewerCanvas';
import { TimelineScrubber } from '../components/aar/TimelineScrubber';
import { TraineeTrendsChart } from '../components/aar/TraineeTrendsChart';
import { UnitComparisonChart } from '../components/aar/UnitComparisonChart';
import { MistakeAnalysisList } from '../components/aar/MistakeAnalysisList';
import {
  SkillRadarChart,
  SortieComparator,
  AIDebriefCard,
  EventTimelineLog,
} from '../components/aar/AARAdvancedWidgets';
import { exportSessionReportPDF } from '../components/instructor/ReportExporter';
import { dataLayer } from '../data/dataLayer';
import { useSettings } from '../context/SettingsContext';

export function AARPage({ onLaunchRemediationDrill }) {
  const { activeTrainee, lowGraphics } = useSettings();
  const [sessions, setSessions] = useState([]);
  const [trainees, setTrainees] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [unitAnalytics, setUnitAnalytics] = useState(null);

  const [viewMode, setViewMode] = useState('all'); // 'all' | 'replay' | 'charts' | 'compare' | 'diagnostics'
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  useEffect(() => {
    async function loadData() {
      const allSessions = await dataLayer.getSessions();
      const allTrainees = await dataLayer.getTrainees();
      const analytics = await dataLayer.getUnitAnalytics();

      setSessions(allSessions);
      setTrainees(allTrainees);
      setUnitAnalytics(analytics);

      if (allSessions.length > 0) setSelectedSession(allSessions[0]);
    }
    loadData();
  }, [activeTrainee]);

  useEffect(() => {
    let anim;
    if (isPlaying && selectedSession) {
      const maxDur = selectedSession.duration || 60;
      const stepMs = 150;
      const stepSec = (stepMs / 1000) * playbackSpeed;
      anim = setInterval(() => {
        setCurrentTime((t) => {
          if (t + stepSec >= maxDur) {
            setIsPlaying(false);
            return maxDur;
          }
          return +(t + stepSec).toFixed(2);
        });
      }, stepMs);
    }
    return () => clearInterval(anim);
  }, [isPlaying, selectedSession, playbackSpeed]);

  const replayEvents = [];
  (selectedSession?.replayFlightData || []).forEach((drone) => {
    (drone.points || []).forEach((pt) => {
      if (pt.event) {
        replayEvents.push({ time: pt.time, event: `${drone.callsign}: ${pt.event}` });
      }
    });
  });

  const handleExportCSV = () => {
    if (sessions.length === 0) return;
    const headers = ['ID', 'Date', 'Scenario', 'Trainee', 'Seed', 'Score_%', 'IFF_Accuracy_%', 'ROE_%', 'Latency_s', 'Grade'];
    const rows = sessions.map((s) => [
      s.id,
      new Date(s.timestamp).toISOString().split('T')[0],
      `"${(s.scenarioName || '').replace(/"/g, '""')}"`,
      `"${(s.traineeName || 'Officer').replace(/"/g, '""')}"`,
      s.seed || '',
      s.overallScore ?? '',
      s.classificationAccuracy ?? '',
      s.roeAdherence ?? '',
      s.avgDetectionLatency ?? '',
      s.grade || '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skyshield-aar-telemetry-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    {
      label: 'Overall Score',
      val: `${selectedSession?.overallScore ?? 0}%`,
      sub: selectedSession?.grade || 'Qualified',
      icon: Award,
      color: 'text-[#C6F135]',
      pct: selectedSession?.overallScore ?? 0,
      bar: 'bg-[#C6F135]',
    },
    {
      label: 'IFF Accuracy',
      val: `${selectedSession?.classificationAccuracy ?? 94}%`,
      sub: 'Mode-5 discrimination',
      icon: Target,
      color: 'text-[#2ED47A]',
      pct: selectedSession?.classificationAccuracy ?? 94,
      bar: 'bg-[#2ED47A]',
    },
    {
      label: 'ROE Adherence',
      val: `${selectedSession?.roeAdherence ?? 92}%`,
      sub: 'Graduated escalation',
      icon: ShieldCheck,
      color: 'text-[#F5A623]',
      pct: selectedSession?.roeAdherence ?? 92,
      bar: 'bg-[#F5A623]',
    },
    {
      label: 'Detection Latency',
      val: `${selectedSession?.avgDetectionLatency ?? 3.4}s`,
      sub: 'Target < 4.0s',
      icon: Clock,
      color: 'text-[#56B4E9]',
      pct: Math.max(15, Math.min(100, Math.round((1 - (selectedSession?.avgDetectionLatency ?? 3.4) / 10) * 100))),
      bar: 'bg-[#56B4E9]',
    },
  ];

  const showReplay = viewMode === 'all' || viewMode === 'replay';
  const showCharts = viewMode === 'all' || viewMode === 'charts';
  const showCompare = viewMode === 'all' || viewMode === 'compare';
  const showDiagnostics = viewMode === 'all' || viewMode === 'diagnostics';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {/* HEADER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-heading font-semibold text-white tracking-tight">
            AAR Analytics &amp; Replay
          </h1>
          <p className="text-xs text-[#8C919B] mt-0.5">
            3D replay, sortie comparison, competency radar, AI debrief notes, and exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-full ops-glass gap-0.5 overflow-x-auto">
            {[
              { id: 'all', label: 'Overview' },
              { id: 'replay', label: 'Replay' },
              { id: 'charts', label: 'Trends' },
              { id: 'compare', label: 'Compare' },
              { id: 'diagnostics', label: 'Diagnostics' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setViewMode(t.id)}
                className={`h-8 px-3 rounded-full text-xs font-medium cursor-pointer transition-all whitespace-nowrap ${
                  viewMode === t.id
                    ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                    : 'text-[#9BA1AC] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="h-9 px-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-[#D8DCE3] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2ED47A]" />
            <span>CSV</span>
          </button>

          {selectedSession && (
            <button
              onClick={() => exportSessionReportPDF(selectedSession, activeTrainee)}
              className="h-9 px-4 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-CARD EXECUTIVE KPI STRIP */}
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
                {k.val}
              </div>
              <div className="w-full h-1 rounded-full bg-white/[0.07] overflow-hidden">
                <div className={`h-full rounded-full ${k.bar}`} style={{ width: `${k.pct}%` }} />
              </div>
              <div className="text-[10px] font-mono text-[#6D727D]">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* ASYMMETRIC 3D REPLAY + ARCHIVED SORTIES */}
      {showReplay && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 ops-card rounded-[22px] p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Activity className="w-4 h-4 text-[#C6F135] shrink-0" />
                  <h2 className="font-heading text-sm font-semibold text-white truncate">
                    {selectedSession?.scenarioName || '3D Mission Trajectory Replay'}
                  </h2>
                  {selectedSession?.seed && (
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-[10px] font-mono text-[#C6F135]">
                      {selectedSession.seed}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono text-[#6D727D]">
                  Drag to orbit · Scroll to zoom
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0B0C0E] flex-1 min-h-[340px]">
                <ReplayViewerCanvas
                  flightData={selectedSession?.replayFlightData || []}
                  currentTime={currentTime}
                  terrain="urban"
                  lowGraphics={lowGraphics}
                />
              </div>

              <TimelineScrubber
                currentTime={currentTime}
                maxDuration={selectedSession?.duration || 60}
                isPlaying={isPlaying}
                playbackSpeed={playbackSpeed}
                onSpeedChange={setPlaybackSpeed}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onSeek={(t) => setCurrentTime(t)}
                events={replayEvents}
              />
            </div>

            <div className="lg:col-span-4 ops-card rounded-[22px] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-white">
                    Archived Sorties
                  </h3>
                  <p className="text-[10px] text-[#8C919B]">Select to load 3D replay</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] font-mono text-[#C6F135] tabular-nums">
                  {sessions.length}
                </span>
              </div>

              <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
                {sessions.map((s) => {
                  const isSelected = selectedSession?.id === s.id;
                  const scoreColor =
                    s.overallScore >= 85
                      ? 'text-[#C6F135] bg-[#C6F135]/12 border-[#C6F135]/35'
                      : s.overallScore >= 65
                      ? 'text-[#F5B841] bg-[#F5A623]/12 border-[#F5A623]/35'
                      : 'text-[#FF6B70] bg-[#E5484D]/12 border-[#E5484D]/35';

                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedSession(s);
                        setCurrentTime(0);
                        setIsPlaying(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer group ${
                        isSelected
                          ? 'bg-[#191B20] border-[#C6F135]/70 shadow-lime-glow-sm'
                          : 'bg-white/[0.025] border-white/[0.07] hover:border-white/[0.16]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-heading text-xs font-semibold text-white leading-snug">
                          {s.scenarioName || 'Tactical Drill'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-semibold shrink-0 tabular-nums ${scoreColor}`}>
                          {s.overallScore}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#8C919B] mt-2 font-mono">
                        <span>{new Date(s.timestamp).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1 truncate max-w-[140px]">
                          {s.traineeName || 'Officer'}
                          <ChevronRight className={`w-3 h-3 ${isSelected ? 'text-[#C6F135]' : 'text-[#5D626D]'}`} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Click-to-Seek Event Log + Auto Tactical Debrief & Instructor Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <EventTimelineLog
              events={replayEvents}
              currentTime={currentTime}
              onSeek={(t) => {
                setIsPlaying(false);
                setCurrentTime(t);
              }}
            />
            <AIDebriefCard session={selectedSession} />
          </div>
        </div>
      )}

      {/* SORTIE COMPARATOR + 5-AXIS COMPETENCY RADAR */}
      {showCompare && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <SortieComparator sessions={sessions} />
          </div>
          <div className="lg:col-span-5">
            <SkillRadarChart session={selectedSession} />
          </div>
        </div>
      )}

      {/* CHARTS ROW */}
      {showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <TraineeTrendsChart sessions={sessions} />
          <UnitComparisonChart trainees={trainees} />
        </div>
      )}

      {/* DIAGNOSTICS */}
      {showDiagnostics && (
        <MistakeAnalysisList
          commonMistakes={unitAnalytics?.commonMistakes}
          onPracticeMistake={onLaunchRemediationDrill}
        />
      )}
    </div>
  );
}
