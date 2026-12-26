import { CandidateCtx, SecurityScenario } from './risk-types.js';

const CO2_KG_PER_PERSON_DAY = 1.04; // metabolic CO2 production, NASA planning figure
const CO2_LIMIT_FRACTION = 0.01; // 1% by volume: assumed impairment threshold
const CO2_DENSITY = 1.84; // kg/m3 at 1 atm, about 20 C
const RESPONSE_BUDGET_H = 2; // assumed detection + human response time
const BATTERY_KWH_PER_KG = 0.1;
const SHELL_CP = 900; // J/kg/K aluminium-like
const OUTFIT_CP = 800;
const TEMP_RISE_K = 18; // 22 C to 40 C

const sevByHours = (h: number): 'PASS' | 'WARN' | 'FAIL' => (h < RESPONSE_BUDGET_H ? 'FAIL' : h < 24 ? 'WARN' : 'PASS');
const r1 = (x: number) => Number(x.toFixed(1));

export function securityScenarios(c: CandidateCtx): SecurityScenario[] {
  const out: SecurityScenario[] = [];

  if (c.spin) {
    const { rpm, tetherSafetyFactor } = c.spin;
    const kTether = Math.sqrt(tetherSafetyFactor); // tension scales with omega^2
    const kComfort = 6 / rpm; // 6 RPM is the hard comfort ceiling
    const k = Math.min(kTether, kComfort);
    out.push({
      id: 'spin-command', title: 'Spin-rate command tampering', stride: 'Tampering', target: 'Spin motor controller',
      consequence: `Commanding about ${r1((k - 1) * 100)}% over-speed (${r1(rpm * k)} RPM) overloads the tethers or crosses the 6 RPM sickness ceiling; tether limit is x${r1(kTether)}, comfort limit is x${r1(kComfort)}.`,
      timeToCriticalHours: null, margin: `unsafe at x${r1(k)} of nominal speed`,
      detection: 'Independent hard limit on commanded RPM and on spin-up rate, enforced in hardware, not in the same software that accepts commands.',
      mitigation: `Cap command at ${r1(rpm * 1.1)} RPM in a hardware limiter; require two-person authorisation to raise it.`,
      severity: k < 1.3 ? 'FAIL' : k < 2 ? 'WARN' : 'PASS',
    });
    // Physics-consistency detector: spin sensor vs accelerometer, a = omega^2 r.
    const sigmaOmega = 0.005, sigmaAccel = 0.01;
    const minDetectable = 3 * Math.sqrt(Math.pow(2 * sigmaOmega, 2) + sigmaAccel ** 2) / 2; // fraction of rpm
    out.push({
      id: 'spin-sensor', title: 'Spin-rate sensor spoofing / replay', stride: 'Spoofing', target: 'RPM sensor feed',
      consequence: 'Controller believes spin is nominal while it is not, or the reverse, and drives the habitat out of limits.',
      timeToCriticalHours: null, margin: `detectable at ${r1(minDetectable * 100)}% RPM error vs unsafe at ${r1((k - 1) * 100)}%`,
      detection: `Cross-check sensor RPM against accelerometer (a = omega^2 r). With 0.5% RPM and 1% accelerometer noise a 3-sigma monitor sees a ${r1(minDetectable * 100)}% mismatch.`,
      mitigation: 'Run the invariant monitor on an independent processor; alarm on sustained residual (CUSUM).',
      severity: minDetectable < (k - 1) / 4 ? 'PASS' : 'WARN',
    });
  }

  const freeGas = c.freeGasVolumeM3;
  const co2Mass = freeGas * CO2_LIMIT_FRACTION * CO2_DENSITY;
  const co2Hours = co2Mass / ((c.crew * CO2_KG_PER_PERSON_DAY) / 24);
  out.push({
    id: 'eclss-scrubber', title: 'CO2 scrubber shutdown', stride: 'Denial of service', target: 'Life-support controller',
    consequence: `With scrubbing off, cabin CO2 reaches ${CO2_LIMIT_FRACTION * 100}% by volume in about ${r1(co2Hours)} h (${c.crew} crew, ${Math.round(freeGas)} m3 free gas).`,
    timeToCriticalHours: r1(co2Hours),
    detection: 'CO2 sensor trend plus a mass-balance check: crew production is known, so a rising reading with the scrubber reported on is an anomaly.',
    mitigation: 'Independent backup scrubber (lithium hydroxide canisters) on a separate control path.',
    severity: sevByHours(co2Hours),
  });

  const bufferH = c.powerStrategy === 'FISSION' ? 0 : c.storageKWh / c.nominalLoadKW;
  const emergencyT = (c.nominalLoadKW * 24) / BATTERY_KWH_PER_KG / 1000;
  out.push({
    id: 'power-cutoff', title: 'Power source disconnect', stride: 'Denial of service', target: c.powerStrategy === 'FISSION' ? 'Reactor / power bus controller' : 'Array and battery controller',
    consequence: `Battery buffer is ${r1(bufferH)} h at ${r1(c.nominalLoadKW)} kW.${c.powerStrategy === 'FISSION' ? ' The design has no stored energy, so a shutdown is an immediate blackout.' : ''}`,
    timeToCriticalHours: r1(bufferH),
    detection: 'Bus voltage and source-current telemetry with out-of-band alarms.',
    mitigation: `Carry a 24 h emergency battery (about ${r1(emergencyT)} t) on a separate bus that the main controller cannot open.`,
    severity: sevByHours(bufferH),
  });

  const heatCapacity = c.shellKg * SHELL_CP + c.outfittingKg * OUTFIT_CP;
  const thermalH = (heatCapacity * TEMP_RISE_K) / (c.nominalLoadKW * 1000) / 3600;
  out.push({
    id: 'thermal-loop', title: 'Thermal loop (radiator pump) tampering', stride: 'Tampering', target: 'Thermal control',
    consequence: `With heat rejection stopped, the structure warms ${TEMP_RISE_K} K in about ${r1(thermalH)} h at ${r1(c.nominalLoadKW)} kW (shell and outfitting heat capacity only).`,
    timeToCriticalHours: r1(thermalH),
    detection: 'Coolant flow and temperature-differential telemetry; power draw of pumps as an independent signal.',
    mitigation: 'Redundant pump with independent command path; automatic load shedding on temperature trend.',
    severity: sevByHours(thermalH),
  });
  return out;
}

// ---------- physics-consistency spoof detector (real, seeded simulation) ----------
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());

export interface SpoofSimInput { rpm: number; radiusMeters: number; attackStart: number; driftPerStep: number; steps: number; seed: number }
export interface SpoofPoint { step: number; reportedRpm: number; trueRpm: number; residual: number; cusum: number }
export interface SpoofSimResult { series: SpoofPoint[]; detectionStep: number | null; overspeedAtDetectionPct: number | null; unsafeOverspeedPct: number; note: string }

/**
 * Replay attack: the RPM sensor feed is frozen at its pre-attack value while the true speed drifts upward.
 * The accelerometer still reads the true centripetal acceleration, so a = omega^2 r exposes the lie.
 */
export function simulateSpoof(i: SpoofSimInput, unsafeFactor: number): SpoofSimResult {
  const r = rng(i.seed);
  const sigmaOmega = 0.005, sigmaAccel = 0.01;
  const sigma = Math.sqrt(Math.pow(2 * sigmaOmega, 2) + sigmaAccel ** 2);
  const k = 0.5 * sigma, h = 5 * sigma; // CUSUM slack and threshold
  const series: SpoofPoint[] = [];
  let cusum = 0; let det: number | null = null; let overAtDet: number | null = null;
  for (let s = 0; s < i.steps; s++) {
    const over = s >= i.attackStart ? 1 + i.driftPerStep * (s - i.attackStart) : 1;
    const trueRpm = i.rpm * over;
    const reported = i.rpm * (s >= i.attackStart ? 1 : over) * (1 + sigmaOmega * gauss(r)); // frozen after attack start
    const accel = Math.pow(trueRpm, 2) * (1 + sigmaAccel * gauss(r)); // arbitrary units: proportional to omega^2 r
    const predicted = Math.pow(reported, 2);
    const residual = accel / predicted - 1;
    cusum = Math.max(0, cusum + residual - k);
    series.push({ step: s, reportedRpm: Number(reported.toFixed(3)), trueRpm: Number(trueRpm.toFixed(3)), residual: Number(residual.toFixed(4)), cusum: Number(cusum.toFixed(4)) });
    if (det === null && cusum > h) { det = s; overAtDet = (over - 1) * 100; }
  }
  return {
    series, detectionStep: det, overspeedAtDetectionPct: overAtDet === null ? null : Number(overAtDet.toFixed(1)),
    unsafeOverspeedPct: Number(((unsafeFactor - 1) * 100).toFixed(1)),
    note: det === null ? 'Attack not detected within the window.' : det < i.attackStart ? 'False alarm before the attack started.' : `Detected ${det - i.attackStart} steps after the attack began, at ${overAtDet!.toFixed(1)}% over-speed.`,
  };
}
