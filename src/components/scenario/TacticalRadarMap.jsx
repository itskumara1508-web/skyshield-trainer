import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Crosshair } from 'lucide-react';

/**
 * SkyShield Ops - Brushed-Bezel PPI Tactical Ingress Radar Scope
 * Electric lime (#C6F135) range & sweep rings on matte obsidian surface.
 */
export function TacticalRadarMap({ scenario, selectedContactId, onSelectContact }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [animTime, setAnimTime] = useState(0);
  const [hoveredContact, setHoveredContact] = useState(null);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(Date.now());

  const contacts = scenario?.contacts || scenario?.threats || [];
  const maxRadius = 320;
  const svgSize = 360;
  const center = svgSize / 2;
  const scale = (svgSize / 2 - 26) / maxRadius;

  useEffect(() => {
    setIsPlaying(false);
    setAnimTime(0);
  }, [scenario?.id, scenario?.seed]);

  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    lastTimeRef.current = Date.now();
    const tick = () => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setAnimTime((prev) => {
        const next = prev + dt * 1.5;
        if (next >= 15) {
          setIsPlaying(false);
          return 15;
        }
        return next;
      });

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (animTime >= 15) setAnimTime(0);
    setIsPlaying((p) => !p);
  };

  const handleResetAnim = () => {
    setIsPlaying(false);
    setAnimTime(0);
  };

  const catColor = (type) => {
    const t = (type || 'hostile').toLowerCase();
    if (t === 'friendly') return '#2ED47A';
    if (t === 'benign') return '#56B4E9';
    return '#E5484D';
  };

  return (
    <div className="ops-card rounded-[22px] p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#C6F135]" />
          <h4 className="font-heading text-xs font-semibold text-white tracking-tight">
            Ingress Trajectory Scope
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-[#C6F135] border border-white/[0.08]">
            300m PPI
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-[#8C919B] border border-white/[0.08] tabular-nums">
            {contacts.length} tracks
          </span>
        </div>
      </div>

      {/* Circular PPI Scope */}
      <div className="relative flex justify-center items-center py-1 select-none">
        <div className="compass-bezel rounded-full p-2.5 border border-white/10">
          <svg
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            className="w-full max-w-[310px] aspect-square rounded-full bg-[#0C0E12]"
          >
            {/* Range Rings */}
            <circle cx={center} cy={center} r={300 * scale} fill="none" stroke="rgba(198,241,53,0.28)" strokeWidth="1" strokeDasharray="4 5" />
            <circle cx={center} cy={center} r={200 * scale} fill="none" stroke="rgba(245,166,35,0.28)" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx={center} cy={center} r={100 * scale} fill="rgba(229,72,77,0.06)" stroke="rgba(229,72,77,0.48)" strokeWidth="1.2" />

            {/* Crosshairs */}
            <line x1={center} y1={14} x2={center} y2={svgSize - 14} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1={14} y1={center} x2={svgSize - 14} y2={center} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <line x1={center - 205 * scale} y1={center - 205 * scale} x2={center + 205 * scale} y2={center + 205 * scale} stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="2 5" />
            <line x1={center - 205 * scale} y1={center + 205 * scale} x2={center + 205 * scale} y2={center - 205 * scale} stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="2 5" />

            {/* Cardinals */}
            <text x={center} y={19} fill="#E5484D" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace" textAnchor="middle">N</text>
            <text x={svgSize - 14} y={center + 3} fill="#6D727D" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="end">E</text>
            <text x={center} y={svgSize - 11} fill="#6D727D" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">S</text>
            <text x={14} y={center + 3} fill="#6D727D" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="start">W</text>

            {/* Range Labels */}
            <text x={center + 100 * scale + 3} y={center - 4} fill="#FF6B70" fontSize="7" fontFamily="JetBrains Mono, monospace">100m</text>
            <text x={center + 200 * scale + 3} y={center - 4} fill="#F5B841" fontSize="7" fontFamily="JetBrains Mono, monospace">200m</text>
            <text x={center + 290 * scale - 18} y={center - 4} fill="#C6F135" fontSize="7" fontFamily="JetBrains Mono, monospace">300m</text>

            {/* Defended Base Hub */}
            <circle cx={center} cy={center} r="5.5" fill="#C6F135" stroke="#0B0C0E" strokeWidth="2" />

            {/* Contacts */}
            {contacts.map((c, i) => {
              const rawPos = c.position || c.initialPosition || [100, 40, 100];
              const rawVel = c.velocity || [-10, 0, -10];
              const speed = c.speed || c.attackSpeed || 15;
              const type = (c.type || c.threatCategory || 'hostile').toLowerCase();

              const distOrig = Math.hypot(rawPos[0], rawPos[2]) || 1;
              const travelDist = Math.min(speed * animTime, Math.max(0, distOrig - 15));
              const normX = rawPos[0] / distOrig;
              const normZ = rawPos[2] / distOrig;
              const currX = rawPos[0] - normX * travelDist;
              const currZ = rawPos[2] - normZ * travelDist;

              const cx = center + currX * scale;
              const cy = center + currZ * scale;

              const vMag = Math.hypot(rawVel[0], rawVel[2]) || 1;
              const vecDx = -(rawVel[0] / vMag) * 14;
              const vecDz = -(rawVel[2] / vMag) * 14;

              const color = catColor(type);
              const isSelected = selectedContactId === c.id;
              const isHovered = hoveredContact?.id === c.id;

              return (
                <g
                  key={c.id || i}
                  className="cursor-pointer"
                  onClick={() => onSelectContact && onSelectContact(c.id)}
                  onMouseEnter={() => setHoveredContact(c)}
                  onMouseLeave={() => setHoveredContact(null)}
                >
                  <line
                    x1={center + rawPos[0] * scale}
                    y1={center + rawPos[2] * scale}
                    x2={center}
                    y2={center}
                    stroke={isSelected ? '#C6F135' : color}
                    strokeWidth={isSelected ? '1.3' : '0.8'}
                    strokeDasharray="2 3"
                    opacity={isSelected || isHovered ? '0.8' : '0.28'}
                  />
                  <line x1={cx} y1={cy} x2={cx - vecDx} y2={cy - vecDz} stroke={color} strokeWidth="1.5" opacity="0.9" />
                  {(isSelected || isHovered) && (
                    <circle cx={cx} cy={cy} r="10" fill="none" stroke="#C6F135" strokeWidth="1.4" strokeDasharray="3 2" />
                  )}
                  <circle cx={cx} cy={cy} r={isSelected ? '4.8' : '3.6'} fill={color} stroke="#0B0C0E" strokeWidth="1.4" />
                  <text
                    x={cx + 7}
                    y={cy - 4}
                    fill={isSelected ? '#C6F135' : '#D8DCE3'}
                    fontSize="7.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {c.callsign || `T-${i + 1}`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Hover Readout */}
        {hoveredContact && (
          <div className="absolute bottom-1 left-1 right-1 p-2.5 rounded-xl ops-glass-strong text-[10px] font-mono flex items-center justify-between gap-2 z-10">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: catColor(hoveredContact.type) }} />
              <span className="text-white font-semibold truncate">{hoveredContact.callsign}</span>
              <span className="text-[#8C919B] hidden sm:inline">ALT {hoveredContact.altitude || 40}m · {hoveredContact.speed || 16} m/s</span>
            </div>
            <span className="text-[#C6F135] font-semibold shrink-0">
              ETA {Math.max(1, Math.round(Math.hypot(hoveredContact.position?.[0] || 150, hoveredContact.position?.[2] || 150) / (hoveredContact.speed || 16)))}s
            </span>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div className="pt-2 border-t border-white/[0.07] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleTogglePlay}
              className="h-8 px-3 rounded-xl bg-[#C6F135]/15 hover:bg-[#C6F135]/25 border border-[#C6F135]/35 text-[#C6F135] font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Preview Ingress'}</span>
            </button>
            <button
              onClick={handleResetAnim}
              className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#8C919B] hover:text-white flex items-center justify-center cursor-pointer"
              title="Reset preview"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="text-[11px] font-mono text-[#8C919B] tabular-nums">
            T+<strong className="text-white">{animTime.toFixed(1)}s</strong> / 15s
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="15"
          step="0.1"
          value={animTime}
          onChange={(e) => {
            setIsPlaying(false);
            setAnimTime(parseFloat(e.target.value));
          }}
          className="w-full accent-[#C6F135] h-1.5 bg-white/[0.08] rounded-full cursor-pointer"
        />

        <div className="flex items-center justify-between text-[10px] font-mono text-[#6D727D]">
          <span>Click dots to highlight track</span>
          <span className="flex items-center gap-2.5">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#E5484D]" />Hostile</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#56B4E9]" />Benign</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#2ED47A]" />Friendly</span>
          </span>
        </div>
      </div>
    </div>
  );
}
