// The tactical fight's mock-up (journal Passes TM7 to TM12, briefs/combat-tactique.md §§ 9 and 10): the exchange as a sequence of places of varying length and order, filled by any of the heroes, against blows that may be one of two, on hand-made situations, and simulated
// players on whole fights.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const D = await load('/maquettes/combat-tactique/data.ts'), X = await load('/maquettes/combat-tactique/rules.ts'), B = await load('/maquettes/combat-tactique/bots.ts'), W = await load('/maquettes/combat-tactique/texts.ts');
const { MOVES, HEROES, FOES } = D, { RULES, start, look, give, play, actions, refusal, foresee, fork } = X, front = (s) => s.P[0];
/** a fight whose exchange to come is written: « P » a place of the player's, « attaque » a blow of the first opponent at the first hero, « elan@1>2 » of the second at the third, « elan|b_crack »
 *  the first, that the player takes for either */
function fight(seq, trial = 'duel', scout = 1) {
  const s = start(trial, 1, scout); s.log = []; let n = 0;
  s.seq = seq.split(' ').map((x) => { if (x === 'P') return { side: 'P', n: n++ }; const [, m, or, i, tgt] = /^(\w+)(?:\|(\w+))?(?:@(\d))?(?:>(\d))?$/.exec(x); return { side: 'E', i: Number(i ?? 0), move: m, tgt: Number(tgt ?? 0), ...(or ? { maybe: [m, or], p: 0.5 } : {}) }; });
  s.E.forEach((e) => { e.hold = null; e.ward = 0; e.act = s.seq.some((c) => c.i === e.i) ? { move: 'attaque', start: 0, land: 60, tgt: 0 } : null; }); s.plans = s.E.map(() => ({ stance: null, charge: null })); s.charged = s.E.map(() => null); return s;
}
const hit = (move = 'attaque', tgt = 0, by = 0) => ({ k: 'coup', by, move, tgt }), G = { k: 'garde', by: 0 }, Q = { k: 'parade', by: 0 }, E = { k: 'esquive', by: 0 };
/** the player's plain blow by Ren */
const blow1 = MOVES.attaque.dmg * HEROES.ren.atk, sum = (l) => l.reduce((a, b) => a + b, 0);
const cells = (L) => L.run.cells, evs = (L, type) => L.run.cells.flatMap((c) => c.ev).filter((e) => e.type === type), blows = (L, side) => evs(L, 'blow').filter((e) => e.side === side);
const shape = (L) => cells(L).map((c) => (c.side === 'P' ? (c.lost ? 'perdue' : c.bonus ?? 'P') : c.erased ? 'effacé' : c.move)).join(' ');
/** the same fight, the points of a parry in hand */
const pfight = (...a) => { const s = fight(...a); for (const p of s.P) p.pa = RULES.parryCost; return s; };
const every = function* (seeds = 12) { for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= seeds; seed++) yield start(trial, seed, seed % 3); };

test('every skill is the game’s, by its name and its price', async () => {
  const { AUTO_PRICE } = await load('/src/combat/autoData.ts'), fr = await load('/src/narrative/text/fr-texts.ts');
  const table = Object.values(fr).find((v) => v && typeof v === 'object' && 'skill.c_topple' in v);
  for (const m of Object.values(MOVES)) {
    if (m.rank === 'base' || m.rank === 'objet') continue;
    assert.equal(m.cost, AUTO_PRICE[m.id], `${m.id}: price`);
    assert.equal(table[`skill.${m.id}`] ?? table[Object.keys(table).find((k) => k.startsWith('=') && table[k] === m.name)], m.name, `${m.id}: name`);
  }
});

test('one, two or three actions, and the order of the blows changes: neither is fixed', () => {
  for (const id of ['rhosk', 'vessa', 'marek']) {
    const H = FOES[id].habit, forms = new Set(H.map((h) => h.seq.map((x) => (x === 'P' ? 'P' : 'E')).join('')));
    assert.ok(forms.size >= 3, `${id}: ${forms.size} orders`); assert.ok(new Set(H.map((h) => h.seq.filter((x) => x === 'P').length)).size >= 2, `${id}: the number of actions varies`);
  }
  const seen = {}; let twice = 0, last = '';
  for (const s of every(20)) while (!s.over && s.count < 120) { const f = s.seq.map((c) => c.side).join(''); if (f === last) twice++; last = f; const g = B.BOTS.repond(s); seen[g.length] = (seen[g.length] ?? 0) + 1; play(s, g); while (s.cur) play(s, B.BOTS.repond(s)); }
  const all = Object.values(seen).reduce((a, b) => a + b, 0); for (const k of [2, 3, 4]) assert.ok(seen[k] / all > 0.05, `${k} actions: ${seen[k]} of ${all}`); assert.ok(twice / all < 0.5, 'two exchanges in a row rarely read the same');
});

test('an exchange always starts with the player, holds two blows at most, one heavy at most, whatever the number of opponents', () => {
  for (const s of every()) while (!s.over && s.count < 120) {
    const e = s.seq.filter((c) => c.side === 'E'); assert.equal(s.seq[0].side, 'P'); assert.ok(e.length <= 2 && e.filter((c) => X.maybe(s, c).some((m) => MOVES[m].weight === 'lourd')).length <= 1, JSON.stringify(s.seq));
    for (const c of e) assert.ok(s.E[c.i].hp > 0 && s.E[c.i].broken <= 0 && !['garde', 'esquive'].includes(s.plans[c.i].stance) || s.E[c.i].hp > 0, 'a blow has an author who stands');
    for (const c of e) { assert.ok(s.P[c.tgt].hp > 0, 'and aims at someone who stands'); if (c.maybe) assert.ok(c.maybe.includes(c.move) && c.p > 0 && c.p < 1); }
    do play(s, B.BOTS.hasard(s)); while (s.cur);
  }
});

test('the player fills the places one by one; nothing is played before the last, nor without the player', () => {
  const s = fight('P P attaque'), hp = s.E[0].hp; let L = look(s); assert.equal(L.done, false);
  L = give(L, hit()); assert.equal(L.done, false); assert.equal(s.E[0].hp, hp, 'the fight has not moved'); assert.throws(() => play(s, [hit()]), /place/);
  L = give(L, hit()); assert.equal(L.done, true); const P = play(s, [hit(), hit()]); assert.equal(shape(P), 'P P attaque'); assert.equal(s.count, 1); assert.ok(s.E[0].hp < hp);
  assert.equal(blows(P, 'P').length, 2);
});

test('the blows that follow one another hit harder and harder, up to three steps; a blow taken cuts the chain', () => {
  const D1 = blows(play(fight('P P P'), [hit(), hit(), hit()]), 'P').map((e) => e.dmg); assert.deepEqual(D1, [1, 1.25, 1.5].map((k) => Math.round(blow1 * k)));
  const s = fight('P P P'); s.seq.push({ side: 'P', n: 3 }, { side: 'P', n: 4 }); assert.deepEqual(blows(play(s, Array(5).fill(hit())), 'P').map((e) => e.link), [0, 1, 2, 3, 4]); assert.equal(RULES.linkMax, 3);
  const cut = blows(play(fight('P attaque P'), [hit(), hit()]), 'P'); assert.deepEqual(cut.map((e) => e.link), [0, 0]);
  // a dodge keeps it: nothing was taken
  const t = fight('P P attaque P'); front(t).pa = 4; assert.deepEqual(blows(play(t, [hit(), E, hit()]), 'P').map((e) => e.link), [0, 1]);
});

test('a parry is paid, stops a blow light or heavy, and gives one more action, at once: that is all it gives', () => {
  assert.equal(RULES.parryCost, RULES.dodgeCost, 'both ways to take nothing cost the same');
  for (const m of ['attaque', 'elan', 't2']) {
    const s = pfight(`P P ${m}`), L = foresee(s, [hit(), Q]); assert.equal(L.done, false, 'a place more to fill'); assert.equal(L.run.q[0].bonus, 'parade');
    const hp = front(s).hp, P = play(s, [hit(), Q, hit()]); assert.equal(shape(P), `P P ${m} parade`); assert.equal(front(s).hp, hp); assert.equal(s.parries, 1); const last = blows(P, 'P').at(-1); assert.ok(!last.crit && last.link === 1); assert.equal(s.E[0].open, 0);
  }
  const w = pfight('P elan P'); play(w, [Q, hit(), hit()]); assert.equal(front(w).pa, 2, 'two paid, two blows'); const none = fight('P elan'); front(none).pa = 1; assert.equal(refusal(look(none), Q), 'pa');
  // one blow only, and a guard never earns a place by itself
  assert.deepEqual(blows(play(pfight('P attaque attaque'), [Q, hit()]), 'E').map((e) => e.res).slice(0, 1), ['parade']); assert.equal(shape(play(fight('P P attaque'), [hit(), G])), 'P P attaque');
});

test('blow by blow, what a guard, a parry and a dodge do: each has its own reward and what it cannot do, no blow goes without an answer, a cover that can do nothing is refused and says why', () => {
  // the table the operator was shown: guard, parry, dodge
  const TABLE = { attaque: [1, 1, 1], elan: [1, 1, 1], t2: [0, 1, 1], b_crack: [0, 0, 1], b_rend: [0, 0, 1], m_ironfall: [1, 0, 1], m_cleave: [1, 0, 0] }, given = new Set(Object.values(FOES).flatMap((f) => f.habit.flatMap((h) => [...h.seq.flatMap((x) => x.split('/')).filter((x) => x !== 'P'), ...(h.charge ? [h.charge] : [])])));
  assert.deepEqual([...given].sort(), Object.keys(TABLE).sort(), 'every blow an opponent gives');
  for (const m of Object.values(MOVES)) { assert.equal(X.grand(m), m.rank === 'super' || m.rank === 'ultime'); assert.equal(X.parries(m), X.isBlow(m) && !X.grand(m), m.id); }
  for (const [m, can] of Object.entries(TABLE)) {
    assert.ok(can.some(Boolean), m); const free = blows(play(pfight(`P ${m}`), [hit()]), 'E')[0].dmg, K = X.seen(fight(`P ${m}`), { i: 0, tgt: 0 }, m); assert.deepEqual([K.guard, K.parry, K.dodge].map(Number), can, 'the icons say the same');
    [G, Q, E].forEach((a, k) => {
      const s = pfight(`P ${m}`), no = refusal(look(s), a); assert.equal(no, can[k] ? null : ['traverse', 'impare', 'inesquive'][k], `${m} ${a.k}`); if (no) { assert.ok(W.WHY[no] && W.WHY_SHORT[no]); return; }
      const pa = front(s).pa, L = play(s, k === 1 ? [a, hit()] : [a]), b = blows(L, 'E')[0], more = blows(L, 'P'); assert.equal(b.res, a.k);
      assert.ok(k ? b.dmg === 0 && front(s).gauge === 0 : b.dmg > 0 && b.dmg < free / 2 && front(s).gauge > 0, `${m} ${a.k}`);
      assert.equal(shape(L), `P ${m}${k === 1 ? ' parade' : ''}`, 'a parry gives an action, and it alone'); if (k === 1) assert.ok(!more[0].crit); assert.equal(s.E[0].open, k === 2 ? 1 : 0, 'a dodge leaves open, and it alone'); assert.equal(front(s).pa, Math.max(RULES.floor, pa + [1, -2 + MOVES.attaque.gain, -2][k]), 'a guard gives a point, and it alone');
    });
  }
  // in doubt, or against opponents nobody has watched, all three may be tried; a guard may step in for another even if the blow goes through it
  for (const a of [G, Q, E]) { assert.equal(refusal(look(pfight('P attaque|b_crack')), a), null); assert.equal(refusal(look(pfight('P b_crack', 'duel', 0)), a), null); }
  assert.equal(refusal(look(pfight('P t2>1', 'equipe')), { k: 'garde', by: 0 }), null); assert.equal(refusal(look(pfight('P t2>1', 'equipe')), { k: 'garde', by: 1 }), 'traverse');
  const s = pfight('P b_crack|attaque'), b = blows(play(s, [Q]), 'E')[0]; assert.equal(b.res, 'touche', 'a super taken for a light blow'); assert.equal(front(s).pa, RULES.floor, 'the points are gone');
  // the heavier the blow held, the more it wears the guard
  const worn = (m) => { const z = fight(`P ${m}`); play(z, [G]); return front(z).gauge; }; assert.ok(worn('attaque') < worn('elan') && worn('elan') < worn('m_ironfall'));
});

test('a guard gives no blow back, whatever it has held: that is a parry’s', () => {
  for (const m of ['attaque', 'elan', 'm_ironfall']) for (let seed = 1; seed <= 40; seed++) { const s = fight(`P ${m}`); s.r = seed * 7919; const L = play(s, [G]); assert.equal(blows(L, 'P').length, 0, m); assert.equal(s.E[0].hp, s.E[0].max); assert.equal(s.E[0].open, 0); assert.equal(shape(L), `P ${m}`); }
});

test('a break gives one more action, erases what the opponent still meant, and leaves it out for the whole next exchange', () => {
  const s = fight('P attaque P'); s.E[0].gauge = 99; s.E[0].gaugeAt = 0; assert.equal(foresee(s, [hit()]).run.q[0].bonus, 'rupture');
  const P = play(s, [hit(), hit(), hit()]); assert.equal(shape(P), 'P rupture effacé P'); assert.equal(blows(P, 'E').length, 0); assert.equal(s.breaks, 1); assert.ok(blows(P, 'P')[2].crit);
  assert.deepEqual(s.seq.map((c) => c.side), ['P', 'P', 'P'], 'three places for the player alone'); play(s, [hit(), hit(), hit()]); assert.equal(s.E[0].broken, 0);
  // the great blow it charged goes with it
  const c = fight('P P P'); c.charged = ['m_cleave']; c.plans = [{ stance: null, charge: 'm_cleave' }]; c.E[0].gauge = 99; play(c, [hit(), hit(), hit(), hit()]); assert.equal(c.charged[0], null);
});

test('a K.O. gives one more action, two earned at most in an exchange', () => {
  const s = fight('P attaque@1 P', 'equipe'); s.E[0].hp = 1; assert.equal(foresee(s, [hit()]).run.q[0].bonus, 'ko');
  const t = fight('P', 'equipe'); t.E.forEach((e) => { e.gauge = 99; }); front(t).pa = 4; assert.equal(foresee(t, [hit('attaque', 0), hit('attaque', 1), hit('attaque', 2)]).done, true, 'the third gives none'); assert.equal(RULES.bonus, 2);
});

test('a heavy blow taken costs the next action, in this exchange or in the one after; a quick one never', () => {
  const s = fight('P elan P'); assert.equal(foresee(s, [hit()]).done, true); assert.equal(shape(play(s, [hit()])), 'P elan perdue'); assert.equal(s.dazed, false);
  const t = fight('P P elan'); play(t, [hit(), hit()]); assert.equal(t.dazed, true); assert.equal(look(t).run.cells[0].lost, true, 'the next one opens on a place lost');
  assert.equal(shape(play(fight('P attaque P'), [hit(), hit()])), 'P attaque P');
});

test('a guard is for the blow that comes right after, and holds for the two that follow each other; a dodge avoids the first', () => {
  const r = (seq, a, n = 0) => { const s = fight(seq); let L = look(s); for (let k = 0; k < n; k++) L = give(L, hit()); return refusal(L, a); };
  assert.equal(r('P P attaque', G), 'rien'); assert.equal(r('P P attaque', G, 1), null); assert.equal(r('P attaque P', E), null); assert.equal(r('P', E), 'rien');
  const g = fight('P attaque attaque P'); assert.deepEqual(blows(play(g, [G, hit()]), 'E').map((e) => e.res), ['garde', 'garde']);
  const d = fight('P attaque attaque P'); assert.deepEqual(blows(play(d, [E, hit()]), 'E').map((e) => e.res), ['esquive', 'touche']); assert.equal(d.E[0].open, 0, 'open for the one blow that followed');
  const free = blows(play(fight('P attaque'), [hit()]), 'E')[0].dmg, held = blows(play(fight('P attaque'), [G]), 'E')[0].dmg; assert.equal(held, Math.round(free * (1 - HEROES.ren.cut)));
});

test('the points: two to start, one a plain blow that lands, one more on a critical hit, four at most, one at least at the start of an exchange', () => {
  const s = fight('P P'); assert.equal(front(s).pa, 2); s.E[0].open = 1; play(s, [hit(), hit()]); assert.equal(front(s).pa, 4);
  const L = look(fight('P P')); assert.equal(refusal(L, hit('k_feint')), 'pa'); assert.equal(refusal(give(L, hit()), hit('k_feint')), null, 'the first one’s point counts'); assert.throws(() => foresee(fight('P'), [hit('t4')]), /pa/);
  const z = fight('P P attaque'); front(z).pa = 0; play(z, [hit(), G]); assert.equal(front(z).pa, 2, 'one for the blow, one for the guard'); const n = fight('P attaque'); front(n).pa = 0; play(n, [hit('attaque')]); assert.equal(front(n).pa, RULES.floor);
  const twice = fight('P P'); front(twice).pa = 4; assert.equal(refusal(give(look(twice), hit('k_sunder')), hit('k_sunder')), 'deja');
});

test('a guard costs nothing and gives a point once it stops a blow, as a blow that lands: once a guard, none when the blow goes through or never comes, foreseen only when it is certain; a dodge costs two', () => {
  const after = (seq, given, pa = 1, trial = 'duel') => { const s = fight(seq, trial); front(s).pa = pa; const L = play(s, given); return [evs(L, 'gain').length, front(s).pa]; };
  assert.deepEqual(after('P attaque', [G]), [1, 2]); assert.deepEqual(after('P attaque attaque', [G]), [1, 2]); assert.deepEqual(after('P b_crack|attaque', [G]), [0, 1]); assert.deepEqual(after('P attaque', [G], 4), [0, 4]); assert.equal(refusal(Object.assign(look(fight('P attaque'))), G), null);
  const p = fight('P elan'); front(p).pa = 0; const L = play(p, [G]); assert.equal(shape(L), 'P elan'); assert.equal(evs(L, 'gain').length, 1); assert.equal(p.parries, 0);
  assert.equal(evs(foresee(fight('P attaque|elan'), [G]), 'gain').length, 1, 'stopped either way'); assert.equal(evs(foresee(fight('P elan|b_crack'), [G]), 'gain').length, 0); assert.equal(evs(foresee(fight('P attaque', 'duel', 0), [G]), 'gain').length, 0);
  const c = fight('P elan>1 P P', 'equipe'); c.P[2].pa = 0; assert.equal(evs(play(c, [{ k: 'garde', by: 2 }, hit(), hit()]), 'gain')[0].i, 2, 'the one who steps in earns it');
  const d = fight('P attaque'); front(d).pa = 2; play(d, [E]); assert.equal(front(d).pa, RULES.floor); front(d).pa = 1; assert.equal(refusal(look(Object.assign(fight('P attaque'), { P: d.P })), E), 'pa');
});

test('opening, erasing, holding still; an opponent on guard, dodging, warded', () => {
  const o = fight('P P'); assert.ok(blows(play(o, [hit('k_sunder'), hit()]), 'P')[1].crit);
  const f = fight('P attaque P'); front(f).pa = 3; assert.equal(shape(play(f, [hit('k_feint'), hit()])), 'P effacé P');
  const h = fight('P P attaque', 'equipe'); h.P[1].pa = 4; play(h, [hit('b_daze', 0, 1), hit()]); assert.ok(h.seq.every((c) => c.side === 'P' || c.i !== 0)); assert.equal(h.plans[0].stance, null);
  const g = fight('P P'); g.E[0].hold = { k: 'garde', since: 0 }; const x = blows(play(g, [hit(), hit()]), 'P'); assert.equal(x[0].res, 'garde'); assert.equal(x[0].gain, 0); assert.equal(x[0].dmg, Math.round(blow1 * RULES.foeGuard));
  const e = fight('P P'); e.E[0].hold = { k: 'esquive', since: 0 }; assert.deepEqual(blows(play(e, [hit(), hit()]), 'P').map((b) => b.res), ['esquive', 'touche']);
  const w = fight('P'); w.E[0].ward = 2; assert.equal(blows(play(w, [hit()]), 'P')[0].dmg, Math.round(blow1 * (1 - RULES.ward)));
});

test('the team: any hero fills any place, whoever stands can be aimed at on both sides, the points are each one’s own', () => {
  const s = fight('P P P', 'equipe'), A = actions(look(s)); for (const by of [0, 1, 2]) for (const tgt of [0, 1, 2]) assert.ok(A.some((a) => a.k === 'coup' && a.by === by && a.tgt === tgt && a.move === 'attaque'), `${by} on ${tgt}`);
  const L = play(s, [hit('attaque', 0, 0), hit('attaque', 1, 1), hit('attaque', 2, 0)]); assert.deepEqual(blows(L, 'P').map((e) => [e.i, e.tgt, e.link]), [[0, 0, 0], [1, 1, 1], [0, 2, 2]], 'the chain goes from one to another');
  assert.deepEqual(s.P.map((p) => p.pa), [4, 3, 3], 'one point a blow; one for whoever did nothing');
  const K = fight('P P', 'equipe'); K.P[0].pa = K.P[1].pa = 4; assert.equal(refusal(give(look(K), hit('k_sunder')), hit('k_sunder')), 'deja'); assert.equal(refusal(look(K), hit('k_sunder', 0, 1)), 'arret', 'each one’s own skills');
  const seen = new Set(), at = new Set(); for (let seed = 1; seed <= 12; seed++) { const f = start('equipe', seed, 1); while (!f.over && f.count < 60) { for (const c of f.seq) if (c.side === 'E') { seen.add(c.i); at.add(c.tgt); } play(f, B.BOTS.repond(f)); } } assert.equal(seen.size, 3); assert.equal(at.size, 3);
});

test('a guard or a parry covers the whole team: the one who gives it takes the blow; a dodge is for one’s own; Ilse’s ward covers everyone', () => {
  const s = pfight('P elan>1 P', 'equipe'), hp = s.P.map((p) => p.hp), F = foresee(s, [{ k: 'parade', by: 2 }]); assert.equal(F.run.q[0].bonus, 'parade'); const L = play(s, [{ k: 'parade', by: 2 }, hit('attaque', 0, 1), hit()]);
  assert.deepEqual(evs(L, 'cover').map((e) => [e.i, e.who]), [[2, 1]]); assert.equal(blows(L, 'E')[0].tgt, 2); assert.deepEqual(s.P.map((p) => p.hp), hp); assert.equal(evs(play(pfight('P elan>1 P', 'equipe'), [{ k: 'parade', by: 1 }, hit(), hit()]), 'cover').length, 0); assert.deepEqual(evs(play(pfight('P attaque>1 P', 'equipe'), [{ k: 'garde', by: 2 }, hit()]), 'cover').map((e) => [e.i, e.who]), [[2, 1]]);
  const q = pfight('P attaque>1 P', 'equipe'); assert.equal(refusal(look(q), E), 'vise'); assert.equal(refusal(look(q), { k: 'esquive', by: 1 }), null);
  const free = blows(play(pfight('P elan P', 'equipe'), [hit()]), 'E')[0].dmg, w = pfight('P elan P', 'equipe'), W = play(w, [hit('m_aegis', 0, 2), hit()]); assert.ok(Math.abs(blows(W, 'E')[0].dmg - free * (1 - RULES.shield)) <= 1); assert.equal(shape(W), 'P elan P', 'and a great blow costs no action under it'); assert.ok(w.P.every((p) => p.ward === RULES.shieldFor - 1));
  assert.equal(blows(play(pfight('P b_crack P', 'equipe'), [hit('m_aegis', 0, 2), hit()]), 'E')[0].warded, true, 'nor does one go through it');
});

test('broken, a hero cannot act and the others can; knocked out, an action is lost and the others go on; alone, the opponents play', () => {
  const s = fight('P attaque P', 'equipe'); front(s).gauge = 99; const L = give(look(s), hit()); assert.ok(front(L.s).broken > 0); assert.equal(refusal(L, hit()), 'rupture'); assert.equal(refusal(L, hit('attaque', 0, 1)), null);
  const alone = fight('P attaque P'); front(alone).gauge = 99; const was = alone.round; play(alone, [hit()]); assert.ok(alone.round >= was + 2 || alone.over, 'the opponents play the next one alone'); assert.equal(alone.over || !look(alone).done, true);
  const k = fight('P attaque P', 'equipe'); front(k).hp = 1; assert.equal(shape(play(k, [hit()])), 'P attaque perdue'); assert.equal(k.over, 0); assert.equal(refusal(look(k), hit()), 'ko');
  const end = fight('P attaque'); front(end).hp = 1; play(end, [hit()]); assert.equal(end.over, -1); const win = fight('P attaque'); win.E[0].hp = 1; assert.equal(shape(play(win, [hit()])), 'P'); assert.equal(win.over, 1);
});

test('a doubtful blow: the page foresees only what is certain, never which of the two it is', () => {
  const of = (seq, given, scout) => { const L = foresee(pfight(seq, 'duel', scout), given); return blows(L, 'E')[0]; };
  for (const g of [hit(), G, Q]) { const strip = (L) => JSON.stringify([L.run.cells.map(({ move, ...c }) => ({ ...c, maybe: 0, ev: c.side === 'E' ? c.ev.map((e) => ({ ...e, move: 0, ways: e.ways && [...e.ways].sort() })) : c.ev })), L.run.lost, L.run.q.length]); assert.equal(strip(foresee(pfight('P elan|b_crack P', 'duel', 2), [g])), strip(foresee(pfight('P b_crack|elan P', 'duel', 2), [g])), 'the same whichever it is'); }
  const h = of('P P attaque|elan', [hit(), G]); assert.equal(h.res, 'garde', 'a guard holds either way'); const a = of('P P attaque|b_crack', [hit(), Q]); assert.equal(a.res, 'doute'); assert.deepEqual(a.ways, ['parade', 'touche']); assert.equal(of('P P attaque|elan', [hit(), Q]).res, 'parade', 'a parry stops either'); assert.equal(a.dmg, 0); assert.ok(a.top > 0);
  const u = of('P attaque|elan', [hit()]); assert.equal(u.res, 'touche'); assert.ok(u.dmg < u.top); assert.equal(foresee(pfight('P attaque|elan P'), [hit()]).run.lost, 0, 'an action that may be lost is not lost yet');
  assert.equal(shape(foresee(pfight('P elan|b_crack P'), [hit()])), 'P elan perdue', 'when both would cost it, it is');
  assert.equal(foresee(pfight('P P elan'), [hit(), Q]).done, false, 'a blow without doubt: its riposte is chosen beforehand'); assert.equal(foresee(pfight('P P elan|b_crack'), [hit(), Q]).done, true, 'a doubtful one: not before it is won');
});

test('a riposte nobody could foresee stops the exchange for its choice, then it goes on; one hoped for in vain, a place lost: the fight never stops for it', () => {
  const s = pfight('P elan|b_crack P', 'equipe'), L = play(s, [Q, hit()]); assert.equal(L.done, false); assert.ok(s.cur); assert.equal(s.count, 1); assert.equal(s.cur.q[0].bonus, 'parade');
  const F = look(s); assert.equal(F.run.cells.length, 2, 'what is played is played'); assert.equal(F.run.q.length, 2); const M = play(s, [hit('attaque', 0, 1), hit('attaque', 0, 2)]); assert.equal(s.cur, null); assert.equal(s.count, 1); assert.equal(shape(M), 'P elan parade P');
  const z = pfight('P b_crack|elan P', 'equipe'), Z = play(z, [Q, hit()]); assert.equal(Z.done, true); assert.equal(shape(Z), 'P b_crack perdue'); assert.deepEqual(cells(Z)[2].miss, hit(), 'the action meant for the place lost is kept for the page');
});

test('an opponent answers what it has just seen: a guard calls for what goes through, a dodge for what is quick, a parry for a super, nothing at all for what is heavy; the well known show it', () => {
  // the mood is read from what was really given
  const P = (given, seq) => { const R = []; for (let seed = 1; seed <= 300; seed++) { const s = start('duel', seed, 1), f = fight(seq); s.seq = f.seq; s.E[0].hold = null; s.plans = f.plans; s.charged = f.charged; s.E[0].habit = 1; front(s).pa = 4; play(s, given); if (s.cur) play(s, Array(look(s).run.q.filter((c) => c.side === 'P').length).fill(hit())); const c = s.seq.find((x) => x.side === 'E' && x.maybe?.[0] === 'elan' && x.maybe[1] === 'b_crack'); if (c) R.push([c.p, c.move]); } return R; };
  const g = P([G, hit()], 'P attaque P'), o = P([hit(), hit()], 'P attaque P'), d = P([E, hit()], 'P attaque P'), q = P([Q, hit(), hit()], 'P attaque P'); assert.ok(g.length > 100);
  assert.ok(g.every(([p]) => Math.abs(p - 1 / (1 + RULES.learn)) < 1e-9)); assert.ok(o.every(([p]) => p === 0.5), 'two heavy blows: as likely'); assert.ok(d.every(([p]) => p === 0.5)); assert.ok(q.length > 100 && q.every(([p]) => Math.abs(p - 1 / (1 + RULES.learn)) < 1e-9), 'a parry calls for a super');
  const f = g.filter(([, m]) => m === 'b_crack').length / g.length; assert.ok(Math.abs(f - RULES.learn / (1 + RULES.learn)) < 0.1, `${f}`);
  const c = { maybe: ['elan', 'b_crack'], p: 0.3 }; assert.equal(X.lean(start('duel', 1, 1), c), 'b_crack'); assert.equal(X.lean(start('duel', 1, 0), c), null);
});

test('the health of both sides, the operator’s « entre x1,2 - x1,5 environ »: the opponents’ against the heroes’, in the duel and in the 3 against 3', () => {
  for (const trial of ['duel', 'equipe']) { const s = start(trial, 1), k = sum(s.E.map((f) => f.max)) / sum(s.P.map((f) => f.max)); assert.ok(k >= 1.15 && k <= 1.5, `${trial}: ${k}`); }
});

test('a guard wears: a blow guarded, quick or heavy, fills the gauge twice as much as the same blow taken, a parry nothing; blow after blow it ends in a break, said before it comes', () => {
  const g = (seq, a) => { const s = pfight(seq); play(s, a); return front(s).gauge; }, taken = g('P attaque', [hit()]), held = g('P attaque', [G]); assert.equal(RULES.guardGauge, 2); assert.ok(Math.abs(held / taken - 2) < 1e-9); assert.ok(Math.abs(g('P elan', [G]) / g('P elan', [hit()]) - 2) < 1e-9); assert.equal(g('P elan', [Q, hit()]), 0);
  const s = pfight('P attaque attaque P'); front(s).gauge = 80; assert.ok(evs(foresee(s, [G]), 'state').some((e) => e.what === 'break' && e.side === 'P'));
  const r = (seq, gauge, a) => { const f = pfight(seq); front(f).gauge = gauge; return blows(foresee(f, a), 'E')[0].risk; }; assert.equal(r('P attaque|b_crack', 75, [hit()]), 'rupture'); assert.equal(r('P attaque|b_crack', 10, [hit()]), undefined);
  // the second blow counts what the first may have done; a K.O. that may come is said the same way
  const two = pfight('P attaque|b_crack attaque P'); front(two).gauge = 65; assert.equal(blows(foresee(two, [hit()]), 'E')[1].risk, 'rupture'); const ko = pfight('P attaque|b_crack P'); front(ko).hp = 200; assert.equal(blows(foresee(ko, [hit()]), 'E')[0].risk, 'ko');
});

test('every blow of an opponent has an answer: a guard, a dodge, or both', () => {
  for (const f of Object.values(FOES)) for (const h of f.habit) for (const x of [...h.seq.filter((q) => q !== 'P').flatMap((q) => q.split('/')), ...(h.charge ? [h.charge] : [])]) assert.ok(!(MOVES[x].pierce && MOVES[x].undodge), `${f.id}: ${x}`);
});

test('what the page foresees happens: every blow of its own as foreseen until a doubtful one, the damage within what was said; the same seed gives the same fight; a fork leaves its model alone', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 10; seed++) {
    const s = start(trial, seed, 1), log = [];
    while (!s.over && s.count < 120) {
      const g = B.BOTS.hasard(s), was = JSON.stringify(s), past = s.cur?.cells.length ?? 0, F = foresee(s, g); assert.equal(JSON.stringify(s), was); log.push(g); const R = play(s, g).run.cells, C = F.run.cells; R.slice(past).forEach((c, k) => { const b = C[past + k]?.ev.find((e) => e.type === 'blow'), said = (what) => b?.risk || C[past + k].ev.some(what); for (const e of c.side === 'E' && b ? c.ev : []) if (e.side === 'P' && (e.type === 'ko' || e.what === 'break')) assert.ok(said((x) => x.type === e.type && x.what === e.what), 'a K.O. or a break is never a surprise'); }); const d = C.findIndex((c, i) => i >= past && c.side === 'E' && c.maybe); assert.deepEqual(R.slice(0, d < 0 ? undefined : d), d < 0 ? C : C.slice(0, d));
      if (d >= 0 && !C[d].erased) { const f = C[d].ev.find((e) => e.type === 'blow'), r = R[d].ev.find((e) => e.type === 'blow'); assert.ok(r.dmg >= f.dmg && r.dmg <= f.top, `${f.dmg} ${r.dmg} ${f.top}`); assert.ok(f.ways.includes(r.res)); }
    }
    const z = start(trial, seed, 1); for (const g of log) play(z, g); assert.deepEqual(z.P, s.P); assert.deepEqual(z.E, s.E);
  }
});

test('nobody has watched them: a blow falls there and nothing more, the same whatever it is, whoever gives it and whoever it aims at', () => {
  const strip = (L) => JSON.stringify([L.run.cells.map((c) => (c.side === 'E' ? c.ev.filter((e) => e.type === 'blow').map((e) => [e.res, e.dmg, e.top, e.ways, e.gauge, e.hid, e.tgt]) : c.ev)), L.run.lost, L.run.q.length, L.done]);
  for (const g of [hit(), G, Q]) { const a = strip(foresee(pfight('P attaque P', 'equipe', 0), [g])); for (const seq of ['P b_crack|elan P', 'P t2@1>2 P', 'P m_cleave@1 P', 'P m_ironfall@2>1 P']) assert.equal(strip(foresee(pfight(seq, 'equipe', 0), [g])), a, seq); }
  const s = pfight('P b_crack|elan P', 'duel', 0), e = blows(foresee(s, [G]), 'E')[0]; assert.deepEqual([e.res, e.dmg, e.top, e.ways, e.hid], ['doute', 0, undefined, undefined, 'garde']); assert.equal(X.lean(s, { maybe: ['elan', 'b_crack'], p: 0.9 }), null);
  assert.equal(shape(play(s, [Q, hit()])), 'P b_crack perdue', 'the blow is the true one once it leaves'); assert.equal(refusal(look(pfight('P attaque>1 P', 'equipe', 0)), E), null, 'a dodge may be for nothing');
  assert.equal(shape(play(pfight('P elan P', 'duel', 0), [Q, hit()])), 'P elan', 'a parry nobody could foresee stops the exchange');
  for (let seed = 1; seed <= 25; seed++) for (const trial of ['duel', 'equipe']) { const f = start(trial, seed, 0); let n = 0; while (!f.over && n++ < 300) play(f, B.BOTS.repond(f)); assert.ok(f.over); }
});

test('nobody has watched them: no action tried on one or the other tells whose a blow is, nor who charges; tried on the only one there is, it does', () => {
  // two fights the player cannot tell apart: the same bodies, the blows given by others
  const strip = (L) => JSON.stringify([L.run.cells.map((c) => (c.side === 'E' ? [c.erased, c.ev.filter((e) => e.type === 'blow').map((e) => [e.res, e.hid])] : [c.lost, c.ev])), L.run.lost, L.run.q.map((c) => c.side), L.done, L.s.E.map((e) => [e.hp, e.broken, e.open])]);
  const make = (seq, charge) => { const s = fight(seq, 'equipe', 0); for (const i of [0, 1]) s.E[i].act = { move: 'attaque', start: 0, land: 60, tgt: 0 }; s.P.forEach((p) => { p.pa = 4; }); s.charged = charge; s.plans = charge.map((c) => ({ stance: null, charge: c })); return s; };
  for (const [a, b] of [[make('P attaque@0 P', [null, 'm_cleave', null]), make('P b_crack@1>2 P', ['m_cleave', null, null])], [make('P attaque@0 P attaque@1 P', [null, null, null]), make('P t2@1 P elan@0>1 P', [null, null, null])]]) {
    let n = 0; const go = (L, M, deep) => { assert.equal(strip(L), strip(M)); if (L.done || !deep) return; for (const x of actions(L)) { n++; go(give(L, x), give(M, x), deep - 1); } }; go(look(a), look(b), 2); assert.ok(n > 200, String(n));
  }
  const d = fight('P attaque P', 'duel', 0); front(d).pa = 4; assert.equal(shape(foresee(d, [hit('k_feint')])), 'P effacé'); const e = fight('P attaque@1 P', 'equipe', 0); e.E[2].act = e.E[1].act; e.P[0].pa = 4; assert.equal(shape(foresee(e, [hit('k_feint', 1)])), 'P attaque', 'not said');
  const z = fight('P P attaque@1 P', 'equipe', 0); z.E[2].act = z.E[1].act; z.P[0].pa = 4; const R = play(z, [hit('k_feint', 1), G, hit()]); assert.equal(shape(R), 'P P effacé P', 'and a guard given for it is given for nothing, never lost'); assert.equal(evs(R, 'gain').length, 0);
});

test('opponents nobody has watched are read after five exchanges: from then on the two blows each may give are shown, once, in this fight only; the others never change', () => {
  assert.equal(RULES.read, 5); assert.ok(D.SCOUTS[0].what.includes(`${RULES.read} échanges`));
  for (const trial of ['duel', 'equipe']) { let seen = 0; for (let seed = 1; seed <= 12; seed++) for (const scout of [0, 1, 2]) {
    const s = start(trial, seed, scout); while (!s.over && s.count < 120) { play(s, B.BOTS.lecteur(s)); if (s.over || s.cur) continue; assert.equal(s.scout, scout || (s.count >= 5 ? 1 : 0)); if (!scout && s.count >= 5 && s.seq.some((c) => c.maybe)) seen++; }
    assert.equal(s.log.filter((e) => e.type === 'read').length, !scout && s.count > 5 ? 1 : s.log.filter((e) => e.type === 'read').length && !scout ? 1 : 0); assert.equal(start(trial, seed, scout).scout, scout);
  } assert.ok(seen > 20, String(seen)); }
});

test('well known: no doubt is left, the page foresees the whole exchange and nothing ever stops it; the same blows as for whoever only watched them', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 12; seed++) {
    const s = start(trial, seed, 2), w = start(trial, seed, 1); assert.deepEqual(s.seq.map((c) => [c.side, c.move, c.tgt]), w.seq.map((c) => [c.side, c.move, c.tgt]));
    while (!s.over && s.count < 120) { assert.ok(s.seq.every((c) => !c.maybe)); const g = B.BOTS.repond(s), F = foresee(s, g).run.cells; assert.deepEqual(play(s, g).run.cells, F); assert.equal(s.cur, null); }
  }
});

test('the preparation: four places a hero, their own skills or cares as the player likes; what is brought is what the fight offers', () => {
  const kits = (kit) => ({ ren: { kit } }), can = (kit, who = 'ren') => D.fits(who, { kit });
  assert.equal(D.PLACES_KIT, 4); assert.equal(D.SOINS.length, 4); assert.equal(D.OBJETS.length, 4); assert.ok(D.SOINS.every((m) => MOVES[m].care)); assert.ok(D.OBJETS.every((m) => MOVES[m].care && X.isItem(m) && MOVES[m].cost === 0));
  for (const [id, g] of Object.entries(D.basic())) assert.ok(D.fits(id, g), id); assert.notEqual(D.basic().ren, D.basic().ren);
  assert.ok(can(['k_sunder', 'q_remedy', 'c_brink'])); assert.ok(can([])); assert.ok(can([...D.SOINS]), 'nothing but cares: the player decides'); assert.ok(!can(['k_sunder', 'k_feint', 't3', 't4', 'q_remedy']), 'five skills'); assert.ok(!can(['t3', 't3'])); assert.ok(!can(['m_aegis']), 'another hero’s'); assert.ok(!can(['baume']), 'an item takes no place: it is in the bag'); assert.ok(can(['m_aegis'], 'ilse'));
  const s = start('duel', 3, 1, kits(['t4', 'q_remedy'])); assert.deepEqual(X.kitOf(front(s)), ['attaque', 't4', 'q_remedy']); assert.throws(() => start('duel', 3, 1, kits(['m_aegis'])));
  const back = start('duel', 3, 1, D.basic()), none = start('duel', 3, 1); for (let i = 0; i < 6 && !back.over; i++) { play(back, B.BOTS.repond(back)); play(none, B.BOTS.repond(none)); } assert.deepEqual(back.P, none.P);
});

test('each care and each item does what its card says, for whom it says, at the moment of its place; the blow that follows still lands', () => {
  const ALL = { ren: { kit: ['k_sunder', 't3', 'q_remedy', 'c_brink'] }, orla: { kit: ['k_cry', 'm_prayer', 'n_wind'] }, ilse: { kit: ['m_aegis', 'q_remedy'] } };
  const team = (seq, load = ALL) => { const s = fight(seq, 'equipe'), z = start('equipe', 1, 1, load); s.P.forEach((p, i) => { p.def = z.P[i].def; p.pa = 4; p.hp = Math.round(p.max / 2); }); return s; };
  const one = (seq, a, more = []) => { const s = team(seq); const was = s.P.map((p) => p.hp), L = play(s, [a, ...more]); return { s, L, up: s.P.map((p, i) => p.hp - was[i]), C: evs(L, 'care') }; };
  let r = one('P', hit('q_remedy', 1)); assert.deepEqual(r.up, [0, Math.round(r.s.P[1].max * 0.25), 0]); assert.equal(r.s.P[0].pa, 1); assert.ok(RULES.low > 0.3 && RULES.low < 0.4);
  r = one('P', hit('c_brink')); assert.deepEqual(r.up, [Math.round(r.s.P[0].max * 0.12), 0, 0]); { const s = team('P'); s.P[0].hp = 100; play(s, [hit('c_brink')]); assert.equal(s.P[0].hp, 100 + Math.round(s.P[0].max * 0.4)); }
  { const s = team('P'), was = s.P.map((p) => p.hp); play(s, [hit('m_prayer', 1, 1)]); const step = s.P.map((p, i) => p.hp - was[i]); step.forEach((x, i) => assert.equal(x, Math.round(s.P[i].max * MOVES.m_prayer.care.regen))); assert.deepEqual(s.P.map((p) => p.regen?.n), [2, 2, 2]); }
  { const s = team('P'); s.P[2].gauge = 90; s.P[2].gaugeAt = s.t; const L = play(s, [hit('n_wind', 2, 1)]); assert.ok(X.gaugeOf(s, s.P[2]) <= 20); assert.equal(evs(L, 'care')[0].by, 1); }
  { const s = team('P P'); s.P[2].broken = 2; s.P[2].gauge = 0; const L = play(s, [hit('sels', 2, 1), hit('attaque', 0, 2)]); assert.equal(s.P[2].broken, 0, 'on their feet again'); assert.equal(blows(L, 'P').length, 1, 'and able to act at once'); assert.equal(s.bag.sels, D.TRIALS.equipe.bag.sels - 1); }
  { const s = team('P'); s.P[1].pa = 1; s.P[0].def = { ...s.P[0].def }; play(s, [hit('fiole', 1)]); assert.equal(s.P[1].pa, 4, 'all of them'); assert.equal(s.P[0].pa, 4, 'an item costs no point'); }
  const dmg = (first) => { const s = team('P P'); return blows(play(s, [first, hit('attaque', 0, 0)]), 'P')[0].dmg; }, plain = dmg(hit('m_aegis', 0, 2)); assert.ok(Math.abs(dmg(hit('k_cry', 1, 1)) / plain - 1.25) < 0.05); assert.ok(Math.abs(dmg(hit('huile', 0, 2)) / plain - 2) < 0.08); assert.ok(Math.abs(dmg(hit('huile', 1, 2)) / plain - 1) < 0.02, 'only for whom it is given');
  // the place of a care is no guard: the great blow that follows lands in full, and takes more than it gave
  r = one('P m_cleave', hit('q_remedy', 0)); assert.ok(r.up[0] < 0, String(r.up)); assert.equal(blows(r.L, 'E')[0].res, 'touche');
});

test('an item is counted, a care that would change nothing is refused and says why; nothing brings back a hero out of the fight', () => {
  const s = fight('P P P'), p = front(s); assert.equal(refusal(look(s), hit('baume')), 'inutile'); p.hp = 300; assert.equal(refusal(look(s), hit('baume')), null);
  play(s, [hit('baume'), hit(), hit()]); assert.equal(s.bag.baume, D.TRIALS.duel.bag.baume - 1); s.bag = { ...s.bag, baume: 1 }; s.cur = null; s.seq = [{ side: 'P', n: 0 }]; p.hp = 200; play(s, [hit('baume')]); assert.equal(s.bag.baume, 0); s.cur = null; s.seq = [{ side: 'P', n: 0 }]; p.hp = 200; assert.equal(refusal(look(s), hit('baume')), 'vide');
  const t = fight('P', 'equipe'); t.P[2].def = { ...t.P[2].def, kit: ['q_remedy'] }; t.P[2].pa = 4; t.P[1].hp = 0; assert.equal(refusal(look(t), hit('q_remedy', 1, 2)), 'cible'); t.P[1].hp = 100; assert.equal(refusal(look(t), hit('q_remedy', 1, 2)), null); t.P[2].broken = 1; assert.equal(refusal(look(t), hit('q_remedy', 1, 2)), 'rupture', 'never in a break');
  // whoever is not watched: after a blow, nothing is sure, and nothing is said
  const d = fight('P attaque P', 'duel', 0); assert.equal(refusal(look(d), hit('baume')), 'inutile'); assert.equal(refusal(give(look(d), hit()), hit('baume')), null);
});

test('the bag is everyone’s: any hero takes any of its items, what one takes the others no longer have, and trying an exchange takes nothing', () => {
  for (const id of ['duel', 'equipe']) assert.deepEqual(D.TRIALS[id].bag, { baume: 1, fiole: 1, sels: 1, huile: 1 }, 'one of each, once');
  // used once, each is worth more than any care one can cast again and again; no care in the kits advised
  const hp = (m) => MOVES[m].care.hp ?? 0; assert.ok(D.SOINS.every((m) => hp(m) < hp('baume'))); assert.equal(MOVES.fiole.care.pa, RULES.paMax); assert.ok(MOVES.sels.care.gauge >= RULES.gauge && MOVES.sels.care.raise && hp('sels') > 0); assert.ok(MOVES.huile.care.boost > MOVES.k_cry.care.boost);
  for (const g of Object.values(D.basic())) assert.ok(!g.kit.some((m) => D.SOINS.includes(m)));
  const s = pfight('P P P', 'equipe'); s.P.forEach((p) => { p.hp = 300; p.pa = 1; }); s.P[1].gauge = 50; const n = { ...s.bag };
  for (const by of [0, 1, 2]) for (const m of D.OBJETS) assert.equal(refusal(look(s), hit(m, 1, by)), null, `${m} ${by}`);
  const F = foresee(s, [hit('baume', 1, 0), hit('sels', 1, 1), hit('fiole', 0, 2)]); assert.equal(F.s.bag.baume, 0); assert.deepEqual(s.bag, n); const L = give(look(s), hit('baume', 1, 0)); assert.equal(refusal(L, hit('baume', 0, 2)), 'vide'); assert.equal(refusal(L, hit('baume', 2, 0)), 'deja');
  play(s, [hit('baume', 1, 0), hit('sels', 1, 1), hit('fiole', 0, 2)]); assert.deepEqual(s.bag, { baume: 0, fiole: 0, sels: 0, huile: 1 }); assert.deepEqual(D.TRIALS.equipe.bag, n, 'the next fight has its own');
});

test('the great blow announced an exchange before takes 70 % of the health of whoever it reaches, a guard lets a quarter of it through, a parry never answers it, nothing given back is worth as much', () => {
  for (const [m, by] of [['m_cleave', 1], ['m_ironfall', 2]]) for (const i of [0, 1, 2]) {
    const s = pfight(`P ${m}@${by}>${i}`, 'equipe'), max = s.P[i].max, L = play(s, [hit()]); assert.equal(blows(L, 'E')[0].dmg, Math.round(max * 0.7)); assert.equal(s.P[i].hp, max - Math.round(max * 0.7));
    const z = pfight(`P ${m}@${by}>${i}`, 'equipe'), R = play(z, [{ k: 'garde', by: i }]), e = blows(R, 'E')[0]; assert.equal(e.res, 'garde'); assert.equal(e.dmg, Math.round(max * 0.7 * RULES.guardGreat)); assert.ok(e.dmg < max * 0.2 && z.P[i].broken === 0); assert.equal(refusal(look(pfight(`P ${m}@${by}>${i}`, 'equipe')), { k: 'parade', by: i }), 'impare');
    const k = pfight(`P ${m}@${by}>${i}`, 'equipe'); k.P[i].hp = Math.round(max * 0.6); play(k, [hit('attaque', 0, (i + 1) % 3)]); assert.equal(k.P[i].hp, 0, 'and knocks out whoever is already hurt');
  }
  for (const c of Object.values(MOVES).filter((m) => m.care?.hp)) assert.ok(Math.max(c.care.hp, c.care.low ?? 0) < 0.7, c.id);
  for (const id of ['rhosk', 'marek']) for (const st of FOES[id].habit) if (st.charge) assert.ok(MOVES[st.charge].crush, id);
});

test('any equipment: no fight without an end, no value out of its bounds, every place can be filled, the same choices give the same fight', () => {
  let r = 77; const d = (n) => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) >>> 9) % n;
  for (let k = 0; k < 240; k++) {
    const load = Object.fromEntries(['ren', 'orla', 'ilse'].map((h) => { const all = [...HEROES[h].own, ...D.SOINS], kit = []; for (let n = d(5); n > 0; n--) kit.push(all.splice(d(all.length), 1)[0]); return [h, { kit }]; }));
    const trial = k % 2 ? 'duel' : 'equipe', bot = ['hasard', 'soigne', 'flou', 'garde'][d(4)], s = start(trial, 1 + d(99999), d(3), load), z = start(trial, s.seed, s.scout, load), tag = `${trial} ${s.seed} ${bot} ${JSON.stringify(load)}`; s.log = null;
    while (!s.over) {
      assert.ok(s.count < 400, tag); const g = B.BOTS[bot](s); play(s, g); play(z, g);
      for (const f of [...s.P, ...s.E]) { assert.ok(Number.isInteger(f.hp) && f.hp >= 0 && f.hp <= f.max, tag); assert.ok(Number.isInteger(f.pa) && f.pa >= 0 && f.pa <= RULES.paMax, tag); assert.ok(f.gauge >= 0 && f.gauge < RULES.gauge, tag); } for (const n of Object.values(s.bag)) assert.ok(n >= 0, tag);
    }
    assert.deepEqual([z.P, z.E, z.over], [s.P, s.E, s.over], tag);
  }
});

test('nothing but cares is allowed and does not pay: it never beats a mixed equipment, and caring without end never wins', () => {
  const kits = { ren: { kit: ['t3', 't4', 'q_remedy', 'c_brink'] }, orla: { kit: ['c_topple', 'b_daze', 'm_prayer', 'q_remedy'] }, ilse: { kit: ['m_aegis', 'm_smite', 'q_remedy', 'm_prayer'] } };
  const win = (trial, bot, load, n) => { let w = 0; for (let i = 0; i < n; i++) w += B.playOut(start(trial, 401 + i, 1, load), B.BOTS[bot]).win ? 1 : 0; return w / n; };
  for (const load of [null, kits]) for (const trial of ['duel', 'equipe']) assert.ok(win(trial, 'soigne', load, 12) <= 0.09, trial);
  const full = Object.fromEntries(['ren', 'orla', 'ilse'].map((h) => [h, { kit: [...D.SOINS] }])); assert.equal(win('duel', 'soigne', full, 15) + win('equipe', 'soigne', full, 10), 0);
  const f = win('duel', 'flou', full, 60), x = win('duel', 'flou', { ren: { kit: ['k_feint', 't4', 'q_remedy', 'n_wind'] } }, 60); assert.ok(f + 0.1 < x, `only cares ${f}, mixed ${x}`);
  const a = win('duel', 'flou', { ren: { kit: ['k_sunder', 'k_feint', 't3', 't4'] } }, 40), b = win('duel', 'flou', { ren: { kit: ['k_sunder', 'k_feint', 't4', 'c_brink'] } }, 40); assert.ok(Math.abs(a - b) < 0.3, `${a} ${b}`);
});

test('knowing the opponents is worth it: the same player wins more often watched than unknown, and more again well known', () => {
  const wins = (scout) => { let n = 0; for (let seed = 1; seed <= 150; seed++) n += B.playOut(start('duel', seed, scout), B.BOTS.flou).win ? 1 : 0; return n / 150; }, [a, b, c] = [0, 1, 2].map(wins); assert.ok(a + 0.1 < b && b + 0.05 < c, `${a} ${b} ${c}`);
});

test('simulated players: the simple ways lose, answering what comes wins some, thinking nearly always; a duel is not over in a few exchanges', () => {
  const run = (bot, n, trial = 'duel') => { const R = Array.from({ length: n }, (_, i) => B.playOut(start(trial, 301 + i, 1), bot)); return { win: R.filter((r) => r.win).length / n, n: R.reduce((u, r) => u + r.n, 0) / n }; };
  for (const trial of ['duel', 'equipe']) for (const k of ['hasard', 'martele', 'garde', 'competences']) assert.ok(run(B.BOTS[k], 15, trial).win <= 0.07, `${trial}, ${k}`);
  const r = run(B.BOTS.repond, 20); assert.ok(r.win > 0.15 && r.win < 0.9, `répond ${r.win}`);
  const t = run(B.thinker({ n: 3, deep: 2, wide: 6 }), 10); assert.ok(t.win >= 0.6, `réfléchi ${t.win}`); assert.ok(t.n > 9 && t.n < 24, `${t.n} exchanges`);
});

test('the words: nothing genders the player, nothing is left of the first rules', async () => {
  const fs = await import('node:fs'), src = ['texts', 'hud', 'main', 'data'].map((f) => fs.readFileSync(new URL(`../maquettes/combat-tactique/${f}.ts`, import.meta.url), 'utf8')).join('\n');
  for (const h of Object.values(W.HINTS)) assert.ok(h.length <= 100, h); for (const w of Object.values(W.WHY_SHORT)) assert.ok(w.length <= 14, w);
  assert.doesNotMatch(src, /Ligne de temps|regles=|Tu es (prêt|blessé|battu)[^e]/); assert.equal(fs.existsSync(new URL('../maquettes/combat-tactique/chain.ts', import.meta.url)), false);
  assert.ok(actions(look(fight('P'))).length > 1); assert.ok(fork);
});

test('TM25: three against one, a boss: longer exchanges with several blows, a change of habit once at half its health, no new rule, won by who thinks', () => {
  const T = D.TRIALS.boss, F = D.FOES.boss; assert.deepEqual([T.heroes.length, T.foes.length], [3, 1]); assert.ok(F.rage.every((r) => !r.stance), 'enraged, it covers itself no more');
  for (let seed = 1; seed <= 20; seed++) for (const scout of [0, 1, 2]) {
    const s = start('boss', seed, scout); let rages = 0, n = 0, most = 0;
    while (!s.over && n++ < 200) { assert.ok(s.seq.length <= 7 && s.seq.filter((c) => c.side === 'E').length <= 3 && s.seq.some((c) => c.side === 'P')); most = Math.max(most, s.seq.filter((c) => c.side === 'E').length); play(s, B.BOTS.flou(s)); assert.equal(s.E[0].mad, s.E[0].mad && s.E[0].hp <= s.E[0].max / 2); }
    rages = s.log.filter((e) => e.type === 'state' && e.what === 'rage').length; assert.ok(s.over); assert.ok(most >= 2); assert.ok(rages <= 1); if (s.over > 0 && s.log.filter((e) => e.type === 'blow' && e.side === 'P').at(-1).dmg < s.E[0].max / 2) assert.equal(rages, 1);
  }
  const win = (bot, n) => Array.from({ length: n }, (_, i) => B.playOut(start('boss', 501 + i, 1), B.BOTS[bot]).win).filter(Boolean).length / n;
  const [a, b, c] = [win('martele', 15), win('garde', 15), win('repond', 40)]; assert.ok(a <= 0.07 && b <= 0.07 && c >= 0.6 && c <= 0.95, `${a} ${b} ${c}`);
});
