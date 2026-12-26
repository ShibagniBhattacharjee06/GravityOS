'use client';

import React from 'react';

const RINGS = [
  { size: 250, dur: 22, rev: false, dot: '#67e8f9' },
  { size: 360, dur: 34, rev: true, dot: '#a78bfa' },
  { size: 470, dur: 52, rev: false, dot: '#93c5fd' },
];

/** Decorative planet with tilted orbital paths, orbiting satellites and a rotating ring habitat. */
export const OrbitScene: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`relative aspect-square ${className}`} aria-hidden>
    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.22),transparent_62%)]" />
    {/* planet */}
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[26%] aspect-square rounded-full"
      style={{ background: 'radial-gradient(circle at 32% 28%, #fda4af 0%, #c2410c 38%, #7c2d12 70%, #3b0d06 100%)', boxShadow: '0 0 60px 8px rgba(251,113,133,0.25), inset -16px -10px 30px rgba(0,0,0,.55)' }} />
    {RINGS.map((r, i) => (
      <div key={r.size} className="absolute left-1/2 top-1/2" style={{ width: `${(r.size / 470) * 100}%`, aspectRatio: '1', transform: `translate(-50%,-50%) rotate(${-18 + i * 14}deg) scaleY(0.38)` }}>
        <div className="absolute inset-0 rounded-full border border-cyan-200/20" style={{ borderStyle: i === 1 ? 'dashed' : 'solid' }} />
        <div className="absolute inset-0" style={{ animation: `orbit-spin ${r.dur}s linear infinite ${r.rev ? 'reverse' : 'normal'}` }}>
          <div className="absolute -left-1 top-1/2 -translate-y-1/2" style={{ transform: 'scaleY(2.63)' }}>
            {i === 0 ? (
              // ring habitat glyph
              <svg width="26" height="26" viewBox="0 0 26 26" style={{ animation: 'orbit-spin 6s linear infinite' }}>
                <circle cx="13" cy="13" r="9" fill="none" stroke="#e0f2fe" strokeWidth="2.2" />
                <path d="M13 4v18M4 13h18" stroke="#7dd3fc" strokeWidth="1" />
                <circle cx="13" cy="13" r="2" fill="#e0f2fe" />
              </svg>
            ) : (
              <span className="block w-2.5 h-2.5 rounded-full" style={{ background: r.dot, boxShadow: `0 0 12px 2px ${r.dot}` }} />
            )}
          </div>
        </div>
      </div>
    ))}
    {/* drifting spacecraft */}
    <svg className="absolute left-0 top-[14%] w-10 h-10 opacity-80" viewBox="0 0 40 40" style={{ animation: 'float-y 7s ease-in-out infinite' }}>
      <path d="M20 3l5 12v14l-5 6-5-6V15z" fill="#e2e8f0" /><path d="M15 22l-7 8 7-2zM25 22l7 8-7-2z" fill="#94a3b8" /><circle cx="20" cy="14" r="2" fill="#38bdf8" />
    </svg>
  </div>
);
