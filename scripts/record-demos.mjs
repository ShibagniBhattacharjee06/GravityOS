import { chromium } from 'playwright';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
// Usage (app + services running, ffmpeg and playwright installed): node scripts/record-demos.mjs <work-dir> <path-to-apps/web/public/demos>
const OUT = path.resolve(process.argv[2]), DEST = path.resolve(process.argv[3]); fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
const W = 1280, H = 720;
const browser = await chromium.launch();
const INIT = () => {
  const mk = () => {
    if (document.getElementById('__cap')) return;
    const c = document.createElement('div'); c.id = '__cap';
    c.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;max-width:80%;padding:10px 18px;border-radius:12px;background:rgba(5,10,25,.88);border:1px solid rgba(103,232,249,.5);color:#e6f7ff;font:600 17px system-ui;text-align:center;opacity:0;transition:opacity .3s;pointer-events:none';
    const d = document.createElement('div'); d.id = '__dot';
    d.style.cssText = 'position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(103,232,249,.35);border:2px solid #67e8f9;z-index:99999;pointer-events:none;left:-50px;top:-50px;transition:transform .1s';
    document.body.append(c, d);
    addEventListener('mousemove', (e) => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; });
    addEventListener('mousedown', () => d.style.transform = 'scale(.6)'); addEventListener('mouseup', () => d.style.transform = '');
  };
  new MutationObserver(mk).observe(document, { childList: true, subtree: true }); addEventListener('DOMContentLoaded', mk);
};
const clips = {
  'overview': async (p, t) => {
    await t.cap('GravityOS: find how a space habitat fails before anyone builds it.'); await p.waitForTimeout(2500);
    await t.cap('These numbers are not typed in. The landing page asks the engine for them.');
    await p.locator('#live').evaluate((e) => e.scrollIntoView({ behavior: 'smooth' })); await p.waitForTimeout(5000);
    await t.cap('Five instruments: design, risk, security, ledger and precedents.');
    await p.locator('#features').evaluate((e) => e.scrollIntoView({ behavior: 'smooth' })); await p.waitForTimeout(4500);
    await t.cap('From destination to a design you can defend.');
    await p.locator('#how').evaluate((e) => e.scrollIntoView({ behavior: 'smooth' })); await p.waitForTimeout(3500);
  },
  'mission-designer': async (p, t) => {
    await t.cap('1 · Pick where the habitat is going. Each place has different physics.');
    await t.click(p.getByRole('button', { name: /Low Earth Orbit/ })); await p.waitForTimeout(2500);
    await t.click(p.getByRole('button', { name: /Moon surface/ })); await p.waitForTimeout(2500);
    await t.cap('2 · Set crew and duration. The engine re-sizes every candidate as you type.');
    const nums = p.locator('input[type=number]');
    await t.fill(nums.nth(0), '12'); await t.fill(nums.nth(1), '900'); await p.waitForTimeout(3000);
    await t.cap('3 · Ranked candidates, mass, delivered cost, dose and power: all computed live.');
    await t.click(p.getByRole('button', { name: /Mars surface/ })); await p.waitForTimeout(3500);
    await t.cap('Open the Failure modes tab: what a first-pass design would have hit.');
    await t.click(p.getByRole('tab', { name: 'Failure modes', exact: true })); await p.waitForTimeout(4500);
  },
  'risk': async (p, t) => {
    await t.cap('Monte Carlo: 2,000 seeded runs with the assumptions varied. Same seed, same answer.');
    await t.click(p.getByRole('tab', { name: 'Risk', exact: true })); await p.waitForTimeout(4000);
    await t.cap('Less design margin means more sampled futures fail. Drag the slider.');
    const r = p.locator('input[type=range]').first(); const b = await r.boundingBox();
    await t.mouse(b.x + b.width * 0.5, b.y + b.height / 2); await p.mouse.down(); await t.mouse(b.x + 2, b.y + b.height / 2); await p.mouse.up(); await p.waitForTimeout(3500);
    await t.cap('Margin back up: robustness recovers, at the price of mass.');
    await t.mouse(b.x + 2, b.y + b.height / 2); await p.mouse.down(); await t.mouse(b.x + b.width * 0.95, b.y + b.height / 2); await p.mouse.up(); await p.waitForTimeout(4000);
    const rp = p.getByRole('button', { name: /Replay/ }); if (await rp.count()) { await t.click(rp.first()); await p.waitForTimeout(2500); }
  },
  'security': async (p, t) => {
    await t.cap('Deep-space transit uses spin gravity, so spin control is an attack surface.');
    await t.click(p.getByRole('button', { name: /Deep-space transit/ })); await p.waitForTimeout(2500);
    await t.click(p.getByRole('tab', { name: 'Security', exact: true })); await p.waitForTimeout(3500);
    await t.cap('Each attack becomes a physical consequence with a time to critical.');
    const items = p.locator('main li, main article').filter({ hasText: 'Mitigate' }); const n = await items.count();
    for (let i = 0; i < Math.min(n, 3); i++) { await t.move(items.nth(i)); await p.waitForTimeout(1200); }
    await t.cap('Simulate a sensor replay: the physics check (a = ω²r) catches the spoof.');
    const s = p.getByRole('button', { name: /Simulate a sensor replay/ }); await s.scrollIntoViewIfNeeded(); await t.click(s); await p.waitForTimeout(5000);
  },
  'ledger': async (p, t) => {
    await t.cap('Seal this design: inputs and result are hashed with SHA-256 and chained.');
    await t.click(p.getByRole('tab', { name: 'Ledger', exact: true })); await p.waitForTimeout(2000);
    await t.click(p.getByRole('button', { name: 'Seal this design' })); await p.waitForTimeout(2500);
    await t.cap('Verify re-runs the engine and checks it reproduces the sealed result.');
    await t.click(p.getByRole('button', { name: 'Verify' }).first()); await p.waitForTimeout(3500);
    await t.cap('Change an input, seal again: a second block links to the first.');
    await t.click(p.getByRole('button', { name: /Moon surface/ })); await p.waitForTimeout(2500);
    await t.click(p.getByRole('button', { name: 'Seal this design' })); await p.waitForTimeout(3500);
  },
  'precedents': async (p, t) => {
    await t.cap('Real NASA, ISRO and GAO findings, each tied to a safeguard GravityOS applies.');
    await t.click(p.getByRole('tab', { name: 'Precedents', exact: true })); await p.waitForTimeout(2500);
    await t.click(p.getByRole('tab', { name: 'ISRO', exact: true })); await p.waitForTimeout(2000);
    await t.click(p.getByRole('button', { expanded: false }).first()); await p.waitForTimeout(3500);
    await t.cap('Every card links to its public source. Check it before quoting it.');
    await t.click(p.getByRole('tab', { name: 'All', exact: true })); await p.waitForTimeout(3000);
  },
  'habitat-designer': async (p, t) => {
    await t.cap('Send the winning spin design into the 3D habitat designer.');
    await t.click(p.getByRole('button', { name: /Deep-space transit/ })); await p.waitForTimeout(2500);
    await t.click(p.getByRole('button', { name: /Open in Habitat Designer/ })); await p.waitForTimeout(4000);
    await t.cap('A 3D model built from radius and spin, with telemetry from the physics engine.'); await p.waitForTimeout(2500);
    await t.click(p.getByRole('button', { name: /Stanford Torus/ })); await t.cap('Presets reload the whole design. Everything is recalculated.'); await p.waitForTimeout(2500);
    await t.click(p.getByRole('tab', { name: 'Bio-Health' })); await t.cap('Bio-Health: what this spin does to the crew.'); await p.waitForTimeout(3000);
    await t.click(p.getByRole('tab', { name: 'Energy & Shielding' })); await t.cap('Energy and shielding: power balance, crew weight, shield thickness.'); await p.waitForTimeout(3000);
    await t.click(p.getByRole('tab', { name: 'Design Review' })); await t.cap('Design Review: each check with its value, its limit and a reason.'); await p.waitForTimeout(4000);
  },
  'nova': async (p, t) => {
    await t.click(p.getByRole('button', { name: 'Habitat Designer' }).first()); await p.waitForTimeout(1500);
    await t.cap('Make the design bad on purpose: spin it at 5.5 RPM.');
    await t.fill(p.getByLabel('Rotation speed').first(), '5.5'); await p.waitForTimeout(2500);
    await t.cap('Meet Nova, the space assistant. It works from a built-in library.');
    await p.getByRole('button', { name: /Open Nova/ }).click({ force: true }); await p.waitForTimeout(2000);
    const ask = async (q, wait) => { const box = p.getByLabel('Message Nova'); await box.click(); await box.pressSequentially(q, { delay: 55 }); await p.keyboard.press('Enter'); await p.waitForTimeout(wait); };
    await t.cap('Typos are fine. Ask the way you would ask a colleague.'); await ask('what if iyt rocket burst', 6000);
    await t.cap('It reads your live design and says what to fix, with numbers.'); await ask('what should i do', 6000);
    await t.cap('Ask for better options: it re-runs the physics engine on variations.'); await ask('find better options for my design', 8000);
    await t.cap('One tap applies an option to the design.'); await p.getByRole('button', { name: /^Apply:/ }).first().click(); await p.waitForTimeout(3500);
    await ask('is it safe now', 5000);
  },
};
for (const [name, fn] of Object.entries(clips)) { 
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: `${OUT}/raw-${name}`, size: { width: W, height: H } } });
  const p = await ctx.newPage(); await p.addInitScript(INIT);
  const t0 = Date.now();
  const t = {
    cap: async (s) => { await p.evaluate((s) => { const c = document.getElementById('__cap'); if (c) { c.textContent = s; c.style.opacity = 1; } }, s); await p.waitForTimeout(1800); },
    move: async (l) => { const b = await l.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + 20, { steps: 25 }); },
    mouse: async (x, y) => p.mouse.move(x, y, { steps: 25 }),
    click: async (l) => { await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 25 }); await p.waitForTimeout(250); await l.click();
      await l.evaluate((el) => { if (el.getAttribute('role') === 'tab' && /^(Overview|Failure modes|Risk|Security|Ledger|Precedents)$/.test(el.textContent.trim())) setTimeout(() => el.closest('[role=tablist]').scrollIntoView({ behavior: 'smooth', block: 'start' }), 900); }, null, { timeout: 1500 }).catch(() => {}); },
    fill: async (l, v) => { await t.click(l); await l.fill(''); await l.pressSequentially(v, { delay: 140 }); },
  };
  await p.goto('http://localhost:3010', { waitUntil: 'domcontentloaded' });
  await p.getByRole('button', { name: /Launch Mission Designer/ }).first().waitFor({ timeout: 30000 });
  await p.waitForTimeout(5200);
  if (name !== 'overview') {
  await p.getByRole('button', { name: /Launch Mission Designer/ }).first().click();
  await p.getByRole('tab', { name: 'Failure modes' }).waitFor({ timeout: 30000 });
  }
  if (!['mission-designer', 'overview', 'nova'].includes(name)) await p.getByRole('button', { name: /Mars surface/ }).click();
  await p.waitForTimeout(2500);
  const start = (Date.now() - t0) / 1000;
  try { await fn(p, t); } catch (e) { failed++; console.log('FAIL', name, e.message.split('\n')[0]); }
  await ctx.close();
  const f = fs.readdirSync(`${OUT}/raw-${name}`)[0];
  fs.writeFileSync(`${OUT}/${name}.start`, String(start));
  fs.renameSync(`${OUT}/raw-${name}/${f}`, `${OUT}/${name}.webm`);
  console.log('done', name, start.toFixed(1));
}
await browser.close();
// ---------- encode: trim the loading time, then add a soft synthesized pad (no third-party music) ----------
if (failed) throw new Error(`${failed} clip(s) failed: demos not replaced`);
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const chords = [[130.81, 164.81, 196, 246.94], [110, 130.81, 164.81, 196], [87.31, 110, 130.81, 164.81], [98, 123.47, 146.83, 220]];
const expr = chords.map((c, i) => `between(mod(t,32),${i * 8},${i * 8 + 8})*(${c.map((f) => `sin(2*PI*${f}*t)+0.25*sin(2*PI*${f * 2.003}*t)`).join('+')})`).join('+');
const music = `${OUT}/pad.wav`;
ff(['-f', 'lavfi', '-i', `aevalsrc='0.05*(${expr})*pow(abs(sin(PI*t/8)),0.6)':s=44100:d=32`, '-af', 'lowpass=f=900,aecho=0.8:0.6:240|420:0.35|0.25', music]);
const names = Object.keys(clips);
for (const n of names) ff(['-ss', fs.readFileSync(`${OUT}/${n}.start`, 'utf8'), '-i', `${OUT}/${n}.webm`, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'slow', `${OUT}/${n}.silent.mp4`]);
fs.writeFileSync(`${OUT}/list.txt`, names.map((n) => `file '${n}.silent.mp4'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', `${OUT}/list.txt`, '-c', 'copy', `${OUT}/full-demo.silent.mp4`]);
fs.rmSync(DEST, { recursive: true, force: true }); fs.mkdirSync(DEST, { recursive: true });
for (const n of [...names, 'full-demo']) {
  const video = `${OUT}/${n}.silent.mp4`;
  const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString());
  ff(['-i', video, '-stream_loop', '-1', '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `afade=t=in:d=2,afade=t=out:st=${d - 2.5}:d=2.5`, '-c:a', 'aac', '-b:a', '96k', '-t', String(d), '-movflags', '+faststart', `${DEST}/${n}.mp4`]);
  ff(['-ss', String(n === 'full-demo' ? 3 : Math.min(10, d / 2)), '-i', `${DEST}/${n}.mp4`, '-frames:v', '1', `${DEST}/${n}.jpg`]);
  console.log('encoded', n, d.toFixed(1) + 's');
}

