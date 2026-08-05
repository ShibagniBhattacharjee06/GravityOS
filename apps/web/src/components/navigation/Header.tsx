'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { UserButton, useUser } from '@clerk/nextjs';
import { ShieldCheck, ChevronRight, Compass, Edit3, Plus, Moon, Sun } from 'lucide-react';

export const Header: React.FC = () => {
  const { user } = useUser();
  const {
    activeProjectName,
    setProjectName,
    activeMissionName,
    activeVersionName,
    unitSystem,
    setUnitSystem,
    themeMode,
    toggleThemeMode,
    setShowOnboarding,
  } = useHabitatStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(activeProjectName);

  const handleSaveName = () => {
    if (nameInput.trim()) {
      setProjectName(nameInput.trim());
    }
    setIsEditingName(false);
  };

  const isDark = themeMode === 'DARK';

  return (
    <header className={`h-16 border-b px-6 flex items-center justify-between font-sans transition-colors ${
      isDark ? 'border-slate-800 bg-slate-950/90 text-slate-100' : 'border-slate-300 bg-slate-100 text-slate-900 shadow-sm'
    }`}>
      {/* Editable Project Name Breadcrumb Trail */}
      <div className="flex items-center gap-2 text-xs">
        <Compass className="w-4 h-4 text-blue-500" />
        
        {isEditingName ? (
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              autoFocus
              className={`border rounded-lg px-2.5 py-1 text-xs font-bold outline-none ${
                isDark ? 'bg-slate-900 border-blue-500 text-white' : 'bg-white border-blue-600 text-slate-900'
              }`}
            />
            <button onClick={handleSaveName} className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold">
              Save
            </button>
          </div>
        ) : (
          <div
            onClick={() => setIsEditingName(true)}
            className={`flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded-lg border border-transparent transition-all ${
              isDark ? 'hover:bg-slate-900 hover:border-slate-800 text-slate-200' : 'hover:bg-slate-200 hover:border-slate-300 text-slate-800 font-bold'
            }`}
            title="Click to rename project"
          >
            <span className="font-bold">{activeProjectName}</span>
            <Edit3 className="w-3 h-3 text-slate-400 hover:text-blue-500" />
          </div>
        )}

        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-400">{activeMissionName}</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold ${
          isDark ? 'bg-slate-900 border border-slate-800 text-blue-400' : 'bg-slate-200 border border-slate-300 text-blue-700'
        }`}>
          {activeVersionName}
        </span>
      </div>

      {/* Header Actions (Create New Design + Theme Switcher + Unit Toggle + NASA Badge + User Profile) */}
      <div className="flex items-center gap-3">
        {/* Theme Switcher Button */}
        <button
          onClick={toggleThemeMode}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
            isDark ? 'bg-slate-900 border-slate-800 text-amber-300 hover:bg-slate-800' : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 shadow-sm'
          }`}
          title="Toggle Lunar Light / Deep Space Dark Theme"
        >
          {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
          <span>{isDark ? 'Lunar Light' : 'Space Dark'}</span>
        </button>

        {/* "+ Create New Design" Button */}
        <button
          onClick={() => setShowOnboarding(true)}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Design</span>
        </button>

        {/* Unit Toggle Button */}
        <div className={`flex items-center p-1 rounded-xl border text-xs ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'
        }`}>
          <button
            onClick={() => setUnitSystem('SI_METRIC')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              unitSystem === 'SI_METRIC'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SI Metric
          </button>
          <button
            onClick={() => setUnitSystem('IMPERIAL')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
              unitSystem === 'IMPERIAL'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Imperial
          </button>
        </div>

        {/* NASA Standard Compliance Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>NASA-STD-3001</span>
        </div>

        {/* Clerk User Button */}
        <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
          <UserButton />
          <span className={`hidden sm:inline-block text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {user?.fullName || user?.firstName || 'Engineer'}
          </span>
        </div>
      </div>
    </header>
  );
};
