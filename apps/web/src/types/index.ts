export type WorkspaceType =
  | 'DASHBOARD'
  | 'PROJECTS'
  | 'MISSIONS'
  | 'HABITAT_DESIGNER'
  | 'SIMULATION_CENTER'
  | 'SCENARIO_COMPARISON'
  | 'AI_COPILOT'
  | 'KNOWLEDGE_LIBRARY'
  | 'REPORTS'
  | 'SETTINGS';

export interface HabitatDesignState {
  radiusMeters: number;
  rpm: number;
  deckCount: number;
  spokeCount: number;
  crewCapacity: number;
  materialKey: string;
  payloadMassTons: number;
  commitMessage: string;
  agencyStandard: string;
}

export interface TelemetryData {
  gravityG: number;
  rpm: number;
  tangentialVelocityMs: number;
  gravityGradientRatio: number;
  hoopStressMPa: number;
  tetherTensionKN: number;
  safetyMarginFactor: number;
  comfortScore: number;
  comfortZone: 'OPTIMAL' | 'ACCEPTABLE' | 'ELEVATED_RISK' | 'UNACCEPTABLE';
  bearingFrictionPowerKW: number;
}
