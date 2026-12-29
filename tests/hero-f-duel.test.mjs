// Ren's second silhouette in a duel (journal Passe PR16), art-lab/characters/exports/hero-f-x3-combat.png: the exact contract of hero-x3-combat (39 frames, 16 clips, his palette, the feet on
// row 270, the push of each frame), never taller than him in any frame (the operator's note on S2), one person from frame to frame (her head's size, the ponytail and its ring), her colour maps
// (variants/hero-f.json) and the lines of her blade (variants/blades.json) against their fingerprints, the ten weapons on every pose, and out of the game until the choice of a silhouette is built.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const L = await load('/src/characters/HeroLook.ts');
const HB = await load('/src/characters/HeroBlades.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f)), json = (f) => JSON.parse(read(f).toString('utf8'));
const ID = 'hero-f-x3-combat', HIS = 'hero-x3-combat', W = 192, H = 288, FOOT = 270;
const meta = (id) => json(`art-lab/characters/exports/${id}.json`).meta;
const sheetOf = async (id) => { const s = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${id}.png`))), json(`art-lab/characters/exports/${id}.json`), true); return { ...s, by: Object.fromEntries(s.frames.map((f) => [f.name, f])) }; };
const her = await sheetOf(ID), him = await sheetOf(HIS);
const DYES = json('art-lab/characters/variants/hero-f.json'), look = DYES.sheets[ID], hero = json('art-lab/characters/variants/hero.json'), BLADES = json('art-lab/characters/variants/blades.json'), S = BLADES.sheets[ID];
const maps = Object.fromEntries(her.frames.map((f) => [f.name, L.frameMaterials(f, W, H, look)]));
const at = (x, y) => (y * W + x) * 4, key = (px, i) => (px[i] << 16) | (px[i + 1] << 8) | px[i + 2], hex = (h) => parseInt(h, 16);
const STEEL = S.steel.map(hex);
/** the first and the last rows of the figure, her blade left out (its three steels: a raised sword is not her height) */
const rows = (f) => { let a = -1, b = -1; for (let y = 0; y < H; y++) { let k = 0; for (let x = 0; x < W; x++) if (f.rgba[at(x, y) + 3] && !STEEL.includes(key(f.rgba, at(x, y)))) k++; if (k > 1) { if (a < 0) a = y; b = y; } } return [a, b]; };

test('the sheet: the clips, the cells and the push of hero-x3-combat, its colours only, a transparent ring, the feet on row 270', () => {
  assert.deepEqual(meta(ID).frameTags.map((t) => [t.name, t.from, t.to]), meta(HIS).frameTags.map((t) => [t.name, t.from, t.to]));
  assert.equal(meta(ID).frameTags.length, 16); assert.equal(her.frames.length, 39); assert.equal(her.fw, W); assert.equal(her.fh, H);
  assert.deepEqual(meta(ID).size, meta(HIS).size); assert.deepEqual(meta(ID).pushed, meta(HIS).pushed, 'the arena moves her sprite as his');
  const colours = (s) => { const c = new Set(); for (const f of s.frames) for (let i = 0; i < f.rgba.length; i += 4) if (f.rgba[i + 3]) c.add(key(f.rgba, i)); return c; };
  const own = colours(him); for (const c of colours(her)) assert.ok(own.has(c), `#${c.toString(16)} is not in his palette`);
  for (const f of her.frames) {
    let low = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = f.rgba[at(x, y) + 3]; assert.ok(a === 0 || a === 255, `${f.name}: a half-transparent texel`); if (a) { low = y; assert.ok(x > 0 && x < W - 1 && y >= 33 && y <= FOOT, `${f.name}: ${x},${y} is out of the arena's frame`); } }
    assert.equal(low, FOOT, `${f.name}: the ground`);
  }
});

test('never taller than Ren, frame by frame; on guard she is his height', () => {
  for (const f of her.frames) { const [a] = rows(f), [b] = rows(him.by[f.name]); assert.ok(a >= b, `${f.name}: her top on row ${a}, his on row ${b}`); }
  for (const n of ['ready.0', 'charge.0', 'skillOff.0', 'heavy.0']) assert.ok(rows(her.by[n])[0] - rows(him.by[n])[0] <= 2, `${n}: his height`);
});

const BRASS = ['976947', 'c2814d', 'd98c3d', 'e9ad5d', 'eebc5b', 'ce7637', 'c66a39', 'b76d37', 'b46135'].map(hex);
test('one person: a low ponytail in every frame (Orla and Vessa wear theirs high), tied by its brass ring, never dyed (the raised arm hides it once), a head of one size', () => {
  for (const f of her.frames) {
    const m = maps[f.name], [, hy0, , hy1] = look.hair.head[f.name], [rx0, ry0, rx1, ry1] = f.name === 'heavy.1' ? [104, 158, 106, 157] /* behind her arm */ : look.hair.clear[f.name][0]; let hair = 0, tail = 0, brass = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = m[y * W + x], dyed = v === 2 || v === 6 || v === 7; if (dyed) { hair++; if (x > rx1) tail++; }
      if (x >= rx0 && x <= rx1 && y >= ry0 && y <= ry1 && BRASS.includes(key(f.rgba, at(x, y)))) { assert.equal(v, 0, `${f.name}: the ring dyed at ${x},${y}`); brass++; }
    }

    assert.ok(hair >= 680 && hair <= 1200, `${f.name}: ${hair} texels of hair`);
    assert.ok(tail >= 100, `${f.name}: a ponytail of ${tail} texels`); if (f.name !== 'heavy.1') assert.ok(brass >= 3, `${f.name}: ${brass} texels of brass`);
    if (f.name !== 'ko.2') assert.ok((ry0 + ry1) / 2 > hy0 + (hy1 - hy0) * 0.25, `${f.name}: the ring high on her head`);
  }
  // the second frame of a held pose is the first one breathing: the same head, a row or two away
  for (const [a, b] of [['idle.0', 'idle.1'], ['ready.0', 'ready.1'], ['block.0', 'block.1'], ['recover.0', 'recover.1'], ['victory.0', 'victory.1'], ['charge.0', 'charge.1'], ['chargeHi.0', 'chargeHi.1']]) {
    const count = (n, v) => maps[n].reduce((s, m) => s + (m === v ? 1 : 0), 0);
    assert.ok(Math.abs(count(a, 1) - count(b, 1)) <= 2, `${a} / ${b}: the face`); assert.ok(Math.abs(count(a, 2) - count(b, 2)) <= 12, `${a} / ${b}: the hair`);
  }
});

test('the colour maps: the fingerprint of the file, skin and hair and cloak in every frame, his ramps on her, nothing else moves', () => {
  assert.equal(L.lookFingerprint(her.frames.map((f) => maps[f.name])), look.fingerprint);
  for (const f of her.frames) { const m = maps[f.name], n = (...v) => m.reduce((s, x) => s + (v.includes(x) ? 1 : 0), 0); assert.ok(n(1, 4) >= 75 && n(1, 4) <= 210, `${f.name}: ${n(1, 4)} texels of skin`); assert.ok(n(3, 5) > 600, `${f.name}: the cloak`); }
  // the eyes where they are open and seen: none on the cry, the blow taken, the stun and the fall
  const shut = ['skillSup.0', 'skillSup.1', 'hit.0', 'recover.0', 'recover.1', 'ko.0', 'ko.1', 'ko.2'];
  for (const f of her.frames) { const n = maps[f.name].reduce((s, x) => s + (x >= 9 ? 1 : 0), 0); if (shut.includes(f.name)) assert.equal(n, 0, f.name); else assert.ok(n === 2 || n === 3, `${f.name}: ${n} texels of iris`); }
  for (const [skin, hair, cloak, eyes] of [['tan', 'steel', 'ivory', undefined], ['ebony', 'green', 'crimson', 'violet'], ['light', 'silver', 'black', 'blue']]) for (const f of her.frames) {
    const m = maps[f.name], r = L.recolorLook(f.rgba, m, hero, { skin, hair, cloak, eyes }); let moved = 0;
    for (let j = 0; j < W * H; j++) { const same = [0, 1, 2, 3].every((q) => r[j * 4 + q] === f.rgba[j * 4 + q]); if (m[j] === 0) assert.ok(same, `${f.name}: a texel of no material moved`); else if (!same) moved++; }
    assert.ok(moved > 1000, `${f.name}: ${moved} texels dyed`);
  }
  // negative control: without her head's rectangles a frame keeps its browns
  assert.ok(!L.frameMaterials(her.by['ready.0'], W, H, { ...look, hair: { ...look.hair, head: {} }, tidy: { ...look.tidy, put: {} } }).includes(2));
});

/** the old blade still on a frame: texels in the sheet's two light steels along its line (an oracle on the line alone, not on the module's masks) */
const remnants = (px, F) => {
  let n = 0;
  for (let p = 0; p + 3 < F.line.length; p += 2) {
    const [hx, hy, tx, ty] = F.line.slice(p, p + 4), dx = tx - hx, dy = ty - hy, l = Math.hypot(dx, dy);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = at(x, y); if (px[i + 3] < 128) continue; const a = ((x - hx) * dx + (y - hy) * dy) / l, c = Math.abs((x - hx) * dy - (y - hy) * dx) / l; if (a >= 0 && a <= l && c <= 3 && (key(px, i) === STEEL[0] || key(px, i) === STEEL[1])) n++; }
  }
  return n;
};
/** the pieces of at most 12 texels cut off from the rest near the blade's line */
const scraps = (px, F) => {
  const seen = new Uint8Array(W * H), out = [], [hx, hy] = F.line, tx = F.line.at(-2), ty = F.line.at(-1), l2 = (tx - hx) ** 2 + (ty - hy) ** 2;
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || !px[s * 4 + 3]) continue;
    const part = [s]; seen[s] = 1;
    for (let k = 0; k < part.length; k++) { const x = part[k] % W, y = (part[k] - x) / W; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const j = (y + v) * W + x + u; if (!seen[j] && px[j * 4 + 3]) { seen[j] = 1; part.push(j); } } }
    const x = s % W, y = (s - x) / W, t = Math.min(1, Math.max(0, ((x - hx) * (tx - hx) + (y - hy) * (ty - hy)) / l2));
    if (part.length <= 12 && Math.hypot(x - hx - t * (tx - hx), y - hy - t * (ty - hy)) <= 16) out.push([x, y, part.length]);
  }
  return out;
};

test('the ten weapons on her 39 poses: her own lines, the shapes the operator approved, nothing left of the old blade, whole in the cell, above the ground, her face and her hands in front', () => {
  assert.deepEqual(Object.keys(S.frames).sort(), her.frames.map((f) => f.name).sort()); assert.equal(Object.keys(BLADES.weapons).length, 9, 'and the training sword, the sheet\'s own');
  assert.deepEqual([S.top, S.foot, S.steel], [33, FOOT, BLADES.sheets[HIS].steel], 'the arena\'s rows and his steel');
  const masks = her.frames.map((f) => HB.bladeMask(f.rgba, W, H, S.frames[f.name], S)); assert.equal(HB.bladesFingerprint(masks), S.fingerprint);
  her.frames.forEach((f, n) => {
    const F = S.frames[f.name], l = Math.hypot(F.line.at(-2) - F.line[0], F.line.at(-1) - F.line[1]);
    assert.ok(remnants(f.rgba, F) >= l * 0.9, `${f.name}: the line is her blade's`); assert.ok(masks[n].metal.filter((v) => v).length >= 8, `${f.name}: her guard's metal`);
    for (const [w, d] of Object.entries(BLADES.weapons)) {
      const px = HB.bladeFrame(f.rgba, W, H, F, masks[n], d, S); let out = 0, face = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = at(x, y), a = px[i + 3]; if (a && (a !== 255 || x < 1 || x > W - 2 || y < 33 || y > FOOT)) out++; const m = maps[f.name][i / 4]; if ((m === 1 || m >= 8) && !masks[n].metal[i / 4] && !masks[n].old[i / 4] && key(px, i) !== key(f.rgba, i)) face++; }
      assert.equal(remnants(px, F), 0, `${w} ${f.name}: the old blade`); assert.equal(out, 0, `${w} ${f.name}: out of the frame`); assert.deepEqual(scraps(px, F), [], `${w} ${f.name}: scraps`);
      assert.ok(face <= 2, `${w} ${f.name}: ${face} texels of her skin covered`);
    }
  });
});

test('her duel sheet as approved, read through the two casts alone, his own maps and lines as approved; what the operator approves is what is in the repository', () => {
  const m = json(`art-lab/characters/manifests/${ID}.manifest.json`), sha = crypto.createHash('sha256').update(read(`art-lab/characters/exports/${ID}.png`)).digest('hex');
  assert.equal(m.runtimeUse, 'production'); assert.equal(json(`art-lab/characters/provenance/${ID}/PROVENANCE.json`).files[`art-lab/characters/exports/${ID}.png`], sha);
  if (m.approved) { for (const [a, what] of [[m.approval, sha], [look.approval, look.fingerprint], [S.approval, S.fingerprint]]) assert.ok(a?.by && a.date && a.note.includes(what), `approved: ${what}`); assert.equal(m.status, 'approved'); }
  else assert.deepEqual([m.status, m.approval ?? null, look.approval, S.approval], ['candidate', null, null, null], 'she waits for the operator');
  assert.equal(BLADES.sheets[HIS].fingerprint, 'b80f01a9'); assert.equal(DYES.sheets['hero-f-x2-v1'].fingerprint, '3ba100a5');
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|json)$/.test(e.name) ? [`${d}/${e.name}`] : []));
  assert.deepEqual(walk('src').filter((f) => /hero-f\b/.test(read(f).toString('utf8'))).sort(), ['src/arena/CombatCast.ts', 'src/characters/HeroLookCast.ts'], 'her sheets are named by the two casts alone');
});
