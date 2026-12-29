// Ren's town sheet hero-x2-v5 (journal Passe PR15): the front, the three-quarter front and the three-quarter back runs drawn again, because in hero-x2-v4 the same leg stood in every
// frame (the operator: « tu remarqueras que nous avons un bug concernant le rythme marche/course pour la silhouette de base ( REN ) de face, trois quarts face... »). Each measure is
// taken on hero-x2-v4 too, where it must fail: the negative witness. Of the back run
// one frame, which stood on the wrong foot (« Oui, corriger aussi le dos »). Everything else of the sheet is hero-x2-v4's, texel for texel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const L = await load('/src/characters/HeroLook.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const { walkSlide } = await load('/src/characters/Stride.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f)), json = (f) => JSON.parse(read(f).toString('utf8'));
const W = 64, H = 96, FOOT = 90, NEW = ['down', 'downSide', 'upSide'], EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];
const sheetOf = async (id) => { const s = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${id}.png`))), json(`art-lab/characters/exports/${id}.json`), false); return { ...s, by: Object.fromEntries(s.frames.map((f) => [f.name, f])) }; };
const now = await sheetOf('hero-x2-v5'), old = await sheetOf('hero-x2-v4');
const run = (s, d) => EIGHT.map((i) => s.by[`${d}/walk.${i}`]), BACK = 'up/walk.1', fresh = (n) => n === BACK || (NEW.includes(n.split('/')[0]) && n.includes('/walk'));
const on = (f, x, y) => x >= 0 && y >= 0 && x < W && y < H && f.rgba[(y * W + x) * 4 + 3] >= 128, same = (a, b) => Buffer.compare(Buffer.from(a.rgba), Buffer.from(b.rgba)) === 0;
const rows = (f) => { let a = H, b = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(f, x, y)) { a = Math.min(a, y); b = Math.max(b, y); } return [a, b]; };
/** the column of the foot he stands on: the middle of the run of texels, over the four lowest rows, that holds the lowest one */
function foot(f) {
  const low = rows(f)[1], col = Array.from({ length: W }, (_, x) => [0, 1, 2, 3].some((k) => on(f, x, low - k))); let a = 0; while (!on(f, a, low)) a++;
  let b = a; while (a > 0 && col[a - 1]) a--; while (b < W - 1 && col[b + 1]) b++; return (a + b) / 2;
}
/** warm leather texels of a box */
const leather = (f, [x0, y0, x1, y1]) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * W + x) * 4; if (on(f, x, y) && f.rgba[i] - f.rgba[i + 2] > 35 && f.rgba[i] > f.rgba[i + 1] * 1.25) n++; } return n; };

test('the sheet: hero-x2-v4\'s frames and tags, its colours only, whole texels, a clear ring, the 35 other frames texel for texel, no figure served twice', () => {
  const tags = (id) => json(`art-lab/characters/exports/${id}.json`).meta.frameTags.map((t) => [t.name, t.from, t.to]);
  assert.deepEqual(tags('hero-x2-v5'), tags('hero-x2-v4')); assert.equal(now.frames.length, 60); assert.equal(now.fw, W); assert.equal(now.fh, H);
  const colours = (s) => { const c = new Set(); for (const f of s.frames) for (let i = 0; i < W * H * 4; i += 4) if (f.rgba[i + 3]) c.add((f.rgba[i] << 16) | (f.rgba[i + 1] << 8) | f.rgba[i + 2]); return c; }, his = colours(old);
  for (const c of colours(now)) assert.ok(his.has(c), `#${c.toString(16)} is not in his palette`);
  for (const f of now.frames) {
    assert.equal(same(f, old.by[f.name]), !fresh(f.name), `${f.name}: ${fresh(f.name) ? 'not drawn again' : 'touched'}`);
    for (let i = 3; i < f.rgba.length; i += 4) assert.ok(f.rgba[i] === 0 || f.rgba[i] === 255, `${f.name}: a half-transparent texel`);
    for (let x = 0; x < W; x++) assert.ok(!on(f, x, 0) && !on(f, x, H - 1), f.name); for (let y = 0; y < H; y++) assert.ok(!on(f, 0, y) && !on(f, W - 1, y), f.name);
  }
  for (const d of NEW) for (const i of EIGHT) for (const j of EIGHT) if (i < j) assert.ok(!same(run(now, d)[i], run(now, d)[j]), `${d}: frames ${i} and ${j} are one figure`);
});

test('the front run: he stands on one leg, then on the other, and the arms swap with them; in hero-x2-v4 the same leg stood seven frames of eight', () => {
  const legs = (s) => { const c = run(s, 'down').map(foot), mid = 31.5, a = [0, 1, 2].map((i) => Math.sign(c[i] - mid)), b = [4, 5, 6].map((i) => Math.sign(c[i] - mid)); return a.every((v) => v === a[0]) && b.every((v) => v === -a[0]); };
  assert.ok(legs(now), run(now, 'down').map(foot).join(' ')); assert.ok(!legs(old), 'the negative witness');
  // the second half is the first one mirrored: closer to its mirror than to itself, from the shoulders down
  const lum = (f, x, y) => { const i = (y * W + x) * 4; return on(f, x, y) ? 0.3 * f.rgba[i] + 0.59 * f.rgba[i + 1] + 0.11 * f.rgba[i + 2] : null; };
  const like = (p, q, at) => { let n = 0, u = 0; for (let y = 40; y <= FOOT; y++) for (let x = 0; x < W; x++) { const a = lum(p, x, y), b = lum(q, at === null ? x : at - x, y); if (a === null && b === null) continue; u++; if (a !== null && b !== null && Math.abs(a - b) < 20) n++; } return n / u; };
  const mirrored = (s) => [0, 1, 2, 3].map((t) => { const f = run(s, 'down'); return Math.max(...Array.from({ length: 14 }, (_, k) => like(f[t], f[t + 4], 55 + k))) - like(f[t], f[t + 4], null); });
  for (const v of mirrored(now)) assert.ok(v > 0.12, `mirrored by ${mirrored(now).map((q) => q.toFixed(2))}`);
  assert.ok(mirrored(old).filter((v) => v > 0.12).length <= 1, `the negative witness: ${mirrored(old).map((q) => q.toFixed(2))}`);
});

test('the game names one town sheet of Ren: no code of src asks for a former one (the duel\'s face did, found by tools/look-proof.mjs)', () => {
  const files = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).map(String).filter((f) => f.endsWith('.ts')), bad = [];
  for (const f of files) for (const m of fs.readFileSync(path.join(ROOT, 'src', f), 'utf8').matchAll(/(['"`])[^'"`\n]*hero-x2-v(\d+)[^'"`\n]*\1/g)) if (m[2] !== '5') bad.push(`${f}: ${m[0]}`);
  assert.ok(files.length > 100); assert.deepEqual(bad, []);
});

test('the back run: one leg, then the other; in hero-x2-v4 its second frame stood on the wrong foot; the frame corrected is the sixth\'s body mirrored under its own head', () => {
  const legs = (s) => { const c = run(s, 'up').map(foot), side = (i) => Math.sign(c[i] - 31.5); return [0, 1, 2].every((i) => side(i) === side(0)) && [4, 5, 6].every((i) => side(i) === -side(0)); };
  assert.ok(legs(now), run(now, 'up').map(foot).join(' ')); assert.ok(!legs(old), `the negative witness: ${run(old, 'up').map(foot)}`);
  const f = now.by[BACK], own = old.by[BACK], sixth = old.by['up/walk.5'], px = (g, x, y) => { const i = (y * W + x) * 4; return g.rgba[i + 3] ? `${g.rgba[i]},${g.rgba[i + 1]},${g.rgba[i + 2]}` : '-'; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) assert.equal(px(f, x, y), y < 27 ? px(own, x, y) : px(sixth, W - 1 - x, y), `${x},${y}`);
});

test('the three-quarter runs: the standing foot goes back under him by six to ten texels a frame, on one side then on the other; in hero-x2-v4 it stayed in place or jumped', () => {
  const walks = (s, d) => {
    const c = run(s, d).map(foot), step = [[0, 1], [1, 2], [4, 5], [5, 6]].map(([i, j]) => c[j] - c[i]), apart = [0, 1, 2].map((t) => c[t] - c[t + 4]);
    return { ok: step.every((v) => v >= 6 && v <= 10.5) && apart.every((v) => Math.abs(v) >= 3 && Math.sign(v) === Math.sign(apart[0])), step, apart };
  };
  for (const d of ['downSide', 'upSide']) { const n = walks(now, d), o = walks(old, d); assert.ok(n.ok, `${d}: steps ${n.step}, the two legs ${n.apart} apart`); assert.ok(!o.ok, `${d}: the negative witness, steps ${o.step}`); }
});

test('the three-quarter runs: the arm he carries forward leaves and comes back once a cycle; in hero-x2-v4 it never came back', () => {
  // the leather in front of him (he faces left): the fist forward, or not
  const arm = (s, d, box, cut) => run(s, d).map((f) => leather(f, box) >= cut);
  const once = (l) => l.filter((v, i) => v !== l[(i + 1) % 8]).length === 2;
  for (const [d, box, cut, when] of [['downSide', [0, 38, 15, 55], 35, [6, 7, 0]], ['upSide', [0, 36, 15, 55], 22, [2, 3, 4]]]) {
    const n = arm(now, d, box, cut), o = arm(old, d, box, cut);
    assert.ok(once(n) && when.every((i) => n[i]), `${d}: ${run(now, d).map((f) => leather(f, box))}`); assert.ok(!once(o), `${d}: the negative witness, ${run(old, d).map((f) => leather(f, box))}`);
  }
});

test('Ren keeps his size and his face: his standing head on every new frame, never over his standing top, the lowest texel within four rows of the ground', () => {
  for (const d of NEW) {
    const idle = now.by[`${d}/idle.0`], top = rows(idle)[0], tops = run(now, d).map((f) => rows(f)[0]);
    for (const f of run(now, d)) { const [a, b] = rows(f); assert.ok(a >= top && a <= top + 7, `${f.name}: his top on row ${a}, standing ${top}`); assert.ok(b <= FOOT && b >= FOOT - 4, `${f.name}: his foot on row ${b}`); }
    assert.ok(Math.max(...tops) - Math.min(...tops) <= 3, `${d}: he bobs by ${tops}`);
    // the same head: the rows of the hair and the eyes, found again at one offset
    for (const f of run(now, d)) { let best = 0; for (let dy = 0; dy <= 8; dy++) for (let dx = -14; dx <= 14; dx++) { let n = 0, t = 0; for (let y = 8; y <= 24; y += 2) for (let x = 22; x <= 42; x += 2) { if (!on(idle, x, y)) continue; t++; const i = (y * W + x) * 4, j = ((y + dy) * W + x + dx) * 4; if (idle.rgba[i] === f.rgba[j] && idle.rgba[i + 1] === f.rgba[j + 1] && idle.rgba[i + 2] === f.rgba[j + 2]) n++; } best = Math.max(best, n / t); } assert.equal(best, 1, `${f.name}: another head`); }
  }
});

test('the stride his speed is read from: 14 texels a frame in profile, as before', () => {
  const slide = (s) => walkSlide(EIGHT.map((i) => ({ dir: 'side', anim: 'walk', i, rgba: s.by[`side/walk.${i}`].rgba })), 2);
  assert.equal(slide(now), 14); assert.equal(slide(old), 14);
});

test('his colour maps: the fingerprint of hero.json, the skin on the head alone, each eye in every frame that shows it, and no light or orange texel left on a dark face', () => {
  const file = json('art-lab/characters/variants/hero.json'), s = file.sheets['hero-x2-v5'], maps = L.sheetMaterials(now.frames, W, H, s); assert.equal(L.lookFingerprint(maps), s.fingerprint);
  const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, WHITE = new Set(['f8e9d8', 'f4dbc2', 'e6c9b7']);
  /** the light texels inside the face on ebony that are no white of an eye: down to the chin, the collar is a shirt */
  const left = (f, m, w) => {
    const r = L.recolorLook(f.rgba, m, file, { skin: 'ebony', hair: 'green', cloak: 'crimson' }), out = [];
    for (let y = w[1]; y <= w[1] + 12; y++) for (let x = w[0]; x <= w[2]; x++) {
      const j = y * W + x; let k = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ((u || v) && [1, 4].includes(m[(y + v) * W + x + u])) k++;
      if (k < 5 || !on(f, x, y) || lum(r[j * 4], r[j * 4 + 1], r[j * 4 + 2]) < 105) continue;
      const c = [0, 1, 2].map((q) => f.rgba[j * 4 + q].toString(16).padStart(2, '0')).join(''); if (!WHITE.has(c)) out.push(`${c} at ${x},${y}`);
    }
    return out;
  };
  now.frames.forEach((f, n) => {
    const d = f.name.split('/')[0], win = s.face.window[f.name], m = maps[n]; if (d === 'up') { assert.ok(!win); return; }
    for (let j = 0; j < m.length; j++) if (m[j] === 1) assert.ok(j % W >= win[0] && j % W <= win[2] && Math.floor(j / W) >= win[1] && Math.floor(j / W) <= win[3], `${f.name}: skin outside the face`);
    if (NEW.includes(d)) assert.equal((s.iris[f.name] ?? []).length, { down: 4, downSide: 4, upSide: 0 }[d], `${f.name}: the irises`);
    assert.deepEqual(left(f, m, win), [], `${f.name}: light on ebony`);
  });
  // the negative witness: the maps of hero-x2-v4, as they were before the operator's note on the dark skins
  const was = json('art-lab/characters/variants/archive/hero-x2-v4.json').sheets['hero-x2-v4'], maps4 = L.sheetMaterials(old.frames, W, H, was); assert.equal(file.sheets['hero-x2-v4'], undefined); assert.ok(old.frames.filter((f, n) => was.face.window[f.name] && left(f, maps4[n], was.face.window[f.name]).length).length >= 4);
});
