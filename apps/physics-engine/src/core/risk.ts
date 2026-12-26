import { CandidateCtx, RiskResult } from './risk-types.js';

/** Deterministic PRNG so the same inputs always give the same risk numbers. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Assumed uncertainty ranges (uniform). Every range is shown to the user. */
export const UNCERTAINTY = {
  shieldAttenuation: [0.75, 1.25],
  cosmicRayDose: [0.8, 1.3],
  loadGrowth: [0.9, 1.5],
  massGrowth: [1.0, 1.4],
  solarDegradation: [0.8, 1.0],
  structuralKnockdown: [0.6, 1.0],
} as const;

const DESCRIPTIONS = [
  'Shield attenuation length x0.75 to x1.25 (single-exponential model is approximate)',
  'Cosmic-ray dose x0.8 to x1.3 (solar-cycle modulation and measurement spread)',
  'Electrical load growth x0.9 to x1.5 (loads typically grow after design)',
  'Outfitting and power mass growth x1.0 to x1.4 (mass growth allowance)',
  'Solar output x0.8 to x1.0 (degradation and dust deposition)',
  'Shell strength knockdown x0.6 to x1.0 (welds, residual stress, fatigue; no test data behind this range)',
];

const pct = (xs: number[], p: number) => xs[Math.min(xs.length - 1, Math.floor(p * xs.length))];
const u = (r: () => number, [lo, hi]: readonly [number, number]) => lo + (hi - lo) * r();

function histogram(pts: { m: number; f: boolean }[], bins = 16) {
  const lo = Math.min(...pts.map((p) => p.m)), hi = Math.max(...pts.map((p) => p.m));
  const w = (hi - lo) / bins || 1;
  const h = Array.from({ length: bins }, (_, i) => ({ from: Number((lo + i * w).toFixed(2)), to: Number((lo + (i + 1) * w).toFixed(2)), count: 0, fails: 0 }));
  for (const p of pts) { const b = h[Math.min(bins - 1, Math.floor((p.m - lo) / w))]; b.count++; if (p.f) b.fails++; }
  return h;
}

export function monteCarlo(c: CandidateCtx, samples = 2000): RiskResult {
  const r = mulberry32(Math.round(c.massT * 1000 + c.nominalLoadKW * 7 + c.durationDays));
  let overBudget = 0, overLimit = 0, power = 0, shell = 0, any = 0;
  const mass: number[] = [];
  const pts: { m: number; f: boolean }[] = [];
  for (let i = 0; i < samples; i++) {
    const lam = u(r, UNCERTAINTY.shieldAttenuation), dose = u(r, UNCERTAINTY.cosmicRayDose);
    const load = u(r, UNCERTAINTY.loadGrowth), grow = u(r, UNCERTAINTY.massGrowth);
    const sol = u(r, UNCERTAINTY.solarDegradation), knock = u(r, UNCERTAINTY.structuralKnockdown);

    const d = c.dailyDoseMSv * dose * Math.exp(-c.shieldGcm2 / (c.shieldLambda * lam)) * c.durationDays;
    const b = d > c.doseBudgetMSv * 1.001, l = d > c.careerLimitMSv * 1.001;
    // Power is sized for the nominal load: shortfall when real load outgrows capacity.
    const p = c.powerStrategy === 'FISSION' ? c.fissionCapacityKW < c.nominalLoadKW * load : sol * c.powerMargin < load;
    const s = c.shellSafetyFactor * knock < 1;

    overBudget += +b; overLimit += +l; power += +p; shell += +s; any += +(l || p || s);
    const m = c.massT + c.outfittingT * (grow - 1) + c.powerSystemT * (load - 1);
    mass.push(m);
    pts.push({ m, f: l || p || s });
  }
  mass.sort((a, b) => a - b);
  const kUSD = (t: number) => (t * 1000 * c.costPerKgUSD * c.deliveryMultiplier) / 1e6;
  const f = (x: number) => Number((x / samples).toFixed(3));
  const res: RiskResult = {
    samples,
    pOverDoseBudget: f(overBudget), pOverCareerLimit: f(overLimit), pPowerShortfall: f(power),
    pShellBelowSF1: f(shell), pAnyFailure: f(any),
    massT: { p50: Number(pct(mass, 0.5).toFixed(1)), p90: Number(pct(mass, 0.9).toFixed(1)) },
    costMUSD: { p50: Math.round(kUSD(pct(mass, 0.5))), p90: Math.round(kUSD(pct(mass, 0.9))) },
    verdict: '', distributions: DESCRIPTIONS, histogram: histogram(pts),
  };
  res.verdict = res.pAnyFailure < 0.05 ? 'Robust: fails in under 5% of sampled futures.'
    : res.pAnyFailure < 0.25 ? `Fragile: fails in ${Math.round(res.pAnyFailure * 100)}% of sampled futures; add margin where the failing mode is largest.`
    : `Not robust: fails in ${Math.round(res.pAnyFailure * 100)}% of sampled futures even though the nominal case passes.`;
  return res;
}
