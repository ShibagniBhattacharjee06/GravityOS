'use client';

import React, { useState } from 'react';
import { BookOpen, Search, FileText } from 'lucide-react';

export const KnowledgeWorkspace: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('NASA-STD-3001 RPM limits');
  const [results] = useState([
    {
      id: '1',
      title: 'NASA-STD-3001 Vol 2: Human Integration Design Handbook - Artificial Gravity Requirements',
      sourceDoc: 'NASA-STD-3001',
      pageNumber: 142,
      content:
        'For un-adapted human personnel in rotating habitats, rotation speeds exceeding 4.0 RPM introduce significant cross-coupling angular accelerations during head movements, resulting in motion sickness and vestibular illusion. Optimal comfort is achieved between 1.0 RPM and 3.0 RPM with artificial gravity levels between 0.3g and 1.0g.',
    },
    {
      id: '2',
      title: 'ESA Bio-Astronautics Guidelines: Artificial Gravity Target Levels for Bone Preservation',
      sourceDoc: 'ESA-ECLSS-AG-2023',
      pageNumber: 94,
      content:
        'Microgravity exposure causes 1.0-1.5% monthly bone mineral density loss. Continuous artificial gravity levels between 0.3g (Mars Equivalent) and 1.0g (Earth Equivalent) are sufficient to prevent musculoskeletal degeneration and cardiovascular deconditioning.',
    },
  ]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            NASA / ESA Vector Knowledge Library (RAG)
          </h2>
          <p className="text-xs text-slate-400">Search indexed space engineering standards and bio-astronautic publications via pgvector.</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex items-center gap-3 bg-space-900 border border-slate-800 rounded-xl p-2">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search NASA-STD-3001, ESA, or ISRO research docs..."
          className="flex-1 bg-transparent text-xs font-mono text-white outline-none"
        />
        <button className="px-4 py-2 rounded-lg bg-cyan-500 text-black font-mono font-bold text-xs shadow-glow">
          SEARCH VECTOR STORE
        </button>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {results.map((item) => (
          <div key={item.id} className="glass-panel p-5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-400" />
                {item.title}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-space-800 text-slate-400">
                {item.sourceDoc} | Page {item.pageNumber}
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono leading-relaxed bg-space-950 p-3 rounded border border-slate-800">
              "{item.content}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
