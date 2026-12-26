/**
 * Nova: offline, fuzzy, intent-aware assistant over the local knowledge base.
 * No network, no LLM. Typo-tolerant retrieval (BM25 + edit distance + synonyms),
 * simple intent rules, and design-aware answers built from the live physics analysis.
 */
import { KB, KbEntry, Topic } from './entries';
import type { HabitatAnalysis } from '../api';

export interface Ctx { design: any; analysis: HabitatAnalysis | null }
export interface Reply { text: string; sources: { title: string; org: string; source: string; url?: string }[]; chips: string[] }

const G0 = 9.80665;
const APP: KbEntry[] = [
  { id: 'app-designer', org: 'GravityOS', topic: 'method', title: 'How the Mission Designer works', text: 'Pick a destination, crew and duration. GravityOS sizes several candidate habitats, runs a first-pass pre-mortem on each, and ranks them by failures, then warnings, then mass. Every number comes from the physics engine and every assumption is listed on the Overview tab.', tags: 'mission designer how use destination crew duration candidates rank recommended overview', source: 'GravityOS' },
  { id: 'app-risk', org: 'GravityOS', topic: 'method', title: 'What the Risk tab shows', text: 'The Risk tab runs 2,000 seeded Monte Carlo samples that vary shield attenuation, cosmic-ray dose, load growth, mass growth, solar output and structural knockdown within stated ranges. Robustness is the share of samples with no hard failure. The seed is fixed, so the same inputs give the same result.', tags: 'risk tab monte carlo robustness samples seed histogram failure probability p50 p90', source: 'GravityOS' },
  { id: 'app-security', org: 'GravityOS', topic: 'cyber', title: 'What the Security tab shows', text: 'Each attack scenario is turned into a physical consequence with a time to critical. Under 2 hours counts as a failure, since a human may not respond in time. The sensor-replay simulation freezes the RPM feed while the spin drifts, and a physics check (a = ω²r against the accelerometer) detects it with CUSUM.', tags: 'security tab radar attack scenario time to critical spoof replay simulation cusum stride', source: 'GravityOS' },
  { id: 'app-ledger', org: 'GravityOS', topic: 'method', title: 'What the Design Ledger does', text: 'Seal stores your mission inputs and a SHA-256 hash of the result, chained to the previous entry. Verify re-runs the engine and checks it gives the same result. It is stored in your browser, so it detects edits but is not a signature.', tags: 'ledger seal verify hash sha-256 chain block browser localstorage tamper', source: 'GravityOS' },
  { id: 'app-data', org: 'GravityOS', topic: 'method', title: 'Where the numbers come from', text: 'Physics results are computed from formulas on your inputs. Destination values (such as dose per day) are published figures copied in with their citation. Monte Carlo ranges are stated engineering assumptions. Nothing is fetched live from any agency.', tags: 'data source real fake where numbers come from live api nasa citation assumption', source: 'GravityOS' },
];
const ALL: KbEntry[] = [...KB, ...APP];

// ---------- text processing ----------
const STOP = new Set('a an the is are was were be been being of to in on at for and or but if then so do does did can could should would will shall may might must i me my we our you your it its this that these those there here with without from by as about into over under than too very just also not no yes what which who whom whose how when where why tell please pls give show explain say know want need like get got have has had am im ive its dont doesnt isnt arent whats hows any some more most much many'.split(' '));
const norm = (s: string) => s.toLowerCase().replace(/₂/g, '2').replace(/²/g, '2').replace(/[^a-z0-9.\s-]/g, ' ').replace(/(\d)\.(?!\d)/g, '$1 ').replace(/\s+/g, ' ').trim();
function stem(w: string): string {
  if (w.length < 5) return w;
  for (const suf of ['ations', 'ation', 'ings', 'ing', 'edly', 'ed', 'ies', 'es', 'ly', 's']) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) return suf === 'ies' ? w.slice(0, -3) + 'y' : w.slice(0, -suf.length);
  }
  return w;
}
const toks = (s: string) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

const SYN: Record<string, string[]> = {
  burst: ['explosion', 'failure', 'rupture', 'crash'], blast: ['explosion', 'failure'], explod: ['explosion', 'failure'], blow: ['explosion', 'failure'], boom: ['explosion', 'failure'], crash: ['crash', 'failure'], exploded: ['explosion', 'failure'],
  rocket: ['launch', 'rocket', 'vehicle'], launcher: ['launch', 'rocket'], liftoff: ['launch'],
  dizzy: ['dizziness', 'nausea', 'vestibular', 'motion', 'sickness'], dizziness: ['nausea', 'vestibular'], sick: ['nausea', 'motion', 'sickness'], vomit: ['nausea', 'motion'], nauseous: ['nausea', 'vestibular'],
  hack: ['cyber', 'security', 'attack'], hacker: ['cyber', 'security', 'attack'], attack: ['cyber', 'security', 'attack'], malware: ['cyber', 'security'], virus: ['cyber', 'security'], breach: ['cyber', 'breach'], secure: ['security', 'cyber'],
  money: ['cost', 'price'], expensive: ['cost', 'price'], cheap: ['cost', 'price'], budget: ['cost'], price: ['cost', 'price'], dollar: ['cost'],
  hot: ['thermal', 'heat', 'radiator'], heat: ['thermal', 'radiator'], cold: ['thermal', 'night', 'cold'], freez: ['thermal', 'cold'], temperature: ['thermal'], cool: ['thermal', 'radiator'],
  breath: ['oxygen', 'air', 'cabin'], air: ['oxygen', 'cabin', 'co2'], oxygen: ['oxygen', 'o2'], suffocat: ['oxygen', 'co2'], food: ['food', 'plants', 'nutrition'], eat: ['food'], water: ['water', 'recovery'],
  spin: ['rotation', 'rpm', 'gravity'], rotat: ['rpm', 'spin', 'gravity'], wheel: ['gravity', 'rotation', 'ring'], centrifug: ['gravity', 'centrifuge'], weightless: ['microgravity', 'bone'], zero: ['microgravity'],
  sun: ['solar', 'power'], flare: ['solar', 'particle', 'radiation'], storm: ['solar', 'dust', 'storm'], cancer: ['radiation', 'dose', 'limit'], radiat: ['radiation', 'dose'], shield: ['shielding', 'radiation'],
  moon: ['lunar', 'moon'], lunar: ['moon'], martian: ['mars'], mars: ['mars'], astronaut: ['crew'], cosmonaut: ['crew'], taikonaut: ['crew'],
  india: ['isro'], indian: ['isro'], europe: ['esa'], european: ['esa'], china: ['cnsa', 'tiangong'], chinese: ['cnsa'], japan: ['jaxa'], russia: ['roscosmos'], russian: ['roscosmos'], america: ['nasa'], emirat: ['uae'],
  leak: ['leak', 'pressure'], fire: ['fire', 'oxygen'], crack: ['crack', 'structure'], break: ['failure', 'structure'], strong: ['structure', 'stress'], weak: ['structure'], stress: ['stress', 'structure'], hull: ['structure', 'hull', 'thickness'],
  land: ['landing'], lander: ['landing'], touchdown: ['landing'], fail: ['failure'], accident: ['failure'], disaster: ['failure'], mistake: ['failure'], lost: ['failure'],
  bone: ['bone', 'loss'], muscle: ['muscle', 'loss'], health: ['human', 'bone', 'muscle'], mental: ['psychology', 'isolation'], lonely: ['isolation', 'psychology'], bored: ['psychology'],
  nuclear: ['fission', 'reactor'], reactor: ['fission'], battery: ['power', 'battery'], electric: ['power'], energy: ['power'],
  mass: ['mass', 'weight'], heavy: ['mass'], weight: ['mass'], tonn: ['mass'], light: ['mass'],
  delay: ['delay', 'latency'], lag: ['delay'], signal: ['communication', 'delay'], radio: ['communication'],
  station: ['station', 'habitat'], habitat: ['habitat', 'station'], base: ['habitat', 'surface'], colony: ['habitat', 'settlement'], living: ['habitat', 'crew'],
  limit: ['limit', 'standard'], standard: ['standard'], rule: ['standard', 'limit'], safe: ['safety', 'risk'], danger: ['risk', 'safety'], risk: ['risk'], dangerous: ['risk'],
};

// ---------- index ----------
interface Doc { e: KbEntry; tf: Map<string, number>; len: number }
const vocab = new Set<string>();
const rawDf = new Map<string, number>(); // unstemmed word -> doc count, for typo correction
const docs: Doc[] = ALL.map((e) => {
  const tf = new Map<string, number>();
  const add = (s: string, w: number) => { toks(s).forEach((t) => { tf.set(t, (tf.get(t) || 0) + w); vocab.add(t); }); if (w >= 2) norm(s).split(" ").forEach((x) => { if (x.length >= 4 && !STOP.has(x)) rawDf.set(x, (rawDf.get(x) || 0) + 1); }); };
  add(e.title, 3); add(e.tags, 2); add(e.text, 1); add(e.org + ' ' + e.topic, 1.5);
  let len = 0; tf.forEach((v) => (len += v));
  return { e, tf, len };
});
const avgLen = docs.reduce((a, d) => a + d.len, 0) / docs.length;
const df = new Map<string, number>();
docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
const idf = (t: string) => Math.log(1 + (docs.length - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
Object.keys(SYN).forEach((k) => { vocab.add(k); if (k.length >= 4) rawDf.set(k, (rawDf.get(k) || 0) + 1); });
const rawList = [...rawDf.keys()];

function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j); let prev2: number[] = [];
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    prev2 = prev; prev = cur;
  }
  return prev[n];
}
/** Fix a typo against real words from the library (raw form), then stem. */
function correct(raw: string): string | null {
  if (raw.length < 4 || /\d/.test(raw) || rawDf.has(raw) || vocab.has(stem(raw))) return null;
  const max = raw.length <= 6 ? 1 : 2; let best: string | null = null, bd = max + 1, bdf = 0;
  for (const v of rawList) { if (raw.length === 4 && v[0] !== raw[0]) continue; const d = lev(raw, v, max); if (d > max) continue; const f = rawDf.get(v) || 0; if (d < bd || (d === bd && f > bdf)) { bd = d; best = v; bdf = f; } }
  return best ? stem(best) : null;
}

type Group = [string, number][];
/** One group per query word: the word itself (1), a typo fix (0.85) and its synonyms (0.5). */
function expand(q: string): Group[] {
  const groups: Group[] = [];
  for (const rawTok of norm(q).split(' ')) {
    if (!rawTok || STOP.has(rawTok)) continue;
    const fix = correct(rawTok);
    const t = fix ?? stem(rawTok); const g: Group = [[t, fix ? 0.85 : 1]];
    const s = SYN[t] || SYN[rawTok];
    if (s) s.forEach((x) => { const st = stem(x); if (!g.some((y) => y[0] === st)) g.push([st, 0.5]); });
    groups.push(g);
  }
  return groups;
}
const TOPIC_WORDS: [RegExp, Topic][] = [
  [/\b(hack\w*|attack\w*|cyber\w*|secur\w*|spoof\w*|malware|virus|breach\w*)\b/, 'cyber'], [/\b(rocket|launch\w*|liftoff|booster|burst|explod\w*)\b/, 'launch'],
  [/\b(land\w*|touchdown|descent|crash\w*)\b/, 'landing'], [/\b(radiat\w*|dose|flare|cancer|msv|shield\w*)\b/, 'radiation'],
  [/\b(cost|price|expensive|cheap|budget|money|dollar\w*)\b/, 'cost'], [/\b(oxygen|co2|scrubber|breath\w*|air|water|food)\b/, 'lifesupport'],
  [/\b(cold|hot|heat|radiator|thermal|temperature)\b/, 'thermal'], [/\b(solar|battery|nuclear|reactor|fission|power)\b/, 'power'],
  [/\b(bone|muscle|psycholog\w*|isolation|crew health|dizz\w*|nausea)\b/, 'human'],
];

function search(q: string, boostTopic?: Topic): { e: KbEntry; score: number }[] {
  const groups = expand(q); if (!groups.length) return [];
  const mq = norm(q);
  const topics = new Set<Topic>(); TOPIC_WORDS.forEach(([re, t]) => { if (re.test(mq)) topics.add(t); });
  const res = docs.map((d) => {
    let s = 0, hit = 0;
    for (const g of groups) {
      let best = 0;
      for (const [t, wt] of g) { const f = d.tf.get(t) || 0; if (!f) continue; best = Math.max(best, wt * idf(t) * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.len / avgLen))))); }
      if (best > 0) { s += best; hit++; }
    }
    if (!hit) return { e: d.e, score: 0 };
    s *= 0.45 + 0.55 * Math.pow(hit / groups.length, 1.3);
    const orgs = d.e.org.toLowerCase();
    for (const o of ['isro', 'nasa', 'esa', 'jaxa', 'cnsa', 'roscosmos', 'spacex', 'uae', 'gao', 'oig']) if (new RegExp(`\\b${o}\\b`).test(mq) && orgs.includes(o)) s *= 1.6;
    if (topics.has(d.e.topic)) s *= 1.45;
    if (boostTopic && d.e.topic === boostTopic) s *= 1.25;
    return { e: d.e, score: s };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  return res;
}

// ---------- design helpers ----------
const rpmFor = (g: number, r: number) => (60 / (2 * Math.PI)) * Math.sqrt((g * G0) / r);
const radiusFor = (g: number, rpm: number) => (g * G0) / Math.pow((rpm * 2 * Math.PI) / 60, 2);
const gOf = (r: number, rpm: number) => (Math.pow((rpm * 2 * Math.PI) / 60, 2) * r) / G0;
const n1 = (x: number, d = 1) => Number(x.toFixed(d)).toLocaleString();

function designAdvice(c: Ctx): { lines: string[]; ok: boolean } {
  const a = c.analysis, d = c.design; const lines: string[] = [];
  if (!a) return { lines: ['I can\'t see physics results for your design yet. Give it a second after a change, or press Run simulation.'], ok: false };
  const bad = a.checks.filter((k) => k.severity !== 'PASS').sort((x, y) => (x.severity === 'FAIL' ? -1 : 1) - (y.severity === 'FAIL' ? -1 : 1));
  for (const k of bad) {
    const sev = k.severity === 'FAIL' ? 'is failing' : 'is borderline';
    if (k.id === 'rpm') lines.push(`Spin rate ${sev}: ${n1(d.rpm, 2)} RPM is high for comfort. To keep ${n1(a.gravityG, 2)} g at 2 RPM you'd need a radius near ${n1(radiusFor(a.gravityG, 2), 0)} m; at 4 RPM, about ${n1(radiusFor(a.gravityG, 4), 0)} m. Bigger radius is the cleaner fix.`);
    else if (k.id === 'gravity') {
      const tgt = a.gravityG < 0.3 ? 0.38 : 1.0; const need = rpmFor(tgt, d.radiusMeters);
      lines.push(`Gravity ${sev}: ${n1(a.gravityG, 2)} g. For ${tgt} g at ${n1(d.radiusMeters, 0)} m you'd spin at about ${n1(need, 2)} RPM${need > 4 ? ', which is too fast, so grow the radius instead' : ''}.`);
    } else if (k.id === 'gradient') lines.push(`Head-to-foot gradient ${sev} at ${n1(k.value, 1)}%. It shrinks in proportion to radius, so roughly ${n1(d.radiusMeters * (k.value / 10), 0)} m would bring it near 10%.`);
    else if (k.id === 'structure') lines.push(`Structure ${sev}: safety factor ${n1(k.value, 2)}. Stress falls as wall thickness rises, so about ${n1((d.hullThicknessCm * 1.4) / Math.max(k.value, 0.1), 1)} cm of hull would give a 1.4 factor (it adds mass), or lower the spin rate.`);
    else if (k.id === 'power') {
      const perM2 = d.solarPanelAreaSqM > 0 ? a.solarPowerGeneratedKW / d.solarPanelAreaSqM : 0;
      lines.push(`Power ${sev}: balance is ${n1(a.powerBalanceKW, 0)} kW.${perM2 > 0 ? ` At ${n1(perM2 * 1000, 0)} W per m² of array you'd add roughly ${n1(Math.abs(a.powerBalanceKW) * 1.25 / perM2, 0)} m² (with 25% margin).` : ' Add solar area or cut load.'}`);
    } else if (k.id === 'radiation') lines.push(`Shielding ${sev}: ${n1(a.radiationShieldingGcm2, 1)} g/cm² against a 20 g/cm² planning floor. More hull or a water storm shelter is the usual move.`);
    else lines.push(`${k.label} ${sev}: ${k.detail}`);
  }
  return { lines, ok: bad.length === 0 };
}

function hook(topic: Topic, c: Ctx): string | null {
  const a = c.analysis, d = c.design; if (!a) return null;
  switch (topic) {
    case 'gravity': return `For your design: ${n1(d.radiusMeters, 0)} m at ${n1(d.rpm, 2)} RPM gives ${n1(a.gravityG, 2)} g, comfort ${a.comfortScore}/100.`;
    case 'radiation': return `Your hull gives about ${n1(a.radiationShieldingGcm2, 0)} g/cm² of shielding (planning floor 20).`;
    case 'power': return `Your power balance is ${a.powerBalanceKW >= 0 ? '+' : ''}${n1(a.powerBalanceKW, 0)} kW (generation ${n1(a.solarPowerGeneratedKW, 0)} kW).`;
    case 'structure': return `Your structural safety factor is ${n1(a.safetyMarginFactor, 2)}.`;
    case 'human': return `At ${n1(a.gravityG, 2)} g and ${n1(d.rpm, 2)} RPM your head-to-foot gradient is about ${n1(a.gravityGradientRatio * 100, 1)}%.`;
    case 'lifesupport': return `Your crew of ${d.crewCapacity} breathes about ${n1(a.o2ConsumptionKgDay, 0)} kg of oxygen a day.`;
    default: return null;
  }
}

// ---------- conversation state ----------
const OPEN = {
  ack: ['Good question.', 'Sure.', 'Here\'s what I know.', 'Okay, here you go.', 'Right.', 'Happy to dig into that.'],
  more: ['More on that:', 'Another angle:', 'Adding to that:'],
  repeat: ['We covered that a moment ago, so here\'s a different angle.', 'Same topic again, so let me add something new.'],
  unsure: ['I didn\'t quite catch that.', 'Hmm, I\'m not sure I follow.'],
};
const CHIPS: Record<Topic, string[]> = {
  radiation: ['How much radiation on a Mars trip?', 'What about solar flares?', 'Why use water for shielding?'],
  gravity: ['How fast can a habitat spin?', 'What gravity is needed for bones?', 'Gravity at 200 m and 2 rpm'],
  lifesupport: ['What if the CO2 scrubber fails?', 'How does ISS recycle water?', 'Tell me about the Apollo 13 fix'],
  thermal: ['How cold is the lunar night?', 'How big a radiator do I need?', 'Why did Opportunity die?'],
  structure: ['What safety factor is used?', 'How are habitats protected from debris?', 'Tell me about inflatable modules'],
  power: ['Solar or nuclear for the Moon?', 'What if solar power drops?', 'What is KRUSTY?'],
  launch: ['What happened to Challenger?', 'Tell me about ISRO launch failures', 'How do abort systems work?'],
  landing: ['Why do Moon landers fail?', 'What happened to Chandrayaan-2?', 'How did Perseverance land?'],
  cyber: ['What if someone hacks the spin controller?', 'Tell me about the JPL breach', 'How do I authenticate commands?'],
  human: ['How fast do bones weaken?', 'What did Mars-500 teach us?', 'How much room per person?'],
  ops: ['How long is the Mars delay?', 'How do crews manage without ground help?'],
  method: ['What is a pre-mortem?', 'How does Monte Carlo help?', 'What does the ledger do?'],
  habitat: ['Tell me about Tiangong', 'What is India building?', 'What did Mir teach us?'],
  isru: ['Is there water on the Moon?', 'What did MOXIE do?', 'Can we 3D-print habitats?'],
  cost: ['How much does launch cost per kg?', 'Why did SLS cost so much?'],
};
const ls = { seen: new Map<string, number>(), lastEntry: null as KbEntry | null, lastQ: '', lastTopic: null as Topic | null, turn: 0, last: {} as Record<string, number> };
function pick(key: keyof typeof OPEN): string {
  const arr = OPEN[key]; let i = (ls.turn * 7 + (ls.last[key] ?? -1) + 1) % arr.length; if (i === ls.last[key]) i = (i + 1) % arr.length; ls.last[key] = i; return arr[i];
}
/** True when the user is asking for alternatives or an optimised design. */
export const wantsOptions = (q: string) => /(better|alternative|other|best|ideal|optimal|optimi[sz]e|improve|redesign|re-design|upgrade|find).{0,25}(design|option|setup|config|version|layout|solution|fix)|(better|best) (option|way|design)|any (better|other) (option|design|way)|can (it|this|i|we) be (better|improved)|make (it|my design|this) better|(fix|improve|optimi[sz]e) (it|my design|this|everything)/.test(norm(q));
export function resetNova() { ls.seen.clear(); ls.lastEntry = null; ls.lastQ = ''; ls.lastTopic = null; ls.turn = 0; ls.last = {}; }

const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z(])/).map((x) => x.trim()).filter(Boolean);
function bestSentences(e: KbEntry, groups: Group[], n: number, skipFirst = 0): string[] {
  const terms = new Map<string, number>(); groups.forEach((g) => g.forEach(([t, w]) => terms.set(t, Math.max(terms.get(t) || 0, w))));
  const ss = sentences(e.text);
  const scored = ss.map((s, i) => { const tk = new Set(toks(s)); let sc = 0; terms.forEach((w, t) => { if (tk.has(t)) sc += w; }); return { s, i, sc: sc + (i === 0 ? 0.6 : 0) }; });
  const pool = scored.slice(skipFirst);
  return pool.sort((a, b) => b.sc - a.sc).slice(0, n).sort((a, b) => a.i - b.i).map((x) => x.s);
}
const src = (e: KbEntry) => ({ title: e.title, org: e.org, source: e.source, url: e.url });

// ---------- calculators ----------
function calc(m: string): string | null {
  const r = m.match(/(\d+(?:\.\d+)?)\s*(km|kilomet\w*|m\b|met(?:er|re)s?)/); const p = m.match(/(\d+(?:\.\d+)?)\s*(rpm|rotations?|revolutions?)/); const g = m.match(/(\d+(?:\.\d+)?)\s*g\b/);
  const radius = r ? parseFloat(r[1]) * (r[2].startsWith('k') ? 1000 : 1) : null; const rpm = p ? parseFloat(p[1]) : null; const gv = g ? parseFloat(g[1]) : null;
  if (radius && rpm) { const x = gOf(radius, rpm); return `A ${n1(radius, 0)} m radius at ${n1(rpm, 2)} RPM gives ${n1(x, 2)} g (a = ω²r, rim speed ${n1((2 * Math.PI * radius * rpm) / 60, 1)} m/s).${rpm > 4 ? ' That spin rate is above what most people tolerate.' : ''}`; }
  if (radius && gv) { const x = rpmFor(gv, radius); return `To get ${gv} g at ${n1(radius, 0)} m you need about ${n1(x, 2)} RPM.${x > 4 ? ' That is above the ~4 RPM comfort ceiling, so you would want a bigger radius.' : x < 2 ? ' That is comfortably slow.' : ''}`; }
  if (rpm && gv) return `For ${gv} g at ${n1(rpm, 2)} RPM you need a radius of about ${n1(radiusFor(gv, rpm), 0)} m.`;
  return null;
}

// ---------- main ----------
export function novaReply(input: string, c: Ctx): Reply {
  ls.turn++;
  const q = input.trim(); const m = norm(q);
  const done = (text: string, sources: Reply['sources'] = [], chips: string[] = []): Reply => { ls.lastQ = m; return { text, sources, chips: chips.slice(0, 3) }; };

  if (/^(hi|hello|hey|yo|hola|namaste|sup|good (morning|evening|afternoon))\b/.test(m) && m.split(' ').length <= 4)
    return done(`Hi, I'm Nova. I can explain how space agencies handle radiation, gravity, life support, landings and security, and I can look at your current design (${c.analysis ? `${n1(c.design.radiusMeters, 0)} m at ${n1(c.design.rpm, 2)} RPM, ${n1(c.analysis.gravityG, 2)} g` : 'still loading'}). What are you after?`, [], ['What should I do next?', 'Gravity at 200 m and 2 rpm', 'What if the rocket explodes?']);
  if (/^(thanks|thank you|thx|ty|cool|great|nice|awesome|ok(ay)?)\b/.test(m) && m.split(' ').length <= 4)
    return done(['Anytime. Ask me the next thing when you are ready.', 'Glad that helped. What else are you checking?', 'You got it.'][ls.turn % 3], [], ['What should I do next?']);
  if (/(who are you|what are you|your name|what can you do|^help$|how do you work|are you (ai|real|a bot|chatgpt))/.test(m))
    return done('I\'m Nova, GravityOS\'s space assistant. I run entirely in your browser with no API: I search a library of summaries from NASA, ESA, ISRO, JAXA, CNSA, Roscosmos and others, correct typos, work out what you\'re asking, and use your live design numbers. I\'m not a language model, so if I can\'t match your question I\'ll say so.', [], ['What should I do next?', 'What is a pre-mortem?', 'Tell me about Tiangong']);

  // calculator
  if (/(gravity|spin|rpm|radius|g\b|rotation|how (fast|big|large))/.test(m)) { const x = calc(m); if (x) return done(x, [], CHIPS.gravity); }

  const askMore = /^(more|tell me more|go on|continue|elaborate|and|why|how come|really|explain|what else|details?)\??$/.test(m) || /^(tell me more|more details|can you explain|explain that|why is that|what else)/.test(m);
  if (askMore && ls.lastEntry) {
    const e = ls.lastEntry; const rest = sentences(e.text); const times = ls.seen.get(e.id) || 1;
    if (times <= 1 && rest.length > 1 || (times <= 2 && rest.length > 2)) { ls.seen.set(e.id, times + 1); return done(`${pick('more')} ${rest.slice(Math.min(times, rest.length - 1)).join(' ')}`, [src(e)], CHIPS[e.topic]); }
    const rel = search(e.tags, e.topic).filter((x) => x.e.id !== e.id && !ls.seen.has(x.e.id))[0];
    if (rel) { ls.lastEntry = rel.e; ls.seen.set(rel.e.id, 1); return done(`${pick('more')} ${rel.e.title}. ${sentences(rel.e.text).slice(0, 2).join(' ')}`, [src(rel.e)], CHIPS[rel.e.topic]); }
    return done('That is about all I have on it. Try a related question or ask about a different system.', [src(e)], CHIPS[e.topic]);
  }

  const wantsAdvice = /(what (should|do) i do|suggest|recommend|improve|fix|make it better|better design|advice|next step|optimi[sz]e|help me|how (can|do) i (make|improve|fix)|what now|any (tip|idea|issue|problem))/.test(m);
  const wantsStatus = /((my|this|the|current) (design|habitat|station|ring)|is (it|this|mine) (ok|okay|safe|good|fine|valid|viable|passing)|am i (ok|safe|good)|how('| i)?s? (it|my|this) (look|doing|going)|status|summary|check (it|my|this))/.test(m);
  if ((wantsAdvice || wantsStatus) && !/(rocket|launch|nasa|isro|esa|moon|mars|radiation|hack)/.test(m.replace(/my design/, ''))) {
    const a = designAdvice(c); const an = c.analysis;
    if (!an) return done(a.lines[0]);
    const head = a.ok
      ? `Your design passes every check I run: ${n1(c.design.radiusMeters, 0)} m at ${n1(c.design.rpm, 2)} RPM gives ${n1(an.gravityG, 2)} g with comfort ${an.comfortScore}/100, structural factor ${n1(an.safetyMarginFactor, 2)}, power ${an.powerBalanceKW >= 0 ? '+' : ''}${n1(an.powerBalanceKW, 0)} kW.`
      : `I see ${a.lines.length} thing${a.lines.length > 1 ? 's' : ''} to look at in your design (${n1(an.gravityG, 2)} g at ${n1(c.design.rpm, 2)} RPM).`;
    const tail = a.ok ? 'I can also search for better options than yours: just say "find better options". Passing on paper is not the same as robust, so the next useful step is the Risk tab in Mission Designer: it varies your assumptions 2,000 ways and shows how often the design still fails.' : 'Change one thing at a time and watch the live telemetry panel; the checks re-run on every edit.';
    return done([head, ...a.lines.map((l, i) => (a.lines.length > 1 ? `${i + 1}. ${l}` : l)), tail].join('\n\n'), [], ['Why does spin rate matter?', 'What safety factor is used?', 'How does Monte Carlo help?']);
  }

  // retrieval
  const terms = expand(q);
  let hits = search(q);
  const repeated = ls.lastQ === m;
  hits = hits.map((h) => ({ e: h.e, score: h.score * (ls.seen.has(h.e.id) ? (repeated ? 0.35 : 0.7) : 1) })).sort((a, b) => b.score - a.score);
  const top = hits[0];
  const strong = top && top.score > 1.5 && terms.length >= 1;
  if (!strong) {
    const near = hits.slice(0, 3).map((h) => h.e);
    const topics = [...new Set(near.map((e) => e.topic))];
    const guess = near.length ? ` Did you mean ${near.slice(0, 2).map((e) => `"${e.title}"`).join(' or ')}?` : '';
    return done(`${pick('unsure')}${guess} I know about radiation, artificial gravity, life support, thermal, structures, power, launches, landings, cybersecurity, crew health and agency programmes. Try asking in a few words, like "what if the CO2 scrubber fails" or "ISRO landing failures".`, near.slice(0, 2).map(src), topics.length ? CHIPS[topics[0]] : ['What should I do next?', 'Why do Moon landers fail?', 'How much radiation on Mars?']);
  }

  const e = top.e; const second = hits.find((h) => h.e.id !== e.id && h.score > top.score * 0.75 && h.e.topic !== e.topic) ?? hits.find((h) => h.e.id !== e.id && h.score > top.score * 0.8);
  const scenario = /(what if|what happens|what would happen|in case|suppose|if (the|my|a|an|it|someone)|incase)/.test(m);
  const first = ls.seen.has(e.id) ? pick('repeat') : scenario ? 'Here is how that plays out.' : pick('ack');
  const body = bestSentences(e, terms, scenario ? 3 : 2, ls.seen.has(e.id) ? 1 : 0).join(' ');
  const parts = [`${first} ${body}`];
  if (second && !ls.seen.has(second.e.id)) parts.push(`Related, from ${second.e.org}: ${bestSentences(second.e, terms, 1).join(' ')}`);
  const h = hook(e.topic, c); if (h) parts.push(h);
  if (scenario) {
    const tail: Partial<Record<Topic, string>> = {
      launch: 'In GravityOS terms: a launch loss is lost mass and schedule, so a lighter design is also a cheaper one to lose. The delivered-cost tile shows what each kilogram costs.',
      landing: 'In GravityOS terms: the Failure modes tab shows what a first-pass surface design would have hit, and Precedents lists the landing losses behind the safeguards.',
      cyber: 'In GravityOS terms: the Security tab turns this kind of attack into a physical effect with a time to critical, and the sensor-replay simulation shows the detector catching a spoofed RPM feed.',
      lifesupport: 'In GravityOS terms: the Security tab\'s scrubber scenario computes how many hours until cabin CO2 reaches 1% for your crew and volume.',
      power: 'In GravityOS terms: the Risk tab samples load growth and solar degradation, so you can see how often a power shortfall happens at your margin.',
    };
    if (tail[e.topic]) parts.push(tail[e.topic]!);
  }

  ls.seen.set(e.id, (ls.seen.get(e.id) || 0) + 1); if (second) ls.seen.set(second.e.id, ls.seen.get(second.e.id) || 1);
  ls.lastEntry = e; ls.lastTopic = e.topic;
  return done(parts.join('\n\n'), [e, ...(second ? [second.e] : [])].map(src), CHIPS[e.topic]);
}

export const kbStats = () => ({ entries: ALL.length, orgs: new Set(ALL.map((e) => e.org.split('/')[0])).size });
