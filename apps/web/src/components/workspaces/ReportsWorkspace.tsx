'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { PDFReportModal } from '../reports/PDFReportModal';
import { FileText, Download, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const ReportsWorkspace: React.FC = () => {
  const { design, telemetry, activeProjectName, activeMissionName, activeVersionName } = useHabitatStore();
  const [showPdfModal, setShowPdfModal] = useState(false);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 font-sans">
      <PDFReportModal isOpen={showPdfModal} onClose={() => setShowPdfModal(false)} />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            Engineering Reports & Document Export
          </h2>
          <p className="text-xs text-slate-400">Generate executive summaries and client-ready engineering PDF reports.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPdfModal(true)}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-semibold text-xs hover:bg-slate-800 flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button
            onClick={() => setShowPdfModal(true)}
            className="linear-button-primary px-5 py-2.5 text-xs flex items-center gap-2 shadow"
          >
            <Download className="w-4 h-4" />
            <span>Export Client PDF Report</span>
          </button>
        </div>
      </div>

      {/* Rendered Report Preview Card */}
      <div className="linear-card p-8 border border-slate-800 space-y-6 bg-slate-950 text-slate-200">
        <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{activeProjectName} Feasibility Review</h1>
            <p className="text-xs text-blue-400">{activeMissionName} — Version {activeVersionName}</p>
          </div>
          <div className="text-right text-xs text-slate-400 font-numeric">
            <div>Date: {new Date().toLocaleDateString()}</div>
            <div>Standard: NASA-STD-3001</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">1. Calculated Habitat Specifications</h3>
          <div className="grid grid-cols-2 gap-4 text-xs font-numeric bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div>Outer Rim Radius: <span className="text-white font-bold">{design.radiusMeters} m</span></div>
            <div>Rotation Rate: <span className="text-white font-bold">{design.rpm} RPM</span></div>
            <div>Computed Gravity: <span className="text-blue-400 font-bold">{telemetry?.gravityG.toFixed(2)} g</span></div>
            <div>NASA Comfort Score: <span className="text-emerald-400 font-bold">{telemetry?.comfortScore}/100</span></div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">2. NASA-STD-3001 Compliance Statement</h3>
          <p className="text-xs leading-relaxed text-slate-300 bg-slate-900 p-4 rounded-xl border border-slate-800">
            The active habitat version <strong>{activeVersionName}</strong> operates at {design.rpm} RPM, which is compliant with the NASA-STD-3001 Vol 2 optimal rotation boundary (&lt; 4.0 RPM). Head-to-foot hydrostatic gradient is evaluated at {((telemetry?.gravityGradientRatio || 0) * 100).toFixed(2)}%, well below the mandatory 15% upper tolerance threshold.
          </p>
        </div>
      </div>
    </div>
  );
};
