// Ren's second silhouette in town (journal Passe PR13), art-lab/characters/exports/hero-f-x2-v1.png: on the exact model of hero-x2-v4 (frames, feet, stride, palette), never
// taller than him in any frame (the operator's note on S2: « s'assurer que notre silhouette femme ne rend pas le personnage plus grand que notre 1er silhouette »), one head in
// every frame, her colour maps (art-lab/characters/variants/hero-f.json) against their fingerprint and the sheet; and out of the game while she waits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const L = await load('/src/characters/HeroLook.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f)), json = (f) => JSON.parse(read(f).toString('utf8'));
const ID = 'hero-f-x2-v1', DIRS = ['down', 'downSide', 'side', 'upSide', 'up'], W = 64, H = 96, FOOT = 90;
const sheetOf = async (id) => { const s = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${id}.png`))), json(`art-lab/characters/exports/${id}.json`), false); return { ...s, by: Object.fromEntries(s.frames.map((f) => [f.name, f])) }; };
const her = await sheetOf(ID), him = await sheetOf('hero-x2-v4'), look = json('art-lab/characters/variants/hero-f.json').sheets[ID], his = json('art-lab/characters/variants/hero.json');
const on = (f, x, y) => f.rgba[(y * W + x) * 4 + 3] >= 128, rows = (f) => { let a = H, b = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(f, x, y)) { a = Math.min(a, y); b = Math.max(b, y); } return [a, b]; };
const maps = Object.fromEntries(her.frames.map((f) => [f.name, L.frameMaterials(f, W, H, look)]));

test('the sheet: the frames and the tags of hero-x2-v4, its colours only, a transparent ring, the feet on row 90', () => {
  assert.deepEqual(json(`art-lab/characters/exports/${ID}.json`).meta.frameTags.map((t) => [t.name, t.from, t.to]), json('art-lab/characters/exports/hero-x2-v4.json').meta.frameTags.map((t) => [t.name, t.from, t.to]));
  assert.equal(her.frames.length, 60); assert.equal(her.fw, W); assert.equal(her.fh, H);
  const colours = (s) => { const c = new Set(); for (const f of s.frames) for (let i = 0; i < W * H * 4; i += 4) if (f.rgba[i + 3]) c.add((f.rgba[i] << 16) | (f.rgba[i + 1] << 8) | f.rgba[i + 2]); return c; };
  const own = colours(him); for (const c of colours(her)) assert.ok(own.has(c), `#${c.toString(16)} is not in his palette`);
  for (const f of her.frames) {
    for (let i = 3; i < f.rgba.length; i += 4) assert.ok(f.rgba[i] === 0 || f.rgba[i] === 255, `${f.name}: a half-transparent texel`);
    for (let x = 0; x < W; x++) assert.ok(!on(f, x, 0) && !on(f, x, H - 1), f.name); for (let y = 0; y < H; y++) assert.ok(!on(f, 0, y) && !on(f, W - 1, y), f.name);
    const b = rows(f)[1]; assert.ok(b === FOOT || /walk\.[37]$/.test(f.name) && b < FOOT && b >= FOOT - 3, `${f.name}: the feet on row ${b}`);
  }
});

test('the stride: 14 texels a frame in profile, his, so she walks at his speed with her foot planted', async () => {
  const { walkSlide } = await load('/src/characters/Stride.ts'), slide = (s) => walkSlide(Array.from({ length: 8 }, (_, i) => ({ dir: 'side', anim: 'walk', i, rgba: s.by[`side/walk.${i}`].rgba })), 2);
  assert.equal(slide(her), 14); assert.equal(slide(him), 14);
  const foot = (f) => { let p = W, q = -1; const y = rows(f)[1]; for (let x = 0; x < W; x++) if (on(f, x, y)) { p = Math.min(p, x); q = Math.max(q, x); } return (p + q) / 2; };
  const step = (s) => [[0, 1], [1, 2], [4, 5], [5, 6]].map(([i, j]) => foot(s.by[`side/walk.${j}`]) - foot(s.by[`side/walk.${i}`])).sort((p, q) => p - q), med = (l) => (l[1] + l[2]) / 2;
  assert.ok(Math.abs(med(step(her)) - 14) <= 1, `her planted foot moves by ${step(her)}`);
});

test('never taller than Ren: the top of her head is never over his, standing or running, in the five views', () => {
  for (const d of DIRS) for (const [a, n] of [['idle', 4], ['walk', 8]]) {
    const top = (s) => Math.min(...Array.from({ length: n }, (_, i) => rows(s.by[`${d}/${a}.${i}`])[0]));
    assert.ok(top(her) >= top(him), `${d} ${a}: her top on row ${top(her)}, his on row ${top(him)}`);
  }
});

test('one person: the same face in every frame of a view, texel for texel', () => {
  for (const d of ['down', 'downSide', 'side']) {
    const face = (n) => { const [x0, y0, x1, y1] = look.face.window[n], f = her.by[n]; let s = ''; for (let y = y0; y <= Math.min(y1, y0 + 9); y++) for (let x = x0; x <= x1; x++) { const i = (y * W + x) * 4; s += f.rgba[i + 3] ? `${f.rgba[i]},${f.rgba[i + 1]},${f.rgba[i + 2]};` : '-;'; } return s; };
    const ref = face(`${d}/idle.0`).split(';');
    for (const f of her.frames) if (f.name.startsWith(`${d}/`)) { const own = face(f.name).split(';'); assert.ok(own.filter((c, i) => c !== ref[i]).length <= 6, `${f.name}: another face`); }
  }
});

test('the colour maps: the fingerprint of the file, the skin on the head alone, the eyes where a face shows, the ponytail in every frame, the ring never dyed', () => {
  assert.equal(L.lookFingerprint(her.frames.map((f) => maps[f.name])), look.fingerprint);
  for (const f of her.frames) {
    const m = maps[f.name], d = f.name.split('/')[0], [hx0, , hx1, hy1] = look.hair.head[f.name]; let hair = 0, tail = 0, iris = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = m[y * W + x]; if (v === 2) { hair++; if (x > hx1 || y > hy1) tail++; } if (v >= 9) iris++; if (v === 1 || v === 4) assert.ok(x >= hx0 && x <= hx1 && y <= hy1 + (f.name.endsWith('idle.3') ? 2 : 1) /* the breath's last frame: the head is a row up, the collar is not */, `${f.name}: skin at ${x},${y}`); }
    assert.ok(hair > 400, `${f.name}: ${hair} texels of hair`); assert.ok(tail > 40, `${f.name}: a ponytail of ${tail} texels`);
    assert.equal(iris, { down: 8, downSide: 5, side: 2, upSide: 0, up: 0 }[d], `${f.name}: the irises`);
  }
  // negative control: without its head rectangle and its ponytail a frame keeps its browns
  const bare = L.frameMaterials(her.by['side/walk.0'], W, H, { ...look, hair: { ...look.hair, head: {} }, tidy: { ...look.tidy, put: {} } }); assert.ok(!bare.includes(2));
});

test('any mix of his colours: her hair, her skin and her cloak take the ramps as they are, nothing else moves', () => {
  for (const [skin, hair, cloak, eyes] of [['tan', 'steel', 'ivory', undefined], ['ebony', 'green', 'crimson', 'violet'], ['light', 'silver', 'black', 'blue']]) for (const n of ['down/idle.0', 'side/walk.2', 'up/walk.5']) {
    const f = her.by[n], m = maps[n], r = L.recolorLook(f.rgba, m, his, { skin, hair, cloak, eyes }); let moved = 0;
    for (let j = 0; j < W * H; j++) { const same = [0, 1, 2, 3].every((q) => r[j * 4 + q] === f.rgba[j * 4 + q]); if (m[j] === 0) assert.ok(same, `${n}: a texel of no material moved`); else if (!same) moved++; }
    assert.ok(moved > 500, `${n}: ${moved} texels dyed`);
  }
});

test('approved by the operator: the sheet and the maps he saw; the game reads them through its two doors alone (journal Passe PR17)', () => {
  const m = json(`art-lab/characters/manifests/${ID}.manifest.json`); assert.equal(m.runtimeUse, 'production');
  const maps = json('art-lab/characters/variants/hero-f.json'), sha = crypto.createHash('sha256').update(read(`art-lab/characters/exports/${ID}.png`)).digest('hex');
  assert.ok(m.approved && m.status === 'approved' && m.approval.by && m.approval.note.includes(sha), 'the approved sheet is the one in the repository');
  assert.ok(maps.approved && maps.approval.by && maps.approval.note.includes(maps.sheets[ID].fingerprint), 'the approved maps are the ones in the file');
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|json)$/.test(e.name) ? [`${d}/${e.name}`] : []));
  assert.deepEqual(walk('src').filter((f) => /hero-f\b/.test(read(f).toString('utf8'))).sort(), ['src/arena/CombatCast.ts', 'src/characters/HeroLookCast.ts'], 'her sheets are named by the two casts alone');
});
