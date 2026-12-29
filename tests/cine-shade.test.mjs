// The arena's cast shadow and the duel's cinematics (journal Passe VX33; found on 29/12/2026: at night a fighter who had crossed in the Thrust's cinematic stood almost
// black). A cinematic takes the fighters where the duel never goes, into the part of the lists the gate shades at night and at the end of the day; an ultra's void hides
// the arena but its shadow map stayed on the fighters. The director lifts that shade off the fighters for as long as it stages them, and only then: run here as the arena
// runs it, on stand-ins for the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { load, ROOT } from './load.mjs';

const M = await load('/src/arena/cineMoves.ts'), D = await load('/src/arena/cineDirector.ts'), S = await load('/src/characters/SpriteRenderer.ts');
const { CINE_RULE } = await load('/src/arena/cineRule.ts');
const { AUTO_ROLES } = await load('/src/combat/autoData.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const tierOf = Object.fromEntries(CINE_RULE.tiers.flatMap((t) => t.roles.map((r) => [r, t.tier])));
const SKILLS = Object.keys(M.MOVE_OF);

// the page as CineRun touches it
const el = () => ({ style: { setProperty() {} }, setAttribute() {}, appendChild() {}, append() {}, remove() {}, getContext: () => null });
globalThis.document = { getElementById: () => el(), createElement: el, head: el(), body: el() };
globalThis.window = { innerWidth: 1280, innerHeight: 720 };

/** one cinematic of `action` by `who`, stepped at 60 fps to its end: each step's lift of the shade and what the arena shows */
function play(action, who, calm, { cutAt = null, disposeAt = null } = {}) {
  const home = { ren: -2.15, marek: 2.15 }, actor = (x) => ({ pos: new THREE.Vector3(x, 0, 0), tint: [1, 1, 1], flip: false, hidden: false, anim: 'idle.0', scale: 1 });
  const seen = { lift: 0, world: true }, steps = [];
  const host = {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), fighters: { ren: actor(home.ren), marek: actor(home.marek) },
    show() {}, world(on) { seen.world = on; }, shadeLift(k) { seen.lift = k; }, play() {}, cue() {}, lead: () => 0, palette: () => ({ edge: '#fff', light: '#fff' }), sound() {},
    portrait: () => null, skillName: () => '', fighterName: () => '', place: () => '', skipLine: () => '',
    basePose: () => ({ yaw: 0, pitch: 0.1, dist: 10, fov: 34, shift: 0, tx: 0, ty: 1.5, tz: 0 }), home: (s) => home[s], lunge: () => 2, floor: (s) => home[s], settle() {}, catchUp() {}, tier: () => 0,
  };
  const m = { tier: tierOf[AUTO_ROLES[action].role], who, to: who === 'ren' ? 'marek' : 'ren', action, role: '', t: 10, end: 10, hits: action === 't3' ? 3 : 1, damage: 100, inBreak: false, inOpen: false, ko: false, blows: [{ t: 10, damage: 100, hp: 300 }] };
  const run = new D.CineRun(m, host, calm, { show() {}, set() {} });
  for (let n = 0; !run.done && n < 2000; n++) {
    if (cutAt !== null && run.t >= cutAt) { run.cut(); cutAt = null; }
    if (disposeAt !== null && run.t >= disposeAt) { run.dispose(); break; }
    run.update((1 / 60) * run.scale());
    steps.push({ t: run.t, lift: seen.lift, world: seen.world });
  }
  return { run, steps, m, seen };
}
const eachCine = (fn) => { for (const action of SKILLS) for (const who of ['ren', 'marek']) for (const calm of [false, true]) fn(action, who, calm, `${action} by ${who}${calm ? ', calm' : ''}`); };

test('an ultra’s void: no shade of the arena it hides, and none lifted while the arena is shown', () => {
  eachCine((action, who, calm, name) => {
    if (tierOf[AUTO_ROLES[action].role] !== 'ultra') return;
    const { steps } = play(action, who, calm);
    assert.ok(steps.some((s) => !s.world), `${name}: the void opens`);
    for (const s of steps) assert.equal(s.lift, s.world ? 0 : 1, `${name} at ${s.t.toFixed(2)} s`);
  });
});

test('a super, in the arena: the shade off its fighters from the gather to the way out, eased in and out, gone at its end', () => {
  eachCine((action, who, calm, name) => {
    if (tierOf[AUTO_ROLES[action].role] !== 'super') return;
    const { run, steps } = play(action, who, calm);
    let was = 0;
    for (const s of steps) {
      assert.ok(s.world, `${name}: the arena stays`);
      if (s.t >= run.at.gather && s.t < run.at.out) assert.equal(s.lift, 1, `${name} at ${s.t.toFixed(2)} s`);
      assert.ok(s.lift >= 0 && s.lift <= 1 && Math.abs(s.lift - was) < 0.2, `${name}: a jump of light at ${s.t.toFixed(2)} s (${was.toFixed(2)} to ${s.lift.toFixed(2)})`);
      was = s.lift;
    }
    assert.equal(was, 0, `${name}: the arena takes its fighters back in its own light`);
  });
});

test('« Skip » and a cinematic dropped give the shade back', () => {
  eachCine((action, who, calm, name) => {
    assert.equal(play(action, who, calm, { cutAt: 1 }).seen.lift, 0, `${name}: skipped`);
    assert.equal(play(action, who, calm, { disposeAt: 1.2 }).seen.lift, 0, `${name}: dropped`);
  });
});

test('the billboards take the shadow map as before unless lifted, each renderer on its own, and the arena wires the director to its fighters’', () => {
  const tex = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  const atlas = { texture: tex, emis: tex, width: 1, height: 1, bakedTexture: null, frames: new Map() };
  const a = new S.SpriteRenderer(atlas, 2), b = new S.SpriteRenderer(atlas, 2);
  const body = (r) => r.group.children[0].material;
  assert.equal(body(a).uniforms.uShadeLift.value, 0, 'the town, the squares and the stands: as before');
  a.liftShade(0.5);
  assert.equal(body(a).uniforms.uShadeLift.value, 0.5);
  assert.equal(body(b).uniforms.uShadeLift.value, 0, 'another renderer keeps its shade');
  assert.match(body(a).fragmentShader, /float sh = mix\(moonShadow\(vFeet \+ vec3\(0\.0, 0\.5, 0\.0\), vec3\(0\.0, 1\.0, 0\.0\)\), 1\.0, uShadeLift\);/);
  assert.match(read('src/arena/ArenaApp.ts'), /shadeLift: \(k\) => this\.sprites\.liftShade\(k\),/);
});
