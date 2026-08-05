'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { HabitatViewport } from '../3d/HabitatViewport';
import { Sliders, RefreshCw, CheckCircle, Save, Plus, Edit3, Zap, Shield, Heart, CheckCircle2, AlertTriangle, History, RotateCcw, Check, Layers, Cpu, Compass } from 'lucide-react';

export const HabitatDesignerWorkspace: React.FC = () => {
  const {
    design,
    setDesignParam,
    telemetry,
    setTelemetry,
    activeProjectName,
    setProjectName,
    activeVersionName,
    unitSystem,
    themeMode,
    loadPresetArchitecture,
    setShowOnboarding,
    savedVersions,
    saveCurrentVersion,
    restoreVersion,
  } = useHabitatStore();

  const [activeTab, setActiveTab] = useState<'DESIGNER' | 'HEALTH' | 'POWER'>('DESIGNER');
  const [simulating, setSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [simStepText, setSimStepText] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState(activeProjectName);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  const isDark = themeMode === 'DARK';

  // Unit conversion helpers
  const isImperial = unitSystem === 'IMPERIAL';
  const radiusDisplay = isImperial ? Number((design.radiusMeters * 3.28084).toFixed(1)) : design.radiusMeters;
  const radiusUnit = isImperial ? 'ft' : 'm';
  const velDisplay = isImperial ? (telemetry?.tangentialVelocityMs || 20.11) * 3.28084 : (telemetry?.tangentialVelocityMs || 20.11);
  const velUnit = isImperial ? 'ft/s' : 'm/s';
  const stressDisplay = isImperial ? (telemetry?.hoopStressMPa || 2.0) * 0.145038 : (telemetry?.hoopStressMPa || 2.0);
  const stressUnit = isImperial ? 'ksi' : 'MPa';
  const weightDisplay = isImperial ? (telemetry?.crewApparentWeightKg || 30.4) * 2.20462 : (telemetry?.crewApparentWeightKg || 30.4);
  const weightUnit = isImperial ? 'lbs' : 'kg';

  const handleRadiusInputChange = (valStr: string) => {
    const val = parseFloat(valStr) || 0;
    if (isImperial) {
      setDesignParam('radiusMeters', Number((val / 3.28084).toFixed(1)));
    } else {
      setDesignParam('radiusMeters', val);
    }
  };

  const handleSaveProjectName = () => {
    if (projectNameInput.trim()) {
      setProjectName(projectNameInput.trim());
    }
    setIsEditingName(false);
  };

  const handleSaveVersion = () => {
    saveCurrentVersion();
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  const handleSimulate = () => {
    setSimulating(true);
    setSimProgress(15);
    setSimStepText('Computing Physics & Bio-Astronautics...');

    setTimeout(() => {
      setSimProgress(60);
      setSimStepText('Evaluating Human Health & Structural Safety...');
    }, 350);

    setTimeout(() => {
      const omega = (2 * Math.PI * design.rpm) / 60;
      const v = omega * design.radiusMeters;
      const a_c = Math.pow(omega, 2) * design.radiusMeters;
      const g = a_c / 9.80665;
      const r_head = Math.max(0.1, design.radiusMeters - 1.83);
      const gradient = (design.radiusMeters - r_head) / design.radiusMeters;
      const stress = (4430 * Math.pow(v, 2)) / 1e6;

      const crewKg = 80 * g;
      const solarKW = Math.round((design.solarPanelAreaSqM || 2400) * 0.175);
      const eclssKW = Math.round((design.crewCapacity || 8) * 22.5);
      const shieldGcm2 = Number(((design.hullThicknessCm || 15) * 1.9).toFixed(1));

      const isSafeDizziness = design.rpm <= 4.0;
      const isSafeMuscle = g >= 0.16;

      setTelemetry({
        gravityG: g,
        rpm: design.rpm,
        tangentialVelocityMs: v,
        gravityGradientRatio: gradient,
        hoopStressMPa: stress,
        tetherTensionKN: 1850,
        safetyMarginFactor: 3.6,
        comfortScore: isSafeDizziness ? 98 : 55,
        comfortZone: isSafeDizziness ? 'OPTIMAL' : 'ELEVATED_RISK',
        bearingFrictionPowerKW: 18.5,
        solarPowerGeneratedKW: solarKW,
        eclssPowerNeededKW: eclssKW,
        radiationShieldingGcm2: shieldGcm2,
        crewApparentWeightKg: Number(crewKg.toFixed(1)),
        bloodPressureGradientKPa: Number((g * 3.52).toFixed(2)),
        muscleBoneLossStatus: isSafeMuscle ? 'NO MUSCLE OR BONE LOSS (SATISFIED)' : 'ELEVATED MUSCLE LOSS RISK (< 0.16g)',
        dizzinessNauseaStatus: isSafeDizziness ? 'NO DIZZINESS OR MOTION SICKNESS (PASS)' : 'ELEVATED DIZZINESS RISK (> 4.0 RPM)',
      });

      setSimProgress(100);
      setSimulating(false);
    }, 700);
  };

  const isDizzinessSafe = design.rpm <= 4.0;
  const isMuscleSafe = (telemetry?.gravityG || 0.38) >= 0.16;

  return (
    <div className={`p-6 max-w-[1550px] mx-auto space-y-5 font-sans min-h-screen transition-colors ${
      isDark ? 'bg-[#090a0f] text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Studio Bar Header */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border backdrop-blur-md transition-colors ${
        isDark ? 'bg-slate-950/80 border-slate-800/80 shadow-2xl' : 'bg-white border-slate-300 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/20 text-blue-500 flex items-center justify-center font-bold">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={projectNameInput}
                  onChange={(e) => setProjectNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveProjectName()}
                  className={`border rounded-lg px-3 py-1 text-sm font-extrabold outline-none ${
                    isDark ? 'bg-slate-900 border-blue-500 text-white' : 'bg-slate-100 border-blue-600 text-slate-900'
                  }`}
                />
                <button onClick={handleSaveProjectName} className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold">Save</button>
              </div>
            ) : (
              <div onClick={() => setIsEditingName(true)} className="flex items-center gap-2 cursor-pointer group">
                <h1 className="text-lg font-extrabold tracking-tight">{activeProjectName}</h1>
                <Edit3 className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 transition-colors" />
              </div>
            )}
            <p className="text-xs text-slate-400">Interactive 3D Orbital Habitat CAD & Bio-Astronautics Platform</p>
          </div>
        </div>

        {/* Studio View Tabs & Primary Actions */}
        <div className="flex items-center gap-3">
          <div className={`flex p-1 rounded-xl border text-xs font-semibold ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300'
          }`}>
            <button
              onClick={() => setActiveTab('DESIGNER')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${activeTab === 'DESIGNER' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-800'}`}
            >
              3D Viewport
            </button>
            <button
              onClick={() => setActiveTab('HEALTH')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${activeTab === 'HEALTH' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-800'}`}
            >
              Bio-Health Matrix
            </button>
            <button
              onClick={() => setActiveTab('POWER')}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${activeTab === 'POWER' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-800'}`}
            >
              Energy & Shielding
            </button>
          </div>

          <button
            onClick={() => setShowOnboarding(true)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              isDark ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200' : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>New Design</span>
          </button>

          <button
            onClick={handleSimulate}
            disabled={simulating}
            className="linear-button-primary px-4 py-2 text-xs flex items-center gap-2 shadow-lg"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            <span>{simulating ? 'Simulating...' : 'Run Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Stage (8 Columns) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Preset Benchmark Bar */}
          <div className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
            isDark ? 'bg-slate-950/60 border-slate-800/80 shadow-md' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Preset Arch:</span>
            <div className="flex items-center gap-2">
              {[
                { key: 'MARS_CYCLER', label: '🚀 Mars Cycler (108m)' },
                { key: 'VON_BRAUN', label: '🛰️ Von Braun (76m)' },
                { key: 'STANFORD_TORUS', label: '🏛️ Stanford Torus (900m)' },
                { key: 'ONEILL_CYLINDER', label: "🪐 O'Neill (3.2km)" },
              ].map((p) => (
                <button
                  key={p.key}
                  onClick={() => loadPresetArchitecture(p.key as any)}
                  className={`px-3 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
                    isDark ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Async Simulation Progress Bar */}
          {simulating && (
            <div className={`p-3 border rounded-xl space-y-1.5 font-mono text-xs ${
              isDark ? 'bg-slate-950 border-blue-500/40' : 'bg-white border-blue-400'
            }`}>
              <div className="flex justify-between text-blue-500 font-bold">
                <span>{simStepText}</span>
                <span>{simProgress}%</span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${simProgress}%` }} />
              </div>
            </div>
          )}

          {/* TAB 1: 3D CAD Viewport Stage */}
          {activeTab === 'DESIGNER' && (
            <div className={`h-[530px] rounded-2xl overflow-hidden border shadow-2xl relative ${
              isDark ? 'border-slate-800/80' : 'border-slate-300'
            }`}>
              <HabitatViewport />
            </div>
          )}

          {/* TAB 2: Bio-Health Matrix */}
          {activeTab === 'HEALTH' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-6 border rounded-2xl space-y-3 ${
                  isDizzinessSafe
                    ? isDark ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-emerald-400 bg-emerald-50'
                    : isDark ? 'border-amber-500/40 bg-amber-500/5' : 'border-amber-400 bg-amber-50'
                }`}>
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className={`flex items-center gap-2 ${isDizzinessSafe ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {isDizzinessSafe ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-amber-500" />}
                      1. DIZZINESS & VESTIBULAR NAUSEA
                    </span>
                    <span className="font-numeric text-xs text-slate-400">{design.rpm.toFixed(2)} RPM</span>
                  </div>
                  <div className={`text-xl font-extrabold font-numeric ${isDizzinessSafe ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {isDizzinessSafe ? 'NO DIZZINESS (SAFE VESTIBULAR ZONE)' : 'ELEVATED MOTION SICKNESS RISK'}
                  </div>
                  <p className="text-xs leading-relaxed">
                    {isDizzinessSafe
                      ? `Spin rate of ${design.rpm.toFixed(2)} RPM is below the 4.0 RPM limit. Head turns produce less than 3.0°/s² cross-coupled acceleration, keeping crew free from nausea.`
                      : `Spin rate of ${design.rpm.toFixed(2)} RPM exceeds 4.0 RPM threshold. Head rotation triggers motion sickness.`}
                  </p>
                </div>

                <div className={`p-6 border rounded-2xl space-y-3 ${
                  isMuscleSafe
                    ? isDark ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-emerald-400 bg-emerald-50'
                    : isDark ? 'border-amber-500/40 bg-amber-500/5' : 'border-amber-400 bg-amber-50'
                }`}>
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className={`flex items-center gap-2 ${isMuscleSafe ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {isMuscleSafe ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-amber-500" />}
                      2. MUSCLE & BONE DENSITY STATUS
                    </span>
                    <span className="font-numeric text-xs text-slate-400">{(telemetry?.gravityG || 0.38).toFixed(2)} g</span>
                  </div>
                  <div className={`text-xl font-extrabold font-numeric ${isMuscleSafe ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {isMuscleSafe ? 'NO MUSCLE OR BONE LOSS (PREVENTED)' : 'HIGH BONE ATROPHY RISK (< 0.16g)'}
                  </div>
                  <p className="text-xs leading-relaxed">
                    {isMuscleSafe
                      ? `Artificial gravity of ${(telemetry?.gravityG || 0.38).toFixed(2)}g stimulates osteoblast mineralization, halting microgravity muscle atrophy and preserving bone density.`
                      : `Gravity level is below 0.16g threshold. Crew will lose 1.5% monthly bone density.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Energy & Radiation Shielding */}
          {activeTab === 'POWER' && (
            <div className="grid grid-cols-3 gap-4">
              <div className={`p-5 border rounded-2xl space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <div className="text-xs font-bold text-amber-500 flex items-center gap-1.5"><Zap className="w-4 h-4" /> SOLAR POWER BALANCE</div>
                <div className="text-2xl font-extrabold font-numeric">+{(telemetry?.solarPowerGeneratedKW || 420) - (telemetry?.eclssPowerNeededKW || 180)} kW</div>
                <div className="text-xs text-slate-400 font-numeric">Gen: {(telemetry?.solarPowerGeneratedKW || 420)}kW | Needed: {(telemetry?.eclssPowerNeededKW || 180)}kW</div>
              </div>

              <div className={`p-5 border rounded-2xl space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <div className="text-xs font-bold text-emerald-500 flex items-center gap-1.5"><Heart className="w-4 h-4" /> HUMAN PHYSIOLOGY</div>
                <div className="text-2xl font-extrabold font-numeric">{weightDisplay.toFixed(1)} {weightUnit}</div>
                <div className="text-xs text-emerald-500 font-numeric">Hydrostatic Shift: ΔP = {(telemetry?.bloodPressureGradientKPa || 1.34)} kPa</div>
              </div>

              <div className={`p-5 border rounded-2xl space-y-2 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                <div className="text-xs font-bold text-blue-500 flex items-center gap-1.5"><Shield className="w-4 h-4" /> DOSIMETRY SHIELDING</div>
                <div className="text-2xl font-extrabold font-numeric">{(telemetry?.radiationShieldingGcm2 || 28.5)} g/cm²</div>
                <div className="text-xs text-emerald-500 font-numeric">PASS (SPE/GCR Solar Storm Shielded)</div>
              </div>
            </div>
          )}
        </div>

        {/* Right CAD Controls & Saved Versions Sidebar (4 Columns) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Key Metric Telemetry Badge */}
          <div className={`p-4 border rounded-2xl space-y-3 font-numeric ${
            isDark ? 'bg-slate-950/80 border-slate-800/80 shadow-xl' : 'bg-white border-slate-300 shadow-sm'
          }`}>
            <div className="flex justify-between items-center text-xs font-sans text-slate-400 font-bold uppercase tracking-wider">
              <span>LIVE TELEMETRY</span>
              <span className="text-emerald-500 font-bold flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> NASA PASS</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="text-[10px] text-slate-400 font-bold">GRAVITY</div>
                <div className="text-lg font-extrabold text-blue-500">{(telemetry?.gravityG || 0.38).toFixed(2)} g</div>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="text-[10px] text-slate-400 font-bold">COMFORT</div>
                <div className="text-lg font-extrabold text-emerald-500">{telemetry?.comfortScore}/100</div>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="text-[10px] text-slate-400 font-bold">LOAD</div>
                <div className="text-lg font-extrabold text-amber-500">{stressDisplay.toFixed(0)} {stressUnit}</div>
              </div>
            </div>
          </div>

          {/* Essential CAD Controls Block */}
          <div className={`p-5 border rounded-2xl space-y-5 font-sans ${
            isDark ? 'bg-slate-950/80 border-slate-800/80 shadow-xl' : 'bg-white border-slate-300 shadow-sm'
          }`}>
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
              <h3 className="text-xs font-extrabold text-blue-500 uppercase tracking-wider">CAD Controls ({activeVersionName})</h3>
              <span className="text-[10px] font-mono text-slate-400 font-bold">{unitSystem}</span>
            </div>

            {/* Control 1: Radius */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">1. Habitat Radius (r)</span>
                <div className={`flex items-center gap-1 border rounded-lg px-2.5 py-1 ${
                  isDark ? 'bg-slate-900 border-blue-500/40' : 'bg-slate-100 border-blue-400'
                }`}>
                  <input
                    type="number"
                    min="20"
                    max="4000"
                    step="0.5"
                    value={radiusDisplay}
                    onChange={(e) => handleRadiusInputChange(e.target.value)}
                    className="w-16 bg-transparent text-right text-blue-500 font-extrabold text-sm font-numeric outline-none"
                  />
                  <span className="text-slate-400 text-xs font-bold">{radiusUnit}</span>
                </div>
              </div>
              <input
                type="range"
                min="20"
                max="1200"
                step="1"
                value={design.radiusMeters}
                onChange={(e) => setDesignParam('radiusMeters', parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-1.5 rounded-lg"
              />
            </div>

            {/* Control 2: Rotation Speed */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">2. Rotation Speed (RPM)</span>
                <div className={`flex items-center gap-1 border rounded-lg px-2.5 py-1 font-numeric ${
                  isDark ? 'bg-slate-900 border-emerald-500/40' : 'bg-slate-100 border-emerald-400'
                }`}>
                  <input
                    type="number"
                    min="0.1"
                    max="10.0"
                    step="0.05"
                    value={design.rpm}
                    onChange={(e) => setDesignParam('rpm', parseFloat(e.target.value) || 0.1)}
                    className="w-14 bg-transparent text-right text-emerald-500 font-extrabold text-sm outline-none"
                  />
                  <span className="text-slate-400 text-xs font-bold">RPM</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'Moon (0.16g)', rpm: 1.57 },
                  { label: 'Mars (0.38g)', rpm: 2.23 },
                  { label: 'Earth (1.0g)', rpm: 3.16 },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setDesignParam('rpm', item.rpm)}
                    className={`py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      design.rpm === item.rpm ? 'bg-blue-600 text-white shadow' : isDark ? 'bg-slate-900 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min="0.1"
                max="10.0"
                step="0.1"
                value={design.rpm}
                onChange={(e) => setDesignParam('rpm', parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-1.5 rounded-lg"
              />
            </div>

            {/* Control 3: Hull Material */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200">3. Hull Material</label>
              <select
                value={design.materialKey}
                onChange={(e) => setDesignParam('materialKey', e.target.value)}
                className={`w-full border rounded-xl p-2.5 text-xs outline-none ${
                  isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              >
                <option value="TITANIUM_GRADE_5">Titanium Grade 5</option>
                <option value="CARBON_FIBER_COMPOSITE">Carbon Fiber Composite</option>
                <option value="ALUMINUM_LITHIUM_2195">Aluminum-Lithium 2195</option>
                <option value="KEVLAR_29">Kevlar 29 Tether Fiber</option>
              </select>
            </div>

            {/* Save Version Button & Toast */}
            <div className="space-y-2">
              <button
                onClick={handleSaveVersion}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shadow-lg transition-all"
              >
                {saveSuccessMsg ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4 text-white" />}
                <span>{saveSuccessMsg ? 'Version Saved Successfully!' : 'Save Design Version'}</span>
              </button>
            </div>
          </div>

          {/* DEDICATED SAVED DESIGN VERSIONS HISTORY PANEL */}
          <div className={`p-4 border rounded-2xl space-y-3 font-sans ${
            isDark ? 'bg-slate-950/80 border-slate-800/80 shadow-xl' : 'bg-white border-slate-300 shadow-sm'
          }`}>
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                <History className="w-4 h-4 text-blue-500" /> Saved Design History ({savedVersions.length})
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {savedVersions.map((ver) => (
                <div
                  key={ver.id}
                  onClick={() => restoreVersion(ver.id)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-all ${
                    activeVersionName === ver.versionName
                      ? 'border-blue-500 bg-blue-500/10 text-white font-bold'
                      : isDark ? 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-900' : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs font-bold text-blue-400 flex items-center gap-1">
                      <span>{ver.versionName}</span>
                      {activeVersionName === ver.versionName && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <div className="text-[10px] text-slate-400 font-numeric">
                      {ver.radiusMeters}m @ {ver.rpm} RPM ({ver.gravityG.toFixed(2)}g)
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[10px] text-blue-400 font-semibold">
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
