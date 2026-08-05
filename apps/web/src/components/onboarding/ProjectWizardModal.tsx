'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../../store/useHabitatStore';
import { Sparkles, ArrowRight, CheckCircle2, Minus, Plus, Wand2 } from 'lucide-react';

export const ProjectWizardModal: React.FC = () => {
  const { showOnboarding, setShowOnboarding, setDesignParam, setActiveWorkspace } = useHabitatStore();
  const [step, setStep] = useState(1);
  const [selectedMission, setSelectedMission] = useState('Mars Transfer');
  const [crewSize, setCrewSize] = useState(8);
  const [selectedGravity, setSelectedGravity] = useState('0.38g');

  if (!showOnboarding) return null;

  const handleFinish = () => {
    let targetG = 0.38;
    if (selectedGravity === '0.16g') targetG = 0.16;
    if (selectedGravity === '1.0g') targetG = 1.0;

    let radius = 180.0;
    if (targetG === 0.38) radius = 108.5;
    if (targetG === 0.16) radius = 60.0;

    const omega = Math.sqrt((targetG * 9.80665) / radius);
    const rpm = (omega * 60) / (2 * Math.PI);

    setDesignParam('radiusMeters', radius);
    setDesignParam('rpm', Number(rpm.toFixed(2)));
    setDesignParam('crewCapacity', crewSize);
    setDesignParam('commitMessage', `v1.0 Baseline ${selectedMission} (${crewSize} Crew @ ${selectedGravity})`);

    useHabitatStore.setState({
      activeProjectName: `${selectedMission} Initiative`,
      activeMissionName: `${selectedMission} Primary`,
    });

    setShowOnboarding(false);
    setActiveWorkspace('HABITAT_DESIGNER');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans">
      <div className="max-w-xl w-full linear-card p-8 border border-blue-500/30 shadow-2xl space-y-6 relative bg-slate-950">
        {/* Top Progress Bar & Header */}
        <div className="space-y-2 border-b border-slate-800 pb-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-blue-400 flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4 text-blue-400" /> Create New Space Project
            </span>
            <span className="text-slate-400 font-numeric">Step {step} of 4</span>
          </div>

          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Mission Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">🚀 Step 1: Select Mission Profile</h2>
              <p className="text-xs text-slate-400">Choose the destination for your artificial gravity station.</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'Mars Transfer', icon: '🚀', label: 'Mars Transfer Cycler', desc: 'Deep-space habitat for 6-month Earth to Mars crew voyage.' },
                { id: 'Moon Base', icon: '🌕', label: 'Lunar Acclimation Station', desc: 'Orbital station matching Moon surface gravity (0.16g).' },
                { id: 'Deep Space', icon: '🛰️', label: 'Deep Space Orbital Ring', desc: 'Long-duration multi-year commercial station (1.0g Earth normal).' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedMission(item.id)}
                  className={`w-full p-4 rounded-xl text-left border transition-all ${
                    selectedMission === item.id
                      ? 'bg-blue-600/10 border-blue-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-blue-400 flex items-center gap-2">
                      <span>{item.icon}</span> {item.label}
                    </span>
                    {selectedMission === item.id && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full linear-button-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Next: Crew Capacity</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Crew Capacity with Direct Dual Numeric Input */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">👨‍🚀 Step 2: Select Crew Capacity</h2>
              <p className="text-xs text-slate-400">Specify exact astronaut headcount for life support calculation.</p>
            </div>

            {/* Direct Dual Numeric Input + Stepper Buttons */}
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setCrewSize((prev) => Math.max(1, prev - 1))}
                  className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-lg transition-all"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <div className="linear-card px-6 py-3 border border-slate-800 text-center min-w-[180px]">
                  <div className="text-[10px] text-slate-400 font-medium uppercase">Crew Members</div>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={crewSize}
                    onChange={(e) => setCrewSize(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full bg-transparent text-center text-3xl font-extrabold text-blue-400 font-numeric outline-none"
                  />
                </div>

                <button
                  onClick={() => setCrewSize((prev) => Math.min(100, prev + 1))}
                  className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {/* Auxiliary Slider for Dragging */}
              <div className="pt-2">
                <input
                  type="range"
                  min="1"
                  max="64"
                  value={crewSize}
                  onChange={(e) => setCrewSize(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-500 h-2 bg-slate-900 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="w-1/3 py-3.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700">Back</button>
              <button onClick={() => setStep(3)} className="w-2/3 linear-button-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-lg">
                <span>Next: Target Gravity</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Target Gravity */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">⚖️ Step 3: Select Target Gravity</h2>
              <p className="text-xs text-slate-400">Select artificial gravity level to preserve crew bone density.</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { id: '0.16g', label: '0.16 g', desc: 'Moon Surface' },
                { id: '0.38g', label: '0.38 g', desc: 'Mars Surface' },
                { id: '1.0g', label: '1.00 g', desc: 'Earth Normal' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedGravity(item.id)}
                  className={`p-4 rounded-xl text-center border transition-all ${
                    selectedGravity === item.id
                      ? 'bg-blue-600/10 border-blue-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-xl text-blue-400 font-numeric">{item.label}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{item.desc}</div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="w-1/3 py-3.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700">Back</button>
              <button onClick={() => setStep(4)} className="w-2/3 linear-button-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-lg">
                <span>Next: Generate Design</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Generate Design */}
        {step === 4 && (
          <div className="space-y-6 text-center">
            <div className="space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center">
                <Wand2 className="w-7 h-7 animate-pulse" />
              </div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">✨ Ready to Generate Initial Habitat</h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                GravityOS will auto-calculate starting radius and rotation speed compliant with NASA-STD-3001.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-left text-xs font-numeric space-y-2">
              <div className="flex justify-between"><span className="text-slate-400">Mission Target:</span> <span className="text-white font-bold">{selectedMission}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Crew Size:</span> <span className="text-white font-bold">{crewSize} Astronauts</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Target Gravity:</span> <span className="text-blue-400 font-bold">{selectedGravity}</span></div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(3)} className="w-1/3 py-3.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700">Back</button>
              <button onClick={handleFinish} className="w-2/3 linear-button-primary py-3.5 text-sm flex items-center justify-center gap-2 shadow-lg font-bold">
                <span>✨ Generate Habitat & Open CAD</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
