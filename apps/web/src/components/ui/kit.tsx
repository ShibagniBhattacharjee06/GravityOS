'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { CheckSeverity } from '../../lib/api';

export const SEV = {
  PASS: { text: 'text-emerald-300', bg: 'bg-emerald-500/10', ring: 'border-emerald-400/30', hex: '#34d399', Icon: CheckCircle2, label: 'Pass' },
  WARN: { text: 'text-amber-300', bg: 'bg-amber-500/10', ring: 'border-amber-400/30', hex: '#fbbf24', Icon: AlertTriangle, label: 'Warning' },
  FAIL: { text: 'text-rose-300', bg: 'bg-rose-500/10', ring: 'border-rose-400/30', hex: '#fb7185', Icon: XCircle, label: 'Failure' },
} as const;

export const StatusBadge: React.FC<{ s: CheckSeverity; extra?: string }> = ({ s, extra }) => {
  const { text, bg, ring, Icon, label } = SEV[s];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${text} ${bg} ${ring}`}>
      <Icon className="w-3 h-3" aria-hidden />{label}{extra ? ` · ${extra}` : ''}
    </span>
  );
};

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-300/80 ${className}`}>{children}</div>
);

/** Counts up to a real value when scrolled into view. Shows the final value immediately for reduced-motion users. */
export const Counter: React.FC<{ value: number; decimals?: number; prefix?: string; suffix?: string; className?: string }> = ({ value, decimals = 0, prefix = '', suffix = '', className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(value); return; }
    const c = animate(0, value, { duration: 1.4, ease: 'easeOut', onUpdate: setV });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref} className={`font-numeric ${className}`}>{prefix}{v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
};

/** Circular gauge, 0..1. */
export const Gauge: React.FC<{ value: number; label: string; sub?: string; color?: string; size?: number }> = ({ value, label, sub, color = '#22d3ee', size = 112 }) => {
  const r = size / 2 - 9, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="flex items-center gap-3" role="img" aria-label={`${label} ${Math.round(v * 100)} percent`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(51,65,85,.6)" strokeWidth={8} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v) }}
          transition={{ duration: 1.1, ease: 'easeOut' }} transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" className="fill-white font-numeric" fontSize={size * 0.24} fontWeight={800}>{Math.round(v * 100)}%</text>
      </svg>
      <div>
        <div className="text-sm font-bold text-white">{label}</div>
        {sub && <div className="text-[11px] text-slate-400 max-w-[140px]">{sub}</div>}
      </div>
    </div>
  );
};

export const Tile: React.FC<{ label: string; value: React.ReactNode; sub?: string; accent?: string }> = ({ label, value, sub, accent = 'text-white' }) => (
  <div className="glass p-3.5 !rounded-xl">
    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{label}</div>
    <div className={`text-xl font-extrabold mt-0.5 ${accent}`}>{value}</div>
    {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
  </div>
);

/** Number box that lets you type freely: commits only in-range values, clamps on blur. */
export const NumberInput: React.FC<Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'min' | 'max'> & { value: number; min: number; max: number; onCommit: (v: number) => void }> = ({ value, min, max, onCommit, onBlur, ...rest }) => {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input {...rest} type="number" min={min} max={max} value={draft ?? value}
      onChange={(e) => { setDraft(e.target.value); const v = parseFloat(e.target.value); if (v >= min && v <= max) onCommit(v); }}
      onBlur={(e) => { const v = parseFloat(draft ?? ''); if (!Number.isNaN(v)) onCommit(Math.min(max, Math.max(min, v))); setDraft(null); onBlur?.(e); }} />
  );
};
