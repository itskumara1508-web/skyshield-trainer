/**
 * SkyShield Ops - Redesigned Mission Scenario Studio
 * Fresh Haulix-inspired layout:
 *   - Compact header with segmented pill tabs + top-right Lime Launch CTA
 *   - Real-photo scenario card strip (Doctrines) for instant visual selection
 *   - Asymmetric Command Desk: Live PPI Ingress Radar / Editor (Left) + Mission Dossier Card (Right)
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Sparkles,
  Copy,
  Check,
  Sliders,
  RefreshCw,
  Trash2,
  FileText,
  FileCode,
  MapPin,
  Search,
  ShieldCheck,
  Layers,
  AlertTriangle,
  Wifi,
  Eye,
  Clock,
  Save,
} from 'lucide-react';
import { SCRIPTED_SCENARIOS } from '../data/scriptedScenarios';
import { generateProceduralScenario } from '../engine/proceduralGenerator';
import { generateSeedString } from '../engine/seedRNG';
import { useSimulator } from '../context/SimulatorContext';
import { useSettings } from '../context/SettingsContext';
import { dataLayer } from '../data/dataLayer';
import { TacticalRadarMap } from '../components/scenario/TacticalRadarMap';
import { OpordBriefingModal } from '../components/scenario/OpordBriefingModal';
import { ScenarioJsonModal } from '../components/scenario/ScenarioJsonModal';
import { CustomFleetEditor } from '../components/scenario/CustomFleetEditor';

const THEATRE_IMAGE = {
  high_altitude: './media/mq9-reaper.jpg',
  urban: './media/matrice-quad.jpg',
  desert: './media/mq9-inflight.jpg',
  littoral: './media/delta-wing.jpg',
  critical_infra: './media/hexacopter.jpg',
  airbase: './media/tethered-sentry.jpg',
  convoy: './media/fpv-strike.jpg',
};

const getTheatreImage = (scenario) => {
  return THEATRE_IMAGE[scenario?.theatre] || THEATRE_IMAGE[scenario?.environment?.terrain] || './media/delta-wing.jpg';
};

export function ScenarioBuilderPage({ onLaunchSimulation }) {
  const { startMission } = useSimulator();
  const { adaptiveLevel, difficultyConfig } = useSettings();

  const [activeTab, setActiveTab] = useState('scripted'); // 'scripted' | 'procedural' | 'architect' | 'saved'
  const [theatreFilter, setTheatreFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScripted, setSelectedScripted] = useState(SCRIPTED_SCENARIOS[0]);

  // Procedural state
  const [seed, setSeed] = useState(generateSeedString());
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [weather, setWeather] = useState('clear');
  const [terrain, setTerrain] = useState('urban');
  const [sensorState, setSensorState] = useState('nominal');
  const [threatType, setThreatType] = useState('swarm');
  const [swarmSize, setSwarmSize] = useState(6);

  // Custom Mission Architect state
  const [customMission, setCustomMission] = useState({
    id: `scn-custom-${Date.now()}`,
    seed: generateSeedString(),
    name: 'Sector Base Alpha Defense',
    difficulty: 'Level 3 (Tactical)',
    theatre: 'urban',
    location: 'Forward Strategic Command Perimeter',
    description: 'Custom officer mission simulating synchronized multi-vector drone incursions.',
    tacticalObjective: 'Neutralize unauthorized aerial tracks before perimeter breach while enforcing strict ROE.',
    roeRules: [
      'Positive optical/RF identification required before kinetic engagement',
      'Electronic Warfare jamming authorized on confirmed hostile frequencies',
      'Hold fire on civilian and friendly transponders',
    ],
    defendedSite: {
      name: 'Forward Defense Node 01',
      type: 'forward_base',
      killZoneRadius: 140,
      engagementRadius: 300,
      elevation: 210,
    },
    environment: { timeOfDay: 'day', weather: 'clear', terrain: 'urban' },
    sensorState: { mode: 'degraded_radar', radarHealth: 0.75, eoirHealth: 0.85, jammerActive: false },
    threatType: 'swarm',
    swarmSize: 4,
    durationSeconds: 90,
    contacts: [
      { id: 'trk-cust-01', callsign: 'VIPER-01', type: 'hostile', role: 'attacker', behavior: 'attack', modelType: 'delta_wing', spawnTime: 1.0, position: [-180, 45, 120], velocity: [15, 0, -10], speed: 18, altitude: 45, headingDeg: 75, distance: 215, radarCrossSection: 0.022, rfFrequency: '2.44 GHz' },
      { id: 'trk-cust-02', callsign: 'VIPER-02', type: 'hostile', role: 'attacker', behavior: 'attack', modelType: 'fpv_kamikaze', spawnTime: 3.5, position: [-200, 35, 140], velocity: [18, 0, -12], speed: 22, altitude: 35, headingDeg: 78, distance: 244, radarCrossSection: 0.012, rfFrequency: '5.8 GHz' },
      { id: 'trk-cust-03', callsign: 'GHOST-JAM', type: 'hostile', role: 'decoy', behavior: 'loiter', modelType: 'swarm_decoy', spawnTime: 6.0, position: [-160, 75, -170], velocity: [11, 0, 11], speed: 15, altitude: 75, headingDeg: 45, distance: 233, radarCrossSection: 0.08, rfFrequency: 'Jammer' },
      { id: 'trk-cust-04', callsign: 'CIV-MED', type: 'benign', role: 'transit', behavior: 'loiter', modelType: 'civilian_cargo', spawnTime: 9.0, position: [190, 80, 150], velocity: [-7, 0, -6], speed: 9.5, altitude: 80, headingDeg: 230, distance: 242, radarCrossSection: 0.038, rfFrequency: 'ADS-B' },
    ],
  });

  const [savedScenarios, setSavedScenarios] = useState([]);
  const [previewScenario, setPreviewScenario] = useState(SCRIPTED_SCENARIOS[0]);
  const [selectedRadarContactId, setSelectedRadarContactId] = useState(null);
  const [isOpordOpen, setIsOpordOpen] = useState(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [copiedSeed, setCopiedSeed] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const load = async () => {
      const all = await dataLayer.getScenarios();
      setSavedScenarios(all.filter((s) => !SCRIPTED_SCENARIOS.some((sc) => sc.id === s.id)));
    };
    load();
  }, []);

  useEffect(() => {
    if (activeTab === 'scripted') {
      setPreviewScenario(selectedScripted);
    } else if (activeTab === 'procedural') {
      setPreviewScenario(
        generateProceduralScenario({ seed, timeOfDay, weather, terrain, sensorState, threatType, swarmSize })
      );
    } else if (activeTab === 'architect') {
      setPreviewScenario(customMission);
    }
  }, [activeTab, selectedScripted, seed, timeOfDay, weather, terrain, sensorState, threatType, swarmSize, customMission]);

  const filteredScripted = useMemo(() => {
    return SCRIPTED_SCENARIOS.filter((sc) => {
      const okTheatre = theatreFilter === 'all' || sc.theatre === theatreFilter;
      const q = searchQuery.toLowerCase();
      const okSearch =
        !q ||
        sc.name.toLowerCase().includes(q) ||
        sc.location?.toLowerCase().includes(q) ||
        sc.seed?.toLowerCase().includes(q);
      return okTheatre && okSearch;
    });
  }, [theatreFilter, searchQuery]);

  const analytics = useMemo(() => {
    const contacts = previewScenario?.contacts || previewScenario?.threats || [];
    const hostile = contacts.filter((c) => (c.type || c.threatCategory) === 'hostile');
    const benign = contacts.filter((c) => (c.type || c.threatCategory) === 'benign');
    const friendly = contacts.filter((c) => (c.type || c.threatCategory) === 'friendly');
    let minTtp = 999;
    contacts.forEach((c) => {
      const p = c.position || [150, 40, 150];
      const ttp = (Math.hypot(p[0], p[2]) - 140) / (c.speed || 15);
      if (ttp < minTtp) minTtp = Math.max(1, ttp);
    });
    const rHealth = Math.round((previewScenario?.sensorState?.radarHealth ?? 0.95) * 100);
    const eHealth = Math.round((previewScenario?.sensorState?.eoirHealth ?? 0.92) * 100);
    return {
      contacts,
      total: contacts.length,
      hostileCount: hostile.length,
      safeCount: benign.length + friendly.length,
      minTtp: minTtp === 999 ? 12 : Math.round(minTtp),
      rHealth,
      eHealth,
      isJamming: previewScenario?.sensorState?.mode === 'jammed' || previewScenario?.sensorState?.jammerActive,
    };
  }, [previewScenario]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleCopySeed = () => {
    if (!previewScenario?.seed) return;
    navigator.clipboard.writeText(previewScenario.seed);
    setCopiedSeed(true);
    setTimeout(() => setCopiedSeed(false), 1800);
  };

  const handleApplyAdaptive = () => {
    setActiveTab('procedural');
    setSensorState(difficultyConfig.sensorState || 'nominal');
    setWeather(difficultyConfig.weather || 'clear');
    setSwarmSize(difficultyConfig.swarmSize || 6);
    setThreatType(difficultyConfig.swarmSize > 1 ? 'swarm' : 'single');
    setSeed(generateSeedString());
    showToast(`Applied Level ${adaptiveLevel} adaptive preset`);
  };

  const handleCloneToArchitect = (src) => {
    setCustomMission({
      ...src,
      id: `scn-custom-${Date.now()}`,
      seed: generateSeedString(),
      name: `${src.name} (Custom)`,
      contacts: (src.contacts || src.threats || []).map((c, i) => ({
        ...c,
        id: `trk-clone-${Date.now()}-${i + 1}`,
      })),
    });
    setActiveTab('architect');
    showToast('Cloned into Custom Studio');
  };

  const handleSaveCustom = async () => {
    await dataLayer.saveScenario({
      ...customMission,
      swarmSize: customMission.contacts.length,
      threatType: customMission.contacts.length > 1 ? 'swarm' : 'single',
    });
    const all = await dataLayer.getScenarios();
    setSavedScenarios(all.filter((s) => !SCRIPTED_SCENARIOS.some((sc) => sc.id === s.id)));
    showToast('Saved to My Missions');
  };

  const handleDeleteSaved = async (id) => {
    await dataLayer.deleteScenario(id);
    const all = await dataLayer.getScenarios();
    setSavedScenarios(all.filter((s) => !SCRIPTED_SCENARIOS.some((sc) => sc.id === s.id)));
    showToast('Scenario removed');
  };

  const handleLaunch = () => {
    startMission(previewScenario);
    onLaunchSimulation();
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl ops-glass-strong border border-[#C6F135]/40 text-xs text-white flex items-center gap-2 shadow-2xl">
          <Check className="w-4 h-4 text-[#C6F135]" />
          <span>{toast}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-heading font-semibold text-white tracking-tight">
            Mission Scenario Studio
          </h1>
          <p className="text-xs text-[#8C919B] mt-0.5">
            Pick a certified sortie, generate a reproducible seed, or build your own drone swarm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Mode Pill */}
          <div className="flex items-center p-1 rounded-full ops-glass gap-0.5">
            {[
              { id: 'scripted', label: 'Doctrines' },
              { id: 'procedural', label: 'Generator', icon: Sparkles },
              { id: 'architect', label: 'Custom', icon: Sliders },
              { id: 'saved', label: `Saved (${savedScenarios.length})`, icon: Layers },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`h-8 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold shadow-sm'
                      : 'text-[#9BA1AC] hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleLaunch}
            className="h-10 px-5 rounded-full ops-lime-btn text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Sortie</span>
          </button>
        </div>
      </div>

      {/* TOOLBAR: FILTERS + SEARCH + ADAPTIVE PRESET (Doctrines View) */}
      {activeTab === 'scripted' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'high_altitude', label: 'Himalayan' },
                { id: 'urban', label: 'Urban' },
                { id: 'desert', label: 'Desert' },
                { id: 'littoral', label: 'Coastal' },
                { id: 'critical_infra', label: 'Infra' },
                { id: 'airbase', label: 'Airbase' },
                { id: 'convoy', label: 'Convoy' },
              ].map((th) => (
                <button
                  key={th.id}
                  onClick={() => setTheatreFilter(th.id)}
                  className={`h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    theatreFilter === th.id
                      ? 'bg-[#C6F135] text-[#0B0C0E] border-[#C6F135] font-semibold'
                      : 'bg-white/[0.035] border-white/[0.08] text-[#9BA1AC] hover:text-white'
                  }`}
                >
                  {th.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6D727D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search scenarios..."
                  className="h-8 w-44 sm:w-52 pl-8 pr-3 rounded-full bg-white/[0.04] border border-white/[0.08] focus:border-[#C6F135]/50 text-xs text-white placeholder:text-[#6D727D] outline-none"
                />
              </div>
              <button
                onClick={handleApplyAdaptive}
                className="h-8 px-3 rounded-full bg-[#F5A623]/15 hover:bg-[#F5A623]/25 border border-[#F5A623]/35 text-[#F5B841] text-[11px] font-medium cursor-pointer whitespace-nowrap"
              >
                L{adaptiveLevel} Adaptive Preset
              </button>
            </div>
          </div>

          {/* VISUAL REAL-PHOTO SCENARIO CARD GRID (NEW HORIZONTAL LAYOUT!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredScripted.map((sc) => {
              const isSelected = selectedScripted.id === sc.id;
              const hostiles = (sc.contacts || []).filter((c) => c.type === 'hostile').length;
              const safe = (sc.contacts || []).length - hostiles;
              return (
                <button
                  key={sc.id}
                  onClick={() => setSelectedScripted(sc)}
                  className={`text-left rounded-2xl overflow-hidden border transition-all cursor-pointer group ${
                    isSelected
                      ? 'border-[#C6F135] bg-[#16191D] shadow-lime-glow-sm'
                      : 'border-white/[0.08] bg-[#14161A] hover:border-white/25'
                  }`}
                >
                  <div className="relative h-28 bg-[#0B0C0E] overflow-hidden">
                    <img
                      src={getTheatreImage(sc)}
                      alt={sc.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14161A] via-[#14161A]/35 to-transparent" />
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[9px] font-mono text-white">
                        {sc.environment?.terrain || 'urban'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-medium backdrop-blur-md border ${
                          sc.difficulty?.includes('Extreme')
                            ? 'bg-[#E5484D]/25 text-[#FF8589] border-[#E5484D]/40'
                            : 'bg-[#F5A623]/20 text-[#F5C669] border-[#F5A623]/35'
                        }`}
                      >
                        {sc.difficulty?.split('(')[0].trim()}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-2">
                    <div className={`font-heading text-xs font-semibold truncate ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                      {sc.name}
                    </div>
                    <div className="text-[10px] text-[#8C919B] flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{sc.location}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono pt-1.5 border-t border-white/[0.06]">
                      <span className="text-[#FF6B70]">{hostiles} Hostile</span>
                      <span className="text-[#56B4E9]">{safe} Safe</span>
                      <span className="text-[#6D727D]">{sc.environment?.weather}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MAIN ASYMMETRIC SPLIT WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT 7 COLS: Dynamic Workspace (PPI Radar in Doctrines / Controls in Generator / Fleet in Custom / List in Saved) */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === 'scripted' && (
            <>
              <TacticalRadarMap
                scenario={previewScenario}
                selectedContactId={selectedRadarContactId}
                onSelectContact={setSelectedRadarContactId}
              />
              {/* Compact Track Manifest Pills */}
              <div className="ops-card rounded-2xl p-4 space-y-2.5">
                <div className="text-xs font-heading font-semibold text-white">
                  Scenario Tracks ({analytics.contacts.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {analytics.contacts.map((c, i) => {
                    const active = selectedRadarContactId === c.id;
                    const dot = c.type === 'friendly' ? 'bg-[#2ED47A]' : c.type === 'benign' ? 'bg-[#56B4E9]' : 'bg-[#E5484D]';
                    return (
                      <button
                        key={c.id || i}
                        onClick={() => setSelectedRadarContactId(c.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#C6F135]/10 border-[#C6F135]/50'
                            : 'bg-white/[0.025] border-white/[0.07] hover:border-white/[0.16]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-white">
                          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                          <span className="truncate">{c.callsign || `T-${i + 1}`}</span>
                        </div>
                        <div className="text-[10px] text-[#8C919B] mt-0.5 tabular-nums">
                          {c.speed || 16} m/s · ALT {c.altitude || 45}m
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'procedural' && (
            <div className="ops-card rounded-[22px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-base font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C6F135]" />
                    Deterministic Seed Generator
                  </h3>
                  <p className="text-xs text-[#8C919B] mt-0.5">
                    Share a seed string to replay the exact same mission across devices.
                  </p>
                </div>
                <button
                  onClick={() => setSeed(generateSeedString())}
                  className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-[#C6F135] flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>New Seed</span>
                </button>
              </div>

              {/* Seed Input */}
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-[#C6F135]/30 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono text-[#8C919B] uppercase">Seed Code</div>
                  <input
                    value={seed}
                    onChange={(e) => setSeed(e.target.value.toUpperCase())}
                    className="bg-transparent text-lg font-mono font-semibold text-[#C6F135] outline-none tracking-wider uppercase w-full"
                  />
                </div>
                <button
                  onClick={handleCopySeed}
                  className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedSeed ? <Check className="w-3.5 h-3.5 text-[#2ED47A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSeed ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Parameters Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {[
                  {
                    label: 'Terrain',
                    value: terrain,
                    set: setTerrain,
                    opts: [
                      ['urban', 'Urban Outskirts'],
                      ['mountain', 'Mountain Ridge'],
                      ['desert', 'Desert Frontier'],
                      ['coastal', 'Coastal Littoral'],
                    ],
                  },
                  {
                    label: 'Weather',
                    value: weather,
                    set: setWeather,
                    opts: [
                      ['clear', 'Clear Sky'],
                      ['fog', 'Dense Fog'],
                      ['rain', 'Monsoon Rain'],
                      ['sandstorm', 'Sandstorm'],
                    ],
                  },
                  {
                    label: 'Time of Day',
                    value: timeOfDay,
                    set: setTimeOfDay,
                    opts: [
                      ['day', 'Daylight'],
                      ['dusk', 'Dusk'],
                      ['night', 'Night (NVG)'],
                    ],
                  },
                  {
                    label: 'Sensor Condition',
                    value: sensorState,
                    set: setSensorState,
                    opts: [
                      ['nominal', 'Nominal (Full)'],
                      ['degraded_radar', 'Degraded Radar'],
                      ['degraded_eoir', 'Degraded EO/IR'],
                      ['jammed', 'Active EW Jamming'],
                    ],
                  },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="text-[11px] text-[#8C919B] block mb-1.5">{f.label}</label>
                    <select
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#0E1014] border border-white/[0.1] focus:border-[#C6F135]/50 text-white outline-none"
                    >
                      {f.opts.map(([val, lab]) => (
                        <option key={val} value={val}>{lab}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Swarm Size */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C919B]">Swarm Density</span>
                  <span className="font-mono font-semibold text-[#C6F135]">{swarmSize} Drones</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="16"
                  value={swarmSize}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setSwarmSize(v);
                    setThreatType(v === 1 ? 'single' : 'swarm');
                  }}
                  className="w-full accent-[#C6F135] h-1.5 bg-white/[0.1] rounded-full cursor-pointer"
                />
              </div>

              <TacticalRadarMap
                scenario={previewScenario}
                selectedContactId={selectedRadarContactId}
                onSelectContact={setSelectedRadarContactId}
              />
            </div>
          )}

          {activeTab === 'architect' && (
            <div className="ops-card rounded-[22px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
                <div>
                  <h3 className="font-heading text-base font-semibold text-white">Custom Mission Builder</h3>
                  <p className="text-xs text-[#8C919B] mt-0.5">Configure mission metadata and spawn individual drones.</p>
                </div>
                <button
                  onClick={handleSaveCustom}
                  className="h-9 px-4 rounded-xl ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Mission</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-[#8C919B] block mb-1">Mission Name</label>
                  <input
                    value={customMission.name}
                    onChange={(e) => setCustomMission({ ...customMission, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-[#0E1014] border border-white/[0.1] text-white outline-none focus:border-[#C6F135]/50"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#8C919B] block mb-1">Sector / Location</label>
                  <input
                    value={customMission.location}
                    onChange={(e) => setCustomMission({ ...customMission, location: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-[#0E1014] border border-white/[0.1] text-white outline-none focus:border-[#C6F135]/50"
                  />
                </div>
              </div>

              <CustomFleetEditor
                contacts={customMission.contacts}
                onChangeContacts={(next) => setCustomMission({ ...customMission, contacts: next })}
              />
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="ops-card rounded-[22px] p-6 space-y-4">
              <h3 className="font-heading text-base font-semibold text-white">
                Saved Custom Missions ({savedScenarios.length})
              </h3>
              {savedScenarios.length === 0 ? (
                <div className="p-10 text-center border border-dashed border-white/[0.1] rounded-2xl text-xs text-[#8C919B] space-y-3">
                  <p>No custom missions saved yet.</p>
                  <button
                    onClick={() => setActiveTab('architect')}
                    className="h-9 px-4 rounded-xl ops-lime-btn text-xs cursor-pointer"
                  >
                    Create First Mission
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedScenarios.map((sc) => (
                    <div
                      key={sc.id}
                      onClick={() => setPreviewScenario(sc)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                        previewScenario?.id === sc.id
                          ? 'border-[#C6F135] bg-[#C6F135]/[0.06]'
                          : 'border-white/[0.08] bg-white/[0.025] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-heading text-sm font-semibold text-white">{sc.name}</div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSaved(sc.id);
                          }}
                          className="p-1 text-[#8C919B] hover:text-[#FF6B70] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-[#8C919B]">{sc.location}</div>
                      <div className="text-[10px] font-mono text-[#C6F135]">
                        {(sc.contacts || []).length} drones · SEED {sc.seed}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT 5 COLS: CLEAN MISSION DOSSIER SUMMARY CARD */}
        <div className="lg:col-span-5 ops-card rounded-[22px] overflow-hidden sticky top-[72px]">
          {/* Hero Real Photo Banner */}
          <div className="relative h-44 bg-[#0B0C0E]">
            <img
              src={getTheatreImage(previewScenario)}
              alt={previewScenario?.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14161A] via-[#14161A]/45 to-transparent" />
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white">
                {previewScenario?.environment?.terrain?.toUpperCase() || 'URBAN'} · {previewScenario?.environment?.weather?.toUpperCase() || 'CLEAR'}
              </span>
              <button
                onClick={handleCopySeed}
                className="px-2.5 py-0.5 rounded-full bg-[#0B0C0E]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#C6F135] flex items-center gap-1 cursor-pointer"
              >
                {copiedSeed ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{previewScenario?.seed || 'LIVE'}</span>
              </button>
            </div>
            <div className="absolute bottom-3 left-5 right-5">
              <h2 className="font-heading text-lg font-semibold text-white leading-snug">
                {previewScenario?.name}
              </h2>
              <div className="text-[11px] text-[#B6BCC6] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-[#C6F135]" />
                <span>{previewScenario?.location || 'Tactical Sector'}</span>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            <p className="text-xs text-[#A3A8B3] leading-relaxed">
              {previewScenario?.tacticalObjective || previewScenario?.description}
            </p>

            {/* 4 Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-base font-heading font-semibold text-[#FF6B70] tabular-nums">{analytics.hostileCount}</div>
                <div className="text-[9px] font-mono text-[#8C919B] uppercase">Hostile</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-base font-heading font-semibold text-[#56B4E9] tabular-nums">{analytics.safeCount}</div>
                <div className="text-[9px] font-mono text-[#8C919B] uppercase">Safe</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-base font-heading font-semibold text-[#F5B841] tabular-nums">{analytics.minTtp}s</div>
                <div className="text-[9px] font-mono text-[#8C919B] uppercase">Min TTP</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-base font-heading font-semibold text-white tabular-nums">{previewScenario?.durationSeconds || 90}s</div>
                <div className="text-[9px] font-mono text-[#8C919B] uppercase">Duration</div>
              </div>
            </div>

            {/* Sensor Readiness Bars */}
            <div className="space-y-2.5 pt-1">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#8C919B] flex items-center gap-1.5"><Wifi className="w-3 h-3 text-[#C6F135]" /> Radar Health</span>
                  <span className="font-mono text-white tabular-nums">{analytics.rHealth}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div className={`h-full rounded-full ${analytics.rHealth > 70 ? 'bg-[#C6F135]' : 'bg-[#F5A623]'}`} style={{ width: `${analytics.rHealth}%` }} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#8C919B] flex items-center gap-1.5"><Eye className="w-3 h-3 text-[#2ED47A]" /> EO/IR Optics</span>
                  <span className="font-mono text-white tabular-nums">{analytics.eHealth}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div className={`h-full rounded-full ${analytics.eHealth > 70 ? 'bg-[#2ED47A]' : 'bg-[#F5A623]'}`} style={{ width: `${analytics.eHealth}%` }} />
                </div>
              </div>
            </div>

            {analytics.isJamming && (
              <div className="px-3 py-2 rounded-xl bg-[#F5A623]/[0.1] border border-[#F5A623]/30 text-[11px] text-[#F5C669] flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                <span>EW Jamming active — verify tracks optically.</span>
              </div>
            )}

            {/* Utility Action Buttons */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => setIsOpordOpen(true)}
                className="h-9 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.08] text-[11px] font-medium text-[#D8DCE3] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>OPORD</span>
              </button>
              <button
                onClick={() => setIsJsonModalOpen(true)}
                className="h-9 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.08] text-[11px] font-medium text-[#D8DCE3] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                onClick={() => handleCloneToArchitect(previewScenario)}
                className="h-9 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.08] text-[11px] font-medium text-[#D8DCE3] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Clone</span>
              </button>
            </div>

            {/* Primary Launch CTA */}
            <button
              onClick={handleLaunch}
              className="w-full h-11 rounded-xl ops-lime-btn text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch in Real-World 3D Simulator</span>
            </button>

            <div className="flex items-center justify-between text-[10px] font-mono text-[#6D727D] pt-1">
              <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-[#C6F135]" /> ROE Enforced</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {analytics.total} Tracks Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {isOpordOpen && (
        <OpordBriefingModal scenario={previewScenario} onClose={() => setIsOpordOpen(false)} />
      )}
      {isJsonModalOpen && (
        <ScenarioJsonModal
          scenario={previewScenario}
          onImportScenario={(imp) => {
            setCustomMission(imp);
            setActiveTab('architect');
            showToast('Imported scenario loaded');
          }}
          onClose={() => setIsJsonModalOpen(false)}
        />
      )}
    </div>
  );
}

export default ScenarioBuilderPage;
