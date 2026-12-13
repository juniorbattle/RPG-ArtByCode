// The choreographies of the duel's cinematics (journal Passe VX24; the operator's words of 09/12/2026: « re-travailler les animations de competences ultimes avec peut
// etre des choregraphies de mouvements/motions inspire de notre reference de jeu Tactics Wanderer mais l'idee est que les combattants soient dynamiques lors de
// l'execution »): one per skill that plays a cinematic, its tracks read as the director reads them, against what the arena needs of them (the floor, a super's
// hand-over, no teleport, frames the sheets have, the camera holding both bodies, a length close to the former cinematic's), and none of it under the reduced motion.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const M = await load('/src/arena/cineMoves.ts'), D = await load('/src/arena/cineDirector.ts'), F = await load('/src/arena/fx/fxRecipes.ts');
const { CINE_RULE } = await load('/src/arena/cineRule.ts');
const { AUTO_ROLES } = await load('/src/combat/autoData.ts');

const tierOf = Object.fromEntries(CINE_RULE.tiers.flatMap((t) => t.roles.map((r) => [r, t.tier])));
const SKILLS = Object.keys(AUTO_ROLES).filter((id) => tierOf[AUTO_ROLES[id].role]);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
/** the stages the director plays them on: an ultra's void, and the arena's sand for a super (the fighters 4.3 m apart, a lunge of 2.4 m at most) */
const STAGES = { ultra: { S: -D.STAGE.from, C: D.STAGE.to - D.STAGE.reach, T: D.STAGE.to }, super: { S: 0, C: 2.4, T: 4.3 } };
const each = (fn) => { for (const id of SKILLS) { const tier = tierOf[AUTO_ROLES[id].role]; fn(id, M.MOVES[M.MOVE_OF[id]], tier, STAGES[tier]); } };
/** the cinematic's beats and times as CineRun's constructor sets them */
function timesOf(move, tier) {
  const b = { ...D.CINE_BEATS[tier], ...move.beats };
  const gather = b.in, dash = gather + b.gather, stop = dash + b.dash, follow = stop + b.stop, out = follow + b.follow;
  return { b, at: { gather, dash, stop, follow, out } };
}

test('each skill that plays a cinematic has its own choreography, and no two move alike', () => {
  assert.equal(SKILLS.length, 13, 'five ultimates, eight supers');
  assert.deepEqual(Object.keys(M.MOVE_OF).sort(), [...SKILLS].sort());
  assert.equal(new Set(Object.values(M.MOVE_OF)).size, SKILLS.length);
  assert.deepEqual(Object.values(M.MOVE_OF).sort(), Object.keys(M.MOVES).sort());
  const path_ = (mv) => Array.from({ length: 81 }, (_, i) => M.bodyAt(mv.a, i / 20, STAGES.ultra));
  const ids = Object.keys(M.MOVES);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = path_(M.MOVES[ids[i]]), b = path_(M.MOVES[ids[j]]);
    assert.ok(a.some((p, n) => Math.hypot(p.u - b[n].u, p.y - b[n].y) > 0.8), `${ids[i]} and ${ids[j]} apart`);
  }
});

test('each track runs the whole clock in order, starts on its marks, leaves the floor and comes back to it', () => {
  each((id, mv, tier, marks) => {
    for (const [who, track] of [['striker', mv.a], ['struck', mv.b]]) {
      const k = track.keys.map((q) => q.k);
      assert.deepEqual(k, [...k].sort((x, y) => x - y), `${id} ${who}: keys in order`);
      assert.equal(k[0], 0); assert.equal(k[k.length - 1], 4);
      assert.equal(track.cels[0].k, 0);
      assert.deepEqual(track.cels.map((c) => c.k), track.cels.map((c) => c.k).sort((x, y) => x - y), `${id} ${who}: poses in order`);
      for (let n = 0; n <= 400; n++) assert.ok(M.bodyAt(track, n / 100, marks).y >= -1e-9, `${id} ${who} under the floor at ${n / 100}`);
      assert.equal(M.bodyAt(track, 0, marks).y, 0); assert.equal(M.bodyAt(track, 4, marks).y, 0);
    }
    assert.ok(Math.abs(M.bodyAt(mv.a, 0, marks).u - marks.S) <= 0.5, `${id}: the striker starts by its mark`);
    assert.equal(M.bodyAt(mv.b, 0, marks).u, marks.T);
    // at the blow the two are within reach of each other
    assert.ok(Math.abs(M.bodyAt(mv.a, 2, marks).u - M.bodyAt(mv.b, 2, marks).u) <= 2, `${id}: the blow reaches`);
    // the one struck is thrown or lifted: nobody stands still through it
    const high = Math.max(...Array.from({ length: 401 }, (_, n) => M.bodyAt(mv.b, n / 100, marks).y));
    assert.ok(high > 0.3, `${id}: the one struck leaves the floor`);
    for (const c of mv.cues) { assert.ok(c.k >= 0 && c.k <= 4); assert.ok(c.on === 'A' || c.on === 'B'); if (c.do === 'cut') assert.equal(c.on, 'B', 'a cut lands on the one struck'); }
  });
});

test('a super ends where the arena takes the fighters back: the striker at its lunge, the other at its knock-back', () => {
  each((id, mv, tier, marks) => {
    if (tier !== 'super') return;
    const a = M.bodyAt(mv.a, 4, marks), b = M.bodyAt(mv.b, 4, marks);
    assert.ok(Math.abs(a.u - marks.C) < 1e-9, `${id}: the striker`); assert.ok(Math.abs(b.u - (marks.T + M.SUPER_KNOCK)) < 1e-9, `${id}: the one struck`);
    assert.equal(a.z, 0); assert.equal(b.z, 0);
  });
  // (the one struck may have been lunging when the cinematic took over: the arena forgets that lunge, or gives it back as a jump)
  assert.match(read('src/arena/ArenaApp.ts'), /settle: \(striker, off, struck, knock\) => \{ const a = this\.pres\[striker\], b = this\.pres\[struck\]; a\.off = a\.x = off; b\.knock = b\.x = knock; a\.knock = b\.off = 0; \}/);
});

test('no body teleports: at 60 steps a second of the cinematic’s clock, never more than 1.4 m at once, 0.6 m on the arena’s floor', () => {
  each((id, mv, tier, marks) => {
    const { at } = timesOf(mv, tier);
    for (const [who, track] of [['striker', mv.a], ['struck', mv.b]]) {
      let prev = M.bodyAt(track, M.kOf(at.gather, at), marks);
      for (let t = at.gather + 1 / 60; t <= at.out; t += 1 / 60) {
        const p = M.bodyAt(track, M.kOf(t, at), marks), step = Math.hypot(p.u - prev.u, p.y - prev.y, p.z - prev.z);
        assert.ok(step <= 1.4, `${id} ${who}: ${step.toFixed(2)} m at ${t.toFixed(2)} s`);
        // a super is played on the sand, where the arena's own rule holds (journal Passe LC4: a body never jumps on the floor)
        if (tier === 'super') assert.ok(Math.abs(p.u - prev.u) <= 0.6, `${id} ${who}: ${Math.abs(p.u - prev.u).toFixed(2)} m along the floor at ${t.toFixed(2)} s`);
        prev = p;
      }
    }
  });
});

test('the choreography’s clock: the gather, the dash, the blow and the follow-through each a unit', () => {
  const { at } = timesOf(M.MOVES.percee, 'ultra');
  assert.equal(M.kOf(0, at), 0); assert.equal(M.kOf(at.gather, at), 0); assert.equal(M.kOf(at.dash, at), 1); assert.equal(M.kOf(at.stop, at), 2);
  assert.equal(M.kOf(at.follow, at), 3); assert.equal(M.kOf(at.out, at), 4); assert.equal(M.kOf(at.out + 3, at), 4);
  for (const k of [0, 0.4, 1, 1.7, 2.2, 3.5, 4]) assert.ok(Math.abs(M.kOf(M.tOf(k, at), at) - k) < 1e-9, `k ${k}`);
});

test('every pose is a frame of the fighters’ own sheets (no new image), the charge’s frames Ren’s alone', () => {
  const sheet = (id) => Object.fromEntries(JSON.parse(read(`art-lab/characters/exports/${id}-x3-combat.json`)).meta.frameTags.map((t) => [t.name.replace(/-side$/, ''), t.to - t.from + 1]));
  const SHEETS = ['hero', 'marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin'].map((id) => [id, sheet(id)]);
  each((id, mv) => {
    for (const cel of [...mv.a.cels, ...mv.b.cels]) for (const [who, counts] of SHEETS) {
      const [clip, i] = M.frameFor(who === 'hero' ? 'ren' : 'marek', cel.f).split('.');
      assert.ok(SHEETS[0][1][clip] > +i || who !== 'hero', `${id}: ${cel.f} on Ren’s sheet`);
      if (counts[clip]) assert.ok(+i < counts[clip], `${id}: ${cel.f} on ${who}’s sheet`);
      // a clip a sheet does not hold falls back on a pose it has (CombatSheets: the dodge on the hit, the others on the guard)
      else assert.ok(['dodge', 'block', 'skillSup', 'skillDef'].includes(clip), `${id}: ${who} has no ${clip}`);
    }
  });
});

test('an ultra’s camera holds both fighters all through, on a wide screen and on a 4:3 one (CI-1’s note: a global view)', () => {
  const W = D.ULTRA_VIEW, half = Math.tan((W.fov / 2) * Math.PI / 180);
  each((id, mv, tier, marks) => {
    if (tier !== 'ultra') return;
    const { at } = timesOf(mv, tier);
    for (const aspect of [16 / 9, 4 / 3]) for (const dir of [1, -1]) for (let t = at.gather; t <= at.out; t += 1 / 30) {
      const f = M.frameMove(t, at, mv, marks, dir, { dist: W.blowDist, ty: W.ty }, W.fov, aspect);
      for (const track of [mv.a, mv.b]) {
        const p = M.bodyAt(track, M.kOf(t, at), marks), x = dir * p.u;
        assert.ok(Math.abs(x - f.tx) + 0.35 <= half * aspect * f.dist, `${id} ${aspect.toFixed(2)}: off the side at ${t.toFixed(2)} s`);
        assert.ok(p.y + 2.4 <= f.ty + half * f.dist, `${id} ${aspect.toFixed(2)}: off the top at ${t.toFixed(2)} s`);
      }
    }
  });
});

test('a length close to the former cinematic’s: an ultra 3.4 to 4 s on screen, a super 2.3 to 2.7 s', () => {
  each((id, mv, tier) => {
    const s = D.cineWall(timesOf(mv, tier).b);
    if (tier === 'ultra') assert.ok(s >= 3.4 && s <= 4, `${id}: ${s.toFixed(2)} s`);
    else assert.ok(s >= 2.3 && s <= 2.7, `${id}: ${s.toFixed(2)} s`);
  });
});

test('the reduced motion plays none of it, Skip plays none of its extras, and a body off the floor keeps its shadow there', () => {
  const d = read('src/arena/cineDirector.ts');
  assert.match(d, /const id = calm \? undefined : MOVE_OF\[m\.action\];/);
  assert.match(d, /this\.b = this\.move \? \{ \.\.\.beatsOf\(m\.tier, calm\), \.\.\.this\.move\.beats \} : beatsOf\(m\.tier, calm\);/);
  assert.match(d, /if \(this\.skipped\) return;/);
  assert.equal(read('src/characters/SpriteRenderer.ts').split('act.ground ?? act.pos.y').length - 1, 3);
});

test('what a choreography adds is drawn apart from the skills’ recipes: no new sound to find', () => {
  for (const kind of ['glint', 'dust', 'cut']) {
    const r = F.cineRecipe(kind, 'gold', 1);
    assert.ok(r.steps.length >= 2, kind); assert.equal(r.element, 'gold'); assert.equal(F.RECIPES[r.id], undefined);
  }
  assert.notDeepEqual(F.cineRecipe('cut', 'gold', 0).steps[0], F.cineRecipe('cut', 'gold', 1).steps[0], 'two cuts of a flurry cross');
});
