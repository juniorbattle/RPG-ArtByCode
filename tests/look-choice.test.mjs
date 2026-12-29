// Ren's colours chosen after the name (journal Passe PR7; the operator's sheet https://claude.ai/artifact/3jFrUdKQM8KTep5PqcxF3t: R1 « Elles tiennent telles quelles », E1 « La faire,
// défauts nettoyés d’abord », V1 « Oui, purement visuel », O1 « Pas en V1 : préparer seulement le code d’apparence »): the code and its version (src/characters/appearance.ts), what the page
// offers against the ramps of hero.json, the look in the save and outside the fingerprint, the address that carries it, and the rules that cleaned the maps (HeroLook.ts's face window,
// the eyes' boxes, the cloak's contour), each on a small frame and on the two real sheets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const A = await load('/src/characters/appearance.ts');
const L = await load('/src/characters/HeroLook.ts');
const G = await load('/src/simulation/index.ts');
const P = await load('/src/ui/play.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const FILE = JSON.parse(read('art-lab/characters/variants/hero.json')), NPC = JSON.parse(read('art-lab/characters/variants/variants.json'));

test('the code: a version, then the skin, the hair and the cloak; every choice offered goes there and back, anything else is refused', () => {
  assert.equal(A.lookCode(A.DEFAULT_LOOK), '3.tan.steel.ivory.own.ren');
  let n = 0;
  for (const skin of A.CHOICES.skin) for (const hair of A.CHOICES.hair) for (const cloak of A.CHOICES.cloak) for (const eyes of A.CHOICES.eyes) {
    const a = { skin, hair, cloak, eyes, silhouette: 'ren' }; assert.deepEqual(A.readLook(A.lookCode(a)), a); n++;
    // a code of before the eyes (journal Passe PR9) still reads, his eyes the sheets' own
    if (eyes === A.OWN) assert.deepEqual(A.readLook(`1.${skin}.${hair}.${cloak}`), a);
  }
  // the operator's word of 28/12/2026 on R1's list: « On devrait avoir des couleurs supplementaire comme plus fonce ou autres »
  assert.deepEqual(A.CHOICES.skin, ['own', 'light', 'medium', 'tan', 'brown', 'dark', 'ebony']);
  assert.equal(n, 7 * 14 * 7 * 7, 'seven skins, fourteen heads of hair, seven cloaks, seven pairs of eyes');
  for (const bad of ['', null, undefined, 'tan.steel.ivory', '2.tan.steel.ivory', '2.tan.steel.ivory.pink', '2.tan.steel.ivory.own.x', '1.tan.steel.ivory.own', '3.tan.steel.ivory.own', '4.tan.steel.ivory.own.ren', '2.tan.steel.ivory.own.ren', 'toString.tan', '1.tan.steel', '1.tan.steel.ivory.x', '1.blue.steel.ivory', '1.steel.tan.ivory', '1.tan.pink.ivory', '1.tan.steel.', '01.tan.steel.ivory']) assert.equal(A.readLook(bad), null, String(bad));
  assert.deepEqual(A.rampsOf({ skin: 'own', hair: 'ash', cloak: 'own', eyes: 'own' }), { hair: 'ash' }, 'the sheet\'s own colours ask for no ramp');
});

test('the page\'s look: the game\'s code, today\'s Ren without one or with one it cannot read', () => {
  assert.deepEqual(A.wornLook(), A.DEFAULT_LOOK);
  A.wearLook('1.dark.auburn.own'); assert.deepEqual(A.wornLook(), { skin: 'dark', hair: 'auburn', cloak: 'own', eyes: 'own', silhouette: 'ren' });
  A.wearLook('2.dark.auburn.own.grey'); assert.equal(A.wornLook().eyes, 'grey');
  A.wearLook('9.dark.auburn.own'); assert.deepEqual(A.wornLook(), A.DEFAULT_LOOK);
  A.wearLook('1.own.own.own'); A.wearLook(undefined); assert.deepEqual(A.wornLook(), A.DEFAULT_LOOK);
});

test('what is offered: today\'s Ren is the file\'s look and the starting choice; a ramp of five tones, dark to light, for each; the skins are the townsfolk\'s approved ones', () => {
  assert.deepEqual(FILE.look, A.rampsOf(A.DEFAULT_LOOK));
  const lum = (h) => [1, 3, 5].reduce((s, o, i) => s + parseInt(h.slice(o, o + 2), 16) * [0.2126, 0.7152, 0.0722][i], 0);
  for (const m of ['skin', 'hair', 'cloak']) for (const c of A.CHOICES[m]) {
    assert.ok(EN[`look.${m}.${c}`], `${m} ${c}: a name`);
    if (c === A.OWN) { assert.equal(FILE.ramps[m][c], undefined); continue; }
    const r = FILE.ramps[m][c]; assert.equal(r?.length, 5, `${m} ${c}`);
    for (let i = 1; i < 5; i++) assert.ok(lum(r[i]) > lum(r[i - 1]), `${m} ${c}: dark to light`);
  }
  assert.deepEqual(Object.keys(FILE.eyes).sort(), A.CHOICES.eyes.filter((c) => c !== A.OWN).sort());
  for (const c of A.CHOICES.eyes) assert.ok(EN[`look.eyes.${c}`], `eyes ${c}: a name`);
  for (const [c, [shade, lit]] of Object.entries(FILE.eyes)) assert.ok(lum(lit) > 1.6 * lum(shade), `eyes ${c}: a shaded tone and a lit one`);
  for (const s of ['light', 'medium', 'tan', 'dark']) assert.deepEqual(FILE.ramps.skin[s], NPC.ramps.skin[s], `${s}: the townsfolk's`);
  // the skins from the palest to the darkest, tone by tone: the ebony under the townsfolk's dark one
  for (let i = 0; i < 5; i++) { const row = ['light', 'medium', 'tan', 'brown', 'dark', 'ebony'].map((s) => lum(FILE.ramps.skin[s][i])); for (let k = 1; k < row.length; k++) assert.ok(row[k] < row[k - 1], `tone ${i}: ${row.map((x) => x.toFixed(0))}`); }
});

test('the save: the look of the address in a new version 2 game, outside the fingerprint, kept by the save; none written without one, nor an unreadable one, nor in today\'s game', () => {
  const start = (s) => P.startingState(new URLSearchParams(s)).state;
  const plain = start('play=1&new=1&seed=7'), dressed = start('play=1&new=1&seed=7&look=1.dark.ash.own');
  assert.equal(plain.v2.$look, undefined); assert.equal(dressed.v2.$look, '1.dark.ash.own');
  assert.equal(G.hash(dressed), G.hash(plain), 'V1: no rule sees it');
  assert.equal(G.deserialize(G.serialize(dressed)).v2.$look, '1.dark.ash.own');
  const a = G.advance(dressed, { type: 'wait' }), b = G.advance(plain, { type: 'wait' });
  assert.ok(a.ok && b.ok); assert.equal(a.state.v2.$look, '1.dark.ash.own', 'an action keeps it'); assert.equal(G.hash(a.state), G.hash(b.state));
  assert.equal(start('play=1&new=1&seed=7&look=1.blue.ash.own').v2.$look, undefined);
  assert.equal(start('play=1&new=1&seed=7&v2=0&look=1.dark.ash.own').v2, undefined);
  assert.ok(P.playUrl(new URLSearchParams('play=1&new=1&seed=7&look=1.dark.ash.own')).includes('look=1.dark.ash.own'), 'carried like the seed and the name: a page without a readable save is the same game (AU-06)');
  assert.match(read('src/ui/play.ts'), /wearLook\(state\.v2\?\.\$look\);/, 'worn by the page before anything draws him');
  for (const f of ['src/simulation', 'src/tournament', 'src/combat', 'src/events']) for (const e of fs.readdirSync(path.join(ROOT, f)).filter((x) => x.endsWith('.ts') && x !== 'state.ts')) assert.ok(!read(`${f}/${e}`).includes('$look'), `${f}/${e}: no rule reads the look`);
});

// ------------------------------------------------------------------------------------------------------------------ the cleaned maps
const W = 32, H = 32, hex = (h) => [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16));
const frame = (blocks) => { const rgba = new Uint8Array(W * H * 4); for (const [x0, y0, x1, y1, h] of blocks) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) rgba.set([...hex(h), 255], (y * W + x) * 4); return { name: 'idle.0', rgba }; };
const at = (m, x, y) => m[y * W + x];
const SKIN = 'fcc89f', HAIR = '8c4b31', LIP = 'a37e71', WARM = 'c66a39', BLUE = '434d78', EDGE = '1a1b2d';
const base = { skin: { skin: [SKIN] }, hair: { colours: [HAIR], head: { 'idle.0': [2, 2, 24, 20] } }, cloak: { colours: [BLUE] } };

test('the face window: a skin tone outside it is no skin (a leather speck, a light lock), and a light group far from the face is dropped', () => {
  const f = frame([[8, 10, 14, 16, SKIN], [26, 26, 27, 27, SKIN], [8, 4, 9, 4, SKIN]]), face = { window: { 'idle.0': [4, 2, 18, 18] } };
  assert.equal(at(L.frameMaterials(f, W, H, base), 26, 26), 1, 'without a window, the speck is skin');
  const m = L.frameMaterials(f, W, H, { ...base, face });
  assert.equal(at(m, 26, 26), 0); assert.equal(at(m, 10, 12), 1); assert.equal(at(m, 8, 4), 1);
  assert.equal(at(L.frameMaterials(f, W, H, { ...base, face: { ...face, join: 3 } }), 8, 4), 0, 'five rows above the face, `join` 3');
  assert.equal(at(L.frameMaterials(frame([[8, 10, 14, 16, 'ed9964']]), W, H, { ...base, face: { ...face, light: ['ed9964'] } }), 10, 12), 1, 'a light tone listed is skin in the window');
});

test('the mouth and the ear: a tone surrounded by skin follows it, never in the eyes; a warm tone follows it in the ear\'s rectangle only', () => {
  const f = frame([[8, 10, 14, 16, SKIN], [11, 14, 11, 14, LIP], [10, 11, 10, 11, LIP], [15, 12, 16, 13, WARM], [15, 16, 16, 16, WARM]]);
  const s = { ...base, hair: { ...base.hair, eyes: [LIP], eyeBox: { 'idle.0': [[9, 10, 11, 12]] } }, face: { window: { 'idle.0': [4, 6, 20, 18] }, near: [LIP], warm: [WARM], ear: { 'idle.0': [[15, 11, 17, 14]] } } };
  const m = L.frameMaterials(f, W, H, s);
  assert.equal(at(m, 11, 14), 4, 'the mouth'); assert.equal(at(m, 10, 11), 0, 'the eye keeps its colour');
  assert.equal(at(m, 16, 12), 4, 'the ear, grown from the cheek'); assert.equal(at(m, 16, 16), 0, 'the same tone outside the ear');
});

// the last pass (`tidy`, journal Passe PR8, the operator's C4 « un travail de nettoyage plus en precis concernant Les mélanges et le visage »), on a frame of the sheets' 2:3 shape
const TW = 32, TH = 48, tall = (blocks) => { const rgba = new Uint8Array(TW * TH * 4); for (const [x0, y0, x1, y1, h] of blocks) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) rgba.set([...hex(h), 255], (y * TW + x) * 4); return { name: 'idle.0', rgba }; };
const lin = (u) => { const c = u / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, lumAt = (p, i) => 0.2126 * lin(p[i]) + 0.7152 * lin(p[i + 1]) + 0.0722 * lin(p[i + 2]);
const tidy = { brow: ['ce7637'], edge: ['f4dbc2'], tint: ['604c49'], tip: ['7d5e57'] };
const face = { window: { 'idle.0': [2, 10, 26, 34] } }, hair = { colours: [HAIR, 'ce7637'], head: { 'idle.0': [2, 2, 28, 20] }, eyeBox: { 'idle.0': [[10, 16, 14, 20]] } };

test('the last pass by the eyes: a hair brown inside the eye is its iris, a light brown on the lid is skin where it touches the face and the lock beside it where it does not', () => {
  const f = tall([[4, 4, 26, 15, HAIR], [6, 16, 24, 30, SKIN], [10, 16, 14, 20, '0c090e'], [12, 18, 12, 18, HAIR], [9, 15, 9, 15, 'ce7637'], [12, 13, 12, 13, 'ce7637']]), s = { ...base, hair, face };
  const t = (m, x, y) => m[y * TW + x], before = L.frameMaterials(f, TW, TH, s), m = L.frameMaterials(f, TW, TH, { ...s, tidy });
  assert.deepEqual([t(before, 12, 18), t(before, 9, 15), t(before, 12, 13)], [2, 2, 2], 'without the pass, all three are hair');
  assert.deepEqual([t(m, 12, 18), t(m, 9, 15), t(m, 12, 13)], [0, 4, 6]);
  const file = { ramps: { skin: {}, hair: { green: FILE.ramps.hair.green }, cloak: {} }, ranges: FILE.ranges }, out = L.recolorLook(f.rgba, m, file, { hair: 'green' }), px = (x, y) => [...out.slice((y * TW + x) * 4, (y * TW + x) * 4 + 3)];
  assert.deepEqual(px(12, 13), px(20, 8), 'the light over the lash is its lock\'s colour'); assert.deepEqual(px(12, 18), hex(HAIR), 'the iris keeps its own');
});

test('the last pass by hand: a white point is skin, a strap keeps its colour, a lock behind the blade is hair, an ear takes its browns alone, a mouth darkens with the skin and never lightens', () => {
  const f = tall([[4, 4, 26, 15, HAIR], [6, 16, 24, 30, SKIN], [18, 24, 18, 24, 'f8e9d8'], [8, 27, 10, 28, '80402a'], [22, 17, 22, 18, HAIR], [24, 17, 24, 18, '9a9a9a'], [28, 22, 29, 24, HAIR], [5, 5, 6, 6, HAIR]]);
  const put = { 'idle.0': [[18, 24, 18, 24, 1], [8, 27, 10, 28, 8], [22, 17, 24, 18, 4], [28, 22, 29, 24, 2], [5, 5, 6, 6, 0]] }, s = { ...base, hair: { ...hair, eyeBox: {} }, face, tidy: { ...tidy, edge: [], put } };
  const m = L.frameMaterials(f, TW, TH, s), t = (x, y) => m[y * TW + x];
  assert.equal(t(18, 24), 4, 'the white point'); assert.equal(t(9, 27), 8, 'the mouth'); assert.equal(t(22, 17), 4, 'the ear\'s brown'); assert.equal(t(24, 17), 0, 'a grey beside it'); assert.equal(t(28, 23), 2, 'the lock'); assert.equal(t(5, 5), 0, 'the strap');
  const file = { ramps: { skin: FILE.ramps.skin, hair: {}, cloak: {} }, ranges: FILE.ranges }, i = (27 * TW + 9) * 4;
  const mouths = ['light', 'tan', 'ebony'].map((skin) => lumAt(L.recolorLook(f.rgba, m, file, { skin }), i));
  assert.ok(Math.abs(mouths[0] - lumAt(f.rgba, i)) < 1e-6 && mouths[1] < mouths[0] && mouths[2] < mouths[1], mouths.join());
});

test('the hair\'s edge: its reddish greys take the hair\'s hue at their own luminance, never beside the skin', () => {
  const f = tall([[4, 4, 20, 15, HAIR], [21, 6, 21, 9, '604c49'], [6, 16, 18, 30, SKIN], [19, 16, 19, 18, '604c49']]), m = L.frameMaterials(f, TW, TH, { ...base, hair: { ...hair, eyeBox: {} }, face, tidy });
  assert.equal(m[7 * TW + 21], 7); assert.equal(m[17 * TW + 19], 0);
  const out = L.recolorLook(f.rgba, m, { ramps: { skin: {}, hair: { green: FILE.ramps.hair.green }, cloak: {} }, ranges: FILE.ranges }, { hair: 'green' }), i = (7 * TW + 21) * 4;
  assert.ok(out[i + 1] > out[i], 'green, no red left'); assert.ok(Math.abs(lumAt(out, i) - lumAt(f.rgba, i)) < 0.004, 'as dark as it was');
});

test('the cloak\'s contour takes the cloak\'s hue at its own luminance; the indigo keeps its own', () => {
  const f = frame([[8, 20, 20, 28, BLUE], [21, 20, 21, 28, EDGE], [28, 4, 28, 6, EDGE]]), s = { ...base, cloakRim: [EDGE] }, m = L.frameMaterials(f, W, H, s);
  assert.equal(at(m, 21, 24), 5); assert.equal(at(m, 28, 5), 0, 'the same colour away from the cloak');
  const file = { ramps: { skin: {}, hair: {}, cloak: { ivory: FILE.ramps.cloak.ivory } }, ranges: FILE.ranges }, i = (24 * W + 21) * 4;
  const out = L.recolorLook(f.rgba, m, file, { cloak: 'ivory' }), lin = (u) => { const c = u / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, lum = (p) => 0.2126 * lin(p[i]) + 0.7152 * lin(p[i + 1]) + 0.0722 * lin(p[i + 2]);
  assert.ok(out[i] >= out[i + 2], `no blue left (${[...out.slice(i, i + 3)]})`); assert.ok(Math.abs(lum(out) - lum(f.rgba)) < 0.004, 'as dark as it was');
  assert.deepEqual([...L.recolorLook(f.rgba, m, file, { hair: undefined }).slice(i, i + 3)], hex(EDGE));
});

test('the eyes: the irises placed by eye take the two tones chosen on top of the skin and the hair, and keep the sheet\'s own without a choice', () => {
  const f = tall([[4, 4, 26, 15, HAIR], [6, 16, 24, 30, SKIN], [11, 18, 12, 18, '0c090e'], [11, 19, 11, 19, '0c090e'], [12, 19, 12, 19, HAIR]]), s = { ...base, hair, face, iris: { 'idle.0': [[12, 19, 1], [11, 19, 0]] } };
  const m = L.frameMaterials(f, TW, TH, s), file = { ramps: FILE.ramps, ranges: FILE.ranges, eyes: FILE.eyes }, px = (out, x, y) => [...out.slice((y * TW + x) * 4, (y * TW + x) * 4 + 3)];
  assert.deepEqual([m[19 * TW + 12], m[19 * TW + 11]], [9, 10]);
  const out = L.recolorLook(f.rgba, m, file, { skin: 'ebony', hair: 'green', eyes: 'blue' });
  assert.deepEqual(px(out, 12, 19), hex(FILE.eyes.blue[1].slice(1))); assert.deepEqual(px(out, 11, 19), hex(FILE.eyes.blue[0].slice(1))); assert.deepEqual(px(out, 11, 18), hex('0c090e'), 'the lash stays');
  const own = L.recolorLook(f.rgba, m, file, { skin: 'ebony', hair: 'green' });
  assert.deepEqual(px(own, 12, 19), hex(HAIR)); assert.deepEqual(px(own, 11, 19), hex('0c090e'));
  const only = L.recolorLook(f.rgba, m, file, { eyes: 'red' }); assert.deepEqual(px(only, 12, 19), hex(FILE.eyes.red[1].slice(1))); assert.deepEqual(px(f.rgba, 12, 19), hex(HAIR), 'the source untouched');
  assert.throws(() => L.recolorLook(f.rgba, m, file, { eyes: 'pink' }), /no eyes/);
});

test('the irises of the two real sheets: every frame that shows an eye has some, in the face, few, never the white; the frames without are his back, his eyes shut or hidden', async () => {
  const without = { 'hero-x2-v5': /^up/, 'hero-x3-combat': /^(skillSup\.[01]|hit\.0|recover\.[01]|ko\.[012])$/ }, whites = new Set(['f8e9d8', 'f4dbc2']);
  for (const id of ['hero-x2-v5', 'hero-x3-combat']) {
    const img = await decodePng(new Uint8Array(fs.readFileSync(path.join(ROOT, `art-lab/characters/exports/${id}.png`)))), S = FILE.sheets[id];
    const { fw, frames } = namedFrames(img, JSON.parse(read(`art-lab/characters/exports/${id}.json`)), id.endsWith('-combat'));
    for (const f of frames) {
      const l = S.iris[f.name] ?? [], w = S.face.window[f.name];
      assert.equal(l.length === 0, without[id].test(f.name), `${id} ${f.name}: ${l.length}`);
      assert.ok(l.length <= 5 && (!l.length || l.some((t) => t[2] === 1)), `${id} ${f.name}: a lit tone`);
      for (const [x, y] of l) { const i = (y * fw + x) * 4; assert.ok(x >= w[0] && x <= w[2] && y >= w[1] && y <= w[3] && f.rgba[i + 3] >= 128 && !whites.has([0, 1, 2].map((k) => f.rgba[i + k].toString(16).padStart(2, '0')).join('')), `${id} ${f.name} ${x},${y}`); }
    }
    // the frames that repeat a pose, a texel up or down, have the same eyes
    for (const [a, b] of [['down/idle.0', 'down/idle.2'], ['side/idle.0', 'side/idle.3'], ['downSide/idle.0', 'downSide/idle.1'], ['idle.0', 'idle.1'], ['charge.0', 'charge.1']]) if (S.iris[a]) {
      const A0 = frames.find((f) => f.name === a), B = frames.find((f) => f.name === b), at = (f, [x, y]) => f.rgba.slice((y * fw + x) * 4, (y * fw + x) * 4 + 3).join();
      assert.deepEqual(S.iris[b].map((t) => at(B, t)), S.iris[a].map((t) => at(A0, t)), `${id} ${b}`);
    }
  }
});

test('the two real sheets: a window and eyes for every face, no skin outside it, and hair, skin and cloak that never overlap the eyes', async () => {
  for (const id of ['hero-x2-v5', 'hero-x3-combat']) {
    const img = await decodePng(new Uint8Array(fs.readFileSync(path.join(ROOT, `art-lab/characters/exports/${id}.png`)))), S = FILE.sheets[id];
    const { fw, fh, frames } = namedFrames(img, JSON.parse(read(`art-lab/characters/exports/${id}.json`)), id.endsWith('-combat')), eyes = new Set(S.hair.eyes.map((c) => parseInt(c, 16)));
    for (const f of frames) {
      const w = S.face.window[f.name], m = L.frameMaterials(f, fw, fh, S), back = /^up\//.test(f.name);
      assert.ok(w || back, `${id} ${f.name}: a face window`);
      for (let j = 0; j < m.length; j++) {
        const x = j % fw, y = (j - x) / fw, neck = S.neck?.[f.name]?.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
        // the neck followed down to the collar and the texels read by eye (`tidy`)
        const throat = S.neck?.[f.name]?.some((r) => x >= r[0] - 2 && x <= r[2] + 2 && y >= r[1] && y <= r[3] + 6), hand = S.tidy.put[f.name]?.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
        if (m[j] === 1 || m[j] === 4) assert.ok(neck || throat || hand || (w && x >= w[0] && x <= w[2] && y >= w[1] && y <= w[3]), `${id} ${f.name}: skin at ${x},${y} outside its window`);
        const eye = S.hair.eyeBox[f.name]?.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) && eyes.has((f.rgba[j * 4] << 16) | (f.rgba[j * 4 + 1] << 8) | f.rgba[j * 4 + 2]);
        // a lock read by eye beside or over the lashes, above the iris (journal Passe PR15): the rule's box reaches that high, the eye does not
        const lock = hand && y < Math.min(...(S.iris[f.name] ?? []).map((t) => t[1]));
        if (eye && !lock) assert.notEqual(m[j], 2, `${id} ${f.name}: an eye taken for hair at ${x},${y}`);
      }
    }
  }
});
