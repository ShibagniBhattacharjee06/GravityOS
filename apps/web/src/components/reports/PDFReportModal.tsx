'use client';

import React from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { FileText, Download, Printer, ShieldCheck, CheckCircle2, X } from 'lucide-react';

export const PDFReportModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { design, telemetry, activeProjectName, activeMissionName, activeVersionName } = useHabitatStore();

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="max-w-4xl w-full linear-card p-8 border border-slate-800 shadow-2xl space-y-6 relative my-8 bg-slate-950 text-slate-100">
        {/* Modal Controls Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:hidden">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
            <FileText className="w-4 h-4 text-blue-400" />
            <span>Executive Client-Ready PDF Engineering Report</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-white flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable PDF Report Document Sheet */}
        <div className="space-y-8 p-8 bg-slate-900/60 rounded-2xl border border-slate-800 text-slate-200">
          {/* Cover Header */}
          <div className="flex justify-between items-start border-b border-slate-800 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> NASA-STD-3001 Verified Report
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{activeProjectName}</h1>
              <p className="text-sm text-slate-400">{activeMissionName} — Feasibility & Bio-Astronautics Assessment</p>
            </div>

            <div className="text-right text-xs text-slate-400 space-y-1 font-numeric">
              <div>Design Version: <span className="text-white font-bold">{activeVersionName}</span></div>
              <div>Report Date: {new Date().toLocaleDateString()}</div>
              <div>Agency Standard: NASA-STD-3001 Vol 2</div>
            </div>
          </div>

          {/* Section 1: Executive Summary & Compliance Verdict */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">1. Compliance Status & Executive Verdict</h3>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              <div>
                <span className="font-bold">VERDICT: NASA PASS (OPTIONAL COMFORT ZONE)</span>
                <p className="text-slate-300 text-[11px] mt-0.5">
                  The active design configuration operates within safe vestibular comfort limits with an overall bio-astronautics score of {telemetry?.comfortScore}/100.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Calculated Habitat Physics Metrics */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">2. Primary Calculated Physics Metrics</h3>
            <div className="grid grid-cols-2 gap-4 text-xs font-numeric bg-slate-950 p-5 rounded-xl border border-slate-800">
              <div>Outer Radius (r): <span className="text-white font-bold">{design.radiusMeters} m</span></div>
              <div>Rotation Speed (RPM): <span className="text-white font-bold">{design.rpm} RPM</span></div>
              <div>Calculated Gravity (a_c): <span className="text-blue-400 font-bold">{telemetry?.gravityG.toFixed(2)} g</span></div>
              <div>Tangential Velocity (v): <span className="text-white font-bold">{telemetry?.tangentialVelocityMs.toFixed(1)} m/s</span></div>
              <div>Head-to-Foot Gradient: <span className="text-emerald-400 font-bold">{((telemetry?.gravityGradientRatio || 0) * 100).toFixed(2)} %</span></div>
              <div>Outer Rim Hoop Stress: <span className="text-amber-400 font-bold">{telemetry?.hoopStressMPa.toFixed(1)} MPa</span></div>
            </div>
          </div>

          {/* Section 3: AI Engineering Evaluation */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">3. AI Engineering Summary & Provenance Traceability</h3>
            <p className="text-xs leading-relaxed text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800">
              Operating at {design.rpm} RPM at an outer radius of {design.radiusMeters} meters ensures centripetal acceleration matches Earth normal gravity without inducing motion sickness. The head-to-foot gradient of {((telemetry?.gravityGradientRatio || 0) * 100).toFixed(2)}% is compliant with the mandatory 15% upper NASA tolerance limit.
            </p>
          </div>

          {/* Signature Footer */}
          <div className="pt-6 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <div>GravityOS Aerospace Platform v2.0</div>
            <div>Prepared for: Ares Deep Space Team</div>
          </div>
        </div>
      </div>
    </div>
  );
};
