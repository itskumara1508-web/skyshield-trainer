import React from 'react';
import { Eye, ShieldAlert, RadioTower, Crosshair, Zap } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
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

export function ResponseControlPanel() {
  const { contacts, selectedContactId, executeResponse } = useSimulator();

  const selectedContact = contacts.find((c) => c.id === selectedContactId);
  const isNeutralized = selectedContact?.neutralized;
  const media = selectedContact ? modelToMedia(selectedContact.modelType) : null;

  return (
    <div className="ops-glass-strong rounded-2xl p-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 w-full">
      {/* Left: Selected Target Info */}
      <div className="flex items-center gap-3 min-w-0">
        {selectedContact && media ? (
          <>
            <img
              src={media.image}
              onError={(e) => {
                e.currentTarget.src = media.fallbackImage;
              }}
              alt={selectedContact.callsign}
              className="w-12 h-9 rounded-xl object-cover bg-[#0B0C0E] border border-white/[0.1] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-white truncate">
                  {selectedContact.callsign}
                </span>
                <span className="text-[10px] font-mono text-[#C6F135] tabular-nums">
                  {selectedContact.distance ? `${Math.round(selectedContact.distance)}m` : '--'}
                </span>
              </div>
              <div className="text-[10px] text-[#8C919B] truncate">
                {isNeutralized
                  ? 'Neutralized · Safeties locked'
                  : selectedContact.userResponse
                  ? `Active ROE: ${selectedContact.userResponse.replace('_', ' ')}`
                  : 'Select ROE action'}
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-[#8C919B] px-1">
            <Crosshair className="w-4 h-4 text-[#C6F135]" />
            <span>Click a 3D drone or track to unlock ROE controls</span>
          </div>
        )}
      </div>

      {/* Right: 4 Graduated ROE Action Buttons */}
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <button
          disabled={!selectedContact || isNeutralized}
          onClick={() => selectedContact && executeResponse(selectedContact.id, 'monitor')}
          className={`h-9 px-3 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            selectedContact?.userResponse === 'monitor'
              ? 'bg-[#F4F5F7] text-[#0B0C0E] border-[#F4F5F7] font-semibold'
              : 'bg-white/[0.045] hover:bg-white/[0.09] border-white/[0.09] text-[#D8DCE3]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Monitor</span>
          <span className="text-[9px] font-mono opacity-60">M</span>
        </button>

        <button
          disabled={!selectedContact || isNeutralized}
          onClick={() => selectedContact && executeResponse(selectedContact.id, 'warn')}
          className={`h-9 px-3 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            selectedContact?.userResponse === 'warn'
              ? 'bg-[#F5A623] text-[#0B0C0E] border-[#F5A623] font-semibold'
              : 'bg-white/[0.045] hover:bg-[#F5A623]/15 border-white/[0.09] hover:border-[#F5A623]/40 text-[#F5B841]'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Warn</span>
          <span className="text-[9px] font-mono opacity-70">W</span>
        </button>

        <button
          disabled={!selectedContact || isNeutralized}
          onClick={() => selectedContact && executeResponse(selectedContact.id, 'escalate')}
          className={`h-9 px-3 rounded-xl border text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            selectedContact?.userResponse === 'escalate'
              ? 'bg-[#F5A623]/25 text-[#F5B841] border-[#F5A623] font-semibold'
              : 'bg-white/[0.045] hover:bg-[#F5A623]/15 border-white/[0.09] hover:border-[#F5A623]/40 text-[#D8DCE3]'
          }`}
        >
          <RadioTower className="w-3.5 h-3.5 text-[#F5A623]" />
          <span>RF Jam</span>
          <span className="text-[9px] font-mono opacity-60">J</span>
        </button>

        <button
          disabled={!selectedContact || isNeutralized}
          onClick={() => selectedContact && executeResponse(selectedContact.id, 'engage')}
          className="h-9 px-4 rounded-xl ops-lime-btn text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Engage</span>
          <span className="text-[9px] font-mono opacity-70">E</span>
        </button>
      </div>
    </div>
  );
}
