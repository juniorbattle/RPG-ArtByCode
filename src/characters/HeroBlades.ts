import type { Rect } from './Variants';
import type { NamedFrame } from './FighterSkins';

/** The weapon Ren wears, seen in his duels (the operator's E2 « Oui : les dix lames, dans le duel », journal Passe PR6; built in journal Passe PR12): the ten weapons of the
 *  catalogue (src/simulation/gear.ts), all blades, drawn by code once on the texels of his approved combat sheet when it is installed, the sheet itself never changed. The way of
 *  the townsfolk's weapons (NpcWeapons.ts), with two differences:
 *  - THE LINES BELONG TO THE SHEET, THE SHAPES TO THE WEAPONS (one file, art-lab/characters/variants/blades.json): each frame of a sheet says where its blade, its crossguard and its
 *    pommel lie and what stands in front of them; each weapon says its width along the blade, its bow, its teeth, its bands of colour and its guard, in the blade's own frame. A second
 *    sheet of Ren's (another silhouette) brings its own lines and takes the ten shapes as they are;
 *  - his sheet's blades were redrawn by its rig (blade2, art-lab/characters/rigs/lib/combat.mjs), texel by texel along a pinned line: the old blade is taken out exactly, and the body
 *    under it filled back only where the new one leaves it bare.
 *  The training sword is the sheet's own blade, to the texel. Nothing here is a rule of the duel: what the player wears decides (V1 « Oui, purement visuel »). Pure: no DOM, no chance. */

type RGB = readonly [number, number, number];

/** what a sheet says of one of its frames (texels of the frame, y down) */
export interface BladeFrame {
  /** the blade's line as the rig drew it: the crossguard's end, the tip; more points where a derived frame bent it (the guard's shear) */
  line: readonly number[];
  /** where the new blade starts along that line (texels; default 0): a line pinned behind the crossguard */
  from?: number;
  /** the crossguard's middle line, end to end (two points or more) */
  guard: readonly number[];
  /** the pommel in sight: its centre and its radius */
  pommel?: readonly [number, number, number];
  /** the blade passes in front of the body in this pose, as on the approved sheet: a wider one covers a little more of the cloak or the thigh; absent, whatever stands beside the blade
   *  stays in front of it */
  over?: boolean;
  /** rectangles that stay in front even then (a hand on the blade) */
  front?: readonly Rect[];
  /** rectangles whose neutral texels are crumbs of the generated blade the rig left on the sheet, taken out with it */
  crumbs?: readonly Rect[];
  /** rectangles taken out whole with it: scraps of the generated blade in a colour the body wears too */
  cut?: readonly Rect[];
  /** rectangles where the blade of the sheet left a slit in the body behind it (the hair on both sides of a raised blade): their empty texels and the dark contour along them are closed as the ones under the blade are */
  slit?: readonly Rect[];
  /** how far from its middle line the guard's metal is read (texels; default 1.35) */
  thick?: number;
  /** the cutting edge on the other side in this pose */
  flip?: boolean;
}
export interface BladeSheet {
  /** the blade's colours on the sheet, as the rig wrote them: the light row, the second light, the dark edge */
  steel: readonly [string, string, string];
  /** the light creams the generated blade left beside the redrawn one: taken out within the blade's corridor */
  creams: readonly string[];
  /** the top row a frame may use (the arena drops the rows above) and the foot row */
  top: number; foot: number;
  frames: Record<string, BladeFrame>;
  /** the hash of what is taken out of the sheet and recoloured on it, frame by frame (`bladesFingerprint`) */
  fingerprint?: string;
}

/** a weapon's shape, in the blade's frame: `u` runs from the guard (0) to the tip (1), widths in texels across the blade */
export interface BladeShape {
  /** its length over the sheet's line (1 at most: a longer one leaves the cell or goes under the ground in 18 poses, journal Passe PR5) */
  length: number;
  /** the width at each point: [u, width] */
  width: readonly (readonly [number, number])[];
  /** how much of the width lies on the edge's side (0.5: a double-edged blade; more: the belly of a single-edged one); by point too when it changes: [u, share] */
  belly?: number | readonly (readonly [number, number])[];
  /** the bow: how far the blade's middle leans to the edge's side (texels) */
  bow?: number;
  /** a wave along the blade: [texels aside, texels from crest to crest] */
  wave?: readonly [number, number];
  /** teeth on the edge: [depth, texels from tooth to tooth, from u, to u] */
  teeth?: readonly [number, number, number, number];
  /** the bands of the blade from its lit side to its shaded one, then its dark contour */
  bands: readonly string[]; contour: string;
  /** the same dark contour on the lit side too (a light blade that must read on light cobbles) */
  ring?: boolean;
  /** a line of its own colour along the cutting edge */
  edge?: string;
  /** a line along the middle (a fuller, an ember's heart): colour, from u, to u */
  core?: readonly [string, number, number];
  /** marks across or along the blade: colour, every so many texels, how many texels long, from u, to u, slanted or not */
  marks?: { colour: string; every: number; long: number; from: number; to: number; slant?: boolean; middle?: boolean };
  /** the guard: the four tones its brass takes, dark to light, and what is added to it */
  guard: { ramp: readonly [string, string, string, string]; kind: 'bar' | 'bow' | 'cup' | 'shell' | 'cross' | 'fangs'; size?: number };
}
export interface BladesFile {
  approved: boolean;
  approval?: { by: string; date: string; note?: string } | null;
  sheets: Record<string, BladeSheet>;
  weapons: Record<string, BladeShape>;
}

const rgb = (h: string): RGB => { const n = parseInt(h.replace('#', ''), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const num = (h: string): number => parseInt(h.replace('#', ''), 16);
const key = (px: Uint8Array, i: number) => (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
const inAny = (rs: readonly Rect[] | undefined, x: number, y: number) => !!rs?.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
/** a polyline's value at u (its points in order) */
const at = (p: readonly (readonly [number, number])[], u: number): number => {
  if (u <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (u <= p[i][0]) { const [a, va] = p[i - 1], [b, vb] = p[i]; return va + ((vb - va) * (u - a)) / Math.max(1e-6, b - a); }
  return p[p.length - 1][1];
};

/** what a frame's weapon is made of on the sheet, texel by texel: the old blade and its crumbs (1), the guard's and the pommel's metal (its tone, 1 dark to 4 light) */
export interface BladeMask { old: Uint8Array; metal: Uint8Array }
/** the masks of one frame, read on the sheet's own texels (never on recoloured ones) */
export function bladeMask(orig: Uint8Array, fw: number, fh: number, f: BladeFrame, s: BladeSheet): BladeMask {
  const old = new Uint8Array(fw * fh), metal = new Uint8Array(fw * fh), steel = s.steel.map(num), creams = new Set([...s.steel.slice(0, 2), ...s.creams].map(num));
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < fw && y < fh;
  // the rig's three rows, segment by segment (blade2: the light row on the line, the second light then the dark edge below a flat blade, behind a steep one); a derived frame moved some of
  // them by a texel: looked for one texel aside too
  for (let p = 0; p + 3 < f.line.length; p += 2) {
    const [hx, hy, tx, ty] = f.line.slice(p, p + 4), dx = tx - hx, dy = ty - hy, flat = Math.abs(dx) >= Math.abs(dy), n = Math.max(1, Math.abs(dx), Math.abs(dy)), [px, py] = flat ? [0, 1] : [1, 0];
    for (let i = 0; i <= n; i++) {
      const x = Math.round(hx + (dx * i) / n), y = Math.round(hy + (dy * i) / n);
      for (let k = 0; k < 3; k++) for (const o of [0, -1, 1]) {
        const X = x + (k + o) * px, Y = y + (k + o) * py;
        if (inside(X, Y) && orig[(Y * fw + X) * 4 + 3] >= 128 && key(orig, (Y * fw + X) * 4) === steel[k]) { old[Y * fw + X] = 1; if (!o) break; }
      }
    }
  }
  const L = f.line, hx = L[0], hy = L[1], len = Math.hypot(L[L.length - 2] - hx, L[L.length - 1] - hy), ux = (L[L.length - 2] - hx) / len, uy = (L[L.length - 1] - hy) / len;
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
    const j = y * fw + x, i = j * 4;
    if (orig[i + 3] < 128) continue;
    const a = (x - hx) * ux + (y - hy) * uy, r = Math.abs((x - hx) * uy - (y - hy) * ux);
    if (f.pommel && Math.hypot(x - f.pommel[0], y - f.pommel[1]) <= f.pommel[2]) continue;
    if (a >= -4 && a <= len + 2 && r <= 4.5 && creams.has(key(orig, i)) && !inAny(f.front, x, y)) old[j] = 1;
    if (inAny(f.cut, x, y)) old[j] = 1;
    if (inAny(f.crumbs, x, y) && Math.max(orig[i], orig[i + 1], orig[i + 2]) - Math.min(orig[i], orig[i + 1], orig[i + 2]) <= 12) old[j] = 1;
  }
  scraps(orig, old, f, fw, fh);
  for (const [x0, y0, x1, y1] of f.slit ?? []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * fw + x) * 4; if (orig[i + 3] < 128 || Math.max(orig[i], orig[i + 1], orig[i + 2]) <= 52) old[y * fw + x] = 1; }
  // the guard's and the pommel's metal: the lit warm texels on their pinned places (their dark contour stays)
  const tone = (i: number) => { const l = (0.3 * orig[i] + 0.59 * orig[i + 1] + 0.11 * orig[i + 2]) / 255; return l < 0.3 ? 1 : l < 0.42 ? 2 : l < 0.6 ? 3 : 4; };
  const warm = (i: number) => orig[i + 3] >= 128 && Math.max(orig[i], orig[i + 1], orig[i + 2]) >= 78 && orig[i] - orig[i + 2] >= 24;
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
    const j = y * fw + x;
    if (old[j] || !warm(j * 4)) continue;
    if (f.pommel && Math.hypot(x - f.pommel[0], y - f.pommel[1]) <= f.pommel[2]) { metal[j] = tone(j * 4); continue; }
    if (distTo(f.guard, x, y) <= (f.thick ?? 1.35)) metal[j] = tone(j * 4);
  }
  return { old, metal };
}
/** the scraps the generated blade left beside the redrawn one: what the old blade alone tied to the body, a few texels near its line, goes with it */
const SCRAP = { size: 26, reach: 16 };
function scraps(orig: Uint8Array, old: Uint8Array, f: BladeFrame, fw: number, fh: number): void {
  const seen = new Uint8Array(fw * fh), solid = (j: number) => orig[j * 4 + 3] >= 128 && !old[j];
  for (let s = 0; s < fw * fh; s++) {
    if (seen[s] || !solid(s)) continue;
    const part = [s]; seen[s] = 1;
    for (let k = 0; k < part.length; k++) {
      const x = part[k] % fw, y = (part[k] - x) / fw;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v, j = Y * fw + X; if (X >= 0 && Y >= 0 && X < fw && Y < fh && !seen[j] && solid(j)) { seen[j] = 1; part.push(j); } }
    }
    if (part.length <= SCRAP.size && part.some((j) => distTo(f.line, j % fw, Math.floor(j / fw)) <= SCRAP.reach)) for (const j of part) old[j] = 1;
  }
}
/** the distance from a texel to a polyline (0.6 texel past its ends) */
function distTo(p: readonly number[], x: number, y: number): number {
  let best = Infinity;
  for (let k = 0; k + 3 < p.length; k += 2) {
    const [ax, ay, bx, by] = p.slice(k, k + 4), l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2));
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
  }
  return best;
}
/** the hash of a sheet's masks: what the file's lines take out of the sheet and recolour on it; pinned with the operator's approval, checked at load */
export function bladesFingerprint(masks: readonly (BladeMask | null)[]): string {
  let h = 0x811c9dc5;
  masks.forEach((m, n) => { if (m) for (let j = 0; j < m.old.length; j++) { const v = m.old[j] | (m.metal[j] << 1); if (v) for (const b of [n, j & 255, j >> 8, v]) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } } });
  return h.toString(16).padStart(8, '0');
}

/** a blade's texels in one frame, before anything stands in front of them: [texel, colour] */
type Drawn = Map<number, RGB>;
/** the line a new blade follows in a frame: where it starts, where the sheet's tip is */
const lineOf = (f: BladeFrame) => {
  const L = f.line, x0 = L[0], y0 = L[1], tx = L[L.length - 2], ty = L[L.length - 1], l = Math.hypot(tx - x0, ty - y0), k = (f.from ?? 0) / l;
  return { hx: x0 + (tx - x0) * k, hy: y0 + (ty - y0) * k, tx, ty };
};

/** the blade turned by `turn` radians round its guard, at `scale` of its length: its texels, column by column (row by row when it stands), so every band keeps one even staircase; null when a
 *  texel of it would leave the cell, its transparent ring, the rows the arena drops or the ground */
function trace(f: BladeFrame, w: BladeShape, s: BladeSheet, fw: number, turn: number, scale: number): Drawn | null {
  const { hx, hy, tx, ty } = lineOf(f), full = Math.hypot(tx - hx, ty - hy), len = full * w.length * scale, c = Math.cos(turn), q = Math.sin(turn);
  const ex = (tx - hx) / full, ey = (ty - hy) / full, dx = ex * c - ey * q, dy = ex * q + ey * c;
  // the cutting edge's side: under a blade that points at the opponent, before a raised one, above one that points back (the wrist turns with the arm)
  const e = f.flip ? -1 : 1, nx = dy * e, ny = -dx * e;
  const flat = Math.abs(ex) >= Math.abs(ey), dM = flat ? dx : dy, dm = flat ? dy : dx, nm = flat ? ny : nx, k = 1 / Math.abs(dM), side = Math.sign(nm) || 1;
  const hM = Math.round(flat ? hx : hy), hm = flat ? hy : hx, dir = Math.sign(dM) || 1, steps = Math.round(len * Math.abs(dM)), out: Drawn = new Map();
  const bands = w.bands.map(rgb), contour = rgb(w.contour), edge = w.edge ? rgb(w.edge) : null, core = w.core ? rgb(w.core[0]) : null, mark = w.marks ? rgb(w.marks.colour) : null;
  for (let i = 0; i <= steps; i++) {
    const a = i / Math.abs(dM), u = Math.min(1, a / len);
    const width = at(w.width, u);
    const share = w.belly === undefined ? 0.5 : typeof w.belly === 'number' ? w.belly : at(w.belly, u);
    const lean = (((w.bow ?? 0) * len) / 60) * 4 * u * (1 - u) + (w.wave ? w.wave[0] * Math.sin((2 * Math.PI * a) / w.wave[1]) * Math.min(1, a / 5) * Math.min(1, (len - a) / 5) : 0);
    // from its lit side (above, or before a standing blade) to its shaded one, in whole texels: the thickness first, then the place, so two neighbours never differ by the rounding alone;
    // the teeth grow on the cutting edge, the back stays even
    const tooth = w.teeth && u >= w.teeth[2] && u <= w.teeth[3] ? Math.round(w.teeth[0] * k * (1 - (a % w.teeth[1]) / w.teeth[1])) : 0;
    const flesh = Math.max(1, Math.round(width * k)), mid = hm + dm * a + side * k * (lean + width * (share - 0.5)), n = flesh + tooth, lo = Math.round(mid - (flesh - 1) / 2) - (side < 0 ? tooth : 0);
    const edgeAt = side > 0 ? n - 1 : 0, M = hM + dir * i;
    for (let t = 0; t < n; t++) {
      const x = flat ? M : lo + t, y = flat ? lo + t : M;
      if (x < 1 || x > fw - 2 || y < s.top || y > s.foot) return null;
      const dark = n >= 3 && (t === n - 1 || (!!w.ring && t === 0 && n >= 5));
      const first = w.ring && n >= 5 ? 1 : 0, inner = n >= 3 ? n - 1 - first : n, b = t - first;
      let col: RGB = dark ? contour : bands[Math.min(bands.length - 1, Math.floor((b / Math.max(1, inner)) * bands.length))];
      const cut = edgeAt ? (n >= 3 ? n - 2 : n - 1) : first;
      if (core && u >= w.core![1] && u <= w.core![2] && n >= 4 && t === first + Math.floor((inner - 1) / 2) + (inner % 2 ? 0 : 1)) col = core;
      if (mark && w.marks && u >= w.marks.from && u <= w.marks.to && !dark) {
        const g = (a + (w.marks.slant ? t * 1.4 : 0)) % w.marks.every, centre = !w.marks.middle || t === first + Math.floor(inner / 2);
        if (g < w.marks.long && centre) col = mark;
      }
      if (edge && t === cut && !dark && u > 0.06) col = edge;
      out.set(y * fw + x, col);
    }
  }
  return out;
}
/** the blade as it fits the frame: turned round the guard by the least angle that keeps it whole in the cell and above the ground (a broad blade lying on the ground lies on it, not in it),
 *  shortened by a tenth at most when no turn does */
export function fitBlade(f: BladeFrame, w: BladeShape, s: BladeSheet, fw: number): { texels: Drawn; turn: number; scale: number } | null {
  for (const scale of [1, 0.95, 0.9]) for (let k = 0; k <= 24; k++) for (const sg of k ? [1, -1] : [1]) {
    const turn = (sg * k * Math.PI) / 360, texels = trace(f, w, s, fw, turn, scale);
    if (texels) return { texels, turn, scale };
  }
  return null;
}

/** what the guard adds to the sheet's own, in the frame of the crossguard's middle: `s` toward the tip, `r` across, positive on the cutting edge's side; its colour (0 dark to 3 light, 4 the
 *  contour), or null */
function guardShape(kind: BladeShape['guard']['kind'], size: number, s: number, r: number, half: number): number | null {
  if (kind === 'cup') {
    // a rapier's cup: a bowl before the hand, round toward the blade
    const q = (s / (size * 0.72)) ** 2 + (r / size) ** 2;
    if (s < -0.5 || q > 1) return null;
    return q > 0.72 ? 4 : r < -size * 0.25 ? 3 : r < size * 0.35 ? 2 : 1;
  }
  if (kind === 'shell') {
    // a cutlass's shell: the plate on the edge's side, past the fingers
    const q = ((s + 1.5) / (size * 0.8)) ** 2 + ((r - size * 0.55) / size) ** 2;
    if (q > 1 || r < -1) return null;
    return q > 0.68 ? 4 : s > 0 ? 3 : 2;
  }
  if (kind === 'bow') {
    // a sabre's knuckle bow: from the guard's edge end back to the pommel, outside the fingers
    const t = -s / 13;
    if (t < 0 || t > 1) return null;
    const c = size * Math.sqrt(Math.max(0, 1 - (t * 1.02 - 0.12) ** 2 * 0.9)) + 1.2;
    return Math.abs(r - c) <= 0.75 ? 3 : r > c && r - c <= 1.6 ? 4 : null;
  }
  if (kind === 'cross') {
    // a greatsword's long crossguard: thick, its ends spread
    const L = half + size, w = Math.abs(r) > L - 2.2 ? 2.2 : 1.35;
    if (Math.abs(r) > L || Math.abs(s) > w + 0.8) return null;
    return Math.abs(s) > w || Math.abs(r) > L - 0.8 ? 4 : s > 0.2 ? 3 : 2;
  }
  if (kind === 'fangs') {
    // two fangs bent toward the tip at the guard's ends
    const a = Math.abs(r) - (half - 0.6), b = 1.5 * (1 - s / size);
    if (s < 0 || s > size || a < -b || a > 0.9) return null;
    return a > 0.2 ? 4 : 3;
  }
  return null;
}

/** one frame of a sheet with a weapon in the place of its own blade (a new array). `rgba`: the frame as Ren shows it (his colours); the masks were read on the sheet's own texels */
export function bladeFrame(rgba: Uint8Array, fw: number, fh: number, f: BladeFrame, m: BladeMask, w: BladeShape, s: BladeSheet): Uint8Array {
  const out = Uint8Array.from(rgba), hole = new Uint8Array(fw * fh), mine = new Uint8Array(fw * fh);
  for (let j = 0; j < fw * fh; j++) if (m.old[j]) { hole[j] = 1; out[j * 4] = out[j * 4 + 1] = out[j * 4 + 2] = out[j * 4 + 3] = 0; }
  const body = (j: number) => out[j * 4 + 3] >= 128, put = (j: number, c: RGB) => { out[j * 4] = c[0]; out[j * 4 + 1] = c[1]; out[j * 4 + 2] = c[2]; out[j * 4 + 3] = 255; };
  const fit = fitBlade(f, w, s, fw);
  if (!fit) throw new Error('a blade that fits no turn of its frame');
  // the body under the old blade, where the new one leaves it bare: a hole with the body on both sides of it takes the colour most of its neighbours have, ring by ring
  fillBody(out, hole, fw, fh);
  // the guard's metal in the weapon's own, tone for tone
  const ramp = w.guard.ramp.map(rgb);
  for (let j = 0; j < fw * fh; j++) if (m.metal[j]) put(j, ramp[m.metal[j] - 1]);
  // the blade: in front of the body only where the sheet's own passes in front of it
  const g = f.guard, gx = (g[0] + g[g.length - 2]) / 2, gy = (g[1] + g[g.length - 1]) / 2;
  for (const [j, c] of fit.texels) {
    const x = j % fw, y = (j - x) / fw;
    if (m.metal[j] || inAny(f.front, x, y)) continue;
    if (body(j) && !hole[j] && !(f.over && distTo(g, x, y) > 1.8)) continue;
    put(j, c); mine[j] = 1;
  }
  // what the guard adds: over the blade's foot and the empty texels, never over the hand
  if (w.guard.kind !== 'bar') {
    const { hx, hy, tx, ty } = lineOf(f), l = Math.hypot(tx - hx, ty - hy), dx = (tx - hx) / l, dy = (ty - hy) / l, e = f.flip ? -1 : 1, half = Math.hypot(g[g.length - 2] - g[0], g[g.length - 1] - g[1]) / 2, dark = rgb(w.contour);
    // the guard's own axes: across it, and square to it toward the tip
    let ax = (g[g.length - 2] - g[0]) / (2 * half), ay = (g[g.length - 1] - g[1]) / (2 * half);
    if (ax * dy * e - ay * dx * e < 0) { ax = -ax; ay = -ay; }
    let sx = -ay, sy = ax; if (sx * dx + sy * dy < 0) { sx = -sx; sy = -sy; }
    const size = w.guard.size ?? 4;
    // the middle of what is added: the blade's foot on the guard's line
    const t = (hx - gx) * ax + (hy - gy) * ay, cx = w.guard.kind === 'cross' || w.guard.kind === 'fangs' ? gx : gx + ax * t, cy = w.guard.kind === 'cross' || w.guard.kind === 'fangs' ? gy : gy + ay * t;
    for (let y = Math.max(s.top, Math.floor(gy - 20)); y <= Math.min(s.foot, gy + 20); y++) for (let x = Math.max(1, Math.floor(gx - 20)); x <= Math.min(fw - 2, gx + 20); x++) {
      const v = guardShape(w.guard.kind, size, (x - cx) * sx + (y - cy) * sy, (x - cx) * ax + (y - cy) * ay, half), j = y * fw + x;
      if (v === null || inAny(f.front, x, y)) continue;
      const own = (x - cx) * sx + (y - cy) * sy >= 0 && distTo(g, x, y) <= (w.guard.kind === 'cup' ? 6 : 3.2);
      if (body(j) && !mine[j] && !m.metal[j] && !hole[j] && !own) continue;
      put(j, v === 4 ? dark : ramp[v]); mine[j] = 1;
    }
  }
  return out;
}
/** the holes left in the body by what was taken out (`hole`), filled ring by ring; the others stay empty */
function fillBody(out: Uint8Array, hole: Uint8Array, fw: number, fh: number): void {
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < fw && y < fh && out[(y * fw + x) * 4 + 3] >= 128;
  const want: number[] = [], done: number[] = [];
  for (let j = 0; j < fw * fh; j++) {
    if (!hole[j]) continue;
    const x = j % fw, y = (j - x) / fw;
    let sides = 0, across = 0;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= 7; k++) { const X = x + u * k, Y = y + v * k; if (X < 0 || Y < 0 || X >= fw || Y >= fh) break; if (hole[Y * fw + X]) continue; if (solid(X, Y)) { sides++; across |= u ? (u > 0 ? 1 : 2) : v > 0 ? 4 : 8; } break; }
    if (sides >= 3 || (across & 3) === 3 || (across & 12) === 12) want.push(j);
  }
  for (let left = want; left.length;) {
    const take: [number, number][] = [], rest: number[] = [];
    for (const j of left) {
      const x = j % fw, y = (j - x) / fw, votes = new Map<number, number>();
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ((u || v) && solid(x + u, y + v)) { const c = key(out, ((y + v) * fw + x + u) * 4); votes.set(c, (votes.get(c) ?? 0) + (u && v ? 1 : 2)); }
      let best = -1, n = 0;
      for (const [c, k] of votes) if (k > n || (k === n && c < best)) { best = c; n = k; }
      if (n >= 2) take.push([j, best]); else rest.push(j);
    }
    if (!take.length) break;
    for (const [j, c] of take) { out[j * 4] = c >> 16; out[j * 4 + 1] = (c >> 8) & 255; out[j * 4 + 2] = c & 255; out[j * 4 + 3] = 255; done.push(j); }
    left = rest;
  }
  // what was filled only stays where the body holds it: no thread hanging from a hem
  for (let cut = true; cut;) {
    cut = false;
    for (const j of done) {
      if (out[j * 4 + 3] < 128) continue;
      const x = j % fw, y = (j - x) / fw;
      let n = 0;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ((u || v) && solid(x + u, y + v)) n++;
      if (n < 5) { out[j * 4] = out[j * 4 + 1] = out[j * 4 + 2] = out[j * 4 + 3] = 0; cut = true; }
    }
  }
}

/** the weapon worn, drawn on a sheet's frames: frame n of the sheet (its texels as Ren shows them) with the weapon in his hand; null for the training sword (the sheet's own blade), a sheet or
 *  a weapon the file does not hold, and in production a file the operator has not approved. The masks must be the approved ones (a mismatch throws: the file and the export disagree) */
export function sheetBlade(file: BladesFile, sheetId: string, weapon: string, frames: readonly NamedFrame[], fw: number, fh: number, mode: 'approved' | 'candidate' = 'approved'): ((n: number, rgba: Uint8Array) => Uint8Array) | null {
  const s = file.sheets[sheetId], w = file.weapons[weapon];
  if (!s || !w) return null;
  if (mode === 'approved' && !(file.approved && file.approval?.by && file.approval?.date)) return null;
  const masks = frames.map((f) => (s.frames[f.name] ? bladeMask(f.rgba, fw, fh, s.frames[f.name], s) : null)), fp = bladesFingerprint(masks);
  if (mode === 'approved' && s.fingerprint !== fp) throw new Error(`${sheetId}: blade masks ${fp} are not the approved masks ${s.fingerprint}`);
  return (n, rgba) => { const m = masks[n]; return m ? bladeFrame(rgba, fw, fh, s.frames[frames[n].name], m, w, s) : rgba; };
}
