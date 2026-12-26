'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useHabitatStore } from '../../store/useHabitatStore';
import { novaReply, resetNova, kbStats, wantsOptions } from '../../lib/kb/engine';
import { findBetterOptions, describeOptions, DesignOption } from '../../lib/kb/optimise';
import type { Reply } from '../../lib/kb/engine';
import { X, Send, RotateCcw, BookOpen, ExternalLink } from 'lucide-react';
import { Mascot } from './Mascot';

interface Msg { id: number; who: 'me' | 'nova'; text: string; sources?: Reply['sources']; chips?: string[]; options?: DesignOption[] }

export const FloatingAICopilot: React.FC = () => {
  const { design, analysis, analyze, loadDesign } = useHabitatStore();
  const [applied, setApplied] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const stats = kbStats();

  useEffect(() => { const a = setTimeout(() => setHint(true), 2500), b = setTimeout(() => setHint(false), 9000); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, thinking, open]);

  const greet = () => {
    resetNova();
    setMsgs([{ id: idRef.current++, who: 'nova', text: `Hi, I'm Nova. Ask me about space habitats the way you'd ask a colleague: radiation, spin gravity, what went wrong on past missions, or what to change in your design. I answer from a built-in library, so I work offline.`, chips: ['What should I do next?', 'What if the rocket explodes?', 'How do Moon landers fail?'] }]);
  };
  useEffect(() => { if (open && !analysis) void analyze(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && msgs.length === 0) greet(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);

  const send = (text?: string) => {
    const q = (text ?? input).trim(); if (!q || thinking) return;
    setInput(''); setMsgs((m) => [...m, { id: idRef.current++, who: 'me', text: q }]); setThinking(true);
    const post = (r: Partial<Msg> & { text: string }, delay: number) => setTimeout(() => { setMsgs((m) => [...m, { id: idRef.current++, who: 'nova', ...r }]); setThinking(false); }, delay);
    if (wantsOptions(q)) {
      if (!analysis) { post({ text: 'I need the physics results first. Give it a second, then ask again.' }, 500); void analyze(); return; }
      findBetterOptions(design, analysis)
        .then((res) => post({ text: describeOptions(res), options: res.options, chips: ['Why does spin rate matter?', 'What should I do next?'] }, 300))
        .catch(() => post({ text: 'The physics engine did not answer, so I could not compare designs. Check that the service is running and try again.' }, 200));
      return;
    }
    const r = novaReply(q, { design, analysis });
    post({ text: r.text, sources: r.sources, chips: r.chips }, 450 + Math.min(900, r.text.length * 2));
  };
  const apply = (o: DesignOption) => {
    loadDesign(o.patch);
    setApplied(o.title); void analyze();
    setMsgs((m) => [...m, { id: idRef.current++, who: 'nova', text: `Done, I loaded "${o.title}" into your design. Open the Habitat Designer to see it in 3D, or the Mission Designer to check cost and risk.`, chips: ['Is it safe now?', 'Find better options for my design'] }]);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-end gap-2" initial={{ opacity: 0, y: 30, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
            <AnimatePresence>
              {hint && (
                <motion.div initial={{ opacity: 0, x: 12, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 12 }} className="relative mb-5 rounded-2xl rounded-br-sm glass px-3.5 py-2 text-xs font-semibold text-cyan-100 shadow-xl whitespace-nowrap">
                  Hi! Ask Nova about your habitat
                </motion.div>
              )}
            </AnimatePresence>
            <motion.button onClick={() => setOpen(true)} aria-label="Open Nova, the space assistant" whileHover={{ scale: 1.1, rotate: -6 }} whileTap={{ scale: 0.93 }}
              animate={{ y: [0, -6, 0] }} transition={{ y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }} className="relative w-[72px] h-[72px] rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
              <span className="absolute inset-2 rounded-full bg-cyan-400/30 animate-[ring-pulse_3s_ease-out_infinite]" aria-hidden />
              <Mascot size={72} className="relative drop-shadow-[0_8px_18px_rgba(34,211,238,0.45)]" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 30, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-2 right-2 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-1rem)] sm:w-[420px] h-[min(600px,82vh)] glass !rounded-2xl border border-cyan-300/20 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] flex flex-col overflow-hidden font-sans text-slate-100" role="dialog" aria-label="Nova, space assistant">
            <div className="p-3 border-b border-white/10 bg-gradient-to-r from-blue-600/15 to-violet-600/15 flex items-center gap-3">
              <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2.8, repeat: Infinity }}><Mascot size={44} thinking={thinking} /></motion.div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-extrabold">Nova <span className="text-cyan-300 font-semibold">· space assistant</span></h4>
                <div className="text-[10px] text-slate-400 flex items-center gap-1"><BookOpen className="w-3 h-3 text-emerald-400" />Offline library: {stats.entries} entries, {stats.orgs}+ agencies</div>
              </div>
              <button onClick={greet} aria-label="Start over" className="p-1.5 rounded-lg text-slate-400 hover:text-white"><RotateCcw className="w-4 h-4" /></button>
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-1.5 rounded-lg text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-[13px]" aria-live="polite">
              {msgs.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={`flex flex-col ${m.who === 'me' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[92%] px-3.5 py-2.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${m.who === 'me' ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-br-md' : 'bg-slate-900/80 border border-white/10 text-slate-200 rounded-bl-md'}`}>{m.text}</div>
                  {m.options && m.options.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                      {m.options.map((o) => <button key={o.title} onClick={() => apply(o)} className="btn-glow px-3 py-1.5 text-[11px]">Apply: {o.title}{applied === o.title ? ' ✓' : ''}</button>)}
                    </div>
                  )}
                  {m.sources && m.sources.length > 0 && (
                    <details className="mt-1 max-w-[92%] text-[10px] text-slate-400">
                      <summary className="cursor-pointer select-none hover:text-cyan-300">Sources ({m.sources.length})</summary>
                      <ul className="mt-1 space-y-0.5 pl-1">
                        {m.sources.map((s) => <li key={s.title}>{s.org}: {s.source}{s.url && <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex ml-1 text-cyan-300" aria-label="Open source"><ExternalLink className="w-3 h-3" /></a>}</li>)}
                      </ul>
                    </details>
                  )}
                  {m.who === 'nova' && m.chips && m.chips.length > 0 && m.id === msgs[msgs.length - 1].id && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                      {m.chips.map((c) => <button key={c} onClick={() => send(c)} className="px-2.5 py-1 rounded-full border border-cyan-300/25 text-[11px] text-cyan-100 hover:bg-cyan-300/10 transition-colors">{c}</button>)}
                    </div>
                  )}
                </motion.div>
              ))}
              {thinking && <div className="flex items-center gap-1 px-3.5 py-3 rounded-2xl rounded-bl-md bg-slate-900/80 border border-white/10 w-fit" aria-label="Nova is thinking"><span className="nova-dot" /><span className="nova-dot" style={{ animationDelay: '.15s' }} /><span className="nova-dot" style={{ animationDelay: '.3s' }} /></div>}
              <div ref={endRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="p-3 border-t border-white/10 flex items-center gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Nova anything about space habitats…" aria-label="Message Nova" className="field flex-1 !py-2.5 text-xs" />
              <button type="submit" aria-label="Send" disabled={!input.trim() || thinking} className="btn-glow p-2.5 disabled:opacity-50"><Send className="w-4 h-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
