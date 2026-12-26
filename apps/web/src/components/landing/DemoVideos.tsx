'use client';
import React, { useState } from 'react';
import { Eyebrow } from '../ui/kit';

// The text describes what each recording shows. Re-record with scripts/record-demos.mjs and update it together.
const CLIPS = [
  {
    id: 'full-demo', label: 'Full tour', title: 'Full tour: every feature, one pass',
    screen: ['The landing page and its live numbers', 'Mission Designer: destination, crew, duration and failure modes', 'Risk, Security, Design Ledger and Precedents', 'The 3D Habitat Designer and its four views', 'Nova, the assistant, finding and applying a fix'],
    doing: 'All eight clips back to back, in the order you would normally work: describe the mission, get designs, stress them, record the result, then refine it.',
    benefit: 'You see the whole path from "where are we going" to a design you can explain, in about four minutes.',
    limit: 'It is a concept-stage tool. It does not replace detailed engineering analysis or certification.',
    steps: ['Watch this first', 'Then open the tab for the feature you care about'],
  },
  {
    id: 'overview', label: 'Overview', title: 'What GravityOS is',
    screen: ['The title and the "Launch Mission Designer" button', 'A live analysis of a 6-person, 500-day Mars surface mission', 'The five feature cards', 'The three-step workflow'],
    doing: 'When the page loads it asks the physics engine to size a real mission. The counters and the recommended design are the engine\'s answer, not typed-in figures.',
    benefit: 'A new visitor sees what the tool produces before entering anything.',
    limit: 'If the engine is not running, the page shows an error and a retry button instead of numbers.',
    steps: ['Scroll to see the live analysis', 'Press Launch Mission Designer'],
  },
  {
    id: 'mission-designer', label: 'Mission Designer', title: 'Mission Designer',
    screen: ['Low Earth Orbit, then the Moon, are selected and the recommended design changes', 'Crew is set to 12 and duration to 900 days', 'Mars is selected: mass, delivered cost, crew dose and power update', 'The Failure modes tab lists each check as pass or warning'],
    doing: 'For each destination it builds candidate habitats, sizes shielding, power and radiators, runs a first-pass "pre-mortem", corrects what it can, and ranks the candidates by failures, warnings, then mass.',
    benefit: 'Problems such as too much radiation or too little power show up while changing the design is still free, and you see roughly what a late fix would cost.',
    limit: 'Costs are illustrative: they scale with the launch price you enter.',
    steps: ['Choose a destination', 'Type crew size and duration', 'Read the recommended design', 'Open Failure modes'],
  },
  {
    id: 'risk', label: 'Risk', title: 'Probabilistic Risk Analysis',
    screen: ['The Risk tab for the Mars design: 74% robustness', 'The design margin is dragged down to 1.00 and robustness falls to 60%', 'The margin is dragged up to 2.00 and robustness reaches 100%, with more mass', 'The mass histogram is replayed'],
    doing: 'It simulates 2,000 possible futures, varying shielding, cosmic-ray dose, power load, mass growth, solar output and structural strength, then counts how many end in a hard failure.',
    benefit: 'A design that passes on paper can still fail often. This shows how often, and what extra margin buys you.',
    limit: 'The ranges being varied are stated assumptions, not measured failure statistics.',
    steps: ['Open the Risk tab', 'Read the chance of each failure', 'Drag the margin slider and compare'],
  },
  {
    id: 'security', label: 'Security', title: 'Cyber-Physical Security',
    screen: ['Deep-space transit is selected, so the habitat spins for gravity', 'A radar and a list show attacks on spin control, sensors, air, power and cooling', 'The cursor moves through the attack cards', 'A sensor replay attack is simulated and detected 4 steps after it starts'],
    doing: 'Each attack is turned into a physical effect with a time until it becomes critical. In the simulation the speed sensor is frozen while the real spin climbs, and the accelerometer exposes the mismatch (a = ω²r).',
    benefit: 'Security is designed in with the structure: you know which attack leaves the crew no time to react and what safeguard to add.',
    limit: 'These are modelled scenarios, not a penetration test of real flight software.',
    steps: ['Pick a spin destination', 'Open Security', 'Press Simulate a sensor replay attack'],
  },
  {
    id: 'ledger', label: 'Ledger', title: 'Design Ledger',
    screen: ['The Mars design is sealed as block #0', 'Verify re-runs the engine and reports an exact match', 'The destination changes to the Moon and is sealed as block #1, linked to block #0'],
    doing: 'It stores the mission inputs and a SHA-256 fingerprint of the result, chained to the previous entry. Verify recalculates and compares.',
    benefit: 'A review can show which inputs produced which result, and notice if the engine or a record has changed since.',
    limit: 'Stored in your browser. It detects edits but is not a digital signature.',
    steps: ['Press Seal this design', 'Press Verify', 'Seal again after a change'],
  },
  {
    id: 'precedents', label: 'Precedents', title: 'Mission Precedents',
    screen: ['A timeline of real findings', 'The ISRO filter is applied and the Chandrayaan-3 card is opened', 'All agencies are shown again'],
    doing: 'Each card ties a public finding from NASA, ISRO or GAO to the safeguard GravityOS applies because of it.',
    benefit: 'It shows why a check exists, so the team does not repeat a known mistake.',
    limit: 'These are short summaries. Read the linked source before quoting one.',
    steps: ['Filter by agency', 'Open a card', 'Follow the source link'],
  },
  {
    id: 'habitat-designer', label: '3D Designer', title: 'Habitat Designer',
    screen: ['The deep-space design opens as a 3D spinning habitat with live telemetry', 'The Stanford Torus preset loads a 900 m, 1 RPM habitat', 'Bio-Health shows the effect on the crew', 'Energy & Shielding shows power, weight and shield thickness', 'Design Review lists every check with its value and limit'],
    doing: 'Radius, spin, hull material and thickness drive the model. Every change is sent to the physics engine, which recalculates gravity, stress, comfort, power and shielding.',
    benefit: 'You can see and tune a habitat directly, and every number has a check and a reason behind it.',
    limit: 'The 3D view is a schematic, not a CAD model or a finite-element analysis.',
    steps: ['Press Open in Habitat Designer, or pick a preset', 'Move radius and spin', 'Read the four views', 'Save a version'],
  },
  {
    id: 'nova', label: 'Nova assistant', title: 'Nova, the space assistant',
    screen: ['The spin is set to 5.5 RPM on purpose, giving 3.67 g and a warning', 'A question with typos, "what if iyt rocket burst", gets real launch failures as the answer', '"What should I do" lists both problems with numbers', '"Find better options" offers two passing designs', 'One is applied and Nova confirms the design now passes'],
    doing: 'Nova fixes typos, works out what you are asking, searches a built-in library of agency material, and reads your live design. For better options it re-runs the physics engine on a few dozen variations.',
    benefit: 'You get a plain-language answer and a one-tap fix without knowing which setting to change.',
    limit: 'It is a search-and-rules assistant, not a language model. Its mass comparison is a rough guide, not a mass budget.',
    steps: ['Press the astronaut mascot', 'Ask in your own words', 'Ask for better options', 'Press Apply'],
  },
];

const VERSION = 2; // bump after re-recording so browsers do not serve the old files

export function DemoVideos() {
  const [i, setI] = useState(0);
  const c = CLIPS[i];
  return (
    <section id="demo" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-20 scroll-mt-20">
      <div className="space-y-2 mb-8">
        <Eyebrow>Demo videos</Eyebrow>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">See each feature run, and what it is doing</h2>
        <p className="text-sm text-slate-400 max-w-2xl">Screen recordings of this app running against the physics engine, with on-screen captions and soft music. Mute it in the player if you prefer.</p>
      </div>
      <div role="tablist" aria-label="Demo videos" className="flex flex-wrap gap-2 mb-5">
        {CLIPS.map((x, k) => (
          <button key={x.id} role="tab" aria-selected={k === i} onClick={() => setI(k)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${k === i ? 'bg-cyan-300/15 border-cyan-300/40 text-cyan-100' : 'border-white/10 text-slate-400 hover:text-white'}`}>{x.label}</button>
        ))}
      </div>
      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-5 items-start">
        <div className="glass rounded-2xl overflow-hidden border border-white/10">
          <video key={c.id} className="w-full aspect-video bg-black" controls playsInline preload="metadata" poster={`/demos/${c.id}.jpg?v=${VERSION}`} src={`/demos/${c.id}.mp4?v=${VERSION}`} />
        </div>
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="text-lg font-bold text-white mb-3">{c.title}</h3>
          <h4 className="text-[11px] uppercase tracking-widest text-cyan-300 mb-2">How to use it</h4>
          <ol className="space-y-2 text-sm text-slate-300 list-decimal pl-5">{c.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h4 className="text-[11px] uppercase tracking-widest text-cyan-300 mb-2">On screen, in order</h4>
          <ol className="space-y-2 text-sm text-slate-300 list-decimal pl-5">{c.screen.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
        <div className="glass rounded-2xl border border-white/10 p-5 space-y-4">
          {([['What it is doing', c.doing, 'text-cyan-300'], ['How it helps', c.benefit, 'text-emerald-300'], ['Good to know', c.limit, 'text-amber-300']] as const).map(([h, body, color]) => (
            <div key={h}>
              <h4 className={`text-[11px] uppercase tracking-widest mb-1.5 ${color}`}>{h}</h4>
              <p className="text-sm text-slate-300 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
