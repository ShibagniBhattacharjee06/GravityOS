'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SecurityScenario, SpoofResult, spoofSim } from '../../lib/api';
import { Eyebrow, SEV, StatusBadge } from '../ui/kit';

/** Visual exposure index: time-to-critical on a log scale (0 h = 1, 240 h = 0); severity when no time exists. */
const exposure = (s: SecurityScenario) =>
  s.timeToCriticalHours !== null
    ? Math.max(0, Math.min(1, 1 - Math.log10(Math.max(s.timeToCriticalHours, 0.1) / 0.1) / Math.log10(2400)))
    : { FAIL: 0.9, WARN: 0.6, PASS: 0.25 }[s.severity];

const Radar: React.FC<{ items: SecurityScenario[]; hover: number | null; setHover: (i: number | null) => void }> = ({ items, hover, setHover }) => {
  const S = 340, c = S / 2, R = 118, n = items.length;
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i: number, v: number) => `${c + Math.cos(ang(i)) * R * v},${c + Math.sin(ang(i)) * R * v}`;
  const poly = items.map((s, i) => pt(i, Math.max(0.08, exposure(s)))).join(' ');
  return (
    <div className="relative mx-auto w-full max-w-[340px] aspect-square">
      <div className="absolute inset-[11%] rounded-full opacity-60" style={{ background: 'conic-gradient(from 0deg, rgba(34,211,238,0.28), transparent 28%)', animation: 'sweep 6s linear infinite', maskImage: 'radial-gradient(circle, black 60%, transparent 62%)', WebkitMaskImage: 'radial-gradient(circle, black 60%, transparent 62%)' }} aria-hidden />
      <svg viewBox={`0 0 ${S} ${S}`} className="relative w-full h-full" role="img" aria-label="Radar of attack exposure per scenario">
        {[0.25, 0.5, 0.75, 1].map((r) => <circle key={r} cx={c} cy={c} r={R * r} fill="none" stroke="rgba(148,163,184,.18)" />)}
        {items.map((s, i) => <line key={s.id} x1={c} y1={c} x2={c + Math.cos(ang(i)) * R} y2={c + Math.sin(ang(i)) * R} stroke={hover === i ? '#67e8f9' : 'rgba(148,163,184,.2)'} />)}
        <motion.polygon points={poly} fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeWidth={2} strokeLinejoin="round"
          initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: `${c}px ${c}px` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        {items.map((s, i) => {
          const e = exposure(s); const [x, y] = pt(i, Math.max(0.08, e)).split(',').map(Number);
          const lx = c + Math.cos(ang(i)) * (R + 24), ly = c + Math.sin(ang(i)) * (R + 24);
          return (
            <g key={s.id} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="cursor-pointer">
              {e > 0.6 && <circle cx={x} cy={y} r={5} fill={SEV[s.severity].hex} style={{ transformOrigin: `${x}px ${y}px`, animation: 'ring-pulse 1.8s ease-out infinite' }} />}
              <circle cx={x} cy={y} r={5} fill={SEV[s.severity].hex} stroke="#04060c" strokeWidth={2} />
              <text x={lx} y={ly} fontSize="9.5" textAnchor={lx < c - 4 ? 'end' : lx > c + 4 ? 'start' : 'middle'} dominantBaseline="middle" fill={hover === i ? '#fff' : '#94a3b8'}>{s.title.split(' ').slice(0, 2).join(' ')}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const Chart: React.FC<{ r: SpoofResult; attackStart: number }> = ({ r, attackStart }) => {
  const W = 560, H = 150;
  const maxRpm = Math.max(...r.series.map((p) => p.trueRpm)), minRpm = Math.min(...r.series.map((p) => p.reportedRpm));
  const x = (s: number) => (s / (r.series.length - 1)) * W;
  const y = (v: number) => H - ((v - minRpm) / (maxRpm - minRpm || 1)) * (H - 14) - 7;
  const line = (k: 'trueRpm' | 'reportedRpm') => r.series.map((p) => `${x(p.step)},${y(p[k])}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 bg-slate-950/70 rounded-xl border border-white/5" role="img" aria-label="Reported versus true spin rate during a replay attack">
      <line x1={x(attackStart)} x2={x(attackStart)} y1={0} y2={H} stroke="#64748b" strokeDasharray="4" />
      <motion.polyline points={line('trueRpm')} fill="none" stroke="#fb7185" strokeWidth={2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
      <motion.polyline points={line('reportedRpm')} fill="none" stroke="#38bdf8" strokeWidth={1.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
      {r.detectionStep !== null && <line x1={x(r.detectionStep)} x2={x(r.detectionStep)} y1={0} y2={H} stroke="#34d399" strokeWidth={2} />}
    </svg>
  );
};

export const SecurityPanel: React.FC<{ scenarios: SecurityScenario[]; spin?: { rpm: number; radiusMeters: number } }> = ({ scenarios, spin }) => {
  const [hover, setHover] = useState<number | null>(null);
  const [sim, setSim] = useState<SpoofResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    if (!spin) return;
    setBusy(true); setErr(null);
    try { setSim(await spoofSim(spin)); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-5">
      <div className="glass p-5">
        <Eyebrow>Cyber-physical security</Eyebrow>
        <p className="text-sm text-slate-300 mt-1 max-w-3xl">Each scenario turns a cyber attack into a physical consequence and a time to critical. Under 2 hours is a failure: no time for a human to respond. The radar shows exposure on a log scale of that time.</p>
      </div>
      <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
        <div className="glass p-4"><Radar items={scenarios} hover={hover} setHover={setHover} /></div>
        <ul className="space-y-3">
          {scenarios.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              className={`glass p-4 space-y-1.5 transition-colors ${hover === i ? '!border-cyan-300/40' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-bold text-white">{s.title} <span className="text-[10px] font-semibold text-slate-500">· {s.stride} · {s.target}</span></div>
                <StatusBadge s={s.severity} extra={s.timeToCriticalHours !== null ? `${s.timeToCriticalHours} h` : undefined} />
              </div>
              <p className="text-xs text-slate-300">{s.consequence}</p>
              <p className="text-[11px] text-slate-400"><b className="text-slate-300">Detect:</b> {s.detection}</p>
              <p className="text-[11px] text-cyan-200/90"><b>Mitigate:</b> {s.mitigation}</p>
            </motion.li>
          ))}
        </ul>
      </div>
      {spin && (
        <div className="glass p-5 space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={run} disabled={busy} className="btn-glow px-4 py-2.5 text-xs disabled:opacity-60">{busy ? 'Simulating…' : 'Simulate a sensor replay attack'}</button>
            <span className="text-[11px] text-slate-500 max-w-xl">Freezes the RPM feed while true speed climbs; the detector compares it with the accelerometer (a = ω²r).</span>
          </div>
          {err && <div role="alert" className="text-xs text-rose-300">{err}</div>}
          {sim && (
            <>
              <Chart r={sim} attackStart={100} />
              <div className="text-[11px] text-slate-400"><span className="text-rose-300">red</span> true RPM · <span className="text-sky-300">blue</span> reported RPM · <span className="text-emerald-300">green</span> detection · dashed = attack start</div>
              <p className="text-sm text-slate-200">{sim.note} Unsafe over-speed for this design is {sim.unsafeOverspeedPct}%.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};
