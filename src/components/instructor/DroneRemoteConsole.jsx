/**
 * SkyShield Ops - Interactive Drone Remote Controller Studio
 * Shows a UNIQUE real remote controller image for each drone class alongside
 * interactive buttons explaining exactly what each control does.
 */

import React, { useState } from 'react';
import { Radio, Wifi, Gauge, BatteryCharging, Zap, CheckCircle2, MousePointerClick } from 'lucide-react';
import { playSound } from '../common/SoundEffects';

export function DroneRemoteConsole({ drone }) {
  const [activeControlId, setActiveControlId] = useState(drone?.remote?.controls?.[0]?.id || null);
  const [pressedStates, setPressedStates] = useState({});
  const [liveStatus, setLiveStatus] = useState('Standby — Click any remote button to test its function');

  const remote = drone?.remote;
  if (!remote) return null;

  const activeControl =
    remote.controls.find((c) => c.id === activeControlId) || remote.controls[0];

  const handlePressControl = (ctrl) => {
    setActiveControlId(ctrl.id);
    setPressedStates((prev) => ({
      ...prev,
      [ctrl.id]: !prev[ctrl.id],
    }));
    const nowOn = !pressedStates[ctrl.id];
    setLiveStatus(`${ctrl.key} · ${ctrl.label} ${nowOn ? 'ACTIVATED' : 'RESET'} — ${ctrl.effect}`);
    playSound('radar_ping');
  };

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <div className="text-[10px] font-mono text-[#C6F135] uppercase tracking-wider">
            Paired Controller · Unique Per Drone Platform
          </div>
          <h3 className="font-heading text-base font-semibold text-white mt-0.5">
            {remote.name}
          </h3>
          <p className="text-xs text-[#8C919B]">{remote.type}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2ED47A]/15 border border-[#2ED47A]/35 text-[10px] font-mono text-[#2ED47A]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2ED47A] animate-pulse" />
          LINK PAIRED · {drone.callsign}
        </span>
      </div>

      {/* Real Remote Photo + Paired Real Drone Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Remote Controller Image */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#0B0C0E] border border-white/[0.1] min-h-[260px]">
          <img
            src={remote.image}
            alt={remote.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/90 via-transparent to-[#0B0C0E]/20" />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#C6F135]">
            REMOTE UNIT
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-white/90">
            <span className="px-2.5 py-1 rounded-lg bg-[#0B0C0E]/75 backdrop-blur-md border border-white/10">
              {remote.protocol}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#0B0C0E]/75 backdrop-blur-md border border-white/10 text-[#C6F135]">
              {remote.range}
            </span>
          </div>
        </div>

        {/* Paired Drone Preview + Specs */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="relative rounded-2xl overflow-hidden bg-[#0B0C0E] border border-white/[0.08] h-36">
            <img src={drone.image} alt={drone.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-transparent to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono">
              <span className="text-white font-semibold">{drone.name}</span>
              <span className="text-[#C6F135]">{drone.callsign}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: 'Frequency', val: remote.frequency, icon: Radio },
              { label: 'Latency', val: remote.latency, icon: Gauge },
              { label: 'Control Range', val: remote.range, icon: Wifi },
              { label: 'Battery Life', val: remote.battery, icon: BatteryCharging },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="text-[9px] text-[#6D727D] flex items-center gap-1">
                    <Icon className="w-3 h-3 text-[#C6F135]" /> {s.label}
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-white mt-1 truncate">
                    {s.val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Feedback Strip */}
      <div className="px-3.5 py-2.5 rounded-xl bg-[#0B0C0E] border border-[#C6F135]/30 flex items-center gap-2.5 text-xs font-mono">
        <Zap className="w-4 h-4 text-[#C6F135] shrink-0" />
        <span className="text-[#F4F5F7] truncate">{liveStatus}</span>
      </div>

      {/* Interactive Button-by-Button Function Map */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-heading font-semibold text-white flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-[#C6F135]" />
            Interactive Controls — Click Any Button to See What It Does
          </span>
          <span className="text-[10px] font-mono text-[#6D727D]">
            {remote.controls.length} functions mapped
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {remote.controls.map((ctrl) => {
            const isOn = Boolean(pressedStates[ctrl.id]);
            const isFocused = activeControl?.id === ctrl.id;
            return (
              <button
                key={ctrl.id}
                onClick={() => handlePressControl(ctrl)}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                  isOn
                    ? 'bg-[#C6F135]/14 border-[#C6F135] shadow-lime-glow-sm'
                    : isFocused
                    ? 'bg-[#191B20] border-white/25'
                    : 'bg-white/[0.025] border-white/[0.08] hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold ${
                      isOn
                        ? 'bg-[#C6F135] text-[#0B0C0E]'
                        : 'bg-white/[0.08] text-[#C6F135]'
                    }`}
                  >
                    {ctrl.key}
                  </span>
                  <span className="text-[9px] font-mono uppercase text-[#8C919B] flex items-center gap-1">
                    {isOn && <CheckCircle2 className="w-3 h-3 text-[#C6F135]" />}
                    {isOn ? 'ON' : ctrl.role}
                  </span>
                </div>
                <div className="text-xs font-heading font-semibold text-white">
                  {ctrl.label}
                </div>
                <p className="text-[11px] text-[#A3A8B3] leading-relaxed">
                  {ctrl.effect}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
