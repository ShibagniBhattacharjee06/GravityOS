'use client';
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { Precedent } from '../../lib/api';
import { Eyebrow } from '../ui/kit';

const AGENCY: Record<string, string> = { 'NASA/JPL': '#38bdf8', 'NASA OIG': '#60a5fa', ISRO: '#fbbf24', GAO: '#a78bfa' };

export const PrecedentsPanel: React.FC<{ items: Precedent[] }> = ({ items }) => {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState<string | null>(null);
  const agencies = useMemo(() => ['All', ...Array.from(new Set(items.map((p) => p.agency)))], [items]);
  const list = useMemo(() => items.filter((p) => filter === 'All' || p.agency === filter).sort((a, b) => b.year - a.year), [items, filter]);

  return (
    <div className="space-y-5">
      <div className="glass p-5 space-y-3">
        <Eyebrow>Mission precedents</Eyebrow>
        <p className="text-sm text-slate-300 max-w-3xl">Real findings and failures, each tied to the safeguard GravityOS applies. Summaries come from public reports and press coverage: check each source before quoting it.</p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by agency">
          {agencies.map((a) => (
            <button key={a} role="tab" aria-selected={filter === a} onClick={() => setFilter(a)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${filter === a ? 'bg-cyan-300/15 border-cyan-300/40 text-cyan-100' : 'border-white/10 text-slate-400 hover:text-white'}`}>{a}</button>
          ))}
        </div>
      </div>

      <ol className="relative pl-6">
        <span className="absolute left-[7px] top-2 bottom-2 w-px bg-white/10" aria-hidden />
        {list.map((p, i) => {
          const isOpen = open === p.id; const c = AGENCY[p.agency] ?? '#94a3b8';
          return (
            <motion.li key={p.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative mb-3">
              <span className="absolute -left-6 top-5 w-3.5 h-3.5 rounded-full border-2 border-[#04060c]" style={{ background: c, boxShadow: `0 0 12px ${c}88` }} aria-hidden />
              <div className="glass overflow-hidden">
                <button onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen} className="w-full text-left p-4 flex items-start justify-between gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-bold" style={{ color: c }}><span className="font-numeric">{p.year}</span><span>{p.agency}</span></div>
                    <div className="text-sm font-bold text-white">{p.title}</div>
                    <div className="flex flex-wrap gap-1.5 pt-1">{p.mapsTo.map((t) => <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-400">{t}</span>)}</div>
                  </div>
                  <ChevronDown className={`w-4 h-4 mt-1 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                      <div className="px-4 pb-4 space-y-3 text-[13px]">
                        <div><div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">What happened</div><p className="text-slate-300 mt-0.5">{p.lesson}</p></div>
                        <div className="rounded-xl bg-cyan-300/5 border border-cyan-300/15 p-3"><div className="text-[10px] uppercase tracking-wider text-cyan-300 font-bold">GravityOS safeguard</div><p className="text-slate-200 mt-0.5">{p.safeguard}</p></div>
                        <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">Read the source <ExternalLink className="w-3 h-3" /></a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
};
