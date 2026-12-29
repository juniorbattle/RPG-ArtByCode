// Rig of hero-x2-v5 (lab candidate, not approved): hero-x2-v4 (the production hero) whose run finally ALTERNATES. The operator, word for word (journal
// Passe PR14, his note on V2): « tu remarqueras que nous avons un bug concernant le rythme marche/course pour la silhouette de base ( REN ) de  face,
// trois quarts face... ». hero-x2-v4's drawn runs stand on the same leg: seven frames of eight from the front, eight of eight in the three-quarter front,
// six of eight in the three-quarter back, and the back run changes legs in disorder (1, 2, 1, 2, 2, 2, 2, 1): he hopped instead of running.
// - Kept from hero-x2-v4, texel for texel: every idle frame, the whole profile run (it alternates), and in every other run frame HIS head, as drawn.
// - Front: the four frames of the drawn half (the foot lands, the body over it, the push, the flight), then the same bodies mirrored under the same heads.
// - Back: the same, the half made of the drawn frames that stand on the left leg.
// - Three-quarter front and back: the drawn upper bodies (head, cloak, arms, tunic) over legs that do alternate: the ones drawn for his second silhouette,
//   in the same boots and trousers, on his own strides (hero-f-x2-v1's sheet b2, NON-CANONICAL), reconstructed larger so that they have his build (`LEGS`).
//   The planted foot travels back under him, as it does in profile.
// No new generated image. Deterministic: `node tools/art-lab/build-character.mjs art-lab/characters/rigs/hero-x2-v5.rig.mjs`.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from '../../../tools/art-lab/rig-engine.mjs';
import * as F from './hero-f-x2-v1.rig.mjs';
import * as V4RIG from './hero-x2-v4.rig.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const id = 'hero-x2-v5';
const V4 = 'art-lab/characters/exports/hero-x2-v4';
export const DIRS5 = ['down', 'downSide', 'side', 'upSide', 'up'];
/** hero-x2-v4's own five views, reconstructed and prepared as its rig does; the palette is its export's */
export const source = { ...V4RIG.source, palette: { from: `${V4}.png` } };
export const prepare = V4RIG.prepare;

/** hero-x2-v4's approved export, its SHA-256 checked, its frames by name */
const V4_SHA = '06a7fab7c90ee0d83b97477c3276710bb217161c2be32b12ab4143c338c603f1';
const v4 = (() => {
  const file = path.join(ROOT, `${V4}.png`), got = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (got !== V4_SHA) throw new Error(`${V4}.png: SHA-256 ${got}, the approved sheet is ${V4_SHA}`);
  const im = R.load(file), m = JSON.parse(fs.readFileSync(path.join(ROOT, `${V4}.json`), 'utf8'));
  return (tag, i) => { const t = m.meta.frameTags.find((q) => q.name === tag), f = m.frames[t.from + i].frame, o = R.blank(); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = R.get(im, f.x + x, f.y + y); if (c) R.put(o, x, y, c); } return o; };
})();

const lab = new Map(), ok = (c) => { const k = c.join(','); if (!lab.has(k)) lab.set(k, R.oklab(c)); return lab.get(k); };
const blue = (c) => ok(c)[2] < -0.035;
const grey = (c) => { const [L, a, b] = ok(c); return L < 0.5 && Math.hypot(a, b) < 0.03; };
const cutBy = (im, keep) => { const o = R.blank(im.W, im.H); for (let y = 0; y < im.H; y++) for (let x = 0; x < im.W; x++) { const c = R.get(im, x, y); if (c && keep(x, y, c)) R.put(o, x, y, c); } return o; };
const nearBlue = (im, x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = R.get(im, x + dx, y + dy); if (c && blue(c)) return true; } return false; };
const DARK = [42, 38, 42], HIP = [50, 46, 50];

/** where each running frame's head comes from: hero-x2-v4's frame, the rows it moved by, and for a mirrored body `low` (the last row of the head) and `axis` (a column x became
 *  axis - x under it). The colour maps follow it (tools/art-lab/hero-run-maps.mjs) */
export const HEADS = {};

/** the largest 8-connected piece */
function whole(im) {
  const { W, H } = im, mark = new Int32Array(W * H).fill(-1), sizes = [];
  for (let s = 0; s < W * H; s++) {
    if (mark[s] >= 0 || !R.opaque(im, s % W, (s / W) | 0)) continue;
    const q = [s]; mark[s] = sizes.length;
    for (let n = 0; n < q.length; n++) { const x = q[n] % W, y = (q[n] / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * W + x + dx; if (R.opaque(im, x + dx, y + dy) && mark[j] < 0) { mark[j] = sizes.length; q.push(j); } } }
    sizes.push(q.length);
  }
  const main = sizes.indexOf(Math.max(...sizes)); return cutBy(im, (x, y) => mark[y * W + x] === main);
}

// ---- front and back: a half drawn, a half mirrored under the same head
/** the rows a frame of the half is raised by: the flight */
const FLY = [0, 0, 0, 2];
/** the head as drawn: what is not the cloak down to row `chin`, inside the columns of the head */
const HEAD = { down: { x: [16, 47], from: 4 }, up: { x: [14, 46], from: 0 } };
const chinRow = (im) => { let b = -1; for (let y = 20; y < 45; y++) for (let x = 24; x < 40; x++) { const c = R.get(im, x, y); if (c && ok(c)[0] > 0.82 && ok(c)[1] > 0.03 && ok(c)[2] > 0.04) b = y; } return b; };
const napeRow = (im) => { for (let y = 12; y < 40; y++) { let n = 0; for (let x = 20; x < 42; x++) { const c = R.get(im, x, y); if (c && blue(c)) n++; } if (n >= 10) return y - 1; } return -1; };
/** the body mirrored about the head's own axis, the head left as it is; a texel of the hood that only the mirrored hair covered takes the hood's shadow */
function mirrored(dir, im, n) {
  const H = HEAD[dir], low = dir === 'down' ? chinRow(im) : napeRow(im) + 1, isHead = (x, y, c) => y <= low && x >= H.x[0] && x <= H.x[1] && !blue(c), head = cutBy(im, isHead);
  let a = 99, b = -1; for (let y = low - 8; y <= low - 2; y++) for (let x = 0; x < R.FW; x++) if (R.opaque(head, x, y)) { a = Math.min(a, x); b = Math.max(b, x); }
  const body = cutBy(im, (x, y, c) => !isHead(x, y, c)), axis = a + b, o = R.blank(); HEADS[`${dir}/walk.${n + 4}`] = { ...HEADS[`${dir}/walk.${n}`], low, axis };
  for (let y = 0; y < R.FH; y++) for (let x = 0; x < R.FW; x++) { const c = R.get(body, axis - x, y); if (c) R.put(o, x, y, c); }
  return whole(burrs(fill(R.over(tuck(o), head), 20, 48)));
}
/** a cloak's flare that reaches the cell's border ring is drawn in by the columns it lacks, its contour kept: columns of its lining, twelve from the border, go */
function tuck(im) {
  let a = 99, b = -1; for (let y = 0; y < R.FH; y++) for (let x = 0; x < R.FW; x++) if (R.opaque(im, x, y)) { a = Math.min(a, x); b = Math.max(b, x); }
  const l = Math.max(0, 1 - a), r = Math.max(0, b - (R.FW - 2)); if (!l && !r) return im;
  const o = R.blank(); for (let y = 0; y < R.FH; y++) for (let x = 0; x < R.FW; x++) { const c = R.get(im, x < 12 ? x - l : x > R.FW - 13 ? x + r : x, y); if (c) R.put(o, x, y, c); }
  return o;
}
/** the texels left alone on the edge: fewer than two neighbours of eight */
const burrs = (im) => cutBy(im, (x, y) => { let n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ((u || v) && R.opaque(im, x + u, y + v)) n++; return n >= 2; });
/** the thighs under the hem: in a column (`x0` to `x1`) where a leg starts a few rows under the cloak or the tunic, the trousers' dark tone joins them; the last column is
 *  their contour. `ask(x, y)`: whether the leg found at that texel is a thigh */
function joined(low, top, x0, x1, ask = () => true) {
  const o = R.over(low, top);
  const cols = [];
  for (let x = x0; x <= x1; x++) {
    let b = -1, t = -1; for (let y = 50; y < 74; y++) if (R.opaque(top, x, y)) b = y; if (b < 0) continue;
    for (let y = b + 1; y < b + 10 && t < 0; y++) if (R.opaque(low, x, y)) t = y;
    if (t < 0 || t === b + 1 || !ask(x, t)) continue;
    cols.push([x, b, t]);
  }
  // the thigh's back slopes down from the hem
  const last = Math.max(-1, ...cols.map(([x]) => x));
  for (const [x, b, t] of cols) { const from = Math.max(b + 1, t - 2 * (last - x) - 1); for (let y = from; y < t; y++) R.put(o, x, y, y === from ? DARK : HIP); }
  return o;
}
/** the enclosed holes of a frame between two rows take the shadow of the hood (above row 48) or of the trousers */
function fill(im, y0, y1) {
  const { W, H } = im, out = new Uint8Array(W * H), q = [0], o = R.clone(im); out[0] = 1;
  for (let n = 0; n < q.length; n++) { const x = q[n] % W, y = (q[n] / W) | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || out[j] || R.opaque(im, X, Y)) continue; out[j] = 1; q.push(j); } }
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) if (!R.opaque(im, x, y) && !out[y * W + x]) R.put(o, x, y, y < 48 ? [26, 27, 45] : HIP);
  return o;
}
const lift = (im, n) => R.shift(im, 0, -n);
/** the back's half: the upper body of one drawn frame over the legs of another, all standing on the left foot (its fourth, the flight, mirrored) */
const BACK = { up: [5, 7, 6, 3], legs: [5, 4, 6, -3], top: [3, 4, 3, 2], trim: { 2: [[38, 59, 46, 72]] }, clear: { 2: [[41, 58, 46, 72]], 3: [[0, 50, 21, 72]] } };
const inside = (l, x, y) => (l ?? []).some(([a, b, c, d]) => x >= a && y >= b && x <= c && y <= d);
function halves(dir) {
  if (dir === 'down') { const half = [0, 1, 2, 3].map((i) => { HEADS[`down/walk.${i}`] = { from: `down/walk.${i}`, dy: -FLY[i] }; return lift(v4('walk-down', i), FLY[i]); }); return [...half, ...half.map((im, i) => mirrored('down', im, i))]; }
  const half = BACK.up.map((u, k) => {
    const l = BACK.legs[k], src = v4('walk-up', Math.abs(l)), legs = F.despeckle(cutBy(l < 0 ? R.mirror(src) : src, (x, y, c) => y >= 60 && x >= 15 && x <= 44 && !blue(c) && !inside(BACK.clear[k], x, y)), 40), low = R.shift(legs, 0, R.FOOT - FLY[k] - R.bottom(legs)), body = v4('walk-up', u); HEADS[`up/walk.${k}`] = { from: `up/walk.${u}`, dy: BACK.top[k] - R.top(body) };
    return whole(joined(low, R.shift(whole(cutBy(body, (x, y, c) => (y < 60 || blue(c)) && !inside(BACK.trim[k], x, y))), 0, BACK.top[k] - R.top(body)), 17, 42));
  });
  return [...half, ...half.map((im, i) => mirrored('up', im, i))];
}

// ---- three-quarter: his upper bodies over the drawn legs
/** `pitch`: the legs at his build (his boots' width and the height of his hem); `up` the drawn upper bodies in the order his arms swing, `top` the row their hair reaches; `foot` the
 *  column of the planted foot at each frame; `hip` the columns added to the legs */
const LEGS = {
  downSide: { pitch: 2.8, order: [0, 1, 2, 3, 4, 5, 2, 7], up: [0, 1, 2, 3, 4, 7, 6, 5], top: [6, 7, 5, 3], foot: [16, 26, 37, 37] },
  upSide: { pitch: 2.8, order: [0, 1, 2, 3, 4, 5, 6, 7], up: [0, 1, 2, 3, 4, 5, 6, 7], top: [5, 6, 5, 3], foot: [16, 26, 37, 37] },
};
const white = (c) => ok(c)[0] > 0.78 && Math.hypot(ok(c)[1], ok(c)[2]) < 0.06;
/** the hip's column: from the front the middle of the shirt's two tails, from the back the left edge of the tunic at its hem */
function hipCol(dir, im, y0, y1, x0, x1) {
  let n = 0, s = 0, a = 1e9; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = R.get(im, x, y); if (!c) continue; if (white(c)) { s += x; n++; } if (!blue(c)) a = Math.min(a, x); }
  return dir === 'downSide' ? s / n : a;
}
const RAW = await F.reconstructAll(Object.fromEntries(Object.entries(LEGS).map(([d, l]) => [d, { ...F.RUNS[d], pitch: l.pitch, order: l.order, tail: undefined }])));
function threeQuarter(dir, n, info) {
  const L = LEGS[dir], t = n % 4, src = F.dehalo(RAW[`${dir}-${L.order[n]}`].im), body = v4(`walk-${dir}`, L.up[n]), up = L.top[t] - R.top(body), front = dir === 'downSide'; HEADS[`${dir}/walk.${n}`] = { from: `${dir}/walk.${L.up[n]}`, dy: up };
  const skirt = front ? 93 : 90, legs = F.despeckle(cutBy(src, (x, y, c) => !blue(c) && !white(c) && (y > skirt || y >= 84 && grey(c) || y >= 89 && x >= 50 && front) && !(y < 100 && !grey(c) && nearBlue(src, x, y))), 6);
  // the tunic's hem: from behind, the row of its orange band, down to which everything is his tunic
  let hem = front ? 64 : 0; if (!front) { let most = 0; for (let y = 54; y <= 62; y++) { let k = 0; for (let x = 8; x <= 27; x++) { const c = R.get(body, x, y); if (c && !nearBlue(body, x, y) && ok(c)[0] > 0.42 && ok(c)[2] > 0.06) k++; } if (k > most) { most = k; hem = y; } } }
  const top = whole(cutBy(body, (x, y, c) => y <= 54 || blue(c) || !front && y <= hem && x <= 27 || !grey(c) && (y <= hem && x <= (front ? 35 : 27) || y <= 57 || nearBlue(body, x, y) && ok(c)[0] > 0.45)));
  const his = hipCol(dir, body, front ? 54 : hem - 1, front ? 62 : hem, front ? 14 : 10, front ? 34 : 24), hers = hipCol(dir, src, front ? 80 : 88, front ? 92 : 89, 24, front ? 46 : 40);
  const dx = Math.round(his - hers); let low = legs, amp = 0; if (L.foot) { amp = Math.round(L.foot[t] - dx - F.footX(legs)); low = burrs(F.lean(legs, 94, 112, amp)); }
  const down = R.FOOT - R.bottom(low) - FLY[t];
  if (info) info.push({ dir, n, dx, amp, foot: F.footX(low) + dx, up, hem });
  const o = R.blank(); for (let y = 0; y < low.H; y++) for (let x = 0; x < low.W; x++) { const c = R.get(low, x, y); if (c) { const X = x + dx, Y = y + down; if (X < 0 || X >= R.FW) throw new Error(`${dir} ${n}: a texel out of the frame`); R.put(o, X, Y, c); } }
  return whole(burrs(fill(whole(joined(o, R.shift(top, 0, up), Math.round(his), front ? 0 : 60, (x, y) => [1, 2, 3].every((v) => { const c = R.get(o, x, y + v); return !!c && grey(c); }))), 50, 74)));
}

export function frames(_, info = null) {
  const out = [], run = { down: halves('down'), up: halves('up') };
  for (const dir of ['down', 'up', 'side', 'downSide', 'upSide']) {
    for (let i = 0; i < 4; i++) out.push({ anim: 'idle', dir, i, im: v4(`idle-${dir}`, i) });
    for (let i = 0; i < 8; i++) out.push({ anim: 'walk', dir, i, im: dir === 'side' ? v4('walk-side', i) : run[dir]?.[i] ?? threeQuarter(dir, i, info) });
  }
  return out;
}
