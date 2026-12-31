/**
 * SkyShield Ops - Airframe & Payload Cutaway Inspection View
 * Matches the Haulix TX-9913-HX Cargo Layout + Packages detail screen:
 *   - Breadcrumb + Status Header + Lime Primary Action CTA
 *   - Tabs: Overview | Payload & Modules | Sorties | Maintenance | Alerts
 *   - Left Stage (65%): Real Drone Video / Real Photo Cutaway with clickable module slots / 3D Model
 *   - Right Drawer (35%): Stacked expandable Payload & Subsystem Cards with Risk Score bar
 */

import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Center } from '@react-three/drei';
import {
  ArrowLeft,
  Wrench,
  Power,
  Zap,
  Volume2,
  Flame,
  Play,
  Image as ImageIcon,
  Box,
  GitCompare,
  AlertTriangle,
  Radio,
  Crosshair,
  ShieldCheck,
  X,
  CheckCircle2,
  Activity,
  ChevronRight,
} from 'lucide-react';
import { DroneModel } from '../components/3d/DroneModel';
import { DRONE_CATALOG } from '../data/droneCatalog';
import { DRONE_MEDIA } from '../data/droneMedia';
import { playSound, playDroneAcousticPitch } from '../components/common/SoundEffects';
import { speakTacticalAlert } from '../components/common/RadioComms';

export function DronePage({ initialDroneId, onLaunchSimulation, onBackToDashboard }) {
  const [selectedDroneId, setSelectedDroneId] = useState(
    initialDroneId || DRONE_CATALOG[0].id
  );
  const [activeTab, setActiveTab] = useState('payload'); // 'overview' | 'payload' | 'sorties' | 'maintenance' | 'alerts'
  const [stageMode, setStageMode] = useState('cutaway'); // 'cutaway' | 'video' | '3d' | 'thermal'
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [compareDroneId, setCompareDroneId] = useState(DRONE_CATALOG[1].id);
  const [toast, setToast] = useState(null);

  const controlsRef = useRef();

  useEffect(() => {
    if (initialDroneId) setSelectedDroneId(initialDroneId);
  }, [initialDroneId]);

  const currentDrone =
    DRONE_CATALOG.find((d) => d.id === selectedDroneId) || DRONE_CATALOG[0];
  const currentMedia = DRONE_MEDIA[currentDrone.id] || DRONE_MEDIA.shahed_delta;
  const modules = currentMedia.modules || [];

  const activeModule =
    modules.find((m) => m.id === selectedModuleId) || modules[0] || null;

  useEffect(() => {
    setSelectedModuleId(modules[0]?.id || null);
  }, [selectedDroneId]);

  const compareDrone =
    DRONE_CATALOG.find((d) => d.id === compareDroneId) || DRONE_CATALOG[1];

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handlePlayAcoustic = () => {
    playDroneAcousticPitch(currentDrone.specifications.motorAudioPitch, 2.0);
    speakTacticalAlert(`Acoustic profile: ${currentDrone.specifications.acousticFrequency}`);
    showToast(`Playing ${currentDrone.specifications.acousticFrequency}`);
  };

  const priorityStyle = (p) => {
    if (p === 'critical') {
      return {
        badge: 'bg-[#E5484D]/15 text-[#FF6B70] border-[#E5484D]/35',
        cardBorder: 'border-[#E5484D]/60 bg-[#E5484D]/[0.07]',
        bar: 'bg-[#E5484D]',
        label: 'Critical',
      };
    }
    if (p === 'high') {
      return {
        badge: 'bg-[#F5A623]/15 text-[#F5B841] border-[#F5A623]/35',
        cardBorder: 'border-[#F5A623]/60 bg-[#F5A623]/[0.07]',
        bar: 'bg-[#F5A623]',
        label: 'High',
      };
    }
    return {
      badge: 'bg-white/[0.07] text-[#B6BCC6] border-white/[0.1]',
      cardBorder: 'border-white/25 bg-white/[0.04]',
      bar: 'bg-[#2ED47A]',
      label: 'Normal',
    };
  };

  const capPct = Math.min(
    100,
    Math.round(
      (currentMedia.payloadCapacity.used / currentMedia.payloadCapacity.total) * 100
    )
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl ops-glass-strong border border-[#C6F135]/40 text-xs text-white flex items-center gap-2 shadow-2xl animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#C6F135]" />
          <span>{toast}</span>
        </div>
      )}

      {/* BREADCRUMB */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8C919B]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onBackToDashboard?.()}
            className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-[#D8DCE3] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onBackToDashboard?.()} className="hover:text-white cursor-pointer">
            Dashboard
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#5D626D]" />
          <span>Drone Fleet</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#5D626D]" />
          <span className="text-white font-medium font-mono">{currentMedia.callsign}</span>
        </div>

        <button
          onClick={() => setCompareModalOpen(true)}
          className="h-8 px-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#D8DCE3] flex items-center gap-1.5 cursor-pointer"
        >
          <GitCompare className="w-3.5 h-3.5 text-[#C6F135]" />
          <span>Compare Platforms</span>
        </button>
      </div>

      {/* TITLE & ACTION BAR (Matches TX-9913-HX Header in video) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-heading font-semibold text-white tracking-tight">
              {currentMedia.callsign}
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.09] text-[11px] font-medium text-[#D8DCE3]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  currentMedia.status === 'active'
                    ? 'bg-[#2ED47A]'
                    : currentMedia.status === 'maintenance'
                    ? 'bg-[#F5A623]'
                    : currentMedia.status === 'offline'
                    ? 'bg-[#E5484D]'
                    : 'bg-[#56B4E9]'
                }`}
              />
              {currentMedia.statusLabel}
            </span>
          </div>
          <p className="text-xs text-[#8C919B] mt-1">
            {currentDrone.name} · {modules.length} subsystems · Max {currentDrone.specifications.maxSpeed} · Range {currentDrone.remoteRange.maxOperationalRange}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setActiveTab('maintenance');
              showToast(`${currentMedia.callsign} opened in maintenance checklist`);
            }}
            className="h-9 px-3.5 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.09] text-xs font-medium text-[#D8DCE3] flex items-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Maintenance</span>
          </button>
          <button
            onClick={() => showToast(`${currentMedia.callsign} placed on standby lock`)}
            className="h-9 px-3.5 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.09] text-xs font-medium text-[#D8DCE3] flex items-center gap-1.5 cursor-pointer"
          >
            <Power className="w-3.5 h-3.5" />
            <span>Standby</span>
          </button>
          <button
            onClick={() => onLaunchSimulation?.()}
            className="h-9 px-4 rounded-xl ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Activate Sortie</span>
          </button>
        </div>
      </div>

      {/* CLEAN UNDERLINED TABS */}
      <div className="flex items-center gap-6 border-b border-white/[0.08] overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'payload', label: 'Payload & Modules' },
          { id: 'sorties', label: 'Sorties', count: 3 },
          { id: 'maintenance', label: 'Maintenance', count: 2 },
          { id: 'alerts', label: 'Countermeasures', count: 4 },
        ].map((tab) => {
          const isOn = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                isOn ? 'text-white' : 'text-[#8C919B] hover:text-[#D8DCE3]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.2 rounded-full bg-white/[0.07] text-[10px] font-mono text-[#8C919B]">
                  {tab.count}
                </span>
              )}
              {isOn && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#C6F135]" />
              )}
            </button>
          );
        })}
      </div>

      {/* MAIN 2-COLUMN CUTAWAY LAYOUT (Matches video 00:03-00:10) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT 8 COLS: AIRFRAME & PAYLOAD LAYOUT STAGE */}
        <div className="lg:col-span-8 rounded-[22px] ops-card p-5 space-y-5">
          {/* Card Header + Capacity Bar */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C6F135]" />
                <h2 className="font-heading font-semibold text-base text-white">
                  Airframe &amp; Payload Layout
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C6F135]/12 border border-[#C6F135]/30 text-[10px] font-medium text-[#C6F135]">
                  <ShieldCheck className="w-3 h-3" />
                  Fully Mapped
                </span>
              </div>

              {/* View Mode Switcher */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.07] text-[11px]">
                {[
                  { id: 'cutaway', label: 'Cutaway', icon: ImageIcon },
                  { id: 'video', label: 'Real Video', icon: Play },
                  { id: '3d', label: '3D Model', icon: Box },
                  { id: 'thermal', label: 'Thermal', icon: Flame },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setStageMode(m.id)}
                      className={`h-7 px-2.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                        stageMode === m.id
                          ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                          : 'text-[#8C919B] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span className="hidden sm:inline">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dual Capacity Progress Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-white font-semibold">
                    {currentMedia.payloadCapacity.used}{' '}
                    <span className="text-[#6D727D] font-normal">
                      / {currentMedia.payloadCapacity.total} {currentMedia.payloadCapacity.unit}
                    </span>
                  </span>
                  <span className="text-[#C6F135] font-mono text-[11px]">{capPct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8CB819] to-[#C6F135]"
                    style={{ width: `${capPct}%` }}
                  />
                </div>
                <div className="text-[10px] text-[#6D727D]">{currentMedia.payloadCapacity.label}</div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-white font-semibold">
                    {currentDrone.specifications.endurance}
                  </span>
                  <span className="text-[#F5A623] font-mono text-[11px]">
                    {currentDrone.specifications.serviceCeiling.split(' ')[0]} m
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#B86E10] to-[#F5A623] w-[82%]" />
                </div>
                <div className="text-[10px] text-[#6D727D]">
                  Endurance · Service ceiling ({currentDrone.specifications.rcs.split(' ')[0]} m² RCS)
                </div>
              </div>
            </div>
          </div>

          {/* INTERACTIVE DRONE VISUAL STAGE */}
          <div className="relative rounded-2xl overflow-hidden bg-[#0B0C0E] border border-white/[0.08] h-[390px] sm:h-[440px]">
            {(stageMode === 'cutaway' || stageMode === 'thermal') && (
              <>
                <img
                  src={currentMedia.image}
                  onError={(e) => {
                    e.currentTarget.src = currentMedia.fallbackImage;
                  }}
                  alt={currentDrone.name}
                  className={`w-full h-full object-cover transition-all duration-500 ${
                    stageMode === 'thermal'
                      ? 'grayscale contrast-150 brightness-110 sepia hue-rotate-[-30deg] saturate-[3.5]'
                      : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/92 via-[#0B0C0E]/20 to-[#0B0C0E]/35" />

                {/* Interactive Floating Module Slots Overlay (Haulix Cargo Blocks!) */}
                <div className="absolute inset-x-4 bottom-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {modules.slice(0, 6).map((mod) => {
                    const isSelected = activeModule?.id === mod.id;
                    const st = priorityStyle(mod.priority);
                    return (
                      <button
                        key={mod.id}
                        onClick={() => {
                          setSelectedModuleId(mod.id);
                          playSound('radar_ping');
                        }}
                        className={`text-left p-2.5 rounded-xl backdrop-blur-md border transition-all cursor-pointer ${
                          isSelected
                            ? `${st.cardBorder} ring-1 ring-white/25 scale-[1.02]`
                            : 'bg-[#0E1014]/75 border-white/[0.1] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-white">
                            {mod.id}
                          </span>
                          <span className="text-[9px] font-mono text-[#6D727D]">
                            BAY {mod.bay}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#A3A8B3] truncate mt-0.5">
                          {mod.name}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className={`px-1.5 py-0.5 rounded border text-[9px] font-medium ${st.badge}`}>
                            {st.label}
                          </span>
                          <span className="text-[9px] font-mono text-[#8C919B]">
                            {mod.weight}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {stageMode === 'video' && (
              <>
                <video
                  key={currentMedia.video}
                  src={currentMedia.video}
                  poster={currentMedia.image}
                  autoPlay
                  loop
                  muted
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              </>
            )}

            {stageMode === '3d' && (
              <Canvas>
                <PerspectiveCamera makeDefault position={[10, 7, 11]} fov={40} />
                <ambientLight intensity={0.65} />
                <directionalLight position={[15, 25, 15]} intensity={1.3} />
                <pointLight position={[-10, 5, -10]} intensity={0.6} color="#C6F135" />
                <Center>
                  <DroneModel
                    modelType={currentDrone.modelType}
                    threatCategory={currentDrone.threatCategory}
                    scale={1.35}
                  />
                </Center>
                <gridHelper args={[26, 14, '#C6F135', '#1C1F26']} position={[0, -2.1, 0]} />
                <OrbitControls
                  ref={controlsRef}
                  autoRotate
                  autoRotateSpeed={1.1}
                  enableZoom
                  maxPolarAngle={Math.PI / 2.05}
                />
              </Canvas>
            )}

            {/* Top Left Label Badge inside Stage */}
            <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
              <span className="px-2.5 py-1 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white">
                {stageMode === 'video'
                  ? 'HD AERIAL CAPTURE'
                  : stageMode === 'thermal'
                  ? 'LWIR THERMAL SIGNATURE'
                  : stageMode === '3d'
                  ? 'INTERACTIVE 3D MESH'
                  : 'REAL AIRFRAME PHOTO'}
              </span>
            </div>

            {/* Audio Button inside Stage */}
            <button
              onClick={handlePlayAcoustic}
              className="absolute top-3 right-3 h-7 px-2.5 rounded-full bg-[#0B0C0E]/80 hover:bg-[#C6F135] hover:text-[#0B0C0E] backdrop-blur-md border border-white/10 text-[10px] font-medium text-[#F4F5F7] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>Motor Audio ({currentDrone.specifications.motorAudioPitch} Hz)</span>
            </button>
          </div>

          {/* Dynamic Tab Content Underneath Stage */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                { label: 'Aerodynamics', text: currentDrone.workingPrinciple.aerodynamics },
                { label: 'Propulsion', text: currentDrone.workingPrinciple.propulsion },
                { label: 'Guidance & Autonomy', text: currentDrone.workingPrinciple.guidance },
                { label: 'Launch Method', text: currentDrone.workingPrinciple.launchMethod },
              ].map((item) => (
                <div key={item.label} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[11px] font-semibold text-[#C6F135] mb-1">{item.label}</div>
                  <p className="text-xs text-[#B6BCC6] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-[#F5A623]/[0.07] border border-[#F5A623]/25">
                <div className="text-[11px] font-semibold text-[#F5B841] uppercase tracking-wider mb-1">
                  Soft-Kill (Electronic Warfare)
                </div>
                <p className="text-xs text-[#D8DCE3] leading-relaxed">{currentDrone.countermeasures.softKill}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#E5484D]/[0.07] border border-[#E5484D]/25">
                <div className="text-[11px] font-semibold text-[#FF6B70] uppercase tracking-wider mb-1">
                  Hard-Kill (Kinetic / Laser)
                </div>
                <p className="text-xs text-[#D8DCE3] leading-relaxed">{currentDrone.countermeasures.hardKill}</p>
              </div>
              <div className="sm:col-span-2 p-4 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                <div className="text-[11px] font-semibold text-white uppercase tracking-wider mb-1">
                  DSSC Rules of Engagement Doctrine
                </div>
                <p className="text-xs text-[#B6BCC6] leading-relaxed">{currentDrone.countermeasures.doctrineAdvice}</p>
              </div>
            </div>
          )}

          {(activeTab === 'payload' || activeTab === 'sorties' || activeTab === 'maintenance') && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {[
                { label: 'Control Range', val: currentDrone.remoteRange.controlDatalinkRange.split('(')[0].trim() },
                { label: 'RF Bands', val: currentDrone.remoteRange.controlBands.split('|')[0].trim().slice(0, 26) },
                { label: 'Cruise Speed', val: currentDrone.specifications.cruiseSpeed.split(' ')[0] + ' km/h' },
                { label: 'Acoustic Peak', val: `${currentDrone.specifications.motorAudioPitch} Hz` },
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-[10px] text-[#6D727D]">{stat.label}</div>
                  <div className="text-xs font-mono font-semibold text-white mt-1 truncate">{stat.val}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT 4 COLS: STACKED EXPANDABLE PACKAGES / PAYLOADS PANEL */}
        <div className="lg:col-span-4 rounded-[22px] ops-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading font-semibold text-base text-white">
                Payloads &amp; Subsystems
              </h2>
              <p className="text-[11px] text-[#8C919B] mt-0.5 tabular-nums">
                Total: {modules.length}/{modules.length} modules · {currentMedia.payloadCapacity.used} {currentMedia.payloadCapacity.unit}
              </p>
            </div>
            <button
              onClick={() => setStageMode((m) => (m === '3d' ? 'cutaway' : '3d'))}
              className="w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] flex items-center justify-center text-[#8C919B] hover:text-white cursor-pointer"
              title="Toggle 3D / Photo view"
            >
              <Box className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {modules.map((mod) => {
              const isOpen = activeModule?.id === mod.id;
              const st = priorityStyle(mod.priority);
              return (
                <div
                  key={mod.id}
                  onClick={() => {
                    setSelectedModuleId(mod.id);
                    playSound('radar_ping');
                  }}
                  className={`rounded-2xl border p-3.5 transition-all cursor-pointer ${
                    isOpen
                      ? 'bg-[#191B20] border-white/[0.16] shadow-xl'
                      : 'bg-white/[0.025] border-white/[0.07] hover:border-white/[0.14]'
                  }`}
                >
                  {/* Card Top */}
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#0B0C0E] border border-white/[0.08] overflow-hidden shrink-0">
                      <img
                        src={currentMedia.image}
                        onError={(e) => {
                          e.currentTarget.src = currentMedia.fallbackImage;
                        }}
                        alt={mod.name}
                        className="w-full h-full object-cover opacity-85"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-white">
                          {mod.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${st.badge}`}>
                          {st.label}
                        </span>
                      </div>
                      <div className="text-xs text-[#D8DCE3] mt-0.5 truncate">{mod.name}</div>
                      <div className="text-[10px] text-[#6D727D] mt-1 font-mono">
                        {mod.weight} · {mod.power} · Bay {mod.bay}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Section (Matches video 00:06!) */}
                  {isOpen && (
                    <div className="mt-3.5 pt-3.5 border-t border-white/[0.08] space-y-3 animate-fade-in">
                      <div className="grid grid-cols-2 gap-3 text-[11px]">
                        <div>
                          <div className="text-[#6D727D] text-[10px]">Mounting Origin</div>
                          <div className="text-white font-medium mt-0.5">{mod.origin}</div>
                        </div>
                        <div>
                          <div className="text-[#6D727D] text-[10px]">Bay Slot</div>
                          <div className="text-white font-mono font-medium mt-0.5">#{mod.bay}</div>
                        </div>
                        <div>
                          <div className="text-[#6D727D] text-[10px]">Primary Role</div>
                          <div className="text-white font-medium mt-0.5">{mod.role}</div>
                        </div>
                        <div>
                          <div className="text-[#6D727D] text-[10px]">Risk Score</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-white font-mono font-semibold tabular-nums">
                              {mod.riskScore}%
                            </span>
                            <span className="text-[10px] text-[#8C919B]">{mod.riskLabel}</span>
                          </div>
                          <div className="w-full h-1 rounded-full bg-white/10 mt-1 overflow-hidden">
                            <div className={`h-full rounded-full ${st.bar}`} style={{ width: `${mod.riskScore}%` }} />
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-[11px] text-[#B6BCC6] flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#F5A623] shrink-0 mt-0.5" />
                        <span>{mod.note}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setStageMode('video');
                          }}
                          className="h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.09] text-[11px] font-medium text-white flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>View Feed</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onLaunchSimulation?.();
                          }}
                          className="h-8 rounded-xl ops-lime-btn text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Crosshair className="w-3 h-3" />
                          <span>Engage in Sim</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM FLEET SWITCHER CAROUSEL (Real Drone Photos) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-semibold text-sm text-white">
            All Fleet Platforms ({DRONE_CATALOG.length})
          </h3>
          <span className="text-[11px] text-[#6D727D] font-mono">Click any unit to inspect</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {DRONE_CATALOG.map((drone) => {
            const media = DRONE_MEDIA[drone.id] || DRONE_MEDIA.shahed_delta;
            const isSelected = drone.id === selectedDroneId;
            return (
              <button
                key={drone.id}
                onClick={() => {
                  setSelectedDroneId(drone.id);
                  playSound('radar_ping');
                }}
                className={`rounded-2xl overflow-hidden text-left border transition-all cursor-pointer group ${
                  isSelected
                    ? 'border-[#C6F135] bg-[#16191D] shadow-lime-glow-sm'
                    : 'border-white/[0.07] bg-[#14161A] hover:border-white/25'
                }`}
              >
                <div className="aspect-[16/10] bg-[#0B0C0E] overflow-hidden relative">
                  <img
                    src={media.image}
                    onError={(e) => {
                      e.currentTarget.src = media.fallbackImage;
                    }}
                    alt={media.shortName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <div className={`text-[10px] font-mono font-semibold truncate ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                    {media.callsign}
                  </div>
                  <div className="text-[10px] text-[#8C919B] truncate">{media.shortName}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPARE MODAL */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-4xl rounded-[24px] ops-glass-strong overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GitCompare className="w-[18px] h-[18px] text-[#C6F135]" />
                <h3 className="font-heading text-sm font-semibold text-white">
                  Side-by-Side Platform Comparison
                </h3>
              </div>
              <button
                onClick={() => setCompareModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#D8DCE3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={selectedDroneId}
                  onChange={(e) => setSelectedDroneId(e.target.value)}
                  className="p-2.5 rounded-xl bg-[#0E1014] border border-white/[0.1] text-white outline-none"
                >
                  {DRONE_CATALOG.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <select
                  value={compareDroneId}
                  onChange={(e) => setCompareDroneId(e.target.value)}
                  className="p-2.5 rounded-xl bg-[#0E1014] border border-white/[0.1] text-white outline-none"
                >
                  {DRONE_CATALOG.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <img
                  src={(DRONE_MEDIA[currentDrone.id] || DRONE_MEDIA.shahed_delta).image}
                  className="w-full h-40 object-cover rounded-2xl border border-white/[0.08]"
                  alt={currentDrone.name}
                />
                <img
                  src={(DRONE_MEDIA[compareDrone.id] || DRONE_MEDIA.matrice_quad).image}
                  className="w-full h-40 object-cover rounded-2xl border border-white/[0.08]"
                  alt={compareDrone.name}
                />
              </div>

              <div className="rounded-2xl border border-white/[0.08] overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-white/[0.03] text-[11px] text-[#8C919B]">
                    <tr>
                      <th className="p-3 font-medium">Parameter</th>
                      <th className="p-3 font-medium text-[#C6F135]">{currentDrone.name.split('(')[0]}</th>
                      <th className="p-3 font-medium text-white">{compareDrone.name.split('(')[0]}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {[
                      ['Class', currentDrone.class, compareDrone.class],
                      ['Max Range', currentDrone.remoteRange.maxOperationalRange, compareDrone.remoteRange.maxOperationalRange],
                      ['Max Speed', currentDrone.specifications.maxSpeed, compareDrone.specifications.maxSpeed],
                      ['Endurance', currentDrone.specifications.endurance, compareDrone.specifications.endurance],
                      ['Service Ceiling', currentDrone.specifications.serviceCeiling, compareDrone.specifications.serviceCeiling],
                      ['RCS', currentDrone.specifications.rcs, compareDrone.specifications.rcs],
                      ['Payload', currentDrone.specifications.warheadWeight, compareDrone.specifications.warheadWeight],
                    ].map(([k, v1, v2]) => (
                      <tr key={k}>
                        <td className="p-3 text-[#8C919B]">{k}</td>
                        <td className="p-3 text-white font-mono">{v1}</td>
                        <td className="p-3 text-[#D8DCE3] font-mono">{v2}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DronePage;
