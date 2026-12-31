/**
 * SkyShield Ops - Haulix-Style Application Shell
 * Features thin vertical left icon rail, compact top KPI ticker bar,
 * pill search input, notifications dot, and officer profile control.
 */

import React, { useState, useEffect } from 'react';
import {
  LayoutGrid,
  Plane,
  Crosshair,
  Radio,
  BarChart3,
  BookOpen,
  Users,
  Settings,
  Award,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  LogIn,
  Volume2,
  VolumeX,
  User,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useSimulator } from '../../context/SimulatorContext';

export function AppShell({ activeTab, onTabChange, children }) {
  const { currentUser, isAuthenticated, logout, openLoginModal } = useAuth();
  const { soundEnabled, toggleSound } = useSettings();
  const { missionState, simTime } = useSimulator();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'Asia/Kolkata',
        })
      );
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const primaryNav = [
    { id: 'landing', label: 'Operations', icon: LayoutGrid },
    { id: 'drone', label: 'Drone Fleet', icon: Plane },
    { id: 'simulator', label: '3D Simulator', icon: Crosshair, live: missionState === 'running' },
    { id: 'builder', label: 'Scenarios', icon: Radio },
    { id: 'intel', label: 'Threat Intel', icon: BookOpen },
    { id: 'aar', label: 'AAR Analytics', icon: BarChart3 },
    { id: 'scoring', label: 'ROE Scoring', icon: Award },
    { id: 'instructor', label: 'Instructor', icon: Users },
  ];

  const handleQuickSearch = (e) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      if (q.includes('sim') || q.includes('radar')) onTabChange('simulator');
      else if (q.includes('intel') || q.includes('threat')) onTabChange('intel');
      else if (q.includes('aar') || q.includes('score') || q.includes('report')) onTabChange('aar');
      else if (q.includes('scen') || q.includes('build')) onTabChange('builder');
      else onTabChange('drone');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F4F5F7] flex">
      {/* LEFT THIN ICON RAIL (Desktop) */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-[62px] bg-[#101114]/95 backdrop-blur-xl border-r border-white/[0.07] z-50 flex-col items-center py-4 justify-between">
        {/* Top Brand Mark */}
        <div className="flex flex-col items-center gap-5 w-full">
          <button
            onClick={() => onTabChange('landing')}
            title="SkyShield Operations"
            className="w-9 h-9 rounded-xl bg-[#C6F135] text-[#0B0C0E] flex items-center justify-center font-heading font-bold shadow-lime-glow-sm hover:scale-105 transition-transform cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 19 21 12 17 5 21 12 2" />
            </svg>
          </button>

          <div className="w-6 h-px bg-white/[0.08]" />

          {/* Main Rail Icons */}
          <nav className="flex flex-col items-center gap-1.5 w-full px-2">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id ||
                (item.id === 'landing' && activeTab === 'dashboard');
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  title={item.label}
                  className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-[#F4F5F7] text-[#0B0C0E] shadow-lg'
                      : 'text-[#8C919B] hover:text-[#F4F5F7] hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
                  {item.live && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C6F135] ring-2 ring-[#101114] animate-pulse" />
                  )}
                  {/* Tooltip */}
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-14 px-2.5 py-1 rounded-lg bg-[#1A1C22] border border-white/10 text-[11px] font-medium text-white whitespace-nowrap shadow-xl z-50">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Icons */}
        <div className="flex flex-col items-center gap-1.5 w-full px-2">
          <button
            onClick={toggleSound}
            title={soundEnabled ? 'Mute audio' : 'Unmute audio'}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#8C919B] hover:text-[#C6F135] hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-[18px] h-[18px]" /> : <VolumeX className="w-[18px] h-[18px]" />}
          </button>
          <button
            onClick={() => onTabChange('settings')}
            title="Station Settings"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#F4F5F7] text-[#0B0C0E]'
                : 'text-[#8C919B] hover:text-[#F4F5F7] hover:bg-white/[0.06]'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-[62px]">
        {/* TOP COMPACT GLOBAL STATUS BAR */}
        <header className="sticky top-0 z-40 h-[56px] bg-[#0B0C0E]/82 backdrop-blur-xl border-b border-white/[0.07] px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Brand + Live KPI Ticker Chips */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => onTabChange('landing')}
              className="flex items-center gap-2 md:hidden cursor-pointer shrink-0"
            >
              <div className="w-7 h-7 rounded-lg bg-[#C6F135] text-[#0B0C0E] flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                  <polygon points="12 2 19 21 12 17 5 21 12 2" />
                </svg>
              </div>
              <span className="font-heading font-semibold text-sm tracking-tight text-white">SkyShield</span>
            </button>

            <div className="hidden lg:flex items-center gap-3 text-[11px] font-medium text-[#8C919B] tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#F4F5F7]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C6F135] animate-pulse" />
                Active: <strong className="text-white font-semibold">6/8</strong>
              </span>
              <span className="h-3.5 w-px bg-white/10" />
              <span>
                Airborne: <strong className="text-white font-semibold">4</strong>
              </span>
              <span className="h-3.5 w-px bg-white/10" />
              <span>
                Alerts: <strong className="text-[#F5A623] font-semibold">2</strong>
              </span>
              <span className="h-3.5 w-px bg-white/10" />
              <span>
                IFF Acc: <strong className="text-[#2ED47A] font-semibold">96.4%</strong>
              </span>
              <span className="h-3.5 w-px bg-white/10" />
              <span>
                Ready: <strong className="text-white font-semibold">94.2%</strong>
              </span>
              {missionState === 'running' && (
                <>
                  <span className="h-3.5 w-px bg-white/10" />
                  <span className="inline-flex items-center gap-1 text-[#C6F135]">
                    <Activity className="w-3 h-3" /> T+{simTime.toFixed(1)}s
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Pill Search + Clock + Notification + Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 text-[#6D727D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleQuickSearch}
                placeholder="Search drones, tracks or sectors..."
                className="w-56 xl:w-64 h-8 pl-8 pr-3 rounded-full bg-white/[0.045] border border-white/[0.08] focus:border-[#C6F135]/50 text-xs text-[#F4F5F7] placeholder:text-[#6D727D] outline-none transition-colors"
              />
            </div>

            <span className="hidden xl:inline-block text-[11px] font-mono text-[#8C919B] px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] tabular-nums">
              {clock} IST
            </span>

            <button
              onClick={() => onTabChange('intel')}
              title="Airspace alerts & intel"
              className="relative w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#8C919B] hover:text-white transition-colors cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#C6F135]" />
            </button>

            {isAuthenticated && currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu((v) => !v)}
                  className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-full bg-white/[0.05] border border-white/[0.09] hover:border-white/20 transition-colors cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#C6F135] to-[#6D8A14] text-[#0B0C0E] font-bold text-[10px] flex items-center justify-center">
                    {currentUser.name?.split(' ').map((n) => n[0]).slice(0, 2).join('') || 'OP'}
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-[#F4F5F7] max-w-[115px] truncate">
                    {currentUser.name.split(' ').slice(0, 2).join(' ')}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#8C919B]" />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl ops-glass-strong p-2 z-50 animate-fade-in">
                    <div className="px-3 py-2.5 border-b border-white/[0.07] mb-1">
                      <div className="text-xs font-semibold text-white">{currentUser.name}</div>
                      <div className="text-[10px] text-[#8C919B] mt-0.5 font-mono">{currentUser.serviceNo} · {currentUser.command}</div>
                    </div>
                    <button
                      onClick={() => {
                        onTabChange('dashboard');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#D8DCE3] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                    >
                      <LayoutGrid className="w-3.5 h-3.5 text-[#C6F135]" />
                      Officer Command Summary
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        openLoginModal();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#D8DCE3] hover:bg-white/[0.06] flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#8C919B]" />
                      Switch Officer Profile
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                        onTabChange('login');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#E5484D] hover:bg-[#E5484D]/10 flex items-center gap-2 cursor-pointer mt-1 border-t border-white/[0.06]"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      End Duty Session
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onTabChange('login')}
                className="h-8 px-3.5 rounded-full ops-lime-btn text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 relative min-w-0 pb-16 md:pb-0">{children}</main>

        {/* MOBILE BOTTOM NAVIGATION */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-14 bg-[#101114]/95 backdrop-blur-xl border-t border-white/[0.08] flex items-center justify-around px-2">
          {primaryNav.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] cursor-pointer ${
                  isActive ? 'text-[#C6F135]' : 'text-[#8C919B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
