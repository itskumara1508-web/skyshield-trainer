import React, { useState } from 'react';
import { Search, Download, ChevronRight } from 'lucide-react';
import { exportTraineeRosterCSV } from './ReportExporter';

export function TraineeRosterTable({ trainees = [], onSelectTrainee = () => {} }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUnit, setFilterUnit] = useState('ALL');

  const filtered = trainees.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      t.name.toLowerCase().includes(q) ||
      t.rank.toLowerCase().includes(q) ||
      t.unit.toLowerCase().includes(q);
    const matchesUnit =
      filterUnit === 'ALL' || t.service.toLowerCase().includes(filterUnit.toLowerCase());
    return matchesSearch && matchesUnit;
  });

  return (
    <div className="ops-card rounded-[22px] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div>
          <h3 className="font-heading text-sm font-semibold text-white">
            Unit Trainee Roster ({trainees.length})
          </h3>
          <p className="text-[11px] text-[#8C919B] mt-0.5">
            Officer readiness logs across Army, Air Force, and Navy commands
          </p>
        </div>

        <button
          onClick={() => exportTraineeRosterCSV(trainees)}
          className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-[#D8DCE3] flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#C6F135]" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6D727D]" />
          <input
            type="text"
            placeholder="Search by rank, name, or unit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-8 pr-3 rounded-full bg-white/[0.04] border border-white/[0.08] focus:border-[#C6F135]/50 text-xs text-white placeholder:text-[#6D727D] outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.07]">
          {['ALL', 'Army', 'Air Force', 'Navy'].map((unit) => (
            <button
              key={unit}
              onClick={() => setFilterUnit(unit)}
              className={`h-7 px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                filterUnit === unit
                  ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                  : 'text-[#8C919B] hover:text-white'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.07] text-[#6D727D] text-[10px] font-mono uppercase">
              <th className="pb-2.5 px-3">Trainee</th>
              <th className="pb-2.5 px-3">Unit</th>
              <th className="pb-2.5 px-3 text-center">Sorties</th>
              <th className="pb-2.5 px-3 text-center">Avg Score</th>
              <th className="pb-2.5 px-3 text-center">Latency</th>
              <th className="pb-2.5 px-3 text-center">Status</th>
              <th className="pb-2.5 px-3 text-right">Dossier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="py-3 px-3">
                  <div className="font-medium text-white">{t.name}</div>
                  <div className="text-[10px] font-mono text-[#6D727D]">{t.rank} · {t.id}</div>
                </td>
                <td className="py-3 px-3">
                  <div className="text-[#D8DCE3]">{t.unit}</div>
                  <div className="text-[10px] text-[#6D727D]">{t.service}</div>
                </td>
                <td className="py-3 px-3 text-center font-mono text-[#C6F135] tabular-nums">
                  {t.completedSessions}
                </td>
                <td className="py-3 px-3 text-center font-mono font-semibold tabular-nums">
                  <span
                    className={
                      t.avgScore >= 85
                        ? 'text-[#2ED47A]'
                        : t.avgScore >= 70
                        ? 'text-[#C6F135]'
                        : 'text-[#F5B841]'
                    }
                  >
                    {t.avgScore}%
                  </span>
                </td>
                <td className="py-3 px-3 text-center font-mono text-[#B6BCC6] tabular-nums">
                  {t.avgDetectionTime}s
                </td>
                <td className="py-3 px-3 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${
                      t.qualificationStatus === 'INSTRUCTOR_CERTIFIED'
                        ? 'bg-[#C6F135]/15 text-[#C6F135] border-[#C6F135]/35'
                        : t.qualificationStatus === 'QUALIFIED_COMBAT_READY'
                        ? 'bg-[#2ED47A]/15 text-[#2ED47A] border-[#2ED47A]/35'
                        : 'bg-[#F5A623]/15 text-[#F5B841] border-[#F5A623]/35'
                    }`}
                  >
                    {t.qualificationStatus === 'QUALIFIED_COMBAT_READY'
                      ? 'Ready'
                      : t.qualificationStatus === 'INSTRUCTOR_CERTIFIED'
                      ? 'Instructor'
                      : 'Provisional'}
                  </span>
                </td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={() => onSelectTrainee(t)}
                    className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-[#C6F135] text-[#8C919B] hover:text-[#0B0C0E] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
