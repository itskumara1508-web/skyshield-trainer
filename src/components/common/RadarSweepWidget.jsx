import React, { useRef, useEffect } from 'react';

export function RadarSweepWidget({
  contacts = [],
  selectedContactId = null,
  onSelectContact = () => {},
  maxRange = 90,
  size = 186,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrame;
    let angle = 0;

    const center = size / 2;
    const radius = center - 10;

    const render = () => {
      ctx.clearRect(0, 0, size, size);

      // Deep matte obsidian face
      ctx.fillStyle = '#0D0E12';
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle range rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75, 1.0].forEach((factor) => {
        ctx.beginPath();
        ctx.arc(center, center, radius * factor, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Outer degree ticks
      for (let i = 0; i < 36; i++) {
        const a = (i * 10 * Math.PI) / 180;
        const isMajor = i % 9 === 0;
        const innerR = radius - (isMajor ? 7 : 3.5);
        ctx.strokeStyle = isMajor ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = isMajor ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(center + Math.cos(a) * innerR, center + Math.sin(a) * innerR);
        ctx.lineTo(center + Math.cos(a) * radius, center + Math.sin(a) * radius);
        ctx.stroke();
      }

      // Crosshairs
      ctx.strokeStyle = 'rgba(198, 241, 53, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(center - radius, center);
      ctx.lineTo(center + radius, center);
      ctx.moveTo(center, center - radius);
      ctx.lineTo(center, center + radius);
      ctx.stroke();

      // Electric Lime Sweeping Beam
      angle += 0.03;
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(angle);

      const sweepGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      sweepGrad.addColorStop(0, 'rgba(198, 241, 53, 0.34)');
      sweepGrad.addColorStop(0.65, 'rgba(198, 241, 53, 0.12)');
      sweepGrad.addColorStop(1, 'rgba(198, 241, 53, 0.0)');

      ctx.fillStyle = sweepGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, 0, Math.PI / 3.4);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#C6F135';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(Math.PI / 3.4) * radius, Math.sin(Math.PI / 3.4) * radius);
      ctx.stroke();
      ctx.restore();

      // Cardinal Labels
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E5484D';
      ctx.fillText('N', center, 22);
      ctx.fillStyle = '#6D727D';
      ctx.fillText('S', center, size - 22);
      ctx.fillText('E', size - 22, center);
      ctx.fillText('W', 22, center);

      // Center Base Node
      ctx.fillStyle = '#C6F135';
      ctx.beginPath();
      ctx.arc(center, center, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Plot Contacts
      contacts.forEach((c) => {
        if (c.isDropout) return;
        const pos = c.apparentPosition || c.position || c.actualPosition || [0, 0, 0];
        const cx = center + (pos[0] / maxRange) * radius;
        const cz = center + (pos[2] / maxRange) * radius;

        if (Math.hypot(cx - center, cz - center) > radius - 4) return;

        const isSelected = c.id === selectedContactId;
        const category = c.userCategory || 'unknown';

        let color = '#F5A623';
        if (category === 'hostile') color = '#E5484D';
        if (category === 'friendly') color = '#2ED47A';
        if (category === 'benign') color = '#56B4E9';
        if (c.isGhost) color = '#6D727D';

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cz, isSelected ? 4.2 : 3, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          ctx.strokeStyle = '#C6F135';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cz, 7.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      animationFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrame);
  }, [contacts, selectedContactId, maxRange, size]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const center = size / 2;
    const radius = center - 10;

    let closest = null;
    let minDist = 18;

    contacts.forEach((c) => {
      const pos = c.apparentPosition || c.position || c.actualPosition || [0, 0, 0];
      const cx = center + (pos[0] / maxRange) * radius;
      const cz = center + (pos[2] / maxRange) * radius;
      const d = Math.hypot(clickX - cx, clickY - cz);
      if (d < minDist) {
        minDist = d;
        closest = c.id;
      }
    });

    if (closest) onSelectContact(closest);
  };

  return (
    <div className={`relative inline-flex items-center justify-center rounded-full compass-bezel p-1.5 border border-white/10 ${className}`}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onClick={handleCanvasClick}
        className="rounded-full cursor-pointer"
      />
      <div className="absolute bottom-2 px-2 py-0.5 rounded-full bg-[#0B0C0E]/85 border border-white/10 text-[9px] font-mono text-[#8C919B] tabular-nums">
        RNG {maxRange}m
      </div>
    </div>
  );
}
