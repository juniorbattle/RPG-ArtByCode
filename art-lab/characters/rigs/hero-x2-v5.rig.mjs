// Rig of hero-x2-v5: hero-x2-v4 with a run whose legs and arms ALTERNATE in the front, three-quarter front and three-quarter back facings. The
// operator, word for word (2026-12-29): « tu remarqueras que nous avons un bug concernant le rythme marche/course pour la silhouette de base ( REN ) de  face, trois quarts
// face... », then « Oui, redessine-la » (journal Passe PR15). On hero-x2-v4 the same leg was in front in 8 frames of 8 (three-quarter front), 7 (front) and 6 (three-quarter back).
// - Kept from hero-x2-v4, texel for texel (read from its approved export, SHA-256 checked against its provenance pack): its palette, its five standing views, its profile and
//   back runs, but one frame of the back run (below). Its height, its feet's row and its ground speed (the profile run's slide, 14 texels a frame) are therefore the same.
// - New: 24 bodies drawn by the image tool on a posed mannequin of Ren's own proportions (two NON-CANONICAL sheets, ren-course-2026-12-28-*), frames 0-3 one half of the run
//   (his LEFT foot lands, the body over it, the push, the flight), frames 4-7 the other half: the other leg and the other arm. Each is reconstructed at one pitch a facing (the one
//   that gives the body the height from chin to sole the run needs), its drawn head taken off and Ren's approved standing head laid in its place, always the same: neither his
//   face nor his size changes in the run (hero-f-x2-v1's method, journal Passe PR13).
// Deterministic: `node tools/art-lab/build-character.mjs art-lab/characters/rigs/hero-x2-v5.rig.mjs` (about 20 s).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import * as R from '../../../tools/art-lab/rig-engine.mjs';
import * as V4 from './hero-x2-v4.rig.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const id = 'hero-x2-v5';
const SRC = 'art-lab/characters/reference/sources', V4PACK = 'art-lab/characters/provenance/hero-x2-v4', V4OUT = 'art-lab/characters/exports/hero-x2-v4';
/** the standing views as hero-x2-v4 makes them (its own source and preparation) */
export const source = V4.source;
export const prepare = V4.prepare;

// ---- hero-x2-v4's frames, read from its approved export: a changed file is refused (text hashed with LF line endings, as the packs do)
function v4Frames() {
  const files = JSON.parse(fs.readFileSync(path.join(ROOT, V4PACK, 'PROVENANCE.json'), 'utf8')).files;
  for (const rel of [`${V4OUT}.png`, `${V4OUT}.json`, 'art-lab/characters/rigs/hero-x2-v4.rig.mjs']) {
    let b = fs.readFileSync(path.join(ROOT, rel)); if (!rel.endsWith('.png')) b = Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
    const got = crypto.createHash('sha256').update(b).digest('hex'); if (got !== files[rel]) throw new Error(`${rel}: SHA-256 ${got}, hero-x2-v4's provenance pack records ${files[rel]}`);
  }
  const im = R.load(path.join(ROOT, `${V4OUT}.png`)), j = JSON.parse(fs.readFileSync(path.join(ROOT, `${V4OUT}.json`), 'utf8')), out = {};
  for (const t of j.meta.frameTags) for (let i = t.from; i <= t.to; i++) { const f = j.frames[i].frame, o = R.blank(); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = R.get(im, f.x + x, f.y + y); if (c) R.put(o, x, y, c); } out[`${t.name}.${i - t.from}`] = o; }
  return out;
}
export const OLD = v4Frames();
const PAL = R.paletteOf(...Object.values(OLD));

// ---- colours by family (OKLab), on the pinned palette
const memo = new Map();
/** a colour's family: the cloak's blue, the warm browns / skin / gold, the sheet's grey, the dark neutrals */
export const fam = (c) => { const k = c.join(','); if (!memo.has(k)) { const [L, a, b] = R.oklab(c), C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180) / Math.PI; memo.set(k, C > 0.03 && h < -60 ? 'blue' : C > 0.032 && h > 15 && h < 75 ? 'warm' : C < 0.012 && L > 0.42 && L < 0.66 ? 'grey' : 'dark'); } return memo.get(k); };
const is = (im, x, y, f) => { const c = R.get(im, x, y); return !!c && fam(c) === f; };

// ---- cleaning of a reconstructed figure
/** 4-connected islands of fewer than `min` texels taken away */
function despeckle(im, min) {
  const o = R.clone(im), seen = new Uint8Array(im.W * im.H);
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) {
    if (seen[y * im.W + x] || !R.opaque(im, x, y)) continue;
    const comp = [], st = [[x, y]]; seen[y * im.W + x] = 1;
    while (st.length) { const [a, b] = st.pop(); comp.push([a, b]); for (const [p, q] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (p >= 0 && q >= 0 && p < im.W && q < im.H && !seen[q * im.W + p] && R.opaque(im, p, q)) { seen[q * im.W + p] = 1; st.push([p, q]); } }
    if (comp.length < min) for (const [a, b] of comp) R.put(o, a, b, null);
  }
  return o;
}
/** the sheet's grey ground blended into the figure's border cells: neutral edge texels peeled twice */
function dehalo(v) {
  let o = R.clone(v);
  for (let pass = 0; pass < 2; pass++) {
    const n = R.clone(o);
    for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) { const c = R.get(o, x, y); if (!c || fam(c) !== 'grey') continue; if (R.opaque(o, x + 1, y) && R.opaque(o, x - 1, y) && R.opaque(o, x, y + 1) && R.opaque(o, x, y - 1)) continue; R.put(n, x, y, null); }
    o = n;
  }
  return o;
}

/** the ground's greys left after the peeling (the palette holds a few, from hero-x2-v4's own edges): on the cloak the cloak's dark edge, elsewhere the trousers' warm greys */
const GREYS = { '78,80,78': '#4e4443', '93,92,91': '#604c49', '102,104,103': '#604c49', '111,113,112': '#604c49', '135,136,134': '#7d5e57' }, CLOAK_EDGE = '#23263f';
function warm(im) {
  return R.recolour(im, (c, x, y) => { const g = GREYS[c.join(',')]; if (!g) return c; const cloak = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => is(im, x + u, y + v, 'blue')).length; return R.hex(cloak >= 1 ? CLOAK_EDGE : g); });
}

/** light greys left on the outline of a boot or a glove (a sole's edge): the darkest leather touching them */
function leather(im) {
  const o = R.clone(im), N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) {
    const c = R.get(im, x, y); if (!c || !N8.slice(0, 4).some(([u, v]) => !R.opaque(im, x + u, y + v))) continue;
    const [L, a, b] = R.oklab(c); if (Math.hypot(a, b) > 0.022 || L < 0.3) continue;
    const near = N8.map(([u, v]) => R.get(im, x + u, y + v)).filter(Boolean), brown = near.filter((p) => { const [l, p1, p2] = R.oklab(p); return Math.hypot(p1, p2) > 0.022 && p1 > 0; });
    if (brown.length * 2 > near.length) R.put(o, x, y, brown.sort((p, q) => R.oklab(p)[0] - R.oklab(q)[0])[0]);
  }
  return o;
}

/** pinholes: ground seen through 1 to 3 enclosed texels, closed with the darkest colour round them; a wider gap (to 12) between the jaw and the hood takes the hood's own dark lining */
function pinholes(im) {
  const o = R.clone(im), seen = new Uint8Array(im.W * im.H), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y0 = 0; y0 < im.H; y0++) for (let x0 = 0; x0 < im.W; x0++) {
    if (seen[y0 * im.W + x0] || R.opaque(im, x0, y0)) continue;
    const q = [[x0, y0]]; seen[y0 * im.W + x0] = 1; let dark = null;
    for (let h = 0; h < q.length; h++) for (const [u, v] of N4) { const x = q[h][0] + u, y = q[h][1] + v; if (x < 0 || y < 0 || x >= im.W || y >= im.H) continue; const c = R.get(im, x, y); if (c) { if (!dark || R.oklab(c)[0] < R.oklab(dark)[0]) dark = c; } else if (!seen[y * im.W + x]) { seen[y * im.W + x] = 1; q.push([x, y]); } }
    const hood = q.length > 3 && q.length <= 12 && q.some(([x, y]) => N4.some(([u, v]) => is(im, x + u, y + v, 'blue')));
    if ((q.length <= 3 && dark) || hood) for (const [x, y] of q) R.put(o, x, y, hood ? R.hex(CLOAK_EDGE) : dark);
  }
  return o;
}

// ---- the drawn bodies: two generated sheets (SHA-256 checked before use); per facing the eight figures in the order of the run, each with its box and its chin in sheet pixels
// (measured: the approved standing head fitted on the drawn one), and the pitch of the facing
const SHEETS = {
  a2: { path: `${SRC}/ren-course-2026-12-28-a2.png`, sha256: 'de1f159ab411ce2f6091d3823ce75c408247224819454705728f4e08ebfdeca8' },
  b2: { path: `${SRC}/ren-course-2026-12-28-b2.png`, sha256: '832c03eb890d119c122b9726d71357ea50bb99166dd5dc04034edc5c37e9fda3' },
};
const RUNS = {
  down: { sheet: 'b2', pitch: 3.45, figs: [['17,115,211,391', 110, 203], ['277,118,478,392', 369, 208], ['544,111,741,383', 637, 200], ['801,110,991,392', 887, 198], ['13,569,204,848', 110, 658], ['266,571,464,846', 371, 660], ['540,567,731,841', 637, 657], ['791,564,983,838', 888, 653]] },
  downSide: { sheet: 'a2', pitch: 3.5, figs: [['51,73,221,350', 101, 154], ['314,73,478,347', 358, 154], ['564,73,730,340', 612, 153], ['802,69,986,341', 871, 148], ['38,453,212,724', 100, 532], ['318,450,474,723', 357, 529], ['565,450,730,715', 615, 530], ['823,449,992,723', 874, 528]] },
  upSide: { sheet: 'a2', pitch: 3.45, figs: [['49,821,222,1081', 104, 903], ['316,822,480,1092', 361, 903], ['563,818,735,1099', 610, 900], ['815,817,982,1088', 863, 899], ['53,1190,227,1450', 106, 1271], ['322,1192,483,1466', 362, 1274], ['577,1192,735,1472', 613, 1275], ['813,1192,985,1463', 865, 1275]] },
};
/** a figure is reconstructed in a canvas larger than the frame, its lowest texel on row SOLE, its middle on column MID */
const CW = 96, CH = 128, SOLE = 120, MID = 48, CLOSE = 112;

/** a generated sheet's figures: the 8-connected pieces of its foreground, keyed by box */
function figures(key) {
  const s = SHEETS[key], file = path.join(ROOT, s.path), got = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (got !== s.sha256) throw new Error(`${s.path}: SHA-256 ${got}, the rig expects ${s.sha256}`);
  const im = R.load(file), { W, H, px } = im;
  const bg = [0, 1, 2].map((k) => { const v = []; for (let x = 0; x < W; x += 5) v.push(px[x * 4 + k], px[((H - 1) * W + x) * 4 + k]); return v.sort((a, b) => a - b)[v.length >> 1]; });
  const fg = (i) => Math.max(Math.abs(px[i * 4] - bg[0]), Math.abs(px[i * 4 + 1] - bg[1]), Math.abs(px[i * 4 + 2] - bg[2])) > 24;
  const lab = new Int32Array(W * H).fill(-1), boxes = new Map();
  for (let s0 = 0, n = 0; s0 < W * H; s0++) {
    if (lab[s0] >= 0 || !fg(s0)) continue;
    const q = [s0]; lab[s0] = n; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % W, y = (i - x) / W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; if (lab[j] < 0 && fg(j)) { lab[j] = n; q.push(j); } }
    }
    if (q.length >= 4000) boxes.set([x0, y0, x1, y1].join(','), n);
    n++;
  }
  return { im, bg, lab, boxes };
}
/** every colour replaced by the nearest (OKLab) colour of the palette */
function toPalette(im) {
  const P = PAL.map((c) => [c, R.oklab(c)]), m = new Map();
  return R.recolour(im, (c) => { const k = c.join(','); if (!m.has(k)) { const o = R.oklab(c); let best = null, bd = 1e9; for (const [p, q] of P) { const d = (q[0] - o[0]) ** 2 + (q[1] - o[1]) ** 2 + (q[2] - o[2]) ** 2; if (d < bd) { bd = d; best = p; } } m.set(k, best); } return m.get(k); });
}
/** every drawn figure alone on its sheet, reconstructed on its grid at its facing's pitch, on the palette; its chin in canvas texels */
async function reconstructAll() {
  const run = promisify(execFile), sheets = Object.fromEntries(Object.keys(SHEETS).map((k) => [k, figures(k)]));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `artlab-${id}-`)), out = {}, jobs = Object.entries(RUNS).flatMap(([dir, r]) => r.figs.map((_, i) => [dir, i]));
  const one = async (dir, i) => {
    const { sheet, pitch, figs } = RUNS[dir], [b, cx, cy] = figs[i], F = sheets[sheet], comp = F.boxes.get(b), { W, H } = F.im, name = `${dir}-${i}`;
    if (comp === undefined) throw new Error(`${name}: no figure with the box ${b}`);
    const m = R.clone(F.im); for (let k = 0; k < W * H; k++) { const l = F.lab[k]; if (l >= 0 && l !== comp) for (let c = 0; c < 3; c++) m.px[k * 4 + c] = F.bg[c]; }
    const [x0, y0, x1, y1] = b.split(',').map(Number), f = path.join(tmp, `${name}.png`), pre = path.join(tmp, name); R.save(f, m);
    await run(process.execPath, [path.join(ROOT, 'tools/art-lab/reconstruct-grid.mjs'), f, [x0 - 3, y0 - 3, x1 + 3, y1 + 3].join(','), String(pitch), String(CW), String(CH), String(SOLE), pre, 'full', '--holes', '--no-shadow', `--closing-from=${CLOSE}`]);
    const rep = JSON.parse(fs.readFileSync(`${pre}.json`, 'utf8')); if (rep.clipped) throw new Error(`${name}: ${rep.clipped} cells clipped`);
    out[name] = { im: toPalette(R.load(`${pre}-full.png`)), chin: [MID + (cx - (x0 + x1 + 1) / 2) / pitch, SOLE + 0.5 - (y1 - cy) / pitch] };
  };
  try { await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await one(...jobs.shift()); })); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}
export const RAW = await reconstructAll();

// ---- his approved head, one per facing, cut out of the standing view and laid on the eight drawn bodies: the image tool draws a running head a sixth too small for its body and
// never twice the same; the same head keeps his size and his face. `chin` the texel under the mouth, the one measured on the drawn figures
const HEAD = {
  down: { mask: R.or(R.rect(16, 4, 49, 29), R.rect(26, 30, 37, 32)), chin: [31, 32] },
  downSide: { mask: R.or(R.rect(16, 4, 50, 28), R.rect(26, 29, 36, 31)), chin: [29, 31] },
  upSide: { mask: R.or(R.rect(16, 4, 48, 27), R.rect(23, 28, 29, 30)), chin: [26, 30] },
};
/** a drawn body without the head drawn on it; what it hid of the hood takes the hood's nearest colour in its row */
function headless({ im, chin }) {
  const cy = Math.floor(chin[1]), cx = Math.round(chin[0]), gone = R.cut(im, (x, y) => y <= cy && Math.abs(x - cx) < 24 && !is(im, x, y, 'blue')), o = R.erase(im, (x, y) => R.opaque(gone, x, y));
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) {
    if (!R.opaque(gone, x, y)) continue;
    let l = null, r = null; for (let k = 1; k <= 22 && !l; k++) if (is(o, x - k, y, 'blue')) l = [k, R.get(o, x - k, y)]; for (let k = 1; k <= 22 && !r; k++) if (is(o, x + k, y, 'blue')) r = [k, R.get(o, x + k, y)];
    R.put(gone, x, y, l && r ? (l[0] <= r[0] ? l : r)[1] : null);
  }
  return R.over(o, gone);
}
/** rows y >= y1 stay, rows above y0 move by `d` (down when positive), the rows between are resampled */
function squeeze(im, y0, y1, d) {
  if (!d) return im; const o = R.blank(im.W, im.H);
  for (let y = 0; y < im.H; y++) { const sy = y >= y1 ? y : y < y0 + d ? y - d : Math.round(y0 + ((y - y0 - d) * (y1 - y0)) / (y1 - y0 - d)); for (let x = 0; x < im.W; x++) { const c = R.get(im, x, sy); if (c) R.put(o, x, y, c); } }
  return o;
}
/** where each facing's run stands: the chin's column; its row and the row of the lowest texel at each frame of a half (the foot lands, the body's lowest point, the push, the
 *  flight); the rows of the trousers the height is taken from;
 *  `lean`: the columns the lowest texel moves by, nothing at the hips, so that the standing foot goes back by about what the ground does on screen (tools/hero-foot.mjs) */
export const PLACE = {
  down: { col: 31, tuck: 2, chin: [36, 37, 35, 34], sole: [90, 89, 87, 88], band: [66, 76] },
  downSide: { col: 24, chin: [35, 36, 34, 33], sole: [90, 89, 86, 88], band: [66, 76], lean: [1, 0, -3, 0, 1, 0, -3, 0] },
  upSide: { col: 23, chin: [33, 34, 33, 32], sole: [86, 89, 90, 87], band: [68, 76], lean: [2, 0, -2, 0, 2, 0, -2, 0] },
};
/** the front run's last figure was drawn as a second push (its knee still up): it takes, under the belt, the legs of the other half's flight, mirrored; the boots and the tunic's
 *  two sides are alike, the arms, the straps and the cloak stay its own */
const LEGS = { 'down-7': { from: 3, belt: 56, half: 13 } };
/** the cloak's two tips drawn in by `n` columns: the columns `at` to `at` + n - 1 away from the chin leave on each side (the front run is wider than the frame) */
function tuck(im, col, at, n) { return n ? R.over(R.cut(im, (x) => Math.abs(x - col) < at), R.shift(R.cut(im, (x) => x - col >= at + n), -n, 0), R.shift(R.cut(im, (x) => col - x >= at + n), n, 0)) : im; }
/** the rows under `y0` slide sideways, by `n` at the row `y1`, in step */
function sheared(im, n, y0, y1) { const o = R.blank(im.W, im.H); for (let y = 0; y < im.H; y++) { const s = y <= y0 ? 0 : Math.round((n * (y - y0)) / (y1 - y0)); for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (c && x + s >= 0 && x + s < im.W) R.put(o, x + s, y, c); } } return o; }
function toFrame(im, dx, dy, what) { const o = R.blank(); for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (!c) continue; const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X >= R.FW - 1 || Y >= R.FH - 1) throw new Error(`${what}: a texel falls out of the frame (${X}, ${Y})`); R.put(o, X, Y, c); } return o; }
function body(dir, i, raw, info) {
  const P = PLACE[dir], t = i % 4, src = raw[`${dir}-${i}`], chinRow = P.chin[t], dy = P.sole[t] - SOLE, dx = P.col - Math.round(src.chin[0]), d = chinRow - (Math.round(src.chin[1]) + dy);
  if (info) info.push({ dir, i, d });
  const o = toFrame(tuck(squeeze(headless({ ...src, im: leather(warm(despeckle(dehalo(src.im), 6))) }), P.band[0] - dy, P.band[1] - dy, d), Math.round(src.chin[0]), 22, P.tuck ?? 0), dx, dy, `${dir} ${i}`), L = LEGS[`${dir}-${i}`];
  const lean = P.lean?.[i] ?? 0, from = 64, set = lean ? sheared(o, lean, from, P.sole[t]) : o;
  if (!L) return set;
  const low = (im) => (x, y) => y >= L.belt && Math.abs(x - P.col) <= L.half && !is(im, x, y, 'blue'), other = R.shift(R.mirror(body(dir, L.from, raw)), 2 * P.col - (R.FW - 1), 0);
  return R.over(R.erase(o, low(o)), R.cut(other, low(other)));
}
/** the cloak of the front and three-quarter front runs: the drawn one is thin (dyed ivory its tips looked like blades), so what flies of it leaves and the wings of hero-x2-v4's own
 *  cloak are hung from his shoulders behind the new body: `dx`, and by frame `dy`, the offsets that bring a wing's top on the shoulder; the lining is closed down to one hem.
 *  Three-quarter front: hero-x2-v4's eight frames in order; front: its first four, both sides, then the same mirrored */
const WING = {
  cloth: '#3b436b', lining: ['#1a1b2d', '#23263f', '#2b304f'],
  downSide: { right: { dx: -3, dy: [7, 10, 10, 7, 11, 11, 8, 5] } },
  down: { right: { dx: 0, dy: [4, 5, 3, 2, 4, 5, 3, 2] }, left: { dx: 0, dy: [4, 5, 3, 2, 4, 5, 3, 2] } },
}, WING_FROM = 38;
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], same = (a, b) => !!a && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
/** the cloak of an approved frame right of the column `from`: its blue in one piece, its hem on the ground's side, the light rim it closes in */
export function wing(src) {
  let w = R.cut(src, (x, y) => x >= WING_FROM && y >= 26 && y < 74 && is(src, x, y, 'blue'));
  const grow = (rule) => { const n = R.clone(w); for (let y = 26; y < 74; y++) for (let x = WING_FROM; x < R.FW; x++) if (!R.opaque(w, x, y) && R.opaque(src, x, y) && rule(x, y)) R.put(n, x, y, R.get(src, x, y)); w = n; };
  const by = (x, y) => N8.filter(([u, v]) => R.opaque(w, x + u, y + v)).length;
  for (let k = 0; k < 2; k++) grow((x, y) => by(x, y) > 0 && N8.slice(0, 4).some(([u, v]) => !R.opaque(src, x + u, y + v)));
  w = despeckle(w, 20); for (let k = 0; k < 3; k++) grow((x, y) => x >= 44 && by(x, y) >= 5);
  return w;
}
/** the front's second half wears the first one's wings, mirrored: the two halves answer each other */
function cloaked(im, i, dir, side) {
  const src = dir === 'down' && i > 3 ? R.mirror(OLD[`walk-down.${i - 4}`]) : OLD[`walk-${dir}.${i}`], { dx, dy } = WING[dir][side];
  return side === 'left' ? R.mirror(cloakedRight(R.mirror(im), i, dir, dx, dy[i], R.mirror(src))) : cloakedRight(im, i, dir, dx, dy[i], src);
}
function cloakedRight(im, i, dir, dx, dy, old) {
  const t = i % 4, S = 43 + PLACE[dir].chin[t] - 35, W = R.shift(wing(old), dx, dy), at = (x, y) => y * R.FW + x;
  // the drawn tail: the blue reached from its tip, under the shoulder, then what is thinner than three texels beside it (its hem)
  let tip = null; for (let x = R.FW - 1; x > 40 && !tip; x--) for (let y = 50; y < 76 && !tip; y++) if (is(im, x, y, 'blue')) tip = [x, y];
  const tail = new Set([at(...tip)]), q = [tip];
  for (let h = 0; h < q.length; h++) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const x = q[h][0] + u, y = q[h][1] + v; if (y >= S && x > 36 && !tail.has(at(x, y)) && is(im, x, y, 'blue')) { tail.add(at(x, y)); q.push([x, y]); } }
  let o = R.erase(im, (x, y) => tail.has(at(x, y)));
  const beside = (x, y) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (tail.has(at(x + u, y + v))) return true; return false; };
  const thick = (x, y) => { for (let v = -2; v <= 0; v++) for (let u = -2; u <= 0; u++) if ([0, 1, 2, 3, 4, 5, 6, 7, 8].every((k) => R.opaque(o, x + u + (k % 3), y + v + ((k / 3) | 0)))) return true; return false; };
  for (let k = 0; k < 3; k++) { const n = R.clone(o); for (let y = S; y < 76; y++) for (let x = 38; x < R.FW; x++) if (R.opaque(o, x, y) && beside(x, y) && !thick(x, y)) R.put(n, x, y, null); o = n; }
  // where a sleeve hid the cloth in hero-x2-v4 the wing starts lower than the shoulder: the outer cloth goes on from the one to the other, a little round
  { const out = (m, y) => { let r = -1; for (let x = 38; x < R.FW; x++) if (is(m, x, y, 'blue')) r = x; return r; };
    const a = S - 4; let tipRow = 0; for (let y = 0; y < R.FH; y++) if (out(W, y) > out(W, tipRow)) tipRow = y;
    let b = tipRow; while (b > a + 1 && out(W, b - 1) >= 0 && out(W, b) - out(W, b - 1) <= 2 && out(W, b - 1) > out(o, a) - 2) b--;
    const xa = out(o, a), xb = out(W, b), [rim, lit, mid] = ['#2b304f', '#434d78', '#3b436b'].map(R.hex);
    for (let y = a; y < b; y++) { const u = (y - a) / (b - a), r = Math.round(xa + (xb - xa) * u + 1.4 * Math.sin(Math.PI * u)); for (let k = 0; k < 5; k++) { const x = r - k; if (x > 38 && !is(W, x, y, 'blue') && x > out(o, y)) R.put(W, x, y, k === 0 ? rim : k < 3 ? lit : mid); } for (let x = r + 1; x < R.FW; x++) if (y < b - 1) R.put(W, x, y, null); } }
  // the lining: from the body to the wing's outer cloth, down to a hem that rises toward the body; two folds that travel with the frames
  let low = 0; for (let y = 0; y < R.FH; y++) for (let x = 50; x < R.FW; x++) if (is(W, x, y, 'blue')) low = y;
  const hem = (x) => Math.round(low - 1 - (55 - Math.min(55, x)) * 0.32 + 1.3 * Math.sin((x + i * 2.5) * 0.95)), [edge, dark, fold] = WING.lining.map(R.hex), light = (c) => R.oklab(c)[0] > 0.34;
  const g = R.blank(), first = (y) => { let b = -1; for (let x = 30; x < 60; x++) if (R.opaque(o, x, y)) b = x; return b; };
  for (let y = S - 6; y < 82; y++) {
    const b = first(y); if (b < 0) continue;
    // the outer cloth of the row: the first lit blue right of the body, or the wing's first texel
    let w = -1; for (let x = Math.max(b + 1, 38); x < R.FW && w < 0; x++) if (R.opaque(W, x, y) && (y < S + 3 || light(R.get(W, x, y)))) w = x; if (w < 0) for (let x = R.FW - 1; x > b; x--) if (R.opaque(W, x, y)) { w = x; break; }
    for (let x = b + 1; x < w; x++) { if (y > hem(x)) { if (x < 52) R.put(W, x, y, null); continue; } if (is(W, x, y, 'blue') && y < hem(x)) continue; R.put(g, x, y, y < S + 1 ? R.hex(WING.cloth) : y === hem(x) ? edge : (((x - y * 0.45 + i * 1.7) % 6) + 6) % 6 < 1.6 ? fold : dark); }
  }
  // hero-x2-v4's own blacks on that wing take the cloak's darkest blue, and a slit under the hem is closed
  let c = R.recolour(R.over(W, g), (p) => (fam(p) === 'dark' && R.oklab(p)[0] < 0.3 ? edge : p));
  // inside the lining no texel of that darkest blue (dyed ivory it is a black stain), nor of the hem's thread lost among the blue
  { const n = R.clone(c), all = R.over(c, o), lone = (x, y) => N8.filter(([u, v]) => is(c, x + u, y + v, 'blue')).length, inside = (x, y) => N8.slice(0, 4).every(([u, v]) => R.opaque(all, x + u, y + v)); for (let y = S; y < 82; y++) for (let x = 38; x < R.FW; x++) if (R.opaque(c, x, y) && (same(R.get(c, x, y), edge) ? inside(x, y) : !is(c, x, y, 'blue') && lone(x, y) >= 6)) R.put(n, x, y, dark); c = n; }
  { const n = R.clone(c); for (let x = 38; x < 60; x++) for (let y = S; y < 82; y++) if (!R.opaque(c, x, y) && [1, 2].some((k) => R.opaque(c, x, y - k)) && [1, 2].some((k) => R.opaque(c, x, y + k))) R.put(n, x, y, dark); c = n; }
  return despeckle(R.over(c, o), 12);
}
export function runFrame(dir, i, raw = RAW, info = null) {
  const P = PLACE[dir], H = HEAD[dir], idle = OLD[`idle-${dir}.0`];
  const head = R.shift(R.cut(idle, (x, y) => H.mask(x, y) && !is(idle, x, y, 'blue')), P.col - H.chin[0], P.chin[i % 4] - H.chin[1]);
  const o = pinholes(despeckle(R.over(body(dir, i, raw, info), head), 4));
  return WING[dir] ? pinholes(Object.keys(WING[dir]).reduce((c, side) => cloaked(c, i, dir, side), o)) : o;
}
/** the back run's second frame stood on the wrong foot (the left one, between two frames on the right): its body is the sixth frame's, mirrored, under its own head. The operator, 2026-12-29:
 *  « Oui, corriger aussi le dos » (sheet C2, journal Passe PR15) */
const BACK = { frame: 1, from: 5, neck: 27 };
function backFrame() {
  const own = OLD[`walk-up.${BACK.frame}`], other = OLD[`walk-up.${BACK.from}`], o = R.cut(own, (x, y) => y < BACK.neck);
  for (let y = BACK.neck; y < other.H; y++) for (let x = 0; x < other.W; x++) { const c = R.get(other, x, y); if (c) R.put(o, other.W - 1 - x, y, c); }
  return o;
}
export const DIRS5 = V4.DIRS5;
export function frames(V, raw = RAW, info = null) {
  for (const d of DIRS5) for (let k = 0; k < V[d].px.length; k++) if (V[d].px[k] !== OLD[`idle-${d}.0`].px[k]) throw new Error(`idle-${d}: the standing view is not hero-x2-v4's`);
  return DIRS5.flatMap((dir) => [...[0, 1, 2, 3].map((i) => ({ anim: 'idle', dir, i, im: OLD[`idle-${dir}.${i}`] })), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ anim: 'walk', dir, i, im: RUNS[dir] ? runFrame(dir, i, raw, info) : dir === 'up' && i === BACK.frame ? backFrame() : OLD[`walk-${dir}.${i}`] }))]);
}
