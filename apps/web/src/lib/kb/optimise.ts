import { analyzeHabitat, HabitatAnalysis } from '../api';

export interface DesignOption {
  title: string; patch: { radiusMeters: number; rpm: number; hullThicknessCm: number; solarPanelAreaSqM: number };
  a: HabitatAnalysis; massProxyDeltaPct: number; changes: string[]; isCurrent?: boolean;
}
const G0 = 9.80665;
const rpmFor = (g: number, r: number) => (60 / (2 * Math.PI)) * Math.sqrt((g * G0) / r);
const sev = (a: HabitatAnalysis) => a.checks.reduce((s, c) => s + (c.severity === 'FAIL' ? 1000 : c.severity === 'WARN' ? 100 : 0), 0);
// Rough structural mass proxy: ring circumference x wall thickness + array area. Only for comparing options.
const mass = (p: DesignOption['patch']) => p.radiusMeters * p.hullThicknessCm + p.solarPanelAreaSqM * 0.02;
const r1 = (x: number, d = 1) => Number(x.toFixed(d));

/** Re-runs the real physics engine on nearby designs at the same gravity and ranks them. */
export async function findBetterOptions(design: any, current: HabitatAnalysis): Promise<{ options: DesignOption[]; current: DesignOption }> {
  const base = { radiusMeters: design.radiusMeters, rpm: design.rpm, hullThicknessCm: design.hullThicknessCm, solarPanelAreaSqM: design.solarPanelAreaSqM };
  // Keep the user's gravity target if it is inside the planning range; otherwise aim for the nearest sensible value.
  const g = current.gravityG > 1.2 ? 1.0 : current.gravityG < 0.3 ? 0.38 : current.gravityG;
  const perM2 = base.solarPanelAreaSqM > 0 ? current.solarPowerGeneratedKW / base.solarPanelAreaSqM : 0;
  const loadKW = current.solarPowerGeneratedKW - current.powerBalanceKW;
  const solarFor = perM2 > 0 ? Math.max(0, Math.ceil((loadKW * 1.2) / perM2 / 10) * 10) : base.solarPanelAreaSqM;

  const raw: DesignOption['patch'][] = [];
  for (const rs of [0.6, 0.8, 1, 1.25, 1.6, 2.2]) {
    const radiusMeters = r1(Math.min(1200, Math.max(20, base.radiusMeters * rs)), 0);
    const rpm = r1(rpmFor(g, radiusMeters), 2);
    for (const ts of [0.6, 0.8, 1, 1.3, 1.7]) {
      const hullThicknessCm = r1(Math.max(1, base.hullThicknessCm * ts), 1);
      for (const solarPanelAreaSqM of [base.solarPanelAreaSqM, solarFor]) raw.push({ radiusMeters, rpm, hullThicknessCm, solarPanelAreaSqM });
    }
  }
  const uniq = [...new Map(raw.map((p) => [JSON.stringify(p), p])).values()];
  const results = await Promise.all(uniq.map(async (p) => {
    try { return { p, a: await analyzeHabitat({ ...design, ...p }) }; } catch { return null; }
  }));
  const ok = results.filter((x): x is { p: DesignOption['patch']; a: HabitatAnalysis } => !!x);
  const m0 = mass(base);
  const toOpt = (x: { p: DesignOption['patch']; a: HabitatAnalysis }): DesignOption => {
    const ch: string[] = [];
    if (x.p.radiusMeters !== base.radiusMeters) ch.push(`radius ${r1(base.radiusMeters, 0)} → ${x.p.radiusMeters} m`);
    if (x.p.rpm !== base.rpm) ch.push(`spin ${r1(base.rpm, 2)} → ${x.p.rpm} RPM`);
    if (x.p.hullThicknessCm !== base.hullThicknessCm) ch.push(`hull ${base.hullThicknessCm} → ${x.p.hullThicknessCm} cm`);
    if (x.p.solarPanelAreaSqM !== base.solarPanelAreaSqM) ch.push(`solar ${Math.round(base.solarPanelAreaSqM)} → ${Math.round(x.p.solarPanelAreaSqM)} m²`);
    return { title: '', patch: x.p, a: x.a, massProxyDeltaPct: ((mass(x.p) - m0) / (m0 || 1)) * 100, changes: ch };
  };
  const score = (o: DesignOption) => sev(o.a) + (100 - o.a.comfortScore) * 1.2 + (o.massProxyDeltaPct / 100) * 40;
  const all = ok.map(toOpt).sort((a, b) => score(a) - score(b));
  const cur: DesignOption = { title: 'Your design', patch: base, a: current, massProxyDeltaPct: 0, changes: [], isCurrent: true };

  // Pick distinct, labelled picks: best overall, lightest that still passes, calmest spin that passes.
  const passing = all.filter((o) => sev(o.a) < 100 && o.a.safetyMarginFactor >= 1.4);
  const picks: DesignOption[] = []; const add = (o: DesignOption | undefined, t: string) => { if (o && !picks.some((q) => JSON.stringify(q.patch) === JSON.stringify(o.patch)) && JSON.stringify(o.patch) !== JSON.stringify(base)) picks.push({ ...o, title: t }); };
  add(all[0], sev(current) >= 100 ? 'Best fix' : 'Best overall');
  add([...passing].sort((a, b) => a.massProxyDeltaPct - b.massProxyDeltaPct)[0], 'Lightest that still passes');
  add([...passing].sort((a, b) => a.a.rpm - b.a.rpm || b.a.comfortScore - a.a.comfortScore)[0], 'Calmest spin');
  return { options: picks.filter((o) => score(o) < score(cur) - 0.5 || sev(o.a) < sev(cur.a)).slice(0, 3), current: cur };
}

export function describeOptions(res: { options: DesignOption[]; current: DesignOption }): string {
  const { options, current } = res;
  const c = current.a; const cs = c.checks.filter((k) => k.severity !== 'PASS').length;
  if (!options.length) return `I searched ${'a few dozen'} nearby designs at about ${c.gravityG.toFixed(2)} g (different radius, spin, hull thickness and solar area), re-running the physics engine on each. I could not find one that is clearly better than yours on comfort, checks and mass. That means you are close to a sweet spot for this gravity target. A different gravity target or crew size is where larger gains would be.`;
  const f = (o: DesignOption) => `${o.title}: ${o.changes.join(', ') || 'no change'}. Result: ${o.a.gravityG.toFixed(2)} g, comfort ${o.a.comfortScore}/100, safety factor ${o.a.safetyMarginFactor.toFixed(2)}, power ${o.a.powerBalanceKW >= 0 ? '+' : ''}${Math.round(o.a.powerBalanceKW)} kW, ${o.a.checks.filter((k) => k.severity !== 'PASS').length} issue(s), structural mass proxy ${o.massProxyDeltaPct >= 0 ? '+' : ''}${o.massProxyDeltaPct.toFixed(0)}%.`;
  return `I re-ran the physics engine on a few dozen variations of your design, ${options[0] && Math.abs(options[0].a.gravityG - c.gravityG) > 0.1 ? `moving gravity from ${c.gravityG.toFixed(2)} g to ${options[0].a.gravityG.toFixed(2)} g because ${c.gravityG.toFixed(2)} g is outside the 0.3 to 1.2 g planning range` : `holding gravity at ${c.gravityG.toFixed(2)} g`}. Yours has ${cs} issue(s) and comfort ${c.comfortScore}/100. Here are the best alternatives:\n\n${options.map((o, i) => `${i + 1}. ${f(o)}`).join('\n\n')}\n\nThe mass figure is a rough proxy (ring size times wall thickness plus array area), good for comparing options but not a real mass budget. Tap Apply to load one into the designer, then check the Mission Designer for cost and risk.`;
}
