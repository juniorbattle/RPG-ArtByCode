// The title screen's proof (journal Passes L4 / UM3; plan § 7, PD): the bare address in a browser that does not announce automation shows the title
// screen at once, the town coming up behind it (« New game », « Explore the district », and « Continue » only with a save); « Explore the district » then gives exactly the town
// at midday (the operator's decision L7-6a, journal Passe D9) in the version 2's look (VD-3, journal Passe VD2): the same deterministic capture as a frozen
// main's ?time=midday&herolook=1&heraldry=tournament&skyline=arena (BASE_QUERY, its default; BASE_QUERY=time=midday the look of before, BASE_QUERY= main's
// bare address, the night: the negative controls), at threshold 0. The harness of
// tools/detshots.mjs (seeded Math.random, the loop held, N fixed steps, one render).
// Its DEV panel starts closed and H opens it (the operator's decision P1, « Fermé par défaut, H l'ouvre », journal Passe UI2): the base page
// gets BASE_KEYS before its capture (default 'h': the base's panel closed by H, the view Explore opens; BASE_KEYS= : the panel open, the
// negative control); Explore is captured again after H (-h.png, against the base without keys), and the branch's own address (BASE_QUERY,
// no title screen) keeps its panel open (branch-*.png, against the base without keys). Every page's panel state is checked. Explore and the town behind the
// title show no « … » bubble (the operator's MK-1, journal Passe MK3): Explore is compared with the base captured with its bubbles taken away (-quiet.png), and
// with the base as it is (the bubble's difference, which must show); the branch's own address keeps its bubbles (against the base as it is).
//   node tools/title-proof.mjs <outDir> <base server url> <branch server url> [steps=120]   (W / H, BASE_QUERY, BASE_KEYS, CHROME_PATH /
//   CHROME_ARGS / READY_MS)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir, BASE, BRANCH, stepsS = '120'] = process.argv.slice(2);
if (!outDir || !BASE || !BRANCH) throw new Error('usage: node tools/title-proof.mjs <outDir> <base url> <branch url> [steps]');
const BASE_QUERY = process.env.BASE_QUERY ?? 'time=midday&herolook=1&heraldry=tournament&skyline=arena', BASE_KEYS = process.env.BASE_KEYS ?? 'h';
const W = +(process.env.W || 1280), H = +(process.env.H || 720), READY = +(process.env.READY_MS || 600000);
const SEED = `(() => { let s = 1842; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;
const HOLD = `Object.defineProperty(window, '__app', { configurable: true, get() { return undefined; }, set(v) { v.start = () => {}; Object.defineProperty(window, '__app', { value: v, writable: true, configurable: true }); } });`;
/** a browser a person drives: the page must not see automation */
const HUMAN = `Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });`;
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) failed++; };

/** the DEV panel (#adp) */
const panel = (page) => page.evaluate(() => { const p = document.getElementById('adp'); return p ? (p.style.display === 'none' ? 'closed' : 'open') : 'none'; });
/** the scene alone: the HUD changed by design (UM-R5, journal Passe UM6), the district must not */
const canvasOnly = (page) => page.addStyleTag({ content: 'body>*:not(#view){visibility:hidden!important}' });

async function capture(url, file, viaTitle, save, keys = '', quiet = false) {
  const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', `--window-size=${W},${H}`, '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 }, protocolTimeout: READY });
  try {
    const page = await b.newPage();
    page.on('pageerror', (e) => { failed++; console.log('[pageerror]', e.message); });
    await page.evaluateOnNewDocument(SEED); await page.evaluateOnNewDocument(HOLD);
    if (viaTitle) await page.evaluateOnNewDocument(HUMAN);
    if (save) {
      // a save in this origin's storage, then the bare address again: « Continue » must show
      await page.goto(`${url}?play=1&noreload=1&new=1&name=Aster&vis=0&opening=0`, { waitUntil: 'load' });
      await page.waitForFunction('window.__ready === true || window.__error', { timeout: READY });
    }
    await page.goto(url, { waitUntil: 'load' });
    if (viaTitle) {
      await page.waitForSelector('#title-screen .pm-btn', { timeout: 60000 });
      const ids = await page.evaluate(() => [...document.querySelectorAll('#title-screen .pm-btn')].map((x) => x.dataset.id));
      check(JSON.stringify(ids) === JSON.stringify(save ? ['continue', 'new', 'explore', 'settings'] : ['new', 'explore', 'settings']), `the title screen's buttons ${save ? 'with' : 'without'} a save: ${ids.join(', ')}`);
      // the title first, the town coming up behind it (the operator's decision UM2-4, journal Passe UM3)
      check(await page.evaluate(() => window.__ready === undefined), 'the title shows before the town is ready');
      await page.waitForFunction('window.__ready === true || window.__error', { timeout: READY });
      await page.waitForSelector('#title-screen.live', { timeout: 20000 });
      check(await page.evaluate(() => !document.getElementById('adp')), 'no DEV panel behind the title screen');
      await new Promise((r) => setTimeout(r, 1100));
      await page.screenshot({ path: file.replace(/\.png$/, '-title.png') });
      if (save) return;
      await page.click('#title-screen .pm-btn[data-id="explore"]');
    }
    await page.waitForFunction('window.__ready === true', { timeout: READY });
    await new Promise((r) => setTimeout(r, 1200));
    await page.evaluate((steps, quiet) => {
      const a = window.__app, u = a.update.bind(a), r = a.render.bind(a);
      let clock = 0; const frozen = (fn) => { const n = performance.now; performance.now = () => clock; try { return fn(); } finally { performance.now = n; } };
      for (let i = 0; i < steps; i++) { clock += 1000 / 60; frozen(() => u(1 / 60)); }
      if (quiet) for (const x of a.actors.actors) x.bubble = null;
      frozen(() => { a.sprites.update(a.actors.actors, a.lights, a.rig.camera, a.moonDir, a.actors.interactTarget, a.actors.player); r(); });
    }, +stepsS, quiet);
    for (const k of keys) await page.keyboard.press(k);
    const want = viaTitle || keys.length % 2 ? 'closed' : 'open';
    check(await panel(page) === want, `${path.basename(file)}: the DEV panel ${await panel(page)} (want ${want})`);
    await canvasOnly(page);
    await page.screenshot({ path: file });
    if (viaTitle) {
      await page.keyboard.press('h');
      check(await panel(page) === 'open', `H opens Explore's DEV panel: ${await panel(page)}`);
      await page.screenshot({ path: file.replace(/.png$/, '-h.png') });
      await page.keyboard.press('h');
      check(await panel(page) === 'closed', `H closes it again: ${await panel(page)}`);
    }
  } finally { await b.close(); }
}

const tag = BASE_QUERY ? `${BASE_QUERY.replace(/[^a-z0-9]+/gi, '-')}` : 'bare', at = (u) => (BASE_QUERY ? `${u}${u.includes('?') ? '&' : '?'}${BASE_QUERY}` : u);
const base = path.join(outDir, `main-${tag}.png`), baseKeys = path.join(outDir, `main-${tag}-${BASE_KEYS}.png`), branch = path.join(outDir, 'bare-title-explore.png');
const direct = path.join(outDir, `branch-${tag}.png`);
const quiet = (f) => f.replace(/.png$/, '-quiet.png');
await Promise.all([capture(at(BASE), base, false, false), capture(BRANCH, branch, true, false)]);
await Promise.all([BASE_KEYS ? capture(at(BASE), baseKeys, false, false, BASE_KEYS) : null, capture(at(BRANCH), direct, false, false)]);
await Promise.all([capture(at(BASE), quiet(base), false, false, '', true), BASE_KEYS ? capture(at(BASE), quiet(baseKeys), false, false, BASE_KEYS, true) : null]);
await capture(BRANCH, path.join(outDir, 'bare-with-save.png'), true, true);
const rel = (f) => path.basename(f);
console.log(failed ? `${failed} check(s) failed` : `title checks passed; compare with tools/diff.mjs at threshold 0: ${rel(branch)} / ${rel(quiet(BASE_KEYS ? baseKeys : base))} (the view Explore opens, without bubbles${BASE_KEYS ? '' : ': the negative control, must differ'}), ${rel(branch)} / ${rel(BASE_KEYS ? baseKeys : base)} (the bubbles taken away: must differ), ${rel(branch).replace('.png', '-h.png')} / ${rel(quiet(base))} (H opens the same panel), ${rel(direct)} / ${rel(base)} (another address keeps its panel)`);
process.exit(failed ? 1 : 0);
