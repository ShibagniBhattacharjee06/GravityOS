'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Rocket, Moon, CircleDot, Orbit, ArrowRight, ShieldAlert, Wrench, Info, Loader2 } from 'lucide-react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { getDestinations, synthesize, Candidate, Destination, FailureMode, SynthesisResult } from '../../lib/api';
import { RiskPanel } from '../mission/RiskPanel';
import { SecurityPanel } from '../mission/SecurityPanel';
import { LedgerPanel } from '../mission/LedgerPanel';
import { PrecedentsPanel } from '../mission/PrecedentsPanel';
import { Eyebrow, Gauge, StatusBadge, Tile, NumberInput } from '../ui/kit';

const ICONS: Record<string, React.ElementType> = { LEO: Orbit, DEEP_SPACE_TRANSIT: Rocket, MOON_SURFACE: Moon, MARS_SURFACE: CircleDot };
const TABS = [
  ['overview', 'Overview'], ['modes', 'Failure modes'], ['risk', 'Risk'], ['security', 'Security'], ['ledger', 'Ledger'], ['precedents', 'Precedents'],
] as const;
type Tab = (typeof TABS)[number][0];

const Mode: React.FC<{ m: FailureMode }> = ({ m }) => (
  <li className="glass p-4 space-y-1.5">
    <div className="flex items-start justify-between gap-3"><div className="text-sm font-bold text-white">{m.title}</div><StatusBadge s={m.severity} /></div>
    <div className="text-xs font-semibold text-slate-200">{m.margin}</div>
    <p className="text-xs text-slate-400 leading-relaxed">{m.detail}</p>
    {m.fix && <p className="text-xs text-cyan-200/90 flex gap-1.5"><Wrench className="w-3.5 h-3.5 shrink-0 mt-0.5" />{m.fix}</p>}
  </li>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block space-y-1.5"><span className="text-[11px] font-semibold text-slate-400">{label}</span>{children}</label>
);

export const MissionDesignerWorkspace: React.FC = () => {
  const loadDesign = useHabitatStore((s) => s.loadDesign);
  const [dests, setDests] = useState<Destination[]>([]);
  const [dest, setDest] = useState('MARS_SURFACE');
  const [crew, setCrew] = useState(6);
  const [days, setDays] = useState(500);
  const [g, setG] = useState(0.38);
  const [cost, setCost] = useState(2000);
  const [margin, setMargin] = useState(1.25);
  const [res, setRes] = useState<SynthesisResult | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { getDestinations().then(setDests).catch((e) => setErr(e.message)); }, []);

  useEffect(() => {
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true); setErr(null);
      try {
        const r = await synthesize({ destination: dest, crewSize: crew, durationDays: days, targetG: g, costPerKgUSD: cost, designMargin: margin }, ctl.signal);
        setRes(r); setSel((prev) => (prev && r.candidates.some((c) => c.id === prev) ? prev : r.recommendedId));
      } catch (e: any) {
        if (e?.name !== 'AbortError') setErr(e?.message || 'Synthesis failed');
      } finally { if (!ctl.signal.aborted) setBusy(false); }
    }, 350);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [dest, crew, days, g, cost, margin]);

  const env = dests.find((d) => d.id === dest);
  const current: Candidate | undefined = res?.candidates.find((c) => c.id === sel) ?? res?.candidates[0];
  const isRec = current?.id === res?.recommendedId;
  const mission = { destination: dest, crewSize: crew, durationDays: days, targetG: g, costPerKgUSD: cost, designMargin: margin };
  const robust = current?.risk ? 1 - current.risk.pAnyFailure : 0;

  return (
    <div className="relative p-4 sm:p-6 max-w-[1500px] mx-auto space-y-6 font-sans text-slate-100">
      {busy && (
        <div className="fixed top-0 left-0 right-0 h-0.5 z-40 overflow-hidden" role="progressbar" aria-label="Running analysis">
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" style={{ animation: 'progress-slide 1.1s linear infinite' }} />
        </div>
      )}

      <header className="space-y-2">
        <Eyebrow>Mission Designer</Eyebrow>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Find the failure before you build it</h1>
        <p className="text-sm text-slate-400 max-w-3xl">Choose a destination and a crew. GravityOS sizes candidate habitats, runs a pre-mortem on each, then stress-tests the best with probabilistic risk, attack scenarios and real precedents.</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6 items-start">
        {/* config */}
        <aside className="glass p-5 space-y-5 xl:sticky xl:top-4" aria-label="Mission configuration">
          <div className="space-y-3">
            <Eyebrow>1 · Destination</Eyebrow>
            <div className="grid grid-cols-2 gap-2.5">
              {dests.length === 0 && [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}
              {dests.map((d) => {
                const Icon = ICONS[d.id] ?? Rocket; const on = dest === d.id;
                return (
                  <button key={d.id} onClick={() => setDest(d.id)} aria-pressed={on}
                    className={`text-left p-3 rounded-xl border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 ${on ? 'border-cyan-300/60 bg-cyan-300/10 shadow-[0_0_24px_-8px_rgba(34,211,238,.6)]' : 'border-white/10 bg-slate-900/40 hover:border-white/25'}`}>
                    <Icon className={`w-5 h-5 mb-1.5 ${on ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <div className="text-[12px] font-bold leading-tight">{d.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-numeric">{d.naturalG} g · {d.dailyDoseMSv} mSv/d</div>
                  </button>
                );
              })}
            </div>
            <AnimatePresence mode="wait">
              {env && (
                <motion.div key={env.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-white/10 bg-slate-950/40 p-3 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5" />What this place does to a habitat</div>
                  <ul className="text-xs text-slate-300 list-disc pl-4 space-y-0.5">{env.hazards.map((h) => <li key={h}>{h}</li>)}</ul>
                  <div className="text-[10px] text-slate-500">Source: {env.sources.join('; ')}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-3">
            <Eyebrow>2 · Mission</Eyebrow>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Crew size"><NumberInput className="field" value={crew} min={1} max={100} onCommit={setCrew} /></Field>
              <Field label="Duration (days)"><NumberInput className="field" value={days} min={1} max={1500} onCommit={setDays} /></Field>
              {env?.kind === 'ORBITAL' && <Field label="Artificial gravity (g)"><NumberInput className="field" step={0.01} value={g} min={0.1} max={1.2} onCommit={setG} /></Field>}
              <Field label="Launch cost ($/kg, LEO)"><NumberInput className="field" step={100} value={cost} min={100} max={100000} onCommit={setCost} /></Field>
            </div>
            <Field label={`Design margin ×${margin.toFixed(2)} on power and hull`}>
              <input type="range" className="range-glow w-full" min={1} max={2} step={0.05} value={margin} onChange={(e) => setMargin(parseFloat(e.target.value))} />
              <div className="flex justify-between text-[10px] text-slate-500"><span>lighter, riskier</span><span>heavier, safer</span></div>
            </Field>
          </div>
          <p className="text-[11px] text-slate-500 flex gap-1.5"><Info className="w-3.5 h-3.5 shrink-0" />Results update as you type. Every assumption is listed under Overview.</p>
        </aside>

        {/* results */}
        <section className="min-w-0 space-y-5" aria-live="polite">
          {err && <div role="alert" className="glass p-4 text-sm text-rose-300">Could not generate designs: {err}</div>}
          {!res && !err && (
            <div className="space-y-4" aria-busy="true"><div className="skeleton h-28" /><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-20" />)}</div><div className="skeleton h-64" /></div>
          )}

          {res && current && (
            <>
              <div className="glass p-5 flex flex-wrap items-center justify-between gap-5">
                <div className="min-w-0 space-y-1.5">
                  <Eyebrow>{isRec ? 'Recommended design' : 'Selected design'}</Eyebrow>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">{current.name}</h2>
                  <div className="flex items-center gap-2 flex-wrap"><StatusBadge s={current.overall} extra={`${current.fails} fail · ${current.warns} warn`} />{busy && <span className="inline-flex items-center gap-1.5 text-[11px] text-cyan-200"><Loader2 className="w-3 h-3 animate-spin" />Re-running 2,000 Monte Carlo samples</span>}</div>
                  {isRec && <p className="text-xs text-slate-400 max-w-xl">{res.whyRecommended}</p>}
                </div>
                {current.risk && <Gauge value={robust} label="Robustness" sub="share of sampled futures with no hard failure" color={robust > 0.95 ? '#34d399' : robust > 0.75 ? '#fbbf24' : '#fb7185'} />}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Tile label="Total mass" value={`${current.metrics.massT} t`} sub={`structure ${current.metrics.structureT} t`} />
                <Tile label="Delivered cost" value={`$${current.metrics.deliveredCostMUSD.toLocaleString()}M`} sub="illustrative" />
                <Tile label="Crew dose" value={`${current.metrics.missionDoseMSv} mSv`} sub={`${current.metrics.shieldGcm2} g/cm² shield`} />
                <Tile label="Power" value={current.metrics.powerStrategy === 'FISSION' ? 'Fission' : 'Solar + battery'} sub={`${current.metrics.powerSystemT} t system`} />
              </div>

              {/* tabs */}
              <LayoutGroup>
                <div role="tablist" aria-label="Analysis sections" className="flex gap-1 overflow-x-auto border-b border-white/10 -mx-1 px-1">
                  {TABS.map(([id, label]) => (
                    <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                      className={`relative px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 rounded-t-lg ${tab === id ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}>
                      {label}
                      {tab === id && <motion.span layoutId="tab-underline" className="absolute left-2 right-2 -bottom-px h-0.5 rounded bg-gradient-to-r from-cyan-300 to-indigo-400" />}
                    </button>
                  ))}
                </div>
              </LayoutGroup>

              <AnimatePresence mode="wait">
                <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="space-y-5">
                  {tab === 'overview' && (
                    <>
                      <div className="rounded-2xl border border-amber-300/25 bg-amber-300/5 p-5 space-y-2">
                        <Eyebrow className="!text-amber-300">Pre-mortem: what a first-pass design hits</Eyebrow>
                        <p className="text-sm text-slate-200">{res.naive.note}</p>
                        <ul className="text-xs text-slate-300 list-disc pl-5 space-y-0.5">
                          {res.naive.candidate.failureModes.filter((f) => f.severity !== 'PASS').map((f) => <li key={f.id}><b>{f.title}:</b> {f.margin}</li>)}
                          {res.naive.candidate.failureModes.every((f) => f.severity === 'PASS') && <li>No issues for this mission: a simple design is enough.</li>}
                        </ul>
                      </div>
                      {current.autoFixes.length > 0 && (
                        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-5">
                          <div className="text-xs font-bold text-cyan-200 mb-1.5 flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5" />GravityOS corrected before you built it</div>
                          <ul className="text-xs text-slate-300 list-disc pl-5 space-y-0.5">{current.autoFixes.map((f) => <li key={f}>{f}</li>)}</ul>
                        </div>
                      )}
                      {current.openInDesigner && (
                        <button onClick={() => loadDesign({ ...(current.openInDesigner as any), commitMessage: current.name }, `${res.environment.name}: ${current.name}`)} className="btn-glow px-5 py-3 text-xs inline-flex items-center gap-2">
                          Open in Habitat Designer (3D and live physics) <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      <div>
                        <Eyebrow className="mb-2">{res.candidates.length} candidates, ranked</Eyebrow>
                        <div className="space-y-2">
                          {res.candidates.map((c, i) => (
                            <button key={c.id} onClick={() => setSel(c.id)} aria-pressed={c.id === current.id}
                              className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 ${c.id === current.id ? 'border-cyan-300/50 bg-cyan-300/10' : 'border-white/10 bg-slate-900/40 hover:border-white/25'}`}>
                              <div className="min-w-0">
                                <div className="text-sm font-bold truncate">#{i + 1} {c.name}</div>
                                <div className="text-[11px] text-slate-400">{c.summary} · ${c.metrics.deliveredCostMUSD.toLocaleString()}M{c.risk ? ` · ${Math.round((1 - c.risk.pAnyFailure) * 100)}% robust` : ''}</div>
                              </div>
                              <StatusBadge s={c.overall} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <details className="glass p-4 text-xs text-slate-400">
                        <summary className="cursor-pointer font-bold text-slate-300">Assumptions and limits of this model</summary>
                        <ul className="list-disc pl-5 mt-2 space-y-1">{res.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
                      </details>
                    </>
                  )}
                  {tab === 'modes' && <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4">{current.failureModes.map((m) => <Mode key={m.id} m={m} />)}</ul>}
                  {tab === 'risk' && current.risk && <RiskPanel risk={current.risk} />}
                  {tab === 'security' && current.security && (
                    <SecurityPanel scenarios={current.security} spin={current.openInDesigner ? { rpm: Number(current.openInDesigner.rpm), radiusMeters: Number(current.openInDesigner.radiusMeters) } : undefined} />
                  )}
                  {tab === 'ledger' && <LedgerPanel mission={mission} result={res} />}
                  {tab === 'precedents' && <PrecedentsPanel items={res.precedents} />}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
