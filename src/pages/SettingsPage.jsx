/**
 * SkyShield Ops - Redesigned Station Settings Control Center
 * Sleek 2-pane sidebar preferences layout matching the obsidian (#0B0C0E / #141519)
 * + electric lime (#C6F135) design system.
 */

import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../components/common/SoundEffects';
import { dataLayer } from '../data/dataLayer';
import {
  User,
  Eye,
  Volume2,
  Cpu,
  Database,
  CheckCircle2,
  Download,
  RotateCcw,
  LogOut,
  Lock,
  Sparkles,
  Check,
  MapPin,
} from 'lucide-react';

function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer shrink-0 ${
        checked ? 'bg-[#C6F135] justify-end' : 'bg-white/15 justify-start'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-[#0B0C0E] shadow-sm transition-transform" />
    </button>
  );
}

const SECTIONS = [
  { id: 'account', label: 'Account & Duty', desc: 'Officer profile & clearance', icon: User },
  { id: 'graphics', label: 'Graphics & Display', desc: '3D fidelity, motion & FOV', icon: Eye },
  { id: 'audio', label: 'Audio Synthesizer', desc: 'Alerts, volume & pings', icon: Volume2 },
  { id: 'ai', label: 'Adaptive AI', desc: 'Difficulty tier & ROE mode', icon: Cpu },
  { id: 'data', label: 'Data & Integrations', desc: 'Backup, reset & Maps key', icon: Database },
];

export function SettingsPage() {
  const {
    soundEnabled,
    toggleSound,
    lowGraphics,
    toggleLowGraphics,
    reduceMotion,
    toggleReduceMotion,
    adaptiveLevel,
    setAdaptiveLevel,
  } = useSettings();

  const { currentUser, logout, openLoginModal } = useAuth();

  const [section, setSection] = useState('graphics');
  const [volume, setVolume] = useState(80);
  const [radarPingSound, setRadarPingSound] = useState(true);
  const [alarmSound, setAlarmSound] = useState(true);
  const [fireSound, setFireSound] = useState(true);
  const [fov, setFov] = useState(48);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [adaptiveMode, setAdaptiveMode] = useState('auto');
  const [roeStrictness, setRoeStrictness] = useState('strict');
  const [toast, setToast] = useState(null);

  const hasMapsKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleTestAudio = () => {
    playSound('radar_ping');
    setTimeout(() => playSound('target_lock'), 220);
    showToast('Played test radar chirp');
  };

  const handleSave = () => {
    playSound('system_ready');
    showToast('Preferences saved & applied');
  };

  const handleExportBackup = async () => {
    const backup = {
      timestamp: new Date().toISOString(),
      platform: 'SkyShield Ops',
      activeOfficer: currentUser,
      sessions: await dataLayer.getSessions(),
      trainees: await dataLayer.getTrainees(),
      scenarios: await dataLayer.getScenarios(),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skyshield-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  const handleFactoryReset = async () => {
    if (confirm('Reset all local training records, custom scenarios, and maintenance logs?')) {
      await dataLayer.resetToDefaults();
      localStorage.removeItem('skyshield_fleet_maintenance_v1');
      showToast('Factory defaults restored');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl ops-glass-strong border border-[#C6F135]/40 text-xs text-white flex items-center gap-2 shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#C6F135]" />
          <span>{toast}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-heading font-semibold text-white tracking-tight">
            Station Settings
          </h1>
          <p className="text-xs text-[#8C919B] mt-0.5">
            Configure graphics, sound, adaptive AI difficulty, officer duty profile, and data backups.
          </p>
        </div>
        <button
          onClick={handleSave}
          className="h-9 px-5 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Save Changes</span>
        </button>
      </div>

      {/* 2-PANE CONTROL CENTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR (4 Cols) */}
        <div className="lg:col-span-4 space-y-3">
          {/* Compact Officer Chip Card */}
          <div className="ops-card rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#C6F135] to-[#6D8A14] text-[#0B0C0E] font-heading font-bold text-sm flex items-center justify-center shrink-0">
              {currentUser?.name?.split(' ').map((n) => n[0]).slice(0, 2).join('') || 'OP'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-heading text-sm font-semibold text-white truncate">
                {currentUser ? currentUser.name : 'Guest Operator'}
              </div>
              <div className="text-[11px] font-mono text-[#8C919B] truncate">
                {currentUser?.serviceNo || 'Not signed in'} · {currentUser?.role || 'trainee'}
              </div>
            </div>
          </div>

          {/* Section Nav */}
          <div className="ops-card rounded-[22px] p-2 space-y-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-2xl flex items-center gap-3 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C6F135]/12 border border-[#C6F135]/40 text-white'
                      : 'border border-transparent text-[#9BA1AC] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#C6F135] text-[#0B0C0E]' : 'bg-white/[0.05] text-[#9BA1AC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{s.label}</div>
                    <div className="text-[10px] text-[#6D727D] truncate">{s.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT ACTIVE SETTINGS PANE (8 Cols) */}
        <div className="lg:col-span-8 ops-card rounded-[24px] p-6 space-y-6">
          {/* ACCOUNT & DUTY */}
          {section === 'account' && (
            <div className="space-y-5">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="font-heading text-base font-semibold text-white">Account &amp; Duty Profile</h2>
                <p className="text-xs text-[#8C919B] mt-0.5">Manage active officer credentials and clearance status.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  ['Full Name', currentUser?.name || 'Unauthenticated'],
                  ['Service Number', currentUser?.serviceNo || 'N/A'],
                  ['Unit', currentUser?.unit || 'Air Defence Cell'],
                  ['Clearance', currentUser?.clearance || 'RESTRICTED'],
                ].map(([k, v]) => (
                  <div key={k} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                    <div className="text-[10px] text-[#6D727D]">{k}</div>
                    <div className="text-white font-medium mt-1">{v}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {currentUser ? (
                  <>
                    <button
                      onClick={openLoginModal}
                      className="h-9 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-white cursor-pointer"
                    >
                      Switch Officer
                    </button>
                    <button
                      onClick={logout}
                      className="h-9 px-4 rounded-xl bg-[#E5484D]/15 hover:bg-[#E5484D]/25 border border-[#E5484D]/35 text-xs font-medium text-[#FF6B70] flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>End Duty Session</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={openLoginModal}
                    className="h-9 px-5 rounded-xl ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* GRAPHICS & DISPLAY */}
          {section === 'graphics' && (
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="font-heading text-base font-semibold text-white">Graphics &amp; Display</h2>
                <p className="text-xs text-[#8C919B] mt-0.5">Balance 3D realism and battery/laptop frame rate.</p>
              </div>

              {[
                {
                  title: 'Performance Mode (Low Graphics)',
                  desc: 'Switches heavy 3D canvases to lightweight fallback on integrated GPUs.',
                  val: lowGraphics,
                  toggle: toggleLowGraphics,
                },
                {
                  title: 'Reduce Motion',
                  desc: 'Minimizes camera auto-drift and subtle hover parallax animations.',
                  val: reduceMotion,
                  toggle: toggleReduceMotion,
                },
                {
                  title: 'Dynamic Weather & Particles',
                  desc: 'Render drifting clouds, haze, and environmental scatter inside the 3D scene.',
                  val: particlesEnabled,
                  toggle: () => setParticlesEnabled((p) => !p),
                },
              ].map((row) => (
                <div
                  key={row.title}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-medium text-white">{row.title}</div>
                    <div className="text-[11px] text-[#8C919B] mt-0.5">{row.desc}</div>
                  </div>
                  <ToggleSwitch checked={row.val} onChange={row.toggle} />
                </div>
              ))}

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">3D Camera Field of View (FOV)</span>
                  <span className="font-mono font-semibold text-[#C6F135] tabular-nums">{fov}°</span>
                </div>
                <input
                  type="range"
                  min="38"
                  max="65"
                  value={fov}
                  onChange={(e) => setFov(Number(e.target.value))}
                  className="w-full accent-[#C6F135] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-[#6D727D]">
                  <span>38° Zoomed</span>
                  <span>65° Wide View</span>
                </div>
              </div>
            </div>
          )}

          {/* AUDIO SYNTHESIZER */}
          {section === 'audio' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <h2 className="font-heading text-base font-semibold text-white">Audio Synthesizer</h2>
                  <p className="text-xs text-[#8C919B] mt-0.5">Procedural Web Audio radar pings, alarms, and voice alerts.</p>
                </div>
                <button
                  onClick={handleTestAudio}
                  className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-[#C6F135] text-[#C6F135] hover:text-[#0B0C0E] border border-[#C6F135]/35 text-[11px] font-medium cursor-pointer transition-colors"
                >
                  Test Chirp
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-white">Master Tactical Audio</div>
                  <div className="text-[11px] text-[#8C919B] mt-0.5">Enable all synthesized sounds across the platform.</div>
                </div>
                <ToggleSwitch checked={soundEnabled} onChange={toggleSound} />
              </div>

              {[
                { label: 'Radar Azimuth Pings', val: radarPingSound, toggle: () => setRadarPingSound((v) => !v) },
                { label: 'Threat Warning Alarms', val: alarmSound, toggle: () => setAlarmSound((v) => !v) },
                { label: 'Directed-Energy Laser FX', val: fireSound, toggle: () => setFireSound((v) => !v) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="px-4 py-3 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex items-center justify-between"
                >
                  <span className="text-xs text-[#D8DCE3]">{item.label}</span>
                  <ToggleSwitch checked={item.val} onChange={item.toggle} />
                </div>
              ))}

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">Output Gain Volume</span>
                  <span className="font-mono font-semibold text-[#C6F135] tabular-nums">{volume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-[#C6F135] cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* ADAPTIVE AI */}
          {section === 'ai' && (
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="font-heading text-base font-semibold text-white">Adaptive Difficulty AI</h2>
                <p className="text-xs text-[#8C919B] mt-0.5">Control autonomous swarm scaling and Rules of Engagement strictness.</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'auto', label: 'Autonomous AI Tuning', icon: Sparkles },
                  { id: 'manual', label: 'Manual Level Lock', icon: Cpu },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = adaptiveMode === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setAdaptiveMode(m.id)}
                      className={`h-11 rounded-2xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        active
                          ? 'bg-[#C6F135]/15 border-[#C6F135] text-[#C6F135]'
                          : 'bg-white/[0.025] border-white/[0.08] text-[#9BA1AC] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-white">Difficulty Tier</span>
                  <span className="font-mono text-[#C6F135] font-semibold">Level {adaptiveLevel} / 5</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setAdaptiveLevel(lvl)}
                      className={`h-10 rounded-xl border font-mono text-xs font-semibold cursor-pointer transition-all ${
                        adaptiveLevel === lvl
                          ? 'bg-[#C6F135] text-[#0B0C0E] border-[#C6F135]'
                          : 'bg-[#0E1014] border-white/[0.08] text-[#9BA1AC] hover:text-white'
                      }`}
                    >
                      L{lvl}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#A3A8B3]">
                  {adaptiveLevel === 1 && 'Initiate: 2 slow drones, clear sky, generous reaction window.'}
                  {adaptiveLevel === 2 && 'Junior Operator: 4 drones, light radar jitter, mild wind.'}
                  {adaptiveLevel === 3 && 'Tactical Commander: 6 coordinated drones, rain, intermittent clutter.'}
                  {adaptiveLevel === 4 && 'Strike Lead: 8–9 drones, night ops, heavy EW jamming.'}
                  {adaptiveLevel === 5 && 'Apex Perimeter: 12 high-speed drones, radar blackouts.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-white">ROE Strictness</div>
                  <div className="text-[11px] text-[#8C919B]">Controls fratricide and civilian engagement penalties.</div>
                </div>
                <select
                  value={roeStrictness}
                  onChange={(e) => setRoeStrictness(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-[#0E1014] border border-white/[0.1] text-xs text-white outline-none cursor-pointer"
                >
                  <option value="strict">Strict Zero-Tolerance</option>
                  <option value="training">Training Buffer (50%)</option>
                </select>
              </div>
            </div>
          )}

          {/* DATA & INTEGRATIONS */}
          {section === 'data' && (
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="font-heading text-base font-semibold text-white">Data &amp; Integrations</h2>
                <p className="text-xs text-[#8C919B] mt-0.5">Local browser storage, backups, and Google Maps key status.</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#4285F4]/15 border border-[#4285F4]/35 flex items-center justify-center text-[#8AB4F8]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-white">Google Maps Platform</div>
                    <div className="text-[11px] text-[#8C919B]">
                      {hasMapsKey
                        ? 'VITE_GOOGLE_MAPS_API_KEY detected and active.'
                        : 'Add VITE_GOOGLE_MAPS_API_KEY to .env to enable live Google Maps.'}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border shrink-0 ${
                    hasMapsKey
                      ? 'bg-[#2ED47A]/15 text-[#2ED47A] border-[#2ED47A]/35'
                      : 'bg-[#F5A623]/15 text-[#F5B841] border-[#F5A623]/35'
                  }`}
                >
                  {hasMapsKey ? 'Connected' : 'Fallback Active'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={handleExportBackup}
                  className="h-11 px-4 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#C6F135]" />
                  <span>Export Telemetry Backup (JSON)</span>
                </button>

                <button
                  onClick={handleFactoryReset}
                  className="h-11 px-4 rounded-2xl bg-[#E5484D]/12 hover:bg-[#E5484D]/22 border border-[#E5484D]/35 text-xs font-medium text-[#FF6B70] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset to Factory Defaults</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
