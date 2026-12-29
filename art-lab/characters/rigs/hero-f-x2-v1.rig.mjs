// Rig of hero-f-x2-v1 (candidate, not approved): the town sheet of Ren's SECOND SILHOUETTE, « L'aventurière », on the exact model of
// hero-x2-v4 (60 frames of 64 x 96, feet on row 90, idle 4 and walk 8 in five facings, a stride of 14 texels a frame, his palette pinned).
// The operator, word for word (journal Passes PR10 / PR11): S2 « B · L'aventurière », « mais les coupes de cheveux ne sont pas bons je
// trouve.... il faut optimiser le rendu et peut etre s'assurer que notre silhouette femme ne rend pas le personnage plus grand que notre 1er
// silhouette... bref faisons faisons preuve de travail impeccable »; P2 « Garder, avec ces deux corrections » (the belt two texels lower).
// - Standing: the five figures of the design sheet he approved (ren-silhouette-2026-12-28-b2, second row), reconstructed on their grid,
//   cleaned, the belt lowered (`lowerBelt`), two texels of mouth put by eye.
// - Running: eight bodies a facing drawn by the image tool on Ren's own strides (three NON-CANONICAL sheets, ren-silhouette-ville-2026-12-28-
//   *), each reconstructed at the pitch that gives the body HIS height from chin to sole. Their heads are taken off and the approved standing
//   head is laid in their place, always the same: her size and her face never change in the run. The ponytail starts at the head's ring and
//   carries a slow wave (the hanging one of the standing view from the front and the back, a drawn streaming one in the other facings).
// - The body rises and falls by `PLACE.chin`, the same two halves; the standing foot is leaned to slide 14 texels a frame in profile.
// Deterministic: `node tools/art-lab/build-character.mjs art-lab/characters/rigs/hero-f-x2-v1.rig.mjs` (about 30 s).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import * as R from '../../../tools/art-lab/rig-engine.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const id = 'hero-f-x2-v1';
const SRC = 'art-lab/characters/reference/sources';
export const source = {
  sheet: `${SRC}/ren-silhouette-2026-12-28-b2.png`, pitch: 3.4,
  views: { down: '86,130,255,421', downSide: '385,131,541,421', side: '688,131,807,421', upSide: '975,131,1113,421', up: '1272,130,1436,421' },
  palette: { from: 'art-lab/characters/exports/hero-x2-v4.png' },
  options: { holes: true, noShadow: true, closingFrom: 48 },
};

// ---- colours by family (OKLab), on the pinned palette
const lab = (c) => { const [L, a, b] = R.oklab(c); return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180) / Math.PI }; };
const memo = new Map();
/** a colour's family: the cloak's blue, the warm browns / skin / gold, the sheet's grey, the dark neutrals */
export const fam = (c) => { const k = c.join(','); if (!memo.has(k)) { const { L, C, h } = lab(c); memo.set(k, C > 0.03 && h < -60 ? 'blue' : C > 0.032 && h > 15 && h < 75 ? 'warm' : C < 0.012 && L > 0.42 && L < 0.66 ? 'grey' : 'dark'); } return memo.get(k); };
const is = (im, x, y, f) => { const c = R.get(im, x, y); return !!c && fam(c) === f; };

// ---- cleaning of a reconstructed figure
/** 4-connected islands of fewer than `min` texels taken away */
export function despeckle(im, min) {
  const o = R.clone(im), seen = new Uint8Array(im.W * im.H);
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) {
    if (seen[y * im.W + x] || !R.opaque(im, x, y)) continue;
    const comp = [], st = [[x, y]]; seen[y * im.W + x] = 1;
    while (st.length) { const [a, b] = st.pop(); comp.push([a, b]); for (const [p, q] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (p >= 0 && q >= 0 && p < im.W && q < im.H && !seen[q * im.W + p] && R.opaque(im, p, q)) { seen[q * im.W + p] = 1; st.push([p, q]); } }
    if (comp.length < min) for (const [a, b] of comp) R.put(o, a, b, null);
  }
  return o;
}
/** the sheet's grey ground blended into the figure's border cells: neutral edge texels peeled twice. `keep(x, y)` protects a zone (the grey
 *  trousers' own edge) */
export function dehalo(v, keep = () => false) {
  let o = R.clone(v);
  for (let pass = 0; pass < 2; pass++) {
    const n = R.clone(o);
    for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
      const c = R.get(o, x, y); if (!c || fam(c) !== 'grey' || keep(x, y)) continue;
      if (R.opaque(o, x + 1, y) && R.opaque(o, x - 1, y) && R.opaque(o, x, y + 1) && R.opaque(o, x, y - 1)) continue;
      R.put(n, x, y, null);
    }
    o = n;
  }
  return o;
}
/** thin vertical strands below `from` (runs of 2 texels or more, one texel wide), then loose islands */
export function strands(v, from) {
  const o = R.clone(v);
  for (let x = 1; x < v.W - 1; x++) for (let y = from; y < v.H; y++) {
    if (!R.opaque(v, x, y) || R.opaque(v, x - 1, y) || R.opaque(v, x + 1, y)) continue;
    let e = y; while (e + 1 < v.H && R.opaque(v, x, e + 1) && !R.opaque(v, x - 1, e + 1) && !R.opaque(v, x + 1, e + 1)) e++;
    if (e > y) for (let k = y; k <= e; k++) R.put(o, x, k, null);
    y = e;
  }
  return despeckle(o, 6);
}

/** one-texel slits of the cloak and the trousers (rows `from` to `to`), filled with the darker neighbour */
function slits(v, from, to) {
  const o = R.clone(v);
  for (let y = from; y <= to; y++) for (let x = 1; x < v.W - 1; x++) { if (R.opaque(v, x, y) || !R.opaque(v, x - 1, y) || !R.opaque(v, x + 1, y)) continue; const a = R.get(v, x - 1, y), b = R.get(v, x + 1, y); R.put(o, x, y, R.oklab(a)[0] <= R.oklab(b)[0] ? a : b); }
  return o;
}

/** her belt two texels lower, at the height the operator approved: two rows added between the straps and the belt, two taken from the plain
 *  trousers under the tunic's hem; the same rows in the five views, so the total height, the head and the boots stay where they are */
const BELT = { add: [45, 47], drop: [70, 72] };
export function lowerBelt(v) {
  const o = R.blank(v.W, v.H), rows = [];
  for (let y = 0; y < v.H; y++) { if (BELT.drop.includes(y)) continue; rows.push(y); if (BELT.add.includes(y)) rows.push(y); }
  rows.forEach((sy, y) => { for (let x = 0; x < v.W; x++) { const c = R.get(v, x, sy); if (c) R.put(o, x, y, c); } });
  return o;
}
/** background seen in a pinhole between the hair, the hood and the shoulders (rows above 50, fewer than 14 texels): the hood's shadow */
export function pockets(im) {
  const o = R.clone(im), seen = new Uint8Array(im.W * im.H);
  for (let y0 = 0; y0 < 50; y0++) for (let x0 = 0; x0 < im.W; x0++) {
    if (seen[y0 * im.W + x0] || R.opaque(im, x0, y0)) continue;
    const q = [[x0, y0]]; seen[y0 * im.W + x0] = 1; let out = false;
    for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; for (const [p, r] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (p < 0 || r < 0 || p >= im.W || r >= im.H) { out = true; continue; } if (!seen[r * im.W + p] && !R.opaque(im, p, r)) { seen[r * im.W + p] = 1; q.push([p, r]); } } }
    if (!out && q.length < 14) for (const [x, y] of q) R.put(o, x, y, [26, 27, 45]);
  }
  return o;
}
/** the boots' middle on the anchor column */
function align(v) { let a = 99, b = -1; for (let y = 86; y <= 90; y++) for (let x = 0; x < v.W; x++) if (R.opaque(v, x, y)) { a = Math.min(a, x); b = Math.max(b, x); } return R.shift(v, 32 - Math.round((a + b) / 2), 0); }
/** texels put by eye per face: the mouth, two faint dots on the design, that the grid had turned into a pale patch; the irises' lit texels, one tone of brown in both
 *  eyes, and the eyelids under the fringe of the three-quarter view in the face's own light (the operator's note on V3: an orange iris and dark lids stood out on a
 *  dark skin); a stray light in the hair seen from behind */
const MOUTH = '#d19a71', SKIN = '#fcc89f', IRIS = '#84482f', LID = '#f6ad7a', LOCK = '#7b432e';
const FACE = {
  down: [{ x: 30, y: 29, c: MOUTH }, { x: 31, y: 29, c: MOUTH }, { x: 30, y: 30, c: SKIN }, { x: 31, y: 30, c: SKIN }, { x: 32, y: 30, c: SKIN }, { x: 27, y: 27, c: IRIS }, { x: 28, y: 27, c: IRIS }, { x: 34, y: 27, c: IRIS }, { x: 35, y: 27, c: IRIS }],
  downSide: [{ x: 28, y: 30, c: MOUTH }, { x: 29, y: 30, c: MOUTH }, { x: 25, y: 26, c: IRIS },
    ...[[24, 23], [25, 23], [24, 24], [26, 24], [31, 23]].map(([x, y]) => ({ x, y, c: LID })), ...[[25, 20], [26, 23], [30, 22], [31, 22], [32, 23]].map(([x, y]) => ({ x, y, c: LOCK }))],
  side: [{ x: 26, y: 27, c: IRIS }, { x: 27, y: 37, c: '#c2814d' }],
  upSide: [{ x: 24, y: 22, c: '#934f32' }],
};
export function prepare(dir, v) { return pockets(R.patch(align(lowerBelt(strands(dehalo(v), 60))), FACE[dir] ?? [])); }

// ---- the drawn runs: three generated sheets (SHA-256 checked before use); per facing the row's eight figures in the prompt's order (a foot
// lands, the body over it, the push, the flight; then the other foot), each with its box, its chin and its ponytail's ring in sheet pixels
// (measured: the approved standing head fitted on the drawn one), and the pitch that gives the BODY Ren's own height from chin to sole
const SHEETS = {
  a2: { path: `${SRC}/ren-silhouette-ville-2026-12-28-a2.png`, sha256: '34be59abd36149c796f005844a065e304d22f9ca2526744da732f7199abecade' },
  b2: { path: `${SRC}/ren-silhouette-ville-2026-12-28-b2.png`, sha256: 'b21b1a9088d43ea27f1ca0033e141254fefbdb56cff5987663c99b816d79cac4' },
  c2: { path: `${SRC}/ren-silhouette-ville-2026-12-28-c2.png`, sha256: '8abedf6e70815033a853f407ab13f6497e6e7fe16d00fa591117146e25b2feba' },
};
export const RUNS = {
  down: { sheet: 'a2', pitch: 3.41, figs: [['43,82,212,341', 123, 155, 154, 139], ['295,82,459,342', 371, 155, 402, 139], ['544,82,723,347', 634, 155, 664, 140], ['815,80,974,341', 892, 154, 923, 138], ['49,419,201,678', 125, 491, 155, 475], ['295,418,452,681', 371, 491, 401, 475], ['544,419,720,683', 633, 491, 663, 476], ['811,419,965,683', 889, 491, 919, 476]] },
  up: { sheet: 'a2', pitch: 3.35, figs: [['43,799,207,1065', 125, 866, 125, 861], ['310,801,465,1065', 372, 868, 372, 862], ['564,801,712,1065', 627, 868, 627, 862], ['824,799,965,1056', 887, 867, 887, 861], ['40,1144,200,1417', 124, 1212, 124, 1206], ['280,1146,430,1417', 369, 1214, 369, 1209], ['542,1146,690,1417', 630, 1216, 630, 1210], ['800,1143,946,1413', 886, 1211, 886, 1205]] },
  side: { sheet: 'c2', pitch: 3.46, tail: { fig: 4, pitch: 3.13 }, figs: [['27,92,220,348', 74, 169, 130, 155], ['309,92,470,345', 326, 169, 382, 155], ['553,93,716,348', 571, 169, 627, 155], ['813,92,988,342', 831, 170, 891, 155], ['33,469,219,727', 72, 546, 127, 532], ['310,471,478,728', 328, 549, 385, 535], ['557,471,719,730', 577, 548, 633, 534], ['812,469,968,723', 830, 546, 886, 532]] },
  // its seventh figure lost a leg and its fourth hides one: the third and the eighth, the same moments of the stride, take their place
  downSide: { sheet: 'b2', pitch: 3.23, order: [0, 1, 2, 7, 4, 5, 2, 7], tail: { fig: 0, pitch: 2.81 }, figs: [['52,81,228,329', 98, 151, 133, 139], ['301,82,468,329', 339, 151, 374, 139], ['544,81,722,327', 581, 151, 616, 139], ['796,81,975,330', 835, 151, 869, 138], ['55,422,227,671', 100, 493, 135, 481], ['301,424,471,678', 340, 494, 375, 482], ['546,422,720,676', 584, 493, 618, 481], ['797,423,977,673', 837, 493, 872, 481]] },
  upSide: { sheet: 'b2', pitch: 3.23, tail: { fig: 4, pitch: 2.72 }, figs: [['55,812,232,1056', 91, 875, 133, 867], ['308,809,477,1057', 334, 871, 375, 862], ['550,808,720,1056', 575, 873, 618, 864], ['805,808,975,1056', 831, 872, 874, 863], ['55,1154,232,1412', 89, 1218, 132, 1209], ['309,1151,482,1412', 337, 1213, 378, 1204], ['551,1151,718,1413', 574, 1213, 615, 1205], ['806,1149,976,1413', 833, 1215, 878, 1206]] },
};
/** a figure wider than the frame is reconstructed in a canvas of its own, its sole on row SOLE, its middle on column MID */
export const CW = 96, CH = 128, SOLE = 120, MID = 48;
/** the row from which the reconstruction closes short vertical gaps: the boots only (higher, it blackens what is seen between two legs) */
const CLOSE = 112;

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
function toPalette(im, pal) {
  const P = pal.map((c) => [c, R.oklab(c)]), m = new Map();
  return R.recolour(im, (c) => { const k = c.join(','); if (!m.has(k)) { const o = R.oklab(c); let best = null, bd = 1e9; for (const [p, q] of P) { const d = (q[0] - o[0]) ** 2 + (q[1] - o[1]) ** 2 + (q[2] - o[2]) ** 2; if (d < bd) { bd = d; best = p; } } m.set(k, best); } return m.get(k); });
}
/** every run figure alone on its sheet, reconstructed on its grid at the pitch asked; its chin and ring in canvas texels. `runs` other figures or pitches (hero-x2-v5 takes
 *  the three-quarter legs drawn here, at his own build) */
export async function reconstructAll(runs = RUNS) {
  const run = promisify(execFile), sheets = Object.fromEntries(Object.keys(SHEETS).map((k) => [k, figures(k)])), pal = R.paletteOf(R.load(path.join(ROOT, source.palette.from)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `artlab-${id}-`)), out = {}, jobs = [];
  const one = async (dir, i, pitch, name) => {
    const [b, cx, cy, rx, ry] = runs[dir].figs[i], F = sheets[runs[dir].sheet], comp = F.boxes.get(b), { W, H } = F.im;
    if (comp === undefined) throw new Error(`${dir} ${i}: no figure with the box ${b}`);
    const m = R.clone(F.im); for (let k = 0; k < W * H; k++) { const l = F.lab[k]; if (l >= 0 && l !== comp) for (let c = 0; c < 3; c++) m.px[k * 4 + c] = F.bg[c]; }
    const [x0, y0, x1, y1] = b.split(',').map(Number), f = path.join(tmp, `${name}.png`), pre = path.join(tmp, name); R.save(f, m);
    await run(process.execPath, [path.join(ROOT, 'tools/art-lab/reconstruct-grid.mjs'), f, [x0 - 3, y0 - 3, x1 + 3, y1 + 3].join(','), String(pitch), String(CW), String(CH), String(SOLE), pre, 'full', '--holes', '--no-shadow', `--closing-from=${CLOSE}`]);
    const rep = JSON.parse(fs.readFileSync(`${pre}.json`, 'utf8')); if (rep.clipped) throw new Error(`${name}: ${rep.clipped} cells clipped`);
    const at = (x, y) => [MID + (x - (x0 + x1 + 1) / 2) / pitch, SOLE + 0.5 - (y1 - y) / pitch];
    out[name] = { im: toPalette(R.load(`${pre}-full.png`), pal), chin: at(cx, cy), ring: at(rx, ry) };
  };
  for (const [dir, r] of Object.entries(runs)) { r.figs.forEach((_, i) => { if (!r.order || r.order.includes(i)) jobs.push([dir, i, r.pitch, `${dir}-${i}`]); }); if (r.tail) jobs.push([dir, r.tail.fig, r.tail.pitch, `tail-${dir}`]); }
  try { await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await one(...jobs.shift()); })); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}
export const RAW = await reconstructAll();

// ---- her approved head, one per facing, cut out of the standing view and laid on the eight drawn bodies: the image tool draws a running
// head a sixth too small for its body (which would make her taller than Ren) and never twice the same; the same head keeps her size and her face
const N = (x, y, c) => fam(c) !== 'blue';
const HEAD = {
  down: { mask: R.or(R.rect(18, 6, 48, 26), R.rect(22, 27, 41, 30), R.rect(22, 31, 25, 36), R.rect(27, 31, 36, 31), R.rect(37, 31, 40, 35)), chin: [31, 31], ring: [42, 26] },
  downSide: { mask: R.or(R.rect(18, 6, 48, 26), R.rect(21, 27, 42, 29), R.rect(22, 30, 39, 32), R.rect(22, 33, 25, 35), R.rect(35, 33, 37, 34)), chin: [30, 32], ring: [42, 28] },
  side: { mask: R.or(R.rect(18, 6, 48, 26), R.rect(22, 27, 43, 29), R.rect(23, 30, 36, 31), R.rect(28, 32, 31, 34)), chin: [27, 31], ring: [42, 27] },
  upSide: { mask: R.or(R.rect(18, 6, 48, 26), R.rect(22, 27, 42, 31), R.rect(26, 32, 30, 34)), chin: [27, 31], ring: [41, 28] },
  up: { mask: R.or(R.rect(17, 6, 45, 29), R.rect(19, 30, 25, 31), R.rect(37, 30, 42, 31)), chin: [32, 31], ring: [32, 28] },
};
const TAIL = { down: R.rect(41, 27, 52, 43), up: R.rect(25, 29, 39, 57) };
const pick = (im, m) => R.cut(im, (x, y) => { if (!m(x, y)) return false; const c = R.get(im, x, y); return !!c && N(x, y, c); });
/** the piece of `im` touching `seeds` through the texels `ok` accepts (8-connected) */
function flood(im, seeds, ok) {
  const o = R.blank(im.W, im.H), q = seeds.filter(([x, y]) => R.opaque(im, x, y) && ok(x, y)); for (const [x, y] of q) R.put(o, x, y, R.get(im, x, y));
  for (let h = 0; h < q.length; h++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = q[h][0] + dx, y = q[h][1] + dy; if (R.opaque(im, x, y) && !R.opaque(o, x, y) && ok(x, y)) { R.put(o, x, y, R.get(im, x, y)); q.push([x, y]); } }
  return o;
}
const all = (im, m) => { const l = []; for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) if (R.opaque(im, x, y) && m(x, y)) l.push([x, y]); return l; };

/** a drawn body without the head and the ponytail drawn on it; what they hid of the cloak takes the cloak's nearest colour in its row */
function headless(dir, { im, chin, ring }) {
  const [cx, cy] = chin.map(Math.floor), [rx, ry] = ring.map(Math.floor), warmDark = (x, y) => !is(im, x, y, 'blue');
  let gone = R.cut(im, (x, y) => y <= cy && warmDark(x, y));
  if (dir === 'down') gone = R.over(gone, flood(im, all(im, (x, y) => x >= cx + 8 && y <= cy && warmDark(x, y)), (x, y) => x >= cx + 8 && y <= cy + 9 && is(im, x, y, 'warm')));
  else if (dir === 'up') gone = R.over(gone, flood(im, all(im, (x, y) => Math.abs(x - rx) < 5 && y >= ry && y <= ry + 3 && is(im, x, y, 'warm')), (x, y) => Math.abs(x - rx) <= 10 && y <= ry + 26 && is(im, x, y, 'warm'))), gone = R.over(gone, R.cut(im, (x, y) => Math.abs(x - rx) <= 11 && y > cy && y <= ry + 27 && is(im, x, y, 'dark') && [-1, 0, 1].some((v) => [-1, 0, 1].some((u) => R.opaque(gone, x + u, y + v)))));
  else gone = R.over(gone, flood(im, all(im, (x, y) => x >= rx && y <= cy && warmDark(x, y)), (x, y) => x >= rx - 1 && y <= ry + 14 && warmDark(x, y)));
  const o = R.erase(im, (x, y) => R.opaque(gone, x, y));
  for (const [x, y] of all(gone, () => true)) {
    let l = null, r = null; for (let k = 1; k <= 16 && !l; k++) if (is(o, x - k, y, 'blue')) l = [k, R.get(o, x - k, y)]; for (let k = 1; k <= 16 && !r; k++) if (is(o, x + k, y, 'blue')) r = [k, R.get(o, x + k, y)];
    if (l && r) R.put(gone, x, y, (l[0] <= r[0] ? l : r)[1]); else R.put(gone, x, y, null);
  }
  return R.over(o, gone);
}

/** rows y >= y1 stay, rows above y0 move by `d` (down when positive), the rows between are resampled */
function squeeze(im, y0, y1, d) {
  if (!d) return im; const o = R.blank(im.W, im.H);
  for (let y = 0; y < im.H; y++) { const sy = y >= y1 ? y : y < y0 + d ? y - d : Math.round(y0 + ((y - y0 - d) * (y1 - y0)) / (y1 - y0 - d)); for (let x = 0; x < im.W; x++) { const c = R.get(im, x, sy); if (c) R.put(o, x, y, c); } }
  return o;
}
/** the bust `n` rows longer: the row above `at` repeated, the trousers (rows y0 to y1) shorter by as much */
function bust(im, at, n, y0, y1) { const low = squeeze(im, y0, y1, n); return n ? R.over(R.cut(im, (x, y) => y < at), R.cut(low, (x, y) => y >= at)) : im; }
/** the ponytail's wave, in columns (a streaming tail) or in rows (a hanging one): nothing at the ring, the most at the tip */
function wave(im, [rx, ry], along, amp, phase, len) {
  const o = R.blank(im.W, im.H);
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (!c) continue; const u = Math.min(1, Math.max(0, (along === 'x' ? x - rx : y - ry) / len)), d = Math.round(amp * u * Math.sin(2 * Math.PI * (phase - 0.3 * u))); R.put(o, along === 'x' ? x : x + d, along === 'x' ? y + d : y, c); }
  return o;
}

/** the standing leg leaned from the hip (row y0) so that its foot lands `amp` columns further: the leg is followed from the sole upwards, run by
 *  run; the raised leg keeps the small move of the row where it leaves the other one, the cloak does not move */
export function lean(im, y0, y1, amp) {
  if (!amp) return im;
  const b = R.bottom(im), at = (y) => (y < y0 ? 0 : y > y1 ? amp : Math.round((amp * (y - y0)) / (y1 - y0))), own = Array.from({ length: im.H }, () => new Uint8Array(im.W));
  const runs = (y) => { const l = []; let a = -1; for (let x = 0; x <= im.W; x++) { const on = x < im.W && R.opaque(im, x, y) && !is(im, x, y, 'blue'); if (on && a < 0) a = x; if (!on && a >= 0) { l.push([a, x - 1]); a = -1; } } return l; };
  let prev = runs(b).sort((p, q) => q[1] - q[0] - p[1] + p[0]).slice(0, 1), fork = y0, wide = 0;
  for (let y = b; y >= y0; y--) {
    const now = runs(y).filter(([p, q]) => prev.some(([u, v]) => p <= v + 1 && q >= u - 1)); if (!now.length) { fork = Math.max(fork, y); break; }
    const w = now.reduce((n, [p, q]) => n + q - p + 1, 0); if (y < y1 - 4 && w > wide + 5 && fork === y0) fork = y; wide = Math.max(w, y < y1 - 4 ? wide : 0);
    for (const [p, q] of now) for (let x = p; x <= q; x++) own[y][x] = 1; prev = now;
  }
  const o = R.blank(im.W, im.H), rest = at(fork);
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (!c || !!own[y][x] !== !!pass) continue; const d = y < y0 || fam(c) === 'blue' ? 0 : own[y][x] ? at(y) : Math.abs(at(y)) < Math.abs(rest) ? at(y) : rest; R.put(o, x + d, y, c); }
  return o;
}

/** where each facing's run stands: the chin's column, its row at each frame of a half cycle (the foot lands, the body's lowest point, the push,
 *  the flight), the rows the height is taken from (the trousers, or the cloak seen from behind), the rows added to the bust, the row the standing leg leans from, and the
 *  column where the planted foot touches the ground at each frame: 14 texels a frame in profile (the game's stride), 12 in a three-quarter view,
 *  half a step given or taken where the drawn boot rolls from the heel to the toe */
const PLACE = {
  down: { col: 31, chin: [35, 36, 35, 34], band: [62, 76], bust: 1 },
  up: { col: 32, chin: [32, 33, 32, 31], band: [50, 68] },
  downSide: { col: 19, chin: [35, 36, 35, 34], band: [62, 76], hip: 62, foot: [13, 24, 37, 37, 13, 26, 37, 37] },
  upSide: { col: 17, chin: [33, 34, 33, 32], band: [50, 66], hip: 68, foot: [13, 24, 37, 37, 13, 26, 37, 37] },
  side: { col: 17, chin: [39, 40, 39, 38], band: [62, 76], hip: 62, bust: 1, foot: [17, 29.5, 44.5, 44.5, 16.5, 31.5, 44.5, 44.5] },
};
const FLIGHT = 2;
/** the middle of the planted foot where it touches the ground: the figure's lowest row, as the game measures a stride (src/characters/Stride.ts) */
export const footX = (im) => { const b = R.bottom(im); let a = 1e9, c = -1; for (let x = 0; x < im.W; x++) if (R.opaque(im, x, b)) { a = Math.min(a, x); c = Math.max(c, x); } return (a + c) / 2; };
const span = (im) => { let a = im.W, b = -1; for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) if (R.opaque(im, x, y)) { a = Math.min(a, x); b = Math.max(b, x); } return [a, b]; };
function toFrame(im, dx, dy, what) { const o = R.blank(); for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (!c) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= R.FW || Y >= R.FH) throw new Error(`${what}: a texel falls out of the frame (${X}, ${Y})`); R.put(o, X, Y, c); } return o; }

export function runFrame(dir, i, V, raw = RAW, info = null) {
  const P = PLACE[dir], t = i % 4, src = raw[`${dir}-${RUNS[dir].order?.[i] ?? i}`], lift = t === 3 ? FLIGHT : 0, H = HEAD[dir], chinRow = P.chin[t];
  let body = headless(dir, { ...src, im: strands(dehalo(src.im), 92) });
  const dx = P.col - Math.round(src.chin[0]), dy = R.FOOT - SOLE - lift, d = chinRow - (Math.round(src.chin[1]) + dy);
  if (info) info.push({ dir, i, d });
  body = bust(squeeze(body, P.band[0] - dy, P.band[1] - dy, d), 48 - dy, P.bust ?? 0, P.band[0] - dy, P.band[1] - dy);
  if (P.foot) { const hip = P.hip - dy, want = P.foot[i] - dx, amp = Math.round(want - footX(body)); if (info) info[info.length - 1].amp = amp; body = lean(body, hip, SOLE - 8, amp); if (info) info[info.length - 1].foot = footX(body) + dx; }
  const head = R.shift(pick(V[dir], H.mask), P.col - H.chin[0], chinRow - H.chin[1]), ring = [H.ring[0] + P.col - H.chin[0], H.ring[1] + chinRow - H.chin[1]];
  let tail;
  if (TAIL[dir]) tail = wave(R.shift(pick(V[dir], TAIL[dir]), P.col - H.chin[0], chinRow - H.chin[1]), ring, 'y', dir === 'up' ? 2.4 : 1.3, i / 8, dir === 'up' ? 27 : 16);
  else { const T = raw[`tail-${dir}`], [rx, ry] = T.ring.map(Math.floor), im = dehalo(T.im), cutT = despeckle(flood(im, all(im, (x, y) => x >= rx + 2 && x <= rx + 8 && Math.abs(y - ry) < 5 && is(im, x, y, 'warm')), (x, y) => x > rx && y > ry - 8 && y < ry + 16 && !is(im, x, y, 'blue')), 6); tail = wave(toFrame(cutT, ring[0] - rx, ring[1] - ry, `${dir} ${i} tail`), ring, 'x', 2.2, i / 4, 22); }
  body = toFrame(body, dx, dy, `${dir} ${i}`);
  const im = dir === 'up' ? R.over(body, head, tail) : R.over(body, tail, head);
  if (info) Object.assign(info[info.length - 1], { span: span(im), tail });
  return pockets(slits(slits(despeckle(im, 4), 44, 78), 44, 78));
}
export const DIRS5 = ['down', 'downSide', 'side', 'upSide', 'up'];
export function frames(V, raw = RAW, info = null) {
  const out = [];
  for (const dir of DIRS5) {
    const [inhale, exhale] = R.breath(V[dir], 32, 35, 62);
    [R.clone(V[dir]), R.clone(V[dir]), inhale, exhale].forEach((im, i) => out.push({ anim: 'idle', dir, i, im }));
    for (let i = 0; i < 8; i++) out.push({ anim: 'walk', dir, i, im: runFrame(dir, i, V, raw, info) });
  }
  return out;
}
