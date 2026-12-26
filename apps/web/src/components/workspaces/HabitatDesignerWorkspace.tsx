'use client';

import React, { useState, useEffect, useRef } from 'react';
import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useHabitatStore } from '../../store/useHabitatStore';
import { HabitatViewport } from '../3d/HabitatViewport';
import { Eyebrow, Gauge, NumberInput, StatusBadge } from '../ui/kit';
import { RefreshCw, Save, Plus, Edit3, Zap, Shield, Heart, CheckCircle2, AlertTriangle, History, RotateCcw, Check, Orbit, Activity, Bone, Brain } from 'lucide-react';

/** Number that tweens to its new value whenever it changes (live telemetry). */
const Live: React.FC<{ value: number; decimals?: number; suffix?: string; className?: string }> = ({ value, decimals = 2, suffix = '', className = '' }) => {
  const reduce = useReducedMotion();
  const [v, setV] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) { setV(value); from.current = value; return; }
    const c = animate(from.current, value, { duration: 0.6, ease: 'easeOut', onUpdate: (x) => { from.current = x; setV(x); } });
    return () => c.stop();
  }, [value, reduce]);
  return <span className={`font-numeric ${className}`}>{v.toFixed(decimals)}{suffix}</span>;
};

const TABS = [
  { id: 'DESIGNER', label: '3D Viewport' },
  { id: 'HEALTH', label: 'Bio-Health' },
  { id: 'POWER', label: 'Energy & Shielding' },
  { id: 'REVIEW', label: 'Design Review' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const PRESETS = [
  { key: 'MARS_CYCLER', label: 'Mars Cycler', size: '108 m' },
  { key: 'VON_BRAUN', label: 'Von Braun', size: '76 m' },
  { key: 'STANFORD_TORUS', label: 'Stanford Torus', size: '900 m' },
  { key: 'ONEILL_CYLINDER', label: "O'Neill", size: '3.2 km' },
] as const;

const rise = (i = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: 0.06 * i, ease: 'easeOut' as const } });

export const HabitatDesignerWorkspace: React.FC = () => {
  const {
    design, setDesignParam, telemetry, analysis, analysisStatus, analysisError, analyze,
    showAdvancedDetails, toggleAdvancedDetails, activeProjectName, setProjectName, activeVersionName,
    unitSystem, loadPresetArchitecture, setShowOnboarding, savedVersions, saveCurrentVersion, restoreVersion,
  } = useHabitatStore();

  const [activeTab, setActiveTab] = useState<TabId>('DESIGNER');
  const simulating = analysisStatus === 'running';
  const [isEditingName, setIsEditingName] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState(activeProjectName);
  const [saved, setSaved] = useState(false);
  const [preset, setPreset] = useState<string | null>(null);

  const isImperial = unitSystem === 'IMPERIAL';
  const radiusDisplay = isImperial ? Number((design.radiusMeters * 3.28084).toFixed(1)) : design.radiusMeters;
  const radiusUnit = isImperial ? 'ft' : 'm';
  const stress = (telemetry?.hoopStressMPa || 2.0) * (isImperial ? 0.145038 : 1);
  const stressUnit = isImperial ? 'ksi' : 'MPa';
  const weight = (telemetry?.crewApparentWeightKg || 30.4) * (isImperial ? 2.20462 : 1);
  const weightUnit = isImperial ? 'lbs' : 'kg';
  const gravity = telemetry?.gravityG || 0.38;

  const onRadius = (val: number) => {
    setDesignParam('radiusMeters', isImperial ? Number((val / 3.28084).toFixed(1)) : val);
  };
  const saveName = () => { if (projectNameInput.trim()) setProjectName(projectNameInput.trim()); setIsEditingName(false); };
  const saveVersion = () => { saveCurrentVersion(); setSaved(true); setTimeout(() => setSaved(false), 2200); };
  const simulate = () => { void analyze(); };

  useEffect(() => {
    const t = setTimeout(() => { void analyze(); }, 400);
    return () => clearTimeout(t);
  }, [design, analyze]);

  const dizzySafe = design.rpm <= 4.0;
  const boneSafe = gravity >= 0.16;
  const overall = analysis?.overall;

  return (
    <div className="relative p-4 sm:p-6 max-w-[1550px] mx-auto space-y-5 font-sans min-h-screen text-slate-100">
      <div className="absolute inset-x-0 top-0 h-72 grid-bg opacity-60 pointer-events-none" aria-hidden />

      {/* Studio bar */}
      <motion.div {...rise(0)} className="relative glass p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-11 h-11 shrink-0 rounded-xl bg-cyan-400/10 border border-cyan-300/25 text-cyan-300 flex items-center justify-center">
            <Orbit className="w-5 h-5 animate-[orbit-spin_14s_linear_infinite]" />
            <span className="absolute inset-0 rounded-xl ring-1 ring-cyan-300/30 animate-[ring-pulse_3s_ease-out_infinite]" aria-hidden />
          </div>
          <div className="min-w-0">
            <Eyebrow>Habitat designer</Eyebrow>
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input autoFocus value={projectNameInput} onChange={(e) => setProjectNameInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} className="field !py-1 text-base font-extrabold" />
                <button onClick={saveName} className="btn-glow px-3 py-1.5 text-xs">Save</button>
              </div>
            ) : (
              <button onClick={() => setIsEditingName(true)} className="flex items-center gap-2 group text-left" aria-label="Rename project">
                <h1 className="text-xl font-extrabold tracking-tight truncate">{activeProjectName}</h1>
                <Edit3 className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Designer views" className="relative flex p-1 rounded-xl bg-slate-950/70 border border-white/10 text-xs font-semibold">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={activeTab === t.id} onClick={() => setActiveTab(t.id)}
                className={`relative px-3.5 py-2 rounded-lg transition-colors ${activeTab === t.id ? 'text-white' : 'text-slate-400 hover:text-white'}`}>
                {activeTab === t.id && <motion.span layoutId="hd-tab" className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600/80 to-violet-600/80 shadow-[0_0_18px_-4px_rgba(99,102,241,.9)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <button onClick={() => setShowOnboarding(true)} className="btn-ghost px-3.5 py-2 text-xs flex items-center gap-1.5"><Plus className="w-3.5 h-3.5 text-cyan-300" />New design</button>
          <button onClick={simulate} disabled={simulating} className="btn-glow px-4 py-2 text-xs flex items-center gap-2 disabled:opacity-70">
            <RefreshCw className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />{simulating ? 'Simulating…' : 'Run simulation'}
          </button>
        </div>
        <AnimatePresence>{simulating && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute left-4 right-4 bottom-0 h-0.5 overflow-hidden rounded-full"><div className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent animate-[progress-slide_1.1s_ease-in-out_infinite]" /></motion.div>}</AnimatePresence>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left stage */}
        <div className="xl:col-span-8 space-y-4 min-w-0">
          <motion.div {...rise(1)} className="glass p-2.5 flex flex-wrap items-center gap-2">
            <span className="px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Presets</span>
            {PRESETS.map((p) => (
              <motion.button key={p.key} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
                onClick={() => { loadPresetArchitecture(p.key as any); setPreset(p.key); }}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${preset === p.key ? 'bg-cyan-300/15 border-cyan-300/40 text-cyan-100' : 'bg-slate-950/50 border-white/10 text-slate-300 hover:border-cyan-300/30'}`}>
                {p.label} <span className="text-slate-500 font-numeric">{p.size}</span>
              </motion.button>
            ))}
          </motion.div>

          {analysisStatus === 'error' && (
            <div role="alert" className="p-3 rounded-xl border border-rose-400/40 bg-rose-500/10 text-xs text-rose-300 flex items-center justify-between gap-3">
              <span>Physics service error: {analysisError}</span><button onClick={simulate} className="font-bold underline">Retry</button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              {activeTab === 'DESIGNER' && (
                <div className="h-[420px] sm:h-[540px] rounded-2xl overflow-hidden border border-cyan-300/15 shadow-[0_0_60px_-20px_rgba(34,211,238,.35)] relative"><HabitatViewport /></div>
              )}

              {activeTab === 'REVIEW' && (
                <div className="glass p-5 space-y-3">
                  {!analysis ? <div className="text-xs text-slate-400">{simulating ? 'Analyzing…' : 'No analysis yet.'}</div> : (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <div><Eyebrow>Physics engine</Eyebrow><h3 className="text-lg font-bold">Design checks</h3></div>
                        {overall && <StatusBadge s={overall} extra="overall" />}
                      </div>
                      <ul className="space-y-2">
                        {analysis.checks.map((c, i) => (
                          <motion.li key={c.id} {...rise(i * 0.5)} className="p-3 rounded-xl border border-white/10 bg-slate-950/40 text-xs">
                            <div className="flex items-center justify-between gap-3 font-semibold"><span>{c.label}</span><StatusBadge s={c.severity} extra={`${c.value.toFixed(2)} ${c.unit}`} /></div>
                            <p className="text-slate-400 mt-1">{c.detail} <span className="text-slate-500">(limit {c.limit})</span></p>
                          </motion.li>
                        ))}
                      </ul>
                      <details className="text-[11px] text-slate-400"><summary className="cursor-pointer font-semibold">Model assumptions</summary>
                        <ul className="list-disc pl-5 mt-1 space-y-0.5">{analysis.assumptions.map((x) => <li key={x}>{x}</li>)}</ul></details>
                    </>
                  )}
                </div>
              )}

              {activeTab === 'HEALTH' && (
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { ok: dizzySafe, Icon: Brain, title: 'Dizziness and vestibular nausea', val: `${design.rpm.toFixed(2)} RPM`, head: dizzySafe ? 'Inside the vestibular comfort zone' : 'Elevated motion-sickness risk',
                      body: dizzySafe ? `${design.rpm.toFixed(2)} RPM is under the 4.0 RPM planning limit, so head turns cause little cross-coupled acceleration.` : `${design.rpm.toFixed(2)} RPM is over the 4.0 RPM planning limit. Head turns can trigger motion sickness.` },
                    { ok: boneSafe, Icon: Bone, title: 'Muscle and bone loading', val: `${gravity.toFixed(2)} g`, head: boneSafe ? 'Loading above the 0.16 g planning floor' : 'Below the 0.16 g planning floor',
                      body: boneSafe ? `${gravity.toFixed(2)} g gives some bone and muscle loading. Whether it is enough over long stays is not settled; plan countermeasures.` : `Under 0.16 g, expect bone and muscle loss. Plan countermeasures or raise the spin.` },
                  ].map((c, i) => (
                    <motion.div key={c.title} {...rise(i)} className={`glass p-5 space-y-3 border ${c.ok ? '!border-emerald-400/30' : '!border-amber-400/40'}`}>
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className={`flex items-center gap-2 ${c.ok ? 'text-emerald-300' : 'text-amber-300'}`}>
                          <c.Icon className="w-5 h-5" />{c.title}
                        </span>
                        <span className="font-numeric text-slate-400">{c.val}</span>
                      </div>
                      <div className={`text-lg font-extrabold flex items-center gap-2 ${c.ok ? 'text-emerald-200' : 'text-amber-200'}`}>
                        {c.ok ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}{c.head}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">{c.body}</p>
                    </motion.div>
                  ))}
                </div>
              )}

              {activeTab === 'POWER' && (
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { Icon: Zap, c: 'text-amber-300', t: 'Solar power balance', v: Math.round((telemetry?.solarPowerGeneratedKW ?? 420) - (telemetry?.eclssPowerNeededKW ?? 180)), d: 0, s: ' kW', sub: `Gen ${Math.round(telemetry?.solarPowerGeneratedKW ?? 420)} kW · need ${Math.round(telemetry?.eclssPowerNeededKW ?? 180)} kW` },
                    { Icon: Heart, c: 'text-emerald-300', t: 'Crew apparent weight', v: weight, d: 1, s: ` ${weightUnit}`, sub: `Head-to-foot ΔP ${(telemetry?.bloodPressureGradientKPa ?? 1.34).toFixed(2)} kPa` },
                    { Icon: Shield, c: 'text-cyan-300', t: 'Radiation shielding', v: telemetry?.radiationShieldingGcm2 ?? 28.5, d: 1, s: ' g/cm²', sub: 'Areal density of the shield' },
                  ].map((m, i) => (
                    <motion.div key={m.t} {...rise(i)} whileHover={{ y: -3 }} className="glass p-5 space-y-2">
                      <div className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${m.c}`}><m.Icon className="w-4 h-4" />{m.t}</div>
                      <div className="text-2xl font-extrabold"><Live value={m.v} decimals={m.d} suffix={m.s} /></div>
                      <div className="text-xs text-slate-400 font-numeric">{m.sub}</div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right column */}
        <div className="xl:col-span-4 space-y-4 min-w-0">
          <motion.div {...rise(2)} className="glass p-4 space-y-3">
            <div className="flex justify-between items-center">
              <Eyebrow>Live telemetry</Eyebrow>
              {overall ? <StatusBadge s={overall} /> : <span className="skeleton h-5 w-14 rounded-md" />}
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-3 items-center">
              <Gauge value={(telemetry?.comfortScore ?? 0) / 100} label="Comfort" sub="score / 100" size={84} />
              <div className="grid grid-cols-2 gap-2 text-center min-w-0">
                <div className="rounded-xl bg-slate-950/50 border border-white/10 p-2 min-w-0"><div className="text-[10px] text-slate-400 font-bold">GRAVITY</div><div className="text-sm font-extrabold text-cyan-300 whitespace-nowrap"><Live value={gravity} suffix=" g" /></div></div>
                <div className="rounded-xl bg-slate-950/50 border border-white/10 p-2 min-w-0"><div className="text-[10px] text-slate-400 font-bold">LOAD</div><div className="text-sm font-extrabold text-amber-300 whitespace-nowrap"><Live value={stress} decimals={1} suffix={` ${stressUnit}`} /></div></div>
              </div>
            </div>
          </motion.div>

          <motion.div {...rise(3)} className="glass p-5 space-y-5">
            <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
              <Eyebrow>CAD controls · {activeVersionName}</Eyebrow>
              <span className="text-[10px] font-mono text-slate-500 font-bold">{unitSystem}</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="hd-radius" className="font-bold text-slate-200">Habitat radius</label>
                <div className="flex items-center gap-1 field !w-auto shrink-0 !py-1 !px-2.5"><NumberInput id="hd-radius" min={isImperial ? 66 : 20} max={isImperial ? 13123 : 4000} step="0.5" value={radiusDisplay} onCommit={onRadius} className="w-16 bg-transparent text-right text-cyan-300 font-extrabold text-sm font-numeric outline-none" /><span className="text-slate-400 text-xs font-bold">{radiusUnit}</span></div>
              </div>
              <input type="range" aria-label="Habitat radius" min="20" max="1200" step="1" value={design.radiusMeters} onChange={(e) => setDesignParam('radiusMeters', parseFloat(e.target.value))} className="range-glow w-full" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="hd-rpm" className="font-bold text-slate-200">Rotation speed</label>
                <div className="flex items-center gap-1 field !w-auto shrink-0 !py-1 !px-2.5"><NumberInput id="hd-rpm" min={0.1} max={10} step="0.05" value={design.rpm} onCommit={(v) => setDesignParam('rpm', v)} className="w-14 bg-transparent text-right text-emerald-300 font-extrabold text-sm font-numeric outline-none" /><span className="text-slate-400 text-xs font-bold">RPM</span></div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[{ label: 'Moon 0.16 g', rpm: 1.57 }, { label: 'Mars 0.38 g', rpm: 2.23 }, { label: 'Earth 1.0 g', rpm: 3.16 }].map((it) => (
                  <motion.button key={it.label} whileTap={{ scale: 0.95 }} onClick={() => setDesignParam('rpm', it.rpm)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${design.rpm === it.rpm ? 'bg-cyan-300/15 border-cyan-300/40 text-cyan-100' : 'border-white/10 text-slate-400 hover:text-white'}`}>{it.label}</motion.button>
                ))}
              </div>
              <input type="range" aria-label="Rotation speed" min="0.1" max="10" step="0.1" value={design.rpm} onChange={(e) => setDesignParam('rpm', parseFloat(e.target.value))} className="range-glow w-full" />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hd-mat" className="text-xs font-bold text-slate-200">Hull material</label>
              <select id="hd-mat" value={design.materialKey} onChange={(e) => setDesignParam('materialKey', e.target.value)} className="field w-full text-xs">
                <option value="TITANIUM_GRADE_5">Titanium Grade 5</option>
                <option value="CARBON_FIBER_COMPOSITE">Carbon Fiber Composite</option>
                <option value="ALUMINUM_LITHIUM_2195">Aluminum-Lithium 2195</option>
                <option value="KEVLAR_29">Kevlar 29 Tether Fiber</option>
              </select>
            </div>

            <button onClick={toggleAdvancedDetails} className="text-[11px] font-bold text-cyan-300 hover:underline">{showAdvancedDetails ? 'Hide advanced inputs' : 'Show advanced inputs'}</button>
            <AnimatePresence initial={false}>
              {showAdvancedDetails && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {([['crewCapacity', 'Crew', 1, 5000, 1], ['spokeCount', 'Spokes', 2, 32, 1], ['hullThicknessCm', 'Hull (cm)', 1, 500, 1], ['payloadMassTons', 'Payload (t)', 1, 1000000, 10], ['solarPanelAreaSqM', 'Solar (m²)', 0, 5000000, 100]] as const).map(([key, label, min, max, step]) => (
                      <label key={key} className="text-[11px] text-slate-400 space-y-1"><span>{label}</span>
                        <NumberInput min={min} max={max} step={step} value={design[key]} onCommit={(v) => setDesignParam(key, v)} className="field w-full !py-1.5 text-xs" /></label>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button whileTap={{ scale: 0.97 }} onClick={saveVersion} className="btn-glow w-full flex items-center justify-center gap-2 py-3 text-xs font-extrabold">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={saved ? 'ok' : 'save'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
                  {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}{saved ? 'Version saved' : 'Save design version'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </motion.div>

          <motion.div {...rise(4)} className="glass p-4 space-y-3">
            <div className="flex items-center gap-1.5 border-b border-white/10 pb-2"><History className="w-4 h-4 text-cyan-300" /><Eyebrow>Saved versions ({savedVersions.length})</Eyebrow></div>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {savedVersions.map((v) => {
                  const active = activeVersionName === v.versionName;
                  return (
                    <motion.button layout key={v.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} whileHover={{ x: 3 }} onClick={() => restoreVersion(v.id)}
                      className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${active ? 'border-cyan-300/50 bg-cyan-300/10' : 'border-white/10 bg-slate-950/40 hover:border-cyan-300/30'}`}>
                      <span className="space-y-0.5">
                        <span className="font-mono text-xs font-bold text-cyan-200 flex items-center gap-1.5">{v.versionName}{active && <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />}</span>
                        <span className="block text-[10px] text-slate-400 font-numeric">{v.radiusMeters} m @ {v.rpm} RPM ({v.gravityG.toFixed(2)} g)</span>
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-cyan-300 font-semibold"><RotateCcw className="w-3 h-3" />Restore</span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
