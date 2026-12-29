// The weapon Ren wears, seen in his duels (journal Passe PR12; the operator's E2 « Oui : les dix lames, dans le duel », journal Passe PR6, and his « Les dix armes en duel » of 28/12/2026):
// the one source of the shapes and of the lines (art-lab/characters/variants/blades.json), the module that draws them on his approved combat sheet (src/characters/HeroBlades.ts), what stays of
// the sheet (its bytes, his face, his hands, his cloak), nothing of the old blade and nothing out of the cell on every pose, and the weapon seen the weapon worn in every kind of duel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const HB = await load('/src/characters/HeroBlades.ts');
const HL = await load('/src/characters/HeroLook.ts');
const { namedFrames } = await load('/src/characters/FighterSkins.ts');
const { decodePng } = await load('/src/characters/BakedDecode.ts');
const AD = await load('/src/combat/autoData.ts');
const AM = await load('/src/combat/autoMatch.ts');
const { GEAR } = await load('/src/simulation/gear.ts');
const G = await load('/src/simulation/index.ts');
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const ID = 'hero-x3-combat', FILE = JSON.parse(read('art-lab/characters/variants/blades.json')), HERO = JSON.parse(read('art-lab/characters/variants/hero.json')), S = FILE.sheets[ID];
const PNG = read(`art-lab/characters/exports/${ID}.png`);
const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(PNG)), JSON.parse(read(`art-lab/characters/exports/${ID}.json`)), true);
const MASKS = frames.map((f) => HB.bladeMask(f.rgba, fw, fh, S.frames[f.name], S)), DRAWN = Object.keys(FILE.weapons);
const at = (x, y) => (y * fw + x) * 4, hex = (h) => parseInt(h, 16), key = (px, i) => (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
const OUT = Object.fromEntries(DRAWN.map((w) => [w, frames.map((f, n) => HB.bladeFrame(f.rgba, fw, fh, S.frames[f.name], MASKS[n], FILE.weapons[w], S))]));
/** a frame's guard: its middle, and the unit vector from it toward the tip */
const hilt = (F) => { const g = F.guard, L = F.line, x = (g[0] + g[g.length - 2]) / 2, y = (g[1] + g[g.length - 1]) / 2, dx = L[L.length - 2] - L[0], dy = L[L.length - 1] - L[1], l = Math.hypot(dx, dy); return { x, y, ux: dx / l, uy: dy / l, l }; };
/** the old blade still on a frame: texels in the sheet's two light steels along its line, wherever it was drawn (an oracle on the line alone, not on the module's masks) */
const remnants = (px, F) => { let n = 0; for (let p = 0; p + 3 < F.line.length; p += 2) { const [hx, hy, tx, ty] = F.line.slice(p, p + 4), dx = tx - hx, dy = ty - hy, l = Math.hypot(dx, dy); for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const i = at(x, y); if (px[i + 3] < 128) continue; const a = ((x - hx) * dx + (y - hy) * dy) / l, c = Math.abs((x - hx) * dy - (y - hy) * dx) / l; if (a >= 0 && a <= l && c <= 3 && (key(px, i) === hex(S.steel[0]) || key(px, i) === hex(S.steel[1]))) n++; } } return n; };
/** the distance from a texel to the crossguard's middle line */
const toGuard = (g, x, y) => { let best = Infinity; for (let k = 0; k + 3 < g.length; k += 2) { const [ax, ay, bx, by] = g.slice(k, k + 4), t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); } return best; };
/** every colour a weapon's data holds */
const colours = (d) => new Set([...d.bands, d.contour, ...d.guard.ramp, d.core?.[0], d.marks?.colour, d.edge].filter(Boolean).map(hex));
/** what breaks the arena's frame contract in a frame: soft alpha, the ring, the rows the arena drops, under the ground */
const outside = (px) => { let n = 0; for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const a = px[at(x, y) + 3]; if (a && a !== 255) n++; if (a && (!x || !y || x === fw - 1 || y === fh - 1 || y < 33 || y > 270)) n++; } return n; };

test('one source: the nine weapons of the catalogue beside the training sword, a line for each of the 39 poses, and the approved sheet not changed by a byte', () => {
  const weapons = Object.values(GEAR).filter((g) => g.slot === 'weapon').map((g) => g.id);
  assert.equal(weapons.length, 10, 'ten weapons, all blades');
  assert.deepEqual([...DRAWN].sort(), weapons.filter((w) => w !== 'training-sword').sort(), 'the training sword is the sheet\'s own blade: not listed');
  assert.equal(frames.length, 39);
  assert.deepEqual(Object.keys(S.frames).sort(), frames.map((f) => f.name).sort());
  assert.equal(crypto.createHash('sha256').update(PNG).digest('hex'), JSON.parse(read(`art-lab/characters/provenance/${ID}/PROVENANCE.json`)).files[`art-lab/characters/exports/${ID}.png`], 'the sheet of the provenance pack');
  assert.deepEqual([S.top, S.foot], [33, 270], 'the rows the arena drops (TRIM x 3) and the feet\'s row');
  // the colours of the sheet's own blade are no weapon's: a remnant cannot hide in a new blade
  for (const [w, d] of Object.entries(FILE.weapons)) for (const c of [...d.bands, d.contour, ...d.guard.ramp, ...(d.core ? [d.core[0]] : []), ...(d.marks ? [d.marks.colour] : []), ...(d.edge ? [d.edge] : [])]) assert.ok(!S.steel.includes(c), `${w}: ${c}`);
});

test('the lines are the rig\'s own: the old blade\'s two light rows stand on each of them, and the masks are the ones pinned in the file', () => {
  for (const [n, f] of frames.entries()) {
    const F = S.frames[f.name], l = hilt(F).l, had = remnants(f.rgba, F);
    assert.ok(had >= l * 0.9, `${f.name}: ${had} light texels along ${l.toFixed(0)}`);
    assert.ok(MASKS[n].metal.filter((v) => v).length >= 8, `${f.name}: the guard's metal found`);
  }
  assert.equal(HB.bladesFingerprint(MASKS), S.fingerprint);
  // a line moved by two texels gives other masks
  const F = S.frames['ready.0'], moved = { ...F, line: F.line.map((v, i) => (i % 2 ? v + 2 : v)) };
  assert.notEqual(HB.bladesFingerprint([HB.bladeMask(frames[2].rgba, fw, fh, moved, S)]), HB.bladesFingerprint([MASKS[2]]));
});

test('every weapon on every pose: nothing left of the old blade, whole in the cell, above the ground; the controls fail', () => {
  for (const w of DRAWN) for (const [n, f] of frames.entries()) {
    const px = OUT[w][n], F = S.frames[f.name];
    assert.equal(remnants(px, F), 0, `${w} ${f.name}: the old blade`);
    assert.equal(outside(px), 0, `${w} ${f.name}: out of the frame`);
    // no crumb: a scrap of a few texels cut off from everything, near the blade
    assert.deepEqual(scraps(px, F), [], `${w} ${f.name}: scraps`);
  }
  // the controls: masks read four texels aside leave the old blade there, and a blade a third longer leaves the cell in more than one pose
  const F = S.frames['ready.0'], n = frames.findIndex((f) => f.name === 'ready.0'), off = HB.bladeMask(frames[n].rgba, fw, fh, { ...F, line: F.line.map((v, i) => (i % 2 ? v + 6 : v)), crumbs: [] }, S);
  assert.ok(remnants(HB.bladeFrame(frames[n].rgba, fw, fh, F, off, FILE.weapons['torpor-rapier'], S), F) > 40);
  const long = { ...FILE.weapons['imported-blade'], length: 1.35 };
  assert.ok(frames.filter((f) => !HB.fitBlade(S.frames[f.name], long, S, fw)).length > 2, 'a longer blade does not fit');
});
/** the pieces of at most 12 texels cut off from the rest within 16 texels of the blade's line */
function scraps(px, F) {
  const seen = new Uint8Array(fw * fh), out = [], [hx, hy] = F.line, tx = F.line.at(-2), ty = F.line.at(-1), l2 = (tx - hx) ** 2 + (ty - hy) ** 2;
  for (let s = 0; s < fw * fh; s++) {
    if (seen[s] || !px[s * 4 + 3]) continue;
    const part = [s]; seen[s] = 1;
    for (let k = 0; k < part.length; k++) { const x = part[k] % fw, y = (part[k] - x) / fw; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const j = (y + v) * fw + x + u; if (!seen[j] && px[j * 4 + 3]) { seen[j] = 1; part.push(j); } } }
    const x = s % fw, y = (s - x) / fw, t = Math.min(1, Math.max(0, ((x - hx) * (tx - hx) + (y - hy) * (ty - hy)) / l2));
    if (part.length <= 12 && Math.hypot(x - hx - t * (tx - hx), y - hy - t * (ty - hy)) <= 16) out.push([x, y, part.length]);
  }
  return out;
}

test('his body stays his: the face and the hands on every pose, the body whole wherever the sheet\'s blade does not pass in front of it', () => {
  const maps = HL.sheetMaterials(frames, fw, fh, HERO.sheets[ID]), SKIN = HL.MATERIALS.indexOf('skin') + 1;
  let front = 0;
  for (const w of DRAWN) for (const [n, f] of frames.entries()) {
    const F = S.frames[f.name], h = hilt(F), M = MASKS[n], a = f.rgba, b = OUT[w][n];
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const i = at(x, y), j = y * fw + x;
      if (a[i + 3] < 128 || M.old[j] || M.metal[j] || (key(a, i) === key(b, i) && b[i + 3])) continue;
      // a texel of the body the weapon covers: never his skin, never behind the guard (the hand, the arm), and past the guard's own foot only where the sheet's blade passes in front of him
      const s = (x - h.x) * h.ux + (y - h.y) * h.uy, near = Math.hypot(x - h.x, y - h.y);
      // (on the crossguard itself the brass's palest texels wear a colour of his skin: they are the guard's)
      if (toGuard(F.guard, x, y) > 2.2) assert.notEqual(maps[n][j], SKIN, `${w} ${f.name}: his skin at ${x},${y}`);
      assert.ok(s > -3.5 || toGuard(F.guard, x, y) <= 2.5, `${w} ${f.name}: ${x},${y} is ${s.toFixed(1)} behind the guard`);
      assert.ok(F.over || near <= 14, `${w} ${f.name}: ${x},${y} covered, ${near.toFixed(1)} from the guard`);
      front++;
    }
  }
  assert.ok(front > 200, 'the poses where the blade passes in front are drawn so');
  // the left hand held on the blade (the ward's raised blade) stays in front of every weapon: the glove's texels between the guard and the tip are all there
  const n = frames.findIndex((f) => f.name === 'skillDef.1'), F = S.frames['skillDef.1'];
  let glove = 0; for (let y = 150; y <= 180; y++) for (let x = 55; x <= 75; x++) { const i = at(x, y), j = y * fw + x; if (frames[n].rgba[i + 3] && !MASKS[n].old[j]) { glove++; for (const w of DRAWN) assert.equal(key(OUT[w][n], i), key(frames[n].rgba, i), `${w}: the hand at ${x},${y}`); } }
  assert.ok(glove > 60);
  // the control: the same pose drawn as if the blade passed in front covers that hand
  const bad = HB.bladeFrame(frames[n].rgba, fw, fh, { ...F, over: true, front: [] }, MASKS[n], FILE.weapons['caravan-greatblade'], S);
  let hidden = 0; for (let y = 150; y <= 180; y++) for (let x = 55; x <= 75; x++) { const i = at(x, y); if (frames[n].rgba[i + 3] && !MASKS[n].old[y * fw + x] && key(bad, i) !== key(frames[n].rgba, i)) hidden++; }
  assert.ok(hidden > 20, 'the control covers the hand');
});

test('under every look of his: the weapon keeps its colours, his body the look\'s; the masks are read on the sheet, never on the recoloured frame', () => {
  const maps = HL.sheetMaterials(frames, fw, fh, HERO.sheets[ID]);
  for (const look of [{ skin: 'tan', hair: 'steel', cloak: 'ivory' }, { skin: 'ebony', hair: 'green', cloak: 'crimson', eyes: 'gold' }, { skin: 'light', hair: 'ash', cloak: 'black' }]) {
    for (const k of ['skin', 'hair', 'cloak', 'eyes']) if (look[k] && !HERO.ramps?.[look[k]] && !HERO[k]?.[look[k]] && !HERO.eyes?.[look[k]]) delete look[k];
    for (const w of ['caravan-greatblade', 'duelist-sabre', 'viper-blade']) for (const [n, f] of frames.entries()) {
      const ink = colours(FILE.weapons[w]), worn = HL.recolorLook(f.rgba, maps[n], HERO, look), px = HB.bladeFrame(worn, fw, fh, S.frames[f.name], MASKS[n], FILE.weapons[w], S), own = OUT[w][n];
      for (let i = 0; i < px.length; i += 4) {
        assert.equal(px[i + 3], own[i + 3], `${w} ${f.name}: the same outline`);
        const drawn = own[i + 3] && ink.has(key(own, i)) && (f.rgba[i + 3] === 0 || MASKS[n].metal[i / 4]);
        if (drawn) assert.equal(key(px, i), key(own, i), `${w} ${f.name}: the weapon's colour`);
        else if (px[i + 3] && !MASKS[n].old[i / 4] && key(own, i) === key(f.rgba, i)) assert.equal(key(px, i), key(worn, i), `${w} ${f.name}: the look's colour`);
      }
    }
  }
});

test('the ten can be told apart: any two differ in shape or in colour by far more than their edge, on the stance and the raised guard', () => {
  const names = ['training-sword', ...DRAWN], shown = (w, n) => (w === 'training-sword' ? frames[n].rgba : OUT[w][n]);
  for (const pose of ['idle.0', 'ready.0', 'block.0']) {
    const n = frames.findIndex((f) => f.name === pose);
    for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) {
      const p = shown(names[a], n), q = shown(names[b], n);
      let far = 0;
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3] && !q[i + 3]) continue; if (!p[i + 3] !== !q[i + 3] || Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 90) far++; }
      assert.ok(far >= 60, `${pose}: ${names[a]} and ${names[b]} differ by ${far} texels`);
    }
  }
});

test('the operator decides: production draws nothing before his approval, and refuses masks that are not the ones he approved', () => {
  const open = { ...FILE, approved: false, approval: null }, yes = { ...FILE, approved: true, approval: { by: 'operator', date: '2026-12-28' } };
  assert.equal(HB.sheetBlade(open, ID, 'ember-sword', frames, fw, fh), null);
  assert.equal(HB.sheetBlade({ ...yes, approval: null }, ID, 'ember-sword', frames, fw, fh), null);
  assert.equal(typeof HB.sheetBlade(open, ID, 'ember-sword', frames, fw, fh, 'candidate'), 'function');
  const draw = HB.sheetBlade(yes, ID, 'ember-sword', frames, fw, fh);
  assert.deepEqual(draw(5, frames[5].rgba), OUT['ember-sword'][5]);
  const other = { ...yes, sheets: { [ID]: { ...S, fingerprint: '00000000' } } };
  assert.throws(() => HB.sheetBlade(other, ID, 'ember-sword', frames, fw, fh), /not the approved masks/);
  // the training sword, a weapon unknown or none, another sheet: the sheet's own blade
  for (const [sheet, w] of [[ID, 'training-sword'], [ID, 'club'], [ID, ''], ['marek-x3-combat', 'ember-sword']]) assert.equal(HB.sheetBlade(yes, sheet, w, frames, fw, fh), null, `${sheet} ${w}`);
  if (FILE.approved) assert.ok(FILE.approval?.by && FILE.approval?.date);
});

test('the lines belong to the sheet, the shapes to the weapons: another sheet of his takes the ten shapes with its own lines, whatever its poses', () => {
  // a made-up sheet of one pose, smaller: a grip, a guard, a thin blade pointing left; no weapon's data changed
  const W = 96, H = 96, px = new Uint8Array(W * H * 4), put = (x, y, h) => px.set([hex(h) >> 16, (hex(h) >> 8) & 255, hex(h) & 255, 255], (y * W + x) * 4);
  for (let x = 12; x <= 50; x++) { put(x, 50, S.steel[0]); put(x, 51, S.steel[1]); put(x, 52, S.steel[2]); }
  for (let y = 44; y <= 58; y++) put(52, y, 'c2814d');
  for (let x = 54; x < 70; x++) for (let y = 46; y < 58; y++) put(x, y, '573229');
  const sheet = { ...S, top: 1, foot: 90, frames: { 'idle.0': { line: [50, 50, 12, 50], guard: [52, 44, 52, 58] } }, fingerprint: undefined }, file = { ...FILE, sheets: { 'ren-b': sheet } }, one = [{ name: 'idle.0', rgba: px }];
  for (const w of DRAWN) {
    const out = HB.sheetBlade(file, 'ren-b', w, one, W, H, 'candidate')(0, px);
    let blade = 0; for (let y = 0; y < H; y++) for (let x = 5; x < 50; x++) if (out[(y * W + x) * 4 + 3]) blade++;
    assert.ok(blade > 60, `${w}: ${blade} texels`);
    for (let x = 54; x < 70; x++) for (let y = 46; y < 58; y++) assert.equal(out[(y * W + x) * 4], 0x57, `${w}: the hand`);
  }
});

test('the weapon seen is the weapon worn: read back from the duel\'s own fighter, whatever else he wears, one weapon for one reading', () => {
  const weapons = Object.keys(AD.AUTO_WEAPONS), rest = [[], ['mail-shirt', 'iron-ring', 'swift-boots'], ['dock-leathers', 'bezoar-stone', 'masters-sash'], ['tournament-plate', 'salamander-charm', 'champion-laurel']], kit = { loadout: ['t1', 't4'], levels: { t1: 1, t4: 1 } };
  assert.equal(weapons.length, 10);
  for (const w of weapons) for (const gear of rest) for (const viv of [6, 10, 17]) {
    const ren = AD.autoRen({ hp: 750, atk: 10, def: 10, end: 10, viv }, kit, { weapon: w, gear: [w, ...gear] });
    assert.equal(AD.wornWeapon(ren), w);
    // as a kept rehearsal gives it back from the browser's save
    assert.equal(AD.wornWeapon(JSON.parse(JSON.stringify(ren))), w);
  }
  assert.equal(AD.wornWeapon(AD.autoRen({ hp: 750, atk: 10, def: 10, end: 10, viv: 10 }, kit)), 'training-sword', 'no weapon bought: the training sword');
  assert.equal(AD.wornWeapon({ light: { gap: 99 } }), null);
});

test('in every kind of duel of a game: a bout, the challenges and what they are fought for, the training, a rehearsal watched again, the arena\'s own page', async () => {
  const T = await load('/src/ui/trainingBout.ts'), PREP = await load('/src/simulation/v2prep.ts'), V = await load('/src/arena/autoView.ts');
  const base = () => G.makeV2(G.newGame(1842, 'Ren'));
  for (const w of Object.keys(AD.AUTO_WEAPONS)) {
    const wear = (s) => { s.v2.gear.weapon = w === 'training-sword' ? null : w; return s; }, h = (b) => AD.wornWeapon(b.ren);
    const bout = wear(G.makeV2(G.namedState('day2-afternoon'))), before = G.hash(bout);
    const today = AM.autoBoutOf(bout);
    assert.ok(today, 'a bout that day'); assert.equal(h(today), w, 'the bout');
    assert.equal(h(AM.autoNextBout(wear(base()))), w, 'the next bout\'s sheet');
    for (const c of [{ who: 'orla', stake: 'coins' }, { who: 'orla', last: true }, { who: 'aldric' }, { who: 'corra', reprisal: true }, { who: 'mara', kind: 'caught' }, { who: 'fenwick', kind: 'seize' }, { who: 'marrow', kind: 'encounter' }]) {
      const s = wear(base()); s.v2.challenge = { day: s.day, ...c };
      const b = AM.autoBoutOf(s, 'challenge');
      if (b) assert.equal(h(b), w, `a challenge: ${JSON.stringify(c)}`); else assert.notEqual(c.who, 'orla', 'the fighters\' challenges have a sheet');
    }
    assert.equal(h(T.trainingFighters(wear(base()))), w, 'the training');
    const dev = V.sceneAutoDuel('marek', 1337, { weapon: w, gear: [w] });
    assert.equal(AD.wornWeapon(dev.ren), w, 'the arena\'s own page');
    // reading it changes nothing of the game
    assert.equal(G.hash(bout), before);
  }
  // the rehearsal keeps both fighters: watched again after another weapon is bought, it shows the one rehearsed
  const s = base(); s.v2.gear.weapon = 'viper-blade';
  const r = PREP.runRehearsal(s);
  assert.ok(r, 'a rehearsal of the next bout');
  assert.equal(AD.wornWeapon(r.ren), 'viper-blade');
});

test('only a duel on the combat sheets draws it: one door, the sheet\'s approval checked before, today\'s game and the town never reach it', () => {
  const src = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter((f) => /\.ts$/.test(f)).map((f) => [f.replace(/\\/g, '/'), read(`src/${f}`).toString('utf8')]);
  assert.deepEqual(src.filter(([, s]) => /from '.*\/HeroBlades'|import\('.*HeroBlades'\)/.test(s)).map(([f]) => f), ['arena/CombatCast.ts']);
  assert.deepEqual(src.filter(([, s]) => /blades\.json'/.test(s)).map(([f]) => f), ['arena/CombatCast.ts']);
  const cast = src.find(([f]) => f === 'arena/CombatCast.ts')[1];
  assert.match(cast, /sheetBlade\([^\n]*candidate && import\.meta\.env\.DEV \? 'candidate' : 'approved'\)/, 'a candidate on the DEV server only');
  assert.match(cast, /const REN_DUEL: Readonly<Record<Silhouette, string>> = \{ ren: 'hero-x3-combat', adventurer: 'hero-f-x3-combat' \};/); assert.match(cast, /source\('ren', id, \{ weapon, candidate \}\)/, 'whichever sheet is worn, the weapon is drawn on it'); assert.equal(cast.match(/\bweapon, candidate\b/g).length, 1, 'the rival\'s seat is given no weapon of Ren\'s');
  assert.match(src.find(([f]) => f === 'arena/ArenaApp.ts')[1], /if \(v2Rules\(this\.rules\) && [^\n]*installCombatCast\([^\n]*this\.auto \? wornWeapon\(this\.auto\.fighters\.ren\) : null\)/);
  // the page where his colours are chosen keeps the sheet's own blade (nothing is worn yet)
  assert.ok(!/HeroBlades|wornWeapon/.test(src.find(([f]) => f === 'ui/lookPage.ts')[1]));
});
