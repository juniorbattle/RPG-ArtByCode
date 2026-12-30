// The tactical fight's mock-up (journal Passe TM7, briefs/combat-tactique.md): its rules against the specification, on hand-made situations, and simulated players on whole fights.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const D = await load('/maquettes/combat-tactique/data.ts'), X = await load('/maquettes/combat-tactique/rules.ts'), B = await load('/maquettes/combat-tactique/bots.ts');
const { MOVES, HEROES, FOES } = D, { RULES, start, advance, apply, choices, refusal, preview, front, threats, fork } = X;
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m ?? ''} ${a} ≠ ${b}`);
/** a fight stopped at « à toi », its opponents busy far away unless the test says otherwise */
function still(trial = 'duel', scout = 2) {
  const s = start(trial, 1, scout);
  s.E.forEach((e, i) => { e.free = 900 + i; });
  return advance(s);
}
const threat = (s, i, move, land, begun = s.t) => { s.E[i].act = { move, start: begun, land, tgt: s.front }; s.E[i].pa = 4; };
const go = (s, c) => advance(apply(s, c));
const hit = (move, tgt = 0) => ({ k: 'coup', move, tgt });
const last = (s, type) => s.log.filter((e) => e.type === type).at(-1);

test('every skill is the game’s, by its name and its price', async () => {
  const { AUTO_PRICE } = await load('/src/combat/autoData.ts'), fr = await load('/src/narrative/text/fr-texts.ts');
  const table = Object.values(fr).find((v) => v && typeof v === 'object' && 'skill.c_topple' in v);
  for (const m of Object.values(MOVES)) {
    if (m.rank === 'base' || m.id === '?') continue;
    assert.equal(m.cost, AUTO_PRICE[m.id], `${m.id}: price`);
    const name = table[`skill.${m.id}`] ?? table[Object.keys(table).find((k) => k.startsWith('=') && table[k] === m.name)];
    assert.equal(name, m.name, `${m.id}: name`);
  }
});

test('the clock stops at three moments and never elsewhere', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 20; seed++) {
    const s = advance(start(trial, seed, 1));
    while (!s.over) {
      const p = front(s), st = s.stop;
      if (st.kind === 'main') assert.ok(!p.act && !p.hold && p.broken <= s.t && p.free <= s.t + 1e-9, 'main: the front is free');
      else if (st.kind === 'menace') { const e = s.E[st.foe]; assert.ok(p.act && e.act && e.act.start === s.t && e.act.land < p.act.land, 'menace: a blow just announced lands before the front’s'); }
      else { const e = s.E[st.foe]; assert.equal(st.kind, 'reaction'); assert.ok(p.act && e.hold && e.hold.since === s.t, 'reaction: the opponent has just protected itself'); }
      const L = choices(s); assert.ok(L.length > 0, 'something can always be done');
      advance(apply(s, B.BOTS.hasard(s, L)));
    }
  }
});

test('nothing leaves by itself on the player’s side', () => {
  const s = advance(start('equipe', 3, 1));
  let asked = 0;
  while (!s.over) { const c = B.BOTS.hasard(s, choices(s)); if (c.k === 'coup' || c.k === 'appel') asked++; advance(apply(s, c)); }
  const mine = s.log.filter((e) => e.type === 'prepare' && e.side === 'P').length;
  assert.equal(mine, asked, 'one preparation per choice');
  assert.ok(s.log.filter((e) => e.type === 'blow' && e.side === 'P').length > 0);
});

test('action points: a blow that lands gives them, the cap is four, a price is paid when the blow leaves', () => {
  let s = still(); assert.equal(front(s).pa, 1);
  go(s, hit('attaque')); assert.equal(front(s).pa, 2); near(s.t, MOVES.attaque.prep);
  go(s, hit('elan')); assert.equal(front(s).pa, 4);
  go(s, hit('attaque')); assert.equal(front(s).pa, 4, 'the cap');
  apply(s, hit('k_sunder')); assert.equal(front(s).pa, 4, 'not paid while it is prepared'); advance(s); assert.equal(front(s).pa, 2);
  assert.equal(refusal(s, hit('k_feint')), 'pa'); assert.throws(() => apply(s, hit('k_feint')));
  // guarded, a blow gives none
  s = still(); s.E[0].hold = { k: 'garde', since: 0 }; s.E[0].free = 5; go(s, hit('attaque')); assert.equal(front(s).pa, 1); assert.equal(last(s, 'blow').res, 'garde');
});

test('a guard costs 1, a dodge 2, and neither exists without an announced blow nor during a preparation', () => {
  const s = still(); assert.equal(refusal(s, { k: 'garde' }), 'rien');
  threat(s, 0, 'm_cleave', 3); front(s).pa = 1;
  assert.equal(refusal(s, { k: 'garde' }), null); assert.equal(refusal(s, { k: 'esquive' }), 'pa');
  apply(s, { k: 'garde' }); assert.equal(front(s).pa, 0);
  const u = still(); threat(u, 0, 'm_cleave', 6); apply(u, hit('attaque')); assert.equal(refusal(u, { k: 'garde' }), 'arret', 'no guard while preparing');
});

test('the parry is worked out: a guard at most 0.7 s before a heavy blow, never against a quick one nor one that goes through', () => {
  const at = (move, wait) => { const s = still(); threat(s, 0, move, wait); s.E[0].free = 900; const hp = front(s).hp; go(s, { k: 'garde' }); return { s, lost: hp - front(s).hp, res: last(s, 'blow').res }; };
  let r = at('m_cleave', RULES.parry); assert.equal(r.res, 'parade'); assert.equal(r.lost, 0); near(r.s.E[0].open, RULES.parry + RULES.parryOpen); assert.ok(r.s.E[0].free >= RULES.parry + RULES.parryStun);
  r = at('m_cleave', RULES.parry + 0.01); assert.equal(r.res, 'garde'); assert.ok(r.lost > 0);
  r = at('attaque', 0.3); assert.equal(r.res, 'garde');
  r = at('b_crack', 0.3); assert.equal(r.res, 'touche');
  // and the preview announces it, before the action that leads to it
  const s = still(); threat(s, 0, 'm_cleave', MOVES.attaque.prep + 0.5);
  assert.equal(preview(s, hit('attaque')).parryNext.foe, 0); assert.equal(preview(s, hit('elan')).parryNext, null);
  go(s, hit('attaque')); assert.equal(preview(s, { k: 'garde' }).meets.parry, true); go(s, { k: 'garde' }); assert.equal(s.parries, 1);
});

test('a guard fills its own gauge, more under a heavy blow; a break erases the blow being prepared', () => {
  const s = still(); threat(s, 0, 'm_cleave', 3); go(s, { k: 'garde' });
  near(front(s).gauge, MOVES.m_cleave.gauge * RULES.guardGauge.lourd);
  const u = still(); threat(u, 0, 'm_cleave', 9); u.E[0].gauge = 95; go(u, hit('attaque'));
  assert.equal(u.E[0].act, null); near(u.E[0].broken, MOVES.attaque.prep + RULES.broken); assert.equal(u.breaks, 1);
  // the same on the player's side
  const v = still(); threat(v, 0, 'attaque', 1); front(v).gauge = 99; front(v).gaugeAt = 0; apply(v, hit('elan')); v.E[0].free = 900; advance(v);
  assert.ok(v.log.some((e) => e.type === 'state' && e.side === 'P' && e.what === 'break')); assert.ok(v.t >= 1 + RULES.broken - 1e-9);
});

test('a dodge makes the blow miss and opens its striker, except against what cannot be dodged', () => {
  const s = still(); front(s).pa = 2; threat(s, 0, 'b_crack', 2); go(s, { k: 'esquive' }); assert.equal(last(s, 'blow').res, 'esquive'); assert.equal(front(s).hp, front(s).max); near(s.E[0].open, 2 + RULES.dodgeOpen);
  const u = still(); front(u).pa = 2; threat(u, 0, 'm_cleave', 2); assert.equal(preview(u, { k: 'esquive' }).meets.works, false); go(u, { k: 'esquive' }); assert.equal(last(u, 'blow').res, 'touche');
});

test('the critical hit is the reward of a blow on an open or broken opponent, never a matter of chance', () => {
  const s = still(); front(s).pa = 4; go(s, hit('k_sunder')); assert.equal(last(s, 'blow').crit, false);
  go(s, hit('elan')); let b = last(s, 'blow'); assert.equal(b.crit, true); assert.equal(b.dmg, Math.round(MOVES.elan.dmg * RULES.crit)); assert.equal(front(s).pa, 4);
  for (let seed = 1; seed <= 30; seed++) {
    const f = start('equipe', seed, 1); advance(f); const state = { P: {}, E: {} };
    while (!f.over) advance(apply(f, B.BOTS.hasard(f, choices(f))));
    for (const e of f.log) { if (e.type === 'state' && ['open', 'daze', 'break'].includes(e.what)) state[e.side][e.i] = Math.max(state[e.side][e.i] ?? 0, e.until); if (e.type === 'blow' && e.crit) assert.ok((state[e.side === 'P' ? 'E' : 'P'][e.tgt] ?? 0) > e.t, 'a critical hit lands on an opening'); }
  }
});

test('a feint goes through a guard and erases a heavy blow; a quick one goes on', () => {
  const s = still(); front(s).pa = 3; threat(s, 0, 'm_cleave', 6); s.E[0].hold = null; go(s, hit('k_feint')); assert.ok(s.log.some((e) => e.what === 'cut')); assert.equal(s.E[0].act, null);
  const u = still(); front(u).pa = 3; threat(u, 0, 'attaque', 6); apply(u, hit('k_feint')); advance(u); assert.ok(u.E[0].act);
});

test('he announces: go on, or give up to defend at no price but the time', () => {
  const s = still(); s.E[0].free = 1; s.E[0].def = { ...FOES.rhosk, stray: 0, habit: ['attaque'] };
  go(s, hit('elan')); assert.deepEqual(s.stop, { kind: 'menace', foe: 0 });
  assert.deepEqual([...new Set(choices(s).map((c) => c.k))].sort(), ['continuer', 'garde']);
  const u = fork(s); go(u, { k: 'continuer' }); assert.ok(u.P[0].hp < u.P[0].max, 'what it lets through');
  apply(s, { k: 'garde' }); assert.equal(front(s).act, null); assert.equal(front(s).pa, 1 - RULES.guardCost);
});

test('he reacts: go on, or change for one point and the time already spent', () => {
  const s = still(); s.E[0].free = 1; s.E[0].def = { ...FOES.rhosk, guard: 1 }; front(s).pa = 4;
  go(s, hit('t4')); assert.deepEqual(s.stop, { kind: 'reaction', foe: 0 }); near(s.t, 1); assert.equal(s.E[0].pa, 0, 'it pays its guard');
  assert.equal(preview(s, { k: 'continuer' }).hits[0].res, 'garde'); assert.equal(preview(s, hit('k_feint')).cost, MOVES.k_feint.cost + 1); assert.equal(refusal(s, hit('t4')), 'pa');
  apply(s, hit('attaque')); assert.equal(front(s).pa, 3); near(front(s).act.land, 1 + MOVES.attaque.prep);
});

test('waiting lasts until the next announcement and earns nothing', () => {
  const s = still(); s.E[0].free = 2; s.E[0].def = { ...FOES.rhosk, stray: 0 }; go(s, { k: 'attendre' });
  near(s.t, 2); assert.equal(s.stop.kind, 'main'); assert.equal(front(s).pa, 1); assert.equal(refusal(s, { k: 'attendre' }), 'annonce');
});

test('the switch: striking faster after a blow that landed', () => {
  const s = still('equipe'); go(s, hit('attaque')); assert.equal(X.relayEffect(s), 'frappe');
  const t = s.t; go(s, { k: 'relais', to: 1 }); assert.equal(s.front, 1); near(s.t, t, 'the newcomer has the hand at once');
  apply(s, hit('elan')); near(front(s).act.land - t, MOVES.elan.prep * RULES.relayHaste); advance(s);
  apply(s, hit('elan')); near(front(s).act.land - s.t, MOVES.elan.prep, 'the first blow only');
});
test('the switch: on guard under an announced blow, received in the place of the one in front', () => {
  const s = still('equipe'); threat(s, 0, 't2', 2); s.E[0].act = { ...s.E[0].act, move: 'attaque' }; assert.equal(X.relayEffect(s), 'garde');
  go(s, { k: 'relais', to: 2 }); assert.equal(last(s, 'blow').res, 'garde'); assert.equal(last(s, 'blow').tgt, 2); assert.equal(s.P[0].hp, s.P[0].max); assert.ok(s.P[2].hp < s.P[2].max); assert.equal(s.P[2].pa, 1, 'free');
});
test('the switch: else it takes the place, then the same wait before the next one', () => {
  const s = still('equipe'); assert.equal(X.relayEffect(s), 'place'); go(s, { k: 'relais', to: 1 }); near(s.t, RULES.relay); assert.equal(s.stop.kind, 'main');
  assert.equal(refusal(s, { k: 'relais', to: 0 }), 'attente'); near(s.relayAt, RULES.relayWait);
  while (s.t < RULES.relayWait) go(s, hit('attaque')); assert.equal(refusal(s, { k: 'relais', to: 0 }), null);
});

test('the call: an ally strikes once from the reserve on its own points, the front keeps the hand', () => {
  const s = still('equipe'); s.P[1].pa = 2; assert.equal(refusal(s, { k: 'appel', to: 2, tgt: 0 }), 'pa');
  advance(apply(s, { k: 'appel', to: 1, tgt: 2 })); assert.equal(s.t, 0); assert.equal(s.stop.kind, 'main'); assert.equal(refusal(s, { k: 'relais', to: 1 }), 'occupe');
  go(s, hit('elan')); const b = s.log.find((e) => e.type === 'blow'); assert.equal(b.i, 1); assert.equal(b.tgt, 2); near(b.t, RULES.callRun + MOVES[HEROES.orla.call].prep);
  assert.equal(s.P[1].pa, 0); assert.equal(s.front, 0); assert.equal(s.P[1].act, null);
});

test('the reserve gives points back and empties the gauge', () => {
  const s = still('equipe'); s.P[1].gauge = 60; s.P[0].gauge = 60; while (s.t < 7) go(s, hit('elan'));
  assert.equal(s.P[1].pa, 2); assert.ok(X.gaugeOf(s, s.P[1]) < X.gaugeOf(s, s.P[0]));
});

test('a fighter knocked out is replaced at once; the fight is lost when all are down', () => {
  const s = still('equipe'); front(s).hp = 1; threat(s, 0, 'attaque', 1); go(s, hit('elan'));
  assert.equal(s.P[0].hp, 0); assert.notEqual(s.front, 0); assert.ok(s.log.some((e) => e.type === 'switch' && e.how === 'ko')); assert.equal(s.over, 0); assert.equal(refusal(s, { k: 'relais', to: 0 }), 'ko');
  s.P.forEach((f) => { if (f.hp) f.hp = 1; }); s.E.forEach((e, i) => { e.free = s.t + i; }); while (!s.over) advance(apply(s, B.BOTS.martele(s, choices(s)))); assert.equal(s.over, -1);
});

test('the opponents all act, and two heavy blows never land together', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const s = advance(start('equipe', seed, 1)), acted = new Set();
    while (!s.over) {
      const T = threats(s);
      for (let i = 1; i < T.length; i++) { const both = T[i].act && T[i - 1].act && [T[i], T[i - 1]].every((e) => MOVES[e.act.move].weight === 'lourd'); assert.ok(T[i].act.land - T[i - 1].act.land >= (both ? RULES.apartHeavy : RULES.apart) - 1e-6); }
      T.forEach((e) => acted.add(e.i)); advance(apply(s, B.BOTS.lecteur(s, choices(s))));
    }
    assert.equal(acted.size, 3);
  }
});

test('the scouting: what is not known never leaks into the announcement nor the preview', () => {
  const see = (move, scout) => { const s = still('duel', scout); front(s).pa = 3; threat(s, 0, move, 3); return JSON.stringify([X.known(s, s.E[0]), ...[{ k: 'garde' }, { k: 'esquive' }, hit('elan'), hit('attaque')].map((c) => preview(s, c))]); };
  assert.equal(see('m_cleave', 0), see('b_crack', 0)); assert.notEqual(see('m_cleave', 1), see('b_crack', 1));
  const k = (scout) => { const s = still('duel', scout); threat(s, 0, 'm_cleave', 3); return X.known(s, s.E[0]); };
  assert.equal(k(1).dmg, null); assert.equal(k(1).guard, true); assert.equal(k(1).dodge, false); assert.ok(k(2).dmg > 0); assert.ok(k(2).next);
});

test('the preview says what happens', () => {
  for (const c of [hit('attaque'), hit('elan'), hit('k_sunder'), hit('t3'), hit('t4')]) {
    const s = still(); front(s).pa = 4; s.E[0].open = 9; const v = preview(s, c); go(s, c); const b = last(s, 'blow');
    near(b.t, v.at); assert.equal(b.dmg, v.hits[0].dmg); assert.equal(b.crit, v.hits[0].crit); assert.equal(4 - front(s).pa, v.cost - v.gain);
  }
});

test('the same seed and the same choices play the same fight', () => {
  for (const trial of ['duel', 'equipe']) {
    const run = () => { const s = advance(start(trial, 77, 1)); while (!s.over) advance(apply(s, B.BOTS.hasard(s, choices(s)))); return JSON.stringify([s.t, s.log, s.over]); };
    assert.equal(run(), run());
  }
  const s = advance(start('equipe', 5, 1)), before = JSON.stringify(s), f = fork(s); for (let i = 0; i < 20 && !f.over; i++) advance(apply(f, B.BOTS.hasard(f, choices(f)))); assert.equal(JSON.stringify(s), before, 'a future tried touches nothing');
});

test('simulated players: the thoughtless ways lose, the one who thinks wins most of the time', () => {
  for (const trial of ['duel', 'equipe']) {
    const wins = (bot, n) => { let w = 0; for (let seed = 501; seed < 501 + n; seed++) w += B.playOut(start(trial, seed, 1), bot).win ? 1 : 0; return w / n; };
    for (const k of ['martele', 'tortue', 'attente', 'competences']) assert.ok(wins(B.BOTS[k], 40) <= 0.1, `${trial}: ${k} loses`);
    assert.ok(wins(B.thinker({ n: 5 }), 10) >= 0.7, `${trial}: thinking wins`);
  }
});
