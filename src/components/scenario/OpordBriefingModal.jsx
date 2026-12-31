import React, { useState } from 'react';
import { X, Copy, Check, FileText, Shield } from 'lucide-react';

export function OpordBriefingModal({ scenario, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!scenario) return null;

  const contacts = scenario.contacts || scenario.threats || [];
  const hostileCount = contacts.filter((c) => (c.type || c.threatCategory) === 'hostile').length;
  const friendlyCount = contacts.filter((c) => (c.type || c.threatCategory) === 'friendly').length;
  const benignCount = contacts.filter((c) => (c.type || c.threatCategory) === 'benign').length;

  const opordText = `DSSC / SKYSHIELD OPERATIONAL ORDER — ${scenario.name}
REF: DSSC/CUAS/2026/OP-${scenario.seed || 'STD'}
LOCATION: ${scenario.location || 'Forward Defence Sector'}
TERRAIN: ${scenario.environment?.terrain?.toUpperCase() || 'URBAN'} | WEATHER: ${scenario.environment?.weather?.toUpperCase() || 'CLEAR'}
CONTACTS: ${contacts.length} total (${hostileCount} Hostile, ${friendlyCount} Friendly, ${benignCount} Benign)

MISSION:
${scenario.tacticalObjective || scenario.description}

RULES OF ENGAGEMENT:
${(scenario.roeRules || [
  'Positive identification required before kinetic engagement',
  'Hold fire on civilian and friendly transponders',
  'Hostiles inside inner perimeter authorized for intercept',
]).map((r, i) => `${i + 1}. ${r}`).join('\n')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(opordText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="ops-glass-strong rounded-[24px] w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden border border-white/15">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#C6F135]/15 border border-[#C6F135]/35 flex items-center justify-center text-[#C6F135]">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#C6F135] uppercase tracking-wider block">
                Operation Order (OPORD)
              </span>
              <h3 className="font-heading text-sm font-semibold text-white">
                {scenario.name} · {scenario.seed}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#2ED47A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#D8DCE3] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          <div className="p-3.5 rounded-xl bg-[#C6F135]/[0.08] border border-[#C6F135]/25 flex items-center justify-between">
            <span className="flex items-center gap-2 text-white font-medium">
              <Shield className="w-4 h-4 text-[#C6F135]" />
              DSSC Air Defence Sortie Directive
            </span>
            <span className="text-[10px] font-mono text-[#C6F135]">SEED {scenario.seed}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            {[
              ['Location', scenario.location || 'Forward Sector'],
              ['Environment', `${scenario.environment?.terrain || 'urban'} · ${scenario.environment?.weather || 'clear'}`],
              ['Sensors', scenario.sensorState?.mode || 'nominal'],
              ['Contacts', `${contacts.length} (${hostileCount} H / ${benignCount} C)`],
            ].map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="text-[10px] text-[#6D727D]">{k}</div>
                <div className="text-white font-semibold mt-1 truncate">{v}</div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#C6F135] uppercase tracking-wider">Mission Objective</div>
            <p className="text-[#D8DCE3] leading-relaxed">{scenario.tacticalObjective || scenario.description}</p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#F5B841] uppercase tracking-wider">Rules of Engagement</div>
            <ul className="space-y-1.5">
              {(scenario.roeRules || [
                'Positive optical/RF identification required before kinetic escalation',
                'Hold fire on civilian transits and friendly assets',
                'Hostiles penetrating inner ring authorized for intercept',
              ]).map((r, idx) => (
                <li key={idx} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-[#D8DCE3]">
                  <span className="text-[#C6F135] font-mono mr-2">0{idx + 1}</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-white/[0.08] flex items-center justify-between text-xs">
          <span className="text-[#6D727D] font-mono">SkyShield Ops · MoD DSSC</span>
          <button onClick={onClose} className="h-9 px-4 rounded-xl ops-lime-btn text-xs cursor-pointer">
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
}
