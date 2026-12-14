// What a cinematic told, the arena's catch-up never tells again (journal Passe VX31; the operator's report of 13/12/2026 on the five supers: « les effets des super en fin
// semblent s'activer comme doublon donc a la fin de la choregraphie et des que le lanceur revient a sa position initiale, la fin de l'effet se relance en doublon.. et je
// pense que cela s'applique pour les autres »). The cinematic draws its blow itself; under it the arena plays the duel on to just after the action with the action's blows
// and release kept silent (`cineCatchUp`, `quietOf`). A moment's times come from the duel's log, rounded to the hundredth, and the replay dates its events with its own
// clock, up to a step later: with a margin of 1e-6 the blow came after the moment's end and was told a second time, its drawing, its sound and its knock-back included.
// The rule is held here against the replay's own events on whole duels, with the former rule as the negative control; and the choreographies' last beat of the strikers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const C = await load('/src/arena/cine.ts'), V = await load('/src/arena/autoView.ts'), R = await load('/src/arena/cineRule.ts'), M = await load('/src/arena/cineMoves.ts'), D = await load('/src/arena/cineDirector.ts');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const RIVALS = ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin'];
// an ultimate (the Thrust, the Finishing Blow, the Last Stand, Iron Fall, Smite) or a super (the five of journal Passe SU2, the Whirlwind, the Northern Cleave, the Wild blow)
// in each kit, and the start kit
const KITS = [undefined, ['t1', 't4', 'k_parry', 's1'], ['t1', 'n_grace', 'd1', 's1'], ['t1', 'q_last', 'd1', 's1'], ['t1', 'm_ironfall', 'd1', 's1'], ['t1', 'm_smite', 'd1', 's1'],
  ['t1', 'b_rend', 'd1', 's1'], ['t1', 'b_wind', 'd1', 's1'], ['t1', 'b_hobble', 'd1', 's1'], ['t1', 'b_crack', 'd1', 's1'], ['t1', 'b_daze', 'd1', 's1'],
  ['t1', 't3', 'd1', 's1'], ['t1', 'm_cleave', 'd1', 's1'], ['t1', 'm_wild', 'd1', 's1']];
const DUELS = [];
for (const foe of RIVALS) for (const seed of [1, 2]) for (const kit of KITS) { const d = V.sceneAutoDuel(foe, seed, { loadout: kit }); DUELS.push({ foe, seed, kit, d, F: { ren: d.ren, marek: d.foe } }); }

/** the whole duel's events as the arena drains them, step by step */
function replayed({ d, F }) {
  const rp = new V.AutoReplay(d.result, F), evs = [];
  while (!rp.over && rp.t < 400) { rp.step(); evs.push(...rp.drain()); }
  return evs;
}
/** the arena's own former rule, kept as the negative control */
const formerRule = (e, q) => (e.type === 'impact' && e.from === q.who && e.action === q.action && (e.t ?? 0) <= q.until + 1e-6) || (e.type === 'chargeRelease' && e.who === q.who && (e.t ?? 0) <= q.until + 1e-6);

test('every blow of a cinematic’s action, and the release that sent it, is told by the cinematic: silent under the catch-up', (t) => {
  let moments = 0, blows = 0, former = 0;
  for (const D of DUELS) {
    const evs = replayed(D), cines = C.cineMoments(D.d.result, D.F);
    for (const m of cines) {
      moments++;
      const q = { who: m.who, action: m.action, until: m.end };
      const mine = evs.filter((e) => e.type === 'impact' && e.from === m.who && e.action === m.action && e.t >= m.t - 0.02 && e.t <= m.end + 0.02);
      assert.equal(mine.length, m.hits, `${D.foe} seed ${D.seed} ${m.action} at ${m.t}: the replay's blows are the moment's`);
      for (const e of mine) { blows++; assert.ok(R.toldByCine(e, q), `${D.foe} seed ${D.seed} ${m.action}: the blow at ${e.t} (the moment ends at ${m.end}) is told by the cinematic`); if (!formerRule(e, q)) former++; }
      // (the replay tells a release for Ren's charges only)
      if (m.who !== 'ren') continue;
      const rel = evs.filter((e) => e.type === 'chargeRelease' && e.who === m.who && e.t <= m.t + 0.02 && e.t >= m.t - 3).pop();
      assert.ok(rel, `${D.foe} seed ${D.seed} ${m.action}: a release sent the action`);
      assert.ok(R.toldByCine(rel, q), `${D.foe} seed ${D.seed} ${m.action}: the release at ${rel.t} is told by the cinematic`);
    }
  }
  assert.ok(moments >= 150, `enough cinematics (${moments})`);
  // the negative control: with the former margin most of them arrived late, and the old test of the arena would have let them be told twice
  assert.ok(former >= blows / 2, `the former rule missed ${former} of ${blows} blows`);
  t.diagnostic(`${moments} cinematics, ${blows} blows, ${former} of them past the former margin of 1e-6`);
});

test('the rule is no wider than the cinematic: another use, another action, the other fighter and no cinematic are never silenced', () => {
  const q = { who: 'ren', action: 'b_hobble', until: 5.13 };
  const at = (t, o = {}) => ({ type: 'impact', from: 'ren', action: 'b_hobble', t, ...o });
  assert.ok(R.toldByCine(at(5.13), q) && R.toldByCine(at(5.1333), q) && R.toldByCine(at(5.1417), q), 'the same blow dated a step or two later');
  assert.ok(!R.toldByCine(at(5.2), q), 'a blow 0.07 s later is another one');
  assert.ok(!R.toldByCine(at(26.11), q), 'the next use of the skill is not told');
  assert.ok(!R.toldByCine(at(5.13, { action: 'b_rend' }), q), 'another action of the striker');
  assert.ok(!R.toldByCine(at(5.13, { from: 'marek' }), q), 'the other fighter’s blow');
  assert.ok(!R.toldByCine({ type: 'chargeRelease', who: 'marek', t: 5.13 }, q), 'the other fighter’s release');
  assert.ok(R.toldByCine({ type: 'chargeRelease', who: 'ren', t: 5.1333 }, q), 'the striker’s release');
  assert.ok(!R.toldByCine({ type: 'break', who: 'marek', t: 5.13 }, q), 'a break, a guard, a state are not the blow');
  assert.ok(!R.toldByCine(at(5.13), null), 'no cinematic, nothing is silenced');
  assert.equal(R.CINE_TOLD_SLACK, 0.015);
});

test('the arena uses that rule, with the moment’s own end', () => {
  const src = read('src/arena/ArenaApp.ts');
  assert.ok(/this\.cineQuiet = \{ who: m\.who, action: m\.action, until: m\.end \};/.test(src), 'until is the moment’s end, the margin being the rule’s');
  assert.ok(/return toldByCine\(e, this\.cineQuiet\);/.test(src), 'quietOf asks the rule');
  assert.ok(!/until: m\.end \+ 1e-6/.test(src), 'the 1e-6 margin is gone');
  assert.equal(C.toldByCine, R.toldByCine, 'cine.ts gives it too');
});

const SUPERS = ['fendre', 'souffle', 'faucher', 'briser', 'assommer', 'toupie', 'nord', 'bourrade'];

test('a super’s two fighters never end its choreography on the broken fighter’s pose: after the blow the striker stands, then both are on guard as the arena gives them back (the five of SU2 and the three before them)', () => {
  assert.deepEqual(Object.values(M.MOVE_OF).filter((id) => SUPERS.includes(id)).sort(), [...SUPERS].sort(), 'every super’s choreography is here');
  for (const [id, move] of SUPERS.map((id) => [id, M.MOVES[id]])) {
    const after = move.a.cels.filter((c) => c.k >= 2);
    assert.ok(after.length >= 1 && !after.some((c) => /^recover\./.test(c.f)), `${id}: the striker after the blow holds ${after.map((c) => c.f).join(', ')}`);
    assert.equal(move.a.cels[move.a.cels.length - 1].f, 'ready.0', `${id}: the last beat is the ready stance the arena gives back`);
    // the one struck ends on the same stance: the replay gives back a fighter on guard (a freeze or a mark changes no pose), not a staggering one
    assert.equal(move.b.cels[move.b.cels.length - 1].f, 'ready.0', `${id}: the struck fighter ends on the ready stance too`);
    assert.ok(move.b.cels[move.b.cels.length - 1].k >= 3.6 && move.b.cels[move.b.cels.length - 1].k <= 4, `${id}: in the cinematic's last beat`);
    // the one struck recovers first (the pose that reads « struck »), then stands: the broken pose is no longer the last one
    assert.ok(move.b.cels.some((c) => c.f === 'recover.0'), `${id}: the one struck still recovers before it stands`);
  }
});

test('the Thrust’s striker, in its void, does not show the broken fighter’s pose either: it stands as soon as its blow is held', () => {
  const a = M.MOVES.percee.a.cels.filter((c) => c.k >= 3);
  assert.ok(!a.some((c) => /^recover\./.test(c.f)), `the Thrust’s striker after its blow holds ${a.map((c) => c.f).join(', ')}`);
  assert.equal(M.MOVES.percee.a.cels[M.MOVES.percee.a.cels.length - 1].f, 'ready.0');
});

test('under the reduced motion a super ends as the choreographies do: the striker on guard once its follow-through is over, the one struck once it has recovered', () => {
  const calm = D.CINE_BEATS.superCalm, g = calm.in, d = g + calm.gather, st = d + calm.dash, f = st + calm.stop, o = f + calm.follow, len = o + calm.out + calm.lift;
  const at = { gather: g, dash: d, stop: st, follow: f, out: o };
  // one blow, at the blow
  assert.ok(!M.calmGuard(st + 0.2, at, st).striker && !M.calmGuard(st + 0.2, at, st).struck, 'not while the blow is fresh');
  assert.ok(M.calmGuard(f + 0.35, at, st).striker, 'the striker has stood by the end of its follow-through');
  assert.ok(!M.calmGuard(o - 0.05, at, st).struck, 'the one struck is still recovering before the follow-through ends');
  assert.ok(M.calmGuard(o, at, st).struck && M.calmGuard(len - 0.01, at, st).struck, 'the one struck stands for the cinematic’s last beat');
  // the recovery is kept: the pose that reads « struck » shows for a while (the director shows hit.0, hit.1 up to 0.55 s after the blow, then recover.0)
  assert.ok(o - (st + 0.55) >= 0.1, `recover.0 shows for ${(o - st - 0.55).toFixed(2)} s`);
  // a flurry’s late blow is not cut short: nobody is put on guard before its blow and its first moments
  const late = len - 0.14;
  assert.ok(!M.calmGuard(late - 0.01, at, late).struck && !M.calmGuard(late, at, late).striker, 'no guard until the last blow has landed');
  assert.ok(M.calmGuard(len, at, late).struck, 'the one struck stands before the arena takes them back');
  // the director asks it for a super’s calm version only (an ultimate’s hand-back is under its black)
  const src = read('src/arena/cineDirector.ts');
  assert.ok(/const guard = this\.ultra \? null : calmGuard\(t, at, this\.hits\[this\.hits\.length - 1\]\);/.test(src), 'a super only');
  assert.ok(/guard\?\.striker \? 'ready\.0' : 'skillOff\.3'/.test(src) && /guard\?\.struck \? 'ready\.0' : 'recover\.0'/.test(src), 'the two stances');
});
