// The protections as the duel draws them (journal Passe VX16): the operator's « Oui, mets-les » on the seven studies of Passe VX14. Each ward its own
// drawing, on two squares round the one who raises it (what a fighter lays on itself goes round it, Passe VX15), following its body, made ready under
// the loading screen. Oracles are written here from the decisions, not read from the code.
// Then what stays while a ward holds (journal Passe VX18): the operator's « Mets A » on the trial of Passe VX17, on the floor and on the body; a blow taken
// lights its structure again, it blinks before its end, it falls. Read from the duel's state at its time, checked against its script alone.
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
const H = await load('/src/arena/fx/holdShapes.ts');
const AV = await load('/src/arena/autoView.ts');
const ST = await load('/src/combat/stats.ts');

/** the seven studies of the trial, by the skill that wears each */
const TRIAL = { d1: 'rempart', k_iron: 'fer', k_parry: 'riposte', m_brace: 'appui', m_aegis: 'egide', m_bulwark: 'porte', m_hide: 'ours' };
/** and the two skills that had borrowed one, with their own since journal Passe VX25 */
const OF = { ...TRIAL, n_sidestep: 'ecart', q_thorns: 'ronces' };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('nine wards, nine drawings of their own, each a single « guard » step laid on the one who raises it', () => {
  assert.deepEqual(S.GUARD_OF, OF);
  assert.deepEqual(Object.keys(S.GUARDS).sort(), Object.values(OF).sort());
  for (const [id, shape] of Object.entries(OF)) {
    const r = R.recipeOf(id);
    assert.deepEqual(r.steps.map((s) => [s.kind, s.anchor, s.at, s.p.shape]), [['guard', 'source', 0, shape]], id);
    assert.equal(r.duration, S.GUARD_SECONDS, id);
  }
  assert.equal(new Set(Object.values(S.GUARDS).map((d) => d.glsl)).size, 9);
  // no other recipe asks for one
  assert.deepEqual(Object.values({ ...R.RECIPES, ...R.OWN_RECIPES }).filter((r) => r.steps.some((s) => s.kind === 'guard')).map((r) => r.id).sort(), Object.keys(OF).sort());
});

test('every skill of the duel that wards, parries, bristles or steps aside wears its own', () => {
  const guarding = Object.entries(A.AUTO_ROLES).filter(([, d]) => ['ward', 'parry', 'thorns', 'evade'].includes(d.role)).map(([id]) => id);
  assert.ok(guarding.length >= 9, `${guarding.length} skills that guard`);
  for (const id of guarding) assert.ok(S.GUARD_OF[R.drawsOf(id)], `no guard for ${id}`);
  assert.deepEqual(guarding.map((id) => S.GUARD_OF[R.drawsOf(id)]).sort(), Object.values(OF).sort(), 'one each, none shared');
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
  const holds = scene.getObjectByName('Holds'), holding = () => holds.children.filter((m) => m.visible);
  return { guards, root, F, camera, lamps, shown, holds, holding, step: (dt, few = false, veiled = false, duel = null) => guards.update(dt, F, camera, few, veiled, duel) };
}

test('only the wards the fighters bring are made ready under the loading screen', () => {
  assert.equal(stage(['t1', 't4', 's1']).root.children.length, 0);
  assert.equal(stage(['d1', 't1', 'm_hide']).root.children.length, 4);
  // a skill that borrows a sound still brings its own drawing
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
    // the shared drawing of a charge or a release leaves its cross and its column out under a ward: its variant + 10 (baseShapes.ts)
    const calm = (s) => (s.kind === 'eclat' && ['charge', 'lueur'].includes(s.p.shape) ? { ...s, p: { ...s.p, kind: s.p.kind + 10 } } : s);
    assert.deepEqual(quiet.steps, r.steps.filter((s) => !['star', 'glow', 'pillar'].includes(s.kind)).map(calm), id);
    assert.equal(quiet.duration, r.duration, id);
  }
  assert.deepEqual(C.haloless(R.RECIPES.release).steps.filter((s) => s.kind === 'eclat').map((s) => s.p.kind), [10]);
  assert.deepEqual(C.haloless(R.RECIPES.charge3).steps.filter((s) => s.kind === 'eclat').map((s) => s.p.kind), [13]);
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
  for (const name of Object.values(TRIAL)) assert.match(read(`art-lab/vfx/garde-${name}.mjs`), new RegExp(`duJeu\\('${name}'\\)`), name);
  for (const f of ['src/arena/fx/guards.ts', 'src/arena/fx/guardShapes.ts', 'src/arena/fx/holdShapes.ts']) assert.doesNotMatch(read(f), /Math\.random/, f);
  assert.match(read('art-lab/vfx/tenue.mjs'), /from '\.\.\/\.\.\/src\/arena\/fx\/holdShapes\.ts'/);
  for (const name of Object.values(TRIAL)) assert.match(read(`art-lab/vfx/tenue-${name}.mjs`), new RegExp(`enBanc\\('${name}'\\)`), name);
});

// ------------------------------------------------------------------------------------------------ what stays while a ward holds (journal Passe VX18)

/** the wards whose hold passes behind the body: the three floor rings that go round it, the Bear Skin's tufts on its back */
const BEHIND = ['ecart', 'egide', 'fer', 'ours', 'rempart', 'ronces'];
/** a duel at `t` in which Ren (or the one named) holds one ward */
const holdsAt = (t, ward, who = 'ren') => ({ t, wards: { ren: null, marek: null, [who]: { since: 10, until: 28, hit: -1e9, end: null, ...ward } } });

test('what stays while a ward holds: a drawing of its own for each of the seven, on its rectangle of the guard\'s square, behind the body only where it passes there', () => {
  assert.deepEqual(Object.keys(H.HOLDS).sort(), Object.values(OF).sort());
  assert.equal(new Set(Object.values(H.HOLDS).map((d) => d.glsl)).size, 9);
  assert.deepEqual(Object.keys(H.HOLDS).filter((k) => H.HOLDS[k].back).sort(), BEHIND);
  for (const [name, { box: [l, r, b, t], glsl }] of Object.entries(H.HOLDS)) {
    assert.ok(l >= -1 && l < r && r <= 1 && b >= -1 && b < t && t <= 1, name);
    // a power of a base that can be negative is undefined, and one such pixel blacks the frame through the bloom
    for (const m of (H.HOLD_BASE + glsl).matchAll(/pow\(/g)) assert.ok((H.HOLD_BASE + glsl).slice(m.index + 4).startsWith('max('), `${name}: pow`);
  }
});

test('a hold\'s squares: the front one over the body, the back one hidden by it, both under the pose\'s, the scene\'s mask kept, one program', () => {
  const exposure = { value: 1 };
  for (const shape of Object.values(OF)) {
    const front = G.holdMaterial(shape, false, exposure), back = G.holdMaterial(shape, true, exposure);
    assert.deepEqual([front.depthTest, back.depthTest, front.depthWrite, back.depthWrite], [false, true, false, false], shape);
    for (const m of [front, back]) assert.deepEqual([m.blending, m.blendSrcAlpha, m.blendDstAlpha], [THREE.CustomBlending, THREE.ZeroFactor, THREE.OneFactor], shape);
    assert.equal(front.fragmentShader, back.fragmentShader, shape);
  }
  const t = stage(['d1']);
  assert.deepEqual(t.holds.children.map((m) => m.renderOrder), [76, 74]);
  assert.deepEqual(t.root.children.map((m) => m.renderOrder), [77, 75]);
});

test('only the holds of the wards the fighters bring are made ready under the loading screen', () => {
  assert.equal(stage(['t1', 't4', 's1']).holds.children.length, 0);
  assert.equal(stage(['d1', 't1', 'm_hide']).holds.children.length, 4);
  assert.equal(stage(['k_parry', 'm_brace', 'm_bulwark']).holds.children.length, 3);
  assert.equal(stage(['n_sidestep']).holds.children.length, 2);
});

test('the hold takes over as the pose leaves, on the pose\'s own clock when the duel runs twice as fast; a moment sought shows it at once', () => {
  const t = stage(['d1']);
  t.guards.cast('rempart', 'ren');
  t.step(0.5, false, false, holdsAt(10.5, { id: 'd1' }));
  assert.deepEqual([t.shown().length, t.holding().length], [2, 0]);
  t.step(0.6, false, false, holdsAt(11.1, { id: 'd1' }));
  const come = t.holding()[0].material.uniforms.uCome.value;
  assert.deepEqual([t.shown().length, t.holding().length], [2, 2]);
  assert.ok(come > 0 && come < 1, `come ${come}`);
  // ×2: the duel is 1.4 s past the cast, the pose 0.7 s into its drawing: not yet
  const fast = stage(['d1']);
  fast.guards.cast('rempart', 'ren');
  fast.step(0.7, false, false, holdsAt(11.4, { id: 'd1' }));
  assert.equal(fast.holding().length, 0);
  fast.step(0.8, false, false, holdsAt(13, { id: 'd1' }));
  assert.deepEqual([fast.shown().length, fast.holding().length, fast.holding()[0].material.uniforms.uCome.value], [0, 2, 1]);
  // no pose was cast (« Skip » to a moment, a replay sought): the duel says it holds
  const sought = stage(['d1']);
  sought.step(0.01, false, false, holdsAt(14, { id: 'd1' }));
  assert.deepEqual([sought.shown().length, sought.holding().length], [0, 2]);
});

test('the clocks a hold is drawn by are the duel\'s: its age, what is left, the blow taken, the end; a short ward blinks for less', () => {
  const t = stage(['k_parry', 'd1']);
  const u = () => t.holding()[0].material.uniforms;
  t.step(0.01, false, false, holdsAt(11.8, { id: 'k_parry', until: 13, hit: 11.7 }));
  assert.deepEqual([u().uAge.value, u().uLeft.value, u().uHit.value, u().uEnd.value, u().uWarn.value].map((v) => +v.toFixed(3)), [1.8, 1.2, 0.1, -1, 0.9]);
  t.step(0.01, false, false, holdsAt(12.1, { id: 'd1', end: 12 }));
  assert.deepEqual([u().uEnd.value, u().uWarn.value].map((v) => +v.toFixed(3)), [0.1, 2]);
  // a blow long past reads as none
  t.step(0.01, false, false, holdsAt(15, { id: 'd1' }));
  assert.equal(u().uHit.value, 9);
});

test('nothing of a hold shows in a cinematic or once the duel is over; a reset gives it back at the next step from the duel\'s state', () => {
  const t = stage(['k_iron']), duel = holdsAt(14, { id: 'k_iron' });
  t.step(0.01, false, false, duel);
  assert.equal(t.holding().length, 2);
  assert.ok(t.guards.tint('ren'));
  t.step(0.01, false, true, duel);
  assert.deepEqual([t.holding().length, t.guards.tint('ren')], [0, null]);
  t.guards.clear();
  assert.equal(t.holding().length, 0);
  t.step(0.01, false, false, duel);
  assert.equal(t.holding().length, 2);
  t.step(0.01);
  assert.deepEqual([t.holding().length, t.guards.tint('ren')], [0, null]);
  assert.ok(t.lamps.every((l) => l.scale === 0));
});

test('a hold lies in the guard\'s square where it is drawn, mirrored with the fighter that faces right, behind its place by as much as its body', () => {
  const t = stage(['m_aegis'], () => 0.5), [l, r, b, top] = H.HOLDS.egide.box, half = S.GUARD_FRAME.size / 2;
  for (const [who, flip, x] of [['ren', -1, -2], ['marek', 1, 2]]) {
    t.guards.clear();
    t.step(0.01, false, false, holdsAt(14, { id: 'm_aegis' }, who));
    const front = t.holding().find((m) => !m.material.depthTest), U = front.material.uniforms;
    assert.ok(Math.abs(front.position.x - (x + flip * 0.5 + flip * ((l + r) / 2) * half)) < 1e-9, who);
    assert.ok(Math.abs(front.position.y - (S.GUARD_FRAME.y + ((b + top) / 2) * half)) < 1e-9, who);
    assert.deepEqual([front.scale.x, front.scale.y], [(r - l) * half, (top - b) * half], who);
    assert.deepEqual([U.uMin.value.x, U.uMax.value.x], flip > 0 ? [l, r] : [r, l], who);
  }
});

test('a faint glow while a ward holds, a flash when it takes a blow (milder under the reduced motion); Iron Skin keeps a milder steel than its pose', () => {
  const lamp = (hit, few) => {
    const t = stage(['d1']);
    t.step(0.01, few, false, holdsAt(14, { id: 'd1', hit }));
    return Math.max(...t.lamps.filter((l) => l.scale === 1).map((l) => l.intensity));
  };
  assert.ok(Math.abs(lamp(-1e9, false) - 0.7) < 1e-9);
  assert.ok(lamp(13.98, false) > 4);
  assert.ok(lamp(13.98, true) < lamp(13.98, false) && lamp(13.98, true) > 0.7);
  const held = H.holdTint('fer', 1, 0), pose = S.GUARDS.fer.react(0.4, false).tint;
  assert.ok(held[0] > pose[0] && held[1] > pose[1] && held[0] < 1 && held[1] < 1);
  assert.ok(H.holdTint('fer', 1, 1)[0] > held[0], 'a blow flashes on the steel');
  for (const shape of Object.values(OF).filter((x) => x !== 'fer')) assert.equal(H.holdTint(shape, 1, 1), null, shape);
});

/** what the script says each fighter holds at `T`, read line by line from the decisions: a ward from its line until its time runs out or a strip lifts it; lit
 *  by a blow it weighed on (the duel's `fx`), by its parry, or, for an evade stance, by a blow it let by */
function heldBy(log, fighters, ids, T) {
  const held = { ren: null, marek: null };
  const action = (seat, id) => fighters[seat].skills.find((a) => a.id === id);
  const lapse = (t) => { for (const w of Object.values(held)) if (w && w.end === null && t >= w.until) w.end = w.until; };
  for (const e of log) {
    if (e.t > T + 1e-9) break;
    lapse(e.t);
    const by = ids[e.who], on = by === 'ren' ? 'marek' : 'ren';
    const lit = (seat) => { const w = held[seat]; if (w && w.end === null) w.hit = e.t; };
    if (e.ev === 'ward') held[by] = { id: e.act, since: e.t, until: e.t + action(by, e.act).ward.dur, hit: -1e9, end: null };
    else if (e.ev === 'strip') { if (held[on] && held[on].end === null) held[on].end = e.t; }
    else if (e.ev === 'parry') lit(by);
    else if ((e.ev === 'hit' || e.ev === 'guarded') && e.fx === 1) lit(on);
    else if (e.ev === 'dodged' && !e.miss && held[on] && action(on, held[on].id).role === 'evade') lit(on);
  }
  lapse(T);
  for (const seat of ['ren', 'marek']) if (held[seat] && held[seat].end !== null && T - held[seat].end >= 0.5) held[seat] = null;
  return held;
}

test('what the arena is told each fighter holds is what the duel\'s script says, step by step, against every rival', () => {
  const seen = { held: 0, lit: 0, torn: 0, lapsed: 0, evaded: 0, parried: 0 };
  for (const foe of Object.keys(ST.RIVAL_SHEETS)) for (const [seed, loadout] of [[1337, ['d1', 'k_iron', 'k_parry', 't1']], [7, ['n_sidestep', 'n_disarm', 'q_thorns', 't1']]]) {
    const { result, ren, foe: other } = AV.sceneAutoDuel(foe, seed, { loadout });
    const fighters = { ren, marek: other }, ids = { [ren.id]: 'ren', [other.id]: 'marek' }, replay = new AV.AutoReplay(result, fighters);
    const before = { ren: null, marek: null };
    while (!replay.over) {
      replay.step(0.05);
      if (replay.over) break;
      const got = replay.wards(), want = heldBy(result.log, fighters, ids, replay.t);
      assert.deepEqual(got, want, `${foe} ${seed} at ${replay.t.toFixed(2)}`);
      for (const seat of ['ren', 'marek']) {
        const w = got[seat], was = before[seat];
        if (w) {
          if (!was || was.since !== w.since) seen.held++;
          if (w.hit > 0 && (!was || was.hit !== w.hit)) { seen.lit++; if (w.id === 'n_sidestep') seen.evaded++; if (w.id === 'k_parry') seen.parried++; }
          if (w.end !== null && was && was.end === null) { if (w.end < w.until - 1e-9) seen.torn++; else seen.lapsed++; }
        }
        before[seat] = w;
      }
    }
    // a moment sought tells the same
    const at = result.log.find((e) => e.ev === 'ward')?.t;
    if (at !== undefined) { replay.seek(at + 2); if (!replay.over) assert.deepEqual(replay.wards(), heldBy(result.log, fighters, ids, replay.t), `${foe} ${seed} sought`); }
  }
  // the cases the drawings answer all happened
  for (const [what, n] of Object.entries(seen)) assert.ok(n > 0, `${what}: ${n} (${JSON.stringify(seen)})`);
  assert.match(read('src/arena/ArenaApp.ts'), /wards: this\.auto\.wards\(\)/);
});
