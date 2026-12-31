import React, { useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Eye,
  RadioTower,
  ShieldAlert,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '../common/Badge';

const CATEGORY_IMAGE = {
  hostile: './media/delta-wing.jpg',
  friendly: './media/mq9-reaper.jpg',
  benign: './media/cargo-drone.jpg',
  unknown: './media/matrice-quad.jpg',
};

const getEvalImage = (ev) => {
  const cs = (ev?.callsign || '').toLowerCase();
  if (cs.includes('fpv')) return './media/fpv-strike.jpg';
  if (cs.includes('hex')) return './media/hexacopter.jpg';
  if (cs.includes('civ') || cs.includes('med')) return './media/cargo-drone.jpg';
  if (cs.includes('mq') || cs.includes('sentry')) return './media/tethered-sentry.jpg';
  return CATEGORY_IMAGE[(ev?.trueCategory || '').toLowerCase()] || './media/matrice-quad.jpg';
};

const ROE_STEPS = [
  { id: 'monitor', label: 'Monitor', icon: Eye },
  { id: 'warn', label: 'Warn', icon: ShieldAlert },
  { id: 'escalate', label: 'RF Jam', icon: RadioTower },
  { id: 'engage', label: 'Engage', icon: Zap },
];

const normalizeStepIndex = (resp = '') => {
  const r = resp.toLowerCase();
  if (r.includes('engage') || r.includes('kinetic')) return 3;
  if (r.includes('jam') || r.includes('escalat')) return 2;
  if (r.includes('warn')) return 1;
  return 0;
};

export function DecisionTreeVisualizer({ contactEvaluations = [] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (contactEvaluations.length === 0) {
    return (
      <div className="ops-card rounded-[22px] p-10 text-center text-[#6D727D] text-xs font-mono">
        No contact decision trees recorded for this session.
      </div>
    );
  }

  const activeEval = contactEvaluations[selectedIdx] || contactEvaluations[0];
  const traineeStepIdx = normalizeStepIndex(activeEval.traineeResponse);

  const getStatusIcon = (status) => {
    if (status === 'optimal') return <CheckCircle2 className="w-4 h-4 text-[#2ED47A] shrink-0" />;
    if (status === 'critical_failure') return <XCircle className="w-4 h-4 text-[#FF6B70] shrink-0" />;
    return <AlertTriangle className="w-4 h-4 text-[#F5B841] shrink-0" />;
  };

  const getStatusStyle = (status) => {
    if (status === 'optimal') return 'bg-[#2ED47A]/[0.08] border-[#2ED47A]/30';
    if (status === 'critical_failure') return 'bg-[#E5484D]/[0.1] border-[#E5484D]/35';
    return 'bg-[#F5A623]/[0.08] border-[#F5A623]/30';
  };

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#C6F135]/15 border border-[#C6F135]/30 flex items-center justify-center text-[#C6F135]">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-white">
              Decision Path vs Optimal Doctrine
            </h3>
            <p className="text-[11px] text-[#8C919B]">
              Select any contact below to audit acquisition, classification, and ROE escalation
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[#C6F135] border border-white/[0.08] tabular-nums">
          {contactEvaluations.length} contacts audited
        </span>
      </div>

      {/* Real-Photo Contact Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {contactEvaluations.map((c, idx) => {
          const isSelected = selectedIdx === idx;
          const ptsColor =
            c.totalPoints >= 80
              ? 'text-[#C6F135]'
              : c.totalPoints >= 50
              ? 'text-[#F5B841]'
              : 'text-[#FF6B70]';

          return (
            <button
              key={c.contactId || idx}
              onClick={() => setSelectedIdx(idx)}
              className={`text-left rounded-2xl overflow-hidden border transition-all cursor-pointer group ${
                isSelected
                  ? 'border-[#C6F135] bg-[#191B20] shadow-lime-glow-sm'
                  : 'border-white/[0.08] bg-white/[0.025] hover:border-white/[0.18]'
              }`}
            >
              <div className="relative h-20 bg-[#0B0C0E] overflow-hidden">
                <img
                  src={getEvalImage(c)}
                  alt={c.callsign}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/90 via-transparent to-transparent" />
                <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#0B0C0E]/85 font-mono text-[9px] font-semibold tabular-nums ${ptsColor}`}>
                  {c.totalPoints} pts
                </span>
              </div>
              <div className="p-2.5">
                <div className={`font-mono text-[11px] font-semibold truncate ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                  {c.callsign || c.contactId}
                </div>
                <div className="text-[10px] text-[#8C919B] capitalize truncate">
                  {c.trueCategory} · {c.traineeResponse?.replace('_', ' ')}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Contact Hero + 4-Step Graduated ROE Ladder */}
      <div className="p-4 rounded-2xl bg-[#0E1014] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src={getEvalImage(activeEval)}
            alt={activeEval.callsign}
            className="w-16 h-12 rounded-xl object-cover bg-[#0B0C0E] border border-white/10 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-white">{activeEval.callsign}</span>
              <Badge category={activeEval.trueCategory} label={`Actual: ${activeEval.trueCategory}`} size="sm" dot />
              {activeEval.isGhost && (
                <span className="px-2 py-0.5 rounded-full bg-white/[0.07] text-[9px] font-mono text-[#B6BCC6]">
                  EW Ghost Track
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#8C919B] mt-1 font-mono">
              Classified: <span className="text-white uppercase font-semibold">{activeEval.traineeClass}</span>
              <span className="mx-2 text-[#5D626D]">·</span>
              Action: <span className="text-[#C6F135] uppercase font-semibold">{activeEval.traineeResponse?.replace('_', ' ')}</span>
            </div>
          </div>
        </div>

        {/* Visual Graduated ROE Ladder */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {ROE_STEPS.map((st, idx) => {
            const Icon = st.icon;
            const reached = idx <= traineeStepIdx;
            const isCurrent = idx === traineeStepIdx;
            return (
              <React.Fragment key={st.id}>
                <div
                  className={`h-8 px-2.5 rounded-xl border text-[10px] font-medium flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-[#C6F135] text-[#0B0C0E] border-[#C6F135] font-semibold'
                      : reached
                      ? 'bg-white/[0.08] text-white border-white/[0.14]'
                      : 'bg-white/[0.02] text-[#6D727D] border-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{st.label}</span>
                </div>
                {idx < ROE_STEPS.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-[#5D626D]" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Decision Tree Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Trainee Path */}
        <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
            <span className="font-heading text-xs font-semibold text-[#F5B841] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Your Decision Path
            </span>
            <span className="text-[10px] font-mono text-[#6D727D]">Recorded</span>
          </div>

          <div className="space-y-2.5">
            {(activeEval.traineeNodes || []).map((node, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${getStatusStyle(node.status)}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {getStatusIcon(node.status)}
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono uppercase text-[#8C919B]">{node.stage}</div>
                    <div className="text-xs font-medium text-white truncate">{node.action}</div>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-white shrink-0 tabular-nums">
                  {node.score > 0 ? `+${node.score}` : node.score}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Optimal Doctrine Path */}
        <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
            <span className="font-heading text-xs font-semibold text-[#2ED47A] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Optimal Doctrine Path
            </span>
            <span className="text-[10px] font-mono text-[#6D727D]">MoD Standard</span>
          </div>

          <div className="space-y-2.5">
            {(activeEval.optimalNodes || []).map((node, i) => (
              <div
                key={i}
                className="p-3 rounded-xl border bg-[#2ED47A]/[0.07] border-[#2ED47A]/25 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#2ED47A] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono uppercase text-[#8C919B]">{node.stage}</div>
                    <div className="text-xs font-medium text-white truncate">{node.action}</div>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#2ED47A] shrink-0 tabular-nums">
                  +{node.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Doctrine Feedback Callout */}
      <div className="p-4 rounded-2xl bg-[#C6F135]/[0.07] border border-[#C6F135]/25 flex items-start gap-3">
        <CheckCircle2 className="w-4 h-4 text-[#C6F135] shrink-0 mt-0.5" />
        <div>
          <div className="text-[11px] font-semibold text-[#C6F135] uppercase tracking-wider">
            Doctrine Assessment
          </div>
          <p className="text-xs text-[#F4F5F7] mt-1 leading-relaxed">
            {activeEval.feedbackNote || 'Review decision path timing and verify IFF transponder state before escalation.'}
          </p>
        </div>
      </div>
    </div>
  );
}
