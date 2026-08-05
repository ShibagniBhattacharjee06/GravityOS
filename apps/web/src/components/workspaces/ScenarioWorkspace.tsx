'use client';

import React from 'react';
import { GitCompare, CheckCircle2 } from 'lucide-react';

export const ScenarioWorkspace: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-cyan-400" />
            Side-by-Side Design Scenario Comparison
          </h2>
          <p className="text-xs text-slate-400">Compare multiple habitat designs simultaneously to evaluate trade-offs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Scenario A */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-slate-400">SCENARIO A</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-space-800 text-slate-300 font-mono">Small Radius</span>
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Radius:</span>
              <span className="text-white font-bold">45.0 m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">RPM:</span>
              <span className="text-amber-400 font-bold">4.45 RPM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity:</span>
              <span className="text-cyan-400 font-bold">1.00 g</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity Gradient:</span>
              <span className="text-amber-400 font-bold">4.06 %</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Comfort Score:</span>
              <span className="text-amber-400 font-bold">75 / 100</span>
            </div>
          </div>
        </div>

        {/* Scenario B (Optimal) */}
        <div className="glass-panel p-5 rounded-xl border border-cyan-500/40 shadow-glow space-y-4 relative">
          <div className="absolute -top-3 right-4 px-2 py-0.5 rounded bg-cyan-500 text-black text-[10px] font-mono font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> RECOMMENDED
          </div>

          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-cyan-400">SCENARIO B (ACTIVE)</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-mono">Optimal Torus</span>
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Radius:</span>
              <span className="text-white font-bold">89.5 m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">RPM:</span>
              <span className="text-emerald-400 font-bold">3.16 RPM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity:</span>
              <span className="text-cyan-400 font-bold">1.00 g</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity Gradient:</span>
              <span className="text-emerald-400 font-bold">2.04 %</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Comfort Score:</span>
              <span className="text-emerald-400 font-bold">95 / 100</span>
            </div>
          </div>
        </div>

        {/* Scenario C */}
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-slate-400">SCENARIO C</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-space-800 text-slate-300 font-mono">Deep Space Ring</span>
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Radius:</span>
              <span className="text-white font-bold">150.0 m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">RPM:</span>
              <span className="text-emerald-400 font-bold">2.44 RPM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity:</span>
              <span className="text-cyan-400 font-bold">1.00 g</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gravity Gradient:</span>
              <span className="text-emerald-400 font-bold">1.22 %</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Comfort Score:</span>
              <span className="text-emerald-400 font-bold">98 / 100</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
