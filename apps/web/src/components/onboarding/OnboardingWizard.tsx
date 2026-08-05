'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { Sparkles, ArrowRight, CheckCircle2, Wand2 } from 'lucide-react';

export const OnboardingWizard: React.FC = () => {
  const { showOnboarding, setShowOnboarding, setDesignParam, setActiveWorkspace } = useHabitatStore();
  const [step, setStep] = useState(1);
  const [selectedMission, setSelectedMission] = useState('Mars Transfer');
  const [selectedGravity, setSelectedGravity] = useState('1.0g');

  if (!showOnboarding) return null;

  const handleFinish = () => {
    let targetG = 1.0;
    if (selectedGravity === '0.16g') targetG = 0.16;
    if (selectedGravity === '0.38g') targetG = 0.38;

    let radius = 180.0;
    if (targetG === 0.38) radius = 108.5;
    if (targetG === 0.16) radius = 60.0;

    const omega = Math.sqrt((targetG * 9.80665) / radius);
    const rpm = (omega * 60) / (2 * Math.PI);

    setDesignParam('radiusMeters', radius);
    setDesignParam('rpm', Number(rpm.toFixed(2)));

    setShowOnboarding(false);
    setActiveWorkspace('HABITAT_DESIGNER');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="max-w-xl w-full linear-card p-8 border border-blue-500/30 shadow-2xl space-y-6 relative bg-slate-950">
        <div className="flex items-center justify-between text-xs font-semibold border-b border-slate-800 pb-3">
          <span className="text-blue-400 flex items-center gap-1.5 font-bold">
            <Sparkles className="w-4 h-4 text-blue-400" /> Mission Onboarding
          </span>
          <span className="text-slate-400 font-numeric">Step {step} of 3</span>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white tracking-tight">Select Mission Destination</h2>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'Mars Transfer', label: '🚀 Mars Transfer Cycler' },
                { id: 'Moon Base', label: '🌕 Lunar Acclimation Station' },
                { id: 'Deep Space', label: '🛰️ Deep Space Station Ring' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedMission(item.id)}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    selectedMission === item.id ? 'bg-blue-600/10 border-blue-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="font-bold text-sm">{item.label}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="w-full linear-button-primary py-3 text-xs font-bold flex items-center justify-center gap-2">
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white tracking-tight">Select Target Gravity</h2>
            <div className="grid grid-cols-3 gap-3">
              {['0.16g', '0.38g', '1.0g'].map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGravity(g)}
                  className={`p-4 rounded-xl text-center border font-numeric font-bold transition-all ${
                    selectedGravity === g ? 'bg-blue-600/10 border-blue-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="w-1/3 py-3 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">Back</button>
              <button onClick={() => setStep(3)} className="w-2/3 linear-button-primary py-3 text-xs font-bold flex items-center justify-center gap-2">
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-center">
            <h2 className="text-xl font-bold text-white tracking-tight">Ready to Create Project</h2>
            <button onClick={handleFinish} className="w-full linear-button-primary py-3 text-xs font-bold">
              ✨ Finish & Open Designer
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
