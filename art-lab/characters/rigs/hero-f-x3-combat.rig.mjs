// Rig of hero-f-x3-combat (candidate, not approved): the DUEL sheet of Ren's SECOND SILHOUETTE, « L'aventurière », on the exact contract of
// hero-x3-combat (39 frames of 192 x 288, feet on row 270, the body axis on column 96, facing left, the same sixteen clips, his palette pinned).
// The operator, word for word (journal Passes PR10 / PR11): S2 « B · L'aventurière », « mais les coupes de cheveux ne sont pas bons je
// trouve.... il faut optimiser le rendu et peut etre s'assurer que notre silhouette femme ne rend pas le personnage plus grand que notre 1er
// silhouette... bref faisons faisons preuve de travail impeccable »; P2 « Garder, avec ces deux corrections » (the guard at Ren's height).
// - The guard and the thrust are the two figures of the design sheet he approved (ren-silhouette-2026-12-28-b2, second row).
// - The thirty other figures were drawn by the image tool on Ren's own duel figures, laid out at one scale (five NON-CANONICAL sheets,
//   ren-silhouette-duel-2026-12-29-*): the same pose, the same place, the same cloak, her head and her clothes.
// - Each figure is reconstructed at the pitch that lays her body on his in his own frame (`at`: where it falls in the cell, measured texel by texel
//   against his frame), so her feet, her hips and her push are his, and she is never taller than he is.
// - The generated blade is taken out whole, what it hid of the body is closed, and the blade is drawn again by the sheets' own rule (two texels of
//   steel and a dark edge, lib/combat.mjs `blade2`) along a pinned line: the same length and the same direction as his from her own crossguard.
//   node tools/art-lab/build-combat.mjs art-lab/characters/rigs/hero-f-x3-combat.rig.mjs [--check]
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import * as R from '../../../tools/art-lab/rig-engine.mjs';
import { FRAME, ROOT, blade2, breath, cornerIsBackground, despeckle, encaisse, growHead, grownBox, isolate } from './lib/combat.mjs';

export const id = 'hero-f-x3-combat';
export const frame = FRAME;
export const clips = { idle: 2, ready: 2, strike: 3, heavy: 4, skillOff: 4, skillDef: 3, skillSup: 3, block: 2, dodge: 2, hit: 2, recover: 2, ko: 3, victory: 2, charge: 2, chargeHi: 2, chargeGuard: 1 };
export const PALETTE = { path: 'art-lab/characters/exports/hero-x2-v4.png', sha256: '06a7fab7c90ee0d83b97477c3276710bb217161c2be32b12ab4143c338c603f1' };
const SRC = 'art-lab/characters/reference/sources';
export const SHEETS = {
  b2: { path: `${SRC}/ren-silhouette-2026-12-28-b2.png`, sha256: '196f3fb0953bfb980901fa60fafa08de5c183cc8acad9ac1b7b31e13673798c1' },
  A1: { path: `${SRC}/ren-silhouette-duel-2026-12-29-a1.png`, sha256: 'ed7f4ef3456b25246753f74e05684804126339c19cfafa8c169fb47c5c5188bb' },
  B1: { path: `${SRC}/ren-silhouette-duel-2026-12-29-b1.png`, sha256: '75cd9871851967e867f0a4551af94d5e2ea7f22d5e2e7b027df1fff1e9c4e8a2' },
  B2: { path: `${SRC}/ren-silhouette-duel-2026-12-29-b2.png`, sha256: '2a5cfe8af60bfa7656f162af851cbba8e4a8b9674ea54fea58b53f985b90ebf2' },
  C2: { path: `${SRC}/ren-silhouette-duel-2026-12-29-c2.png`, sha256: 'b12f960fa86c2afab7e34b4394d7848191968badb8b535e5d3e1cac68a5b3712' },
  D1: { path: `${SRC}/ren-silhouette-duel-2026-12-29-d1.png`, sha256: 'd6a1365c42a9de94bf038018a915c752f0e605286845e376ae2ca48840c6ad5c' },
};
/** the figures: sheet, box (sheet pixels), pitch, `at` (what is added to the 384-wide reconstruction's columns and rows to lay it on Ren's frame), `head` (the head's centre on the
 *  sheet, for the figures whose drawn head came out a tenth smaller than the approved guard's: grown on the sheet itself, chin kept) */
export const FIGURES = {
  ready: { sheet: 'b2', box: [66, 607, 412, 882], pitch: 2.35 },
  thrust: { sheet: 'b2', box: [508, 620, 929, 885], pitch: 2.36 },
  gather: { sheet: 'A1', box: [89, 242, 366, 477], pitch: 2.335 },
  raise: { sheet: 'A1', box: [451, 145, 697, 477], pitch: 2.301 },
  cleave: { sheet: 'A1', box: [790, 234, 1086, 477], pitch: 2.315 },
  through: { sheet: 'A1', box: [1166, 232, 1460, 477], pitch: 2.35 },
  chargeLow: { sheet: 'A1', box: [118, 700, 403, 917], pitch: 2.32 },
  chargeHigh: { sheet: 'A1', box: [540, 630, 779, 920], pitch: 2.27 },
  chargeGuard: { sheet: 'A1', box: [916, 660, 1068, 920], pitch: 2.295 },
  lungeBack: { sheet: 'B1', box: [116, 179, 354, 432], pitch: 2.18 },
  fall: { sheet: 'B1', box: [888, 170, 1105, 423], pitch: 2.27 },
  stunned: { sheet: 'B1', box: [1250, 174, 1391, 433], pitch: 2.25 },
  kneel: { sheet: 'B1', box: [60, 702, 387, 871], pitch: 2.29 },
  cry: { sheet: 'B1', box: [465, 606, 709, 871], pitch: 2.28 },
  hop: { sheet: 'B1', box: [781, 576, 1028, 848], pitch: 2.18 },
  surge: { sheet: 'B1', box: [1119, 626, 1433, 861], pitch: 2.225 },
  recoil: { sheet: 'B2', box: [497, 196, 765, 445], pitch: 2.315 },
  windup: { sheet: 'C2', box: [116, 187, 311, 468], pitch: 2.278, head: [217, 242] },
  cut: { sheet: 'C2', box: [430, 181, 793, 468], pitch: 2.255, head: [549, 238] },
  follow: { sheet: 'C2', box: [881, 249, 1119, 468], pitch: 2.36, head: [953, 285] },
  guard: { sheet: 'C2', box: [1255, 205, 1427, 468], pitch: 2.323, head: [1344, 241] },
  lungePrep: { sheet: 'C2', box: [73, 677, 420, 908], pitch: 2.285, head: [204, 713] },
  land: { sheet: 'C2', box: [509, 665, 774, 908], pitch: 2.243, head: [638, 701] },
  wardPrep: { sheet: 'C2', box: [886, 675, 1091, 908], pitch: 2.3, head: [981, 711] },
  ward: { sheet: 'C2', box: [1198, 655, 1446, 908], pitch: 2.243, head: [1317, 710] },
  wardBack: { sheet: 'D1', box: [131, 180, 397, 464], pitch: 2.323 },
  victory: { sheet: 'D1', box: [555, 88, 735, 465], pitch: 2.289 },
  fervourPrep: { sheet: 'D1', box: [885, 170, 1019, 467], pitch: 2.31 },
  recovery: { sheet: 'D1', box: [1181, 198, 1400, 470], pitch: 2.385 },
  fervourBack: { sheet: 'D1', box: [183, 657, 403, 932], pitch: 2.335 },
  idle: { sheet: 'D1', box: [632, 643, 801, 926], pitch: 2.25 },
  ground: { sheet: 'D1', box: [1035, 838, 1378, 932], pitch: 2.32 },
};
/** the grown heads: by how much, the disc's radius on the sheet */
export const GROW = { s: 1.1, r: 36 };
const WIDE = 384, BG = 40;

// ---- the reconstruction, six figures at once (lib/combat.mjs's chain, which runs them one after the other; its halo and palette steps are not exported)
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function dehalo(v, bg) {
  const near = (c) => Math.max(Math.abs(c[0] - bg[0]), Math.abs(c[1] - bg[1]), Math.abs(c[2] - bg[2])) <= 18; let o = R.clone(v);
  for (let pass = 0; pass < 2; pass++) {
    const n = R.clone(o);
    for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) { const c = R.get(o, x, y); if (!c || (R.opaque(o, x + 1, y) && R.opaque(o, x - 1, y) && R.opaque(o, x, y + 1) && R.opaque(o, x, y - 1))) continue; if (near(c)) R.put(n, x, y, null); }
    o = n;
  }
  return o;
}
function toPalette(im, pal) {
  const P = pal.map((c) => [c, R.oklab(c)]), m = new Map();
  return R.recolour(im, (c) => { const k = c.join(','); if (!m.has(k)) { const o = R.oklab(c); let best = null, bd = 1e9; for (const [p, q] of P) { const d = (q[0] - o[0]) ** 2 + (q[1] - o[1]) ** 2 + (q[2] - o[2]) ** 2; if (d < bd) { bd = d; best = p; } } m.set(k, best); } return m.get(k); });
}
export async function reconstructAll(only = Object.keys(FIGURES)) {
  const file = path.join(ROOT, PALETTE.path); if (sha(file) !== PALETTE.sha256) throw new Error(`${PALETTE.path}: not the pinned palette`);
  const pal = R.paletteOf(R.load(file)), run = promisify(execFile), sheets = {}, tmp = fs.mkdtempSync(path.join(os.tmpdir(), `artlab-${id}-`)), out = {}, jobs = [...only];
  for (const k of new Set(only.map((n) => FIGURES[n].sheet))) { const s = SHEETS[k], f = path.join(ROOT, s.path), got = sha(f); if (got !== s.sha256) throw new Error(`${s.path}: SHA-256 ${got}, the rig expects ${s.sha256}`); sheets[k] = R.load(f); }
  const one = async (n) => {
    const f = FIGURES[n], crop = f.head ? grownBox(f, GROW.r, GROW.s) : f.box, { im, bg } = isolate(sheets[f.sheet], f.box, BG, crop);
    const ready = f.head ? growHead(im, { c: f.head, r: GROW.r, blade: n !== 'cut' }, GROW.s) : im, src = path.join(tmp, `${n}.png`), pre = path.join(tmp, n);
    cornerIsBackground(n, ready, crop, f.pitch, bg, BG); R.save(src, ready);
    await run(process.execPath, [path.join(ROOT, 'tools/art-lab/reconstruct-grid.mjs'), src, crop.join(','), String(f.pitch), String(WIDE), String(FRAME.H), String(FRAME.FOOT), pre, 'full', '--holes', '--no-shadow', `--closing-from=${FRAME.FOOT + 1}`]);
    const rep = JSON.parse(fs.readFileSync(`${pre}.json`, 'utf8')); if (rep.clipped) throw new Error(`${n}: ${rep.clipped} texels clipped`);
    out[n] = despeckle(toPalette(dehalo(R.load(`${pre}-full.png`), bg), pal), 12);
  };
  try { await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await one(jobs.shift()); })); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}

// ---- the blades
/** where each reconstruction falls in the cell: what is added to its columns and rows (her body on his, frame against frame; a negative row where his blade's tip, not his sole, touches row 270) */
export const AT = {
  ready: [-112, 0], thrust: [-100, 0], gather: [-84, 0], raise: [-80, 0], cleave: [-100, -3], through: [-102, -2], chargeLow: [-77, 0], chargeHigh: [-92, 0], chargeGuard: [-93, 0], lungeBack: [-95, 0], fall: [-87, -5],
  stunned: [-96, 0], kneel: [-103, -3], cry: [-75, 0], hop: [-72, 0], surge: [-85, 0], recoil: [-77, 0], windup: [-94, 1], cut: [-81, 0], follow: [-107, 0], guard: [-93, 0], lungePrep: [-98, 0], land: [-88, 0], wardPrep: [-92, 0],
  ward: [-98, 0], wardBack: [-102, 0], victory: [-102, 0], fervourPrep: [-75, 0], recovery: [-93, 0], fervourBack: [-102, 0], idle: [-94, 0], ground: [-76, -1],
};
/** each figure's blade in her cell: from her crossguard to the tip, his length and his direction (his line moved by what separates the two crossguards, measured on both frames) */
export const BLADES = {
  idle: [[76, 224], [44, 266]], ready: [[69, 200], [2, 198]], windup: [[79, 164], [127, 123]], cut: [[51, 160], [2, 122]], follow: [[55, 242], [20, 269]], gather: [[112, 232], [166, 256]], raise: [[116, 147], [156, 195]],
  cleave: [[47, 233], [4, 270]], through: [[48, 245], [12, 270]], lungePrep: [[118, 225], [74, 246]], surge: [[65, 206], [4, 204]], thrust: [[61, 198], [4, 196]], lungeBack: [[65, 235], [7, 263]], wardPrep: [[78, 200], [80, 133]],
  ward: [[106, 165], [38, 162]], wardBack: [[55, 206], [6, 178]], fervourPrep: [[96, 215], [97, 270]], cry: [[73, 219], [71, 268]], fervourBack: [[63, 219], [23, 244]], guard: [[78, 185], [87, 130]], hop: [[90, 192], [39, 216]],
  land: [[72, 220], [1, 217]], recoil: [[80, 199], [25, 221]], recovery: [[74, 223], [30, 246]], stunned: [[81, 237], [58, 270]], fall: [[83, 236], [109, 270]], kneel: [[45, 259], [3, 270]], ground: [[82, 263], [43, 270]],
  victory: [[66, 127], [33, 79]], chargeLow: [[129, 231], [174, 256]], chargeHigh: [[96, 152], [147, 133]], chargeGuard: [[72, 205], [75, 159]],
};
/** how the generated blade, much wider than the drawn one, is taken out: `w` how far from the line its texels are looked for (default 7), `keep` rectangles of the body it stands in front of, `rub` rectangles
 *  whose neutral texels go whatever they touch; then `close`: polygons of the body it hid, whose empty texels take the nearest colour along `dir` (the cloth's own direction; default across the blade), from one side alone with `open`, never an outline's grey with `cloth` */
export const OUT = {
  gather: { rub: [[112, 222, 122, 244]], close: [{ poly: [[142, 243], [153, 243], [150, 254], [145, 254]], dir: [3.7, 9], cloth: true }, { poly: [[112, 224], [118, 225], [133, 236], [132, 242], [122, 247], [112, 244]], cloth: true }] },
  chargeLow: { rub: [[137, 228, 148, 246]], close: [{ poly: [[140, 226], [149, 235], [164, 242], [162, 253], [151, 251], [147, 248], [139, 248]], dir: [3.6, 11], cloth: true }] },
  lungePrep: { rub: [[110, 216, 121, 234]], close: [{ poly: [[84, 232], [97, 226], [112, 219], [118, 226], [118, 238], [104, 241], [100, 244], [88, 247], [82, 244]] }] },
  fall: { close: [{ poly: [[80, 239], [92, 236], [104, 234], [103, 244], [96, 250], [88, 252], [80, 246]], cloth: true }] },
  ward: { keep: [[60, 153, 74, 161], [60, 166, 74, 176]] },
  chargeGuard: { close: [{ poly: [[81, 177], [77, 179], [73, 184], [72, 190], [74, 193], [81, 193]], dir: [1, 0], open: true }] },
};
const neutral = (c) => { const [, a, b] = R.oklab(c); return Math.hypot(a, b) < 0.05; }, steel = (c) => neutral(c) && R.oklab(c)[0] > 0.66;
const within = (rs, x, y) => !!rs?.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
/** the generated blade out of a placed figure: from its light steel, through the neutral texels that touch it, inside the line's corridor; then what it hid of the body closed, from the two sides of the blade */
export function unblade(im, [h, t], { w = 7, keep, rub, close = [] } = {}) {
  const len = Math.hypot(t[0] - h[0], t[1] - h[1]), ux = (t[0] - h[0]) / len, uy = (t[1] - h[1]) / len, o = R.clone(im), out = new Uint8Array(im.W * im.H);
  const s = (x, y) => (x - h[0]) * ux + (y - h[1]) * uy, d = (x, y) => (x - h[0]) * uy - (y - h[1]) * ux, inside = (x, y, r) => s(x, y) >= 0 && s(x, y) <= len + 4 && Math.abs(d(x, y)) <= r && !within(keep, x, y);
  const q = []; for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (c && ((inside(x, y, Math.min(w, 5)) && steel(c)) || (within(rub, x, y) && neutral(c)))) { out[y * im.W + x] = 1; q.push([x, y]); } }
  for (let k = 0; k < q.length; k++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = q[k][0] + a, y = q[k][1] + b, c = R.get(im, x, y); if (c && !out[y * im.W + x] && inside(x, y, w) && neutral(c)) { out[y * im.W + x] = 1; q.push([x, y]); } }
  for (const [x, y] of q) R.put(o, x, y, null);
  const side = (x, y, k) => { for (let i = 1; i <= 12; i++) { const X = Math.round(x + uy * i * k), Y = Math.round(y - ux * i * k); if (X < 0 || Y < 0 || X >= im.W || Y >= im.H) return null; if (out[Y * im.W + X]) continue; const c = R.get(im, X, Y); return c ? [i, c] : null; } return null; };
  for (const [x, y] of q) { const a = side(x, y, 1), b = side(x, y, -1); if (a && b) R.put(o, x, y, a[0] <= b[0] ? a[1] : b[1]); }
  for (const { poly, dir = [uy, -ux], open, cloth } of close) {
    const m = R.poly(poly), l = Math.hypot(...dir), [vx, vy] = [dir[0] / l, dir[1] / l], now = R.clone(o), look = (x, y, k) => { for (let i = 1; i <= 22; i++) { const X = Math.round(x + vx * i * k), Y = Math.round(y + vy * i * k), c = R.get(now, X, Y); if (c && !steel(c) && !(cloth && neutral(c))) return [i, c]; } return null; };
    for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { if (!m(x, y) || R.opaque(now, x, y)) continue; const a = look(x, y, 1), b = look(x, y, -1); if ((a && b) || (open && (a || b))) R.put(o, x, y, (a?.[0] ?? 99) <= (b?.[0] ?? 99) ? a[1] : b[1]); }
  }
  return o;
}

// ---- the frames
/** texels put by eye on a placed figure once the generated blade is out, before hers is drawn: [x0, y0, x1, y1, '#colour' or null, what is replaced: nothing said, everything; [], the empty texels; colours, those (and
 *  the empty ones when '' is among them)] */
export const PATCH = {
  // the crowns the generator cut flat at the figure's own top: their contour, and the corner left at its end
  hop: [[118, 149, 121, 149, '#452825'], [122, 149, 126, 149, '#3b2526']], through: [[66, 169, 69, 169, '#452825'], [70, 169, 74, 169, '#3b2526'], [76, 169, 76, 169, null]],
  thrust: [[124, 162, 124, 163, null], [113, 163, 116, 163, '#452825'], [117, 163, 118, 163, '#3b2526']], stunned: [[91, 159, 92, 159, null], [79, 159, 84, 159, '#452825'], [85, 159, 89, 159, '#3b2526']],
  // the lining between the crossguard and the blade, the cloak's corner the blade crossed
  gather: [[119, 231, 119, 231, '#2b304f', []], [115, 232, 117, 233, '#2b304f', []], [111, 236, 116, 244, '#2b304f', ['', '#67382a']], [122, 241, 123, 245, '#2b304f', []], [112, 230, 114, 237, '#6b3c2e', ['#a37e71']],
    [145, 244, 147, 244, '#434d78', []], [147, 245, 149, 245, '#3b436b', []], [146, 246, 150, 247, '#3b436b', []]],
  chargeLow: [[97, 194, 97, 194, '#c2814d'], [97, 195, 97, 195, '#c2814d'], [98, 195, 98, 195, '#e9ad5d'], [96, 196, 96, 196, '#c2814d'], [97, 196, 97, 196, '#b76d37'], [91, 180, 91, 180, null], [78, 180, 82, 180, '#452825'], [83, 180, 87, 180, '#3b2526'], [139, 229, 139, 229, '#2b304f', []], [145, 237, 146, 239, '#2b304f', []], [134, 239, 134, 239, '#2b304f', []], [157, 242, 157, 245, '#3b436b', []], [158, 242, 159, 245, '#434d78', []], [158, 246, 158, 246, '#32395d', []], [147, 244, 148, 245, '#2b304f', []]],
  lungePrep: [[112, 220, 118, 231, '#934f32', ['#f8ba8f']], [110, 215, 111, 219, '#23263f', []], [118, 232, 118, 233, '#241e23', []]],
  // the cloak's corner on the near side of the blade, its lining on the far side
  fall: [[89, 235, 91, 236, '#2b304f', []], ...[[240, 85], [241, 86], [242, 87], [243, 88]].map(([y, x]) => [79, y, x, y, '#434d78', ['', '#2b304f', '#32395d', '#4c5683']]), [80, 244, 89, 250, '#434d78', ['', '#2b304f', '#32395d', '#4c5683']], [79, 251, 88, 251, '#3b436b', ['', '#2b304f', '#32395d', '#434d78']]],
  wardPrep: [[81, 190, 83, 193, null], [84, 191, 84, 191, '#f8ba8f']],
  chargeHigh: [[93, 152, 99, 153, null, ['#878886', '#976947', '#b28f80']], [96, 154, 103, 157, null, ['#c3a192', '#b28f80', '#666867', '#4e504e', '#5d5c5b', '#4e4443', '#443c3b']]],
  // the ring of her ponytail where the page left it dull or forgot it: its brass, as on guard
  surge: [[111, 184, 111, 184, '#c2814d'], [111, 185, 111, 185, '#c2814d'], [112, 185, 112, 185, '#e9ad5d']], lungeBack: [[106, 178, 106, 178, '#c2814d'], [107, 178, 107, 178, '#c2814d'], [107, 179, 107, 179, '#e9ad5d'], [106, 179, 106, 179, '#b76d37']], ward: [[107, 184, 107, 184, '#c2814d'], [107, 185, 107, 185, '#c2814d'], [108, 185, 108, 185, '#e9ad5d']],
  wardBack: [[109, 171, 109, 171, '#c2814d'], [109, 172, 109, 172, '#e9ad5d']], fervourPrep: [[123, 164, 123, 164, '#c2814d'], [123, 165, 123, 165, '#c2814d'], [124, 165, 124, 165, '#e9ad5d']], cry: [[130, 180, 130, 180, '#c2814d'], [129, 181, 129, 181, '#e9ad5d'], [130, 181, 130, 181, '#c2814d'], [129, 182, 129, 182, '#c2814d'], [130, 182, 130, 182, '#b76d37']],
  windup: [[116, 173, 116, 173, '#84482f'], [117, 173, 117, 173, '#29191b'], [116, 174, 116, 174, '#c2814d'], [117, 174, 117, 174, '#b76d37'], [116, 175, 116, 175, '#c2814d'], [117, 175, 117, 175, '#e9ad5d'], [116, 176, 116, 176, '#c2814d'], [117, 176, 117, 176, '#934f32']],
  kneel: [[93, 204, 93, 204, '#c2814d'], [94, 204, 94, 204, '#c2814d'], [93, 205, 93, 205, '#c2814d'], [94, 205, 94, 205, '#e9ad5d'], [93, 206, 93, 206, '#b76d37'], [94, 206, 94, 206, '#b76d37']],
  ground: [[167, 254, 167, 254, '#452825'], [168, 254, 168, 254, '#84482f'], [169, 254, 169, 254, '#3b2526'], [167, 255, 167, 255, '#b76d37'], [168, 255, 168, 255, '#c2814d'], [169, 255, 169, 255, '#452825'], [167, 256, 167, 256, '#c2814d'], [168, 256, 168, 256, '#e9ad5d'], [169, 256, 169, 256, '#452825'], [167, 257, 167, 257, '#c2814d'], [168, 257, 168, 257, '#c2814d'], [169, 257, 169, 257, '#452825'], [167, 258, 167, 258, '#b76d37'], [168, 258, 168, 258, '#934f32'], [169, 258, 169, 258, '#452825'], [167, 259, 167, 259, '#84482f'], [168, 259, 168, 259, '#7b432e'], [169, 259, 169, 259, '#29191b']],
  chargeGuard: [[101, 192, 101, 192, '#b76d37'], [100, 193, 100, 193, '#c2814d'], [101, 193, 101, 193, '#e9ad5d'], [101, 194, 101, 194, '#c2814d'], [79, 172, 80, 174, null], [75, 191, 77, 191, '#4e2d28'], [75, 192, 77, 192, null]],
};
export const placement = {};
/** Ren's own frames: how far the cell pushed his body, hers with it (hero-x3-combat.json's meta.pushed) */
const PUSH = { ready: 8, cut: 21, surge: 52, thrust: 34, land: 15, kneel: 24 };
export function placed(n, im) {
  const o = R.blank(FRAME.W, FRAME.H), [dx, dy] = AT[n]; let lost = 0;
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (!c) continue; const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X > FRAME.W - 2 || Y > FRAME.FOOT) { lost++; continue; } R.put(o, X, Y, c); }
  placement[n] = { at: AT[n], pushed: PUSH[n] ?? 0, lost }; return o;
}
/** holes of `max` texels at most inside the figure, left by the cut-out: closed with the commonest colour round them */
function seal(im, max) {
  const o = R.clone(im), seen = new Uint8Array(im.W * im.H);
  for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) {
    if (seen[y * im.W + x] || R.opaque(im, x, y)) continue;
    const q = [[x, y]], round = new Map(); seen[y * im.W + x] = 1; let open = false;
    for (let k = 0; k < q.length; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = q[k][0] + a, Y = q[k][1] + b; if (X < 0 || Y < 0 || X >= im.W || Y >= im.H) { open = true; continue; }
      const c = R.get(im, X, Y); if (c) { const i = c.join(); round.set(i, (round.get(i) ?? 0) + 1); continue; } if (!seen[Y * im.W + X]) { seen[Y * im.W + X] = 1; q.push([X, Y]); }
    }
    if (open || q.length > max) continue; const c = [...round].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); for (const [X, Y] of q) R.put(o, X, Y, c);
  }
  return o;
}
/** the poses whose blade passes in front of the body or the cloak: drawn over them, not only where nothing stands */
const OVER = new Set(['gather', 'chargeLow', 'lungePrep', 'fall', 'chargeGuard', 'wardPrep']);
/** how far from the hilt a blade starts, where the crossguard stands in front of it */
const START = { gather: 2, chargeLow: 13, lungePrep: 4, fall: 3 };
const from = (n, [h, t]) => { const k = (START[n] ?? 0) / Math.hypot(t[0] - h[0], t[1] - h[1]); return [[Math.round(h[0] + (t[0] - h[0]) * k), Math.round(h[1] + (t[1] - h[1]) * k)], t]; };
const over = (im, blade) => { const o = R.clone(im); for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(blade, x, y); if (c) R.put(o, x, y, c); } return o; };
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
export function figure(n, im) {
  let o = placed(n, im); const b = BLADES[n];
  if (b) o = despeckle(unblade(o, b, OUT[n]), 12);
  for (const [x0, y0, x1, y1, c, of] of PATCH[n] ?? []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const was = R.get(o, x, y); if (!of || (was ? of.some((k) => k && same(R.hex(k), was)) : !of.length || of.includes(''))) R.put(o, x, y, c ? R.hex(c) : null); }
  if (b) o = OVER.has(n) ? over(o, blade2(R.blank(FRAME.W, FRAME.H), ...from(n, b))) : blade2(o, ...b);
  o = seal(despeckle(o, 6), 3); o.push = PUSH[n] ?? 0; return o;
}
/** the frames the rig makes out of a figure: the breath (inhale, exhale) and the guard's lean, as his; `top` the hair's top row (tools/art-lab/hero-f-duel-look.mjs carries the figure's colour map by the same move) */
export const seconds = {
  'idle.1': { of: 'idle.0', move: 'inhale', top: 146 }, 'ready.1': { of: 'ready.0', move: 'inhale', top: 156 }, 'block.1': { of: 'block.0', move: 'lean', top: 155 }, 'recover.1': { of: 'recover.0', move: 'exhale', top: 155 },
  'victory.1': { of: 'victory.0', move: 'inhale', top: 123 }, 'charge.1': { of: 'charge.0', move: 'inhale', top: 178 }, 'chargeHi.1': { of: 'chargeHi.0', move: 'inhale', top: 157 },
};
const ORDER = { idle: ['idle'], ready: ['ready'], strike: ['windup', 'cut', 'follow'], heavy: ['gather', 'raise', 'cleave', 'through'], skillOff: ['lungePrep', 'surge', 'thrust', 'lungeBack'], skillDef: ['wardPrep', 'ward', 'wardBack'], skillSup: ['fervourPrep', 'cry', 'fervourBack'], block: ['guard'],
  dodge: ['hop', 'land'], hit: ['recoil', 'recovery'], recover: ['stunned'], ko: ['fall', 'kneel', 'ground'], victory: ['victory'], charge: ['chargeLow'], chargeHi: ['chargeHigh'], chargeGuard: ['chargeGuard'] };
export function build(F) {
  const out = [];
  for (const [anim, names] of Object.entries(ORDER)) {
    const list = names.map((n) => figure(n, F[n])), two = seconds[`${anim}.1`];
    if (two) list.push(two.move === 'lean' ? encaisse(list[0], two.top) : breath(list[0], two.top)[two.move]);
    list.forEach((im, i) => out.push({ anim, dir: 'side', i, im }));
  }
  return out;
}
/** the sheet's frames, for build-combat.mjs (which asks for them at once): the reconstructions made by this file run on its own, six at a time */
export function frames() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-f-duel-'));
  try { execFileSync(process.execPath, [fileURLToPath(import.meta.url), dir], { stdio: ['ignore', 'ignore', 'inherit'] }); return build(Object.fromEntries(Object.keys(FIGURES).map((n) => [n, R.load(path.join(dir, `${n}.png`))]))); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const F = await reconstructAll(); for (const [n, im] of Object.entries(F)) R.save(path.join(process.argv[2], `${n}.png`), im); }
