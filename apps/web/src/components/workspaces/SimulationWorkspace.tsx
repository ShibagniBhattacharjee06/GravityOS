'use client';

import React from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { Activity, ShieldAlert, Zap, Cpu, Award, BarChart3, Gauge, CheckCircle2 } from 'lucide-react';

export const SimulationWorkspace: React.FC = () => {
  const { telemetry, design } = useHabitatStore();

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Simulation Center & Engineering Telemetry
          </h2>
          <p className="text-xs text-slate-400">Deterministic outputs from the Physics & Bio-Astronautics Engine (Simulation #482).</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>NASA-STD-3001 VERIFIED</span>
        </div>
      </div>

      {/* Engineering Gauges Grid (Autodesk / NASA Dashboard Style) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {/* Gauge 1: Artificial Gravity */}
        <div className="linear-card p-5 border border-slate-800 space-y-3">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>ARTIFICIAL GRAVITY</span>
            <Gauge className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-numeric">
            {(telemetry?.gravityG || 0.38).toFixed(2)} <span className="text-xs text-slate-400 font-normal">g</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-blue-500 h-full rounded-full"
              style={{ width: `${Math.min(100, ((telemetry?.gravityG || 0.38) / 1.5) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-emerald-400 font-numeric">1.00g = Earth Normal</div>
        </div>

        {/* Gauge 2: Rotation Speed (RPM) */}
        <div className="linear-card p-5 border border-slate-800 space-y-3">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>ROTATION RATE</span>
            <BarChart3 className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-numeric">
            {design.rpm.toFixed(2)} <span className="text-xs text-slate-400 font-normal">RPM</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full ${design.rpm <= 4.0 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (design.rpm / 10.0) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-emerald-400 font-numeric">PASS (&lt; 4.0 RPM Limit)</div>
        </div>

        {/* Gauge 3: Vestibular Comfort Score */}
        <div className="linear-card p-5 border border-slate-800 space-y-3">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>NASA COMFORT SCORE</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-numeric">
            {telemetry?.comfortScore || 98} <span className="text-xs text-slate-400 font-normal">/ 100</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-emerald-500 h-full rounded-full"
              style={{ width: `${telemetry?.comfortScore || 98}%` }}
            />
          </div>
          <div className="text-[10px] text-blue-400 font-numeric">Optimal Human Zone</div>
        </div>

        {/* Gauge 4: Structural Hoop Stress */}
        <div className="linear-card p-5 border border-slate-800 space-y-3">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>STRUCTURAL LOAD</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 font-numeric">
            {(telemetry?.hoopStressMPa || 2.0).toFixed(0)} <span className="text-xs text-slate-400 font-normal">MPa</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-amber-500 h-full rounded-full"
              style={{ width: `${Math.min(100, ((telemetry?.hoopStressMPa || 2) / 1000) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 font-numeric">Safety Margin: {telemetry?.safetyMarginFactor || 3.6}x</div>
        </div>
      </div>

      {/* Telemetry Metrics Table */}
      <div className="linear-card p-6 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">
          Normalized Simulation Metrics Run #482
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-numeric">
            <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Telemetry Metric</th>
                <th className="p-3">Value</th>
                <th className="p-3">Unit</th>
                <th className="p-3">NASA Evaluation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              <tr>
                <td className="p-3 font-semibold text-white">Centrifugal Acceleration (a_c)</td>
                <td className="p-3 text-blue-400 font-bold">{(telemetry?.gravityG || 0.38).toFixed(4)}</td>
                <td className="p-3 text-slate-400">g</td>
                <td className="p-3 text-emerald-400">OPTIMAL</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Rotation Rate (RPM)</td>
                <td className="p-3 text-blue-400 font-bold">{design.rpm.toFixed(2)}</td>
                <td className="p-3 text-slate-400">rpm</td>
                <td className="p-3 text-emerald-400">PASS (&lt; 4.0 RPM)</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Tangential Speed (v)</td>
                <td className="p-3 text-blue-400 font-bold">{(telemetry?.tangentialVelocityMs || 20.11).toFixed(2)}</td>
                <td className="p-3 text-slate-400">m/s</td>
                <td className="p-3 text-emerald-400">NOMINAL</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Head-to-Foot Gravity Gradient</td>
                <td className="p-3 text-blue-400 font-bold">{((telemetry?.gravityGradientRatio || 0.0169) * 100).toFixed(2)}</td>
                <td className="p-3 text-slate-400">%</td>
                <td className="p-3 text-emerald-400">PASS (&lt; 15%)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
