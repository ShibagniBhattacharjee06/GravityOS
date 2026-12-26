import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { analyzeHabitat, HabitatAnalysis } from '../lib/api';

export interface HabitatDesignParams {
  radiusMeters: number;
  rpm: number;
  crewCapacity: number;
  materialKey: string;
  deckCount: number;
  spokeCount: number;
  payloadMassTons: number;
  hullThicknessCm: number;
  solarPanelAreaSqM: number;
  commitMessage: string;
}

export interface SimulationTelemetry {
  gravityG: number;
  rpm: number;
  tangentialVelocityMs: number;
  gravityGradientRatio: number;
  hoopStressMPa: number;
  tetherTensionKN: number;
  safetyMarginFactor: number;
  comfortScore: number;
  comfortZone: string;
  bearingFrictionPowerKW: number;
  solarPowerGeneratedKW: number;
  eclssPowerNeededKW: number;
  radiationShieldingGcm2: number;
  crewApparentWeightKg: number;
  bloodPressureGradientKPa: number;
  muscleBoneLossStatus: string;
  dizzinessNauseaStatus: string;
}

export interface SavedVersionCommit {
  id: string;
  versionName: string;
  savedAt: string;
  radiusMeters: number;
  rpm: number;
  gravityG: number;
  materialKey: string;
}

export interface RecentProjectItem {
  id: string;
  projectName: string;
  missionType: string;
  radiusMeters: number;
  rpm: number;
  gravityG: number;
  comfortScore: number;
  lastEdited: string;
}

interface HabitatStoreState {
  activeProjectName: string;
  activeMissionName: string;
  activeVersionName: string;
  activeWorkspace: string;
  unitSystem: 'SI_METRIC' | 'IMPERIAL';
  themeMode: 'DARK' | 'LIGHT';
  showOnboarding: boolean;
  showAdvancedDetails: boolean;
  design: HabitatDesignParams;
  telemetry: SimulationTelemetry | null;
  analysis: HabitatAnalysis | null;
  analysisStatus: 'idle' | 'running' | 'error';
  analysisError: string | null;
  savedVersions: SavedVersionCommit[];
  recentProjects: RecentProjectItem[];

  setProjectName: (name: string) => void;
  setUnitSystem: (system: 'SI_METRIC' | 'IMPERIAL') => void;
  toggleThemeMode: () => void;
  setActiveWorkspace: (workspace: string) => void;
  setShowOnboarding: (show: boolean) => void;
  toggleAdvancedDetails: () => void;
  setDesignParam: <K extends keyof HabitatDesignParams>(key: K, value: HabitatDesignParams[K]) => void;
  setTelemetry: (telemetry: SimulationTelemetry) => void;
  analyze: () => Promise<void>;
  loadDesign: (patch: Partial<HabitatDesignParams>, name?: string) => void;
  saveCurrentVersion: (commitName?: string) => void;
  restoreVersion: (versionId: string) => void;
  openProject: (projectId: string) => void;
  loadPresetArchitecture: (presetKey: 'STANFORD_TORUS' | 'ONEILL_CYLINDER' | 'VON_BRAUN' | 'MARS_CYCLER') => void;
}

let inflight: AbortController | null = null;

export const useHabitatStore = create<HabitatStoreState>()(persist((set, get) => ({
  activeProjectName: 'Shibagni Lunar & Mars Cycler',
  activeMissionName: 'Lunar Transfer Primary',
  activeVersionName: 'v1.0-baseline',
  activeWorkspace: 'MISSION_DESIGNER',
  unitSystem: 'SI_METRIC',
  themeMode: 'DARK',
  showOnboarding: false,
  showAdvancedDetails: false,

  design: {
    radiusMeters: 108.5,
    rpm: 1.77,
    crewCapacity: 8,
    materialKey: 'TITANIUM_GRADE_5',
    deckCount: 3,
    spokeCount: 4,
    payloadMassTons: 450,
    hullThicknessCm: 15,
    solarPanelAreaSqM: 2400,
    commitMessage: 'v1.0 Baseline Mars Transfer Station',
  },

  telemetry: null,

  analysis: null,
  analysisStatus: 'idle',
  analysisError: null,

  savedVersions: [
    {
      id: 'ver-1',
      versionName: 'v1.0-baseline',
      savedAt: new Date().toLocaleTimeString(),
      radiusMeters: 108.5,
      rpm: 1.77,
      gravityG: 0.38,
      materialKey: 'TITANIUM_GRADE_5',
    },
  ],

  recentProjects: [
    {
      id: 'proj-1',
      projectName: 'Shibagni Lunar & Mars Cycler',
      missionType: 'Mars Transfer',
      radiusMeters: 108.5,
      rpm: 1.77,
      gravityG: 0.38,
      comfortScore: 98,
      lastEdited: 'Just now',
    },
    {
      id: 'proj-2',
      projectName: 'Stanford Torus Benchmark',
      missionType: 'Deep Space',
      radiusMeters: 900,
      rpm: 1.0,
      gravityG: 1.0,
      comfortScore: 99,
      lastEdited: '2 hours ago',
    },
    {
      id: 'proj-3',
      projectName: 'Von Braun Wheel Base',
      missionType: 'Moon Surface',
      radiusMeters: 76,
      rpm: 2.0,
      gravityG: 0.33,
      comfortScore: 94,
      lastEdited: '1 day ago',
    },
  ],

  setProjectName: (name) => set({ activeProjectName: name }),
  setUnitSystem: (system) => set({ unitSystem: system }),
  toggleThemeMode: () => set((state) => ({ themeMode: state.themeMode === 'DARK' ? 'LIGHT' : 'DARK' })),
  setActiveWorkspace: (workspace) => set({ activeWorkspace: workspace }),
  setShowOnboarding: (show) => set({ showOnboarding: show }),
  toggleAdvancedDetails: () => set((state) => ({ showAdvancedDetails: !state.showAdvancedDetails })),
  setDesignParam: (key, value) =>
    set((state) => ({
      design: {
        ...state.design,
        [key]: value,
      },
    })),
  setTelemetry: (telemetry) => set({ telemetry }),

  loadDesign: (patch, name) => {
    set((st) => ({
      design: { ...st.design, ...patch },
      ...(name ? { activeProjectName: name } : {}),
      activeWorkspace: 'HABITAT_DESIGNER',
    }));
    void get().analyze();
  },

  analyze: async () => {
    inflight?.abort();
    const ctl = (inflight = new AbortController());
    const d = get().design;
    set({ analysisStatus: 'running', analysisError: null });
    try {
      const a = await analyzeHabitat({
        radiusMeters: d.radiusMeters, rpm: d.rpm, materialKey: d.materialKey, spokeCount: d.spokeCount,
        payloadMassTons: d.payloadMassTons, crewCapacity: d.crewCapacity, hullThicknessCm: d.hullThicknessCm,
        solarPanelAreaSqM: d.solarPanelAreaSqM,
      }, ctl.signal);
      set({
        analysis: a, analysisStatus: 'idle',
        telemetry: {
          gravityG: a.gravityG, rpm: a.rpm, tangentialVelocityMs: a.tangentialVelocityMs,
          gravityGradientRatio: a.gravityGradientRatio, hoopStressMPa: a.hoopStressMPa,
          tetherTensionKN: a.tetherTensionKN, safetyMarginFactor: a.safetyMarginFactor,
          comfortScore: a.comfortScore, comfortZone: a.comfortZone,
          bearingFrictionPowerKW: a.bearingFrictionPowerKW, solarPowerGeneratedKW: a.solarPowerGeneratedKW,
          eclssPowerNeededKW: a.eclssPowerNeededKW, radiationShieldingGcm2: a.radiationShieldingGcm2,
          crewApparentWeightKg: a.crewApparentWeightKg, bloodPressureGradientKPa: a.bloodPressureGradientKPa,
          muscleBoneLossStatus: a.gravityG >= 0.3 ? 'WITHIN PREFERRED RANGE (>= 0.3 g)' : 'BELOW 0.3 g: NO HUMAN DATA ON BONE/MUSCLE PRESERVATION',
          dizzinessNauseaStatus: a.rpm <= 4 ? 'WITHIN COMFORT LIMIT (<= 4 RPM)' : 'ABOVE 4 RPM COMFORT LIMIT',
        },
      });
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      set({ analysisStatus: 'error', analysisError: e?.message || 'Analysis failed' });
    }
  },

  saveCurrentVersion: (commitName) => {
    const state = get();
    const verCount = state.savedVersions.length + 1;
    const newVerName = commitName || `v${verCount}.0-${state.design.radiusMeters}m`;
    const newCommit: SavedVersionCommit = {
      id: `ver-${Date.now()}`,
      versionName: newVerName,
      savedAt: new Date().toLocaleTimeString(),
      radiusMeters: state.design.radiusMeters,
      rpm: state.design.rpm,
      gravityG: state.telemetry?.gravityG || 0.38,
      materialKey: state.design.materialKey,
    };

    const newProjectItem: RecentProjectItem = {
      id: `proj-${Date.now()}`,
      projectName: `${state.activeProjectName} (${newVerName})`,
      missionType: state.activeMissionName,
      radiusMeters: state.design.radiusMeters,
      rpm: state.design.rpm,
      gravityG: state.telemetry?.gravityG || 0.38,
      comfortScore: state.telemetry?.comfortScore || 98,
      lastEdited: new Date().toLocaleTimeString(),
    };

    // Filter duplicate project items and prepend new one
    const updatedProjects = [newProjectItem, ...state.recentProjects.filter((p) => p.projectName !== newProjectItem.projectName)];

    set({
      activeVersionName: newVerName,
      savedVersions: [newCommit, ...state.savedVersions],
      recentProjects: updatedProjects,
    });
  },

  restoreVersion: (versionId) => {
    const state = get();
    const found = state.savedVersions.find((v) => v.id === versionId);
    if (found) {
      set({
        activeVersionName: found.versionName,
        design: {
          ...state.design,
          radiusMeters: found.radiusMeters,
          rpm: found.rpm,
          materialKey: found.materialKey,
        },
      });
      void get().analyze();
    }
  },

  openProject: (projectId) => {
    const state = get();
    const found = state.recentProjects.find((p) => p.id === projectId);
    if (found) {
      set({
        activeProjectName: found.projectName,
        activeWorkspace: 'HABITAT_DESIGNER',
        design: {
          ...state.design,
          radiusMeters: found.radiusMeters,
          rpm: found.rpm,
        },
      });
      void get().analyze();
    }
  },

  loadPresetArchitecture: (presetKey) => {
    switch (presetKey) {
      case 'STANFORD_TORUS':
        set({
          activeProjectName: 'Stanford Torus Habitat',
          activeVersionName: 'v1.0-stanford',
          design: {
            radiusMeters: 900,
            rpm: 1.0,
            crewCapacity: 10000,
            materialKey: 'ALUMINUM_LITHIUM_2195',
            deckCount: 6,
            spokeCount: 6,
            payloadMassTons: 100000,
            hullThicknessCm: 45,
            solarPanelAreaSqM: 150000,
            commitMessage: 'Stanford Torus Benchmark',
          },
        });
        break;

      case 'ONEILL_CYLINDER':
        set({
          activeProjectName: "O'Neill Cylinder Habitat",
          activeVersionName: 'v1.0-oneill',
          design: {
            radiusMeters: 3200,
            rpm: 0.53,
            crewCapacity: 20000,
            materialKey: 'CARBON_FIBER_COMPOSITE',
            deckCount: 12,
            spokeCount: 8,
            payloadMassTons: 500000,
            hullThicknessCm: 80,
            solarPanelAreaSqM: 500000,
            commitMessage: "O'Neill Cylinder Benchmark",
          },
        });
        break;

      case 'VON_BRAUN':
        set({
          activeProjectName: 'Von Braun Wheel',
          activeVersionName: 'v1.0-vonbraun',
          design: {
            radiusMeters: 76,
            rpm: 2.0,
            crewCapacity: 80,
            materialKey: 'TITANIUM_GRADE_5',
            deckCount: 2,
            spokeCount: 4,
            payloadMassTons: 1200,
            hullThicknessCm: 10,
            solarPanelAreaSqM: 1800,
            commitMessage: 'Von Braun Wheel Benchmark',
          },
        });
        break;

      case 'MARS_CYCLER':
      default:
        set({
          activeProjectName: 'Shibagni Lunar & Mars Cycler',
          activeVersionName: 'v1.0-marscycler',
          design: {
            radiusMeters: 108.5,
            rpm: 1.77,
            crewCapacity: 8,
            materialKey: 'TITANIUM_GRADE_5',
            deckCount: 3,
            spokeCount: 4,
            payloadMassTons: 450,
            hullThicknessCm: 15,
            solarPanelAreaSqM: 2400,
            commitMessage: 'Mars Cycler Benchmark',
          },
        });
        break;
    }
    void get().analyze();
  },
}), {
  name: 'gravityos-store',
  partialize: (s) => ({
    design: s.design, savedVersions: s.savedVersions, activeProjectName: s.activeProjectName,
    activeMissionName: s.activeMissionName, activeVersionName: s.activeVersionName,
    unitSystem: s.unitSystem, themeMode: s.themeMode,
  }),
}));
