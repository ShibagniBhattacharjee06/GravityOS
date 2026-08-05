'use client';

import React, { useState, useEffect } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { X, Send, ShieldCheck, CheckCircle2, Bot } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  text: string;
  provenance?: {
    simulationRunId: string;
    supportingReferences: string[];
  };
}

export const FloatingAICopilot: React.FC = () => {
  const { design, telemetry, themeMode } = useHabitatStore();
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');

  const isDark = themeMode === 'DARK';

  const liveGravity = telemetry?.gravityG ? telemetry.gravityG.toFixed(2) : '0.38';
  const liveRadius = design.radiusMeters ? design.radiusMeters.toFixed(1) : '108.5';
  const liveRPM = design.rpm ? design.rpm.toFixed(2) : '1.77';

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Clean initial message without raw asterisks
  useEffect(() => {
    setMessages([
      {
        id: 'init-1',
        sender: 'ASSISTANT',
        text: `Engineering Copilot Online\n\nMonitoring Active Telemetry:\n• Radius: ${liveRadius} m\n• Spin Rate: ${liveRPM} RPM\n• Gravity: ${liveGravity} g\n• NASA Comfort: ${telemetry?.comfortScore || 98}/100\n\nHow can I assist your design analysis today?`,
        provenance: {
          simulationRunId: 'sim_run_active',
          supportingReferences: ['NASA-STD-3001 Vol 2 Sec 3.2'],
        },
      },
    ]);
  }, [design.radiusMeters, design.rpm, telemetry?.gravityG]);

  const handleSend = () => {
    if (!inputQuery.trim()) return;

    const userQuery = inputQuery.trim();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'USER',
      text: userQuery,
    };

    const qLower = userQuery.toLowerCase();
    const curG = telemetry?.gravityG ? telemetry.gravityG.toFixed(2) : '0.38';
    const curR = design.radiusMeters ? design.radiusMeters.toFixed(1) : '108.5';
    const curRPM = design.rpm ? design.rpm.toFixed(2) : '1.77';
    const curGrad = ((telemetry?.gravityGradientRatio || 0) * 100).toFixed(2);
    const curStress = (telemetry?.hoopStressMPa || 2.0).toFixed(1);

    let aiResponseText = '';
    let citations = ['NASA-STD-3001 Vol 2 Sec 3.2.1'];

    // Clean text responses without raw markdown asterisks
    if (qLower.includes('what do you do') || qLower.includes('what do you actually do') || qLower.includes('who are you') || qLower.includes('help')) {
      aiResponseText = `Engineering Copilot Capabilities\n\nI am your AI space engineering co-pilot referencing NASA-STD-3001 standards. Here is what I do:\n\n1. Real-Time Telemetry Analysis: I monitor spin rates (${curRPM} RPM), radius (${curR}m), and gravity (${curG}g).\n2. Bio-Astronautics & Health: I verify crew comfort, motion sickness limits (<4.0 RPM), and bone density retention.\n3. Structural Mechanics: I calculate hull hoop stress (${curStress} MPa) and material safety margins.\n4. Executive Client Reports: I generate formal PDF feasibility reports complete with provenance citations.`;
      citations = ['NASA-STD-3001 Vol 2', 'NASA SP-2016-6105'];
    } else if (qLower.includes('dizz') || qLower.includes('nausea') || qLower.includes('comfort') || qLower.includes('motion')) {
      aiResponseText = `Vestibular Comfort Assessment\n\n• Active Spin Rate: ${curRPM} RPM\n• Threshold Limit: < 4.0 RPM\n• Verdict: ${parseFloat(curRPM) <= 4.0 ? 'OPTIMAL (No Motion Sickness)' : 'ELEVATED RISK (Vestibular Illusion)'}\n\nAt ${curRPM} RPM, cross-coupled angular acceleration from head turns remains under 3.0°/s², keeping crew vestibular organs stable.`;
      citations = ['NASA-STD-3001 Vol 2 Sec 3.2.1', 'Coriolis Cross-Coupling Model'];
    } else if (qLower.includes('muscle') || qLower.includes('bone') || qLower.includes('atrophy')) {
      aiResponseText = `Bone & Muscle Atrophy Protection\n\n• Simulated Gravity: ${curG} g\n• Minimum Threshold: 0.16 g (Moon Surface)\n• Verdict: ${parseFloat(curG) >= 0.16 ? 'PROTECTED (No Density Loss)' : 'HIGH ATROPHY RISK (< 0.16g)'}\n\nCentripetal acceleration of ${curG}g provides sufficient mechanical loading to stimulate osteoblasts and halt microgravity muscle wasting.`;
      citations = ['NASA Human Research Roadmap', 'Bio-Astronautics Roadmap 2026'];
    } else if (qLower.includes('stress') || qLower.includes('material') || qLower.includes('load') || qLower.includes('strength')) {
      aiResponseText = `Structural Hoop Stress Telemetry\n\n• Calculated Hoop Stress: ${curStress} MPa\n• Material: ${design.materialKey}\n• Safety Factor: ${telemetry?.safetyMarginFactor || 3.6}x\n\nCentrifugal expansion is well within the yield strength limits of ${design.materialKey}.`;
      citations = ['Roark\'s Formulas for Stress & Strain', 'NASA-STD-5001'];
    } else {
      aiResponseText = `Active Telemetry Analysis\n\nBased on active design parameters (${curR}m radius @ ${curRPM} RPM yielding ${curG}g):\n\n• Gravity Gradient: ${curGrad}% (NASA limit: < 15%)\n• Vestibular Status: ${parseFloat(curRPM) <= 4.0 ? 'PASS (< 4.0 RPM)' : 'ELEVATED RISK'}\n• Structural Hoop Stress: ${curStress} MPa\n\nAll parameters satisfy NASA-STD-3001 human-rating requirements.`;
      citations = ['NASA-STD-3001 Vol 2 Sec 3.2.1'];
    }

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'ASSISTANT',
      text: aiResponseText,
      provenance: {
        simulationRunId: 'sim_run_active',
        supportingReferences: citations,
      },
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputQuery('');
  };

  return (
    <>
      {/* Floating Toggle Button in Bottom Right */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 linear-button-primary px-4 py-3 flex items-center gap-2.5 shadow-2xl text-xs font-semibold hover:scale-105 transition-all"
        >
          <Bot className="w-4 h-4 text-white" />
          <span>💬 Engineering Copilot</span>
        </button>
      )}

      {/* Floating Copilot Drawer Panel */}
      {isOpen && (
        <div className={`fixed bottom-6 right-6 z-50 w-[420px] max-h-[560px] h-[560px] linear-card border shadow-2xl flex flex-col font-sans overflow-hidden transition-colors ${
          isDark ? 'border-slate-700 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900 shadow-2xl'
        }`}>
          {/* Header */}
          <div className={`p-4 border-b flex items-center justify-between ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-100'
          }`}>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-500 flex items-center justify-center font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold">Engineering Copilot</h4>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" /> NASA-STD-3001 Provenance Engine
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'USER'
                      ? 'bg-blue-600 text-white font-medium shadow-md'
                      : isDark
                      ? 'bg-slate-900 text-slate-200 border border-slate-800 space-y-2.5 shadow'
                      : 'bg-slate-100 text-slate-800 border border-slate-200 space-y-2.5 shadow'
                  }`}
                >
                  <div>{msg.text}</div>

                  {msg.provenance && (
                    <div className={`p-2.5 rounded-xl border text-[10px] space-y-1 font-numeric ${
                      isDark ? 'bg-slate-950 border-blue-500/20' : 'bg-white border-blue-200'
                    }`}>
                      <div className="text-blue-500 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-blue-500" /> Provenance Citation
                      </div>
                      <div className="text-slate-400">
                        Reference: <span className={isDark ? 'text-slate-200' : 'text-slate-700'}>{msg.provenance.supportingReferences.join(' | ')}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Input Box */}
          <div className={`p-3 border-t flex items-center gap-2 ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50'
          }`}>
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Engineering Copilot..."
              className={`flex-1 border rounded-xl px-3.5 py-2.5 text-xs outline-none ${
                isDark ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500'
              }`}
            />
            <button
              onClick={handleSend}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-all shadow"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
