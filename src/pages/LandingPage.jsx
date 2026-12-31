/**
 * SkyShield Ops - Operations Dashboard (Landing / Home)
 * Haulix-inspired full-bleed dark tactical map, floating glass telemetry card,
 * dual radial gauges, brushed-bezel compass dial, and real drone video/photo feeds.
 */

import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  Crosshair,
  Radio,
  BookOpen,
  BarChart3,
  ExternalLink,
  Calendar,
  Play,
  Flame,
  Eye,
  Volume2,
  VolumeX,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { DRONE_CATALOG } from '../data/droneCatalog';
import { DRONE_MEDIA } from '../data/droneMedia';
import { TacticalMapBackground } from '../components/ops/TacticalMapBackground';
import { SpeedGauge, EnduranceGauge, CompassDial } from '../components/ops/TelemetryGauges';

export function LandingPage({
  onStartTraining,
  onViewDashboard,
  onExploreDrones,
  onLaunchSimulator,
}) {
  const [filter, setFilter] = useState('all');
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAlerts, setShowAlerts] = useState(true);
  const [selectedId, setSelectedId] = useState('shahed_delta');
  const [feedMode, setFeedMode] = useState('video'); // 'video' | 'photo'
  const [thermal, setThermal] = useState(false);
  const [muted, setMuted] = useState(true);

  const units = useMemo(
    () =>
      DRONE_CATALOG.map((d) => ({
        ...d,
        ...(DRONE_MEDIA[d.id] || DRONE_MEDIA.shahed_delta),
      })),
    []
  );

  const counts = useMemo(
    () => ({
      all: units.length,
      active: units.filter((u) => u.status === 'active').length,
      idle: units.filter((u) => u.status === 'idle').length,
      maintenance: units.filter((u) => u.status === 'maintenance').length,
      offline: units.filter((u) => u.status === 'offline').length,
    }),
    [units]
  );

  const filteredUnits = useMemo(() => {
    if (filter === 'all') return units;
    return units.filter((u) => u.status === filter);
  }, [units, filter]);

  const activeUnit =
    units.find((u) => u.id === selectedId) || filteredUnits[0] || units[0];

  const statusColor = (status) => {
    if (status === 'active') return 'bg-[#2ED47A]';
    if (status === 'maintenance') return 'bg-[#F5A623]';
    if (status === 'offline') return 'bg-[#E5484D]';
    return 'bg-[#56B4E9]';
  };

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col">
      {/* FULL-BLEED OPERATIONS MAP DASHBOARD HERO */}
      <section className="relative w-full min-h-[calc(100vh-56px)] flex flex-col justify-between overflow-hidden">
        {/* Live Dark Vector Map Canvas */}
        <TacticalMapBackground
          units={filteredUnits}
          selectedId={activeUnit.id}
          onSelectUnit={setSelectedId}
          showRoutes={showRoutes}
          showAlerts={showAlerts}
        />

        {/* Top Controls Overlay */}
        <div className="relative z-20 px-4 sm:px-7 pt-5 pb-3 flex flex-col gap-3.5 pointer-events-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="pointer-events-auto">
              <h1 className="text-2xl sm:text-[28px] font-heading font-semibold tracking-tight text-[#F4F5F7] leading-tight">
                Operations Dashboard
              </h1>
              <p className="text-xs text-[#8C919B] mt-0.5">
                {todayStr} · Live airspace &amp; counter-UAS telemetry
              </p>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={onStartTraining}
                className="hidden sm:flex items-center gap-1.5 h-8 px-3 rounded-full ops-glass text-[11px] font-medium text-[#D8DCE3] hover:text-white transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#8C919B]" />
                <span>Last 7 days</span>
              </button>
              <button
                onClick={() => (onLaunchSimulator ? onLaunchSimulator() : onStartTraining?.())}
                className="h-8 px-3.5 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Launch Simulator</span>
              </button>
            </div>
          </div>

          {/* Filter Pills + Toggle Switches Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'All', count: counts.all, dot: null },
                { id: 'active', label: 'Active', count: counts.active, dot: 'bg-[#2ED47A]' },
                { id: 'idle', label: 'Authorized', count: counts.idle, dot: 'bg-[#56B4E9]' },
                { id: 'maintenance', label: 'Maintenance', count: counts.maintenance, dot: 'bg-[#F5A623]' },
                { id: 'offline', label: 'Alert', count: counts.offline, dot: 'bg-[#E5484D]' },
              ].map((pill) => {
                const isOn = filter === pill.id;
                return (
                  <button
                    key={pill.id}
                    onClick={() => setFilter(pill.id)}
                    className={`h-8 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                      isOn
                        ? 'bg-[#F4F5F7] text-[#0B0C0E] border-[#F4F5F7] font-semibold shadow-md'
                        : 'ops-glass text-[#B6BCC6] hover:text-white border-white/[0.08]'
                    }`}
                  >
                    {pill.dot && <span className={`w-1.5 h-1.5 rounded-full ${pill.dot}`} />}
                    <span>{pill.label}</span>
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        isOn ? 'text-[#0B0C0E]/70' : 'text-[#6D727D]'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4 px-3.5 py-1.5 rounded-full ops-glass text-[11px] text-[#B6BCC6]">
              <button
                onClick={() => setShowRoutes((v) => !v)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span>Show routes</span>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                    showRoutes ? 'bg-[#C6F135] justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-[#0B0C0E]" />
                </span>
              </button>
              <span className="w-px h-3.5 bg-white/10" />
              <button
                onClick={() => setShowAlerts((v) => !v)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span>Show alerts</span>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                    showAlerts ? 'bg-[#C6F135] justify-end' : 'bg-white/15 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-[#0B0C0E]" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Floating Cards Row: Telemetry Glass Card + Compass Dial */}
        <div className="relative z-20 flex-1 px-4 sm:px-7 py-2 flex flex-col lg:flex-row items-start justify-between gap-6 pointer-events-none">
          {/* FLOATING GLASS TELEMETRY CARD (Haulix TX-4821-HX Equivalent) */}
          <div className="pointer-events-auto w-full max-w-[392px] rounded-[22px] ops-glass-strong p-4 space-y-3.5">
            {/* Header Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#C6F135] shrink-0">
                  <Plane className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-semibold text-sm text-white tracking-tight truncate">
                      {activeUnit.callsign}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-[10px] font-medium text-[#D8DCE3]">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusColor(activeUnit.status)}`} />
                      {activeUnit.statusLabel}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#8C919B] truncate">{activeUnit.shortName} · {activeUnit.class}</div>
                </div>
              </div>

              <button
                onClick={() => onExploreDrones?.(activeUnit.id)}
                title="Open full airframe inspection"
                className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-[#C6F135] text-[#D8DCE3] hover:text-[#0B0C0E] border border-white/[0.08] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Real Drone Video / Photo Feed Window */}
            <div className="relative rounded-2xl overflow-hidden bg-[#0B0C0E] border border-white/[0.08] aspect-[16/9] group">
              {feedMode === 'video' ? (
                <video
                  key={activeUnit.video}
                  src={activeUnit.video}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  poster={activeUnit.image}
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    thermal ? 'grayscale contrast-150 brightness-110 sepia hue-rotate-[-30deg] saturate-[3.5]' : ''
                  }`}
                />
              ) : (
                <img
                  src={activeUnit.image}
                  onError={(e) => {
                    e.currentTarget.src = activeUnit.fallbackImage;
                  }}
                  alt={activeUnit.name}
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    thermal ? 'grayscale contrast-150 brightness-110 sepia hue-rotate-[-30deg] saturate-[3.5]' : ''
                  }`}
                />
              )}

              {/* Subtle gradient scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/80 via-transparent to-[#0B0C0E]/30 pointer-events-none" />

              {/* Top Overlay Chips */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#0B0C0E]/75 backdrop-blur-md border border-white/10 text-[9px] font-mono text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E5484D] animate-pulse" />
                  {feedMode === 'video' ? 'LIVE EO FEED' : 'STILL OPTICS'}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setFeedMode((m) => (m === 'video' ? 'photo' : 'video'))}
                    className="h-6 px-2 rounded-full bg-[#0B0C0E]/75 backdrop-blur-md border border-white/10 text-[9px] font-medium text-[#D8DCE3] hover:text-[#C6F135] flex items-center gap-1 cursor-pointer"
                  >
                    {feedMode === 'video' ? <Eye className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                    <span>{feedMode === 'video' ? 'Photo' : 'Video'}</span>
                  </button>
                  <button
                    onClick={() => setThermal((t) => !t)}
                    title="Toggle LWIR thermal filter"
                    className={`w-6 h-6 rounded-full backdrop-blur-md border flex items-center justify-center cursor-pointer transition-colors ${
                      thermal
                        ? 'bg-[#F5A623] text-[#0B0C0E] border-[#F5A623]'
                        : 'bg-[#0B0C0E]/75 text-[#D8DCE3] border-white/10 hover:text-white'
                    }`}
                  >
                    <Flame className="w-3 h-3" />
                  </button>
                  {feedMode === 'video' && (
                    <button
                      onClick={() => setMuted((m) => !m)}
                      title={muted ? 'Unmute' : 'Mute'}
                      className="w-6 h-6 rounded-full bg-[#0B0C0E]/75 backdrop-blur-md border border-white/10 text-[#D8DCE3] hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom Optical Readout */}
              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[9px] font-mono text-white/80 pointer-events-none">
                <span>{activeUnit.altitude}</span>
                <span className="text-[#C6F135]">{activeUnit.specifications.rcs.split(' ')[0]} m² RCS</span>
              </div>
            </div>

            {/* Route Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#F4F5F7]">
                  {activeUnit.routeFrom} <span className="text-[#6D727D] mx-1">→</span> {activeUnit.routeTo}
                </span>
                <span className="text-[11px] font-mono text-[#8C919B] tabular-nums">
                  ETA {activeUnit.eta} · <strong className="text-[#C6F135]">{activeUnit.progress}%</strong>
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8CB819] to-[#C6F135] transition-all duration-500"
                  style={{ width: `${activeUnit.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#6D727D] tabular-nums pt-0.5">
                <span>{activeUnit.trackCode}</span>
                <span>{activeUnit.remainingKm.toFixed(1)} km remaining</span>
              </div>
            </div>

            {/* Dual Radial Gauges */}
            <div className="grid grid-cols-2 gap-2.5">
              <SpeedGauge
                value={activeUnit.speed}
                max={Math.max(activeUnit.maxSpeed || 185, 60)}
                unit="km/h"
                label="Speed"
              />
              <EnduranceGauge
                value={activeUnit.enduranceHrs}
                max={activeUnit.maxEnduranceHrs}
                unit="hrs"
                label={activeUnit.batteryLabel}
              />
            </div>

            {/* Amber Alert Callout Strip */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F5A623]/[0.09] border border-[#F5A623]/25 text-[11px] text-[#F5C669]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
              <span className="truncate">{activeUnit.alertNote}</span>
            </div>

            {/* Primary Card Actions */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                onClick={() => onExploreDrones?.(activeUnit.id)}
                className="h-9 rounded-xl ops-lime-btn text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Inspect Airframe</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onViewDashboard?.()}
                className="h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] text-xs font-medium text-[#F4F5F7] transition-colors cursor-pointer"
              >
                Officer Summary
              </button>
            </div>
          </div>

          {/* RIGHT: Brushed-Bezel Compass Dial */}
          <div className="pointer-events-auto hidden lg:flex flex-col items-end gap-3 pt-1">
            <CompassDial heading={activeUnit.heading} cardinal={activeUnit.headingCard} size={146} />
          </div>
        </div>

        {/* Bottom Fleet Selector Strip + Status Legend */}
        <div className="relative z-20 px-4 sm:px-7 pb-4 pt-2 flex flex-col gap-2.5">
          {/* Quick Real-Photo Unit Dock */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {filteredUnits.map((u) => {
              const isSelected = u.id === activeUnit.id;
              return (
                <button
                  key={u.id}
                  onClick={() => setSelectedId(u.id)}
                  className={`flex items-center gap-2.5 p-1.5 pr-3.5 rounded-2xl shrink-0 transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#17191E]/95 border-[#C6F135]/60 shadow-lime-glow-sm'
                      : 'ops-glass border-white/[0.07] hover:border-white/20 opacity-85 hover:opacity-100'
                  }`}
                >
                  <img
                    src={u.image}
                    onError={(e) => {
                      e.currentTarget.src = u.fallbackImage;
                    }}
                    alt={u.shortName}
                    className="w-11 h-8 rounded-xl object-cover bg-[#0B0C0E] shrink-0"
                  />
                  <div className="text-left">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusColor(u.status)}`} />
                      <span className={`text-[11px] font-heading font-semibold ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                        {u.callsign}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#8C919B] tabular-nums">
                      {u.shortName} · {u.speed} km/h
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom hint strip matching video */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#6D727D] px-1">
            <span>Select a drone to inspect · Click map markers to switch track</span>
            <span>Map telemetry refreshes every 2 seconds</span>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD: REAL AERIAL DRONE VIDEO FEEDS & MODULE PORTALS */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-7 py-14 space-y-12">
        {/* Dual Real Drone Video Feeds */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono text-[#C6F135] uppercase tracking-wider">
                Live Reconnaissance Streams
              </span>
              <h2 className="text-2xl font-heading font-semibold text-white tracking-tight mt-1">
                Real Aerial &amp; Multi-Rotor Drone Footage
              </h2>
            </div>
            <button
              onClick={() => onExploreDrones?.(activeUnit.id)}
              className="text-xs font-medium text-[#C6F135] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Open Full Drone Fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Video 1: Real U.S. DoD MQ-9 Reaper Aerial Video */}
            <div className="rounded-2xl ops-card overflow-hidden group">
              <div className="relative aspect-video bg-[#08090B]">
                <video
                  src="./media/mq9-aerial.webm"
                  poster="./media/mq9-reaper.jpg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C6F135] animate-pulse" />
                    1080P · MQ-9 REAPER
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-sm font-heading font-semibold text-white">
                      Fixed-Wing ISR Overflight — Desert Corridor
                    </div>
                    <div className="text-xs text-[#A3A8B3] mt-0.5">
                      Real aerial tracking footage · 4,620m AGL · Public domain DoD feed
                    </div>
                  </div>
                  <button
                    onClick={() => onExploreDrones?.('fixed_wing_recon')}
                    className="h-8 px-3 rounded-full ops-lime-btn text-[11px] shrink-0 cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>

            {/* Video 2: Real Quadcopter Flight Footage */}
            <div className="rounded-2xl ops-card overflow-hidden group">
              <div className="relative aspect-video bg-[#08090B]">
                <video
                  src="./media/quadcopter-flight.webm"
                  poster="./media/matrice-quad.jpg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2ED47A] animate-pulse" />
                    1080P · QUADCOPTER HOVER
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-sm font-heading font-semibold text-white">
                      Multi-Rotor Hover &amp; Gimbal Stabilization
                    </div>
                    <div className="text-xs text-[#A3A8B3] mt-0.5">
                      Real outdoor quadcopter flight capture · 2.4 / 5.8 GHz ISM band
                    </div>
                  </div>
                  <button
                    onClick={() => onExploreDrones?.('matrice_quad')}
                    className="h-8 px-3 rounded-full bg-white/[0.1] hover:bg-[#C6F135] text-white hover:text-[#0B0C0E] border border-white/15 text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-Column Module Launchers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: '3D Tactical Simulator',
              desc: 'Real-time radar acquisition, EW jamming, and graduated ROE engagement sandbox.',
              icon: Crosshair,
              accent: 'text-[#C6F135]',
              action: () => (onLaunchSimulator ? onLaunchSimulator() : onStartTraining?.()),
            },
            {
              title: 'Scenario Builder',
              desc: 'Configure multi-axis drone swarms, weather optics, and deterministic mission seeds.',
              icon: Radio,
              accent: 'text-[#56B4E9]',
              action: () => onStartTraining?.(),
            },
            {
              title: 'Threat Intelligence',
              desc: 'Browse real airframe specs, RF spectrum bands, acoustic signatures, and IFF drills.',
              icon: BookOpen,
              accent: 'text-[#F5A623]',
              action: () => onExploreDrones?.(activeUnit.id),
            },
            {
              title: '3D AAR & Analytics',
              desc: 'Replay sortie flight paths, analyze decision latency, and export PDF dossiers.',
              icon: BarChart3,
              accent: 'text-[#2ED47A]',
              action: () => onViewDashboard?.(),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                onClick={card.action}
                className="text-left p-5 rounded-2xl ops-card hover:border-[#C6F135]/40 transition-all group cursor-pointer flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className={`w-10 h-10 rounded-xl bg-white/[0.045] border border-white/[0.08] flex items-center justify-center ${card.accent}`}>
                    <Icon className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-white group-hover:text-[#C6F135] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#8C919B] mt-1.5 leading-relaxed">{card.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#D8DCE3] group-hover:text-[#C6F135]">
                  <span>Open module</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#6D727D]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C6F135]" />
            <span>SkyShield Ops · AI-Enabled Counter-UAS Training Platform (MoD DSSC)</span>
          </div>
          <span className="font-mono">Public-domain imagery &amp; real aerial feeds bundled locally</span>
        </footer>
      </section>
    </div>
  );
}
