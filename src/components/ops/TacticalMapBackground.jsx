/**
 * SkyShield Ops - Full-Bleed Dark Tactical Operations Map
 * Replicates the sleek matte charcoal urban/sector map with illuminated lime
 * flight corridors, pulsing drone pins, radar rings, and alert markers.
 */

import React, { useState } from 'react';
import { Plus, Minus, Crosshair, Layers } from 'lucide-react';

export function TacticalMapBackground({
  units = [],
  selectedId,
  onSelectUnit,
  showRoutes = true,
  showAlerts = true,
}) {
  const [zoom, setZoom] = useState(1);
  const [showContours, setShowContours] = useState(true);

  const selectedUnit = units.find((u) => u.id === selectedId) || units[0];
  const basePos = { x: 42, y: 44 }; // Defended Citadel center

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0E0F12] select-none">
      {/* Subtle Ambient Vignette & Depth */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(14,15,18,0.08) 0%, rgba(11,12,14,0.68) 76%, rgba(9,10,12,0.92) 100%)',
        }}
      />

      {/* Zoomable Dark Vector Map Surface */}
      <div
        className="w-full h-full transition-transform duration-500 ease-out origin-center"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#161B22" />
              <stop offset="50%" stopColor="#12161C" />
              <stop offset="100%" stopColor="#0E1216" />
            </linearGradient>
            <radialGradient id="radarGlow" cx="42%" cy="44%" r="36%">
              <stop offset="0%" stopColor="#C6F135" stopOpacity="0.09" />
              <stop offset="45%" stopColor="#C6F135" stopOpacity="0.025" />
              <stop offset="100%" stopColor="#C6F135" stopOpacity="0" />
            </radialGradient>
            <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Base matte charcoal ground */}
          <rect width="1440" height="900" fill="#111216" />

          {/* Urban / Terrain Sector Blocks */}
          <g fill="#17191E" opacity="0.95">
            <polygon points="80,60 280,40 310,190 120,210" />
            <polygon points="340,70 530,50 560,210 360,230" />
            <polygon points="620,120 840,90 880,260 660,290" />
            <polygon points="940,60 1190,85 1160,250 920,220" />
            <polygon points="1220,120 1410,110 1400,320 1210,300" />
            <polygon points="60,260 260,240 290,410 70,430" />
            <polygon points="350,270 540,290 520,440 330,420" />
            <polygon points="680,330 890,310 920,470 690,490" />
            <polygon points="990,300 1180,320 1160,510 970,480" />
            <polygon points="1220,370 1410,360 1410,590 1230,570" />
            <polygon points="140,490 360,470 390,650 160,670" />
            <polygon points="450,510 640,530 620,710 430,690" />
            <polygon points="730,540 960,520 990,700 760,720" />
            <polygon points="1030,560 1260,580 1240,780 1010,760" />
            <polygon points="80,710 340,720 320,860 60,850" />
            <polygon points="410,740 680,750 660,870 390,860" />
            <polygon points="750,760 1000,770 980,880 730,870" />
          </g>

          {/* River / Valley Feature */}
          <path
            d="M -20,620 C 180,580 280,450 480,490 C 680,530 780,390 1020,350 C 1220,315 1330,220 1460,180 L 1460,230 C 1330,275 1230,365 1030,400 C 800,440 695,580 485,540 C 295,505 190,635 -20,670 Z"
            fill="url(#riverGrad)"
          />

          {/* Secondary road grid lines */}
          <g stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" fill="none">
            <path d="M 0,140 L 1440,180" />
            <path d="M 0,290 L 1440,250" />
            <path d="M 0,460 L 1440,420" />
            <path d="M 0,680 L 1440,640" />
            <path d="M 0,810 L 1440,780" />
            <path d="M 190,0 L 140,900" />
            <path d="M 410,0 L 380,900" />
            <path d="M 605,0 L 635,900" />
            <path d="M 860,0 L 820,900" />
            <path d="M 1090,0 L 1140,900" />
            <path d="M 1290,0 L 1260,900" />
          </g>

          {/* Major highways / arterial roads */}
          <g stroke="rgba(255,255,255,0.11)" strokeWidth="2.4" fill="none">
            <path d="M -30,780 Q 320,660 605,400 T 1460,90" />
            <path d="M 280,-20 Q 520,260 605,400 T 1180,920" />
            <path d="M -20,220 C 320,240 520,390 880,450 C 1150,495 1300,590 1460,620" />
          </g>

          {/* Topographic Contour Arcs */}
          {showContours && (
            <g stroke="rgba(255,255,255,0.035)" strokeWidth="1" fill="none">
              <ellipse cx="605" cy="396" rx="140" ry="110" />
              <ellipse cx="605" cy="396" rx="260" ry="200" strokeDasharray="6 6" />
              <ellipse cx="605" cy="396" rx="390" ry="300" />
              <ellipse cx="605" cy="396" rx="540" ry="410" strokeDasharray="3 9" />
            </g>
          )}

          {/* Soft Radar Citadel Glow */}
          <rect width="1440" height="900" fill="url(#radarGlow)" />

          {/* Subtle Sector Labels */}
          <g fill="rgba(255,255,255,0.22)" fontSize="11" fontFamily="JetBrains Mono, monospace" letterSpacing="0.18em">
            <text x="165" y="128">SECTOR W-1</text>
            <text x="640" y="168">CORRIDOR N-4</text>
            <text x="1030" y="148">RIDGE E-2</text>
            <text x="195" y="612">CIVIL AIRWAY</text>
            <text x="860" y="795">PERIMETER SOUTH</text>
          </g>

          {/* Flight Corridors / Routes */}
          {showRoutes &&
            units.map((u) => {
              const isSelected = u.id === selectedUnit?.id;
              const startX = (u.mapPos.x / 100) * 1440;
              const startY = (u.mapPos.y / 100) * 900;
              const endX = (basePos.x / 100) * 1440;
              const endY = (basePos.y / 100) * 900;
              const midX = (startX + endX) / 2 + (isSelected ? -45 : 22);
              const midY = (startY + endY) / 2 + (isSelected ? 40 : -28);

              const strokeColor =
                isSelected
                  ? '#C6F135'
                  : u.threatCategory === 'hostile'
                  ? 'rgba(229,72,77,0.42)'
                  : u.threatCategory === 'friendly'
                  ? 'rgba(46,212,122,0.42)'
                  : 'rgba(245,166,35,0.32)';

              return (
                <g key={`route-${u.id}`}>
                  <path
                    d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 3.2 : 1.5}
                    strokeDasharray={isSelected ? '10 6' : '4 6'}
                    filter={isSelected ? 'url(#routeGlow)' : undefined}
                    className={isSelected ? 'animate-dash-flow' : ''}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

          {/* Warm Amber / Coral Alert Nodes */}
          {showAlerts && (
            <g>
              <circle cx="1095" cy="595" r="18" fill="rgba(245,166,35,0.12)" />
              <circle cx="1095" cy="595" r="5" fill="#F5A623" />
              <circle cx="965" cy="310" r="16" fill="rgba(229,72,77,0.14)" />
              <circle cx="965" cy="310" r="4.5" fill="#E5484D" />
              <circle cx="490" cy="675" r="14" fill="rgba(245,166,35,0.12)" />
              <circle cx="490" cy="675" r="4" fill="#F5A623" />
            </g>
          )}
        </svg>

        {/* Interactive HTML Pins Overlaid on Map */}
        {units.map((u) => {
          const isSelected = u.id === selectedUnit?.id;
          const dotColor =
            isSelected
              ? 'bg-[#C6F135]'
              : u.threatCategory === 'hostile'
              ? 'bg-[#E5484D]'
              : u.threatCategory === 'friendly'
              ? 'bg-[#2ED47A]'
              : u.threatCategory === 'benign'
              ? 'bg-[#56B4E9]'
              : 'bg-[#F5A623]';

          return (
            <button
              key={u.id}
              onClick={() => onSelectUnit?.(u.id)}
              style={{ left: `${u.mapPos.x}%`, top: `${u.mapPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer focus:outline-none"
              title={`${u.callsign} — ${u.shortName}`}
            >
              <div className="relative flex items-center justify-center">
                {isSelected && (
                  <span className={`absolute w-9 h-9 rounded-full ${dotColor} opacity-25 marker-ping`} />
                )}
                <span
                  className={`relative block rounded-full transition-all border-2 border-[#0B0C0E] shadow-lg ${dotColor} ${
                    isSelected ? 'w-[18px] h-[18px] ring-2 ring-[#C6F135]/60 scale-125' : 'w-3.5 h-3.5 group-hover:scale-125'
                  }`}
                />
                <div
                  className={`ml-2 px-2 py-0.5 rounded-md text-[10px] font-mono whitespace-nowrap backdrop-blur-md transition-all border ${
                    isSelected
                      ? 'bg-[#141519]/95 text-[#C6F135] border-[#C6F135]/40 font-semibold shadow-lg'
                      : 'bg-[#0B0C0E]/80 text-[#D8DCE3] border-white/10 opacity-75 group-hover:opacity-100'
                  }`}
                >
                  {u.callsign}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom-Left Floating Map Zoom Controls */}
      <div className="absolute bottom-14 left-6 z-20 hidden md:flex flex-col gap-1.5">
        <button
          onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
          title="Zoom in"
          className="w-8 h-8 rounded-lg ops-glass flex items-center justify-center text-[#D8DCE3] hover:text-[#C6F135] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
          title="Zoom out"
          className="w-8 h-8 rounded-lg ops-glass flex items-center justify-center text-[#D8DCE3] hover:text-[#C6F135] transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setZoom(1)}
          title="Recenter map"
          className="w-8 h-8 rounded-lg ops-glass flex items-center justify-center text-[#D8DCE3] hover:text-[#C6F135] transition-colors cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setShowContours((c) => !c)}
          title="Toggle range contours"
          className={`w-8 h-8 rounded-lg ops-glass flex items-center justify-center transition-colors cursor-pointer ${
            showContours ? 'text-[#C6F135]' : 'text-[#8C919B]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
