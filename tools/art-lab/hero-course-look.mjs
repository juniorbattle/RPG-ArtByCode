// The colour maps of Ren's town sheet hero-x2-v5 (journal Passe PR15; src/characters/HeroLook.ts, the rules, ramps and ranges of hero.json as they are).
//   node tools/art-lab/hero-course-look.mjs <outDir> [--write] [--looks=ebony.green.crimson.own;tan.steel.ivory.own] [--frames=down/idle.0,down/walk.0] [--rows=16,40] [--cols=14,50] [--scale=12]
// Its head is one stamp a view, laid as it is on the 24 frames of the new run: a view's map is read once by eye on the standing frame and carried to the others by the offset where the
// same head is found (`offsetOf`: every texel of the face's band, or the tool stops). The 35 frames kept from hero-x2-v4 keep its entries
// (archive/hero-x2-v4.json), as does the back frame corrected (its head is its own, its cloak is read by its colours). FIX holds what the operator's note on
// the dark skins added by eye, per view (texels of idle.0) and per frame (`ALONE`).
// Writes one review page (a row a frame: the original, the map, each look); --write writes the sheet's entry into art-lab/characters/variants/hero.json, its fingerprint with it.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { encodePng } from './png.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..'), ID = 'hero-x2-v5', FROM = 'hero-x2-v4', FILE = path.join(ROOT, 'art-lab/characters/variants/hero.json');
const args = process.argv.slice(2), outDir = args.find((a) => !a.startsWith('--')), opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
if (!outDir) throw new Error('usage: node tools/art-lab/hero-course-look.mjs <outDir> [--write] [--looks=skin.hair.cloak.eyes;...] [--frames=] [--rows=] [--cols=] [--scale=]');
const doc = JSON.parse(fs.readFileSync(FILE, 'utf8')), base = JSON.parse(fs.readFileSync(path.join(ROOT, `art-lab/characters/variants/archive/${FROM}.json`), 'utf8')).sheets[FROM];
const NEW = ['down', 'downSide', 'upSide'];
/** the texels read by eye on each view's standing frame (HeroLook's `Tidy.put`), carried with the head */
const FIX = {
  // the white's edge by the nose, a lash's end, the hollow of both ears; two locks left brown over the right eye
  down: [[29, 24, 29, 25, 1], [23, 25, 23, 25, 1], [40, 25, 40, 25, 1], [39, 26, 40, 26, 1], [35, 22, 35, 22, 2], [38, 23, 38, 23, 2]],
  // the eyelids, the white's edges, the lid under the iris; a lock's contour
  downSide: [[24, 23, 24, 23, 1], [27, 24, 28, 24, 1], [27, 25, 27, 25, 1], [35, 25, 35, 25, 1], [33, 27, 33, 27, 1], [24, 22, 24, 22, 2], [39, 24, 39, 24, 1]],
  // a light in the hair
  upSide: [[27, 22, 27, 22, 6]],
  // the white's edge, the ear's top
  side: [[28, 25, 28, 25, 1], [33, 24, 33, 24, 1]],
};
/** the collar's skin, on the standing frames alone (a running body has its own); on the breath's last frame the head is a row higher and the collar has not moved */
const STILL = { down: [[32, 38, 32, 38, 1], [30, 40, 31, 40, 1]], downSide: [[28, 38, 30, 38, 1], [28, 34, 28, 35, 1], [29, 37, 30, 37, 1]] };
/** the texels of one frame alone */
const ALONE = {
  'downSide/idle.3': [[32, 34, 32, 35, 1], [28, 33, 28, 34, 1]],
  // the profile run kept from hero-x2-v4: the lid under the iris, the white's shaded edge, the jaw and the ear left in the hair's colour
  'side/walk.0': [[17, 33, 17, 33, 1], [26, 34, 26, 34, 1]],
  'side/walk.1': [[17, 34, 17, 34, 1]],
  'side/walk.2': [[17, 34, 17, 34, 1], [14, 34, 14, 34, 1], [16, 33, 16, 33, 1], [24, 31, 24, 31, 1]],
  'side/walk.3': [[19, 30, 19, 30, 1], [25, 29, 25, 29, 1]],
  'side/walk.4': [[17, 30, 17, 30, 6]],
  'side/walk.5': [[17, 34, 17, 34, 1]],
  'side/walk.6': [[17, 32, 17, 32, 1], [15, 32, 15, 32, 1], [25, 29, 25, 29, 1], [24, 34, 24, 34, 1], [23, 35, 23, 35, 1], [16, 29, 16, 29, 2], [20, 29, 20, 29, 2]],
  'side/walk.7': [[18, 30, 18, 30, 1], [20, 29, 20, 29, 1], [15, 30, 15, 30, 1], [14, 31, 14, 31, 1], [23, 31, 23, 33, 1], [25, 32, 25, 32, 1]],
};
/** the box the head is found by, on idle.0: the face and the hair, above the collar */
const MATCH = { down: [22, 8, 42, 29], downSide: [22, 8, 42, 28], upSide: [22, 8, 42, 24], side: [24, 8, 42, 28] };

const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { decodePng } = await server.ssrLoadModule('/src/characters/BakedDecode.ts'), { namedFrames } = await server.ssrLoadModule('/src/characters/FighterSkins.ts');
  const { sheetMaterials, lookFingerprint, materialRanges, recolorLook } = await server.ssrLoadModule('/src/characters/HeroLook.ts');
  const file = (e) => path.join(ROOT, `art-lab/characters/exports/${ID}.${e}`);
  const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(fs.readFileSync(file('png')))), JSON.parse(fs.readFileSync(file('json'), 'utf8')), false);
  const byName = Object.fromEntries(frames.map((f) => [f.name, f])), key = (f, x, y) => { const i = (y * fw + x) * 4; return x < 0 || y < 0 || x >= fw || y >= fh || f.rgba[i + 3] < 128 ? -1 : (f.rgba[i] << 16) | (f.rgba[i + 1] << 8) | f.rgba[i + 2]; };
  /** the frame's offset to the standing one: the same head, or null (a head of its own) */
  function offsetOf(f, dir) {
    const ref = byName[`${dir}/idle.0`], [x0, y0, x1, y1] = MATCH[dir]; let best = [-1];
    for (let dy = -6; dy <= 12; dy++) for (let dx = -14; dx <= 14; dx++) { let n = 0, t = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = key(ref, x, y); if (c < 0) continue; t++; if (key(f, x + dx, y + dy) === c) n++; } if (n / t > best[0]) best = [n / t, dx, dy]; }
    return best[0] >= 0.99 ? best.slice(1) : null;
  }
  const sheet = structuredClone(base); sheet.cloak.minPart = 1; // every texel of the cloak's blue, however alone: at the collar, between an arm and its hem, between the legs
  const parts = [[sheet.hair.head, base.hair.head, 1], [sheet.hair.clear, base.hair.clear], [sheet.hair.eyeBox, base.hair.eyeBox], [sheet.neck, base.neck], [sheet.face.window, base.face.window, 1], [sheet.face.ear, base.face.ear]];
  for (const f of frames) {
    const n = f.name, dir = n.split('/')[0], ref = `${dir}/idle.0`, fresh = NEW.includes(dir) && n.includes('/walk'), off = MATCH[dir] ? offsetOf(f, dir) : null;
    if (fresh && !off) throw new Error(`${n}: the standing head is not found`);
    const at = ([a, b, c, d, ...m]) => [a + off[0], b + off[1], c + off[0], d + off[1], ...m];
    if (fresh) {
      for (const [to, from, one] of parts) if (to) { if (from[ref]) to[n] = one ? at(from[ref]) : from[ref].map(at); else delete to[n]; }
      if (base.iris[ref]) sheet.iris[n] = base.iris[ref].map(([x, y, l]) => [x + off[0], y + off[1], l]); else delete sheet.iris[n];
      delete sheet.tidy.put[n];
    }
    const put = [...(sheet.tidy.put[n] ?? []), ...(off ? FIX[dir].map(at) : []), ...(n.includes('/idle') ? STILL[dir] ?? [] : []).map(n.endsWith('/idle.3') ? (p) => p : at), ...(ALONE[n] ?? [])];
    if (put.length) sheet.tidy.put[n] = put;
  }
  // the collar's light points that touch the throat, on the new runs: the throat's shadow, as the standing views have them (left light they blink on a dark skin)
  { const first = sheetMaterials(frames, fw, fh, sheet); frames.forEach((f, k) => {
    const n = f.name, dir = n.split('/')[0]; if (!['down', 'downSide'].includes(dir) || !n.includes('/walk')) return;
    const [x0, , x1, y1] = sheet.face.window[n], m = first[k], put = []; const row = Math.max(...Array.from({ length: fw * fh }, (_, j) => (m[j] === 4 && j % fw >= x0 && j % fw <= x1 ? Math.floor(j / fw) : 0)));
    for (let y = y1 - 6; y <= row; y++) for (let x = x0 - 2; x <= x1 + 2; x++) { const c = key(f, x, y), j = y * fw + x; if (c < 0 || m[j] || (c >> 16) < 0xb0 || (c & 255) < 0x60) continue; if ([1, -1, fw, -fw].some((d) => m[j + d] === 4)) put.push([x, y, x, y, 1]); }
    if (put.length) { sheet.tidy.put[n] = [...(sheet.tidy.put[n] ?? []), ...put]; console.log('collar', n, put.map((p) => p.slice(0, 2).join(',')).join(' ')); }
  }); }
  const maps = sheetMaterials(frames, fw, fh, sheet); sheet.fingerprint = lookFingerprint(maps);
  const r = materialRanges([{ frames, maps }]); console.log(`${ID}: ${frames.length} frames, fingerprint ${sheet.fingerprint}`); console.log('ranges here', JSON.stringify(r), 'pinned', JSON.stringify(doc.ranges));
  if (args.includes('--write')) {
    const { [ID]: _i, ...rest } = doc.sheets; doc.sheets = { [ID]: sheet, ...rest };
    // hero-look.mjs's own layout: one line a frame
    const compact = (v) => JSON.stringify(v, null, 2).replace(/\[\s*([^[\]{}]*?)\s*\]/g, (m, inner) => `[${inner.split(/,\s*/).join(', ')}]`);
    fs.writeFileSync(FILE, compact(doc) + '\n'); console.log('written', fs.statSync(FILE).size);
  }
  // --near=<frame,...>: the lit texels drawn as something else than skin that touch the skin (8 neighbours): x, y, colour, map, how many are skin
  if (opt('near')) for (const n of opt('near').split(',')) { const f = byName[n], m = maps[frames.indexOf(f)], win = sheet.face.window[n], l = []; for (let y = win[1]; y <= win[3]; y++) for (let x = win[0]; x <= win[2]; x++) { const j = y * fw + x, c = key(f, x, y), hi = Math.max(c >> 16, (c >> 8) & 255, c & 255); if (c < 0 || hi < 64 || [1, 3, 4, 5].includes(m[j])) continue; let k = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ([1, 4].includes(m[j + v * fw + u])) k++; if (k >= 3) l.push(`${x},${y} ${c.toString(16).padStart(6, '0')}:${m[j].toString(36)} ${k}`); } console.log(n, l.join(' | ')); }
  // --blues: the cloak's blues and its night blue left as drawn, a frame a line
  if (args.includes('--blues')) for (const f of frames) { const m = maps[frames.indexOf(f)], c = new Set([...sheet.cloak.colours, ...sheet.cloakRim].map((v) => parseInt(v, 16))), l = []; for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (c.has(key(f, x, y)) && ![3, 5].includes(m[y * fw + x])) l.push(`${x},${y} ${key(f, x, y).toString(16)}:${m[y * fw + x]}`); if (l.length) console.log(f.name, l.join(' | ')); }
  if (opt('dump')) for (const d of opt('dump').split(';')) { const [n, x0, y0, x1, y1] = d.split(',').map((v, i) => (i ? Number(v) : v)), f = byName[n], m = maps[frames.indexOf(f)]; console.log(n, '      ' + Array.from({ length: x1 - x0 + 1 }, (_, i) => String(x0 + i).padStart(8)).join('')); for (let y = y0; y <= y1; y++) console.log(String(y).padStart(4), Array.from({ length: x1 - x0 + 1 }, (_, i) => { const c = key(f, x0 + i, y); return (c < 0 ? '.' : c.toString(16).padStart(6, '0') + ':' + m[y * fw + x0 + i].toString(36)).padStart(8); }).join('')); }
  const S = Number(opt('scale') ?? 12), [r0, r1] = (opt('rows') ?? '16,40').split(',').map(Number), [c0, c1] = (opt('cols') ?? '14,50').split(',').map(Number), only = (opt('frames') ?? 'down/idle.0,downSide/idle.0,side/idle.0,upSide/idle.0').split(',');
  const looks = (opt('looks') ?? 'ebony.green.crimson.own').split(';').map((l) => { const [skin, hair, cloak, eyes] = l.split('.').map((v) => (v === 'own' || !v ? undefined : v)); return { skin, hair, cloak, eyes }; });
  const TINT = { 1: [0, 255, 255], 2: [255, 0, 255], 3: [255, 230, 0], 4: [0, 140, 255], 5: [200, 120, 0], 6: [0, 255, 0], 7: [160, 60, 255], 8: [255, 0, 0], 9: [255, 255, 255], 10: [140, 255, 160] };
  const cw = c1 - c0 + 1, rh = r1 - r0 + 1, w = (cw + 1) * (2 + looks.length) * S, h = (rh + 1) * only.length * S, px = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) px.set([128, 134, 150, 255], i * 4);
  only.forEach((n, k) => {
    const f = byName[n], m = maps[frames.indexOf(f)], srcs = [f.rgba, null, ...looks.map((l) => recolorLook(f.rgba, m, doc, l))];
    srcs.forEach((src, c) => { for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) {
      const j = y * fw + x; if (f.rgba[j * 4 + 3] < 128) continue;
      const p = src ? [...src.subarray(j * 4, j * 4 + 3)] : [0, 1, 2].map((q) => (m[j] ? 0.35 * f.rgba[j * 4 + q] + 0.65 * TINT[m[j]][q] : 0.5 * f.rgba[j * 4 + q]));
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) { const edge = opt('grid') && ((u === 0 && x % 5 === 0) || (v === 0 && y % 5 === 0)); px.set(edge ? [255, x % 10 && u === 0 ? 220 : 60, 40, 255] : [...p, 255], (((k * (rh + 1) + y - r0) * S + v) * w + (c * (cw + 1) + x - c0) * S + u) * 4); }
    } });
  });
  fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, `${opt('name') ?? 'cartes'}.png`), encodePng(w, h, px)); console.log(w, h);
} finally { await server.close(); }
