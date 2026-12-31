/**
 * SkyShield Ops - Redesigned Instructor Portal
 * Features:
 *   - 4-card Readiness KPI Strip
 *   - Segmented Tabs: Overview | Remotes & Controls | Fleet Track & Parts | Personnel | Scenarios
 *   - Distinct REAL Drone Remote Controller photo + interactive button guide for each drone
 *   - Old Flight Track History & interactive Damaged Parts Replacement Tracker (localStorage)
 *   - Modernized Officer Roster & Scenario Manager
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  RefreshCw,
  Trash2,
  Edit,
  Radio,
  Wrench,
  Award,
  Clock,
  CheckCircle2,
  Gamepad2,
} from 'lucide-react';
import { dataLayer } from '../data/dataLayer';
import { DRONE_MAINTENANCE_FLEET } from '../data/droneFleetMaintenance';
import { TraineeRosterTable } from '../components/instructor/TraineeRosterTable';
import { ScenarioEditorModal } from '../components/instructor/ScenarioEditorModal';
import { DroneRemoteConsole } from '../components/instructor/DroneRemoteConsole';
import { DroneMaintenanceLog } from '../components/instructor/DroneMaintenanceLog';

const MAINT_STORAGE_KEY = 'skyshield_fleet_maintenance_v1';

const loadInitialFleetState = () => {
  try {
    const saved = localStorage.getItem(MAINT_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  const map = {};
  DRONE_MAINTENANCE_FLEET.forEach((d) => {
    map[d.id] = {
      parts: d.parts,
      history: d.trackHistory,
    };
  });
  return map;
};

export function InstructorPage() {
  const [activeTab, setActiveTab] = useState('remotes'); // 'remotes' | 'maintenance' | 'roster' | 'scenarios'
  const [trainees, setTrainees] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingScenario, setEditingScenario] = useState(null);

  const [selectedDroneId, setSelectedDroneId] = useState(DRONE_MAINTENANCE_FLEET[0].id);
  const [fleetState, setFleetState] = useState(loadInitialFleetState);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadAll = async () => {
    setTrainees(await dataLayer.getTrainees());
    setScenarios(await dataLayer.getScenarios());
    setAnalytics(await dataLayer.getUnitAnalytics());
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MAINT_STORAGE_KEY, JSON.stringify(fleetState));
    } catch {}
  }, [fleetState]);

  const activeDrone =
    DRONE_MAINTENANCE_FLEET.find((d) => d.id === selectedDroneId) || DRONE_MAINTENANCE_FLEET[0];
  const activeRecords = fleetState[activeDrone.id] || {
    parts: activeDrone.parts,
    history: activeDrone.trackHistory,
  };

  const handleReplacePart = (partId) => {
    const today = new Date().toISOString().split('T')[0];
    setFleetState((prev) => {
      const curr = prev[activeDrone.id] || { parts: activeDrone.parts, history: activeDrone.trackHistory };
      const targetPart = curr.parts.find((p) => p.id === partId);
      const updatedParts = curr.parts.map((p) =>
        p.id === partId
          ? {
              ...p,
              health: 100,
              status: 'Replaced',
              lastReplaced: today,
              damageNote: `Replaced & recalibrated on ${today}. Passed post-maintenance bench test.`,
            }
          : p
      );
      const newTrack = {
        id: `MNT-${Math.floor(1000 + Math.random() * 8999)}`,
        date: today,
        pilot: 'Instructor Maintenance Bay',
        sector: 'Hangar Workshop',
        duration: 'Bench Test',
        distance: 'N/A',
        maxAlt: '0 m',
        outcome: 'Repaired',
        note: `Replaced component: ${targetPart?.name || partId}. Health restored to 100%.`,
      };
      return {
        ...prev,
        [activeDrone.id]: {
          parts: updatedParts,
          history: [newTrack, ...curr.history],
        },
      };
    });
    showToast('Part marked replaced & logged to flight history');
  };

  const handleLogDamage = (newPart) => {
    const today = new Date().toISOString().split('T')[0];
    setFleetState((prev) => {
      const curr = prev[activeDrone.id] || { parts: activeDrone.parts, history: activeDrone.trackHistory };
      const newTrack = {
        id: `DMG-${Math.floor(1000 + Math.random() * 8999)}`,
        date: today,
        pilot: 'Post-Flight Inspection',
        sector: 'Line Maintenance',
        duration: 'Inspection',
        distance: 'N/A',
        maxAlt: '0 m',
        outcome: 'Damaged',
        note: `New damage logged: ${newPart.name} — ${newPart.damageNote}`,
      };
      return {
        ...prev,
        [activeDrone.id]: {
          parts: [newPart, ...curr.parts],
          history: [newTrack, ...curr.history],
        },
      };
    });
    showToast(`Damage logged: ${newPart.name}`);
  };

  const handleSaveScenario = async (scenario) => {
    await dataLayer.saveScenario(scenario);
    await loadAll();
    showToast('Scenario saved');
  };

  const handleDeleteScenario = async (id) => {
    await dataLayer.deleteScenario(id);
    await loadAll();
    showToast('Scenario deleted');
  };

  const handleResetDefaults = async () => {
    await dataLayer.resetToDefaults();
    localStorage.removeItem(MAINT_STORAGE_KEY);
    setFleetState(loadInitialFleetState());
    await loadAll();
    showToast('Demo data restored');
  };

  const totalDamagedParts = DRONE_MAINTENANCE_FLEET.reduce((acc, d) => {
    const rec = fleetState[d.id]?.parts || d.parts;
    return acc + rec.filter((p) => p.status === 'Damaged').length;
  }, 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-7 py-5 space-y-5 animate-fade-in">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl ops-glass-strong border border-[#C6F135]/40 text-xs text-white flex items-center gap-2 shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-[#C6F135]" />
          <span>{toast}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-heading font-semibold text-white tracking-tight">
            Instructor Command Portal
          </h1>
          <p className="text-xs text-[#8C919B] mt-0.5">
            Unique drone remotes &amp; controls, old flight track logs, damaged parts replacement, and officer roster.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-full ops-glass gap-0.5 overflow-x-auto">
            {[
              { id: 'remotes', label: 'Remotes', icon: Gamepad2 },
              { id: 'maintenance', label: 'Track & Parts', icon: Wrench },
              { id: 'roster', label: 'Personnel', icon: Users },
              { id: 'scenarios', label: 'Scenarios', icon: Radio },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`h-8 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold'
                      : 'text-[#9BA1AC] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleResetDefaults}
            title="Reset demo data"
            className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-[#9BA1AC] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              setEditingScenario(null);
              setIsEditorOpen(true);
            }}
            className="h-9 px-4 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Scenario</span>
          </button>
        </div>
      </div>

      {/* 4-CARD SUMMARY KPI STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Course Personnel', val: analytics?.totalTrainees ?? trainees.length, sub: 'Tracked officers', icon: Users, color: 'text-white' },
          { label: 'Combat Ready Rate', val: `${analytics?.readinessRate ?? 92}%`, sub: `${analytics?.combatReadyCount ?? 4} certified`, icon: Award, color: 'text-[#2ED47A]' },
          { label: 'Avg Reaction Time', val: `${analytics?.avgDetection ?? 3.4}s`, sub: 'Target < 4.0s', icon: Clock, color: 'text-[#C6F135]' },
          { label: 'Damaged Parts Open', val: totalDamagedParts, sub: 'Across 4 airframes', icon: Wrench, color: totalDamagedParts > 0 ? 'text-[#FF6B70]' : 'text-[#2ED47A]' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="ops-card rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#8C919B]">
                <span>{k.label}</span>
                <Icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <div className={`text-2xl font-heading font-semibold tabular-nums ${k.color}`}>
                {k.val}
              </div>
              <div className="text-[10px] font-mono text-[#6D727D]">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* DRONE + REMOTE FLEET SELECTOR (Shown on Remotes & Maintenance Tabs) */}
      {(activeTab === 'remotes' || activeTab === 'maintenance') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {DRONE_MAINTENANCE_FLEET.map((drone) => {
            const isSelected = drone.id === activeDrone.id;
            const dParts = fleetState[drone.id]?.parts || drone.parts;
            const dmg = dParts.filter((p) => p.status === 'Damaged').length;

            return (
              <button
                key={drone.id}
                onClick={() => setSelectedDroneId(drone.id)}
                className={`text-left rounded-2xl overflow-hidden border transition-all cursor-pointer group ${
                  isSelected
                    ? 'border-[#C6F135] bg-[#16191D] shadow-lime-glow-sm'
                    : 'border-white/[0.08] bg-[#14161A] hover:border-white/25'
                }`}
              >
                {/* Dual Thumbnail Split: Drone + Its UNIQUE Remote */}
                <div className="grid grid-cols-2 h-24 bg-[#0B0C0E] gap-px">
                  <div className="relative overflow-hidden">
                    <img
                      src={drone.image}
                      alt={drone.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 left-1.5 text-[8px] font-mono px-1.5 py-0.2 rounded bg-black/75 text-white">
                      DRONE
                    </span>
                  </div>
                  <div className="relative overflow-hidden">
                    <img
                      src={drone.remote.image}
                      alt={drone.remote.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 left-1.5 text-[8px] font-mono px-1.5 py-0.2 rounded bg-black/75 text-[#C6F135]">
                      REMOTE
                    </span>
                  </div>
                </div>

                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-[11px] font-semibold ${isSelected ? 'text-[#C6F135]' : 'text-white'}`}>
                      {drone.callsign}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${
                        dmg > 0
                          ? 'bg-[#E5484D]/15 text-[#FF6B70] border-[#E5484D]/35'
                          : 'bg-[#2ED47A]/15 text-[#2ED47A] border-[#2ED47A]/35'
                      }`}
                    >
                      {dmg > 0 ? `${dmg} damaged` : 'All OK'}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#D8DCE3] truncate">{drone.name}</div>
                  <div className="text-[10px] text-[#8C919B] truncate">{drone.remote.name}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB CONTENT */}
      {activeTab === 'remotes' && (
        <DroneRemoteConsole key={activeDrone.id} drone={activeDrone} />
      )}

      {activeTab === 'maintenance' && (
        <DroneMaintenanceLog
          drone={activeDrone}
          parts={activeRecords.parts}
          history={activeRecords.history}
          onReplacePart={handleReplacePart}
          onLogDamage={handleLogDamage}
        />
      )}

      {activeTab === 'roster' && (
        <TraineeRosterTable
          trainees={trainees}
          onSelectTrainee={(t) =>
            showToast(`${t.rank} ${t.name} · Avg Score ${t.avgScore}%`)
          }
        />
      )}

      {activeTab === 'scenarios' && (
        <div className="ops-card rounded-[22px] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#C6F135]" />
              <h3 className="font-heading text-sm font-semibold text-white">
                Scripted Scenarios ({scenarios.length})
              </h3>
            </div>
            <button
              onClick={() => {
                setEditingScenario(null);
                setIsEditorOpen(true);
              }}
              className="h-8 px-3 rounded-xl ops-lime-btn text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {scenarios.map((sc) => (
              <div
                key={sc.id}
                className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] hover:border-white/[0.18] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-semibold text-white truncate">
                      {sc.name}
                    </span>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#C6F135]/12 text-[#C6F135] border border-[#C6F135]/30 shrink-0">
                      {sc.swarmSize || (sc.contacts || []).length} UAV
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#8C919B]">{sc.location}</div>
                  <p className="text-xs text-[#A3A8B3] line-clamp-2">{sc.description}</p>
                </div>

                <div className="pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#6D727D]">SEED {sc.seed}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingScenario(sc);
                        setIsEditorOpen(true);
                      }}
                      className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] text-[#C6F135] flex items-center justify-center cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteScenario(sc.id)}
                      className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-[#E5484D]/20 text-[#FF6B70] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isEditorOpen && (
        <ScenarioEditorModal
          initialScenario={editingScenario}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveScenario}
        />
      )}
    </div>
  );
}
