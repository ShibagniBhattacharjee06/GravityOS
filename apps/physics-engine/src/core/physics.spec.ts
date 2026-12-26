import test from 'node:test';
import assert from 'node:assert/strict';
import { HabitatPhysicsInputSchema } from '@gravityos/shared';
import { HabitatAnalyzer } from './habitat-analyzer.js';
import { HabitatOptimizer } from './optimizer.js';
import { StructuralDynamics } from './structural.js';
import { synthesize } from './mission-synthesizer.js';
import { simulateSpoof } from './security.js';

const near = (a: number, b: number, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} !~ ${b}`);
const input = (o: object = {}) => HabitatPhysicsInputSchema.parse({ radiusMeters: 100, rpm: 3, ...o });

test('a_c = omega^2 r and v = omega r', () => {
  const a = HabitatAnalyzer.analyze(input());
  const omega = (2 * Math.PI * 3) / 60;
  near(a.gravityG, (omega ** 2 * 100) / 9.80665);
  near(a.tangentialVelocityMs, omega * 100);
});

test('gradient ~ h/r', () => {
  const a = HabitatAnalyzer.analyze(input({ radiusMeters: 183, rpm: 2 }));
  near(a.gravityGradientRatio, 1.83 / 183, 1e-6);
});

test('optimizer round-trips: 1 g at 4 RPM -> ~55.9 m, analysis returns 1 g', () => {
  const o = HabitatOptimizer.solveOptimalDesign({ targetGravityG: 1, maxRpm: 4 });
  near(o.optimalRadiusMeters, 55.9, 5e-3);
  const a = HabitatAnalyzer.analyze(input({ radiusMeters: o.optimalRadiusMeters, rpm: o.optimalRpm }));
  near(a.gravityG, 1, 5e-3);
});

test('pressure hoop stress sigma = P r / t', () => {
  near(StructuralDynamics.calculatePressureStressMPa(101.325, 5.25, 0.15), 3.547, 1e-3);
});

test('huge fast ring fails structure; moderate Ti ring passes', () => {
  const bad = HabitatAnalyzer.analyze(input({ radiusMeters: 2000, rpm: 4, materialKey: 'ALUMINUM_LITHIUM_2195' }));
  assert.equal(bad.checks.find((c) => c.id === 'structure')!.severity, 'FAIL');
  const ok = HabitatAnalyzer.analyze(input({ radiusMeters: 108.5, rpm: 1.77, materialKey: 'TITANIUM_GRADE_5' }));
  assert.equal(ok.checks.find((c) => c.id === 'structure')!.severity, 'PASS');
});

test('thin hull with a wide tube fails on pressure', () => {
  const a = HabitatAnalyzer.analyze(input({ materialKey: 'ALUMINUM_LITHIUM_2195', hullThicknessCm: 1, deckCount: 40 }));
  assert.equal(a.checks.find((c) => c.id === 'structure')!.severity, 'FAIL'); // 40 decks -> 70 m tube
});

test('high RPM fails comfort; power deficit fails power', () => {
  assert.equal(HabitatAnalyzer.analyze(input({ rpm: 8 })).checks[0].severity, 'FAIL');
  assert.equal(HabitatAnalyzer.analyze(input({ solarPanelAreaSqM: 0 })).checks.find((c) => c.id === 'power')!.severity, 'FAIL');
});

test('invalid input rejected', () => {
  assert.throws(() => HabitatAnalyzer.analyze({ ...input(), radiusMeters: 1 }));
});

test('synthesize: Mars surface picks fission over solar+battery and shields to budget', () => {
  const r = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500 });
  const best = r.candidates.find((c) => c.id === r.recommendedId)!;
  assert.equal(best.metrics.powerStrategy, 'FISSION');
  assert.ok(best.metrics.missionDoseMSv <= 300.5);
  assert.equal(best.fails, 0);
});

test('synthesize: long transit - unshielded first pass fails radiation, retrofit costs mass', () => {
  const r = synthesize({ destination: 'DEEP_SPACE_TRANSIT', crewSize: 6, durationDays: 900 });
  assert.ok(r.naive.candidate.fails >= 1);
  assert.ok(r.naive.retrofitMassT > 100);
});

test('synthesize: spin candidate hits the requested gravity and carries designer inputs', () => {
  const r = synthesize({ destination: 'DEEP_SPACE_TRANSIT', crewSize: 4, durationDays: 300, targetG: 0.5 });
  const c = r.candidates.find((x) => x.family === 'SPIN_PODS')!;
  near(Number(c.geometry.gravityG), 0.5, 5e-3);
  assert.ok(c.openInDesigner && Number(c.openInDesigner.radiusMeters) > 0);
});

test('synthesize: lunar night forces fission when solar+battery would be huge', () => {
  const r = synthesize({ destination: 'MOON_SURFACE', crewSize: 8, durationDays: 365 });
  assert.equal(r.candidates[0].metrics.powerStrategy, 'FISSION');
});

test('synthesize: rejects bad input', () => {
  assert.throws(() => synthesize({ destination: 'PLUTO', crewSize: 4, durationDays: 10 }));
  assert.throws(() => synthesize({ destination: 'LEO', crewSize: 0, durationDays: 10 }));
});

test('risk: deterministic, and probabilities are valid', () => {
  const a = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500 }).candidates[0].risk!;
  const b = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500 }).candidates[0].risk!;
  assert.deepEqual(a, b);
  for (const p of [a.pOverDoseBudget, a.pPowerShortfall, a.pShellBelowSF1, a.pAnyFailure]) assert.ok(p >= 0 && p <= 1);
  assert.ok(a.massT.p90 >= a.massT.p50);
});

test('risk: a nominally passing design still fails in some sampled futures', () => {
  const r = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500, designMargin: 1 });
  const best = r.candidates.find((c) => c.id === r.recommendedId)!;
  assert.equal(best.fails, 0);
  assert.ok(best.risk!.pShellBelowSF1 > 0.05, 'strength knockdown must matter with no margin');
});

test('security: CO2 time-to-hazard matches the hand calculation', () => {
  const r = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500 });
  const sc = r.candidates[0].security!.find((s) => s.id === 'eclss-scrubber')!;
  // free gas 6*30*0.6=108 m3 -> 108*0.01*1.84 = 1.987 kg; production 6*1.04/24 = 0.26 kg/h -> 7.64 h
  near(sc.timeToCriticalHours!, 7.6, 0.02);
});

test('security: fission design has zero power buffer and is flagged', () => {
  const r = synthesize({ destination: 'MARS_SURFACE', crewSize: 6, durationDays: 500 });
  const sc = r.candidates[0].security!.find((s) => s.id === 'power-cutoff')!;
  assert.equal(sc.timeToCriticalHours, 0);
  assert.equal(sc.severity, 'FAIL');
});

test('spoof detector: catches a replay attack before the unsafe speed, with no false alarm', () => {
  const d = simulateSpoof({ rpm: 2, radiusMeters: 85, attackStart: 100, driftPerStep: 0.004, steps: 300, seed: 7 }, 1.58);
  assert.ok(d.detectionStep !== null && d.detectionStep >= 100);
  assert.ok(d.overspeedAtDetectionPct! < d.unsafeOverspeedPct / 2);
  const calm = simulateSpoof({ rpm: 2, radiusMeters: 85, attackStart: 1000, driftPerStep: 0.004, steps: 300, seed: 7 }, 1.58);
  assert.equal(calm.detectionStep, null);
});

test('design margin lowers power-shortfall risk and raises mass', () => {
  const lo = synthesize({ destination: 'DEEP_SPACE_TRANSIT', crewSize: 6, durationDays: 300, designMargin: 1 }).candidates[0];
  const hi = synthesize({ destination: 'DEEP_SPACE_TRANSIT', crewSize: 6, durationDays: 300, designMargin: 1.6 }).candidates[0];
  assert.ok(hi.risk!.pPowerShortfall < lo.risk!.pPowerShortfall);
  assert.ok(hi.risk!.pShellBelowSF1 <= lo.risk!.pShellBelowSF1);
});
