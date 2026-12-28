import { hsv, linLum, maskFingerprint, type Ramp, type Rect } from './Variants';
import { frameSkin, recolor, type NamedFrame, type PaletteMask } from './FighterSkins';

/** Ren's look in a version 2 game (journal Passes PR1 / PR2; the operator, word for word: « par defaut je veux que le personnage est une couleur mate de peau
 *  des cheveux  hâlée et gris  et une cape soit aesoiaw ou ivoire », then « Yes, ivory cloak »): one Ren, tan skin, grey hair, an ivory cloak, a fixed variant
 *  recoloured once on the texels of his two approved sheets (hero-x2-v4 in town, on the squares, in the portraits; his combat sheet in the duel). The generic
 *  fighters' way (journal Passes GS1 / GS2, FighterSkins.ts): the sheets and their exports stay as they are; a material map, a pure function of the sheet and of
 *  settings recorded in art-lab/characters/variants/hero.json, picks the skin, the hair and the cloak; a masked texel takes the target ramp's colour at its
 *  luminance rank (the sprite shader's formula); the file reaches production only approved by the operator, each sheet's material fingerprint checked at load.
 *  - the skin and the cloak have colours of their own (three skin tones; the cloak's blues): FighterSkins' palette mask, as for the generic fighters;
 *  - the hair has none (its browns are the gloves', the straps' and the boots'): a hair colour counts only inside the frame's head rectangle (`head`, written
 *    by tools/art-lab/hero-look.mjs from the figure and corrected by hand), less the rectangles `clear` (the eyes and brows, a hilt by the head), plus `paint`;
 *  - the ranges are pinned in the file (one per material, over both sheets): the town sprite and the fighter take the same colour for the same texel.
 *  Outlines (HSV value under 0.25) never change. Today's game never loads this module: its callers are the version 2's pages only. */

export type HeroMaterial = 'skin' | 'hair' | 'cloak';
export const MATERIALS: readonly HeroMaterial[] = ['skin', 'hair', 'cloak'];
/** what a look chooses: a ramp per material, and the eyes, two tones laid as they are on the irises placed by eye (`HeroSheetLook.iris`) */
export type LookPart = HeroMaterial | 'eyes';

export interface HairMask {
  /** the material's colours (6 hex digits): the hair's only inside the frame's head rectangle */
  colours: string[];
  /** per frame name, the head rectangle (x0, y0, x1, y1 inclusive, texels of the frame, y down); absent (the cloak) = the whole frame */
  head?: Record<string, Rect>;
  /** listed colours count even under the outline value (the cloak's deepest fold, 23263f, sits at 0.247); default false */
  outline?: boolean;
  /** per frame name, rectangles never hair (the eyes and the brows, a hilt or a glove by the head) */
  clear?: Record<string, Rect[]>;
  /** the colours the first `clear` rectangle of a frame protects (the eyes' and lashes' browns): the fringe crossing it, in other browns, is hair; absent = every
   *  colour (the other rectangles always protect every colour) */
  eyes?: string[];
  /** per frame name, each eye's own rectangle, protecting the `eyes` colours only; with it, every `clear` rectangle protects every colour (journal Passe PR7:
   *  the band across the whole face left the side locks and the brows in the original's browns under any other hair) */
  eyeBox?: Record<string, Rect[]>;
  /** per frame name, rectangles whose every non-outline, non-skin texel is hair, whatever its colour */
  paint?: Record<string, Rect[]>;
  /** the smallest group of touching hair texels kept (8-connected; default 1) */
  minPart?: number;
  /** keeps the largest group and the groups with a texel within `join` texels (Chebyshev) of it, no chaining: a raised glove, a hilt or a strap in the head
   *  rectangle is a group apart from the hair (the combat sheet); absent = every group */
  join?: number;
  /** the hair grows out of its head rectangle through its own colours, 8-connected, at most `grow` steps (a spike or a nape past the rectangle in a fall, a
   *  knockout); never through the skin or a cleared rectangle; absent = the rectangle bounds the hair */
  grow?: number;
  /** the hair's contour colours (warm browns under the outline value): one of them in the head rectangle becomes hair when a hair texel touches it (4-connected)
   *  and no skin texel does (8-connected), two passes; a reddish contour round silver hair would read as a brown halo. The face's contour, next to the skin, stays */
  rim?: string[];
  /** how many texels of contour the hair takes, one a pass (default 2): the nape, a mass of contour browns under the hair, needs more */
  rimSteps?: number;
}
/** Ren's face in each frame (journal Passe PR7, the operator's « La faire, défauts nettoyés d'abord »): he wears gloves, his face and his neck are his only skin */
export interface FaceZone {
  /** per frame name, the window of the face, the ear and the neck: no texel outside it is skin (a highlight on the leather) */
  window: Record<string, Rect>;
  /** colours that are skin anywhere in the window, however few touch (the forehead between two locks, the ear) */
  light?: string[];
  /** a group of skin texels farther than this from the largest one (Chebyshev, no chaining) is a light on the hair, not the forehead seen through it */
  join?: number;
  /** colours that are skin in the window where at least 4 of the 8 neighbours are skin, outside the eyes: the chin's and the cheek's highlights, the mouth (it
   *  takes the ramp's end nearest to it: a mouth keeps its shape on every skin) */
  near?: string[];
  /** per frame name, the ear's and the neck's rectangles, where the `warm` colours touching skin are skin in shadow (elsewhere they light the hair) */
  ear?: Record<string, Rect[]>;
  warm?: string[];
}
export interface HeroSheetLook {
  skin: PaletteMask;
  /** the skin grows from the face through its shared tones (`skin.shade`, 8-connected, outlines excluded): an ear or a jaw in shadow, drawn in tones the
   *  neighbour rule leaves alone, stays skin and is not taken for a lock of hair (the combat sheet); absent = no growth */
  skinFlood?: boolean;
  /** per frame name, rectangles where a hair colour (lit) is skin: the neck's shadow under the jaw, painted in the hair's browns between the neck and the hood
   *  (the combat sheet; written by tools/art-lab/hero-look.mjs from the face, read again on the grid) */
  neck?: Record<string, Rect[]>;
  hair: HairMask; cloak: HairMask; fingerprint?: string;
  face?: FaceZone;
  /** the cloak's contour colours (a night blue under the outline value): one of them touching the cloak takes the cloak's hue at its own luminance, so an ivory
   *  cloak has no blue edge and its silhouette stays as dark (journal Passe PR7) */
  cloakRim?: string[];
  tidy?: Tidy;
  /** per frame name, the irises (journal Passe PR9, the operator's « il faudra aussi gerer la couleur des yeux »): x, y and 1 for the lit tone, 0 for the shaded one. The sheets draw
   *  most eyes in the pupil's black, with a brown texel or two: no colour rule finds an iris there, each is read by eye. A frame whose eyes are shut or hidden has none */
  iris?: Record<string, [number, number, number][]>;
}
/** the last pass over a frame's map (journal Passe PR8, the operator's C4 « nous devons encore faire un travail de nettoyage plus en precis concernant Les mélanges et le
 *  visage »): what a colour rule cannot tell, told by where the texel stands (inside the ear, over the eye, on the cheek's edge, at the tip of a lock) */
export interface Tidy {
  /** the lit browns that are the eyelid's or the brow's skin right over an eye, where they touch the face */
  brow: string[];
  /** the creams and the greys of the face's own edge (the chin, the nose, the ear's rim), never under the chin (the collar) */
  edge: string[];
  /** the neck's oranges, followed from the neck's rectangle down to the collar, six texels at most */
  neck?: string[];
  /** the reddish greys of the hair's edge, which take the hair's hue at their own luminance; `tip` only on the silhouette */
  tint: string[]; tip: string[];
  /** per frame name, the texels read by eye, applied last: a rectangle and what it holds, 0 as drawn (a strap against the hair), 1 skin whatever the colour (a white point on
   *  a cheek), 2 hair (a lock behind the blade or the arm), 4 the browns and the oranges alone are skin (an ear, a neck), 5 the oranges alone (an ear between two locks), 6 the lock beside it (a light over the eye), 8 an
   *  open mouth */
  put?: Record<string, [number, number, number, number, number][]>;
}
export interface HeroLookFile {
  approved: boolean;
  approval?: { by: string; date: string; note?: string } | null;
  ramps: Record<HeroMaterial, Record<string, Ramp>>;
  /** the look Ren shows: a ramp name per material (absent = that material keeps its texels) */
  look: Partial<Record<LookPart, string>>;
  /** the eyes' colours: the shaded tone, the lit tone */
  eyes?: Record<string, [string, string]>;
  /** each material's luminance range over both sheets (linear light), pinned */
  ranges: Record<HeroMaterial, [number, number]>;
  sheets: Record<string, HeroSheetLook>;
}

const toLin = (u: number): number => { const c = u / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const toSrgb = (l: number): number => Math.round(255 * Math.min(1, Math.max(0, l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)));
const OUTLINE = 0.25;
/** the irises in a map: their lit tone, their shaded one */
const IRIS = 9, IRIS_SHADE = 10;
const key = (px: Uint8Array, i: number) => (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
const inAny = (rs: Rect[] | undefined, x: number, y: number) => !!rs?.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);

/** the hair (or the cloak) of one frame (1 = the material), the skin already found left out */
export function frameHair(f: NamedFrame, fw: number, fh: number, h: HairMask, skin: Uint8Array): Uint8Array {
  const colours = new Set(h.colours.map((c) => parseInt(c, 16))), out = new Uint8Array(fw * fh), clear = h.clear?.[f.name], paint = h.paint?.[f.name];
  const head: Rect | undefined = h.head ? h.head[f.name] : [0, 0, fw - 1, fh - 1];
  const lit = (i: number) => hsv(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2])[2] >= OUTLINE;
  const eyes = h.eyes ? new Set(h.eyes.map((c) => parseInt(c, 16))) : null;
  const boxes = h.eyeBox ? h.eyeBox[f.name] ?? [] : null;
  const cleared = (x: number, y: number, i: number) => (boxes && eyes ? eyes.has(key(f.rgba, i)) && inAny(boxes, x, y) || inAny(clear, x, y)
    : !!clear?.some(([x0, y0, x1, y1], n) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && (n > 0 || !eyes || eyes.has(key(f.rgba, i)))));
  const usable = (x: number, y: number, i: number) => f.rgba[i + 3] >= 128 && !skin[y * fw + x] && !cleared(x, y, i);
  if (head) for (let y = Math.max(0, head[1]); y <= Math.min(fh - 1, head[3]); y++) for (let x = Math.max(0, head[0]); x <= Math.min(fw - 1, head[2]); x++) {
    const i = (y * fw + x) * 4;
    if (usable(x, y, i) && colours.has(key(f.rgba, i)) && (h.outline || lit(i))) out[y * fw + x] = 1;
  }
  const min = h.minPart ?? 1;
  if (min > 1) {
    const seen = new Uint8Array(out.length), stack: number[] = [], part: number[] = [];
    for (let j0 = 0; j0 < out.length; j0++) {
      if (!out[j0] || seen[j0]) continue;
      stack.push(j0); seen[j0] = 1; part.length = 0;
      while (stack.length) {
        const j = stack.pop()!, x = j % fw, y = (j - x) / fw;
        part.push(j);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, q = Y * fw + X; if (X >= 0 && Y >= 0 && X < fw && Y < fh && out[q] && !seen[q]) { seen[q] = 1; stack.push(q); } }
      }
      if (part.length < min && !part.some((j) => inAny(paint, j % fw, (j - (j % fw)) / fw))) for (const j of part) out[j] = 0;
    }
  }
  if (h.join !== undefined) joinLargest(out, fw, fh, h.join);
  for (let step = 0; step < (h.grow ?? 0); step++) {
    const prev = out.slice();
    let added = 0;
    for (let y = 1; y < fh - 1; y++) for (let x = 1; x < fw - 1; x++) {
      const j = y * fw + x, i = j * 4;
      if (prev[j] || !colours.has(key(f.rgba, i)) || !usable(x, y, i) || !lit(i)) continue;
      if (prev[j - 1] || prev[j + 1] || prev[j - fw] || prev[j + fw] || prev[j - fw - 1] || prev[j - fw + 1] || prev[j + fw - 1] || prev[j + fw + 1]) { out[j] = 1; added++; }
    }
    if (!added) break;
  }
  if (h.rim?.length && head) {
    const rim = new Set(h.rim.map((c) => parseInt(c, 16)));
    for (let pass = 0; pass < (h.rimSteps ?? 2); pass++) {
      const prev = out.slice();
      for (let y = Math.max(1, head[1]); y <= Math.min(fh - 2, head[3]); y++) for (let x = Math.max(1, head[0]); x <= Math.min(fw - 2, head[2]); x++) {
        const j = y * fw + x, i = j * 4;
        if (prev[j] || !rim.has(key(f.rgba, i)) || !usable(x, y, i)) continue;
        if (!(prev[j - 1] || prev[j + 1] || prev[j - fw] || prev[j + fw])) continue;
        let skinNear = false;
        for (let dy = -1; dy <= 1 && !skinNear; dy++) for (let dx = -1; dx <= 1; dx++) if (skin[j + dy * fw + dx]) { skinNear = true; break; }
        if (!skinNear) out[j] = 1;
      }
    }
  }
  if (paint) for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const i = (y * fw + x) * 4; if (inAny(paint, x, y) && usable(x, y, i) && lit(i)) out[y * fw + x] = 1; }
  return out;
}

/** keeps the largest 8-connected group of `m` and the groups with a texel within `join` texels of it (one step, no chaining) */
function joinLargest(m: Uint8Array, fw: number, fh: number, join: number): void {
  const label = new Int32Array(m.length).fill(-1), sizes: number[] = [];
  for (let j0 = 0; j0 < m.length; j0++) {
    if (!m[j0] || label[j0] >= 0) continue;
    const id = sizes.length, stack = [j0]; label[j0] = id; sizes.push(0);
    while (stack.length) {
      const j = stack.pop()!, x = j % fw, y = (j - x) / fw;
      sizes[id]++;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, q = Y * fw + X; if (X >= 0 && Y >= 0 && X < fw && Y < fh && m[q] && label[q] < 0) { label[q] = id; stack.push(q); } }
    }
  }
  if (sizes.length < 2) return;
  const big = sizes.indexOf(Math.max(...sizes)), keep = new Set([big]);
  for (let j = 0; j < m.length; j++) {
    if (label[j] !== big) continue;
    const x = j % fw, y = (j - x) / fw;
    for (let Y = Math.max(0, y - join); Y <= Math.min(fh - 1, y + join); Y++) for (let X = Math.max(0, x - join); X <= Math.min(fw - 1, x + join); X++) { const l = label[Y * fw + X]; if (l >= 0) keep.add(l); }
  }
  for (let j = 0; j < m.length; j++) if (m[j] && !keep.has(label[j])) m[j] = 0;
}

/** a frame's materials: 0 none, 1 skin, 2 hair, 3 cloak, 4 the neck's shadow (skin, outside the skin's range: a hair brown in shadow would stretch it and lighten
 *  the face; it takes the ramp's darkest stops), 5 the cloak's contour (the skin first; a cloak colour is never hair or skin) */
export function frameMaterials(f: NamedFrame, fw: number, fh: number, s: HeroSheetLook): Uint8Array {
  const skin = frameSkin(f, fw, fh, s.skin);
  const neck = s.neck?.[f.name], shadow = new Uint8Array(fw * fh);
  const face = s.face, win = face?.window[f.name], inWin = (x: number, y: number) => !face || (!!win && x >= win[0] && x <= win[2] && y >= win[1] && y <= win[3]);
  const lit = (i: number) => f.rgba[i + 3] >= 128 && hsv(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2])[2] >= OUTLINE;
  if (face) {
    const light = new Set((face.light ?? []).map((c) => parseInt(c, 16)));
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const j = y * fw + x;
      if (!inWin(x, y)) skin[j] = 0;
      else if (light.has(key(f.rgba, j * 4)) && lit(j * 4) && !inAny(s.skin.clear?.[f.name], x, y)) skin[j] = 1;
    }
    if (face.join !== undefined) joinLargest(skin, fw, fh, face.join);
  }
  if (neck) {
    const hairC = new Set(s.hair.colours.map((c) => parseInt(c, 16)));
    for (const [x0, y0, x1, y1] of neck) for (let y = Math.max(0, y0); y <= Math.min(fh - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(fw - 1, x1); x++) {
      const i = (y * fw + x) * 4;
      if (f.rgba[i + 3] >= 128 && hairC.has(key(f.rgba, i)) && hsv(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2])[2] >= OUTLINE) { skin[y * fw + x] = 1; shadow[y * fw + x] = 1; }
    }
  }
  if (s.skinFlood) {
    const shade = new Set((s.skin.shade ?? []).map((c) => parseInt(c, 16))), clear = s.skin.clear?.[f.name], stack: number[] = [];
    for (let j = 0; j < skin.length; j++) if (skin[j]) stack.push(j);
    while (stack.length) {
      const j = stack.pop()!, x = j % fw, y = (j - x) / fw;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy, q = Y * fw + X, i = q * 4;
        if (X < 0 || Y < 0 || X >= fw || Y >= fh || skin[q] || f.rgba[i + 3] < 128 || !shade.has(key(f.rgba, i)) || hsv(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2])[2] < OUTLINE || inAny(clear, X, Y) || !inWin(X, Y)) continue;
        skin[q] = 1; stack.push(q);
      }
    }
  }
  if (face && win) {
    // the ear and the neck in shadow, then the chin's highlight and the mouth: skin outside the skin's range
    const warm = new Set((face.warm ?? []).map((c) => parseInt(c, 16))), near = new Set((face.near ?? []).map((c) => parseInt(c, 16))), boxes = s.hair.eyeBox?.[f.name];
    for (let grown = true; grown;) {
      grown = false;
      const at = skin.slice();
      for (let y = Math.max(1, win[1]); y <= Math.min(fh - 2, win[3]); y++) for (let x = Math.max(1, win[0]); x <= Math.min(fw - 2, win[2]); x++) {
        const j = y * fw + x;
        if (at[j] || !inAny(face.ear?.[f.name], x, y) || !warm.has(key(f.rgba, j * 4)) || !lit(j * 4)) continue;
        for (let dy = -1; dy <= 1 && !skin[j]; dy++) for (let dx = -1; dx <= 1; dx++) if (at[j + dy * fw + dx]) { skin[j] = 1; shadow[j] = 1; grown = true; break; }
      }
    }
    const prev = skin.slice();
    for (let y = Math.max(1, win[1]); y <= Math.min(fh - 2, win[3]); y++) for (let x = Math.max(1, win[0]); x <= Math.min(fw - 2, win[2]); x++) {
      const j = y * fw + x;
      if (prev[j] || !near.has(key(f.rgba, j * 4)) || !lit(j * 4) || inAny(boxes, x, y)) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += prev[j + dy * fw + dx];
      if (n >= 4) { skin[j] = 1; shadow[j] = 1; }
    }
  }
  const cloak = frameHair(f, fw, fh, s.cloak, skin), hair = frameHair(f, fw, fh, s.hair, skin), out = new Uint8Array(fw * fh);
  for (let j = 0; j < out.length; j++) out[j] = shadow[j] ? 4 : skin[j] ? 1 : cloak[j] ? 3 : hair[j] ? 2 : 0;
  if (s.cloakRim?.length) {
    const rim = new Set(s.cloakRim.map((c) => parseInt(c, 16)));
    for (let pass = 0; pass < 2; pass++) {
      const prev = out.slice();
      for (let y = 1; y < fh - 1; y++) for (let x = 1; x < fw - 1; x++) {
        const j = y * fw + x;
        if (prev[j] || f.rgba[j * 4 + 3] < 128 || !rim.has(key(f.rgba, j * 4))) continue;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (prev[j + dy * fw + dx] === 3 || prev[j + dy * fw + dx] === 5) out[j] = 5;
      }
    }
  }
  if (s.tidy) tidyMap(f, fw, fh, s, s.tidy, out);
  for (const [x, y, lit] of s.iris?.[f.name] ?? []) out[y * fw + x] = lit ? IRIS : IRIS_SHADE;
  return out;
}

const AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] as const;
/** the last pass (`Tidy`), on the map itself: 6 a glint of forehead alone in the hair (it takes a neighbouring lock's colour), 7 the hair's edge (the hair's hue at its own
 *  luminance), 8 an open mouth (its own colours, darkened with the skin) */
function tidyMap(f: NamedFrame, fw: number, fh: number, s: HeroSheetLook, t: Tidy, out: Uint8Array): void {
  const col = (j: number) => key(f.rgba, j * 4), solid = (j: number) => f.rgba[j * 4 + 3] >= 128, lit = (j: number) => solid(j) && hsv(f.rgba[j * 4], f.rgba[j * 4 + 1], f.rgba[j * 4 + 2])[2] >= OUTLINE;
  const set = (l: readonly string[] | undefined) => new Set((l ?? []).map((c) => parseInt(c, 16)));
  const isSkin = (m: number) => m === 1 || m === 4, count = (m: Uint8Array, j: number, is: (v: number) => boolean) => AROUND.reduce((n, [dx, dy]) => n + (is(m[j + dy * fw + dx]) ? 1 : 0), 0);
  /** `at` over a rectangle, `times` passes, each reading the map as the last one left it */
  const pass = (r: Rect, times: number, at: (prev: Uint8Array, j: number, x: number, y: number) => number | undefined) => {
    for (let k = 0; k < times; k++) {
      const prev = out.slice(); let some = false;
      for (let y = Math.max(1, r[1]); y <= Math.min(fh - 2, r[3]); y++) for (let x = Math.max(1, r[0]); x <= Math.min(fw - 2, r[2]); x++) {
        const j = y * fw + x;
        if (!solid(j)) continue;
        const v = at(prev, j, x, y);
        if (v !== undefined && v !== prev[j]) { out[j] = v; some = true; }
      }
      if (!some) break;
    }
  };
  const boxes = s.hair.eyeBox?.[f.name] ?? [], win = s.face?.window[f.name], head = s.hair.head?.[f.name], edge = set(t.edge), brow = set(t.brow), hairC = set(s.hair.colours), rim = set(s.hair.rim);
  const throat = set(t.neck);
  /** on the silhouette */
  const bare = (j: number) => !solid(j - 1) || !solid(j + 1) || !solid(j - fw) || !solid(j + fw);
  const near = (x: number, y: number, by: number) => boxes.some(([x0, y0, x1, y1]) => x >= x0 - by && x <= x1 + by && y >= y0 - by && y <= y1 + by);
  if (win) {
    // the iris: a hair brown inside the eye (its box less its lash of one texel), or under the lash, the white or the iris already found
    for (const [x0, y0, x1, y1] of boxes) pass([x0 + 1, y0 + 1, x1 - 1, y1 - 1], 1, (m, j) => (m[j] === 2 ? 0 : undefined));
    for (const r of boxes) for (let y = Math.max(1, r[1]); y <= Math.min(fh - 1, r[3]); y++) for (let x = Math.max(0, r[0]); x <= Math.min(fw - 1, r[2]); x++) {
      const j = y * fw + x, up = j - fw;
      if (out[j] === 2 && solid(up) && out[up] === 0 && (!lit(up) || edge.has(col(up)) || inAny(boxes, x, y - 1))) out[j] = 0;
    }
    for (const [x0, y0, x1, y1] of boxes) pass([x0 - 2, y0 - 4, x1 + 2, y1 + 1], 3, (m, j) => (m[j] === 2 && brow.has(col(j)) && count(m, j, isSkin) > 0 ? 4 : undefined));
    // the light left over the lash without touching the face: the lock beside it
    for (const [x0, y0, x1] of boxes) pass([x0 - 2, y0 - 4, x1 + 2, y0], 1, (m, j) => (m[j] === 2 && brow.has(col(j)) ? 6 : undefined));
    // inside the ear, between two texels of skin
    for (const r of s.face?.ear?.[f.name] ?? []) pass(r, 3, (m, j) => ((m[j] === 2 || m[j] === 0 && hairC.has(col(j))) && lit(j) && (count(m, j, isSkin) >= (m[j] ? 5 : 2) || isSkin(m[j - 1]) && isSkin(m[j + 1]) || isSkin(m[j - fw]) && isSkin(m[j + fw])) ? 4 : undefined));
    // the chin: the lowest of the face's two lightest skins; the collar is under it
    const face = set((s.skin.skin ?? []).slice(0, 2));
    let chin = -1;
    for (let j = 0; j < out.length; j++) if (out[j] === 1 && face.has(col(j)) && count(out, j, isSkin) >= 3) chin = Math.max(chin, Math.floor(j / fw));
    pass([win[0], win[1], win[2], Math.min(win[3], chin + 1)], 2, (m, j, x, y) => (m[j] === 0 && lit(j) && edge.has(col(j)) && !inAny(boxes, x, y) && count(m, j, isSkin) >= (y > chin ? 3 : bare(j) ? 1 : 2) ? 4 : undefined));
    // the neck under the jaw, down to the collar, in its own oranges
    if (throat.size && s.neck?.[f.name]) for (const [x0, y0, x1, y1] of s.neck[f.name]) pass([x0 - 2, y0, x1 + 2, y1 + 6], 6, (m, j) => (m[j] !== 1 && m[j] !== 3 && m[j] !== 4 && lit(j) && throat.has(col(j)) && (m[j - 1] === 4 || m[j + 1] === 4 || m[j - fw] === 4) ? 4 : undefined));
    // a glint of forehead alone over the eyes, in the hair
    const top = boxes.length ? Math.min(...boxes.map((b) => b[1])) : Math.round((win[1] + win[3]) / 2), seen = new Uint8Array(out.length), groups: number[][] = [];
    for (let j0 = 0; j0 < out.length; j0++) {
      if (!isSkin(out[j0]) || seen[j0]) continue;
      const part = [j0]; seen[j0] = 1;
      for (let k = 0; k < part.length; k++) for (const [dx, dy] of AROUND) { const q = part[k] + dy * fw + dx; if (q >= 0 && q < out.length && isSkin(out[q]) && !seen[q]) { seen[q] = 1; part.push(q); } }
      groups.push(part);
    }
    const main = groups.reduce((a, b) => (b.length > a.length ? b : a), [] as number[]);
    for (const g of groups) if (g !== main && g.length <= 10 && g.every((j) => Math.floor(j / fw) <= top) && g.some((j) => count(out, j, (v) => v === 2) >= 3)) for (const j of g) out[j] = 6;
  }
  if (head) {
    const round: Rect = [head[0] - 1, head[1] - 1, head[2] + 1, head[3] + 1], clear = s.hair.clear?.[f.name], hair = (v: number) => v === 2, tint = set(t.tint), tip = set(t.tip);
    // the locks' tips and the browns between the hair and the skin (never by an eye: the lashes)
    pass(round, 3, (m, j, x, y) => (m[j] === 0 && (rim.has(col(j)) || hairC.has(col(j)) && count(m, j, isSkin) === 0) && !inAny(clear, x, y) && !near(x, y, 1) && count(m, j, hair) >= (count(m, j, isSkin) ? 2 : 1) ? 2 : undefined));
    pass(round, 1, (m, j, x, y) => {
      if (m[j] !== 0 || near(x, y, 1) || !count(m, j, hair) || count(m, j, isSkin)) return undefined;
      return tint.has(col(j)) || bare(j) && tip.has(col(j)) ? 7 : undefined;
    });
  }
  for (const [x0, y0, x1, y1, m] of t.put?.[f.name] ?? []) pass([x0, y0, x1, y1], 1, (prev, j) => {
    const v = prev[j];
    if (v === 1 && m !== 6 || v === 3 || v === 5) return undefined;
    if (m === 2) return hairC.has(col(j)) || rim.has(col(j)) ? 2 : undefined;
    if (m === 0) return 0;
    return lit(j) && (m !== 4 || hairC.has(col(j)) || throat.has(col(j))) && (m !== 5 || throat.has(col(j)) || brow.has(col(j))) ? (m === 1 || m === 5 ? 4 : m) : undefined;
  });
}
/** the material maps of a sheet's frames, in sheet order */
export const sheetMaterials = (frames: readonly NamedFrame[], fw: number, fh: number, s: HeroSheetLook): Uint8Array[] => frames.map((f) => frameMaterials(f, fw, fh, s));
/** the fingerprint the file records (the NPCs' FNV-1a over the maps in sheet order) */
export const lookFingerprint = maskFingerprint;

/** each material's luminance range over the frames of one or more sheets (linear light), over its lit texels only: a contour texel taken with the hair
 *  (`rim`) or the cloak's fold (`outline`) takes the ramp's darkest stop and does not stretch the range; null for a material that never shows */
export function materialRanges(sheets: ReadonlyArray<{ frames: readonly NamedFrame[]; maps: Uint8Array[] }>): Record<HeroMaterial, [number, number] | null> {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const { frames, maps } of sheets) frames.forEach((f, n) => { const m = maps[n]; for (let j = 0; j < m.length; j++) if (m[j] && m[j] < 4) { const i = j * 4; if (hsv(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2])[2] < OUTLINE) continue; const L = linLum(f.rgba[i], f.rgba[i + 1], f.rgba[i + 2]), k = m[j] - 1; if (L < lo[k]) lo[k] = L; if (L > hi[k]) hi[k] = L; } });
  const r = (k: number): [number, number] | null => (lo[k] <= hi[k] ? [lo[k], hi[k]] : null);
  return { skin: r(0), hair: r(1), cloak: r(2) };
}

/** a frame recoloured to a look (a new array; the frame untouched): each material at its pinned range on its ramp */
export function recolorLook(rgba: Uint8Array, map: Uint8Array, file: Pick<HeroLookFile, 'ramps' | 'ranges' | 'eyes'>, look: Partial<Record<LookPart, string>>): Uint8Array {
  let out: Uint8Array = look.hair || look.skin ? lockGlints(rgba, map) : rgba;
  MATERIALS.forEach((m, k) => {
    const name = look[m];
    if (!name) return;
    const ramp = file.ramps[m][name];
    if (!ramp) throw new Error(`hero look: no ${m} ramp "${name}"`);
    const mask = new Uint8Array(map.length);
    for (let j = 0; j < map.length; j++) mask[j] = map[j] === k + 1 || (k === 0 && map[j] === 4) || (k === 1 && map[j] === 6) ? 1 : 0;
    out = recolor(out, mask, file.ranges[m], ramp);
    if (m === 'cloak') out = hueRim(out, map, ramp, 5);
    if (m === 'hair') out = hueRim(out, map, ramp, 7);
    if (m === 'skin') out = darkMouth(out, map, file.ramps.skin, ramp);
  });
  if (look.eyes) {
    const tones = file.eyes?.[look.eyes];
    if (!tones) throw new Error(`hero look: no eyes "${look.eyes}"`);
    if (map.includes(IRIS) || map.includes(IRIS_SHADE)) {
      const [shade, lit] = tones.map((h) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16)));
      if (out === rgba) out = rgba.slice();
      for (let j = 0; j < map.length; j++) if (map[j] === IRIS || map[j] === IRIS_SHADE) out.set(map[j] === IRIS ? lit : shade, j * 4);
    }
  }
  return out;
}

/** a glint of forehead alone in the hair (material 6): the lock beside it, the middle one of its hair neighbours by luminance */
function lockGlints(rgba: Uint8Array, map: Uint8Array): Uint8Array {
  if (!map.includes(6)) return rgba;
  const out = rgba.slice(), fw = Math.round(Math.sqrt(map.length * 2 / 3)), L = (j: number) => linLum(rgba[j * 4], rgba[j * 4 + 1], rgba[j * 4 + 2]);
  for (let j = 0; j < map.length; j++) {
    if (map[j] !== 6) continue;
    let by: number[] = [];
    for (let r = 1; r <= 3 && by.length < 3; r++) { by = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (map[j + dy * fw + dx] === 2) by.push(j + dy * fw + dx); }
    if (!by.length) continue;
    const q = by.sort((a, b) => L(a) - L(b))[by.length >> 1];
    out.set(rgba.subarray(q * 4, q * 4 + 3), j * 4);
  }
  return out;
}

/** an open mouth (material 8): its own colours, darkened as the skin is against the lightest skin of the file, never lightened */
function darkMouth(rgba: Uint8Array, map: Uint8Array, skins: Record<string, Ramp>, ramp: Ramp): Uint8Array {
  if (!map.includes(8)) return rgba;
  const mid = (r: Ramp) => linLum(...([1, 3, 5].map((o) => parseInt(r[2].slice(o, o + 2), 16)) as [number, number, number])), k = Math.min(1, Math.sqrt(mid(ramp) / Math.max(...Object.values(skins).map(mid)))), out = rgba.slice();
  for (let j = 0; j < map.length; j++) if (map[j] === 8) for (let c = 0; c < 3; c++) out[j * 4 + c] = toSrgb(toLin(rgba[j * 4 + c]) * k);
  return out;
}

/** a contour (the cloak's, material 5; the hair's edge, 7) in the hue of the ramp's darkest stop, each texel at its own luminance */
function hueRim(rgba: Uint8Array, map: Uint8Array, ramp: Ramp, of: number): Uint8Array {
  if (!map.includes(of)) return rgba;
  const out = rgba.slice(), [r, g, b] = [1, 3, 5].map((o) => toLin(parseInt(ramp[0].slice(o, o + 2), 16))), L0 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  for (let j = 0; j < map.length; j++) {
    if (map[j] !== of) continue;
    const i = j * 4, k = linLum(rgba[i], rgba[i + 1], rgba[i + 2]) / L0;
    out[i] = toSrgb(r * k); out[i + 1] = toSrgb(g * k); out[i + 2] = toSrgb(b * k);
  }
  return out;
}

/** the gate: a function giving frame n of the sheet under Ren's look, or null when the sheet keeps its texels. `approved` (production) applies an approved file's
 *  look only to maps of the approved fingerprint (a mismatch throws); `candidate` (the DEV review) applies the file whatever its approval, `look` overriding it */
export function sheetLook(file: HeroLookFile, sheetId: string, frames: readonly NamedFrame[], fw: number, fh: number, mode: 'approved' | 'candidate' = 'approved', look?: Partial<Record<LookPart, string>>): ((n: number, rgba: Uint8Array) => Uint8Array) | null {
  if (mode === 'approved' && !(file.approved === true && !!file.approval?.by && !!file.approval?.date)) return null;
  const s = file.sheets[sheetId];
  if (!s) return null;
  const want = look ?? file.look;
  if (!want.eyes && !MATERIALS.some((m) => want[m])) return null;
  const maps = sheetMaterials(frames, fw, fh, s), fp = lookFingerprint(maps);
  if (mode === 'approved' && s.fingerprint !== fp) throw new Error(`${sheetId}: hero look maps ${fp} are not the approved maps ${s.fingerprint}`);
  return (n, rgba) => recolorLook(rgba, maps[n], file, want);
}
