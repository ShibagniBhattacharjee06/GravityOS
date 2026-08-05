import { create } from 'zustand';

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
  saveCurrentVersion: (commitName?: string) => void;
  restoreVersion: (versionId: string) => void;
  openProject: (projectId: string) => void;
  loadPresetArchitecture: (presetKey: 'STANFORD_TORUS' | 'ONEILL_CYLINDER' | 'VON_BRAUN' | 'MARS_CYCLER') => void;
}

export const useHabitatStore = create<HabitatStoreState>((set, get) => ({
  activeProjectName: 'Shibagni Lunar & Mars Cycler',
  activeMissionName: 'Lunar Transfer Primary',
  activeVersionName: 'v1.0-baseline',
  activeWorkspace: 'HABITAT_DESIGNER',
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

  telemetry: {
    gravityG: 0.38,
    rpm: 1.77,
    tangentialVelocityMs: 20.11,
    gravityGradientRatio: 0.0169,
    hoopStressMPa: 2.0,
    tetherTensionKN: 1850,
    safetyMarginFactor: 3.6,
    comfortScore: 98,
    comfortZone: 'OPTIMAL',
    bearingFrictionPowerKW: 18.5,
    solarPowerGeneratedKW: 420,
    eclssPowerNeededKW: 180,
    radiationShieldingGcm2: 28.5,
    crewApparentWeightKg: 30.4,
    bloodPressureGradientKPa: 1.34,
    muscleBoneLossStatus: 'NO MUSCLE OR BONE LOSS (PREVENTED)',
    dizzinessNauseaStatus: 'NO DIZZINESS OR MOTION SICKNESS',
  },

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
          telemetry: {
            gravityG: 1.0,
            rpm: 1.0,
            tangentialVelocityMs: 94.25,
            gravityGradientRatio: 0.002,
            hoopStressMPa: 24.5,
            tetherTensionKN: 45000,
            safetyMarginFactor: 4.2,
            comfortScore: 99,
            comfortZone: 'OPTIMAL',
            bearingFrictionPowerKW: 120,
            solarPowerGeneratedKW: 25000,
            eclssPowerNeededKW: 12000,
            radiationShieldingGcm2: 65.0,
            crewApparentWeightKg: 80.0,
            bloodPressureGradientKPa: 3.52,
            muscleBoneLossStatus: 'NO MUSCLE OR BONE LOSS (EARTH NORMAL 1.0G)',
            dizzinessNauseaStatus: 'NO DIZZINESS (1.0 RPM VESTIBULAR SAFE ZONE)',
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
          telemetry: {
            gravityG: 1.0,
            rpm: 0.53,
            tangentialVelocityMs: 177.5,
            gravityGradientRatio: 0.0005,
            hoopStressMPa: 48.0,
            tetherTensionKN: 120000,
            safetyMarginFactor: 5.0,
            comfortScore: 100,
            comfortZone: 'OPTIMAL',
            bearingFrictionPowerKW: 450,
            solarPowerGeneratedKW: 85000,
            eclssPowerNeededKW: 35000,
            radiationShieldingGcm2: 95.0,
            crewApparentWeightKg: 80.0,
            bloodPressureGradientKPa: 3.52,
            muscleBoneLossStatus: 'NO MUSCLE OR BONE LOSS (EARTH NORMAL 1.0G)',
            dizzinessNauseaStatus: 'NO DIZZINESS (ULTRA-LOW 0.53 RPM)',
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
          telemetry: {
            gravityG: 0.33,
            rpm: 2.0,
            tangentialVelocityMs: 15.9,
            gravityGradientRatio: 0.024,
            hoopStressMPa: 1.4,
            tetherTensionKN: 950,
            safetyMarginFactor: 3.2,
            comfortScore: 94,
            comfortZone: 'OPTIMAL',
            bearingFrictionPowerKW: 12.0,
            solarPowerGeneratedKW: 320,
            eclssPowerNeededKW: 140,
            radiationShieldingGcm2: 18.0,
            crewApparentWeightKg: 26.4,
            bloodPressureGradientKPa: 1.16,
            muscleBoneLossStatus: 'NO MUSCLE LOSS (0.33G THRESHOLD SATISFIED)',
            dizzinessNauseaStatus: 'NO DIZZINESS (2.0 RPM SAFE ZONE)',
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
          telemetry: {
            gravityG: 0.38,
            rpm: 1.77,
            tangentialVelocityMs: 20.11,
            gravityGradientRatio: 0.0169,
            hoopStressMPa: 2.0,
            tetherTensionKN: 1850,
            safetyMarginFactor: 3.6,
            comfortScore: 98,
            comfortZone: 'OPTIMAL',
            bearingFrictionPowerKW: 18.5,
            solarPowerGeneratedKW: 420,
            eclssPowerNeededKW: 180,
            radiationShieldingGcm2: 28.5,
            crewApparentWeightKg: 30.4,
            bloodPressureGradientKPa: 1.34,
            muscleBoneLossStatus: 'NO MUSCLE OR BONE LOSS (PREVENTED)',
            dizzinessNauseaStatus: 'NO DIZZINESS OR MOTION SICKNESS',
          },
        });
        break;
    }
  },
}));
