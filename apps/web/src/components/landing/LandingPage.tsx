'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useHabitatStore } from '../../store/useHabitatStore';
import { useUser } from '@clerk/nextjs';
import { Rocket, ShieldCheck, Sparkles, ArrowRight, Play, CheckCircle2, Globe, Cpu, X, LogIn } from 'lucide-react';

export const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const { isSignedIn, user } = useUser();
  const [showDemoModal, setShowDemoModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Background Ambient Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-blue-600/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Top Header Navbar */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-800/60">
        <div className="flex items-center gap-3 cursor-pointer" onClick={onGetStarted}>
          <div className="w-9 h-9 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg">
            G
          </div>
          <span className="text-xl font-extrabold text-white tracking-tight">GravityOS</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#science" className="hover:text-white transition-colors">NASA Compliance</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
        </nav>

        <div className="flex items-center gap-3">
          {isSignedIn ? (
            <button
              onClick={onGetStarted}
              className="linear-button-primary px-4 py-2.5 text-xs flex items-center gap-2"
            >
              <span>Go to App ({user?.firstName || 'Engineer'})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>

              <Link
                href="/sign-up"
                className="linear-button-primary px-4 py-2.5 text-xs flex items-center gap-2 shadow"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>GravityOS 2.0 — Next-Gen Orbital CAD</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
          Engineering the Future of <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-white bg-clip-text text-transparent">
            Artificial Gravity
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-400 leading-relaxed font-normal">
          AI-powered platform for designing, simulating, and validating artificial gravity space habitats adhering to NASA-STD-3001 bio-astronautics standards.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          {isSignedIn ? (
            <button
              onClick={onGetStarted}
              className="linear-button-primary px-8 py-4 text-sm flex items-center gap-2 shadow-2xl text-base font-bold"
            >
              <span>Launch CAD Platform</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <Link
              href="/sign-up"
              className="linear-button-primary px-8 py-4 text-sm flex items-center gap-2 shadow-2xl text-base font-bold"
            >
              <span>Launch Platform Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}

          <button
            onClick={() => setShowDemoModal(true)}
            className="px-6 py-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-semibold flex items-center gap-2.5 transition-all shadow"
          >
            <Play className="w-4 h-4 fill-slate-200 text-slate-200" />
            <span>Watch Demo Video</span>
          </button>
        </div>
      </section>

      {/* Interactive Feature Cards */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Built Like Linear. Powered by Physics.</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Everything space agencies and aerospace engineers need to validate crew comfort and structural safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="linear-card p-6 border border-slate-800/80 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Cinematic 3D Viewport</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Photorealistic Three.js space viewport featuring orbiting planets, realistic metallic PBR materials, sunlight, and docked Starship spacecraft.
            </p>
          </div>

          <div className="linear-card p-6 border border-slate-800/80 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Deterministic Physics Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates centrifugal acceleration ($a_c = \omega^2 r$), Coriolis vectors, hydrostatic gradients, and hoop stress with IEEE 754 precision.
            </p>
          </div>

          <div className="linear-card p-6 border border-slate-800/80 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Engineering Copilot & Reports</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Engineering copilot referencing NASA-STD-3001 standards to generate client-ready PDF engineering reports.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Flexible Engineering Tiers</h2>
          <p className="text-slate-400 text-sm">Free for researchers and students. Scaled for aerospace agencies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="linear-card p-6 border border-slate-800/80 space-y-6">
            <div>
              <h4 className="text-base font-bold text-white">Research Free</h4>
              <div className="text-2xl font-extrabold text-white mt-2">$0 <span className="text-xs text-slate-400 font-normal">/ forever</span></div>
            </div>
            <ul className="text-xs text-slate-300 space-y-2.5">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> 3 Active Space Projects</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Full 3D WebGL Viewport</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> NASA-STD-3001 Checks</li>
            </ul>
            <Link href="/sign-up" className="block text-center w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white">Start Free</Link>
          </div>

          <div className="linear-card p-6 border border-blue-500/50 shadow-glow space-y-6 relative">
            <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase">Popular</div>
            <div>
              <h4 className="text-base font-bold text-white">Pro Aerospace</h4>
              <div className="text-2xl font-extrabold text-white mt-2">$49 <span className="text-xs text-slate-400 font-normal">/ engineer / mo</span></div>
            </div>
            <ul className="text-xs text-slate-300 space-y-2.5">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Unlimited Space Projects</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Engineering Copilot</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Client PDF Report Export</li>
            </ul>
            <Link href="/sign-up" className="block text-center w-full linear-button-primary py-2.5 text-xs font-semibold">Get Pro Access</Link>
          </div>

          <div className="linear-card p-6 border border-slate-800/80 space-y-6">
            <div>
              <h4 className="text-base font-bold text-white">Enterprise Agency</h4>
              <div className="text-2xl font-extrabold text-white mt-2">Custom <span className="text-xs text-slate-400 font-normal">/ team</span></div>
            </div>
            <ul className="text-xs text-slate-300 space-y-2.5">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Private Cloud Deployment</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Dedicated RAG Vector Store</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> 24/7 SLA Engineering Support</li>
            </ul>
            <Link href="/sign-up" className="block text-center w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white">Contact Agency Sales</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-8 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 font-sans">
        <div>© 2026 GravityOS Aerospace. All rights reserved.</div>
        <div className="flex gap-6">
          <a href="#features" className="hover:text-slate-400">Documentation</a>
          <a href="#science" className="hover:text-slate-400">Physics Validation</a>
          <a href="#privacy" className="hover:text-slate-400">Privacy</a>
        </div>
      </footer>

      {/* Embedded Real HTML5 Video Player Demo Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-4xl w-full linear-card p-6 border border-slate-800 space-y-4 bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-blue-400 fill-blue-400" />
                <h3 className="text-base font-bold text-white">GravityOS 2.0 — Platform Overview Video</h3>
              </div>
              <button
                onClick={() => setShowDemoModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Embedded Video Player */}
            <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center relative">
              <video
                controls
                autoPlay
                className="w-full h-full object-cover rounded-xl"
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
                poster="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop"
              >
                Your browser does not support video streaming.
              </video>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 font-sans pt-1">
              <div>Demonstrating 3D Habitat Rendering, NASA-STD-3001 Simulation Engine & AI Copilot</div>
              <button
                onClick={() => {
                  setShowDemoModal(false);
                  onGetStarted();
                }}
                className="linear-button-primary px-4 py-2 text-xs flex items-center gap-1.5"
              >
                <span>Launch CAD Platform</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
