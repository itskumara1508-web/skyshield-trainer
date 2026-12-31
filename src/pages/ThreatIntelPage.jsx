/**
 * SkyShield Ops - Redesigned Threat Intel & Real-World Airspace Map
 * Features:
 *   - Full-width real interactive Leaflet map (Dark Tactical / Satellite / Terrain)
 *   - Floating glass Threat Quick-Card right over the map
 *   - Below: Asymmetric inspection desk (Real Photo / Video / 3D / Thermal + Dossier Specs)
 *   - Bottom real-photo threat selector strip that flies the map to each sighting sector
 */

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import {
  Search,
  Target,
  Volume2,
  Flame,
  Image as ImageIcon,
  Play,
  Box,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { DroneModel } from '../components/3d/DroneModel';
import { RealThreatMap } from '../components/intel/RealThreatMap';
import { CompassDial } from '../components/ops/TelemetryGauges';
import { SentryQuizModal } from '../components/intel/SentryQuizModal';
import { playSound } from '../components/common/SoundEffects';
import { speakTacticalAlert } from '../components/common/RadioComms';

export const THREAT_PROFILES = [
  {
    id: 'loitering-delta',
    name: 'Delta-Wing Loitering Munition (Shahed Archetype)',
    shortName: 'Delta-136',
    sector: 'Sector W-2 · Akhnoor',
    mapCoords: [32.89, 74.18],
    heading: 112,
    cardinal: 'ESE',
    category: 'hostile',
    threatLevel: 'CRITICAL',
    role: 'Terminal Kamikaze Strike',
    speed: '185 km/h',
    range: '1,200 km',
    rcs: '0.028 m²',
    thermalSignature: 'High (Gas Engine Exhaust)',
    rfSpectrum: 'GNSS Assisted (Low RF)',
    acousticFreq: '110 Hz (Piston Mower Buzz)',
    motorAudioPitch: 110,
    modelType: 'delta_wing',
    image: './media/delta-wing.jpg',
    video: './media/mq9-aerial.webm',
    description:
      'Long-range autonomous loitering drone designed for saturation strikes. Low radar cross-section with high rear exhaust thermal signature.',
    vulnerabilities: [
      'GNSS spoofing & satellite disruption',
      'High IR exhaust signature (240°C)',
      'Interceptable by DEW laser within 250m',
    ],
    doctrineResponse:
      'Verify absence of Mode-5 transponder, lock with IR/optical director, and authorize hard-kill intercept outside 150m.',
  },
  {
    id: 'commercial-quad',
    name: 'Commercial Quadcopter IED Dropper (Matrice Class)',
    shortName: 'Matrice-400',
    sector: 'Sector N-1 · Rajouri',
    mapCoords: [33.38, 74.31],
    heading: 162,
    cardinal: 'SSE',
    category: 'hostile',
    threatLevel: 'HIGH',
    role: 'Drop-Munition / Spotting',
    speed: '75 km/h',
    range: '12 km',
    rcs: '0.015 m²',
    thermalSignature: 'Low (Brushless Electric)',
    rfSpectrum: '2.4 / 5.8 GHz ISM',
    acousticFreq: '480 Hz (Multi-Rotor Whine)',
    motorAudioPitch: 480,
    modelType: 'recon_quad',
    image: './media/matrice-quad.jpg',
    video: './media/quadcopter-flight.webm',
    description:
      'Modified heavy quadcopter with underbelly release latch for mortar bombs or grenades. Low-altitude hover capability makes it agile in valleys.',
    vulnerabilities: [
      'Extreme vulnerability to 2.4/5.8 GHz jamming',
      'RTL trigger reveals operator location',
      'Fragile carbon rotors',
    ],
    doctrineResponse:
      'Deploy directional RF jammer to sever live video feed, inducing forced landing or GPS hover lockout.',
  },
  {
    id: 'fpv-suicide',
    name: 'High-Speed FPV Kamikaze Striker (Racing Frame)',
    shortName: 'FPV Strike-7',
    sector: 'Sector W-4 · Poonch',
    mapCoords: [33.76, 74.09],
    heading: 138,
    cardinal: 'SE',
    category: 'hostile',
    threatLevel: 'CRITICAL',
    role: 'Direct Kinetic Impact',
    speed: '145 km/h',
    range: '6 km',
    rcs: '0.008 m²',
    thermalSignature: 'Minimal (Small LiPo)',
    rfSpectrum: '5.8 GHz Video / 915 MHz ELRS',
    acousticFreq: '850 Hz (High-RPM Scream)',
    motorAudioPitch: 850,
    modelType: 'fpv_racer',
    image: './media/fpv-strike.jpg',
    video: './media/quadcopter-flight.webm',
    description:
      'Ultra-fast pilot-flown racing drone carrying shaped charge warhead. Flies nap-of-the-earth between terrain obstacles to evade radar.',
    vulnerabilities: [
      'Analog 5.8 GHz video link susceptible to barrage noise',
      'Endurance under 12 minutes',
      'Manual control — immune to GPS jamming',
    ],
    doctrineResponse:
      'Jam 915 MHz control & 5.8 GHz video immediately; backstop with close-in kinetic net/shotgun or DEW.',
  },
  {
    id: 'heavy-hexacopter',
    name: 'Tactical Heavy-Lift Hexacopter Bomber',
    shortName: 'Hexa-800',
    sector: 'Sector S-2 · Samba',
    mapCoords: [32.55, 75.11],
    heading: 292,
    cardinal: 'WNW',
    category: 'hostile',
    threatLevel: 'HIGH',
    role: 'Night Aerial Bombing',
    speed: '60 km/h',
    range: '18 km',
    rcs: '0.080 m²',
    thermalSignature: 'Moderate-High (Battery Bank)',
    rfSpectrum: '1.4 / 2.4 GHz Mil-FHSS',
    acousticFreq: '160 Hz (Deep Rotor Thrum)',
    motorAudioPitch: 160,
    modelType: 'heavy_hexacopter',
    image: './media/hexacopter.jpg',
    video: './media/quadcopter-flight.webm',
    description:
      'Heavy hexacopter fitted with cooled thermal optics capable of carrying four 82mm mortar bombs or anti-tank mines on night raids.',
    vulnerabilities: [
      'Large RCS detectable beyond 4 km',
      'Slow maneuverability under payload',
      'Hot battery connectors & motor bells',
    ],
    doctrineResponse:
      'Lock thermal optics early and engage before overhead release point to avoid secondary blast hazard.',
  },
  {
    id: 'fixed-wing-recon',
    name: 'Long-Endurance Reconnaissance UAV (MQ-9 Class)',
    shortName: 'MQ-9 Sentry',
    sector: 'Sector E-1 · Pathankot',
    mapCoords: [32.27, 75.64],
    heading: 315,
    cardinal: 'NW',
    category: 'friendly',
    threatLevel: 'FRIENDLY',
    role: 'Perimeter ISR Watch',
    speed: '120 km/h',
    range: '120 km',
    rcs: '0.045 m²',
    thermalSignature: 'Moderate (Rear Exhaust)',
    rfSpectrum: 'Encrypted Mode-5 IFF',
    acousticFreq: '240 Hz (Smooth Prop Hum)',
    motorAudioPitch: 240,
    modelType: 'fixed_wing_recon',
    image: './media/mq9-reaper.jpg',
    video: './media/mq9-aerial.webm',
    description:
      'Friendly long-endurance surveillance aircraft patrolling northern air corridors. Broadcasts authenticated Mode-5 military IFF.',
    vulnerabilities: [
      'Cleared friendly airspace corridor',
      'Encrypted transponder verified',
    ],
    doctrineResponse:
      'Monitor passively. DO NOT JAM OR ENGAGE. Maintain active corridor clearance.',
  },
  {
    id: 'civilian-medical',
    name: 'Civilian Medical Transit Drone (Neutral Asset)',
    shortName: 'MedCourier-X',
    sector: 'Civil Corridor · Jammu',
    mapCoords: [32.68, 74.98],
    heading: 268,
    cardinal: 'W',
    category: 'benign',
    threatLevel: 'NEUTRAL',
    role: 'Emergency Medical Transit',
    speed: '70 km/h',
    range: '35 km',
    rcs: '0.035 m²',
    thermalSignature: 'Low (Electric Battery)',
    rfSpectrum: 'Civil ADS-B + 2.4 GHz',
    acousticFreq: '320 Hz (Quiet Electric)',
    motorAudioPitch: 320,
    modelType: 'civilian_cargo',
    image: './media/cargo-drone.jpg',
    video: './media/quadcopter-flight.webm',
    description:
      'Authorized civilian medical delivery UAV carrying emergency supplies near restricted perimeter. Emits ADS-B squawk and strobes.',
    vulnerabilities: [
      'Monitors 121.5 MHz guard radio',
      'Unarmed civil flight plan',
    ],
    doctrineResponse:
      'Issue redirect notice on 121.5 MHz civil guard frequency. STRICT HOLD FIRE under all circumstances.',
  },
];

export function ThreatIntelPage() {
  const [selectedProfileId, setSelectedProfileId] = useState(THREAT_PROFILES[0].id);
  const [inspectMode, setInspectMode] = useState('photo'); // 'photo' | 'video' | '3d' | 'thermal'
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrillOpen, setIsDrillOpen] = useState(false);

  const filteredProfiles = THREAT_PROFILES.filter((p) => {
    const q = searchQuery.toLowerCase();
    const okSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sector.toLowerCase().includes(q) ||
      p.rfSpectrum.toLowerCase().includes(q);
    const okCat = filterCategory === 'all' || p.category === filterCategory;
    return okSearch && okCat;
  });

  const activeProfile =
    THREAT_PROFILES.find((p) => p.id === selectedProfileId) ||
    filteredProfiles[0] ||
    THREAT_PROFILES[0];

  const badgeStyle = (cat) => {
    if (cat === 'hostile') return 'bg-[#E5484D]/15 text-[#FF6B70] border-[#E5484D]/35';
    if (cat === 'friendly') return 'bg-[#2ED47A]/15 text-[#2ED47A] border-[#2ED47A]/35';
    return 'bg-[#56B4E9]/15 text-[#6EC2F2] border-[#56B4E9]/35';
  };

  const handlePlayAcoustic = (pitch) => {
    playSound('radar_ping');
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pitch > 400 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(pitch, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(pitch * 1.05, ctx.currentTime + 0.4);
        osc.frequency.linearRampToValueAtTime(pitch, ctx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      }
    } catch {}
    speakTacticalAlert(`Acoustic signature: ${activeProfile.acousticFreq}`);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {/* HEADER TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-heading font-semibold text-white tracking-tight">
            Threat Intelligence Map
          </h1>
          <p className="text-xs text-[#8C919B] mt-0.5">
            Real-world satellite &amp; dark tactical map with live sighting zones, signatures, and countermeasures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter Pills */}
          <div className="flex items-center p-1 rounded-full ops-glass gap-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'hostile', label: 'Hostile' },
              { id: 'friendly', label: 'Friendly' },
              { id: 'benign', label: 'Civilian' },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setFilterCategory(c.id)}
                className={`h-7 px-3 rounded-full text-xs font-medium cursor-pointer transition-all ${
                  filterCategory === c.id
                    ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                    : 'text-[#9BA1AC] hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6D727D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search threat or sector..."
              className="h-9 w-44 sm:w-52 pl-8 pr-3 rounded-full bg-white/[0.045] border border-white/[0.08] focus:border-[#C6F135]/50 text-xs text-white placeholder:text-[#6D727D] outline-none"
            />
          </div>

          {/* Rapid Sentry Drill */}
          <button
            onClick={() => setIsDrillOpen(true)}
            className="h-9 px-4 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Sentry Drill</span>
          </button>
        </div>
      </div>

      {/* HERO: FULL-WIDTH REAL-WORLD INTERACTIVE MAP + FLOATING CARD & COMPASS */}
      <div className="relative">
        <RealThreatMap
          profiles={filteredProfiles}
          selectedId={activeProfile.id}
          onSelectProfile={setSelectedProfileId}
          heightClass="h-[460px] sm:h-[500px]"
        />

        {/* Floating Quick Intel Glass Card (Left Side over Real Map) */}
        <div className="hidden md:block absolute bottom-4 right-4 z-[400] w-[320px] rounded-2xl ops-glass-strong p-4 space-y-3 border border-white/15">
          <div className="flex items-center gap-3">
            <img
              src={activeProfile.image}
              alt={activeProfile.shortName}
              className="w-14 h-11 rounded-xl object-cover bg-[#0B0C0E] border border-white/10 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-sm font-semibold text-white truncate">
                  {activeProfile.shortName}
                </span>
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-medium shrink-0 ${badgeStyle(activeProfile.category)}`}>
                  {activeProfile.threatLevel}
                </span>
              </div>
              <div className="text-[11px] text-[#8C919B] flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3 h-3 text-[#C6F135] shrink-0" />
                <span>{activeProfile.sector}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.07]">
              <span className="text-[#6D727D] block">SPD</span>
              <span className="text-white font-semibold">{activeProfile.speed.split(' ')[0]} km/h</span>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.07]">
              <span className="text-[#6D727D] block">RCS</span>
              <span className="text-[#C6F135] font-semibold">{activeProfile.rcs}</span>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.07]">
              <span className="text-[#6D727D] block">AUDIO</span>
              <span className="text-[#56B4E9] font-semibold">{activeProfile.motorAudioPitch} Hz</span>
            </div>
          </div>
        </div>

        {/* Floating Compass Dial (Right Top below Layer Toggle) */}
        <div className="hidden lg:block absolute top-16 right-4 z-[400] pointer-events-none scale-75 origin-top-right">
          <CompassDial heading={activeProfile.heading} cardinal={activeProfile.cardinal} size={136} />
        </div>
      </div>

      {/* BOTTOM REAL-PHOTO PLATFORM SELECTOR STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {filteredProfiles.map((p) => {
          const isSelected = p.id === activeProfile.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                setSelectedProfileId(p.id);
                playSound('radar_ping');
              }}
              className={`text-left rounded-2xl overflow-hidden border transition-all cursor-pointer group ${
                isSelected
                  ? 'border-[#C6F135] bg-[#16191D] shadow-lime-glow-sm'
                  : 'border-white/[0.08] bg-[#14161A] hover:border-white/25'
              }`}
            >
              <div className="relative h-20 bg-[#0B0C0E] overflow-hidden">
                <img
                  src={p.image}
                  alt={p.shortName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-[#0B0C0E] ${
                    p.category === 'hostile'
                      ? 'bg-[#E5484D]'
                      : p.category === 'friendly'
                      ? 'bg-[#2ED47A]'
                      : 'bg-[#56B4E9]'
                  }`}
                />
              </div>
              <div className="p-2.5">
                <div className={`text-xs font-heading font-semibold truncate ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                  {p.shortName}
                </div>
                <div className="text-[10px] text-[#8C919B] truncate">{p.sector.split('·')[1]?.trim() || p.sector}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* DETAILED INSPECTION WORKBENCH: MEDIA STAGE + DOSSIER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT 6 COLS: Real Photo / Video / 3D / Thermal Stage */}
        <div className="lg:col-span-6 ops-card rounded-[22px] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base font-semibold text-white">
              Signature Inspection
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[11px]">
              {[
                { id: 'photo', label: 'Photo', icon: ImageIcon },
                { id: 'video', label: 'Video', icon: Play },
                { id: '3d', label: '3D', icon: Box },
                { id: 'thermal', label: 'Thermal', icon: Flame },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setInspectMode(m.id)}
                    className={`h-7 px-2.5 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                      inspectMode === m.id
                        ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                        : 'text-[#8C919B] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-[#0B0C0E] border border-white/[0.08] h-[340px] flex-1">
            {(inspectMode === 'photo' || inspectMode === 'thermal') && (
              <img
                src={activeProfile.image}
                alt={activeProfile.name}
                className={`w-full h-full object-cover transition-all duration-300 ${
                  inspectMode === 'thermal'
                    ? 'grayscale contrast-150 brightness-110 sepia hue-rotate-[-30deg] saturate-[3.5]'
                    : ''
                }`}
              />
            )}

            {inspectMode === 'video' && (
              <video
                key={activeProfile.video}
                src={activeProfile.video}
                poster={activeProfile.image}
                autoPlay
                loop
                muted
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            )}

            {inspectMode === '3d' && (
              <Canvas camera={{ position: [0, 7, 15], fov: 40 }}>
                <ambientLight intensity={0.7} />
                <directionalLight position={[18, 25, 18]} intensity={1.3} />
                <pointLight position={[0, 4, 0]} intensity={1.2} color="#C6F135" />
                <Center>
                  <DroneModel
                    modelType={activeProfile.modelType}
                    threatCategory={activeProfile.category}
                    isSelected
                    scale={1.8}
                  />
                </Center>
                <gridHelper args={[24, 12, '#C6F135', '#1C1F26']} position={[0, -2, 0]} />
                <OrbitControls autoRotate autoRotateSpeed={1.1} enableZoom />
              </Canvas>
            )}

            <button
              onClick={() => handlePlayAcoustic(activeProfile.motorAudioPitch)}
              className="absolute bottom-3 right-3 h-8 px-3 rounded-full bg-[#0B0C0E]/82 hover:bg-[#C6F135] hover:text-[#0B0C0E] backdrop-blur-md border border-white/15 text-[11px] font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Play Audio ({activeProfile.motorAudioPitch} Hz)</span>
            </button>
          </div>
        </div>

        {/* RIGHT 6 COLS: Full Dossier & Countermeasure Doctrine */}
        <div className="lg:col-span-6 ops-card rounded-[22px] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div>
              <h2 className="font-heading text-lg font-semibold text-white leading-snug">
                {activeProfile.name}
              </h2>
              <div className="text-xs text-[#8C919B] mt-0.5 flex items-center gap-2">
                <span>{activeProfile.role}</span>
                <span>·</span>
                <span className="text-[#C6F135] font-mono">{activeProfile.sector}</span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${badgeStyle(activeProfile.category)}`}>
              {activeProfile.threatLevel}
            </span>
          </div>

          <p className="text-xs text-[#B6BCC6] leading-relaxed">{activeProfile.description}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {[
              ['Max Speed', activeProfile.speed, 'text-white'],
              ['Range', activeProfile.range, 'text-white'],
              ['RCS', activeProfile.rcs, 'text-[#C6F135]'],
              ['RF Band', activeProfile.rfSpectrum, 'text-[#56B4E9]'],
              ['Thermal', activeProfile.thermalSignature, 'text-[#F5B841]'],
              ['Acoustic', `${activeProfile.motorAudioPitch} Hz`, 'text-white'],
            ].map(([label, value, color]) => (
              <div key={label} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-[10px] text-[#6D727D]">{label}</div>
                <div className={`font-mono font-semibold text-[11px] mt-1 truncate ${color}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Vulnerabilities */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#F5B841] uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Key Signatures &amp; Vulnerabilities
            </div>
            <div className="flex flex-wrap gap-2">
              {activeProfile.vulnerabilities.map((v, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[11px] text-[#D8DCE3]"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          {/* Countermeasure Doctrine */}
          <div className="p-4 rounded-2xl bg-[#C6F135]/[0.07] border border-[#C6F135]/25 space-y-1.5">
            <div className="text-[11px] font-semibold text-[#C6F135] uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              DSSC Countermeasure Doctrine
            </div>
            <p className="text-xs text-[#F4F5F7] leading-relaxed">{activeProfile.doctrineResponse}</p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-[#6D727D] pt-1">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#C6F135]" /> Verified Intel Reference</span>
            <button
              onClick={() => setIsDrillOpen(true)}
              className="text-[#C6F135] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Test Recognition <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Rapid Sentry Drill Modal */}
      <SentryQuizModal isOpen={isDrillOpen} onClose={() => setIsDrillOpen(false)} />
    </div>
  );
}

export default ThreatIntelPage;
