/** Internal numbers a candidate exposes so risk and security modules can reason about it. Not serialised. */
export interface CandidateCtx {
  shieldGcm2: number;
  dailyDoseMSv: number;
  durationDays: number;
  doseBudgetMSv: number;
  careerLimitMSv: number;
  shieldLambda: number;
  shellSafetyFactor: number;
  massT: number;
  outfittingT: number;
  powerSystemT: number;
  powerStrategy: 'FISSION' | 'SOLAR_BATTERY';
  nominalLoadKW: number;
  powerMargin: number;
  fissionCapacityKW: number;
  storageKWh: number;
  shellKg: number;
  outfittingKg: number;
  crew: number;
  freeGasVolumeM3: number;
  spin?: { rpm: number; radiusM: number; tetherSafetyFactor: number };
  costPerKgUSD: number;
  deliveryMultiplier: number;
}

export interface RiskResult {
  samples: number;
  pOverDoseBudget: number;
  pOverCareerLimit: number;
  pPowerShortfall: number;
  pShellBelowSF1: number;
  pAnyFailure: number;
  massT: { p50: number; p90: number };
  costMUSD: { p50: number; p90: number };
  verdict: string;
  distributions: string[];
  /** Mass distribution of the samples; `fails` counts samples where any hard failure occurred. */
  histogram: { from: number; to: number; count: number; fails: number }[];
}

export type Stride = 'Tampering' | 'Spoofing' | 'Denial of service';
export interface SecurityScenario {
  id: string; title: string; stride: Stride; target: string;
  consequence: string; timeToCriticalHours: number | null; margin?: string;
  detection: string; mitigation: string; severity: 'PASS' | 'WARN' | 'FAIL';
}
