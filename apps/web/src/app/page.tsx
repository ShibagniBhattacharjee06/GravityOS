'use client';

import React, { useState } from 'react';
import { useHabitatStore } from '../store/useHabitatStore';
import { CinematicLoader } from '../components/common/CinematicLoader';
import { LandingPage } from '../components/landing/LandingPage';
import { Sidebar } from '../components/navigation/Sidebar';
import { Header } from '../components/navigation/Header';
import { ProjectWizardModal } from '../components/onboarding/ProjectWizardModal';
import { GuidedTutorial } from '../components/tutorial/GuidedTutorial';
import { FloatingAICopilot } from '../components/copilot/FloatingAICopilot';
import { DashboardWorkspace } from '../components/workspaces/DashboardWorkspace';
import { HabitatDesignerWorkspace } from '../components/workspaces/HabitatDesignerWorkspace';
import { SimulationWorkspace } from '../components/workspaces/SimulationWorkspace';
import { ScenarioWorkspace } from '../components/workspaces/ScenarioWorkspace';
import { KnowledgeWorkspace } from '../components/workspaces/KnowledgeWorkspace';
import { ReportsWorkspace } from '../components/workspaces/ReportsWorkspace';

export default function AppMainPage() {
  const { activeWorkspace } = useHabitatStore();
  const [isBooting, setIsBooting] = useState(true);
  const [viewMode, setViewMode] = useState<'LANDING' | 'APP'>('LANDING');

  if (isBooting) {
    return <CinematicLoader onComplete={() => setIsBooting(false)} />;
  }

  if (viewMode === 'LANDING') {
    return <LandingPage onGetStarted={() => setViewMode('APP')} />;
  }

  const renderActiveWorkspace = () => {
    switch (activeWorkspace) {
      case 'DASHBOARD':
        return <DashboardWorkspace />;
      case 'HABITAT_DESIGNER':
        return <HabitatDesignerWorkspace />;
      case 'SIMULATION_CENTER':
        return <SimulationWorkspace />;
      case 'SCENARIO_COMPARISON':
        return <ScenarioWorkspace />;
      case 'KNOWLEDGE_LIBRARY':
        return <KnowledgeWorkspace />;
      case 'REPORTS':
        return <ReportsWorkspace />;
      default:
        return <DashboardWorkspace />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#090a0f] text-slate-100 font-sans relative select-none">
      {/* 4-Step Project Wizard Modal */}
      <ProjectWizardModal />

      {/* 2-Minute Guided Tutorial Overlay */}
      <GuidedTutorial />

      {/* Floating Engineering Copilot Drawer */}
      <FloatingAICopilot />

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto">{renderActiveWorkspace()}</main>
      </div>
    </div>
  );
}
