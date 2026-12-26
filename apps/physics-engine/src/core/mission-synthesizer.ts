import { z } from 'zod';
import { STRUCTURAL_MATERIALS, COMFORT_LIMITS, STANDARD_EARTH_GRAVITY } from '@gravityos/shared';
import { DESTINATIONS, Destination } from './destinations.js';
import { CentrifugalDynamics } from './centrifugal.js';
import { GravityGradientDynamics } from './gradient.js';
import { CoriolisDynamics } from './coriolis.js';
import { BioHumanFactorsEngine } from './human-factors.js';
import { CandidateCtx, RiskResult, SecurityScenario } from './risk-types.js';
import { monteCarlo, UNCERTAINTY } from './risk.js';
import { securityScenarios } from './security.js';
import { PRECEDENTS, Precedent } from './precedents.js';

// ---- Planning assumptions (all surfaced to the user in the output) ----
const SIGMA = 5.670374e-8;
const CAREER_DOSE_LIMIT_MSV = 600; // NASA 2022 career limit; verify against current standard
const SHIELD_LAMBDA_GCM2 = 80; // single-exponential GCR attenuation length (approximation)
const MAX_SHIELD_GCM2 = 500;
const CABIN_KPA = 101.325;
const VOLUME_PER_CREW_M3 = 30;
const OUTFITTING_T_PER_CREW = 6;
const CONSUMABLE_KG_PER_CREW_DAY = 2.5;
const LOAD_KW_PER_CREW = 5;
const METABOLIC_KW_PER_CREW = 0.1;
const ARRAY_EFF = 0.27;
const ARRAY_KG_M2 = 4;
const BATTERY_KWH_PER_KG = 0.1;
const FISSION_KG_PER_KWE = 150;
const FISSION_MIN_KG = 6000;
const STORM_DAYS = 10;
const RADIATOR_KG_M2 = 5;
const RADIATOR_TEMP_K = 290;
const RADIATOR_EMISSIVITY = 0.85;
const MIN_SHELL_M = 0.002;
const REGOLITH_KG_M3 = 1500;
const BONE_LOSS_PCT_PER_MONTH = 1.0; // low end of the 1.0 to 1.5 %/month range reported for long missions
const DECKS = 2;
const POD_COUNT = 4;

export const MissionSchema = z.object({
  destination: z.enum(['LEO', 'DEEP_SPACE_TRANSIT', 'MOON_SURFACE', 'MARS_SURFACE']),
  crewSize: z.number().int().min(1).max(100),
  durationDays: z.number().min(1).max(1500),
  targetG: z.number().min(0.1).max(1.2).default(0.38),
  costPerKgUSD: z.number().min(100).max(100000).default(2000),
  doseBudgetFraction: z.number().min(0.1).max(1).default(0.5),
  /** Capacity margin applied to power sizing and hull thickness (1 = no margin). */
  designMargin: z.number().min(1).max(2).default(1.25),
});
export type Mission = z.infer<typeof MissionSchema>;

export type Severity = 'PASS' | 'WARN' | 'FAIL';
export interface FailureMode {
  id: string; title: string; severity: Severity; margin: string; detail: string; fix?: string;
}
export interface Candidate {
  id: string; name: string; family: string; summary: string;
  geometry: Record<string, number | string>;
  metrics: { massT: number; deliveredCostMUSD: number; missionDoseMSv: number; shieldGcm2: number; powerStrategy: string; powerSystemT: number; radiatorM2: number; structureT: number; shieldLevel: string };
  failureModes: FailureMode[];
  autoFixes: string[];
  fails: number; warns: number; overall: Severity;
  openInDesigner?: Record<string, number | string>;
  risk?: RiskResult;
  security?: SecurityScenario[];
}
export interface SynthesisResult {
  environment: Destination;
  candidates: Candidate[];
  recommendedId: string;
  whyRecommended: string;
  naive: { candidate: Candidate; retrofitMassT: number; retrofitCostMUSD: number; note: string };
  assumptions: string[];
  precedents: Precedent[];
}

const round = (x: number, d = 2) => Number(x.toFixed(d));
const sev = (c: boolean, w: boolean): Severity => (c ? 'PASS' : w ? 'WARN' : 'FAIL');

interface Opts { family: 'SPIN_PODS' | 'ZERO_G_PODS' | 'SURFACE_REGOLITH' | 'SURFACE_WATER_WALL'; material: string; rpm?: number; naive?: boolean; level?: 'BUDGET' | 'CAREER_LIMIT' }

function dose(env: Destination, m: Mission, shield: number) {
  return env.dailyDoseMSv * Math.exp(-shield / SHIELD_LAMBDA_GCM2) * m.durationDays;
}

function powerPlan(env: Destination, m: Mission, naive: boolean) {
  const baseLoad = m.crewSize * LOAD_KW_PER_CREW;
  const margin = naive ? 1 : m.designMargin;
  const load = baseLoad * margin; // capacity the system is sized for
  const dayFrac = env.litHours / (env.litHours + env.darkHours);
  const area = (load * (1 + env.darkHours / env.litHours / 0.9)) / ((env.solarFluxWm2 * ARRAY_EFF) / 1000);
  const nightKWh = (load * env.darkHours) / 0.9;
  const avgGen = ((area * env.solarFluxWm2 * ARRAY_EFF) / 1000) * env.stormSolarFactor * dayFrac;
  const stormKWh = env.stormSolarFactor < 1 ? Math.max(0, (load - avgGen) * 24 * STORM_DAYS) : 0;
  const solarKg = area * ARRAY_KG_M2 + (nightKWh + stormKWh) / BATTERY_KWH_PER_KG;
  const fissionKg = Math.max(FISSION_MIN_KG, load * FISSION_KG_PER_KWE);
  const canFission = env.id !== 'LEO';
  const useFission = !naive && canFission && fissionKg < solarKg;
  return {
    load, baseLoad, margin, strategy: useFission ? 'FISSION' : 'SOLAR_BATTERY', massKg: useFission ? fissionKg : solarKg,
    area: useFission ? 0 : area, areaSolar: area, solarKg, fissionKg, nightKWh, stormKWh,
  };
}

function build(env: Destination, m: Mission, o: Opts): Candidate {
  const mat = STRUCTURAL_MATERIALS[o.material];
  const sigmaAllow = mat.yieldStrengthMPa / mat.safetyFactor; // MPa
  const fixes: string[] = [];
  const modes: FailureMode[] = [];
  const volume = m.crewSize * VOLUME_PER_CREW_M3;
  const spin = o.family === 'SPIN_PODS';
  const geo: Record<string, number | string> = {};

  // ---- pod geometry ----
  const podR = o.family === 'ZERO_G_PODS' ? 2.2 : o.family.startsWith('SURFACE') ? 4 : (DECKS * 3.5) / 2;
  const n = spin ? POD_COUNT : 1;
  const podLen = Math.max(2 * podR, volume / (n * Math.PI * podR * podR));
  const shellArea = n * (2 * Math.PI * podR * podLen + 2 * Math.PI * podR * podR);
  geo.podRadiusM = round(podR); geo.podLengthM = round(podLen); geo.pods = n;

  // ---- shell thickness: pressure vs radiation shielding ----
  const tPressNom = Math.max(MIN_SHELL_M, (CABIN_KPA * 1000 * podR) / (sigmaAllow * 1e6));
  const tPress = tPressNom * (o.naive ? 1 : m.designMargin);
  const unshielded = env.dailyDoseMSv * m.durationDays;
  const budget = CAREER_DOSE_LIMIT_MSV * m.doseBudgetFraction; // what the mission is judged against
  const target = o.level === 'CAREER_LIMIT' ? CAREER_DOSE_LIMIT_MSV : budget; // what this variant shields to
  const needShield = unshielded <= target ? 0 : Math.min(MAX_SHIELD_GCM2 * 2, -SHIELD_LAMBDA_GCM2 * Math.log(target / unshielded));
  let shield = 0; let tShell = tPress; let extraShieldKg = 0; let extraNote = '';

  if (o.family === 'SURFACE_REGOLITH') {
    // Regolith is excavated on site, so it adds no launch mass.
    const depth = o.naive ? 0 : needShield * 10 / REGOLITH_KG_M3;
    shield = o.naive ? tPress * mat.densityKgM3 / 10 : needShield;
    geo.regolithCoverM = round(depth);
    if (depth > 0) fixes.push(`Added ${round(depth)} m regolith cover to bring dose under budget`);
    extraNote = depth > 0 ? 'Needs excavation equipment and crew time (not modelled)' : '';
    extraShieldKg = depth > 0 ? 5000 : 0; // assumed excavation equipment mass
  } else if (o.family === 'SURFACE_WATER_WALL') {
    const w = o.naive ? 0 : needShield / 100; // 100 g/cm2 per metre of water
    shield = o.naive ? tPress * mat.densityKgM3 / 10 : needShield;
    extraShieldKg = shellArea * w * 1000;
    geo.waterWallM = round(w, 3);
    if (w > 0) fixes.push(`Added ${round(w, 2)} m water wall (${round(extraShieldKg / 1000)} t) for shielding`);
  } else {
    // Orbital / transit: the hull itself must carry the shielding.
    const tRad = (needShield * 10) / mat.densityKgM3;
    tShell = o.naive ? tPress : Math.max(tPress, tRad);
    shield = (tShell * mat.densityKgM3) / 10;
    if (!o.naive && tRad > tPress) fixes.push(`Hull thickened from ${round(tPress * 1000, 1)} mm to ${round(tShell * 1000, 1)} mm to meet radiation budget`);
  }
  geo.shellThicknessMm = round(tShell * 1000, 1);
  const shellKg = shellArea * tShell * mat.densityKgM3;

  const missionDose = dose(env, m, shield);
  modes.push({
    id: 'radiation', title: 'Crew radiation dose',
    severity: sev(missionDose <= budget * 1.001, missionDose <= CAREER_DOSE_LIMIT_MSV * 1.001),
    margin: `${round(missionDose, 0)} mSv of ${round(budget, 0)} mSv budget`,
    detail: `${m.durationDays} days at ${env.dailyDoseMSv} mSv/day unshielded, attenuated by ${round(shield, 1)} g/cm2 of shielding. Budget is ${round(m.doseBudgetFraction * 100, 0)}% of the ${CAREER_DOSE_LIMIT_MSV} mSv career limit. Solar particle events are not modelled.`,
    fix: missionDose > budget ? `Add shielding or shorten the mission (need about ${round(needShield, 0)} g/cm2).` : undefined,
  });

  // ---- gravity & rotation ----
  let spinMassKg = 0; let gMetric = env.naturalG;
  let design: Record<string, number | string> | undefined;
  if (spin) {
    const rpm = o.rpm as number;
    const omega = (2 * Math.PI * rpm) / 60;
    const R = (m.targetG * STANDARD_EARTH_GRAVITY) / (omega * omega);
    geo.ringRadiusM = round(R, 1); geo.rpm = rpm; geo.tangentialSpeedMs = round(omega * R, 1);
    const grav = CentrifugalDynamics.solve(R, rpm);
    const grad = GravityGradientDynamics.solve(R, omega);
    const cor = CoriolisDynamics.solve(R, omega);
    const comfort = BioHumanFactorsEngine.evaluateComfort(rpm, grav.gravityFractionG, grad.gravityGradientRatio, cor.coriolisPerMsWalking);
    gMetric = grav.gravityFractionG;
    modes.push({
      id: 'comfort', title: 'Rotation comfort (motion sickness)',
      severity: sev(rpm <= COMFORT_LIMITS.RPM_OPTIMAL_MAX && grad.gravityGradientRatio <= COMFORT_LIMITS.MAX_GRAVITY_GRADIENT_RATIO, rpm <= COMFORT_LIMITS.RPM_ABSOLUTE_MAX),
      margin: `${rpm} RPM (limit ${COMFORT_LIMITS.RPM_OPTIMAL_MAX}), gradient ${round(grad.gravityGradientRatio * 100, 1)}% (limit 15%), comfort score ${comfort.score}/100`,
      detail: `Walking at 1.4 m/s changes apparent weight by about ${round(cor.progradeWeightShiftPercent, 1)}% prograde and ${round(cor.retrogradeWeightShiftPercent, 1)}% retrograde.`,
    });

    // Tethers: area from payload tension, mass includes taper for self-weight.
    const kev = STRUCTURAL_MATERIALS.KEVLAR_29;
    const sA = kev.yieldStrengthMPa / kev.safetyFactor;
    const payloadKg = shellKg + extraShieldKg + m.crewSize * OUTFITTING_T_PER_CREW * 1000 + m.crewSize * m.durationDays * CONSUMABLE_KG_PER_CREW_DAY;
    const tension = ((payloadKg / n) * omega * omega * R); // N per spoke
    const x = (kev.densityKgM3 * Math.pow(omega * R, 2)) / (2 * sA * 1e6);
    const taper = x > 1e-9 ? (Math.exp(x) - 1) / x : 1;
    const tetherKg = n * (tension / (sA * 1e6)) * kev.densityKgM3 * R * taper;
    spinMassKg = tetherKg;
    geo.tetherTensionKN = round(tension / 1000, 0);
    modes.push({
      id: 'tether', title: 'Tether self-weight / taper',
      severity: sev(x < 0.7, x < 1.5),
      margin: `tether mass multiplier ${round(taper, 2)}x (limit 1.4x)`,
      detail: `${n} Kevlar tethers of ${round(R, 0)} m carry ${round(tension / 1000, 0)} kN each; self-weight raises their mass by ${round((taper - 1) * 100, 0)}%.`,
      fix: x >= 0.7 ? 'Lower rim speed (smaller radius, higher RPM) or use a stronger tether material.' : undefined,
    });
    design = {
      radiusMeters: round(R, 1), rpm, materialKey: o.material, spokeCount: POD_COUNT, deckCount: DECKS,
      payloadMassTons: Math.max(1, Math.round(payloadKg / 1000)), crewCapacity: m.crewSize,
      hullThicknessCm: Math.min(500, Math.max(1, round(tShell * 100, 1))),
    };
  } else if (o.family === 'ZERO_G_PODS') {
    const months = m.durationDays / 30;
    const loss = months * BONE_LOSS_PCT_PER_MONTH;
    modes.push({
      id: 'gravity', title: 'Bone-density loss in free-fall',
      severity: sev(loss <= 3, loss <= 10), margin: `about ${round(loss, 1)}% loss (limit 3%)`,
      detail: `${round(months, 1)} months at roughly ${BONE_LOSS_PCT_PER_MONTH}%/month. Countermeasures (exercise, drugs) reduce but do not remove this.`,
      fix: loss > 3 ? 'Add artificial gravity (rotating habitat) or shorten exposure.' : undefined,
    });
  } else {
    const g = env.naturalG;
    modes.push({
      id: 'gravity', title: 'Natural gravity adequacy',
      severity: g >= COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G ? 'PASS' : 'WARN',
      margin: `${g} g (preferred at least ${COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G} g)`,
      detail: g >= COMFORT_LIMITS.GRAVITY_MIN_PREFERRED_G ? 'Natural gravity is in the preferred range.' : 'There is no human data on long-term health at this gravity; exercise protocols are required.',
    });
  }

  // ---- power ----
  const pw = powerPlan(env, m, !!o.naive);
  const naiveNote = o.naive ? ' (first-pass: solar only)' : '';
  const storageDetail = `Solar+battery needs ${round(pw.area, 0)} m2 array and ${round((pw.nightKWh + pw.stormKWh) / 1000, 1)} MWh storage (${round(pw.solarKg / 1000, 1)} t); fission is ${round(pw.fissionKg / 1000, 1)} t${env.id === 'LEO' ? ' (not offered in LEO)' : ''}.`;
  const heavy = pw.strategy === 'SOLAR_BATTERY' && (env.darkHours > 24 || env.stormSolarFactor < 1);
  modes.push({
    id: 'power', title: `Power through ${env.darkHours > 24 ? 'the lunar night' : env.stormSolarFactor < 1 ? 'dust storms' : 'darkness'}`,
    severity: heavy ? (pw.solarKg > 100000 ? 'FAIL' : 'WARN') : 'PASS',
    margin: `${pw.strategy === 'FISSION' ? 'fission' : 'solar+battery'}, ${round(pw.massKg / 1000, 1)} t for ${round(pw.load, 0)} kW capacity (${round(pw.baseLoad, 0)} kW load)${naiveNote}`,
    detail: storageDetail,
    fix: heavy ? 'Use fission surface power; solar plus batteries is not viable at this scale.' : undefined,
  });
  if (design) design.solarPanelAreaSqM = Math.round(pw.areaSolar);
  if (pw.strategy === 'FISSION') fixes.push(`Switched power from solar+battery (${round(pw.solarKg / 1000, 0)} t) to fission (${round(pw.fissionKg / 1000, 1)} t)`);

  // ---- thermal ----
  const q = pw.baseLoad + m.crewSize * METABOLIC_KW_PER_CREW;
  const radArea = (q * 1000) / (RADIATOR_EMISSIVITY * SIGMA * (Math.pow(RADIATOR_TEMP_K, 4) - Math.pow(env.sinkTempK, 4)));
  const ratio = radArea / shellArea;
  modes.push({
    id: 'thermal', title: 'Heat rejection',
    severity: ratio < 0.5 ? 'PASS' : ratio < 1.5 ? 'WARN' : 'FAIL',
    margin: `${round(radArea, 0)} m2 of radiators (${round(ratio * 100, 0)}% of hull area)`,
    detail: `Rejecting ${round(q, 0)} kW at ${RADIATOR_TEMP_K} K against a ${env.sinkTempK} K sink.`,
    fix: ratio >= 0.5 ? 'Deployable radiator panels or a lower-power design.' : undefined,
  });

  // ---- mass & cost ----
  const outfittingKg = m.crewSize * OUTFITTING_T_PER_CREW * 1000;
  const consumablesKg = m.crewSize * m.durationDays * CONSUMABLE_KG_PER_CREW_DAY;
  const totalKg = shellKg + extraShieldKg + spinMassKg + pw.massKg + radArea * RADIATOR_KG_M2 + outfittingKg + consumablesKg;
  const costM = (totalKg * m.costPerKgUSD * env.deliveryCostMultiplier) / 1e6;
  const fails = modes.filter((x) => x.severity === 'FAIL').length;
  const warns = modes.filter((x) => x.severity === 'WARN').length;
  geo.gravityG = round(gMetric, 3);
  if (extraNote) geo.note = extraNote;

  const kev = STRUCTURAL_MATERIALS.KEVLAR_29;
  const ctx: CandidateCtx = {
    shieldGcm2: shield, dailyDoseMSv: env.dailyDoseMSv, durationDays: m.durationDays, doseBudgetMSv: budget,
    careerLimitMSv: CAREER_DOSE_LIMIT_MSV, shieldLambda: SHIELD_LAMBDA_GCM2,
    shellSafetyFactor: mat.safetyFactor * (tShell / tPressNom), powerMargin: pw.margin, massT: totalKg / 1000, outfittingT: outfittingKg / 1000,
    powerSystemT: pw.massKg / 1000, powerStrategy: pw.strategy as 'FISSION' | 'SOLAR_BATTERY',
    nominalLoadKW: pw.baseLoad, fissionCapacityKW: pw.fissionKg / FISSION_KG_PER_KWE,
    storageKWh: pw.strategy === 'FISSION' ? 0 : pw.nightKWh + pw.stormKWh, shellKg, outfittingKg,
    crew: m.crewSize, freeGasVolumeM3: volume * 0.6,
    spin: spin ? { rpm: o.rpm as number, radiusM: Number(geo.ringRadiusM), tetherSafetyFactor: kev.safetyFactor } : undefined,
    costPerKgUSD: m.costPerKgUSD, deliveryMultiplier: env.deliveryCostMultiplier,
  };

  const names = { SPIN_PODS: 'Spinning pods on tethers', ZERO_G_PODS: 'Free-fall modules', SURFACE_REGOLITH: 'Regolith-buried modules', SURFACE_WATER_WALL: 'Water-wall modules' } as const;
  const cand: Candidate = {
    id: `${o.family}-${o.rpm ?? 0}-${o.level ?? 'BUDGET'}${o.naive ? '-naive' : ''}`,
    name: `${names[o.family]}${o.rpm ? `, ${o.rpm} RPM` : ''}, ${o.level === 'CAREER_LIMIT' ? 'minimum shielding' : 'full shielding'}`,
    family: o.family,
    summary: '',
    geometry: geo,
    metrics: {
      massT: round(totalKg / 1000, 1), deliveredCostMUSD: round(costM, 0), missionDoseMSv: round(missionDose, 0), shieldGcm2: round(shield, 1),
      powerStrategy: pw.strategy, powerSystemT: round(pw.massKg / 1000, 1), radiatorM2: round(radArea, 0),
      structureT: round((shellKg + extraShieldKg + spinMassKg) / 1000, 1), shieldLevel: o.level ?? 'BUDGET',
    },
    failureModes: modes, autoFixes: fixes, fails, warns,
    overall: fails ? 'FAIL' : warns ? 'WARN' : 'PASS',
    ...(design ? { openInDesigner: design } : {}),
  };
  Object.defineProperty(cand, '_ctx', { value: ctx, enumerable: false });
  return cand;
}

export const ctxOf = (c: Candidate): CandidateCtx => (c as any)._ctx;

export { UNCERTAINTY };

export function synthesize(input: unknown): SynthesisResult {
  const m = MissionSchema.parse(input);
  const env = DESTINATIONS[m.destination];
  const list: Opts[] = [];
  const AL = 'ALUMINUM_LITHIUM_2195';
  const levels = ['BUDGET', 'CAREER_LIMIT'] as const;
  if (env.kind === 'ORBITAL') {
    for (const rpm of [2, 3.5]) for (const level of levels) list.push({ family: 'SPIN_PODS', material: AL, rpm, level });
    list.push({ family: 'ZERO_G_PODS', material: AL, level: 'BUDGET' });
  } else {
    for (const family of ['SURFACE_REGOLITH', 'SURFACE_WATER_WALL'] as const) for (const level of levels) list.push({ family, material: AL, level });
  }
  const seen = new Set<string>();
  const candidates = list.map((o) => build(env, m, o)).filter((c) => {
    // Variants that collapse to the same design (e.g. no shielding needed) are shown once.
    const key = `${c.geometry.rpm ?? 0}|${c.metrics.massT}|${c.metrics.missionDoseMSv}|${c.metrics.powerStrategy}|${env.kind === 'SURFACE' ? '' : c.family}`;
    return seen.has(key) ? false : (seen.add(key), true);
  }).sort((a, b) => a.fails - b.fails || a.warns - b.warns || a.metrics.massT - b.metrics.massT);
  candidates.forEach((c) => { c.risk = monteCarlo(ctxOf(c)); c.security = securityScenarios(ctxOf(c)); });
  const best = candidates[0];
  const lightest = [...candidates].sort((a, b) => a.metrics.massT - b.metrics.massT)[0];
  candidates.forEach((c) => {
    c.summary = `${c.fails} failure${c.fails === 1 ? '' : 's'}, ${c.warns} warning${c.warns === 1 ? '' : 's'}, ${c.metrics.massT} t, ${c.metrics.missionDoseMSv} mSv`;
  });
  const whyRecommended = `Fewest failure modes (${best.fails} fail, ${best.warns} warn)` +
    (best.id === lightest.id ? ' and the lowest mass.' : `, then lowest mass among equals. The lightest option overall (${lightest.name}, ${lightest.metrics.massT} t) has ${lightest.fails} failure(s).`);

  // First-pass design: what a team that skips the pre-mortem typically builds (pressure-only hull, solar-only power).
  const baseOpts: Opts = env.kind === 'ORBITAL'
    ? { family: 'SPIN_PODS', material: AL, rpm: 3.5, naive: true, level: 'BUDGET' }
    : { family: 'SURFACE_REGOLITH', material: AL, naive: true, level: 'BUDGET' };
  const naive = build(env, m, baseOpts);
  naive.summary = `${naive.fails} failure(s), ${naive.warns} warning(s), ${naive.metrics.massT} t`;
  const fixed = build(env, m, { ...baseOpts, naive: false });
  const refit = Math.max(0, fixed.metrics.structureT - naive.metrics.structureT);
  const refitCost = (refit * 1000 * m.costPerKgUSD * env.deliveryCostMultiplier) / 1e6;

  return {
    environment: env,
    candidates,
    recommendedId: best.id,
    whyRecommended,
    naive: {
      candidate: naive,
      retrofitMassT: round(refit, 1),
      retrofitCostMUSD: round(refitCost, 0),
      note: `A first-pass design (pressure-only hull, solar-only power) has ${naive.fails} failure(s) and ${naive.warns} warning(s). Adding the missing shielding after the structure is built means about ${round(refit, 1)} t of extra structure, roughly $${round(refitCost, 0)}M at the assumed delivery cost (illustrative).`,
    },
    precedents: PRECEDENTS,
    assumptions: [
      `Crew volume ${VOLUME_PER_CREW_M3} m3/person, outfitting ${OUTFITTING_T_PER_CREW} t/person, consumables ${CONSUMABLE_KG_PER_CREW_DAY} kg/person/day (assumes heavy recycling), electrical load ${LOAD_KW_PER_CREW} kW/person.`,
      `Radiation: single-exponential attenuation (length ${SHIELD_LAMBDA_GCM2} g/cm2) of measured GCR dose; career limit ${CAREER_DOSE_LIMIT_MSV} mSv. Not a transport-code result; solar particle events are not modelled.`,
      `Solar arrays ${Math.round(ARRAY_EFF * 100)}% efficient at ${ARRAY_KG_M2} kg/m2; batteries ${BATTERY_KWH_PER_KG * 1000} Wh/kg; fission ${FISSION_KG_PER_KWE} kg/kWe (minimum ${FISSION_MIN_KG} kg unit); ${STORM_DAYS}-day storm autonomy where dust applies.`,
      `Delivery cost = mass x $${m.costPerKgUSD}/kg x destination multiplier (Moon x10, Mars x25, transit x1.5): illustrative only, edit to your own figures.`,
      `Risk analysis: ${2000} seeded Monte Carlo samples over assumed uniform ranges (see each candidate's list). The ranges are engineering judgement, not measured distributions.`,
      'Security scenarios assume a 2 h detection-and-response budget; time-to-critical figures use simple lumped models.',
      'Pods are modelled as pressure cylinders; no micrometeoroid, fatigue, buckling, or thermal-cycling analysis.',
      'Destination figures are published planning values; verify before use in a real study.',
    ],
  };
}
