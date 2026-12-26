'use client';
import React, { useId } from 'react';

/** Nova, the GravityOS mascot: a small astronaut-bot. Pure SVG, no assets. */
export const Mascot: React.FC<{ size?: number; thinking?: boolean; className?: string }> = ({ size = 64, thinking = false, className = '' }) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="Nova, the GravityOS assistant">
      <defs>
        <radialGradient id={`h${id}`} cx="35%" cy="28%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#dbeafe" /><stop offset="1" stopColor="#93a8d6" /></radialGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1e1b4b" /><stop offset="1" stopColor="#0b1530" /></linearGradient>
        <radialGradient id={`g${id}`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#22d3ee" stopOpacity="0.5" /><stop offset="1" stopColor="#22d3ee" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="50" cy="54" r="46" fill={`url(#g${id})`} />
      {/* antenna */}
      <line x1="50" y1="15" x2="50" y2="6" stroke="#93a8d6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="5" r="4" fill="#67e8f9" />
      <circle cx="50" cy="5" r="4" fill="none" stroke="#67e8f9" strokeWidth="1.5" className="nova-ant" />
      {/* ear pods */}
      <circle cx="11" cy="55" r="7" fill="#8b5cf6" /><circle cx="89" cy="55" r="7" fill="#8b5cf6" />
      <circle cx="11" cy="55" r="3" fill="#c4b5fd" /><circle cx="89" cy="55" r="3" fill="#c4b5fd" />
      {/* helmet */}
      <circle cx="50" cy="55" r="38" fill={`url(#h${id})`} stroke="#6b7fb5" strokeWidth="1.5" />
      {/* visor */}
      <ellipse cx="50" cy="55" rx="29" ry="23" fill={`url(#v${id})`} stroke="#3b82f6" strokeWidth="1.5" />
      <path d="M30 45 Q40 36 56 38" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* eyes */}
      <ellipse cx="40" cy="54" rx="4.4" ry="5.6" fill="#67e8f9" className="nova-eye" />
      <ellipse cx="60" cy="54" rx="4.4" ry="5.6" fill="#67e8f9" className="nova-eye r" />
      {/* mouth */}
      {thinking ? <circle cx="50" cy="66" r="2.6" fill="#67e8f9" /> : <path d="M43 65 Q50 71 57 65" stroke="#67e8f9" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      {/* badge */}
      <circle cx="50" cy="94" r="0" fill="none" />
    </svg>
  );
};
