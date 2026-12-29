// Ren's run that alternates (journal Passe PR14), art-lab/characters/exports/hero-x2-v5.png, after the operator's note « nous avons un bug concernant le rythme marche/course
// pour la silhouette de base ( REN ) de  face, trois quarts face... »: hero-x2-v4 stood on the same leg in every facing but the profile. What is kept is the approved sheet's
// texel for texel (the standing frames, the profile run, every running head); each other run stands on one foot then on the other; the colour maps
// (art-lab/characters/variants/hero-x2-v5.json) are hero.json's, moved with each head; and it is out of the game while it waits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const L = await load('/src/characters/HeroLook.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f)), json = (f) => JSON.parse(read(f).toString('utf8'));
const ID = 'hero-x2-v5', W = 64, H = 96, FOOT = 90;
const sheetOf = async (id) => { const s = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${id}.png`))), json(`art-lab/characters/exports/${id}.json`), false); return { ...s, by: Object.fromEntries(s.frames.map((f) => [f.name, f])) }; };
const now = await sheetOf(ID), was = await sheetOf('hero-x2-v4'), FILE = json('art-lab/characters/variants/hero-x2-v5.json'), look = FILE.sheets[ID], HEADS = FILE.heads, his = json('art-lab/characters/variants/hero.json');
const on = (f, x, y) => x >= 0 && y >= 0 && x < W && y < H && f.rgba[(y * W + x) * 4 + 3] >= 128, at = (f, x, y) => (on(f, x, y) ? f.rgba.slice((y * W + x) * 4, (y * W + x) * 4 + 3).join() : '');
const bottom = (f) => { for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) if (on(f, x, y)) return y; return -1; };
/** the column of the foot on the ground: the middle of its last three rows */
const foot = (f) => { const b = bottom(f); let p = W, q = -1; for (let y = b - 2; y <= b; y++) for (let x = 0; x < W; x++) if (on(f, x, y)) { p = Math.min(p, x); q = Math.max(q, x); } return (p + q) / 2; };

test('the sheet: the frames, the tags and the colours of hero-x2-v4, a transparent ring, the feet on row 90, the flight over it', () => {
  assert.deepEqual(json(`art-lab/characters/exports/${ID}.json`).meta.frameTags.map((t) => [t.name, t.from, t.to]), json('art-lab/characters/exports/hero-x2-v4.json').meta.frameTags.map((t) => [t.name, t.from, t.to]));
  assert.equal(now.frames.length, 60);
  const colours = (s) => { const c = new Set(); for (const f of s.frames) for (let i = 0; i < W * H * 4; i += 4) if (f.rgba[i + 3]) c.add((f.rgba[i] << 16) | (f.rgba[i + 1] << 8) | f.rgba[i + 2]); return c; };
  const own = colours(was); for (const c of colours(now)) assert.ok(own.has(c), `#${c.toString(16)} is not in the approved palette`);
  for (const f of now.frames) {
    for (let i = 3; i < f.rgba.length; i += 4) assert.ok(f.rgba[i] === 0 || f.rgba[i] === 255, f.name);
    for (let x = 0; x < W; x++) assert.ok(!on(f, x, 0) && !on(f, x, H - 1), f.name); for (let y = 0; y < H; y++) assert.ok(!on(f, 0, y) && !on(f, W - 1, y), f.name);
    if (f.name.startsWith('side/')) continue; // the profile run is the approved one, its own rows
    const fly = /walk\.[37]$/.test(f.name); assert.equal(bottom(f), fly ? FOOT - 2 : FOOT, `${f.name}: the feet`);
  }
});

test('kept from the approved sheet, texel for texel: the standing frames, the profile run, and the head of every running frame', () => {
  const same = (a, b) => Buffer.from(a.rgba).equals(Buffer.from(b.rgba));
  for (const f of now.frames) if (/idle|^side/.test(f.name)) assert.ok(same(f, was.by[f.name]), `${f.name} changed`);
  assert.equal(Object.keys(HEADS).length, 32);
  for (const [n, h] of Object.entries(HEADS)) {
    const [x0, y0, x1, y1] = his.sheets['hero-x2-v4'].hair.head[h.from]; let miss = 0, all = 0;
    for (let y = y0; y <= y1 - 6; y++) for (let x = x0; x <= x1; x++) { const c = at(was.by[h.from], x, y); if (!c) continue; all++; if (at(now.by[n], x, y + h.dy) !== c) miss++; }
    assert.ok(all > 300 && miss <= 4, `${n}: ${miss} texels of ${all} differ from ${h.from}`);
  }
});

test('it alternates: from the front and the back the standing foot changes side with the half; in the three-quarter views it travels back under him twice a cycle', () => {
  for (const d of ['down', 'up']) {
    const head = (n) => { const [a, , b] = look.hair.head[`${d}/walk.${n}`]; return (a + b) / 2; }, side = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => Math.sign(foot(now.by[`${d}/walk.${n}`]) - head(n)));
    assert.deepEqual(side.slice(0, 4), Array(4).fill(side[0]), `${d}: ${side}`); assert.deepEqual(side.slice(4), Array(4).fill(-side[0]), `${d}: ${side}`);
  }
  for (const d of ['downSide', 'upSide']) for (const k of [0, 4]) {
    const c = [0, 1, 2].map((i) => foot(now.by[`${d}/walk.${k + i}`])); assert.ok(c[1] - c[0] >= 7 && c[2] - c[1] >= 9, `${d} from frame ${k}: the foot at ${c}`);
  }
  // negative control: the approved front run stands on one side of the head in seven frames of eight, and its three-quarter foot stays in place
  const side = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => { const [a, , b] = his.sheets['hero-x2-v4'].hair.head[`down/walk.${n}`]; return Math.sign(foot(was.by[`down/walk.${n}`]) - (a + b) / 2); });
  assert.ok(Math.abs(side.reduce((p, q) => p + q, 0)) >= 5, `${side}`);
});

test('the colour maps: the fingerprint of the file; the skin, the hair and the irises of each head those of the approved maps', () => {
  const maps = Object.fromEntries(now.frames.map((f) => [f.name, L.frameMaterials(f, W, H, look)])), old = Object.fromEntries(was.frames.map((f) => [f.name, L.frameMaterials(f, W, H, his.sheets['hero-x2-v4'])]));
  assert.equal(L.lookFingerprint(now.frames.map((f) => maps[f.name])), look.fingerprint);
  const count = (m, vs) => m.reduce((n, v) => n + (vs.includes(v) ? 1 : 0), 0);
  for (const f of now.frames) { const from = HEADS[f.name]?.from ?? f.name; for (const vs of [[1, 4], [2], [9, 10]]) assert.equal(count(maps[f.name], vs), count(old[from], vs), `${f.name}: material ${vs} against ${from}`); }
});

test('out of the game: the manifest and the maps wait, no module of src names the sheet', () => {
  const m = json(`art-lab/characters/manifests/${ID}.manifest.json`); assert.equal(m.approved, false); assert.notEqual(m.runtimeUse, 'production'); assert.equal(FILE.approved, false);
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|json)$/.test(e.name) ? [`${d}/${e.name}`] : []));
  for (const f of walk('src')) assert.ok(!/hero-x2-v5/.test(read(f).toString('utf8')), `${f} names it`);
});
