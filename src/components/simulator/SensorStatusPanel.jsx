import React from 'react';
import { Radio, Wifi, Zap, AlertTriangle } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { RadarSweepWidget } from '../common/RadarSweepWidget';

export function SensorStatusPanel() {
  const { scenario, contacts, selectedContactId, setSelectedContactId } = useSimulator();

  const sensorState = scenario?.sensorState || 'nominal';
  const weather = scenario?.weather || scenario?.environment?.weather || 'clear';

  const radarHealth =
    sensorState === 'jammed'
      ? { status: 'Jammed', pct: 28, color: 'text-[#E5484D]', bar: 'bg-[#E5484D]' }
      : sensorState === 'degraded_radar'
      ? { status: 'Degraded', pct: 60, color: 'text-[#F5A623]', bar: 'bg-[#F5A623]' }
      : { status: 'Nominal', pct: 98, color: 'text-[#2ED47A]', bar: 'bg-[#C6F135]' };

  const eoirHealth =
    weather === 'sandstorm' || weather === 'fog'
      ? { status: 'Obscured', pct: 35, color: 'text-[#F5A623]', bar: 'bg-[#F5A623]' }
      : sensorState === 'degraded_eoir'
      ? { status: 'Degraded', pct: 52, color: 'text-[#F5A623]', bar: 'bg-[#F5A623]' }
      : { status: 'Clear', pct: 95, color: 'text-[#2ED47A]', bar: 'bg-[#2ED47A]' };

  return (
    <div className="ops-glass-strong rounded-2xl p-3.5 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#C6F135]" />
          <span className="font-heading text-xs font-semibold text-white tracking-tight">
            Tactical Radar
          </span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-[#C6F135] border border-white/[0.08]">
          LIVE
        </span>
      </div>

      {/* Circular Brushed-Bezel Radar Scope */}
      <div className="flex justify-center py-0.5">
        <RadarSweepWidget
          contacts={contacts}
          selectedContactId={selectedContactId}
          onSelectContact={setSelectedContactId}
          size={170}
        />
      </div>

      {/* Health Meters */}
      <div className="space-y-2 text-[11px]">
        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[#8C919B] flex items-center gap-1.5">
              <Wifi className="w-3 h-3 text-[#C6F135]" /> 3D Radar
            </span>
            <span className={`font-medium font-mono text-[10px] ${radarHealth.color}`}>
              {radarHealth.status} · {radarHealth.pct}%
            </span>
          </div>
          <div className="w-full bg-white/[0.08] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${radarHealth.bar}`}
              style={{ width: `${radarHealth.pct}%` }}
            />
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[#8C919B] flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-[#F5A623]" /> EO/IR Thermal
            </span>
            <span className={`font-medium font-mono text-[10px] ${eoirHealth.color}`}>
              {eoirHealth.status} · {eoirHealth.pct}%
            </span>
          </div>
          <div className="w-full bg-white/[0.08] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${eoirHealth.bar}`}
              style={{ width: `${eoirHealth.pct}%` }}
            />
          </div>
        </div>

        {sensorState === 'jammed' && (
          <div className="px-2.5 py-2 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/30 text-[#F5B841] flex items-center gap-2 text-[10px]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Active EW jamming — verify via thermal EO/IR.</span>
          </div>
        )}
      </div>
    </div>
  );
}
