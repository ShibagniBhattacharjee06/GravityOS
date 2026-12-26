'use client';

import React from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { useAppUser as useUser } from '../../lib/auth';
import { Rocket, Plus, Clock, Globe, ArrowRight, ShieldCheck, Activity, Award } from 'lucide-react';

export const DashboardWorkspace: React.FC = () => {
  const { user } = useUser();
  const {
    activeProjectName,
    recentProjects,
    openProject,
    setShowOnboarding,
    setActiveWorkspace,
    themeMode,
  } = useHabitatStore();

  const isDark = themeMode === 'DARK';

  return (
    <div className={`p-8 max-w-7xl mx-auto space-y-8 font-sans min-h-screen transition-colors ${
      isDark ? 'bg-[#090a0f] text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Welcome Hero Greeting */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">
            👋 Welcome back, {user?.firstName || 'Engineer'}
          </h1>
          <p className="text-sm text-slate-400">
            GravityOS Artificial Gravity CAD & Space Habitat Feasibility Suite.
          </p>
        </div>

        <button
          onClick={() => setShowOnboarding(true)}
          className="linear-button-primary px-5 py-3 text-xs font-extrabold flex items-center gap-2 shadow-lg"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create New Project</span>
        </button>
      </div>

      {/* Resume Active Project Banner */}
      <div className={`p-6 rounded-2xl border backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
        isDark ? 'bg-gradient-to-r from-blue-900/30 via-slate-900 to-slate-950 border-blue-500/40 shadow-2xl' : 'bg-white border-blue-300 shadow-md'
      }`}>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">
            <Activity className="w-3.5 h-3.5" /> ACTIVE DESIGN SESSION
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">{activeProjectName}</h2>
          <p className="text-xs text-slate-400">
            Last saved design version active in 3D orbital WebGL viewport.
          </p>
        </div>

        <button
          onClick={() => setActiveWorkspace('HABITAT_DESIGNER')}
          className="linear-button-primary px-6 py-3.5 text-xs font-bold flex items-center gap-2 shadow-lg"
        >
          <span>Resume Habitat Designer</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Recent Space Projects Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            Recent Space Projects ({recentProjects.length})
          </h3>
          <span className="text-xs text-slate-400">Click any project to restore in CAD</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => openProject(project.id)}
              className={`p-6 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] ${
                isDark
                  ? 'bg-slate-950/80 border-slate-800 hover:border-blue-500/50 hover:shadow-xl'
                  : 'bg-white border-slate-200 hover:border-blue-400 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center font-bold">
                  <Globe className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-slate-400">{project.lastEdited}</span>
              </div>

              <h4 className="text-base font-bold tracking-tight mb-1">{project.projectName}</h4>
              <p className="text-xs text-slate-400 mb-4">{project.missionType} Mission Profile</p>

              <div className="grid grid-cols-3 gap-2 text-center text-xs font-numeric pt-2 border-t border-slate-800/60">
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="text-[9px] text-slate-400">RADIUS</div>
                  <div className="font-extrabold text-blue-400">{project.radiusMeters}m</div>
                </div>
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="text-[9px] text-slate-400">SPIN</div>
                  <div className="font-extrabold text-emerald-400">{project.rpm} RPM</div>
                </div>
                <div className={`p-2 rounded-lg border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="text-[9px] text-slate-400">GRAVITY</div>
                  <div className="font-extrabold text-amber-400">{project.gravityG}g</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
