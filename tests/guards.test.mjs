// The protections as the duel draws them (journal Passe VX16): the operator's « Oui, mets-les » on the seven studies of Passe VX14. Each ward its own
// drawing, on two squares round the one who raises it (what a fighter lays on itself goes round it, Passe VX15), following its body, made ready under
// the loading screen. Oracles are written here from the decisions, not read from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const R = await load('/src/arena/fx/fxRecipes.ts');
const S = await load('/src/arena/fx/guardShapes.ts');
const G = await load('/src/arena/fx/guards.ts');
const C = await load('/src/arena/fx/combatFx.ts');
const K = await load('/src/combat/skillbook.ts');
const A = await load('/src/combat/autoData.ts');
const SH = await load('/src/arena/CombatSheets.ts');
const THREE = await load('three');

/** the seven studies of the trial, by the skill that wears each */
const OF = { d1: 'rempart', k_iron: 'fer', k_parry: 'riposte', m_brace: 'appui', m_aegis: 'egide', m_bulwark: 'porte', m_hide: 'ours' };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('seven wards, seven drawings of their own, each a single « guard » step laid on the one who raises it', () => {
  assert.deepEqual(S.GUARD_OF, OF);
  assert.deepEqual(Object.keys(S.GUARDS).sort(), Object.values(OF).sort());
  for (const [id, shape] of Object.entries(OF)) {
    const r = R.RECIPES[id];
    assert.deepEqual(r.steps.map((s) => [s.kind, s.anchor, s.at, s.p.shape]), [['guard', 'source', 0, shape]], id);
    assert.equal(r.duration, S.GUARD_SECONDS, id);
  }
  assert.equal(new Set(Object.values(S.GUARDS).map((d) => d.glsl)).size, 7);
  // no other recipe asks for one
  assert.deepEqual(Object.values(R.RECIPES).filter((r) => r.steps.some((s) => s.kind === 'guard')).map((r) => r.id).sort(), Object.keys(OF).sort());
});

test('every skill of the duel that wards or parries wears one, a borrower its lender\'s', () => {
  const guarding = Object.entries(A.AUTO_ROLES).filter(([, d]) => d.role === 'ward' || d.role === 'parry' || d.role === 'thorns').map(([id]) => id);
  assert.ok(guarding.length >= 8, `${guarding.length} skills that guard`);
  for (const id of guarding) assert.ok(S.GUARD_OF[K.looksOf(id)], `no guard for ${id}`);
  assert.equal(S.GUARD_OF[K.looksOf('n_sidestep')], 'rempart');
  assert.equal(S.GUARD_OF[K.looksOf('q_thorns')], 'fer');
});

test('two squares a guard: the one before the body ignores depth, the one behind is hidden by it; the scene\'s mask is kept and one program serves both', () => {
  const exposure = { value: 1 };
  for (const shape of Object.values(OF)) {
    const front = G.guardMaterial(shape, false, exposure), back = G.guardMaterial(shape, true, exposure);
    assert.deepEqual([front.depthTest, back.depthTest, front.depthWrite, back.depthWrite], [false, true, false, false], shape);
    assert.deepEqual([front.uniforms.uPass.value, back.uniforms.uPass.value], [1, -1], shape);
    for (const m of [front, back]) assert.deepEqual([m.blending, m.blendSrcAlpha, m.blendDstAlpha], [THREE.CustomBlending, THREE.ZeroFactor, THREE.OneFactor], shape);
    assert.equal(front.fragmentShader, back.fragmentShader, shape);
    assert.equal(front.vertexShader, back.vertexShader, shape);
  }
});

/** a rig of lights that only records, and two fighters facing each other */
function stage(brought, behind = () => 0) {
  const lamps = [];
  const lights = { add: () => { const l = { pos: new THREE.Vector3(), color: new THREE.Color(), intensity: 0, radius: 0, scale: 1, targetScale: 1 }; lamps.push(l); return l; } };
  const scene = new THREE.Scene(), guards = G.createGuards(scene, lights, { value: 1 }, brought, behind);
  const root = scene.getObjectByName('Guards');
  const F = { ren: { pos: new THREE.Vector3(-2, 0, 0.5) }, marek: { pos: new THREE.Vector3(2, 0, 0.5) } };
  const camera = new THREE.PerspectiveCamera();
  const shown = () => root.children.filter((m) => m.visible);
  return { guards, root, F, camera, lamps, shown, step: (dt, few = false, veiled = false) => guards.update(dt, F, camera, few, veiled) };
}

test('only the wards the fighters bring are made ready under the loading screen', () => {
  assert.equal(stage(['t1', 't4', 's1']).root.children.length, 0);
  assert.equal(stage(['d1', 't1', 'm_hide']).root.children.length, 4);
  // a borrower brings its lender's drawing
  assert.equal(stage(['n_sidestep']).root.children.length, 2);
});

test('a guard stands on the one who raises it, behind its place by as much as its body, and leaves after its length', () => {
  const t = stage(['d1'], (who) => (who === 'ren' ? 0.5 : 0));
  t.guards.cast('rempart', 'ren');
  t.step(0.1);
  assert.equal(t.shown().length, 2);
  // Ren faces right: behind is to the left of its place
  for (const m of t.shown()) assert.ok(Math.abs(m.position.x - (-2.5)) < 1e-9, `x ${m.position.x}`);
  const [back, front] = [t.shown().find((m) => m.material.depthTest), t.shown().find((m) => !m.material.depthTest)];
  assert.ok(front.position.z > t.F.ren.pos.z && back.position.z < t.F.ren.pos.z);
  assert.ok(t.guards.rising('ren') && !t.guards.rising('marek'));
  assert.ok(t.lamps.some((l) => l.scale === 1 && l.intensity > 0));
  t.step(1.0);
  assert.ok(!t.guards.rising('ren'), 'drawn after a second');
  t.step(S.GUARD_SECONDS);
  assert.equal(t.shown().length, 0);
  assert.ok(t.lamps.every((l) => l.scale === 0));
  assert.equal(t.guards.tint('ren'), null);
});

test('nothing of a guard shows in a cinematic or once the duel is over, and a reset takes it away', () => {
  const t = stage(['k_iron']);
  t.guards.cast('fer', 'ren');
  t.step(0.3);
  assert.equal(t.shown().length, 2);
  assert.ok(t.guards.tint('ren'), 'Iron Skin turns its fighter to steel');
  t.step(0.01, false, true);
  assert.deepEqual([t.shown().length, t.guards.tint('ren')], [0, null]);
  t.step(0.01);
  assert.equal(t.shown().length, 2);
  t.guards.clear();
  t.step(0.01);
  assert.equal(t.shown().length, 0);
});

test('the reduced motion: a milder light and milder flashes of steel', () => {
  const full = stage(['d1']), few = stage(['d1']);
  for (const t of [full, few]) t.guards.cast('rempart', 'ren');
  full.step(0.3, false);
  few.step(0.3, true);
  const light = (t) => Math.max(...t.lamps.map((l) => l.intensity));
  assert.ok(light(few) < light(full));
  // Iron Skin's flash, at a plate's snap
  const at = 0.5;
  assert.ok(S.GUARDS.fer.react(at, true).tint[2] < S.GUARDS.fer.react(at, false).tint[2]);
});

test('what would wash a guard out waits: the halos of the release and of the next charge are left out, the rest is told', () => {
  for (const id of ['release', 'charge1', 'charge2', 'charge3']) {
    const r = R.RECIPES[id], quiet = C.haloless(r);
    assert.deepEqual(quiet.steps, r.steps.filter((s) => !['star', 'glow', 'pillar'].includes(s.kind)), id);
    assert.equal(quiet.duration, r.duration, id);
  }
  assert.ok(C.haloless(R.RECIPES.release).steps.length < R.RECIPES.release.steps.length);
});

test('where a frame holds the body: the middle of what stands between its knees and its shoulders, not a weapon held out above or below', () => {
  const cw = 64, ch = 96, put = (rgba, x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) rgba[(y * cw + x) * 4 + 3] = 255; };
  const centred = new Uint8Array(cw * ch * 4);
  put(centred, 22, 42, 20, 90);
  assert.ok(Math.abs(SH.bodyColumn(centred, cw, ch)) <= 1);
  const back = new Uint8Array(cw * ch * 4);
  put(back, 34, 54, 20, 90);
  assert.ok(Math.abs(SH.bodyColumn(back, cw, ch) - 12) <= 1);
  // a blade raised over the head and reaching far out does not move it
  put(back, 0, 40, 21, 25);
  assert.ok(Math.abs(SH.bodyColumn(back, cw, ch) - 12) <= 1);
  assert.equal(SH.bodyColumn(new Uint8Array(cw * ch * 4), cw, ch), 0);
});

test('the bench reads the game\'s drawings, nothing in them draws by chance', () => {
  assert.match(read('art-lab/vfx/gardes.mjs'), /from '\.\.\/\.\.\/src\/arena\/fx\/guardShapes\.ts'/);
  for (const name of Object.values(OF)) assert.match(read(`art-lab/vfx/garde-${name}.mjs`), new RegExp(`duJeu\\('${name}'\\)`), name);
  for (const f of ['src/arena/fx/guards.ts', 'src/arena/fx/guardShapes.ts']) assert.doesNotMatch(read(f), /Math\.random/, f);
});
