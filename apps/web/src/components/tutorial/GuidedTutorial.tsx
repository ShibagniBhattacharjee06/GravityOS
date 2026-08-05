'use client';

import React, { useState } from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';

export const GuidedTutorial: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 max-w-sm w-full linear-card p-5 border border-blue-500/40 shadow-2xl space-y-3 bg-slate-950 font-sans">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-blue-400" />
          Interactive Tutorial
        </span>
        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed">
        Adjust the <strong>Habitat Radius</strong> input box or slider to see real-time 3D station changes and NASA comfort scores!
      </p>
    </div>
  );
};
