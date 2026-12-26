'use client';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link2, Lock, Loader2 } from 'lucide-react';
import { LedgerEntry, Verification, loadLedger, seal, verify } from '../../lib/ledger';
import { MissionInput, SynthesisResult } from '../../lib/api';
import { Eyebrow } from '../ui/kit';

/** Colour fingerprint derived from the hash itself, so two different hashes look different. */
const Fingerprint: React.FC<{ hash: string }> = ({ hash }) => (
  <span className="inline-flex gap-px align-middle" aria-hidden>
    {Array.from({ length: 8 }, (_, i) => <i key={i} className="w-1.5 h-4 rounded-[2px]" style={{ background: `hsl(${parseInt(hash.slice(i * 8, i * 8 + 4), 16) % 360} 70% 60%)` }} />)}
  </span>
);

export const LedgerPanel: React.FC<{ mission: MissionInput; result: SynthesisResult }> = ({ mission, result }) => {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [v, setV] = useState<Record<number, Verification | 'busy'>>({});
  useEffect(() => setEntries(loadLedger()), []);

  const rec = result.candidates.find((c) => c.id === result.recommendedId);
  const doSeal = async () => setEntries(await seal(`${result.environment.name}: ${rec?.name}`, mission, result));
  const doVerify = async (e: LedgerEntry) => {
    setV((p) => ({ ...p, [e.index]: 'busy' }));
    const r = await verify(e);
    setV((p) => ({ ...p, [e.index]: r }));
  };
  const list = entries.slice().reverse();

  return (
    <div className="space-y-5">
      <div className="glass p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <Eyebrow><span className="inline-flex items-center gap-1.5"><Lock className="w-3 h-3" />Design ledger</span></Eyebrow>
          <p className="text-sm text-slate-300 mt-1">Sealing stores the mission inputs and a SHA-256 of the full result, chained to the previous entry. Verify re-runs the engine and checks it still produces the same result.</p>
          <p className="text-[11px] text-slate-500 mt-1">This detects edits and engine drift. It is not a signature: someone with access to this browser could rewrite the whole chain.</p>
        </div>
        <button onClick={doSeal} className="btn-glow px-5 py-3 text-xs">Seal this design</button>
      </div>

      {list.length === 0 && <div className="glass p-6 text-sm text-slate-400">No sealed designs yet. Seal one to start the chain.</div>}

      <ol className="relative pl-7">
        {list.length > 0 && <span className="absolute left-[11px] top-3 bottom-3 w-px bg-gradient-to-b from-emerald-300/60 via-cyan-300/30 to-transparent" aria-hidden />}
        <AnimatePresence initial={false}>
          {list.map((e) => {
            const st = v[e.index];
            return (
              <motion.li key={e.hash} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="relative mb-4">
                <span className="absolute -left-7 top-4 w-[23px] h-[23px] rounded-full grid place-items-center bg-[#04060c] border border-emerald-300/50"><Link2 className="w-3 h-3 text-emerald-300" /></span>
                <div className="glass p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="text-sm font-bold text-white">Block #{e.index} · {e.label}</div>
                      <div className="text-[11px] text-slate-500 font-numeric">{new Date(e.time).toLocaleString()} · {e.mission.crewSize} crew · {e.mission.durationDays} d</div>
                    </div>
                    <button onClick={() => doVerify(e)} disabled={st === 'busy'} className="btn-ghost px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5">
                      {st === 'busy' && <Loader2 className="w-3 h-3 animate-spin" />}Verify
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 text-[11px] font-numeric">
                    <div className="rounded-lg bg-slate-950/60 p-2"><div className="text-slate-500">previous</div><Fingerprint hash={e.prevHash} /> <span className="text-slate-400">{e.prevHash.slice(0, 12)}…</span></div>
                    <div className="rounded-lg bg-slate-950/60 p-2"><div className="text-slate-500">this block</div><Fingerprint hash={e.hash} /> <span className="text-slate-300">{e.hash.slice(0, 12)}…</span></div>
                  </div>
                  {st && st !== 'busy' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status" className={`text-xs font-semibold ${st.chainOk && st.reproduced !== false ? 'text-emerald-300' : 'text-rose-300'}`}>{st.detail}</motion.div>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
};
