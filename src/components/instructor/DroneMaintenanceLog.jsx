/**
 * SkyShield Ops - Drone Old Track History & Damaged Parts Replacement Tracker
 * Tracks every past flight, incident, damaged part, and lets instructors mark
 * parts as replaced or log new damage (persisted in localStorage).
 */

import React, { useState } from 'react';
import {
  Wrench,
  History,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  RefreshCw,
} from 'lucide-react';

export function DroneMaintenanceLog({
  drone,
  parts = [],
  history = [],
  onReplacePart,
  onLogDamage,
}) {
  const [newPartName, setNewPartName] = useState('');
  const [newDamageNote, setNewDamageNote] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const damagedCount = parts.filter((p) => p.status === 'Damaged').length;
  const wornCount = parts.filter((p) => p.status === 'Worn').length;

  const statusBadge = (status) => {
    if (status === 'Damaged') return 'bg-[#E5484D]/15 text-[#FF6B70] border-[#E5484D]/35';
    if (status === 'Worn') return 'bg-[#F5A623]/15 text-[#F5B841] border-[#F5A623]/35';
    if (status === 'Replaced') return 'bg-[#56B4E9]/15 text-[#6EC2F2] border-[#56B4E9]/35';
    return 'bg-[#2ED47A]/15 text-[#2ED47A] border-[#2ED47A]/35';
  };

  const handleSubmitDamage = (e) => {
    e.preventDefault();
    if (!newPartName.trim()) return;
    onLogDamage?.({
      id: `p-custom-${Date.now()}`,
      name: newPartName.trim(),
      sku: `LOG-${Math.floor(100 + Math.random() * 899)}`,
      health: 20,
      status: 'Damaged',
      damageNote: newDamageNote.trim() || 'Reported during post-flight inspection.',
      lastReplaced: 'Pending',
      cost: 'TBD',
    });
    setNewPartName('');
    setNewDamageNote('');
    setShowAddForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT 7 COLS: DAMAGED PARTS & REPLACEMENT MANAGER */}
      <div className="lg:col-span-7 ops-card rounded-[22px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E5484D]/15 border border-[#E5484D]/30 flex items-center justify-center text-[#FF6B70]">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-semibold text-white">
                Damaged Parts &amp; Replacements
              </h3>
              <p className="text-[11px] text-[#8C919B]">
                {damagedCount} damaged · {wornCount} worn · {parts.length} tracked components
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[11px] font-medium text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C6F135]" />
            <span>Report Damage</span>
          </button>
        </div>

        {/* Inline Report Damage Form */}
        {showAddForm && (
          <form
            onSubmit={handleSubmitDamage}
            className="p-4 rounded-2xl bg-[#0E1014] border border-[#E5484D]/35 space-y-3"
          >
            <div className="text-xs font-semibold text-white">Log New Damaged Component</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                placeholder="Part name (e.g. Rear Motor #3)"
                className="h-9 px-3 rounded-xl bg-[#14161A] border border-white/[0.1] text-xs text-white outline-none focus:border-[#C6F135]/50"
                required
              />
              <input
                value={newDamageNote}
                onChange={(e) => setNewDamageNote(e.target.value)}
                placeholder="What happened / damage details"
                className="h-9 px-3 rounded-xl bg-[#14161A] border border-white/[0.1] text-xs text-white outline-none focus:border-[#C6F135]/50"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="h-8 px-3 rounded-lg text-xs text-[#8C919B] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="h-8 px-3.5 rounded-lg ops-lime-btn text-xs cursor-pointer">
                Add to Log
              </button>
            </div>
          </form>
        )}

        {/* Parts List */}
        <div className="space-y-3">
          {parts.map((part) => {
            const barColor =
              part.health >= 80 ? 'bg-[#2ED47A]' : part.health >= 50 ? 'bg-[#F5A623]' : 'bg-[#E5484D]';
            const needsAction = part.status === 'Damaged' || part.status === 'Worn';

            return (
              <div
                key={part.id}
                className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-xs font-semibold text-white">
                        {part.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-medium ${statusBadge(part.status)}`}>
                        {part.status}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#6D727D] mt-0.5">
                      SKU {part.sku} · Cost {part.cost} · Last replaced: {part.lastReplaced}
                    </div>
                  </div>

                  {needsAction ? (
                    <button
                      onClick={() => onReplacePart?.(part.id)}
                      className="h-8 px-3 rounded-xl ops-lime-btn text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Mark Replaced</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#2ED47A]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
                    </span>
                  )}
                </div>

                {/* Condition Meter */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#8C919B]">Component Health</span>
                    <span className="text-white tabular-nums font-semibold">{part.health}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${part.health}%` }} />
                  </div>
                </div>

                <p className="text-[11px] text-[#B6BCC6] leading-relaxed">{part.damageNote}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT 5 COLS: OLD TRACK / FLIGHT HISTORY */}
      <div className="lg:col-span-5 ops-card rounded-[22px] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#C6F135]/15 border border-[#C6F135]/30 flex items-center justify-center text-[#C6F135]">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-semibold text-white">
                Old Flight Track Log
              </h3>
              <p className="text-[11px] text-[#8C919B]">
                {drone.flightHours} hrs · {drone.totalSorties} past sorties
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#C6F135]">{drone.callsign}</span>
        </div>

        <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {history.map((h) => {
            const Icon =
              h.outcome === 'Damaged'
                ? XCircle
                : h.outcome === 'Repaired'
                ? AlertTriangle
                : CheckCircle2;
            const iconCol =
              h.outcome === 'Damaged'
                ? 'text-[#FF6B70]'
                : h.outcome === 'Repaired'
                ? 'text-[#F5B841]'
                : 'text-[#2ED47A]';

            return (
              <div
                key={h.id}
                className="p-3.5 rounded-2xl bg-white/[0.025] border border-white/[0.07] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-white flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 ${iconCol}`} />
                    {h.id}
                  </span>
                  <span className="text-[10px] font-mono text-[#8C919B]">{h.date}</span>
                </div>
                <div className="text-xs font-medium text-[#D8DCE3]">{h.sector}</div>
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/80 text-[#8C919B]">
                    {h.duration}
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/80 text-[#C6F135]">
                    {h.distance}
                  </div>
                  <div className="px-2 py-1 rounded-lg bg-[#0B0C0E]/80 text-white">
                    {h.maxAlt}
                  </div>
                </div>
                <div className="text-[11px] text-[#A3A8B3] leading-relaxed">
                  {h.note}
                </div>
                <div className="text-[10px] font-mono text-[#6D727D]">
                  Pilot: {h.pilot}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
