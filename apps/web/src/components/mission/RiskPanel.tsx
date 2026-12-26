'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { RiskResult } from '../../lib/api';
import { Eyebrow, Gauge } from '../ui/kit';

const col = (p: number) => (p < 0.05 ? '#34d399' : p < 0.25 ? '#fbbf24' : '#fb7185');

const Meter: React.FC<{ label: string; p: number; hint: string; i: number }> = ({ label, p, hint, i }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between text-xs"><span className="font-semibold text-slate-200">{label}</span><span className="font-numeric font-bold text-white">{Math.round(p * 100)}%</span></div>
    <div className="h-2 rounded-full bg-slate-800/80 overflow-hidden" role="meter" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <motion.div className="h-full rounded-full" style={{ background: col(p) }} initial={{ width: 0 }} animate={{ width: `${Math.max(1.5, p * 100)}%` }} transition={{ duration: 0.9, delay: 0.08 * i, ease: 'easeOut' }} />
    </div>
    <div className="text-[11px] text-slate-500">{hint}</div>
  </div>
);

const Histogram: React.FC<{ risk: RiskResult; run: number }> = ({ risk, run }) => {
  const W = 560, H = 190, padL = 6, padB = 26, top = 14;
  const h = risk.histogram;
  const lo = h[0].from, hi = h[h.length - 1].to;
  const max = Math.max(...h.map((b) => b.count));
  const bw = (W - padL * 2) / h.length;
  const x = (m: number) => padL + ((m - lo) / (hi - lo || 1)) * (W - padL * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Distribution of total mass across Monte Carlo samples; red shows samples with a hard failure">
      {h.map((b, i) => {
        const full = (b.count / max) * (H - padB - top), bad = (b.fails / max) * (H - padB - top);
        return (
          <g key={`${run}-${i}`}>
            <motion.rect x={padL + i * bw + 1} width={bw - 2} rx={3} fill="#6366f1" fillOpacity={0.75}
              initial={{ y: H - padB, height: 0 }} animate={{ y: H - padB - full, height: full }} transition={{ duration: 0.7, delay: i * 0.03, ease: 'easeOut' }} />
            <motion.rect x={padL + i * bw + 1} width={bw - 2} rx={3} fill="#fb7185"
              initial={{ y: H - padB, height: 0 }} animate={{ y: H - padB - bad, height: bad }} transition={{ duration: 0.7, delay: 0.25 + i * 0.03, ease: 'easeOut' }} />
          </g>
        );
      })}
      {[['p50', risk.massT.p50, '#67e8f9'], ['p90', risk.massT.p90, '#fbbf24']].map(([l, m, c]) => (
        <g key={l as string}>
          <line x1={x(m as number)} x2={x(m as number)} y1={top - 4} y2={H - padB} stroke={c as string} strokeDasharray="4 3" />
          <text x={x(m as number)} y={top - 5} textAnchor="middle" fontSize="10" fill={c as string}>{l as string}</text>
        </g>
      ))}
      <text x={padL} y={H - 8} fontSize="10" fill="#94a3b8">{lo.toLocaleString()} t</text>
      <text x={W - padL} y={H - 8} fontSize="10" fill="#94a3b8" textAnchor="end">{hi.toLocaleString()} t</text>
      <text x={W / 2} y={H - 8} fontSize="10" fill="#64748b" textAnchor="middle">total mass across sampled futures</text>
    </svg>
  );
};

export const RiskPanel: React.FC<{ risk: RiskResult }> = ({ risk }) => {
  const [run, setRun] = useState(0);
  return (
    <div className="space-y-5">
      <div className="glass p-5 flex flex-wrap items-center gap-6">
        <Gauge value={1 - risk.pAnyFailure} label="Robustness" sub={`${risk.samples.toLocaleString()} sampled futures`} color={col(risk.pAnyFailure)} />
        <div className="flex-1 min-w-[240px]">
          <Eyebrow>Probabilistic risk</Eyebrow>
          <p className="text-base font-semibold text-white mt-1">{risk.verdict}</p>
          <p className="text-xs text-slate-400 mt-1">A hard failure means dose above the career limit, power shortfall, or shell safety factor below 1.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass p-5 space-y-4">
          <Eyebrow>Chance of each failure</Eyebrow>
          <Meter i={0} label="Crew dose above your budget" p={risk.pOverDoseBudget} hint="Planning target, not a hard limit." />
          <Meter i={1} label="Crew dose above career limit" p={risk.pOverCareerLimit} hint="Hard limit: 600 mSv career figure." />
          <Meter i={2} label="Power shortfall" p={risk.pPowerShortfall} hint="Load grows or output degrades beyond the margin." />
          <Meter i={3} label="Shell below safety factor 1" p={risk.pShellBelowSF1} hint="Welds, residual stress and fatigue weaken the hull." />
        </div>
        <div className="glass p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Eyebrow>Monte Carlo: mass distribution</Eyebrow>
            <button onClick={() => setRun((r) => r + 1)} className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" />Replay</button>
          </div>
          <Histogram risk={risk} run={run} />
          <div className="flex gap-4 text-[11px] text-slate-400"><span><i className="inline-block w-2 h-2 rounded-sm bg-indigo-500 mr-1" />all samples</span><span><i className="inline-block w-2 h-2 rounded-sm bg-rose-400 mr-1" />samples with a hard failure</span></div>
          <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
            <div className="rounded-lg bg-slate-900/70 p-2.5">Mass: median <b className="text-white">{risk.massT.p50} t</b>, 90th percentile <b className="text-white">{risk.massT.p90} t</b></div>
            <div className="rounded-lg bg-slate-900/70 p-2.5">Cost: median <b className="text-white">${risk.costMUSD.p50.toLocaleString()}M</b>, 90th percentile <b className="text-white">${risk.costMUSD.p90.toLocaleString()}M</b></div>
          </div>
        </div>
      </div>

      <details className="glass p-4 text-xs text-slate-400">
        <summary className="cursor-pointer font-bold text-slate-300">What was varied in each sample</summary>
        <ul className="list-disc pl-5 mt-2 space-y-1">{risk.distributions.map((d) => <li key={d}>{d}</li>)}</ul>
      </details>
    </div>
  );
};
