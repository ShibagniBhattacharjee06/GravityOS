'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Radar, ScanSearch } from 'lucide-react';
import { useAppUser as useUser } from '../../lib/auth';
import { Destination, SynthesisResult, getDestinations, synthesize } from '../../lib/api';
import { SpaceBackground } from './SpaceBackground';
import { DemoVideos } from './DemoVideos';
import { OrbitScene } from './OrbitScene';
import { ART, FeatureCard } from './FeatureCard';
import { Counter, Eyebrow, Gauge, StatusBadge, Tile } from '../ui/kit';

const DEMO = { destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500, targetG: 0.38, costPerKgUSD: 2000, designMargin: 1.25 };

type Live = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ok'; dests: Destination[]; res: SynthesisResult };

const FEATURES = [
  { title: 'Mission Designer', body: 'Pick a destination, crew and duration. Get ranked habitat designs sized for that environment, with a pre-mortem of what a first-pass design would hit.', accent: '#38bdf8', art: ART.designer },
  { title: 'Probabilistic Risk Analysis', body: 'Thousands of seeded Monte Carlo runs show how often a design that passes on paper fails when the assumptions are wrong.', accent: '#a78bfa', art: ART.risk },
  { title: 'Cyber-Physical Security', body: 'Attack scenarios turned into physical consequences with a computed time to critical, plus a physics-based spoof detector.', accent: '#22d3ee', art: ART.security },
  { title: 'Design Ledger', body: 'Seal a design as a hash-chained record. Verify later that the engine still reproduces exactly the same result.', accent: '#34d399', art: ART.ledger },
  { title: 'Mission Precedents', body: 'Real NASA, ISRO and GAO findings, each tied to the safeguard GravityOS applies and a source you can check.', accent: '#fbbf24', art: ART.precedents },
];

export const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const { isSignedIn } = useUser();
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0]);

  const [live, setLive] = useState<Live>({ status: 'loading' });
  const load = () => {
    setLive({ status: 'loading' });
    Promise.all([getDestinations(), synthesize(DEMO)])
      .then(([dests, res]) => setLive({ status: 'ok', dests, res }))
      .catch((e) => setLive({ status: 'error', message: e.message || 'Engine unreachable' }));
  };
  useEffect(load, []);

  const best = live.status === 'ok' ? live.res.candidates.find((c) => c.id === live.res.recommendedId) : undefined;
  const stats = live.status === 'ok' ? [
    { label: 'Destinations modelled', value: live.dests.length },
    { label: 'Candidate designs ranked', value: live.res.candidates.length },
    { label: 'Monte Carlo samples run', value: live.res.candidates.reduce((a, c) => a + (c.risk?.samples ?? 0), 0) },
    { label: 'Failure and attack scenarios checked', value: live.res.candidates.reduce((a, c) => a + c.failureModes.length + (c.security?.length ?? 0), 0) },
    { label: 'Real incidents catalogued', value: live.res.precedents.length },
  ] : [];

  const cta = isSignedIn ? (
    <button onClick={onGetStarted} className="btn-glow px-7 py-4 text-sm inline-flex items-center gap-2">Launch Mission Designer <ArrowRight className="w-4 h-4" /></button>
  ) : (
    <Link href="/sign-up" className="btn-glow px-7 py-4 text-sm inline-flex items-center gap-2">Launch Mission Designer <ArrowRight className="w-4 h-4" /></Link>
  );

  const word = 'GravityOS'.split('');

  return (
    <div className="relative min-h-screen bg-[#04060c] text-slate-100 font-sans selection:bg-indigo-500/40 overflow-x-clip">
      <SpaceBackground />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] grid-bg opacity-60" aria-hidden />
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1100px] h-[600px] rounded-full bg-[radial-gradient(ellipse,rgba(79,70,229,0.22),transparent_65%)]" aria-hidden />

      {/* nav */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#04060c]/60 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <button onClick={onGetStarted} className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 rounded-lg" aria-label="GravityOS home">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 grid place-items-center font-extrabold text-[#04060c]">G</span>
            <span className="font-extrabold tracking-tight text-white">GravityOS</span>
          </button>
          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-400">
            <a href="#live" className="hover:text-white transition-colors">Live analysis</a>
            <a href="#features" className="hover:text-white transition-colors">Capabilities</a>
            <a href="#demo" className="hover:text-white transition-colors">Demo</a>
            <a href="#how" className="hover:text-white transition-colors">How it works</a>
          </nav>
          <div className="flex items-center gap-2">
            {!isSignedIn && <Link href="/sign-in" className="btn-ghost hidden sm:inline-flex px-4 py-2 text-xs">Sign in</Link>}
            <button onClick={onGetStarted} className="btn-ghost px-4 py-2 text-xs">Open app</button>
          </div>
        </div>
      </header>

      {/* hero */}
      <section ref={heroRef} className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
        <motion.div style={{ y: titleY, opacity: fade }} className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-300/20 bg-cyan-300/5 text-[12px] font-semibold text-cyan-200">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-70" style={{ animation: 'ring-pulse 2s ease-out infinite' }} /><span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" /></span>
            Pre-build failure analysis for space habitats
          </motion.div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.02]" aria-label="GravityOS">
            <span className="sr-only">GravityOS</span>
            <span aria-hidden className="inline-block">
              {word.map((ch, i) => (
                <motion.span key={i} className="inline-block text-gradient" initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.7, delay: 0.15 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}>{ch}</motion.span>
              ))}
            </span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.7 }} className="text-xl sm:text-2xl font-semibold text-white/90 max-w-xl">
            Find the failure before you build the habitat.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }} className="text-[15px] text-slate-400 leading-relaxed max-w-xl">
            Tell GravityOS where the habitat is going and who lives in it. It generates candidate designs for that environment, predicts how each one fails, and fixes what it can while changes are still free.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.05 }} className="flex flex-wrap items-center gap-3 pt-2">
            {cta}
            <a href="#live" className="btn-ghost px-6 py-4 text-sm inline-flex items-center gap-2"><ScanSearch className="w-4 h-4" />See a live analysis</a>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: sceneY }} className="relative mx-auto w-full max-w-[520px]">
          <OrbitScene className="w-full" />
        </motion.div>
      </section>

      {/* live stats */}
      <section id="live" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-20 scroll-mt-20">
        <div className="space-y-2 mb-6">
          <Eyebrow>Live from the engine</Eyebrow>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Every number below is computed right now</h2>
          <p className="text-sm text-slate-400 max-w-2xl">This page runs the real analysis for a 6-person, 500-day Mars surface mission when it loads. Nothing here is a placeholder.</p>
        </div>

        {live.status === 'loading' && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3" aria-busy="true" aria-label="Running analysis">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-24" />)}
            <div className="skeleton h-56 col-span-2 lg:col-span-5" />
          </div>
        )}
        {live.status === 'error' && (
          <div role="alert" className="glass p-5 text-sm text-slate-300 flex items-center justify-between gap-4 flex-wrap">
            <span>The analysis engine is not reachable ({live.message}). Start the backend and physics services, then retry.</span>
            <button onClick={load} className="btn-ghost px-4 py-2 text-xs">Retry</button>
          </div>
        )}
        {live.status === 'ok' && best && best.risk && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="glass p-4">
                  <div className="text-3xl font-extrabold text-white"><Counter value={s.value} /></div>
                  <div className="text-[11px] text-slate-400 mt-1 leading-snug">{s.label}</div>
                </div>
              ))}
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="glass p-5 sm:p-6 grid lg:grid-cols-[1.2fr_1fr] gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 flex-wrap"><Radar className="w-4 h-4 text-cyan-300" /><Eyebrow>Recommended for Mars surface · 6 crew · 500 days</Eyebrow></div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-xl font-extrabold text-white">{best.name}</h3><StatusBadge s={best.overall} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Tile label="Mass" value={`${best.metrics.massT} t`} />
                  <Tile label="Delivered cost" value={`$${best.metrics.deliveredCostMUSD.toLocaleString()}M`} sub="illustrative" />
                  <Tile label="Crew dose" value={`${best.metrics.missionDoseMSv} mSv`} />
                  <Tile label="Power" value={best.metrics.powerStrategy === 'FISSION' ? 'Fission' : 'Solar + battery'} />
                </div>
                <p className="text-[13px] text-slate-300 leading-relaxed"><span className="text-amber-300 font-semibold">Pre-mortem:</span> {live.res.naive.note}</p>
              </div>
              <div className="flex flex-col items-center justify-center gap-4 border-t lg:border-t-0 lg:border-l border-white/5 pt-5 lg:pt-0 lg:pl-6">
                <Gauge value={1 - best.risk.pAnyFailure} label="Robustness" sub={`Survives ${Math.round((1 - best.risk.pAnyFailure) * 100)}% of ${best.risk.samples.toLocaleString()} sampled futures`} color={best.risk.pAnyFailure < 0.05 ? '#34d399' : best.risk.pAnyFailure < 0.25 ? '#fbbf24' : '#fb7185'} />
                <button onClick={onGetStarted} className="btn-glow px-5 py-3 text-xs inline-flex items-center gap-2">Open in Mission Designer <ArrowRight className="w-4 h-4" /></button>
              </div>
            </motion.div>
          </div>
        )}
      </section>

      {/* features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-20 scroll-mt-20">
        <div className="space-y-2 mb-8"><Eyebrow>Capabilities</Eyebrow><h2 className="text-2xl sm:text-3xl font-extrabold text-white">One workflow, five instruments</h2></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={i === FEATURES.length - 1 ? "sm:col-span-2 lg:col-span-2 [&>*]:h-full [&>*]:w-full" : "[&>*]:h-full [&>*]:w-full"}>
              <FeatureCard {...f} index={i} onClick={onGetStarted} />
            </div>
          ))}
        </div>
      </section>

      <DemoVideos />

      {/* how */}
      <section id="how" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-24 scroll-mt-20">
        <div className="space-y-2 mb-8"><Eyebrow>How it works</Eyebrow><h2 className="text-2xl sm:text-3xl font-extrabold text-white">From destination to defensible design</h2></div>
        <ol className="grid md:grid-cols-3 gap-4">
          {[
            ['01', 'Describe the mission', 'Destination, crew and duration. The environment brings its own radiation, darkness, dust and gravity.'],
            ['02', 'Get designs and a pre-mortem', 'Shielding, power, radiators, tethers and rotation are sized, then every design is checked for failure modes and ranked.'],
            ['03', 'Stress it, secure it, seal it', 'Probe it with Monte Carlo risk and attack scenarios, then seal it in the ledger so anyone can reproduce the result.'],
          ].map(([n, t, b], i) => (
            <motion.li key={n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass p-5">
              <div className="font-numeric text-sm text-cyan-300">{n}</div>
              <div className="text-base font-bold text-white mt-1">{t}</div>
              <p className="text-[13px] text-slate-400 mt-1.5 leading-relaxed">{b}</p>
            </motion.li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">{cta}</div>
      </section>

      <footer className="relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 text-xs text-slate-500 flex flex-wrap gap-3 justify-between">
          <span>GravityOS. Planning-level analysis: verify assumptions before any real design decision.</span>
          <span>Results come from the physics engine; every assumption is listed in the app.</span>
        </div>
      </footer>
    </div>
  );
};
