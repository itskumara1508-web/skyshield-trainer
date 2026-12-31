import React from 'react';
import {
  Sun,
  Moon,
  Flame,
  Pause,
  Play,
  CheckCircle2,
  ShieldAlert,
  Glasses,
  Camera,
  Eye,
  Navigation,
  Map as MapIcon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';

export function TacticalHUD({
  onFinishMission,
  opticsMode,
  setOpticsMode,
  cameraMode,
  setCameraMode,
  vrMode,
  onToggleVR,
  showLeftPanel,
  onToggleLeftPanel,
  showRightPanel,
  onToggleRightPanel,
}) {
  const { scenario, missionState, simTime, pauseMission, contacts } = useSimulator();

  const totalThreats = scenario?.threats?.length || contacts.length || 0;
  const neutralizedCount = contacts.filter((c) => c.neutralized).length;
  const duration = scenario?.duration || 60;
  const progressPct = Math.min(100, Math.round((simTime / duration) * 100));

  return (
    <div className="w-full px-3 sm:px-4 pt-3 pb-1.5 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-2.5">
      {/* LEFT: Panel Toggle + Scenario & Timer */}
      <div className="pointer-events-auto ops-glass-strong rounded-2xl px-3 py-2 flex items-center gap-3">
        <button
          onClick={onToggleLeftPanel}
          title={showLeftPanel ? 'Hide Tracks' : 'Show Tracks'}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] items-center justify-center text-[#D8DCE3] cursor-pointer"
        >
          {showLeftPanel ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#C6F135]/15 border border-[#C6F135]/35 flex items-center justify-center text-[#C6F135] shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-heading font-semibold text-white truncate max-w-[165px]">
              {scenario?.name || 'Real-World Air Defense'}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-[#8C919B] tabular-nums">
              <span className="text-[#C6F135]">T+{simTime.toFixed(0)}s</span>
              <span>/ {duration}s</span>
              <span className="text-[#2ED47A]">{neutralizedCount}/{totalThreats} Clear</span>
            </div>
          </div>
        </div>

        <div className="hidden xl:block w-16 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8CB819] to-[#C6F135] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* CENTER: Easy Camera View Switcher */}
      <div className="pointer-events-auto ops-glass-strong rounded-2xl p-1 hidden md:flex items-center gap-1">
        {[
          { id: 'orbit', label: 'Command', icon: Camera },
          { id: 'sentry', label: 'Sentry Eye', icon: Eye },
          { id: 'chase', label: 'Follow', icon: Navigation },
          { id: 'topdown', label: 'Map', icon: MapIcon },
        ].map((cam) => {
          const Icon = cam.icon;
          const active = cameraMode === cam.id;
          return (
            <button
              key={cam.id}
              onClick={() => setCameraMode(cam.id)}
              title={`Switch to ${cam.label} camera [C]`}
              className={`h-7 px-2.5 rounded-xl text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold shadow-sm'
                  : 'text-[#9BA1AC] hover:text-white'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{cam.label}</span>
            </button>
          );
        })}
      </div>

      {/* RIGHT: Optics + VR Glass + Pause + Complete */}
      <div className="pointer-events-auto ops-glass-strong rounded-2xl px-2.5 py-1.5 flex items-center gap-2">
        {/* Optics Mode (Day / NVG / Thermal) */}
        <div className="flex items-center gap-0.5 bg-white/[0.04] p-0.5 rounded-xl border border-white/[0.07]">
          {[
            { id: 'day', label: 'Day', icon: Sun },
            { id: 'night', label: 'NVG', icon: Moon },
            { id: 'thermal', label: 'FLIR', icon: Flame },
          ].map((o) => {
            const Icon = o.icon;
            const active = opticsMode === o.id;
            return (
              <button
                key={o.id}
                onClick={() => setOpticsMode(o.id)}
                title={`${o.label} Optics [T]`}
                className={`h-7 px-2 rounded-lg text-[10px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C6F135] text-[#0B0C0E] font-semibold'
                    : 'text-[#9BA1AC] hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden sm:inline">{o.label}</span>
              </button>
            );
          })}
        </div>

        {/* PROMINENT VR GLASS MODE BUTTON */}
        <button
          onClick={onToggleVR}
          title="Open Stereoscopic VR Glass View [V]"
          className={`h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
            vrMode
              ? 'bg-[#C6F135] text-[#0B0C0E] border-[#C6F135] shadow-lime-glow-sm'
              : 'bg-white/[0.06] hover:bg-[#C6F135]/20 text-[#C6F135] border-[#C6F135]/40'
          }`}
        >
          <Glasses className="w-3.5 h-3.5" />
          <span>VR Glass</span>
        </button>

        {/* Pause / Resume */}
        <button
          onClick={pauseMission}
          title={missionState === 'PAUSED' ? 'Resume [P]' : 'Pause [P]'}
          className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-[#D8DCE3] cursor-pointer"
        >
          {missionState === 'PAUSED' ? (
            <Play className="w-3.5 h-3.5 text-[#2ED47A]" />
          ) : (
            <Pause className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Finish Drill */}
        <button
          onClick={onFinishMission}
          className="h-8 px-3 rounded-xl ops-lime-btn text-[11px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Finish</span>
        </button>

        <button
          onClick={onToggleRightPanel}
          title={showRightPanel ? 'Hide Radar & Log' : 'Show Radar & Log'}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] items-center justify-center text-[#D8DCE3] cursor-pointer"
        >
          {showRightPanel ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
