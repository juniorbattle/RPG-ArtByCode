// The effects bench (art-lab/vfx/README.md): review sheets of a study effect, then the same effect laid over the game's arena without any
// change to the game (the page imports the module and adds its quad to the scene). Needs a running dev server.
//   node tools/vfx-lab.mjs <outDir> [bench|game|all|clip] [--fx=<name>]   (art-lab/vfx/<name>.mjs, default couperet; see lib.mjs)
//   bench: couches.png (the build-up, layer by layer), temps.png (twelve moments), controle.png (hero, grayscale, close-up, characters' grain)
//   game:  jeu-nuit.png, jeu-jour.png (three moments in the arena, through the game's own post-processing)
//   clip:  effet.mp4, the effect in motion in the arena, night then day, each at full speed three times then four times slower (the duel
//          held still, only the study effect moves); needs ffmpeg (FFMPEG or the PATH)
//   --q=<query> adds to the arena's address (`--q=foe=ilse`: the effect tried against that rival).
//   BASE_URL (default http://127.0.0.1:5173/), CHROME_PATH. Chrome is muted.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const [outDir, what = 'all'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const name = flags.find((a) => a.startsWith('--fx='))?.slice(5) ?? 'couperet';
const extra = flags.find((a) => a.startsWith('--q='))?.slice(4) ?? '';
if (!outDir || !['bench', 'game', 'all', 'clip'].includes(what) || !/^[a-z0-9-]+$/.test(name)) throw new Error('usage: node tools/vfx-lab.mjs <outDir> [bench|game|all|clip] [--fx=<name>]');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/';
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio', '--hide-scrollbars'], defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 } });
let errors = 0;
/** errors, and shader compile messages once `armed` (the arena's boot has a compile warning of its own, not the study effect's) */
const watch = (page, armed = () => true) => {
  page.on('pageerror', (e) => { errors++; console.log('[pageerror]', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' || (armed() && /THREE\.WebGLProgram|shader/i.test(m.text()))) { errors++; console.log('[console]', m.text().slice(0, 1500)); } });
};

/** a grid of captioned images, shot as one PNG */
async function sheet(file, title, cells, columns, width) {
  const page = await browser.newPage();
  const html = `<style>body{margin:0;background:#0c0b18;color:#e9e2d0;font:16px/1.3 system-ui,sans-serif;width:${columns * width + (columns + 1) * 8}px}h1{font-size:20px;margin:0;padding:10px 8px}
    .g{display:grid;grid-template-columns:repeat(${columns},${width}px);gap:8px;padding:0 8px 8px}figure{margin:0}img{display:block;width:${width}px}figcaption{padding:4px 2px 0}</style>
    <h1>${title}</h1><div class="g">${cells.map(([src, caption]) => `<figure><img src="${src}"><figcaption>${caption}</figcaption></figure>`).join('')}</div>`;
  await page.setViewport({ width: columns * width + (columns + 1) * 8, height: 100 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(outDir, file), fullPage: true });
  await page.close();
  console.log(file);
}

async function bench() {
  const page = await browser.newPage();
  watch(page);
  await page.goto(`${BASE}art-lab/vfx/lab.html?size=720&fx=${name}`, { waitUntil: 'load' });
  await page.waitForFunction('window.__vfx', { timeout: 60000 });
  const key = await page.evaluate(() => window.__vfx.key);
  const draw = (patch) => page.evaluate((p) => window.__vfx.draw({ layer: 8, gray: false, zoom: 1, focus: [0, 0], grain: 0, ...p }), { time: key, ...patch });
  const names = await page.evaluate(() => window.__vfx.layers);
  const focus = await page.evaluate(() => window.__vfx.focus);
  const seconds = await page.evaluate(() => window.__vfx.duration);
  const layers = [];
  for (let i = 1; i <= names.length; i++) layers.push([await draw({ layer: i }), `${i}. ${names[i - 1]}`]);
  await sheet('couches.png', 'La construction, couche par couche (le même instant)', layers, 4, 360);
  const times = [0.06, 0.11, 0.14, 0.18, 0.21, 0.26, 0.33, 0.42, 0.52, 0.62, 0.74, 0.88], frames = [];
  for (const time of times) frames.push([await draw({ time }), `${Math.round(time * seconds * 1000)} ms`]);
  await sheet('temps.png', 'Douze instants (un départ brusque, une longue retombée)', frames, 4, 360);
  await sheet('controle.png', 'Les quatre contrôles', [
    [await draw({}), 'Vue de référence'], [await draw({ gray: true }), 'En gris, lumières baissées : la forme se lit-elle ?'],
    [await draw({ zoom: 2.6, focus }), 'Gros plan ×2,6 : du détail, ou du flou ?'], [await draw({ grain: 1 / 96 }), 'Au grain des personnages (essai)'],
  ], 2, 640);
  // every moment, every pixel: no NaN would show as pure black holes, nothing may be clipped to white over large areas
  const stats = await page.evaluate(async () => {
    const out = [];
    for (let i = 0; i <= 40; i++) {
      const url = window.__vfx.draw({ time: i / 40, layer: 8, gray: false, zoom: 1, focus: [0, 0], grain: 0 });
      const img = new Image(); img.src = url; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let black = 0, white = 0; const n = d.length / 4;
      for (let k = 0; k < d.length; k += 4) { const m = Math.max(d[k], d[k + 1], d[k + 2]); if (m < 4) black++; if (Math.min(d[k], d[k + 1], d[k + 2]) > 250) white++; }
      out.push([i / 40, (100 * black) / n, (100 * white) / n]);
    }
    return out;
  });
  const worst = stats.reduce((a, s) => [Math.max(a[0], s[1]), Math.max(a[1], s[2])], [0, 0]);
  console.log(`41 moments: pure black at most ${worst[0].toFixed(2)} %, white at most ${worst[1].toFixed(2)} %`);
  if (worst[0] > 0.5 || worst[1] > 3) { errors++; console.log('KO: black or white beyond the bounds'); }
  await page.close();
}

/** the arena at that hour, its duel held, the study effect laid on the opponent */
async function arena(time) {
  const page = await browser.newPage();
  let booted = false;
  watch(page, () => booted);
  await page.evaluateOnNewDocument(`(() => { let s = 1842; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
    Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] });
    Object.defineProperty(window, '__arena', { configurable: true, get() { return undefined; }, set(v) { v.start = () => {}; Object.defineProperty(window, '__arena', { value: v, writable: true, configurable: true }); } });`);
  await page.goto(`${BASE}?scene=arena&freeze=7.3&hud=0&fps=off${time ? `&time=${time}` : ''}${extra ? `&${extra}` : ''}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__ready === true || window.__error', { timeout: 300000 });
  await page.evaluate(() => window.__arena.renderOnce()); // the first frame settles the effects the engine had warmed
  await new Promise((r) => setTimeout(r, 2500)); // the loading screen's fade, over
  booted = true;
  const where = await page.evaluate(async ({ day, name }) => {
    const [THREE, { create }, mod, { maskSafeBlending }] = await Promise.all([import('/node_modules/.vite/deps/three.js'), import('/art-lab/vfx/lib.mjs'), import(`/art-lab/vfx/${name}.mjs`), import('/src/atmosphere/SceneUniforms.ts')]);
    const A = window.__arena;
    // the duel held at the module's own moment (before placing: the fighters move), refused aloud when the duel does not know it
    if (mod.STAGE.pose && !A.jump(mod.STAGE.pose)) throw new Error(`STAGE.pose '${mod.STAGE.pose}': not a moment of this duel (${A.presetNames().join(', ')})`);
    // 'foe': laid on the one Ren strikes; 'ren': carried by Ren, the blow coming from the opponent
    const ren = A.fighters.ren.pos, foe = A.fighters.marek.pos;
    const [at, striker] = mod.STAGE.on === 'ren' ? [ren, foe] : [foe, ren];
    const centre = new THREE.Vector3(at.x + Math.sign(striker.x - at.x) * (mod.STAGE.x ?? 0), at.y + mod.STAGE.y, at.z + mod.STAGE.z);
    const flip = striker.x < at.x ? 1 : -1;
    // one plane before the fighters; with STAGE.depth a second one behind them, that their bodies really hide (the shader reads uPass)
    const plane = (pass) => {
      const fx = create(THREE, mod, { lab: false, blending: maskSafeBlending('normal', true) });
      if (pass) fx.material.uniforms.uPass = { value: pass };
      fx.mesh.position.copy(centre);
      if (pass < 0) { fx.material.depthTest = true; fx.mesh.position.z = -0.35; }
      fx.mesh.quaternion.copy(A.camera.quaternion);
      if (A.camera.layers.isEnabled(2)) fx.mesh.layers.set(2);
      A.scene.add(fx.mesh);
      // the dust takes the ground's colour at that hour; the exposure is the game's own for its effects
      fx.set({ flip, exposure: day ? 0.72 : 0.5, dust: day ? [0x5f5448, 0x9d8f7a] : [0x211f2c, 0x46424f] });
      return fx;
    };
    const planes = mod.STAGE.depth ? [plane(1), plane(-1)] : [plane(0)];
    // what the effect does to the scene (mod.react(t)): up to two lights of the arena's own rig and a tint on each fighter
    const lamps = [0, 1].map(() => A.lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 8, kind: 'steady', priority: 11 }, 'study', 0));
    let tint = null;
    const present = A.presentFighters.bind(A);
    A.presentFighters = (dt) => { present(dt); if (tint) for (const [id, k] of [['ren', tint.ren], ['marek', tint.foe]]) { const f = A.fighters[id]; f.tint = f.tint.map((v, i) => v * (k?.[i] ?? 1)); } };
    window.__study = { set: ({ time }) => {
      for (const p of planes) p.set({ time });
      const r = mod.react?.(time);
      if (!r) return;
      tint = r.tint ?? null;
      lamps.forEach((l, i) => {
        const [x, y, red, green, blue, intensity, radius] = r.lights?.[i] ?? [0, 0, 0, 0, 0, 0, 1];
        l.pos.set(centre.x + (flip * x * mod.STAGE.size) / 2, centre.y + (y * mod.STAGE.size) / 2, 0.7);
        l.color.setRGB(red, green, blue); l.intensity = intensity; l.radius = radius; l.scale = l.targetScale = intensity > 0 ? 1 : 0;
      });
    } };
    return { ren: ren.x.toFixed(2), foe: foe.x.toFixed(2), duration: mod.DURATION, moments: mod.STAGE.moments ?? [0.2, 0.35, 0.6] };
  }, { day: !!time, name });
  console.log(`arena ${time || 'night'}: ren x ${where.ren}, opponent x ${where.foe}`);
  return { page, ...where };
}

async function game(time, file, title) {
  const { page, duration, moments } = await arena(time);
  const cells = [];
  for (const t of moments) {
    await page.evaluate((v) => { window.__study.set({ time: v }); window.__arena.renderOnce(); }, t);
    cells.push([`data:image/png;base64,${await page.screenshot({ encoding: 'base64' })}`, `${Math.round(t * duration * 1000)} ms`]);
  }
  await page.close();
  await sheet(file, title, cells, 1, 1280);
}

async function clip() {
  const frames = path.join(outDir, 'frames');
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames);
  let n = 0;
  const put = (buffer, times = 1) => { for (let i = 0; i < times; i++) fs.writeFileSync(path.join(frames, `f${String(n++).padStart(5, '0')}.jpg`), buffer); };
  for (const time of ['', 'midday']) {
    const { page, duration } = await arena(time);
    const shots = [], last = Math.round(duration * 60); // 60 images a second
    for (let i = 0; i <= last; i++) {
      await page.evaluate((v) => { window.__study.set({ time: v }); window.__arena.renderOnce(); }, i / last);
      shots.push(await page.screenshot({ type: 'jpeg', quality: 92 }));
    }
    await page.close();
    for (let loop = 0; loop < 3; loop++) { for (const b of shots) put(b); put(shots[shots.length - 1], 24); }
    for (const b of shots) put(b, 4);
    put(shots[shots.length - 1], 30);
  }
  const out = path.join(outDir, 'effet.mp4');
  execFileSync(process.env.FFMPEG ?? 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '60', '-i', path.join(frames, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log(`effet.mp4 ${(fs.statSync(out).size / 1e6).toFixed(1)} MB, ${(n / 60).toFixed(1)} s`);
}

try {
  if (what === 'bench' || what === 'all') await bench();
  if (what === 'clip') await clip();
  if (what === 'game' || what === 'all') {
    await game('', 'jeu-nuit.png', 'Dans l’arène, de nuit, avec l’étalonnage du jeu');
    await game('midday', 'jeu-jour.png', 'Dans l’arène, à midi');
  }
} finally { await browser.close(); }
if (errors) { console.log(`${errors} error(s)`); process.exitCode = 1; }
