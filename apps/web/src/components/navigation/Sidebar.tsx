'use client';

import React from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { LayoutDashboard, Sliders, Activity, GitCompare, BookOpen, FileText, Sparkles, Layers, Rocket } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeWorkspace, setActiveWorkspace, themeMode } = useHabitatStore();

  const isDark = themeMode === 'DARK';

  const NAV_ITEMS = [
    { id: 'MISSION_DESIGNER', label: 'Mission Designer', icon: Rocket },
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'HABITAT_DESIGNER', label: 'Habitat Designer', icon: Sliders },
    { id: 'SIMULATION_CENTER', label: 'Simulation Center', icon: Activity },
    { id: 'SCENARIO_COMPARISON', label: 'Scenario Compare', icon: GitCompare },
    { id: 'KNOWLEDGE_LIBRARY', label: 'Knowledge Base', icon: BookOpen },
    { id: 'REPORTS', label: 'Reports & Export', icon: FileText },
  ];

  return (
    <>
    <nav aria-label="Workspaces" className="lg:hidden flex gap-1 overflow-x-auto p-2 border-b border-white/10 bg-[#070b14]">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon; const on = activeWorkspace === item.id;
        return (
          <button key={item.id} onClick={() => setActiveWorkspace(item.id)} aria-current={on ? 'page' : undefined}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${on ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Icon className="w-4 h-4" />{item.label}
          </button>
        );
      })}
    </nav>
    <aside className={`hidden lg:flex w-64 shrink-0 border-r flex-col justify-between p-4 font-sans select-none transition-colors ${
      isDark ? 'bg-slate-950 border-slate-800/80 text-slate-200' : 'bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
    }`}>
      <div className="space-y-6">
        {/* Brand Header Logo */}
        <div className="flex items-center gap-3 px-2 py-1 cursor-pointer" onClick={() => setActiveWorkspace('DASHBOARD')}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center text-[#04060c] font-extrabold text-base shadow-md">
            G
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight">GravityOS</div>
            <div className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">SPACE HABITAT CAD</div>
          </div>
        </div>

        {/* Navigation Group */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
            Workspaces
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeWorkspace === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveWorkspace(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600/90 text-white shadow-md'
                    : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Status Badge */}
      <div className={`p-3 rounded-xl border text-[11px] font-mono space-y-1 ${
        isDark ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-300 text-slate-600 shadow-sm'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-emerald-500 font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> ONLINE
          </span>
          <span>v2.0 LTS</span>
        </div>
        <div className="text-[10px] text-slate-500">Physics Engine Port 4001</div>
      </div>
    </aside>
    </>
  );
};
