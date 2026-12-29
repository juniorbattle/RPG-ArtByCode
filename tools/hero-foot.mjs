// The hero's planted foot on screen, step by step and frame pair by frame pair (journal Passe PR15). tools/hero-slip.mjs looks for a foot on the row of the ground alone: it was written
// for a run whose every frame stands on it, and finds nothing in one whose foot lands farther or nearer than the body, or that leaves the ground. Here the page is stepped by hand
// (1/60 s, the loop never started, no rendering); at each change of the hero's walk frame, the runs of texels of the figure's lowest four rows are his feet, each placed on screen by its own
// column and row; the foot nearest to one of the previous frame's (within 1.5 x the hero's own advance on screen) is the same foot. Its move on screen against his advance: 0 = it stays
// where it stood, 1 = it rides along with the body.
//   node tools/hero-foot.mjs [--secs=3] [--sheet=<frames.json>] "label|<state>|x,z|pad x,pad y[,run]" ...
// --sheet: another sheet's 60 frames (base64 RGBA by `walk-<facing>-<i>`), written over his in the test browser's memory after a first pass on his own: both are printed.
// --texels: beside each figure, the foot's move and his advance in texels of the sheet, across then up.
// BASE_URL (a DEV server: named states), CHROME_PATH.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p)), BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/';
const args = process.argv.slice(2), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, secs = +opt('secs', 3), sheet = opt('sheet') ? JSON.parse(fs.readFileSync(opt('sheet'), 'utf8')) : null;
const HOLD = `Object.defineProperty(navigator, 'getGamepads', { value: () => [null, null, null, null] }); Object.defineProperty(window, '__plaza', { configurable: true, get() { return undefined; }, set(v) { v.start = () => {}; Object.defineProperty(window, '__plaza', { value: v, writable: true, configurable: true }); } });`;
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'], defaultViewport: { width: 1280, height: 720 } });
const walk = (secs, X, Z, x, y, run) => {
  const o = window.__plaza, P = o.player, at = o.atlas, W = at.bakedWidth, data = at.bakedRgba, V = o.camera.position.clone(), rec = {}; let prev = null;
  const feet = (fr, flip) => { const [x0, y0, w, h] = fr.cell, on = (c, r) => data[((y0 + h - 1 - r) * W + x0 + c) * 4 + 3] > 127; let low = h - 1; const top = 0; while (low > top) { let any = false; for (let c = 0; c < w; c++) if (on(c, low)) { any = true; break; } if (any) break; low--; }
    const out = []; let s = -1; for (let c = 0; c <= w; c++) { let t = false; if (c < w) for (let r = low - 3; r <= low; r++) if (on(c, r)) { t = true; break; } if (t && s < 0) s = c; if (!t && s >= 0) { let l = low - 3; for (let r = low - 3; r <= low; r++) for (let q = s; q < c; q++) if (on(q, r)) l = r; out.push([(flip ? -1 : 1) * ((s + c) / 2 - w / 2), h - 6 - l]); s = -1; } } return out; };
  o.posePlayer(X, Z, 'down'); o.pad = { x, y, speed: 1, run: !!run };
  for (let i = 0; i < Math.round(secs * 60); i++) {
    o.update(1 / 60); if (i < 20 || P.anim !== 'walk') { prev = null; continue; }
    const n = at.counts.get(`${P.spec}/walk`) ?? 8, fi = Math.floor(P.t * 7.5) % n; if (prev && prev.fi === fi && prev.dir === P.dir) continue;
    const k = 2, texel = (0.047 / k) * P.scale * o.sprites.charScale, e = o.camera.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1; o.camera.updateMatrixWorld();
    const at3 = (a, up) => [P.pos.x + e[0] / rl * a, P.pos.y + up, P.pos.z + e[2] / rl * a], px = (w) => { V.set(...w).project(o.camera); return [(V.x + 1) * 640, (1 - V.y) * 360]; };   // the camera of this moment for both frames: it follows him
    const f = feet(at.frame(P.spec, P.dir, 'walk', fi), P.flip).map(([c, r]) => at3(c * texel, r * texel)), me = at3(0, 0), key = `${P.dir}${P.flip ? '>' : '<'}`;
    if (prev && prev.dir === P.dir && (prev.fi + 1) % n === fi) { const [m0, m1] = [px(prev.me), px(me)], adv = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]); let d = Infinity, w = null; for (const p of prev.f.map(px)) for (const q of f.map(px)) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < d) { d = l; w = [q[0] - p[0], q[1] - p[1]]; } } const u = px(at3(texel, 0))[0] - m1[0]; if (adv > 0.5) ((rec[key] ??= {})[`${prev.fi}-${fi}`] ??= []).push(d <= 1.5 * adv ? [d / adv, w[0] / u, -w[1] / u, (m1[0] - m0[0]) / u, -(m1[1] - m0[1]) / u] : null); }
    prev = { fi, dir: P.dir, f, me };
  }
  o.pad = null; return rec;
};
const put = (J) => { const at = window.__plaza.atlas, W = at.bakedWidth, bin = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); let n = 0; for (const [k, fr] of at.frames) { const m = k.match(/^hero-x2-v\d\/(\w+)\/(idle|walk)\/(\d+)/); if (!m || !fr.cell) continue; const px = bin(J[`${m[2]}-${m[1]}-${m[3]}`]), [bx, by, cw, sh] = fr.cell; for (let y = 96 - sh; y < 96; y++) for (let x = 0; x < cw; x++) { const a = (y * 64 + x) * 4, d = ((by + 95 - y) * W + bx + x) * 4; for (let q = 0; q < 4; q++) at.bakedRgba[d + q] = px[a + q]; } n++; } return n; };
const say = (label, rec) => { for (const [k, r] of Object.entries(rec)) { const v = Object.entries(r).sort().map(([p, l]) => { const s = l.filter((q) => q !== null).sort((a, c) => a[0] - c[0]); return [p, s.length * 2 > l.length ? s[s.length >> 1] : null]; }), on = v.map(([, q]) => q).filter((q) => q !== null).map((q) => q[0]).sort((a, c) => a - c); console.log(`${label.padEnd(22)} ${k.padEnd(10)} ${v.map(([p, q]) => `${p}: ${q === null ? 'autre pied' : q[0].toFixed(2)}${q && args.includes('--texels') ? ` (${q.slice(1).map((t) => t.toFixed(1)).join(' ')})` : ''}`).join('  ')}   médiane ${on.length ? on[on.length >> 1].toFixed(2) : '-'}`); } };
try {
  await Promise.all(args.filter((a) => !a.startsWith('--')).map(async (a) => {
    const [label, st, at, pad] = a.split('|'), [X, Z] = at.split(',').map(Number), [x, y, run] = pad.split(',').map(Number), p = await b.newPage(); p.on('pageerror', (e) => console.log('[pageerror]', e.message));
    await p.evaluateOnNewDocument(HOLD); await p.goto(`${BASE}?play=1&noreload=1&state=${st}&name=Ren&fps=off&cutscene=0&tutorial=0`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true', { timeout: 120000, polling: 200 });
    const own = await p.evaluate(walk, secs, X, Z, x, y, run), other = sheet ? (await p.evaluate(put, sheet), await p.evaluate(walk, secs, X, Z, x, y, run)) : null;
    say(`${label}${sheet ? ' avant' : ''}`, own); if (other) say(`${label} après`, other); await p.close();
  }));
} finally { await b.close(); }
