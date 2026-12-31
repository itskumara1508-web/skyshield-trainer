/**
 * SkyShield Ops - Precision SVG Telemetry Gauges & Brushed-Bezel Compass
 * Crafted for the matte obsidian + electric lime Operations Dashboard aesthetic.
 */

import React from 'react';

/**
 * Segmented Radial Speed Gauge
 */
export function SpeedGauge({ value = 96, max = 185, unit = 'km/h', label = 'Speed' }) {
  const clamped = Math.max(0, Math.min(max, value));
  const ratio = max > 0 ? clamped / max : 0;

  const size = 148;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const r = 52;
  const startAngle = 140; // degrees
  const sweepAngle = 260;

  const polar = (deg, radius = r) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const arcPath = (fromDeg, toDeg, radius = r) => {
    const start = polar(fromDeg, radius);
    const end = polar(toDeg, radius);
    const largeArc = Math.abs(toDeg - fromDeg) > 180 ? 1 : 0;
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  };

  const activeEnd = startAngle + sweepAngle * ratio;
  const needleAngle = activeEnd;
  const tip = polar(needleAngle, r - 8);
  const inner = polar(needleAngle, r - 20);

  // Subtle tick marks
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const a = startAngle + (sweepAngle * i) / 20;
    const isMajor = i % 5 === 0;
    const p1 = polar(a, r + 6);
    const p2 = polar(a, r + (isMajor ? 12 : 9));
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, isMajor };
  });

  const activeColor = ratio > 0.82 ? '#E5484D' : ratio > 0.62 ? '#F5A623' : '#C6F135';

  return (
    <div className="relative flex flex-col items-center rounded-2xl bg-white/[0.03] border border-white/[0.06] px-2 pt-2.5 pb-2">
      <div className="w-full flex items-center justify-between px-1.5 mb-0.5">
        <span className="text-[10px] font-medium text-[#8C919B]">{label}</span>
        <span className="text-[9px] font-mono text-[#5D626D] tabular-nums">{max}</span>
      </div>
      <svg width={size} height={size - 16} viewBox={`0 0 ${size} ${size - 10}`} className="overflow-visible">
        <defs>
          <linearGradient id="speedGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2ED47A" />
            <stop offset="55%" stopColor="#C6F135" />
            <stop offset="82%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#E5484D" />
          </linearGradient>
          <filter id="speedGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer ticks */}
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)'}
            strokeWidth={t.isMajor ? 1.5 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Track */}
        <path
          d={arcPath(startAngle, startAngle + sweepAngle)}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Active arc */}
        {ratio > 0.005 && (
          <path
            d={arcPath(startAngle, activeEnd)}
            fill="none"
            stroke="url(#speedGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            filter="url(#speedGlow)"
          />
        )}

        {/* Active needle tick */}
        <line
          x1={inner.x}
          y1={inner.y}
          x2={tip.x}
          y2={tip.y}
          stroke={activeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Center Readout */}
        <text
          x={cx}
          y={cy + 2}
          textAnchor="middle"
          fill="#F4F5F7"
          fontSize="24"
          fontWeight="600"
          fontFamily="Space Grotesk, Inter, sans-serif"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {Math.round(value)}
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fill="#8C919B"
          fontSize="10"
          fontFamily="Inter, sans-serif"
        >
          {unit}
        </text>
      </svg>
    </div>
  );
}

/**
 * Glowing Amber Semi-Fill Endurance / Battery / Fuel Gauge
 */
export function EnduranceGauge({ value = 3.8, max = 12, unit = 'hrs', label = 'Fuel Left' }) {
  const ratio = max > 0 ? Math.max(0.04, Math.min(1, value / max)) : 0;
  const pct = Math.round(ratio * 100);
  const size = 148;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const r = 46;

  // Clip Y for amber fill level inside circular tank
  const fillTopY = cy + r - ratio * (r * 2);

  return (
    <div className="relative flex flex-col items-center rounded-2xl bg-white/[0.03] border border-white/[0.06] px-2 pt-2.5 pb-2">
      <div className="w-full flex items-center justify-between px-1.5 mb-0.5">
        <span className="text-[10px] font-medium text-[#8C919B]">{label}</span>
        <span className="text-[9px] font-mono text-[#F5A623] tabular-nums">{pct}%</span>
      </div>

      <svg width={size} height={size - 16} viewBox={`0 0 ${size} ${size - 10}`} className="overflow-visible">
        <defs>
          <clipPath id="tankClip">
            <circle cx={cx} cy={cy} r={r - 4} />
          </clipPath>
          <linearGradient id="amberFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5B841" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#B86E10" stopOpacity="0.72" />
          </linearGradient>
          <radialGradient id="amberAura" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#F5A623" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft glow behind */}
        <circle cx={cx} cy={cy} r={r + 12} fill="url(#amberAura)" />

        {/* Outer thin bezel ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r + 4}
          fill="rgba(255,255,255,0.02)"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />

        {/* Progress arc ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="rgba(11,12,14,0.85)"
          stroke="rgba(245,166,35,0.22)"
          strokeWidth="2.5"
        />

        {/* Clipped glowing fluid fill */}
        <g clipPath="url(#tankClip)">
          <rect
            x={cx - r}
            y={fillTopY}
            width={r * 2}
            height={cy + r - fillTopY + 10}
            fill="url(#amberFill)"
          />
          {/* Subtle top highlight wave line */}
          <line
            x1={cx - r}
            y1={fillTopY}
            x2={cx + r}
            y2={fillTopY}
            stroke="#FFD678"
            strokeWidth="2"
            strokeOpacity="0.75"
          />
        </g>

        {/* Readout */}
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="20"
          fontWeight="600"
          fontFamily="Space Grotesk, Inter, sans-serif"
          style={{ fontVariantNumeric: 'tabular-nums', textShadow: '0 2px 10px rgba(0,0,0,0.65)' }}
        >
          {value >= 1 ? value.toFixed(1) : Math.round(value * 60)}
          <tspan fontSize="11" fill="rgba(255,255,255,0.82)" dx="2">
            {value >= 1 ? unit : 'min'}
          </tspan>
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fill="rgba(255,255,255,0.72)"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          EST. ENDURANCE
        </text>
      </svg>
    </div>
  );
}

/**
 * Brushed-Bezel Tactical Circular Compass Dial (Top-Right over Live Map)
 */
export function CompassDial({ heading = 315, cardinal = 'NW', size = 148 }) {
  const cx = size / 2;
  const cy = size / 2;
  const tickR = size / 2 - 14;

  const ticks = Array.from({ length: 36 }, (_, i) => {
    const deg = i * 10;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 90 === 0;
    const isMid = deg % 30 === 0;
    const r1 = tickR;
    const r2 = tickR - (isMajor ? 10 : isMid ? 6 : 3.5);
    return {
      x1: cx + r1 * Math.cos(rad),
      y1: cy + r1 * Math.sin(rad),
      x2: cx + r2 * Math.cos(rad),
      y2: cy + r2 * Math.sin(rad),
      isMajor,
      isMid,
    };
  });

  const northRad = ((-heading - 90) * Math.PI) / 180;
  const pointerX = cx + (tickR - 2) * Math.cos(northRad);
  const pointerY = cy + (tickR - 2) * Math.sin(northRad);

  return (
    <div
      className="compass-bezel rounded-full border border-white/10 p-1.5 select-none relative"
      style={{ width: size + 12, height: size + 12 }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Inner face ring */}
        <circle
          cx={cx}
          cy={cy}
          r={size / 2 - 6}
          fill="rgba(14,15,18,0.9)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {/* Degree ticks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? 'rgba(255,255,255,0.65)' : t.isMid ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)'}
            strokeWidth={t.isMajor ? 1.8 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Cardinal Labels */}
        <text x={cx} y={28} textAnchor="middle" fill="#E5484D" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">N</text>
        <text x={cx} y={size - 21} textAnchor="middle" fill="#8C919B" fontSize="9" fontFamily="JetBrains Mono, monospace">S</text>
        <text x={size - 24} y={cy + 3.5} textAnchor="middle" fill="#8C919B" fontSize="9" fontFamily="JetBrains Mono, monospace">E</text>
        <text x={24} y={cy + 3.5} textAnchor="middle" fill="#8C919B" fontSize="9" fontFamily="JetBrains Mono, monospace">W</text>

        {/* Active heading dot indicator */}
        <circle cx={pointerX} cy={pointerY} r="4" fill="#C6F135" />
        <circle cx={pointerX} cy={pointerY} r="7" fill="none" stroke="rgba(198,241,53,0.45)" strokeWidth="1.2" />

        {/* Center Cardinal & Degree Readout */}
        <text
          x={cx}
          y={cy + 5}
          textAnchor="middle"
          fill="#F4F5F7"
          fontSize="24"
          fontWeight="600"
          fontFamily="Space Grotesk, Inter, sans-serif"
          letterSpacing="0.04em"
        >
          {cardinal}
        </text>
        <text
          x={cx}
          y={cy + 21}
          textAnchor="middle"
          fill="#C6F135"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          className="tabular-nums"
        >
          {String(heading).padStart(3, '0')}° HDG
        </text>
      </svg>
    </div>
  );
}
