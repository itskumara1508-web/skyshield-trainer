/**
 * SkyShield Ops - VR Glass Binocular Lens Mask & Stereo Floating HUD
 * Overlays true dual-eye stereo framing over the Three.js StereoCamera split-screen canvas.
 */

import React, { useState, useEffect } from 'react';
import { X, Glasses, Sun, Moon, Flame, Sliders, Compass, Smartphone } from 'lucide-react';

function EyeHUD({ target, simTime, opticsMode }) {
  return (
    <div className="relative w-1/2 h-full flex items-center justify-center overflow-hidden pointer-events-none">
      {/* Rounded VR Binocular Vignette Mask */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 46% 48% at 50% 50%, rgba(0,0,0,0) 68%, rgba(5,6,8,0.88) 89%, #000000 100%)',
        }}
      />

      {/* Thin Optical Lens Ring */}
      <div className="w-[82%] h-[82%] rounded-[44%] border border-white/10 relative flex flex-col justify-between p-6">
        {/* Top Eye Telemetry */}
        <div className="flex items-center justify-between text-[9px] font-mono text-[#C6F135]/90 px-4">
          <span>T+{simTime.toFixed(0)}s</span>
          <span className="uppercase">{opticsMode}</span>
        </div>

        {/* Optical Center Crosshair */}
        <div className="self-center relative flex items-center justify-center opacity-75">
          <div className="w-6 h-px bg-[#C6F135]" />
          <div className="h-6 w-px bg-[#C6F135] absolute" />
          <div className="w-10 h-10 rounded-full border border-[#C6F135]/40 absolute" />
        </div>

        {/* Bottom Locked Target Readout */}
        <div className="self-center text-center">
          {target ? (
            <div className="px-2.5 py-1 rounded-full bg-black/55 border border-white/15 text-[9px] font-mono text-white flex items-center gap-2">
              <span className="text-[#C6F135] font-semibold">{target.callsign}</span>
              <span>{target.distance ? `${Math.round(target.distance)}m` : '--'}</span>
              <span className="text-white/60">ALT {target.altitude ? `${Math.round(target.altitude)}m` : '--'}</span>
            </div>
          ) : (
            <span className="text-[9px] font-mono text-white/45 tracking-wider">
              VR BINOCULAR ACTIVE
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function VROverlay({
  target,
  simTime,
  opticsMode,
  setOpticsMode,
  ipd,
  setIpd,
  gyroEnabled,
  onToggleGyro,
  onExitVR,
  onEnterWebXR,
}) {
  const [xrSupported, setXrSupported] = useState(false);

  useEffect(() => {
    if (navigator?.xr?.isSessionSupported) {
      navigator.xr
        .isSessionSupported('immersive-vr')
        .then((ok) => setXrSupported(Boolean(ok)))
        .catch(() => setXrSupported(false));
    }
  }, []);

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none">
      {/* Dual Binocular Lens Masks & Synced Eye HUDs */}
      <div className="w-full h-full flex">
        <EyeHUD target={target} simTime={simTime} opticsMode={opticsMode} />
        <EyeHUD target={target} simTime={simTime} opticsMode={opticsMode} />
      </div>

      {/* Center Nose Bridge Divider */}
      <div className="fixed top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] bg-black z-40" />

      {/* Top SubtleVR Title Pill */}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full ops-glass-strong border border-[#C6F135]/40 text-[11px] font-mono text-white shadow-xl">
        <Glasses className="w-3.5 h-3.5 text-[#C6F135]" />
        <span>VR Glass Stereo View</span>
        <span className="text-[#6D727D]">· Drag to look</span>
      </div>

      {/* Bottom Floating VR Controls Pill */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 pointer-events-auto ops-glass-strong rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-center gap-3 shadow-2xl border border-white/15">
        {/* IPD / Eye Separation Slider */}
        <label className="flex items-center gap-2 text-[10px] font-mono text-[#D8DCE3]">
          <Sliders className="w-3 h-3 text-[#C6F135]" />
          <span>IPD</span>
          <input
            type="range"
            min="0.02"
            max="0.16"
            step="0.01"
            value={ipd}
            onChange={(e) => setIpd(parseFloat(e.target.value))}
            className="w-20 accent-[#C6F135] cursor-pointer"
          />
          <span className="w-9 text-right tabular-nums text-[#C6F135]">
            {Math.round(ipd * 1000)}mm
          </span>
        </label>

        <span className="h-5 w-px bg-white/10" />

        {/* Optics Switcher */}
        <div className="flex items-center gap-1">
          {[
            { id: 'day', icon: Sun, label: 'Day' },
            { id: 'night', icon: Moon, label: 'NVG' },
            { id: 'thermal', icon: Flame, label: 'FLIR' },
          ].map((o) => {
            const Icon = o.icon;
            const active = opticsMode === o.id;
            return (
              <button
                key={o.id}
                onClick={() => setOpticsMode(o.id)}
                className={`h-7 px-2 rounded-lg text-[10px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C6F135] text-[#0B0C0E] font-semibold'
                    : 'bg-white/[0.05] text-[#D8DCE3] hover:bg-white/[0.1]'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>

        <span className="h-5 w-px bg-white/10" />

        {/* Gyro Head Tracking Toggle */}
        <button
          onClick={onToggleGyro}
          title="Enable phone/tablet gyroscope head tracking"
          className={`h-7 px-2.5 rounded-lg text-[10px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
            gyroEnabled
              ? 'bg-[#2ED47A] text-[#0B0C0E] font-semibold'
              : 'bg-white/[0.05] text-[#D8DCE3] hover:bg-white/[0.1]'
          }`}
        >
          <Compass className="w-3 h-3" />
          <span>{gyroEnabled ? 'Gyro On' : 'Gyro'}</span>
        </button>

        {/* Native WebXR Headset Button (if browser supports it) */}
        {xrSupported && (
          <button
            onClick={onEnterWebXR}
            className="h-7 px-2.5 rounded-lg bg-[#56B4E9] text-[#0B0C0E] text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Smartphone className="w-3 h-3" />
            <span>Headset XR</span>
          </button>
        )}

        {/* Exit VR */}
        <button
          onClick={onExitVR}
          className="h-7 px-3 rounded-lg bg-[#E5484D] hover:bg-[#ff5e63] text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3 h-3" />
          <span>Exit VR</span>
        </button>
      </div>
    </div>
  );
}
