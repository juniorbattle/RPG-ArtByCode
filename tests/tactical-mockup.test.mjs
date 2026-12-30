// The tactical fight's mock-up (journal Passes TM7 to TM9, briefs/combat-tactique.md § 9): the exchange as a sequence of places of varying length and order, on hand-made situations, and simulated
// players on whole fights.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const D = await load('/maquettes/combat-tactique/data.ts'), X = await load('/maquettes/combat-tactique/rules.ts'), B = await load('/maquettes/combat-tactique/bots.ts'), W = await load('/maquettes/combat-tactique/texts.ts');
const { MOVES, HEROES, FOES } = D, { RULES, start, look, give, play, actions, refusal, foresee, front, fork } = X;
/** a fight whose exchange to come is written: « P » a place of the player's, « attaque » a blow of the first opponent, « elan@1 » of the second */
function fight(seq, trial = 'duel', scout = 2) {
  const s = start(trial, 1, scout); s.log = [];
  s.seq = seq.split(' ').map((x) => (x === 'P' ? { side: 'P' } : { side: 'E', i: Number(x.split('@')[1] ?? 0), move: x.split('@')[0] }));
  s.E.forEach((e) => { e.hold = null; e.ward = 0; e.act = null; }); s.plans = s.E.map(() => ({ stance: null, charge: null })); s.charged = s.E.map(() => null); return s;
}
const hit = (move = 'attaque', tgt = 0) => ({ k: 'coup', move, tgt }), G = { k: 'garde' }, E = { k: 'esquive' };
const cells = (L) => L.run.cells, evs = (L, type) => L.run.cells.flatMap((c) => c.ev).filter((e) => e.type === type), blows = (L, side) => evs(L, 'blow').filter((e) => e.side === side);
const shape = (L) => cells(L).map((c) => (c.side === 'P' ? (c.lost ? 'perdue' : c.bonus ?? 'P') : c.erased ? 'effacé' : c.move)).join(' ');
const every = function* (seeds = 12) { for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= seeds; seed++) yield start(trial, seed, seed % 3); };

test('every skill is the game’s, by its name and its price', async () => {
  const { AUTO_PRICE } = await load('/src/combat/autoData.ts'), fr = await load('/src/narrative/text/fr-texts.ts');
  const table = Object.values(fr).find((v) => v && typeof v === 'object' && 'skill.c_topple' in v);
  for (const m of Object.values(MOVES)) {
    if (m.rank === 'base' || m.id === '?') continue;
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
  for (const s of every(20)) while (!s.over && s.count < 120) { const f = s.seq.map((c) => c.side).join(''); if (f === last) twice++; last = f; const g = B.BOTS.repond(s); seen[g.length] = (seen[g.length] ?? 0) + 1; play(s, g); }
  const all = Object.values(seen).reduce((a, b) => a + b, 0); for (const k of [2, 3, 4]) assert.ok(seen[k] / all > 0.05, `${k} actions: ${seen[k]} of ${all}`); assert.ok(twice / all < 0.5, 'two exchanges in a row rarely read the same');
});

test('an exchange always starts with the player, holds two blows at most, one heavy at most, whatever the number of opponents', () => {
  for (const s of every()) while (!s.over && s.count < 120) {
    const e = s.seq.filter((c) => c.side === 'E'); assert.equal(s.seq[0].side, 'P'); assert.ok(e.length <= 2 && e.filter((c) => MOVES[c.move].weight === 'lourd').length <= 1, JSON.stringify(s.seq));
    for (const c of e) assert.ok(s.E[c.i].hp > 0 && s.E[c.i].broken <= 0 && !['garde', 'esquive'].includes(s.plans[c.i].stance) || s.E[c.i].hp > 0, 'a blow has an author who stands');
    play(s, B.BOTS.hasard(s));
  }
});

test('the player fills the places one by one; nothing is played before the last, nor without the player', () => {
  const s = fight('P P attaque'), hp = s.E[0].hp; let L = look(s); assert.equal(L.done, false);
  L = give(L, hit()); assert.equal(L.done, false); assert.equal(s.E[0].hp, hp, 'the fight has not moved'); assert.throws(() => play(s, [hit()]), /place/);
  L = give(L, hit()); assert.equal(L.done, true); const P = play(s, [hit(), hit()]); assert.equal(shape(P), 'P P attaque'); assert.equal(s.count, 1); assert.ok(s.E[0].hp < hp);
  assert.equal(blows(P, 'P').length, 2);
});

test('the blows that follow one another hit harder and harder, up to three steps; a blow taken cuts the chain', () => {
  const D1 = blows(play(fight('P P P'), [hit(), hit(), hit()]), 'P').map((e) => e.dmg), b = MOVES.attaque.dmg; assert.deepEqual(D1, [b, Math.round(b * 1.25), Math.round(b * 1.5)]);
  const s = fight('P P P'); s.seq.push({ side: 'P' }, { side: 'P' }); assert.deepEqual(blows(play(s, Array(5).fill(hit())), 'P').map((e) => e.link), [0, 1, 2, 3, 4]); assert.equal(RULES.linkMax, 3);
  const cut = blows(play(fight('P attaque P'), [hit(), hit()]), 'P'); assert.deepEqual(cut.map((e) => e.link), [0, 0]);
  // a dodge keeps it: nothing was taken
  const t = fight('P P attaque P'); front(t).pa = 4; assert.deepEqual(blows(play(t, [hit(), E, hit()]), 'P').map((e) => e.link), [0, 1]);
});

test('a parry gives a riposte: one more action, at once, on an opponent open for two blows', () => {
  const s = fight('P P elan'), L = foresee(s, [hit(), G]); assert.equal(L.done, false, 'a place more to fill'); assert.equal(L.run.q[0].bonus, 'parade');
  const hp = front(s).hp, P = play(s, [hit(), G, hit()]); assert.equal(shape(P), 'P P elan parade'); assert.equal(front(s).hp, hp); assert.equal(s.parries, 1);
  const last = blows(P, 'P').at(-1); assert.ok(last.crit && last.link === 1); assert.equal(s.E[0].open, 1);
  // a quick blow guarded is no parry; one that goes through is not stopped
  assert.equal(shape(play(fight('P P attaque'), [hit(), G])), 'P P attaque'); const c = fight('P P b_crack'); assert.equal(blows(play(c, [hit(), G]), 'E')[0].res, 'touche');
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
  const u = fight('P m_cleave'); front(u).pa = 2; assert.equal(blows(play(u, [E]), 'E')[0].res, 'touche', 'what cannot be dodged');
  const free = blows(play(fight('P attaque'), [hit()]), 'E')[0].dmg, held = blows(play(fight('P attaque'), [G]), 'E')[0].dmg; assert.equal(held, Math.round(free * (1 - HEROES.ren.cut)));
});

test('the points: two to start, one a plain blow that lands, one more on a critical hit, four at most, one at least at the start of an exchange', () => {
  const s = fight('P P'); assert.equal(front(s).pa, 2); s.E[0].open = 1; play(s, [hit(), hit()]); assert.equal(front(s).pa, 4);
  const L = look(fight('P P')); assert.equal(refusal(L, hit('k_feint')), 'pa'); assert.equal(refusal(give(L, hit()), hit('k_feint')), null, 'the first one’s point counts'); assert.throws(() => foresee(fight('P'), [hit('t4')]), /pa/);
  const z = fight('P P attaque'); front(z).pa = 0; play(z, [hit(), G]); assert.equal(front(z).pa, 1); const n = fight('P attaque'); front(n).pa = 1; play(n, [G]); assert.equal(front(n).pa, RULES.floor);
  const twice = fight('P P'); front(twice).pa = 4; assert.equal(refusal(give(look(twice), hit('k_sunder')), hit('k_sunder')), 'deja');
});

test('opening, erasing, holding still; an opponent on guard, dodging, warded', () => {
  const o = fight('P P'); assert.ok(blows(play(o, [hit('k_sunder'), hit()]), 'P')[1].crit);
  const f = fight('P attaque P'); front(f).pa = 3; assert.equal(shape(play(f, [hit('k_feint'), hit()])), 'P effacé P');
  const h = fight('P P attaque', 'equipe'); h.front = 1; h.P[1].pa = 4; play(h, [hit('b_daze'), hit()]); assert.ok(h.seq.every((c) => c.side === 'P' || c.i !== 0)); assert.equal(h.plans[0].stance, null);
  const g = fight('P P'); g.E[0].hold = { k: 'garde', since: 0 }; const x = blows(play(g, [hit(), hit()]), 'P'); assert.equal(x[0].res, 'garde'); assert.equal(x[0].gain, 0); assert.equal(x[0].dmg, Math.round(MOVES.attaque.dmg * RULES.foeGuard));
  const e = fight('P P'); e.E[0].hold = { k: 'esquive', since: 0 }; assert.deepEqual(blows(play(e, [hit(), hit()]), 'P').map((b) => b.res), ['esquive', 'touche']);
  const w = fight('P'); w.E[0].ward = 2; assert.equal(blows(play(w, [hit()]), 'P')[0].dmg, Math.round(MOVES.attaque.dmg * (1 - RULES.ward)));
});

test('the team: an ally who comes in strikes after a blow that landed, else takes the guard; a call strikes from the reserve; one act of the team, then a wait', () => {
  const s = fight('P P attaque', 'equipe'), P = play(s, [hit(), { k: 'relais', to: 1 }]); assert.equal(s.front, 1); assert.equal(blows(P, 'P')[1].i, 1); assert.equal(blows(P, 'P')[1].link, 1, 'she takes the chain up');
  assert.equal(refusal(look(s), { k: 'relais', to: 0 }), 'attente');
  const g = fight('P elan P', 'equipe'); assert.equal(X.entry(look(g)), 'garde'); const Q = play(g, [{ k: 'relais', to: 2 }, hit(), hit()]); assert.equal(blows(Q, 'E')[0].res, 'parade'); assert.equal(shape(Q), 'P elan parade P');
  const c = fight('P', 'equipe'); play(c, [{ k: 'appel', to: 1, tgt: 0 }]); assert.equal(c.front, 0); assert.equal(c.P[1].pa, 1); assert.equal(c.E[0].open, 2);
});

test('broken, the one in front can only be relieved; knocked out, the healthiest takes the place and loses an action; the last one ends the fight', () => {
  const s = fight('P attaque P', 'equipe'); front(s).gauge = 99; const L = give(look(s), hit()); assert.ok(front(L.s).broken > 0); assert.equal(refusal(L, hit()), 'rupture'); assert.equal(refusal(L, { k: 'relais', to: 2 }), null);
  const alone = fight('P attaque P'); front(alone).gauge = 99; const was = alone.round; play(alone, [hit()]); assert.ok(alone.round >= was + 2 || alone.over, 'the opponents play the next one alone'); assert.equal(alone.over || !look(alone).done, true);
  const k = fight('P attaque P', 'equipe'); front(k).hp = 1; assert.equal(shape(play(k, [hit()])), 'P attaque perdue'); assert.equal(k.front, 2);
  const end = fight('P attaque'); front(end).hp = 1; play(end, [hit()]); assert.equal(end.over, -1); const win = fight('P attaque'); win.E[0].hp = 1; assert.equal(shape(play(win, [hit()])), 'P'); assert.equal(win.over, 1);
});

test('what the page foresees is what happens, once the opponents are watched; the same seed gives the same fight; a fork leaves its model alone', () => {
  for (const trial of ['duel', 'equipe']) for (let seed = 1; seed <= 10; seed++) {
    const s = start(trial, seed, 1), log = [];
    while (!s.over && s.count < 120) { const g = B.BOTS.hasard(s), was = JSON.stringify(s), F = foresee(s, g); assert.equal(JSON.stringify(s), was); log.push(g); assert.deepEqual(play(s, g).run.cells, F.run.cells); }
    const z = start(trial, seed, 1); for (const g of log) play(z, g); assert.deepEqual(z.P, s.P); assert.deepEqual(z.E, s.E);
  }
});

test('unknown opponents: a heavy blow keeps its name, its damage and what stops it; a surprise never stops the fight', () => {
  const s = fight('P b_crack P', 'duel', 0), F = foresee(s, [G]); assert.equal(cells(F)[1].move, D.UNKNOWN); assert.equal(blows(F, 'E')[0].res, 'parade'); assert.deepEqual(X.seen(s, 0, 'b_crack'), { move: null, heavy: true, guard: null, dodge: null, dmg: null });
  assert.equal(shape(play(s, [G, hit(), hit()])), 'P b_crack perdue', 'it went through: the riposte hoped for is lost');
  assert.equal(X.seen(fight('P', 'duel', 1), 0, 'b_crack').guard, false); assert.equal(X.seen(fight('P', 'duel', 1), 0, 'b_crack').dmg, null); assert.ok(X.seen(fight('P'), 0, 'b_crack').dmg > 0);
  for (let seed = 1; seed <= 25; seed++) for (const trial of ['duel', 'equipe']) { const f = start(trial, seed, 0); while (!f.over && f.count < 150) play(f, B.BOTS.repond(f)); assert.ok(f.over); }
});

test('simulated players: the simple ways lose, answering what comes wins some, thinking nearly always; a duel is not over in a few exchanges', () => {
  const run = (bot, n, trial = 'duel') => { const R = Array.from({ length: n }, (_, i) => B.playOut(start(trial, 301 + i, 1), bot)); return { win: R.filter((r) => r.win).length / n, n: R.reduce((u, r) => u + r.n, 0) / n }; };
  for (const trial of ['duel', 'equipe']) for (const k of ['hasard', 'martele', 'garde', 'competences']) assert.ok(run(B.BOTS[k], 15, trial).win <= 0.07, `${trial}, ${k}`);
  const r = run(B.BOTS.repond, 20); assert.ok(r.win > 0.15 && r.win < 0.9, `répond ${r.win}`);
  const t = run(B.thinker({ n: 3, deep: 2, wide: 6 }), 10); assert.ok(t.win >= 0.8, `réfléchi ${t.win}`); assert.ok(t.n > 13 && t.n < 32, `${t.n} exchanges`);
});

test('the words: nothing genders the player, nothing is left of the first rules', async () => {
  const fs = await import('node:fs'), src = ['texts', 'hud', 'main', 'data'].map((f) => fs.readFileSync(new URL(`../maquettes/combat-tactique/${f}.ts`, import.meta.url), 'utf8')).join('\n');
  for (const h of Object.values(W.HINTS)) assert.ok(h.length <= 100, h); for (const w of Object.values(W.WHY_SHORT)) assert.ok(w.length <= 14, w);
  assert.doesNotMatch(src, /Ligne de temps|regles=|Tu es (prêt|blessé|battu)[^e]/); assert.equal(fs.existsSync(new URL('../maquettes/combat-tactique/chain.ts', import.meta.url)), false);
  assert.ok(actions(look(fight('P'))).length > 1); assert.ok(fork);
});
