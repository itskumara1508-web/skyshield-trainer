import React from 'react';
import { Target, Flag, AlertTriangle } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { Badge } from '../common/Badge';
import { DRONE_MEDIA } from '../../data/droneMedia';

const modelToMedia = (modelType) => {
  if (modelType === 'delta_wing') return DRONE_MEDIA.shahed_delta;
  if (modelType === 'fpv_racer') return DRONE_MEDIA.fpv_kamikaze;
  if (modelType === 'heavy_hexacopter') return DRONE_MEDIA.heavy_hexacopter;
  if (modelType === 'fixed_wing_recon') return DRONE_MEDIA.fixed_wing_recon;
  if (modelType === 'tethered_sentry') return DRONE_MEDIA.tethered_sentry;
  if (modelType === 'civilian_cargo') return DRONE_MEDIA.civilian_cargo;
  if (modelType === 'swarm_decoy') return DRONE_MEDIA.swarm_decoy;
  return DRONE_MEDIA.matrice_quad;
};

export function TrackListPanel() {
  const { contacts, selectedContactId, setSelectedContactId, flagDetected, classifyContact } = useSimulator();

  return (
    <div className="flex flex-col h-full ops-glass-strong rounded-2xl p-3.5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-[#C6F135]" />
          <span className="font-heading text-xs font-semibold text-white tracking-tight">
            Airspace Tracks
          </span>
          <span className="px-1.5 py-0.2 rounded-full bg-white/[0.07] text-[10px] font-mono text-[#8C919B] tabular-nums">
            {contacts.length}
          </span>
        </div>
        <span className="text-[9px] font-mono text-[#6D727D]">[TAB] Cycle</span>
      </div>

      {/* Scrollable Contact Cards */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {contacts.length === 0 ? (
          <div className="text-center py-10 text-[#6D727D] text-xs font-mono">
            Awaiting radar contacts...
          </div>
        ) : (
          contacts.map((c) => {
            const isSelected = c.id === selectedContactId;
            const isDropout = c.isDropout;
            const isNeutralized = c.neutralized;
            const media = modelToMedia(c.modelType);
            const conf = c.radarConfidence || 0;

            return (
              <div
                key={c.id}
                onClick={() => setSelectedContactId(c.id)}
                className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#191B20]/95 border-[#C6F135]/60 shadow-lime-glow-sm'
                    : 'bg-white/[0.03] border-white/[0.07] hover:border-white/[0.18]'
                } ${isDropout ? 'opacity-45 animate-pulse' : ''} ${
                  isNeutralized ? 'opacity-55 border-white/[0.05]' : ''
                }`}
              >
                {/* Top Row: Thumbnail + Callsign + Badge */}
                <div className="flex items-center gap-2.5 mb-2">
                  <img
                    src={media.image}
                    onError={(e) => {
                      e.currentTarget.src = media.fallbackImage;
                    }}
                    alt={c.callsign}
                    className="w-10 h-8 rounded-lg object-cover bg-[#0B0C0E] border border-white/[0.08] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-white truncate">
                        {c.callsign}
                      </span>
                      <Badge category={c.userCategory || 'unknown'} size="sm" dot />
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {c.isGhost && (
                        <span className="text-[9px] font-mono px-1.5 rounded bg-white/[0.06] text-[#8C919B]">
                          Ghost
                        </span>
                      )}
                      {isNeutralized && (
                        <span className="text-[9px] font-mono px-1.5 rounded bg-[#E5484D]/15 text-[#FF6B70]">
                          Neutralized
                        </span>
                      )}
                      {!isNeutralized && !c.isGhost && (
                        <span className="text-[10px] text-[#6D727D] truncate">
                          {media.shortName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Telemetry Row */}
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono mb-2">
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/70 border border-white/[0.05]">
                    <span className="text-[8px] text-[#6D727D] block">RNG</span>
                    <span className="text-white font-semibold tabular-nums">
                      {c.distance ? `${Math.round(c.distance)}m` : '--'}
                    </span>
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/70 border border-white/[0.05]">
                    <span className="text-[8px] text-[#6D727D] block">ALT</span>
                    <span className="text-white font-semibold tabular-nums">
                      {c.altitude ? `${Math.round(c.altitude)}m` : '--'}
                    </span>
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/70 border border-white/[0.05]">
                    <span className="text-[8px] text-[#6D727D] block">CONF</span>
                    <span
                      className={`font-semibold tabular-nums ${
                        conf > 70
                          ? 'text-[#C6F135]'
                          : conf > 40
                          ? 'text-[#F5A623]'
                          : 'text-[#E5484D]'
                      }`}
                    >
                      {conf}%
                    </span>
                  </div>
                </div>

                {/* Dropout Warning */}
                {isDropout && (
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F5B841] mb-2 px-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>Radar dropout · track lost</span>
                  </div>
                )}

                {/* Flag Button (matches [SPACE] hotkey) */}
                {!c.detected && !isNeutralized && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      flagDetected(c.id);
                    }}
                    className="w-full mb-2 py-1.5 px-2.5 rounded-lg bg-[#F5A623]/15 hover:bg-[#F5A623]/25 border border-[#F5A623]/40 text-[#F5B841] text-[10px] font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Flag className="w-3 h-3" />
                    <span>Flag Track [SPACE]</span>
                  </button>
                )}

                {/* Classification Pills */}
                {!isNeutralized && (
                  <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-white/[0.07]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        classifyContact(c.id, 'hostile');
                      }}
                      className={`py-1 rounded-lg text-[10px] font-medium transition-all border cursor-pointer ${
                        c.userCategory === 'hostile'
                          ? 'bg-[#E5484D] text-white border-[#E5484D]'
                          : 'bg-white/[0.03] text-[#FF6B70] border-white/[0.08] hover:border-[#E5484D]/50'
                      }`}
                    >
                      Hostile [1]
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        classifyContact(c.id, 'friendly');
                      }}
                      className={`py-1 rounded-lg text-[10px] font-medium transition-all border cursor-pointer ${
                        c.userCategory === 'friendly'
                          ? 'bg-[#2ED47A] text-[#0B0C0E] font-semibold border-[#2ED47A]'
                          : 'bg-white/[0.03] text-[#2ED47A] border-white/[0.08] hover:border-[#2ED47A]/50'
                      }`}
                    >
                      Friendly [2]
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        classifyContact(c.id, 'benign');
                      }}
                      className={`py-1 rounded-lg text-[10px] font-medium transition-all border cursor-pointer ${
                        c.userCategory === 'benign'
                          ? 'bg-[#56B4E9] text-[#0B0C0E] font-semibold border-[#56B4E9]'
                          : 'bg-white/[0.03] text-[#6EC2F2] border-white/[0.08] hover:border-[#56B4E9]/50'
                      }`}
                    >
                      Benign [3]
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
