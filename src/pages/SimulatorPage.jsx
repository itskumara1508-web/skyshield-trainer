/**
 * SkyShield Ops - Real-World 3D & VR Glass Tactical Airspace Simulator
 * Features realistic day/night-NVG/FLIR sky & terrain, 4 camera viewpoints,
 * true side-by-side StereoCamera VR Glass mode, collapsible glass side panels,
 * and a clear 3-step guided workflow anyone can understand in seconds.
 */

import React, { useEffect, useState, useRef } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useSimulator } from '../context/SimulatorContext';
import { useSettings } from '../context/SettingsContext';
import { TacticalSimulatorCanvas } from '../components/3d/TacticalSimulatorCanvas';
import { TacticalHUD } from '../components/simulator/TacticalHUD';
import { TrackListPanel } from '../components/simulator/TrackListPanel';
import { SensorStatusPanel } from '../components/simulator/SensorStatusPanel';
import { ResponseControlPanel } from '../components/simulator/ResponseControlPanel';
import { VROverlay } from '../components/simulator/VROverlay';
import ActionLogPanel from '../components/simulator/ActionLogPanel';

const CAMERA_MODES = ['orbit', 'sentry', 'chase', 'topdown'];
const OPTICS_MODES = ['day', 'night', 'thermal'];

export function SimulatorPage({ onFinishToScoring }) {
  const {
    scenario,
    missionState,
    simTime,
    contacts,
    selectedContactId,
    setSelectedContactId,
    flagDetected,
    classifyContact,
    executeResponse,
    finishMission,
    pauseMission,
    setIsNight,
    isJamming,
    isEngaging,
    activeTargetPos,
    neutralizedDrones,
  } = useSimulator();

  const { lowGraphics } = useSettings();

  const [opticsMode, setOpticsMode] = useState('day'); // Real-world daylight default!
  const [cameraMode, setCameraMode] = useState('orbit');
  const [vrMode, setVrMode] = useState(false);
  const [ipd, setIpd] = useState(0.064);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const glRef = useRef(null);

  // Sync optics night flag back to context for consistency
  useEffect(() => {
    setIsNight(opticsMode === 'night');
  }, [opticsMode, setIsNight]);

  useEffect(() => {
    if (missionState === 'completed') {
      const timer = setTimeout(() => {
        onFinishToScoring();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [missionState, onFinishToScoring]);

  const handleToggleVR = () => {
    setVrMode((prev) => {
      const next = !prev;
      if (next) {
        // Default to immersive Sentry Eye view when putting on VR glasses
        setCameraMode('sentry');
      } else {
        setGyroEnabled(false);
      }
      return next;
    });
  };

  const handleToggleGyro = async () => {
    if (!gyroEnabled && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') setGyroEnabled(true);
      } catch {
        setGyroEnabled(false);
      }
    } else {
      setGyroEnabled((g) => !g);
    }
  };

  const handleEnterWebXR = async () => {
    if (!glRef.current || !navigator.xr) return;
    try {
      const session = await navigator.xr.requestSession('immersive-vr');
      glRef.current.xr.enabled = true;
      await glRef.current.xr.setSession(session);
    } catch (err) {
      console.warn('WebXR unavailable:', err);
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toUpperCase();

      if (key === 'V') {
        handleToggleVR();
        return;
      }
      if (key === 'C') {
        setCameraMode((m) => CAMERA_MODES[(CAMERA_MODES.indexOf(m) + 1) % CAMERA_MODES.length]);
        return;
      }
      if (key === 'T') {
        setOpticsMode((o) => OPTICS_MODES[(OPTICS_MODES.indexOf(o) + 1) % OPTICS_MODES.length]);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        if (contacts.length > 0) {
          const currentIdx = contacts.findIndex((c) => c.id === selectedContactId);
          const nextIdx = (currentIdx + 1) % contacts.length;
          setSelectedContactId(contacts[nextIdx].id);
        }
        return;
      }
      if (key === 'P') {
        pauseMission();
        return;
      }
      if (key === 'N') {
        setOpticsMode((o) => (o === 'night' ? 'day' : 'night'));
        return;
      }
      if (!selectedContactId) return;

      if (e.code === 'Space') {
        e.preventDefault();
        flagDetected(selectedContactId);
        return;
      }
      if (key === '1' || key === 'H') classifyContact(selectedContactId, 'hostile');
      else if (key === '2' || key === 'F') classifyContact(selectedContactId, 'friendly');
      else if (key === '3' || key === 'B') classifyContact(selectedContactId, 'benign');
      else if (key === '4' || key === 'U') classifyContact(selectedContactId, 'unknown');

      if (key === 'M') executeResponse(selectedContactId, 'monitor');
      else if (key === 'W') executeResponse(selectedContactId, 'warn');
      else if (key === 'J' || key === 'S') executeResponse(selectedContactId, 'escalate');
      else if (key === 'E' || key === 'K') executeResponse(selectedContactId, 'engage');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    contacts,
    selectedContactId,
    setSelectedContactId,
    flagDetected,
    classifyContact,
    executeResponse,
    pauseMission,
  ]);

  const handleManualAbortOrFinish = () => {
    finishMission();
    onFinishToScoring();
  };

  const selectedContact = contacts.find((c) => c.id === selectedContactId) || null;
  const step1Done = Boolean(selectedContact && selectedContact.detected);
  const step2Done = Boolean(selectedContact && selectedContact.userCategory && selectedContact.userCategory !== 'unknown');
  const step3Done = Boolean(selectedContact && (selectedContact.userResponse || selectedContact.neutralized));

  return (
    <div className={`relative w-full h-[calc(100vh-56px)] overflow-hidden bg-[#0C0D10] ${vrMode ? 'fixed inset-0 h-screen z-[60]' : ''}`}>
      {/* FULL-BLEED REAL-WORLD 3D AIRSPACE CANVAS */}
      <div className="absolute inset-0 z-0">
        <TacticalSimulatorCanvas
          drones={contacts}
          selectedContactId={selectedContactId}
          onSelectContact={setSelectedContactId}
          opticsMode={opticsMode}
          terrain={scenario?.environment?.terrain || 'urban'}
          weather={scenario?.environment?.weather || 'clear'}
          isJamming={isJamming}
          isEngaging={isEngaging}
          activeTargetPos={activeTargetPos}
          neutralizedDrones={neutralizedDrones}
          cameraMode={cameraMode}
          vrMode={vrMode}
          ipd={ipd}
          gyroEnabled={gyroEnabled}
          lowGraphics={lowGraphics}
          onCanvasReady={(gl) => {
            glRef.current = gl;
          }}
        />
      </div>

      {/* VR GLASS BINOCULAR STEREO OVERLAY (ONLY WHEN VR MODE IS ON) */}
      {vrMode && (
        <VROverlay
          target={selectedContact}
          simTime={simTime}
          opticsMode={opticsMode}
          setOpticsMode={setOpticsMode}
          ipd={ipd}
          setIpd={setIpd}
          gyroEnabled={gyroEnabled}
          onToggleGyro={handleToggleGyro}
          onExitVR={handleToggleVR}
          onEnterWebXR={handleEnterWebXR}
        />
      )}

      {/* STANDARD INTERACTIVE DESKTOP / MOBILE UI */}
      {!vrMode && (
        <div className="relative z-20 w-full h-full flex flex-col justify-between pointer-events-none">
          {/* Top Streamlined Control Bar */}
          <TacticalHUD
            onFinishMission={handleManualAbortOrFinish}
            opticsMode={opticsMode}
            setOpticsMode={setOpticsMode}
            cameraMode={cameraMode}
            setCameraMode={setCameraMode}
            vrMode={vrMode}
            onToggleVR={handleToggleVR}
            showLeftPanel={showLeftPanel}
            onToggleLeftPanel={() => setShowLeftPanel((v) => !v)}
            showRightPanel={showRightPanel}
            onToggleRightPanel={() => setShowRightPanel((v) => !v)}
          />

          {/* Middle Workspace */}
          <div className="flex-1 min-h-0 px-3 sm:px-4 pb-2 flex items-stretch justify-between gap-3 overflow-hidden">
            {/* Collapsible Left Track List */}
            {showLeftPanel && (
              <div className="pointer-events-auto hidden lg:flex w-[290px] xl:w-[308px] flex-col min-h-0">
                <TrackListPanel />
              </div>
            )}

            {/* Open Center 3D Viewport + Easy 3-Step Guide + ROE Dock */}
            <div className="flex-1 min-w-0 flex flex-col justify-end items-center gap-2 pb-1">
              {/* Simple 3-Step Guided Strip (Makes Simulator Instantly Understandable) */}
              <div className="pointer-events-auto hidden sm:flex items-center gap-2 px-3 py-1 rounded-full ops-glass text-[10px] font-medium">
                {[
                  { n: 1, text: selectedContact ? 'Flag Track [SPACE]' : 'Click a Drone', done: step1Done },
                  { n: 2, text: 'Identify [1–3]', done: step2Done },
                  { n: 3, text: 'Take Action [M/W/J/E]', done: step3Done },
                ].map((s, idx) => (
                  <React.Fragment key={s.n}>
                    <span className={`inline-flex items-center gap-1.5 ${s.done ? 'text-[#2ED47A]' : 'text-[#E5E7EB]'}`}>
                      {s.done ? (
                        <CheckCircle2 className="w-3 h-3 text-[#2ED47A]" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full bg-[#C6F135] text-[#0B0C0E] font-bold text-[9px] flex items-center justify-center">
                          {s.n}
                        </span>
                      )}
                      <span>{s.text}</span>
                    </span>
                    {idx < 2 && <ChevronRight className="w-3 h-3 text-[#6D727D]" />}
                  </React.Fragment>
                ))}
              </div>

              {/* Bottom-Center ROE Action Dock */}
              <div className="pointer-events-auto w-full max-w-[680px]">
                <ResponseControlPanel />
              </div>
            </div>

            {/* Collapsible Right Radar & Event Feed */}
            {showRightPanel && (
              <div className="pointer-events-auto hidden lg:flex w-[275px] xl:w-[295px] flex-col gap-3 min-h-0">
                <div className="shrink-0">
                  <SensorStatusPanel />
                </div>
                <div className="flex-1 min-h-[120px] overflow-hidden">
                  <ActionLogPanel />
                </div>
              </div>
            )}
          </div>

          {/* Minimal Bottom Ring Legend & Shortcuts */}
          <div className="hidden sm:flex items-center justify-between px-4 pb-2 text-[10px] font-mono text-[#E5E7EB]/85 drop-shadow">
            <div className="flex items-center gap-3 px-2.5 py-0.5 rounded-full bg-[#0B0C0E]/55 backdrop-blur-md">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#E5484D]" /> 30m Critical</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F5A623]" /> 60m Engage</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#C6F135]" /> 90m Detect</span>
            </div>
            <div className="flex items-center gap-3 px-2.5 py-0.5 rounded-full bg-[#0B0C0E]/55 backdrop-blur-md">
              <span><strong className="text-[#C6F135]">V</strong> VR Glass</span>
              <span><strong className="text-white">C</strong> Camera</span>
              <span><strong className="text-white">T</strong> Optics</span>
              <span><strong className="text-white">Drag</strong> Look</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SimulatorPage;
