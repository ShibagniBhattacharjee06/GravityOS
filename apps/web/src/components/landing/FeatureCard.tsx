'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const FeatureCard: React.FC<{ title: string; body: string; accent: string; art: React.ReactNode; index: number; onClick: () => void }> = ({ title, body, accent, art, index, onClick }) => {
  const move = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <motion.button
      onClick={onClick} onMouseMove={move}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.07 }} whileHover={{ y: -6 }}
      className="group relative text-left glass p-5 overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
      style={{ ['--mx' as any]: '50%', ['--my' as any]: '0%' }}
    >
      <span className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(260px circle at var(--mx) var(--my), ${accent}26, transparent 70%)` }} />
      <div className="relative h-16 mb-4 flex items-end" style={{ color: accent }}>{art}</div>
      <h3 className="relative text-base font-bold text-white">{title}</h3>
      <p className="relative text-[13px] text-slate-400 leading-relaxed mt-1.5">{body}</p>
      <span className="relative mt-3 inline-block text-xs font-semibold" style={{ color: accent }}>Open in app →</span>
    </motion.button>
  );
};

const bars = (hs: number[], fail?: number[]) => (
  <svg viewBox="0 0 120 56" className="h-full w-auto">
    {hs.map((h, i) => <rect key={i} x={i * 12 + 2} y={56 - h} width={9} height={h} rx={2} fill="currentColor" opacity={0.35 + (i % 3) * 0.2} />)}
    {fail?.map((h, i) => <rect key={`f${i}`} x={(hs.length - fail.length + i) * 12 + 2} y={56 - h} width={9} height={h} rx={2} fill="#fb7185" />)}
  </svg>
);

export const ART = {
  designer: bars([22, 34, 48, 30, 40]),
  risk: bars([6, 14, 26, 40, 50, 38, 24, 12, 6], [3, 6]),
  security: (
    <svg viewBox="0 0 64 56" className="h-full w-auto">
      {[24, 16, 8].map((r) => <circle key={r} cx="32" cy="28" r={r} fill="none" stroke="currentColor" opacity="0.25" />)}
      <polygon points="32,6 52,22 44,46 20,44 12,22" fill="currentColor" opacity="0.25" stroke="currentColor" />
      <circle cx="52" cy="22" r="2.5" fill="#fb7185" />
    </svg>
  ),
  ledger: (
    <svg viewBox="0 0 120 56" className="h-full w-auto">
      {[0, 1, 2].map((i) => <g key={i}><rect x={i * 40 + 2} y="14" width="30" height="28" rx="6" fill="none" stroke="currentColor" /><rect x={i * 40 + 8} y="22" width="18" height="4" rx="2" fill="currentColor" opacity="0.6" />{i < 2 && <path d={`M${i * 40 + 32} 28h8`} stroke="currentColor" strokeWidth="2" />}</g>)}
    </svg>
  ),
  precedents: (
    <svg viewBox="0 0 120 56" className="h-full w-auto">
      <path d="M4 38h112" stroke="currentColor" opacity="0.3" />
      {[10, 34, 58, 82, 106].map((x, i) => <g key={x}><circle cx={x} cy="38" r="4" fill="currentColor" /><path d={`M${x} 34V${i % 2 ? 14 : 22}`} stroke="currentColor" opacity="0.5" /></g>)}
    </svg>
  ),
};
