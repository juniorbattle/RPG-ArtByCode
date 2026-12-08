// The version 2's duel effects, in the manner of RPGThreeJS (journal Passes FX2 / FX5): the recipes are data the tests read here, the director plays them on a
// recording engine; the engine's materials keep the scene's mask, and only a duel under the version 2's rules reaches them. Oracles are written here from
// the operator's decisions, not read from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const R = await load('/src/arena/fx/fxRecipes.ts');
const D = await load('/src/arena/fx/FxDirector.ts');
const K = await load('/src/combat/skillbook.ts');
const V = await load('/src/combat/v2duel.ts');
const G = await load('/src/arena/dynamicView.ts');
const C = await load('/src/arena/fx/combatFx.ts');
const P = await load('/src/arena/fx/fxPalettes.ts');
const E = await load('/src/arena/fx/eclatShapes.ts');
const T = await load('/src/arena/fx/eclat.ts');
const THREE = await load('three');

const STEP_KINDS = new Set(['slash', 'eclat', 'star', 'burst', 'ring', 'pillar', 'streak', 'bolt', 'shards', 'dome', 'orb', 'motes', 'smoke', 'glow', 'decal', 'light', 'converge', 'orbit', 'fissure', 'shake', 'flash', 'slowmo', 'speedLines', 'punch', 'guard']);
const recipes = Object.values(R.RECIPES);

/** an engine that records what the director asks of it, run at once */
function recorder() {
  const calls = [], hooks = {};
  for (const h of ['shake', 'flash', 'slowmo', 'speedLines', 'punch', 'light']) hooks[h] = (...a) => calls.push([h, ...a]);
  const engine = new Proxy({ hooks, palette: (e) => P.FX_PALETTES[e], after: (_t, fn) => fn() }, {
    get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, ...a]); return undefined; }),
  });
  return { engine, calls };
}
const unit = (x) => ({ position: new THREE.Vector3(x, 0, 0), height: 2.75 });

test('every recipe is well formed: known steps, known colours, a positive length, every step before its end', () => {
  assert.ok(recipes.length >= 30, `${recipes.length} recipes`);
  for (const r of recipes) {
    assert.equal(R.RECIPES[r.id], r);
    assert.ok(P.FX_PALETTES[r.element], `${r.id}: ${r.element}`);
    assert.ok(r.duration > 0 && r.steps.length > 0, r.id);
    for (const s of r.steps) {
      assert.ok(STEP_KINDS.has(s.kind), `${r.id}: ${s.kind}`);
      assert.ok(s.at >= 0 && s.at < r.duration, `${r.id}: ${s.kind} at ${s.at}`);
      if (s.element) assert.ok(P.FX_PALETTES[s.element], `${r.id}: ${s.element}`);
    }
  }
});

test('every action of the duel plays its own recipe: each skill of the book and each rival\'s has one, the plain blows each side theirs', () => {
  // (a town fighter's skill borrows another's recipe, no new art: the operator's NC-10, journal Passe SK4)
  for (const id of [...Object.keys(K.SKILL_BOOK), 't1', 't2', 't3', 't4', 'd1', 's1']) assert.ok(R.RECIPES[K.looksOf(id)], `no recipe for ${id}`);
  assert.deepEqual(['n_grace', 'n_disarm', 'n_wrist'].map((id) => R.blowRecipe(id, 'skill', 'ren').id), ['t4', 'k_feint', 't1']);
  assert.deepEqual([R.effectRecipe('n_sidestep', 'defensive').id, R.effectRecipe('n_wind', 'support').id], ['d1', 's1']);
  assert.ok(Object.keys(V.FOE_SKILLS).length >= 17);
  for (const id of Object.keys(V.FOE_SKILLS)) assert.ok(R.RECIPES[id], `no recipe for ${id}`);
  for (const [foe, f] of Object.entries(V.V2_FOES)) for (const k of f.skills.list) assert.ok(R.RECIPES[k.id], `${foe}: no recipe for ${k.id}`);
  assert.equal(R.blowRecipe('light', 'light', 'ren').id, 'light');
  assert.equal(R.blowRecipe('heavy', 'heavy', 'ren').id, 'heavy');
  assert.equal(R.blowRecipe('m_slash', 'light', 'marek').id, 'm_slash');
  // an action with no recipe falls back on the plain blow of its weight and side
  assert.equal(R.blowRecipe('unknown', 'heavy', 'marek').id, 'm_heavy');
  assert.equal(R.blowRecipe('unknown', 'light', 'ren').id, 'light');
  assert.equal(R.effectRecipe('unknown', 'defensive').id, 'd1');
  assert.equal(R.effectRecipe('unknown', 'support').id, 's1');
});

test('slow motion on the K.O. only: the time of the duel never stops', () => {
  assert.deepEqual(recipes.filter((r) => r.steps.some((s) => s.kind === 'slowmo')).map((r) => r.id), ['ko']);
});

test('a shock ring appears once, on the blow: nothing circular fires after it', () => {
  for (const r of recipes) {
    const blow = r.steps.find((s) => s.kind === 'star' || s.kind === 'eclat')?.at ?? 0;
    assert.deepEqual(r.steps.filter((s) => s.kind === 'ring' && !s.p?.inward && s.at > blow + 0.16), [], r.id);
    assert.ok(r.steps.filter((s) => s.kind === 'ring' && !s.p?.inward).length <= 1, `${r.id}: two rings`);
  }
});

// « L'éclat » (journal Passes VX10 / VX11): the operator's « je veux une style unique mais des vfx varies », « Oui ca j'aime beaucoup », « Oui, construis-les »
const ECLAT_OF = { light: 'simple', m_slash: 'simple', heavy: 'lourd', m_heavy: 'lourd', t1: 'taille', t2: 'fente', t3: 'tourbillon', t4: 'estoc' };

test('the plain blows of both sides and Ren\'s four attacks are « L\'éclat »: one drawing on the blow, a shape per attack, nothing else drawn beside it', () => {
  assert.deepEqual(recipes.filter((r) => r.steps.some((s) => s.kind === 'eclat')).map((r) => r.id).sort(), Object.keys(ECLAT_OF).sort());
  for (const [id, shape] of Object.entries(ECLAT_OF)) {
    const steps = R.RECIPES[id].steps, drawn = steps.filter((s) => s.kind === 'eclat');
    assert.equal(drawn.length, 1, id);
    assert.deepEqual([drawn[0].p.shape, drawn[0].at, drawn[0].anchor], [shape, 0, 'target'], id);
    // what is left beside it lights the arena or moves the camera; no crescent, star, spark, ring, pillar, streak, bolt nor flash over the screen
    assert.deepEqual(steps.filter((s) => !['eclat', 'light', 'shake', 'punch'].includes(s.kind)), [], id);
    assert.equal(steps.filter((s) => s.kind === 'light').length, 1, id);
    assert.ok(R.RECIPES[id].duration >= E.ECLAT_SHAPES[shape].duration, `${id}: the recipe outlasts its drawing`);
  }
  // six attacks, six shapes; the town fighters' skills that borrow one of Ren's wear it
  assert.equal(new Set(Object.values(ECLAT_OF)).size, 6);
  assert.deepEqual(Object.keys(E.ECLAT_SHAPES).sort(), [...new Set(Object.values(ECLAT_OF))].sort());
  assert.deepEqual(['n_grace', 'n_wrist', 'c_bash'].map((id) => R.blowRecipe(id, 'skill', 'ren').steps[0].p.shape), ['estoc', 'taille', 'fente']);
});

test('« L\'éclat »: each shape its own gesture, all under a second, drawn in strands of light over the scene\'s mask, the same each time', () => {
  const defs = Object.entries(E.ECLAT_SHAPES);
  assert.equal(new Set(defs.map(([, d]) => d.glsl)).size, 6);
  for (const [id, d] of defs) {
    assert.ok(d.duration > 0 && d.duration < 1 && d.size <= 5.6 && d.y > 0, id);
    assert.ok(/void drawFx\(vec2 p, float t, int L, float px\) \{\n\s*begin\(t, p, px\);/.test(d.glsl) && /shine\(/.test(d.glsl), `${id}: drawn by the common style`);
    assert.ok(!/paint\(|sampler2D/.test(d.glsl), `${id}: no flat fill, no sheet`);
    for (const [from, to] of d.flash) assert.ok(from >= 0 && to > from && to < d.duration, `${id}: the target lit within the effect`);
    assert.ok(d.light.at < d.duration && P.FX_PALETTES[d.light.element], id);
    for (const colours of [d.colours, d.foe ?? d.colours]) assert.ok(Object.values(colours).every((n) => Number.isInteger(n) && n >= 0 && n <= 0xffffff), id);
  }
  // one square, over whoever stands there: nothing of an attack goes behind a body (journal Passe VX15)
  for (const [id, d] of defs) {
    const m = T.eclatMaterial(id, 'steel', false, { value: 1 }, false);
    assert.ok(!('depth' in d) && m.depthTest === false && m.uniforms.uPass.value === 0, id);
  }
  // Ren's plain blows in the amber, a rival's in the forge red
  for (const id of ['simple', 'lourd']) {
    assert.equal(T.eclatColours(id, 'steel'), E.ECLAT_SHAPES[id].colours);
    assert.equal(T.eclatColours(id, 'fire'), E.ECLAT_SHAPES[id].foe);
  }
  const src = fs.readFileSync(path.join(ROOT, 'src/arena/fx/eclat.ts'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src/arena/fx/eclatShapes.ts'), 'utf8');
  assert.ok(/maskSafeBlending\('normal', true\)/.test(src) && !/THREE\.(Additive|Normal)Blending/.test(src), 'the scene\'s mask');
  assert.ok(!/Math\.random\(/.test(src), 'the same each time');
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8'), /for \(const shape of Object\.keys\(ECLAT_SHAPES\) as EclatShape\[\]\) this\.eclat\(at, shape, 'steel'\);\r?\n\s*this\.held/, 'each program drawn once under the loading screen');
  for (const gone of ['src/arena/fx/inkBlow.ts', 'src/arena/fx/inkCut.ts']) assert.ok(!fs.existsSync(path.join(ROOT, gone)), `${gone} left the game`);
  assert.ok(!/fxtrial|createInkCuts/.test(fs.readFileSync(path.join(ROOT, 'src/arena/fx/combatFx.ts'), 'utf8')), 'the trial of the ink crescents is gone');
  // the strands' noise is read from an image built by code, one for every program (computed in each stroke it doubled the compile time)
  const [a, b] = ['simple', 'estoc'].map((id) => T.eclatMaterial(id, 'steel', false, { value: 1 }, false).uniforms.uNoise.value);
  assert.ok(a === b && a.image.width === 256 && a.image.height === 256 && a.image.data.length === 65536);
  assert.ok(new Set(a.image.data).size > 200, 'a noise, not a flat');
});

test('« L\'éclat »: the target lights up in the attack\'s colour while its spans last; milder and once under the reduced motion, which also thins what flies', () => {
  const on = T.eclatTint('simple', 'steel', 0.05, false), off = [T.eclatTint('simple', 'steel', 0, false), T.eclatTint('simple', 'steel', 0.2, false)];
  assert.deepEqual(off, [null, null]);
  assert.ok(on[0] > on[2] && on[0] > 1, 'warm for the plain blow');
  assert.ok(T.eclatTint('tourbillon', 'wind', 0.25, false) && !T.eclatTint('tourbillon', 'wind', 0.25, true), 'three flashes, one under the reduced motion');
  const calm = T.eclatTint('simple', 'steel', 0.05, true);
  assert.ok(calm[0] < on[0], 'milder');
  for (const id of ['simple', 'lourd', 'taille', 'tourbillon', 'estoc']) assert.ok(/uFew/.test(E.ECLAT_SHAPES[id].glsl), `${id}: calmer under the reduced motion`);
});

test('« L\'éclat »: the director puts it at the target\'s feet, mirrored with the blow; a duel\'s arena lights its fighters with it', () => {
  const play = (id, from, to) => { const { engine, calls } = recorder(); new D.FxDirector(engine).play(R.RECIPES[id], { source: unit(from), target: unit(to) }); return calls.find((c) => c[0] === 'eclat'); };
  const right = play('heavy', -2, 2), left = play('m_heavy', 2, -2);
  assert.deepEqual([right[1].x, right[1].y, right[2], right[3], right[4].flip], [2, 0, 'lourd', 'steel', false]);
  assert.deepEqual([left[1].x, left[2], left[3], left[4].flip], [-2, 'lourd', 'fire', true]);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/arena/ArenaApp.ts'), 'utf8'), /g = this\.combatFx\?\.tint\(id\) \?\? \[1, 1, 1\];\r?\n\s*a\.tint = \[/, 'the fighters\' own tint, multiplied');
});

test('the night\'s accent: Ren\'s blows and the opponent\'s stay in the amber, a guard stays cold', () => {
  assert.equal(R.RECIPES.light.element, 'steel'); assert.equal(R.RECIPES.heavy.element, 'steel');
  assert.equal(R.RECIPES.m_slash.element, 'fire'); assert.equal(R.RECIPES.m_heavy.element, 'fire');
  assert.equal(R.RECIPES.guard.element, 'sky'); assert.equal(R.RECIPES.guardHeavy.element, 'sky');
});

test('the charge grows with its level, and the tiers map to its levels', () => {
  const particles = (id) => R.RECIPES[id].steps.filter((s) => s.kind === 'converge').reduce((n, s) => n + s.p.count, 0);
  assert.ok(particles('charge1') < particles('charge2') && particles('charge2') < particles('charge3'));
  assert.ok(R.RECIPES.charge3.steps.some((s) => s.kind === 'pillar') && !R.RECIPES.charge1.steps.some((s) => s.kind === 'pillar'));
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => R.chargeLevel(i, 6)), [0, 1, 2, 2, 3, 3]);
  assert.deepEqual([0, 1, 2, 3].map((i) => R.chargeLevel(i, 4)), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2].map((i) => R.chargeLevel(i, 3)), [0, 1, 2]);
  assert.equal(R.chargeLevel(-1, 6), 0);
});

test('the director places a recipe on the fighters: the chest of the target, a cut mirrored with the blow, the contact before the guard', () => {
  const play = (id, from, to, contact) => { const { engine, calls } = recorder(); new D.FxDirector(engine).play(R.RECIPES[id], { source: unit(from), target: unit(to), contact }); return calls; };
  const right = play('k_sunder', -2, 2), left = play('k_sunder', 2, -2);
  const star = right.find((c) => c[0] === 'impactStar'), cutR = right.find((c) => c[0] === 'slash'), cutL = left.find((c) => c[0] === 'slash');
  assert.equal(star[1].x, 2); assert.ok(Math.abs(star[1].y - 2.75 * 0.55) < 1e-9);
  assert.equal(cutR[3].flip, false); assert.equal(cutL[3].flip, true);
  // the contact stands before the guard, on the attacker's side, whichever side it is
  const g = play('guard', 2, -2, 0.7).find((c) => c[0] === 'impactStar'), h = play('guard', -2, 2, 1).find((c) => c[0] === 'impactStar');
  assert.ok(Math.abs(g[1].x - (-2 + 0.7)) < 1e-9); assert.ok(Math.abs(h[1].x - (2 - 1)) < 1e-9);
  // sparks are thrown on along the blow, and back from a guard
  assert.ok(right.find((c) => c[0] === 'burst')[3].direction.x > 0); assert.ok(left.find((c) => c[0] === 'burst')[3].direction.x < 0);
  assert.ok(play('guard', -2, 2, 1).find((c) => c[0] === 'burst')[3].direction.x < 0);
  // the light takes the palette's colour
  assert.equal(play('light', -2, 2).find((c) => c[0] === 'light')[2], P.FX_PALETTES.steel.light);
});

// the operator's « les vfx […] devraient rester au premier plan sur les vfx offensifs » (journal Passe VX15)
test('what strikes is drawn over the fighters, what a fighter lays on itself goes round its body', () => {
  const DRAWS = (s) => !['shake', 'flash', 'slowmo', 'speedLines', 'punch', 'light'].includes(s.kind);
  const blows = ['light', 'heavy', 'm_slash', 'm_heavy', 't1', 't2', 't3', 't4', 'k_sunder', 'k_feint', 'm_ironfall', 'm_lunge', 'm_shoulder', 'm_riposte', 'm_smite', 'm_wild', 'm_cleave', 'guard', 'guardHeavy', 'break', 'ko'];
  const own = ['charge1', 'charge2', 'charge3', 'hold1', 'hold2', 'hold3', 'release', 'd1', 'k_iron', 'k_parry', 'm_brace', 'm_aegis', 'm_bulwark', 'm_hide', 's1', 'k_cry', 'k_focus', 'm_resolve', 'm_tempo', 'm_gild', 'm_prayer', 'm_grit', 'm_roar'];
  assert.deepEqual([...blows, ...own].sort(), Object.keys(R.RECIPES).sort(), 'every recipe is on one side');
  for (const id of blows) for (const s of R.RECIPES[id].steps.filter(DRAWS)) assert.equal(R.strikes(s), true, `${id}: ${s.kind}`);
  for (const r of [...own.map((id) => R.RECIPES[id]), ...Object.values(R.FORM_RECIPES)]) for (const s of r.steps.filter(DRAWS)) assert.equal(R.strikes(s), false, `${r.id}: ${s.kind}`);
  // the director says it to the engine before each drawing, and takes it back
  const said = [];
  const engine = new Proxy({ hooks: {}, palette: (e) => P.FX_PALETTES[e], after: (_t, fn) => fn(), over: false }, {
    get: (t, k) => (k in t ? t[k] : () => said.push([k, t.over])),
  });
  const director = new D.FxDirector(engine), ctx = { source: unit(-2), target: unit(2) };
  director.play({ id: 'x', element: 'gold', duration: 1, steps: [{ at: 0, kind: 'star', anchor: 'targetChest' }, { at: 0, kind: 'dome', anchor: 'sourceGround' }] }, ctx);
  assert.deepEqual(said, [['impactStar', true], ['dome', false]]);
  assert.equal(engine.over, false);
  // in the engine, what stands is lifted and the floor and the dust keep their depth
  const src = fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8');
  const body = (name) => src.slice(src.search(new RegExp(`^  (private )?${name}\\(`, 'm'))).split(/\r?\n {2}\}\r?\n/)[0];
  for (const name of ['burst', 'rampBillboard', 'slash', 'ring', 'pillar', 'streak', 'bolt', 'shards']) assert.match(body(name), /this\.lift\(/, name);
  for (const name of ['circle', 'fissure', 'decal', 'cellFlash', 'dome']) assert.doesNotMatch(body(name), /this\.lift\(/, name);
  assert.match(body('burst'), /if \(points\.renderOrder !== FX_LAYER\.smoke\) this\.lift\(material\)/);
  assert.match(body('ring'), /if \(options\.ground === false\) this\.lift\(material\)/);
  assert.match(body('after'), /const over = this\.over/, 'what comes later keeps its place');
});

test('the engine keeps the scene\'s mask and the mirror pass: no raw blending, no THREE light, no flames nor sheets', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/arena/fx/FxEngine.ts'), 'utf8');
  assert.ok(!/THREE\.(Additive|Normal)Blending/.test(src), 'raw blending writes the alpha the DOF reads');
  assert.ok(!/new THREE\.(Point|Spot|Directional)Light/.test(src), 'a THREE light touches none of this renderer\'s shaders');
  assert.ok(!/MeshStandardMaterial/.test(src), 'a lit material stays black here');
  assert.ok(/LAYER_NOREFLECT/.test(src));
  assert.ok(!/this\.root\.add\((?!object\))/.test(src), 'every effect goes through put()');
  assert.ok(!/Math\.random\(/.test(src));
  // one NaN pixel blacks the whole frame through the bloom: the dome's two traps, atan(0, 0) at its apex and a negative base under pow
  assert.ok(!/atan\(vP\.z, vP\.x\)/.test(src), 'atan(0, 0)');
  assert.ok(/pow\(max\(0\.0, 1\.0 - abs\(dot\(vN, vV\)\)\)/.test(src), 'pow of a negative base');
});

test('a blow leaves the one who takes it readable: no star, ring or cut wider than the figure allows', () => {
  for (const r of recipes) for (const s of r.steps) {
    if (s.kind === 'star') assert.ok(s.p.size <= 3.4, `${r.id}: star ${s.p.size}`);
    if (s.kind === 'slash') assert.ok(s.p.size <= 4.4, `${r.id}: cut ${s.p.size}`);
    if (s.kind === 'ring') assert.ok(s.p.radius <= 3.2, `${r.id}: ring ${s.p.radius}`);
    if (s.kind === 'pillar') assert.ok(s.p.radius <= 0.45, `${r.id}: pillar ${s.p.radius}`);
  }
});

test('the blades meet where the opponent in the seat holds its guard: Vessa on Ren\'s clips, every other rival in Marek\'s art', () => {
  const ren = C.guardContact('marek').ren;
  assert.equal(C.guardContact('vessa').marek, ren);
  for (const foe of ['marek', 'orla', 'cassius', 'ilse', 'tobin']) assert.ok(C.guardContact(foe).marek > ren, foe);
});

test('a duel under the version 2\'s rules alone reaches the effects: the rule, the one import, nothing of it left to production but the duel', () => {
  const on = (rules, q = '') => G.fxOn(rules, new URLSearchParams(q));
  assert.equal(on('v2'), true); assert.equal(on('v2', 'fx=new'), true);
  assert.equal(on('v2', 'fx=off'), false, 'fx=off keeps the former frames');
  for (const rules of ['classic', 'dynamic']) for (const q of ['', 'fx=new', 'fx=off']) assert.equal(on(rules, q), false, `${rules} ${q}`);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.ts$/.test(e.name) ? [path.join(d, e.name)] : []));
  const FX = path.join(ROOT, 'src/arena/fx'), ways = [];
  for (const f of walk(path.join(ROOT, 'src'))) {
    if (f.startsWith(FX)) continue;
    const src = fs.readFileSync(f, 'utf8').replace(/import type [^\n]*\n/g, '');
    for (const m of src.matchAll(/^.*(?:from|import\()\s*'[^']*\bfx\/[^']*'.*$/gm)) ways.push([path.relative(ROOT, f).replace(/\\/g, '/'), m[0]]);
  }
  assert.equal(ways.length, 1, JSON.stringify(ways.map((w) => w[0])));
  assert.equal(ways[0][0], 'src/arena/ArenaApp.ts');
  assert.match(ways[0][1], /if \(fxOn\(this\.rules, this\.opts\.params\)\).*import\('\.\/fx\/combatFx'\)/, 'a dynamic import behind the rule');
  const bound = fs.readFileSync(path.join(FX, 'combatFx.ts'), 'utf8');
  assert.match(bound, /if \(import\.meta\.env\.DEV\) Object\.assign\(window, \{ __fx/, 'window.__fx stays on the DEV server');
  assert.match(bound, /import\.meta\.env\.DEV && stress >= 0/, 'so does its stress');
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/lab/combatFx.ts')) && !fs.existsSync(path.join(ROOT, 'src/lab/fx')), 'out of the lab');
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/lab/fxPaint.ts')), 'the pixel effects are gone');
  for (const f of fs.readdirSync(FX)) {
    for (const m of fs.readFileSync(path.join(FX, f), 'utf8').matchAll(/from '([^']+)'/g)) assert.ok(m[1] === 'three' || m[1].startsWith('.'), `${f} imports ${m[1]}`);
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((d) => /fx/i.test(d)));
});

test('the play mode carries the comparison into a game\'s duel', () => {
  for (const f of ['src/ui/play.ts', 'src/ui/playArena.ts']) assert.match(fs.readFileSync(path.join(ROOT, f), 'utf8'), /'fx'\]/, f);
});
