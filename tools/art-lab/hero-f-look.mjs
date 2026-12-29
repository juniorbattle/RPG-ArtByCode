// The colour maps of Ren's second silhouette (journal Passe PR13; src/characters/HeroLook.ts, the rules of his own sheets, his ramps and ranges as they are): the file
// art-lab/characters/variants/hero-f.json, read by no page of the game while her sheet waits.
//   node tools/art-lab/hero-f-look.mjs <outDir> [--write] [--look=skin,hair,cloak,eyes] [--dirs=down,side] [--frames=idle.0,walk.0] [--scale=8] [--rows=5,60]
// Her head is one stamp a view, laid as it is in every frame: each view's map is read once by eye on the standing frame (VIEWS, texels of idle.0) and carried to
// the others by the offset where the same head is found (`offsetOf`: 97 % of its texels at least, or the tool stops). The ponytail alone is drawn anew each frame:
// it is followed from its ring through the hair's colours, inside the box it may swing in (`tail`), and written texel by texel (`tidy.put`).
// Writes the review pages (the original, the map, the look), prints the counts; --write writes the file, its fingerprint with it.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { encodePng } from './png.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..'), ID = 'hero-f-x2-v1', OUT = 'art-lab/characters/variants/hero-f.json';
const args = process.argv.slice(2), outDir = args.find((a) => !a.startsWith('--')), opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
if (!outDir) throw new Error('usage: node tools/art-lab/hero-f-look.mjs <outDir> [--write] [--look=skin,hair,cloak,eyes] [--dirs=] [--frames=] [--scale=] [--rows=]');
const his = JSON.parse(fs.readFileSync(path.join(ROOT, 'art-lab/characters/variants/hero.json'), 'utf8')), base = JSON.parse(fs.readFileSync(path.join(ROOT, 'art-lab/characters/variants/archive/hero-x2-v4.json'), 'utf8')).sheets['hero-x2-v4'];
const [skin, hair, cloak, eyes] = (opt('look') ?? 'tan,steel,ivory').split(','), look = { skin, hair, cloak, eyes: eyes || undefined };

/** each view on its standing frame. `head` the hair's rectangle, `clear` what is never hair (the throat and the chest, the ring), `window` the face and the ear,
 *  `ear` the ear, `neck` the throat's shadow, `eyes` each eye's box, `iris` its texels (x, y, 1 lit, 0 shaded), `put` the texels read by eye (HeroLook's `Tidy.put`), `still` those of the collar, where she stands, `tail` the
 *  box of the ponytail standing, `swing` running, `match` the box the head is found by */
const VIEWS = {
  down: {
    head: [18, 6, 45, 36], clear: [[25, 32, 37, 60], [18, 37, 24, 60], [41, 25, 41, 26]], window: [25, 19, 38, 36], neck: [[29, 31, 35, 36]], eyes: [[25, 23, 29, 27], [33, 24, 37, 27]],
    iris: [[27, 26, 0], [28, 26, 0], [27, 27, 1], [28, 27, 1], [34, 26, 0], [35, 26, 0], [34, 27, 1], [35, 27, 1]],
    put: [[24, 24, 24, 25, 2], [25, 23, 25, 24, 1], [25, 26, 25, 26, 1], [26, 27, 26, 27, 1], [33, 22, 33, 22, 6], [34, 23, 35, 23, 1], [37, 24, 37, 26, 1], [26, 23, 26, 23, 1], [29, 23, 29, 23, 1], [33, 25, 33, 25, 1], [26, 29, 26, 29, 1]], still: [[30, 37, 31, 37, 1]], tail: [40, 26, 63, 48], match: [22, 9, 42, 31],
  },
  downSide: {
    head: [18, 6, 46, 36], clear: [[25, 32, 34, 60], [18, 37, 24, 60], [42, 27, 42, 28]], window: [24, 20, 39, 36], ear: [[38, 26, 39, 28]], neck: [[29, 32, 34, 36]], eyes: [[23, 24, 26, 27], [31, 25, 34, 27]],
    iris: [[25, 26, 0], [26, 27, 1], [31, 26, 0], [32, 26, 0], [32, 27, 1]],
    put: [[22, 25, 23, 27, 2], [24, 28, 24, 28, 2], [31, 23, 31, 24, 1], [34, 27, 34, 27, 1], [25, 27, 25, 27, 1], [33, 25, 33, 25, 1], [34, 26, 34, 26, 1], [28, 32, 28, 32, 1]], still: [[28, 35, 28, 35, 1], [29, 36, 31, 36, 1], [29, 37, 30, 37, 1], [32, 37, 33, 37, 1]], tail: [41, 27, 63, 48], swing: [41, 8, 76, 40], match: [22, 10, 42, 32],
  },
  side: {
    head: [18, 6, 46, 34], clear: [[41, 27, 42, 27]], window: [23, 20, 34, 32], ear: [[32, 24, 34, 31]], neck: [[31, 29, 34, 32]], eyes: [[25, 24, 28, 27]],
    iris: [[26, 26, 0], [26, 27, 1]],
    put: [[25, 21, 25, 22, 1], [26, 22, 26, 23, 1], [28, 26, 28, 26, 1], [27, 24, 27, 24, 1], [28, 25, 28, 25, 1]], tail: [41, 26, 63, 52], swing: [41, 4, 76, 38], match: [22, 10, 42, 31],
  },
  upSide: { head: [18, 6, 47, 33], clear: [[40, 27, 41, 28]], window: [23, 25, 32, 31], ear: [[30, 25, 32, 31]], neck: [[30, 29, 32, 31]], eyes: [], iris: [], put: [[33, 31, 33, 31, 1]], tail: [39, 27, 58, 56], swing: [39, 10, 76, 42], match: [22, 10, 42, 30] },
  up: { head: [18, 6, 45, 32], clear: [[30, 28, 33, 28], [30, 29, 30, 29]], put: [[21, 25, 21, 26, 1], [22, 27, 22, 27, 1], [40, 26, 40, 27, 1]], tail: [24, 28, 42, 60], match: [22, 9, 40, 29] },
};

/** the texels of one frame alone, read by eye: a peach point of the drawn body under the jaw */
const ALONE = {
  'upSide/walk.5': [[16, 35, 16, 35, 1]],
  // the light on her throat, between the clasps
  'down/walk.1': [[31, 39, 31, 39, 1]], 'down/walk.2': [[31, 40, 31, 40, 1]], 'down/walk.6': [[30, 40, 30, 41, 1]],
  // the breath's last frame: the head is up, the collar is not
  'down/idle.3': [[28, 33, 28, 34, 1], [29, 36, 29, 36, 1], [31, 37, 31, 37, 1]], 'downSide/idle.3': [[28, 35, 28, 35, 1], [30, 37, 30, 37, 1], [32, 37, 33, 37, 1]],
};

const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { decodePng } = await server.ssrLoadModule('/src/characters/BakedDecode.ts'), { namedFrames } = await server.ssrLoadModule('/src/characters/FighterSkins.ts');
  const { sheetMaterials, lookFingerprint, materialRanges, recolorLook } = await server.ssrLoadModule('/src/characters/HeroLook.ts');
  const file = (e) => path.join(ROOT, `art-lab/characters/exports/${ID}.${e}`);
  const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(fs.readFileSync(file('png')))), JSON.parse(fs.readFileSync(file('json'), 'utf8')), false);
  const byName = Object.fromEntries(frames.map((f) => [f.name, f])), key = (f, x, y) => { const i = (y * fw + x) * 4; return x < 0 || y < 0 || x >= fw || y >= fh || f.rgba[i + 3] < 128 ? -1 : (f.rgba[i] << 16) | (f.rgba[i + 1] << 8) | f.rgba[i + 2]; };
  const set = (l) => new Set(l.map((c) => parseInt(c, 16))), hairC = set(base.hair.colours), rimC = set(base.hair.rim), greyC = set([...base.tidy.tint, ...base.tidy.tip]);
  /** the frame's offset to the standing one: the same head */
  function offsetOf(f, dir) {
    const ref = byName[`${dir}/idle.0`], [x0, y0, x1, y1] = VIEWS[dir].match; let best = [-1];
    for (let dy = -8; dy <= 16; dy++) for (let dx = -16; dx <= 12; dx++) { let n = 0, t = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = key(ref, x, y); if (c < 0) continue; t++; if (key(f, x + dx, y + dy) === c) n++; } if (n / t > best[0]) best = [n / t, dx, dy]; }
    if (best[0] < 0.96) throw new Error(`${f.name}: the head is not found (${(100 * best[0]).toFixed(0)} %)`);
    return best.slice(1);
  }
  /** the ponytail of a frame, texel by texel: 2 its hair and its contour, 7 the greys of its edge */
  function tailOf(f, dir, [dx, dy], sheet) {
    const [x0, y0, x1, y1] = (f.name.includes('/walk') && VIEWS[dir].swing || VIEWS[dir].tail).map((v, i) => v + (i % 2 ? dy : dx)), inBox = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, clear = sheet.hair.clear[f.name] ?? [], held = (x, y) => clear.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    const m = new Map(), stack = [], [hx0, hy0, hx1, hy1] = sheet.hair.head[f.name];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= hx0 && x <= hx1 && y >= hy0 && y <= hy1 && hairC.has(key(f, x, y)) && !held(x, y)) { m.set(y * fw + x, 2); stack.push([x, y]); }
    while (stack.length) { const [x, y] = stack.pop(); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v, q = Y * fw + X; if (!inBox(X, Y) || held(X, Y) || m.has(q) || !hairC.has(key(f, X, Y))) continue; m.set(q, 2); stack.push([X, Y]); } }
    for (let pass = 0; pass < 3; pass++) { const add = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = y * fw + x, c = key(f, x, y); if (m.has(q) || held(x, y) || !(rimC.has(c) || greyC.has(c))) continue; if ([q - 1, q + 1, q - fw, q + fw].some((p) => m.get(p) === 2)) add.push([q, rimC.has(c) ? 2 : 7]); } for (const [q, v] of add) m.set(q, v); }
    return m;
  }
  /** a texel map as the fewest rectangles of a greedy cover */
  function rects(m) { const left = new Map([...m].sort((a, b) => a[0] - b[0])), out = []; for (const [q, v] of left) { if (!left.has(q)) continue; let w = 1; while (left.get(q + w) === v && (q + w) % fw) w++; let h = 1; for (;; h++) { let ok = true; for (let i = 0; i < w; i++) if (left.get(q + h * fw + i) !== v) { ok = false; break; } if (!ok) break; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) left.delete(q + j * fw + i); out.push([q % fw, Math.floor(q / fw), q % fw + w - 1, Math.floor(q / fw) + h - 1, v]); } return out; }

  const { put: _p, ...rules } = base.tidy, { head: _h, clear: _c, eyeBox: _e, ...hairRules } = base.hair;
  const sheet = { skin: base.skin, skinFlood: base.skinFlood, neck: {}, hair: { ...hairRules, head: {}, clear: {}, eyeBox: {} }, cloak: { ...base.cloak, minPart: 1 } /* every blue texel is her cloak, a lone one at the collar too */, cloakRim: base.cloakRim, face: { ...base.face, window: {}, ear: {} }, tidy: { ...rules, put: {} }, iris: {} };
  for (const f of frames) {
    const dir = f.name.split('/')[0], V = VIEWS[dir], [dx, dy] = offsetOf(f, dir), at = ([a, b, c, d, ...m]) => [a + dx, b + dy, c + dx, d + dy, ...m], n = f.name;
    sheet.hair.head[n] = at(V.head); sheet.hair.clear[n] = V.clear.map(at); sheet.hair.eyeBox[n] = (V.eyes ?? []).map(at);
    if (V.window) sheet.face.window[n] = at(V.window); if (V.ear) sheet.face.ear[n] = V.ear.map(at); if (V.neck) sheet.neck[n] = V.neck.map(at);
    if (V.iris?.length) sheet.iris[n] = V.iris.map(([x, y, l]) => [x + dx, y + dy, l]);
    sheet.tidy.put[n] = [...rects(tailOf(f, dir, [dx, dy], sheet)), ...(V.put ?? []).map(at), ...(n.includes('/idle') ? V.still ?? [] : []).map(at), ...(ALONE[n] ?? [])];
  }
  const maps = sheetMaterials(frames, fw, fh, sheet); sheet.fingerprint = lookFingerprint(maps);
  const count = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const m of maps) for (const v of m) count[v]++;
  console.log(`${ID}: ${frames.length} frames, fingerprint ${sheet.fingerprint}, texels ${count.slice(1).map((v, i) => `${i + 1}:${v}`).join(' ')}`); console.log('ranges here', JSON.stringify(materialRanges([{ frames, maps }])), 'pinned', JSON.stringify(his.ranges));
  if (args.includes('--write')) {
    // the operator's approval holds for the maps he saw: another fingerprint waits for him again
    const was = fs.existsSync(path.join(ROOT, OUT)) ? JSON.parse(fs.readFileSync(path.join(ROOT, OUT), 'utf8')) : null, kept = !!was?.approved && was.sheets?.[ID]?.fingerprint === sheet.fingerprint;
    if (was?.approved && !kept) console.log(`the maps changed (${was.sheets?.[ID]?.fingerprint} -> ${sheet.fingerprint}): the approval is taken off, show them to the operator again`);
    const doc = { $comment: 'The colour maps of Ren\'s second silhouette, never written by hand: her town sheet (journal Passe PR13) by tools/art-lab/hero-f-look.mjs from the five standing views read by eye, its approval the file\'s; her duel sheet (journal Passe PR16) by tools/art-lab/hero-f-duel-look.mjs, its approval its own. Same rules as hero.json, whose ramps, ranges and eyes they use. Read by no page of the game.', approved: kept, approval: kept ? was.approval : null, ramps: 'hero.json', sheets: { ...was?.sheets, [ID]: sheet } };
    // one line a frame
    const line = (o, d = 0) => { if (o === null || typeof o !== 'object' || Array.isArray(o)) return JSON.stringify(o); const p = '  '.repeat(d + 1); return `{\n${Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `${p}${JSON.stringify(k)}: ${line(v, d + 1)}`).join(',\n')}\n${'  '.repeat(d)}}`; };
    fs.writeFileSync(path.join(ROOT, OUT), line(doc) + '\n'); console.log('written', OUT, fs.statSync(path.join(ROOT, OUT)).size);
  }
  // the review pages
  const S = Number(opt('scale') ?? 8), dirs = opt('dirs')?.split(',') ?? Object.keys(VIEWS), only = opt('frames')?.split(',') ?? ['idle.0', 'walk.0', 'walk.2', 'walk.5'], [r0, r1] = (opt('rows') ?? '5,60').split(',').map(Number), TINT = { 1: [0, 255, 255], 2: [255, 0, 255], 3: [255, 230, 0], 4: [0, 140, 255], 5: [200, 120, 0], 6: [0, 255, 0], 7: [160, 60, 255], 8: [255, 0, 0], 9: [255, 255, 255], 10: [140, 255, 160] };
  fs.mkdirSync(outDir, { recursive: true });
  for (const dir of dirs) {
    const w = (fw * 3 + 2) * S, h = (r1 - r0 + 1) * S * only.length, px = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) px.set([128, 134, 150, 255], i * 4);
    only.forEach((a, k) => { const n = frames.findIndex((f) => f.name === `${dir}/${a}`), f = frames[n], m = maps[n], r = recolorLook(f.rgba, m, his, look);
      for (let y = r0; y <= r1; y++) for (let x = 0; x < fw; x++) { const j = y * fw + x; if (f.rgba[j * 4 + 3] < 128) continue; [f.rgba, null, r].forEach((src, c) => { const p = src ? [...src.subarray(j * 4, j * 4 + 3)] : [0, 1, 2].map((q) => (m[j] ? 0.35 * f.rgba[j * 4 + q] + 0.65 * TINT[m[j]][q] : 0.5 * f.rgba[j * 4 + q])); for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) px.set([...p, 255], ((k * (r1 - r0 + 1) + y - r0) * S + v) * w * 4 + ((c * (fw + 1) + x) * S + u) * 4); }); } });
    fs.writeFileSync(path.join(outDir, `carte-${dir}.png`), encodePng(w, h, Buffer.from(px.buffer)));
  }
} finally { await server.close(); }
