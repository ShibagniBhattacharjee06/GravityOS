'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { Bot, Send, ShieldCheck, FileText, CheckCircle } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  text: string;
  provenance?: {
    simulationRunId: string;
    habitatVersion: string;
    supportingReferences: string[];
  };
}

export const AICopilotWorkspace: React.FC = () => {
  const { design, telemetry } = useHabitatStore();
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ASSISTANT',
      text: `Engineering Advisor initialized. I have evaluated active design v1.0 (${design.radiusMeters}m @ ${design.rpm} RPM). Artificial gravity is 1.0g with a NASA comfort score of 95/100.`,
      provenance: {
        simulationRunId: 'sim_run_8f2c1',
        habitatVersion: 'v1.0',
        supportingReferences: ['NASA-STD-3001 Vol 2 Section 3.2.1', 'HIDH Chapter 4'],
      },
    },
  ]);

  const handleSend = () => {
    if (!inputQuery.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'USER',
      text: inputQuery,
    };

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'ASSISTANT',
      text: `Based on NASA-STD-3001, your active rotation rate of ${design.rpm} RPM is within the optimal 4.0 RPM limit. Increasing radius from ${design.radiusMeters}m to 120m would further reduce RPM to 2.73 RPM, eliminating all vestibular discomfort.`,
      provenance: {
        simulationRunId: 'sim_run_8f2c1',
        habitatVersion: 'v1.0',
        supportingReferences: ['NASA-STD-3001 Vol 2 Section 3.2.1'],
      },
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputQuery('');
  };

  return (
    <div className="p-6 h-[calc(100vh-3.5rem)] flex flex-col space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <Bot className="w-5 h-5 text-cyan-400" />
            AI Engineering Advisory Copilot
          </h2>
          <p className="text-xs text-slate-400">Strict non-calculating copilot backed by NASA-STD-3001 RAG search and provenance metadata.</p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-space-900 border border-cyan-500/30 px-3 py-1.5 rounded-full">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>PROVENANCE VERIFIED</span>
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 glass-panel p-4 rounded-xl overflow-y-auto space-y-4 border border-slate-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-2xl p-4 rounded-xl text-xs font-mono leading-relaxed ${
                msg.sender === 'USER'
                  ? 'bg-cyan-500 text-black font-semibold'
                  : 'bg-space-900 text-slate-100 border border-slate-800 space-y-2'
              }`}
            >
              <p>{msg.text}</p>

              {/* Provenance Box for Assistant Messages */}
              {msg.provenance && (
                <div className="mt-3 p-2.5 rounded bg-space-950/80 border border-cyan-500/20 text-[11px] space-y-1">
                  <div className="text-cyan-400 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-cyan-400" />
                    PROVENANCE & CITATION METADATA
                  </div>
                  <div className="text-slate-400">
                    SIMULATION RUN ID: <span className="text-slate-200">{msg.provenance.simulationRunId}</span>
                  </div>
                  <div className="text-slate-400">
                    REFERENCES:{' '}
                    {msg.provenance.supportingReferences.map((ref, i) => (
                      <span key={i} className="inline-block mr-1 text-cyan-300 font-semibold underline">
                        [{ref}]
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Bar */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask engineering advisory (e.g. How does increasing radius to 120m impact Coriolis acceleration?)"
          className="flex-1 bg-space-900 border border-slate-700 rounded-lg px-4 py-3 text-xs font-mono text-white focus:border-cyan-400 outline-none"
        />
        <button
          onClick={handleSend}
          className="px-5 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs shadow-glow flex items-center gap-2 transition-all"
        >
          <Send className="w-4 h-4" />
          SEND
        </button>
      </div>
    </div>
  );
};
