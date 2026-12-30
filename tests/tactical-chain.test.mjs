// The tactical mock-up's second rules, « les enchaînements » (journal Passe TM8): one stop an exchange, two actions given at once and played in one go, on hand-made exchanges, then on whole fights.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const C = await load('/maquettes/combat-tactique/chain.ts'), B = await load('/maquettes/combat-tactique/chain-bots.ts'), D = await load('/maquettes/combat-tactique/data.ts'), R = await load('/maquettes/combat-tactique/rules.ts');
const { CHAIN, start, play, pairs, refusal, foresee, left, front, fork } = C, { MOVES } = D, { RULES } = R;
const none = () => ({ s1: null, s2: null, stance: null, charge: null });
/** a fight whose opponents do what the test says: one plan an opponent */
function at(trial, plans = [], { scout = 2, pa = 4 } = {}) {
  const s = start(trial, 1, scout); s.charged = s.E.map(() => null); s.log = [];
  s.plans = s.E.map((_, i) => ({ ...none(), ...plans[i] })); s.P.forEach((f) => { f.pa = pa; });
  s.E.forEach((e, i) => { const P = s.plans[i]; left(s, e).ward = P.stance === 'ward' ? 2 : 0; e.act = null; e.hold = P.stance === 'garde' || P.stance === 'esquive' ? { k: P.stance, since: 0 } : null; });
  return s;
}
const hit = (move, tgt = 0) => ({ k: 'coup', move, tgt }), G = { k: 'garde' }, V = { k: 'esquive' }, A = hit('attaque'), tag = (to) => ({ k: 'relais', to }), call = (to, tgt = 0) => ({ k: 'appel', to, tgt });
const blows = (s, side) => s.log.filter((e) => e.type === 'blow' && (!side || e.side === side));
const state = (s, what, side) => s.log.some((e) => e.type === 'state' && e.what === what && (!side || e.side === side));
const near = (a, b, m) => assert.ok(Math.abs(a - b) <= 1, `${m ?? ''} ${a} ≠ ${b}`);

test('one stop an exchange, and nothing of the player’s leaves without the player', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 15; seed++) {
    const s = start(trial, seed, 1); s.log = [];
    while (!s.over) {
      const was = s.count, n = s.log.length, L = pairs(s); assert.ok(L.length > 0, 'something can always be done'); assert.equal(s.stop.kind, 'main');
      const p = B.CHAIN_BOTS.hasard(s, L); play(s, p); assert.equal(s.count, was + 1);
      const mine = s.log.slice(n).filter((e) => e.type === 'prepare' && e.side === 'P').length; assert.ok(mine <= p.filter(Boolean).length, 'no more actions than given');
    }
  }
});

test('the order of an exchange: an action, the blow that answers it, the second action, the blow that ends it', () => {
  const s = at('duel', [{ s1: 'attaque', s2: 'attaque' }]); play(s, [A, A]);
  assert.deepEqual(blows(s).map((e) => e.side), ['P', 'E', 'P', 'E']);
  const T = blows(s).map((e) => e.t); assert.ok(T.every((t, i) => !i || t > T[i - 1]), 'one after the other');
  assert.ok(s.t < 5, 'an exchange is short');
});

test('two blows in a row: the second hits a quarter harder, unless a blow was taken between', () => {
  const s = at('duel'); play(s, [A, A]); const [a, b] = blows(s, 'P'); assert.ok(!a.linked && b.linked); near(b.dmg, a.dmg * CHAIN.link);
  const z = at('duel', [{ s1: 'attaque' }]); play(z, [A, A]); assert.ok(blows(z, 'P').every((e) => !e.linked));
});

test('a heavy blow taken costs the second action; a quick one does not', () => {
  const s = at('duel', [{ s1: 'm_cleave' }]); play(s, [A, hit('k_sunder')]);
  assert.equal(blows(s, 'P').length, 1); assert.ok(s.log.some((e) => e.type === 'lost' && e.at === 2)); assert.ok(!s.log.some((e) => e.type === 'prepare' && e.move === 'k_sunder'), 'the action lost costs nothing');
  const z = at('duel', [{ s1: 'attaque' }]); play(z, [A, A]); assert.equal(blows(z, 'P').length, 2);
});

test('a guard before a heavy blow is a parry: nothing passes, its author is open for two blows', () => {
  const s = at('duel', [{ s1: 'elan' }]), hp = front(s).hp; play(s, [G, A]);
  assert.equal(blows(s, 'E')[0].res, 'parade'); assert.equal(front(s).hp, hp); assert.equal(s.parries, 1);
  const mine = blows(s, 'P')[0]; assert.ok(mine.crit, 'the second action finds it open'); assert.equal(left(s, s.E[0]).open, CHAIN.parryOpen - 1);
});

test('a guard cuts a quick blow, is pierced by a piercing one; a dodge avoids and opens for one blow, not an undodgeable one', () => {
  const dmg = (plan, a) => { const s = at('duel', [plan]); play(s, [a, A]); return blows(s, 'E')[0]; };
  const plain = dmg({ s1: 'attaque' }, A), held = dmg({ s1: 'attaque' }, G); assert.equal(held.res, 'garde'); assert.ok(held.dmg < plain.dmg);
  assert.equal(dmg({ s1: 't2' }, G).res, 'touche'); assert.equal(dmg({ s1: 't2' }, V).res, 'esquive'); assert.equal(dmg({ s1: 'm_cleave' }, V).res, 'touche'); assert.equal(dmg({ s1: 'm_cleave' }, G).res, 'parade');
  const s = at('duel', [{ s1: 'attaque' }]); play(s, [V, A]); assert.ok(blows(s, 'P')[0].crit); assert.equal(left(s, s.E[0]).open, 0);
});

test('a guard or a dodge with no blow behind it is refused', () => {
  const s = at('duel', [{ s2: 'attaque' }]); assert.equal(refusal(s, G), 'rien'); assert.equal(refusal(s, V), 'rien'); assert.equal(refusal(s, G, A), null); assert.equal(refusal(s, V, A), null);
  assert.throws(() => play(s, [G, A]), /refused/);
});

test('the points: a blow that lands gives one, two on an open opponent; a skill the points cannot pay is refused, the second counted with the first’s gain', () => {
  const s = at('duel', [], { pa: 1 }); assert.equal(refusal(s, hit('k_sunder')), 'pa'); assert.equal(refusal(s, hit('k_sunder'), A), null, 'one earned, then spent');
  play(s, [A, hit('k_sunder')]); assert.equal(front(s).pa, 1 + 1 - MOVES.k_sunder.cost + CHAIN.breathe);
  const z = at('duel', [], { pa: 0 }); left(z, z.E[0]).open = 1; play(z, [A, A]); assert.equal(blows(z, 'P')[0].gain, 2); assert.equal(blows(z, 'P')[1].gain, 1);
  assert.equal(refusal(at('duel'), hit('k_sunder'), hit('k_sunder')), 'deja'); assert.ok(at('duel').P[0].pa <= RULES.paMax);
});

test('opening, erasing, holding still', () => {
  const s = at('duel'); play(s, [hit('k_sunder'), A]); assert.ok(blows(s, 'P')[1].crit); assert.equal(left(s, s.E[0]).open, 1);
  const z = at('duel', [{ s1: 'attaque' }]); play(z, [hit('k_feint'), A]); assert.equal(blows(z, 'E').length, 0, 'the feint erases the blow behind it'); assert.ok(state(z, 'cut', 'E'));
  const c = at('duel', [{ charge: 'm_ironfall' }]); c.charged[0] = 'm_ironfall'; play(c, [hit('k_feint'), A]); assert.ok(!c.plans[0].s2 || c.plans[0].s2 !== 'm_ironfall', 'the great blow being charged is gone');
  const k = at('duel', [{ charge: 'm_ironfall' }]); k.charged[0] = 'm_ironfall'; play(k, [A, A]); assert.equal(k.plans[0].s2, 'm_ironfall', 'left alone, it lands at the end of the next one');
  const d = at('equipe'); d.front = 1; play(d, [hit('b_daze', 0), A]); assert.deepEqual([d.plans[0].s1, d.plans[0].s2, d.plans[0].charge], [null, null, null]); play(d, [A, A]);
});

test('an opponent on guard, dodging, warded', () => {
  const g = at('duel', [{ stance: 'garde' }]); play(g, [A, A]); assert.equal(blows(g, 'P')[0].res, 'garde'); assert.equal(blows(g, 'P')[0].gain, 0);
  const f = at('duel', [{ stance: 'garde' }]); play(f, [hit('k_feint'), A]); assert.equal(blows(f, 'P')[0].res, 'touche');
  const e = at('duel', [{ stance: 'esquive' }]); play(e, [A, A]); assert.deepEqual(blows(e, 'P').map((x) => x.res), ['esquive', 'touche'], 'the first blow only');
  const w = at('duel', [{ stance: 'ward' }]), n = at('duel'); play(w, [A, A]); play(n, [A, A]); near(blows(w, 'P')[0].dmg, blows(n, 'P')[0].dmg * (1 - CHAIN.ward));
});

test('a full gauge breaks: the opponent loses its blow and the next exchange, its blows taken critical; the player’s front may only be relieved', () => {
  const s = at('duel', [{ s1: 'attaque' }]); s.E[0].gauge = RULES.gauge - 1; play(s, [A, A]); assert.ok(state(s, 'break', 'E')); assert.equal(blows(s, 'E').length, 0); assert.ok(blows(s, 'P')[1].crit);
  assert.deepEqual(s.plans[0], none()); play(s, [A, A]); assert.ok(blows(s, 'P').slice(2).every((e) => e.crit)); assert.equal(left(s, s.E[0]).broken, 0);
  const z = at('equipe', [{ s1: 'attaque' }]); z.P[0].gauge = RULES.gauge - 1; assert.equal(refusal(z, A, A), 'rupture'); play(z, [A, tag(1)]); assert.equal(z.front, 1, 'the ally takes the place at once'); assert.ok(left(z, z.P[0]).broken > 0);
  const d = at('duel', [{ s1: 'attaque' }]); d.P[0].gauge = RULES.gauge - 1; assert.equal(C.actions(d, A).length, 0); play(d, [A, null]); assert.ok(d.over || pairs(d).length > 0, 'alone, the lost exchange has been played by itself');
});

test('a relay: striking after a blow that landed, on guard before a blow, else in its place; one act of the team, then a wait', () => {
  const s = at('equipe'); play(s, [A, tag(1)]); assert.equal(s.front, 1); const L = blows(s, 'P'); assert.equal(L[1].i, 1); assert.ok(L[1].linked);
  assert.equal(refusal(s, tag(0)), 'attente'); assert.equal(refusal(s, call(2)), 'attente');
  const g = at('equipe', [{ s1: 'elan' }]); play(g, [tag(2), A]); assert.equal(blows(g, 'E')[0].res, 'parade'); assert.equal(g.front, 2);
  const p = at('equipe'); play(p, [tag(1), A]); assert.ok(p.log.some((e) => e.type === 'switch' && e.how === 'place')); assert.equal(blows(p, 'P')[0].i, 1);
  assert.equal(refusal(at('equipe'), tag(2), tag(1)), 'attente'); assert.equal(refusal(at('equipe'), tag(0)), 'seul');
});

test('a call: the ally strikes from the reserve with her own points, the front stays', () => {
  const s = at('equipe'), own = s.P[0].pa, m = MOVES[s.P[1].def.call]; play(s, [call(1), A]); assert.equal(s.front, 0); assert.equal(blows(s, 'P')[0].i, 1); assert.ok(s.P[1].pa <= RULES.paMax - m.cost + 1 + CHAIN.bench); assert.equal(s.P[0].pa, own);
  const z = at('equipe', [], { pa: 0 }); assert.equal(refusal(z, call(1)), 'pa');
});

test('a K.O.: the healthiest ally takes the place, the second action is lost; the last one ends the fight', () => {
  const s = at('equipe', [{ s1: 'attaque' }]); s.P[0].hp = 1; play(s, [A, A]); assert.equal(s.front, 2); assert.ok(s.log.some((e) => e.type === 'lost')); assert.equal(s.over, 0);
  const d = at('duel', [{ s1: 'attaque' }]); d.P[0].hp = 1; play(d, [A, A]); assert.equal(d.over, -1);
  const w = at('duel', [{ s1: 'attaque' }]); w.E[0].hp = 1; play(w, [A, null]); assert.equal(w.over, 1); assert.equal(blows(w, 'E').length, 0);
});

test('at most a blow a slot, never two heavy, whatever the number of opponents', () => {
  const T = { id: 'equipe', name: 'x', heroes: ['ren', 'orla'], foes: ['vessa', 'rhosk', 'marek', 'vessa', 'rhosk'] };
  for (const trial of ['duel', 'equipe', T]) for (let seed = 1; seed <= 20; seed++) {
    const s = start(trial, seed, 1);
    while (!s.over && s.count < 60) {
      for (const k of ['s1', 's2']) assert.ok(s.plans.filter((p) => p[k]).length <= 1); assert.ok(s.plans.flatMap((p) => [p.s1, p.s2]).filter((m) => m && MOVES[m].weight === 'lourd').length <= 1);
      play(s, B.CHAIN_BOTS.lecteur(s, pairs(s)));
    }
  }
});

test('what the page foresees is what happens, once the opponents are known', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 8; seed++) {
    const s = start(trial, seed, 1); s.log = [];
    while (!s.over) {
      const p = B.CHAIN_BOTS.flou(s, pairs(s)), F = foresee(s, p).filter((e) => e.type === 'blow').map((e) => [e.side, e.i, e.tgt, e.move, e.res, e.dmg]), n = s.log.length, r = s.round; play(s, p);
      const L = s.log.slice(n).filter((e) => e.type === 'blow').map((e) => [e.side, e.i, e.tgt, e.move, e.res, e.dmg]); assert.deepEqual(L.slice(0, F.length), F); if (s.round === r + 1) assert.equal(L.length, F.length);
    }
  }
});

test('unknown opponents: a heavy blow keeps its name, its damage and what stops it', () => {
  const s = at('duel', [{ s1: 't2' }], { scout: 0 }); assert.deepEqual(C.seen(s, 0, 't2'), { move: null, heavy: true, guard: null, dodge: null, dmg: null });
  assert.equal(foresee(s, [G, A]).find((e) => e.side === 'E' && e.type === 'blow').res, 'parade', 'the page cannot tell that it goes through a guard'); play(s, [G, A]); assert.equal(blows(s, 'E')[0].res, 'touche');
  s.scout = 1; const k = C.seen(s, 0, 't2'); assert.deepEqual([k.move, k.guard, k.dmg], ['t2', false, null]); s.scout = 2; assert.ok(C.seen(s, 0, 't2').dmg > 0);
});

test('the same seed and the same exchanges give the same fight; a fork leaves its model alone', () => {
  const run = () => { const s = start('equipe', 9, 1); while (!s.over) play(s, B.CHAIN_BOTS.lecteur(s, pairs(s))); return JSON.stringify([s.t, s.over, s.P.map((f) => f.hp), s.E.map((f) => f.hp)]); }; assert.equal(run(), run());
  const s = start('duel', 3, 1), was = JSON.stringify({ ...s, trace: 0, log: 0 }), f = fork(s); play(f, pairs(f)[0]); assert.equal(JSON.stringify({ ...s, trace: 0, log: 0 }), was);
});

test('simulated players: the simple ways lose, answering what comes wins about one fight in two, thinking most of them; about twenty exchanges', () => {
  const N = 16, of = (trial, bot) => { let win = 0, n = 0; for (let g = 1; g <= N; g++) { const r = B.playOut(start(trial, g * 101, 1), bot); win += r.win; n += r.n; } return { win: win / N, n: n / N }; };
  for (const trial of ['duel', 'equipe']) {
    for (const b of ['hasard', 'martele', 'garde', 'competences']) assert.ok(of(trial, B.CHAIN_BOTS[b]).win <= 0.1, `${trial}: ${b}`);
    const mid = of(trial, B.CHAIN_BOTS.repond), top = of(trial, B.thinker({ n: 3, deep: 2, wide: 6 })); assert.ok(mid.win > 0.2 && mid.win < 0.9, `${trial}: answering ${mid.win}`); assert.ok(top.win >= 0.75, `${trial}: thinking ${top.win}`); assert.ok(top.n >= 12 && top.n <= 32, `${trial}: ${top.n} exchanges`);
  }
});

test('the texts of the second rules', async () => {
  const T = await load('/maquettes/combat-tactique/texts.ts'); const every = [...Object.values(T.CHAIN_WHY), ...Object.values(T.CHAIN_SHORT), ...Object.values(T.CHAIN_HINTS), ...Object.values(C.CMOVES).map((m) => m.what)];
  for (const x of every) assert.ok(!/\b(prêt|seul|exposé|blessé|vaincu)\b/i.test(x.replace(/seule? /g, '')) && !/'/.test(x), x);
  for (const L of Object.values(C.KIT)) for (const id of L) assert.ok(MOVES[id] && C.CMOVES[id]?.what, id);
  for (const H of Object.values(C.HABITS)) for (const st of H) for (const m of [st.s1, st.s2, st.charge]) assert.ok(!m || MOVES[m], m);
});
