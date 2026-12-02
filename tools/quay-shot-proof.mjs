// The visibility proof of the opening's quay shot IN MOTION (journal Passe OV4; the shot is src/ui/quayShot.ts, its plan src/ui/opening.ts): the same walk of the point the camera
// follows (`App.tour`) on two pages of a version 2 game's first morning, the culled default and `vis=0` (every part kept), stepped in lockstep at 1/60 s with a frozen clock
// (App.start a no-op from the first script), both rendered and shot every N steps and compared pixel for pixel. The district's visibility bake was made for the player's walk; the
// shot only moves a point on that walk, and this proves it: no part the camera shows is missing.
//   node tools/quay-shot-proof.mjs [--every=6] [--thr=24] [--size=1280x720] [--lang=en] [--calm] [--keep=<dir>] [--control]
// --calm: the still views of the game's reduced motion; --control: the negative control, the culled page drawing framing A's parts only (it must differ).
// DEV server (the shot's modules are imported in the page): BASE_URL (default http://127.0.0.1:5173/), CHROME_PATH, CHROME_ARGS, READY_MS. Exit 1 when a page errors or a shot
// differs (the control: when none does).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { decodePng, encodePng } from './art-lab/png.mjs';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const SEED = `(() => { let s = 1842; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;
const HOLD = `Object.defineProperty(window, '__app', { configurable: true, get() { return undefined; }, set(v) { v.start = () => {}; Object.defineProperty(window, '__app', { value: v, writable: true, configurable: true }); } });`;
const args = process.argv.slice(2), opt = (n, d) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const every = +opt('every', 6), thr = +opt('thr', 24), keep = opt('keep', null), lang = opt('lang', 'en'), control = args.includes('--control'), calm = args.includes('--calm');
const [W, H] = opt('size', '1280x720').split('x').map(Number);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', READY = +(process.env.READY_MS || 240000);
// static=1: no characters or particles (the decor alone), occ=0: the reveal out of the comparison; the first morning of a new game, as the shot is filmed
const Q = `play=1&new=1&name=Ren&seed=1842&noreload=1&opening=0&tutorial=0&cutscene=0&static=1&occ=0&lang=${lang}`;
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
if (keep) fs.mkdirSync(keep, { recursive: true });

// the page side: the camera set on the shot's first view, then stepped along it
async function setup(calmView) {
  const OP = await import('/src/ui/opening.ts'), SL = await import('/src/ui/storyLine.ts');
  const a = window.__app, ren = a.actors.player.pos, home = [ren.x, ren.z];
  const plan = OP.quayPlan(SL.storySecs('Ren'));
  let clock = 0; const frozen = (fn) => { const n = performance.now; performance.now = () => clock; try { return fn(); } finally { performance.now = n; } };
  const step = () => { clock += 1000 / 60; frozen(() => a.update(1 / 60)); };
  const at = (t) => OP.quayFocus(t, plan, home, calmView);
  const first = at(0), focus = ren.clone().set(first[0], 0, first[1]);
  a.graph.arrival = false; a.tour = focus; a.graph.snap(focus, a.rig);
  for (let i = 0; i < 30; i++) step();
  // the interface out of the picture: the district's own canvas alone (the minimap is a canvas too, drawn when its own timer says)
  a.renderer.domElement.setAttribute('data-qp', '');
  document.head.insertAdjacentHTML('beforeend', '<style>body *{visibility:hidden!important}canvas[data-qp]{visibility:visible!important}</style>');
  let t = 0, view = 0;
  window.__qp = {
    total: plan.total,
    step() {
      t = Math.min(plan.total, t + 1 / 60);
      const p = at(t);
      focus.set(p[0], 0, p[1]);
      if (calmView) { const v = OP.quayView(t, plan); if (v !== view) { view = v; a.graph.snap(focus, a.rig); } }
      step();
      return t >= plan.total;
    },
    render() { frozen(() => a.render()); return { t: +t.toFixed(2), x: +focus.x.toFixed(2), act: a.graph.activeIds().join('+'), blending: a.graph.blending, cam: a.rig.camera.position.toArray().map((v) => v.toFixed(3)).join() }; },
  };
  return plan.total;
}

const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio', `--window-size=${W},${H}`, '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 }, protocolTimeout: READY });
let failed = false;
try {
  const open = async (q) => {
    const page = await b.newPage(); page.on('pageerror', (e) => { failed = true; console.log('[pageerror]', e.message); });
    await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
    await page.evaluateOnNewDocument(SEED); await page.evaluateOnNewDocument(HOLD);
    await page.goto(`${BASE}?${q}`, { waitUntil: 'load', timeout: READY }); await page.waitForFunction('window.__ready === true && window.__app', { timeout: READY });
    await new Promise((r) => setTimeout(r, 1500));
    return page;
  };
  const pages = [await open(Q), await open(`${Q}&vis=0`)];
  const totals = [];
  for (const p of pages) totals.push(await p.evaluate(setup, calm));
  if (control) await pages[0].evaluate(() => { window.__app.debugActive = ['A']; });
  let step = 0, shots = 0, differ = 0, worst = { px: 0 };
  const sets = new Set();
  for (;;) {
    const done = await Promise.all(pages.map((p) => p.evaluate(() => window.__qp.step())));
    step++;
    if (step % every === 0 || done[0]) {
      const st = await Promise.all(pages.map((p) => p.evaluate(() => window.__qp.render())));
      if (st[0].cam !== st[1].cam) throw new Error(`step ${step}: the two pages' cameras diverged ${JSON.stringify(st)}`);
      const imgs = [];
      for (const p of pages) { await p.bringToFront(); imgs.push(await p.screenshot({ type: 'png' })); }
      const A = decodePng(Buffer.from(imgs[0])), B = decodePng(Buffer.from(imgs[1])); let px = 0;
      const d = keep ? new Uint8Array(A.rgba.length) : null;
      for (let i = 0; i < A.rgba.length; i += 4) {
        const m = Math.max(Math.abs(A.rgba[i] - B.rgba[i]), Math.abs(A.rgba[i + 1] - B.rgba[i + 1]), Math.abs(A.rgba[i + 2] - B.rgba[i + 2]));
        if (m > thr) { px++; if (d) { d[i] = 255; d[i + 3] = 255; } } else if (d) { d[i] = d[i + 1] = d[i + 2] = A.rgba[i] >> 2; d[i + 3] = 255; }
      }
      shots++; sets.add(st[0].act);
      if (px) {
        differ++;
        if (keep) { const base = path.join(keep, `q-${String(step).padStart(4, '0')}`); fs.writeFileSync(`${base}-culled.png`, imgs[0]); fs.writeFileSync(`${base}-vis0.png`, imgs[1]); fs.writeFileSync(`${base}-diff.png`, encodePng(A.W, A.H, Buffer.from(d))); }
      }
      if (px > worst.px) worst = { px, step, ...st[0] };
      if (keep && (shots % 20 === 1)) fs.writeFileSync(path.join(keep, `view-${String(step).padStart(4, '0')}.png`), imgs[0]);
    }
    if (done[0]) break;
  }
  console.log(`quay shot ${W}x${H}${calm ? ' calm' : ''}${control ? ' CONTROL' : ''}: ${totals[0].toFixed(1)} s, ${step} steps, ${shots} shots over ${[...sets].join(' ')}, ${differ} differ; worst ${worst.px} px${worst.px ? ` at step ${worst.step} (t ${worst.t} s, x ${worst.x}, ${worst.act}${worst.blending ? ', blending' : ''})` : ''}`);
  if (control ? differ === 0 : differ > 0) failed = true;
} finally { await b.close(); }
process.exit(failed ? 1 : 0);
