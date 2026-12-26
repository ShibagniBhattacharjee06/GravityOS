const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export type CheckSeverity = 'PASS' | 'WARN' | 'FAIL';
export interface DesignCheck {
  id: string; label: string; severity: CheckSeverity; value: number; unit: string; limit: string; detail: string;
}
export interface HabitatAnalysis {
  gravityG: number; rpm: number; tangentialVelocityMs: number; gravityGradientRatio: number; coriolisPerMs: number;
  rotationalStressMPa: number; pressureStressMPa: number; hoopStressMPa: number; tetherTensionKN: number;
  safetyMarginFactor: number; comfortScore: number; comfortZone: string; bearingFrictionPowerKW: number;
  spinUpEnergyMJ: number; solarPowerGeneratedKW: number; eclssPowerNeededKW: number; powerBalanceKW: number;
  radiationShieldingGcm2: number; crewApparentWeightKg: number; bloodPressureGradientKPa: number;
  o2ConsumptionKgDay: number; hydroponicsAreaSqM: number; checks: DesignCheck[]; overall: CheckSeverity; assumptions: string[];
}

async function call<T>(path: string, init?: RequestInit, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...init, signal, headers: { 'Content-Type': 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.message || body?.details?.toString?.() || body?.error || `HTTP ${res.status}`);
  return body as T;
}

export const analyzeHabitat = (input: Record<string, unknown>, signal?: AbortSignal) =>
  call<HabitatAnalysis>('/physics/habitat', { method: 'POST', body: JSON.stringify(input) }, signal);

export interface AiAnswer { recommendation: string; reasoning: string; confidenceScore: number; provenance: { method: string; agencyStandardApplied: string; supportingReferences: { sourceDoc: string; section?: string }[] } }

export const aiAdvise = (a: HabitatAnalysis, radiusMeters: number, version: string) =>
  call<AiAnswer>('/ai/advise', {
    method: 'POST',
    body: JSON.stringify({
      simulationRunId: `sim_${Date.now()}`, habitatVersion: version, radiusMeters, rpm: a.rpm,
      gravityG: a.gravityG, comfortScore: a.comfortScore,
      warnings: a.checks.filter((c) => c.severity !== 'PASS').map((c) => `${c.label}: ${c.detail}`),
    }),
  });

export const aiSearch = (query: string) =>
  call<{ results: { chunkId: string; title: string; sourceDoc: string; content: string; pageNumber?: number }[]; degraded: boolean }>(
    `/ai/rag/search?query=${encodeURIComponent(query)}&top_k=3`);

export const aiPlan = (missionType: string, targetG: number) =>
  call<AiAnswer>(`/ai/plan-mission?missionType=${encodeURIComponent(missionType)}&targetG=${targetG}`);

export interface Destination {
  id: string; name: string; kind: 'ORBITAL' | 'SURFACE'; naturalG: number; solarFluxWm2: number; dailyDoseMSv: number;
  litHours: number; darkHours: number; stormSolarFactor: number; hazards: string[]; sources: string[];
}
export interface FailureMode { id: string; title: string; severity: CheckSeverity; margin: string; detail: string; fix?: string }
export interface Candidate {
  id: string; name: string; family: string; summary: string; geometry: Record<string, number | string>;
  metrics: { massT: number; deliveredCostMUSD: number; missionDoseMSv: number; shieldGcm2: number; powerStrategy: string; powerSystemT: number; radiatorM2: number; structureT: number; shieldLevel: string };
  failureModes: FailureMode[]; autoFixes: string[]; fails: number; warns: number; overall: CheckSeverity;
  openInDesigner?: Record<string, number | string>;
  risk?: RiskResult; security?: SecurityScenario[];
}
export interface SynthesisResult {
  environment: Destination; candidates: Candidate[]; recommendedId: string; whyRecommended: string;
  naive: { candidate: Candidate; retrofitMassT: number; retrofitCostMUSD: number; note: string }; assumptions: string[]; precedents: Precedent[];
}
export interface RiskResult {
  samples: number; pOverDoseBudget: number; pOverCareerLimit: number; pPowerShortfall: number; pShellBelowSF1: number; pAnyFailure: number;
  massT: { p50: number; p90: number }; costMUSD: { p50: number; p90: number }; verdict: string; distributions: string[];
  histogram: { from: number; to: number; count: number; fails: number }[];
}
export interface SecurityScenario {
  id: string; title: string; stride: string; target: string; consequence: string; timeToCriticalHours: number | null; margin?: string;
  detection: string; mitigation: string; severity: CheckSeverity;
}
export interface Precedent { id: string; agency: string; title: string; year: number; lesson: string; safeguard: string; url: string; mapsTo: string[] }
export interface SpoofResult {
  series: { step: number; reportedRpm: number; trueRpm: number; residual: number; cusum: number }[];
  detectionStep: number | null; overspeedAtDetectionPct: number | null; unsafeOverspeedPct: number; note: string;
}
export interface MissionInput { destination: string; crewSize: number; durationDays: number; targetG: number; costPerKgUSD: number; designMargin: number }

export const getDestinations = () => call<Destination[]>('/physics/destinations');
export const synthesize = (m: MissionInput, signal?: AbortSignal) =>
  call<SynthesisResult>('/physics/synthesize', { method: 'POST', body: JSON.stringify(m) }, signal);

export const spoofSim = (p: { rpm: number; radiusMeters: number }) =>
  call<SpoofResult>('/security/spoof-sim', { method: 'POST', body: JSON.stringify({ ...p, attackStart: 100, driftPerStep: 0.004, steps: 300, seed: 7 }) });
