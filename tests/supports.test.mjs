// The supports as the duel draws them (journal Passe VX23): the operator's « Oui, mets-les » on the nine studies of Passe VX22. Each support its own drawing, on the
// guards' two squares round the one who takes it (what a fighter lays on itself goes round it, Passe VX15), following its body, made ready under the loading screen,
// 1.2 s on the effects' clock. The recipes keep their ids, so each skill keeps its sound; the harmful states keep the shape the nine shared before. Oracles are written
// here from the decisions, not read from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const R = await load('/src/arena/fx/fxRecipes.ts');
const S = await load('/src/arena/fx/supportShapes.ts');
const Q = await load('/src/arena/fx/supports.ts');
const GS = await load('/src/arena/fx/guardShapes.ts');
const K = await load('/src/combat/skillbook.ts');
const SFX = await load('/src/audio/sfx.ts');
const THREE = await load('three');

/** the nine supports of the trial, by the skill that wears each, with the element their recipe has always had */
const TRIAL = { s1: 'ferveur', k_cry: 'cri', k_focus: 'concentration', m_resolve: 'determination', m_tempo: 'tempo', m_gild: 'couleurs', m_prayer: 'veillee', m_grit: 'cran', m_roar: 'rugissement' };
/** and the six skills that had borrowed one, with their own since journal Passe VX25 */
const OWN = { n_wind: 'souffle', q_remedy: 'remede', q_fury: 'furie', q_rally: 'ralliement', q_flurry: 'rafale', c_brink: 'repit' };
const OF = { ...TRIAL, ...OWN };
const ELEMENT = { s1: 'gold', k_cry: 'steel', k_focus: 'sky', m_resolve: 'fire', m_tempo: 'ice', m_gild: 'gold', m_prayer: 'holy', m_grit: 'earth', m_roar: 'blood', n_wind: 'wind', q_remedy: 'nature', q_fury: 'blood', q_rally: 'gold', q_flurry: 'lightning', c_brink: 'sky' };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('fifteen supports, fifteen drawings of their own, each a single « support » step laid on the one who takes it, the recipe\'s id and element kept for its sound', () => {
  assert.deepEqual(S.SUPPORT_OF, OF);
  assert.deepEqual(Object.keys(S.SUPPORTS).sort(), Object.values(OF).sort());
  for (const [id, shape] of Object.entries(OF)) {
    const r = R.recipeOf(id);
    assert.deepEqual(r.steps.map((s) => [s.kind, s.anchor, s.at, s.p.shape]), [['support', 'source', 0, shape]], id);
    assert.equal(r.duration, S.SUPPORT_SECONDS, id);
    assert.equal(r.element, ELEMENT[id], id);
    assert.equal(S.SUPPORTS[shape].skill, id, shape);
    assert.equal(S.SUPPORTS[shape].element, ELEMENT[id], shape);
  }
  assert.equal(S.SUPPORT_SECONDS, 1.2);
  assert.equal(new Set(Object.values(S.SUPPORTS).map((d) => d.glsl)).size, 15);
  // no other recipe asks for one
  assert.deepEqual(Object.values({ ...R.RECIPES, ...R.OWN_RECIPES }).filter((r) => r.steps.some((s) => s.kind === 'support')).map((r) => r.id).sort(), Object.keys(OF).sort());
});

test('the six that had borrowed a support\'s look have their own; no skill that guards or casts a spell wears one', () => {
  for (const [id, shape] of Object.entries(OWN)) {
    assert.equal(S.SUPPORT_OF[R.drawsOf(id)], shape, id);
    assert.deepEqual(R.effectRecipe(id, 'support').steps.map((s) => s.p.shape), [shape], id);
  }
  for (const id of Object.keys(K.SKILL_BOOK)) {
    const r = R.effectRecipe(id, K.SKILL_BOOK[id].family), hasSupport = r.steps.some((s) => s.kind === 'support');
    assert.equal(hasSupport, !!S.SUPPORT_OF[R.drawsOf(id)], id);
    assert.ok(!(hasSupport && GS.GUARD_OF[R.drawsOf(id)]), `${id} both a ward and a support`);
  }
});

test('the harmful states have a gesture of their own in « L\'éclat » (journal Passe VX28), in their colour, and keep their sounds', () => {
  assert.deepEqual(Object.keys(R.STATE_RECIPES).sort(), ['bleed', 'blind', 'burn', 'curse', 'paralysis', 'poison']);
  // the id is the sound's (the skill whose sound the state borrows; the form's sign going down for the poison), the element its colour, the kind its gesture
  const BORROW = { burn: ['m_resolve', 'fire', 0], blind: ['m_prayer', 'holy', 1], bleed: ['m_roar', 'blood', 2], curse: ['k_cry', 'shadow', 3], paralysis: ['m_tempo', 'ice', 4], poison: ['formDown', 'poison', 5] };
  for (const [state, [id, element, kind]] of Object.entries(BORROW)) {
    const r = R.STATE_RECIPES[state];
    assert.deepEqual([r.id, r.element, r.duration], [id, element, 0.7], state);
    assert.deepEqual(r.steps.map((s) => s.kind), ['eclat', 'light'], state);
    assert.deepEqual([r.steps[0].p.shape, r.steps[0].p.kind, r.steps[0].anchor], ['etat', kind, 'source'], state);
    assert.ok(!r.steps.some((s) => s.kind === 'support'), state);
    if (state !== 'poison') assert.equal(SFX.STATE_SOUND[state], id, state);
    // apart from RECIPES, so that the supports' sounds stay one to one with the recipes
    assert.notEqual(R.RECIPES[id], r, state);
  }
  assert.match(read('src/arena/fx/combatFx.ts'), /burn: STATE_RECIPES\.burn, blind: STATE_RECIPES\.blind, bleed: STATE_RECIPES\.bleed, curse: STATE_RECIPES\.curse, paralysis: STATE_RECIPES\.paralysis/);
});

test('two squares a support, only on the side it draws: the one before the body ignores depth, the one behind is hidden by it; the scene\'s mask is kept', () => {
  const exposure = { value: 1 };
  for (const [shape, d] of Object.entries(S.SUPPORTS)) {
    // the flags say what the drawing does: `inFront()` before the body, `behind()` where the body hides it
    assert.equal(d.front, /inFront\(\)/.test(d.glsl), shape);
    assert.equal(d.back, /behind\(\)/.test(d.glsl), shape);
    assert.ok(d.front || d.back, shape);
    const front = Q.supportMaterial(shape, false, exposure), back = Q.supportMaterial(shape, true, exposure);
    assert.deepEqual([front.depthTest, back.depthTest, front.depthWrite, back.depthWrite], [false, true, false, false], shape);
    assert.deepEqual([front.uniforms.uPass.value, back.uniforms.uPass.value], [1, -1], shape);
    for (const m of [front, back]) assert.deepEqual([m.blending, m.blendSrcAlpha, m.blendDstAlpha], [THREE.CustomBlending, THREE.ZeroFactor, THREE.OneFactor], shape);
    assert.equal(front.fragmentShader, back.fragmentShader, shape);
  }
  // what the trial found: three draw behind a body, none of the others
  assert.deepEqual(Object.entries(S.SUPPORTS).filter(([, d]) => d.back).map(([k]) => k).sort(), ['concentration', 'couleurs', 'cran', 'determination', 'ralliement', 'remede', 'repit', 'tempo']);
});

/** a rig of lights that only records, and two fighters facing each other */
function stage(brought, behind = () => 0) {
  const lamps = [];
  const lights = { add: () => { const l = { pos: new THREE.Vector3(), color: new THREE.Color(), intensity: 0, radius: 0, scale: 1, targetScale: 1 }; lamps.push(l); return l; } };
  const scene = new THREE.Scene(), supports = Q.createSupports(scene, lights, { value: 1 }, brought, behind);
  const root = scene.getObjectByName('Supports');
  const F = { ren: { pos: new THREE.Vector3(-2, 0, 0.5) }, marek: { pos: new THREE.Vector3(2, 0, 0.5) } };
  const camera = new THREE.PerspectiveCamera();
  const shown = () => root.children.filter((m) => m.visible);
  return { supports, root, F, camera, lamps, shown, step: (dt, few = false, veiled = false) => supports.update(dt, F, camera, few, veiled) };
}

test('only the supports the fighters bring are made ready under the loading screen, on the sides they draw', () => {
  assert.equal(stage(['t1', 't4', 'd1']).root.children.length, 0);
  // one square for a drawing that stays before the body
  assert.equal(stage(['s1']).root.children.length, 1);
  assert.equal(stage(['q_flurry']).root.children.length, 1);
  // the Tempo draws on both sides, the Cry before only
  assert.equal(stage(['m_tempo', 'k_cry']).root.children.length, 3);
  assert.equal(stage(Object.keys(OF)).root.children.length, Object.values(S.SUPPORTS).reduce((n, d) => n + (d.front ? 1 : 0) + (d.back ? 1 : 0), 0));
});

test('a support stands on the one who takes it, behind its place by as much as its body, and leaves after 1.2 s', () => {
  const t = stage(['m_tempo'], (who) => (who === 'ren' ? 0.5 : 0));
  t.supports.cast('tempo', 'ren');
  t.step(0.1);
  assert.equal(t.shown().length, 2);
  // Ren faces right: behind is to the left of its place
  for (const m of t.shown()) assert.ok(Math.abs(m.position.x - (-2.5)) < 1e-9, `x ${m.position.x}`);
  const [back, front] = [t.shown().find((m) => m.material.depthTest), t.shown().find((m) => !m.material.depthTest)];
  assert.ok(front.position.z > t.F.ren.pos.z && back.position.z < t.F.ren.pos.z);
  assert.ok(t.supports.casting('ren') && !t.supports.casting('marek'));
  assert.ok(t.lamps.some((l) => l.scale === 1 && l.intensity > 0));
  t.step(1.0);
  assert.ok(t.supports.casting('ren'), 'still drawn after 1.1 s');
  t.step(0.2);
  assert.ok(!t.supports.casting('ren'));
  assert.equal(t.shown().length, 0);
  assert.ok(t.lamps.every((l) => l.scale === 0));
  assert.equal(t.supports.tint('ren'), null);
});

test('the opponent\'s support stands on the opponent, drawn facing Ren (the drawings face left, a mirrored one for the fighter on the left)', () => {
  const t = stage(['m_roar']);
  t.supports.cast('rugissement', 'marek');
  t.step(0.2);
  assert.equal(t.shown().length, 1);
  assert.ok(Math.abs(t.shown()[0].position.x - 2) < 1e-9);
  assert.equal(t.shown()[0].material.uniforms.uFlip.value, 1);
  const u = stage(['m_roar']);
  u.supports.cast('rugissement', 'ren');
  u.step(0.2);
  assert.equal(u.shown()[0].material.uniforms.uFlip.value, -1);
});

test('a new support gives way to the one before it, and each fighter has its own', () => {
  const t = stage(Object.keys(OF));
  t.supports.cast('ferveur', 'ren'); t.supports.cast('cri', 'marek');
  t.step(0.2);
  assert.equal(t.shown().length, 2);
  t.supports.cast('couleurs', 'ren');
  t.step(0.05);
  assert.equal(t.shown().length, 1 + 2, 'the Colours on Ren (two sides), the Cry on the opponent');
});

test('nothing of a support shows in a cinematic or once the duel is over, a reset takes it away, a tint follows its support', () => {
  const t = stage(['m_resolve', 'k_cry']);
  t.supports.cast('determination', 'ren');
  t.step(0.4);
  assert.equal(t.shown().length, 2);
  assert.ok(t.supports.tint('ren'), 'the Resolve warms its fighter');
  t.step(0.01, false, true);
  assert.deepEqual([t.shown().length, t.supports.tint('ren')], [0, null]);
  t.step(0.01);
  assert.equal(t.shown().length, 2);
  t.supports.clear();
  t.step(0.01);
  assert.equal(t.shown().length, 0);
  // the Cry has no tint
  const c = stage(['k_cry']);
  c.supports.cast('cri', 'ren'); c.step(0.4);
  assert.equal(c.supports.tint('ren'), null);
});

test('the reduced motion: a milder light and a milder tint', () => {
  const full = stage(['m_resolve']), few = stage(['m_resolve']);
  for (const t of [full, few]) t.supports.cast('determination', 'ren');
  full.step(0.4, false);
  few.step(0.4, true);
  const light = (t) => Math.max(...t.lamps.map((l) => l.intensity));
  assert.ok(light(few) < light(full));
  const a = full.supports.tint('ren'), b = few.supports.tint('ren');
  assert.ok(a && b && b[0] < a[0] && b[2] > a[2]);
});

test('each support\'s light and tint follow its own moments: nothing at the start, a peak at its key moment, nothing at the end', () => {
  for (const [shape, d] of Object.entries(S.SUPPORTS)) {
    const at = (t) => d.react(t, false);
    assert.ok(at(0).light[5] < 1e-6 || at(0).light[5] < at(d.bench.key).light[5], shape);
    assert.ok(at(d.bench.key).light[5] > 0.5, `${shape} peak ${at(d.bench.key).light[5]}`);
    assert.ok(at(1).light[5] < at(d.bench.key).light[5] * 0.2, `${shape} end`);
    if (d.react(d.bench.key, false).tint) for (const c of d.react(d.bench.key, false).tint) assert.ok(Number.isFinite(c) && c > 0.4 && c < 2, shape);
  }
});

test('the bench reads the game\'s drawings, nothing in them draws by chance or interpolates a number into the shader', () => {
  assert.match(read('art-lab/vfx/soutiens.mjs'), /from '\.\.\/\.\.\/src\/arena\/fx\/supportShapes\.ts'/);
  for (const shape of Object.values(TRIAL)) assert.match(read(`art-lab/vfx/soutien-${shape}.mjs`), new RegExp(`soutien\\('${shape}'\\)`), shape);
  for (const f of ['src/arena/fx/supports.ts', 'src/arena/fx/supportShapes.ts', 'src/arena/fx/skillSupportShapes.ts']) assert.doesNotMatch(read(f), /Math\.random/, f);
  for (const d of Object.values(S.SUPPORTS)) assert.doesNotMatch(d.glsl, /\$\{|`/);
});

test('the engine casts a support on its fighter, draws it on the effects\' clock, tints and clears it, and the director leaves it alone', () => {
  const fx = read('src/arena/fx/combatFx.ts');
  assert.match(fx, /step\.kind === 'support'\) supports\.cast\(step\.p!\.shape as SupportShape, source\)/);
  assert.match(fx, /supports\.update\(dt \* fxScale, F, camera, engine\.reduced, veiled\)/);
  assert.match(fx, /\[spells\.tint\(who\), guards\.tint\(who\), supports\.tint\(who\)\]/);
  assert.match(fx, /guards\.clear\(\); supports\.clear\(\); ahead\.clear\(\)/);
  assert.match(fx, /createSupports\(scene, arena\.lights, FX_EXPOSURE, arena\.skills, arena\.bodyBehind\)/);
  assert.match(read('src/arena/fx/FxDirector.ts'), /case 'support': return;/);
});
