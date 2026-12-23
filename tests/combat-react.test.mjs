// The player's reactions (lot L2 of the consolidated combat, briefs/combat-atb-pa.md §§ 3 bis, 4, 5, 6, 14.2, 16.4, journal Passe CC12): the guard (1 AP) and the dodge (2 AP) against the skill the opponent
// charges, a guard pressed in the last 0.4 s of its charge a parry. Each rule against an oracle written from the decisions on hand-made fighters, never read from the code it checks; the duel with no
// press identical to the duel of lot L1 bis, the lines before a press unchanged by it (the arena replays the duel from the press), the replay, the HUD's reading, the lab's modelled hands, the words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const ST = await load('/src/combat/stats.ts');
const AV = await load('/src/arena/autoView.ts');
const LAB = await load('/src/tournament/lab.ts');
const HUD = await load('/src/arena/AutoHud.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');

// ----------------------------------------------------------------------------------------------------------------------------------- hand-made duels
const act = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: act({ charge: 1e7, power: 1 }), skills: [], brain: 'player', ...o });
/** the opponent: its light attack never leaves (nothing else strikes), its one skill `big` charges 3 s and deals 1000 at equal stats; free, so it is always chosen */
const big = (o = {}) => act({ id: 'big', kind: 'skill', charge: 3, power: 1000, gauge: 3, price: 0, role: 'punish', ...o });
const foe = (o = {}) => fighter({ id: 'b', side: 'foe', brain: 'rival', skills: [big()], ...o });
const rules = (o = {}) => {
  const r = JSON.parse(JSON.stringify(AU.AUTO_RULES));
  r.start = 0; r.form = 0; r.crit.perViv = 0; r.chain.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.gauge.blows = 14; r.maxT = 8.5; r.hpScale = 1; r.cap = 0; r.pa.start = 3;
  for (const [k, v] of Object.entries(o)) r[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...r[k], ...v } : v;
  return r;
};
const duel = (A, B, seed, R, o = {}) => AU.autoDuel(A, B, seed, { rules: R, log: true, ...o });
const mine = (r, ev) => r.log.filter((e) => e.who === 'a' && (!ev || e.ev === ev));
const theirs = (r, ev) => r.log.filter((e) => e.who === 'b' && (!ev || e.ev === ev));
/** a duel of the opponent's skill alone against Ren, who presses once */
const press = (t, how, o = {}, A = fighter(), B = foe(), R = rules()) => duel(A, B, 5, R, { reactions: [{ t, how }], ...o });
const none = (A = fighter(), B = foe(), R = rules()) => duel(A, B, 5, R);
const strip = (r) => r.log.filter((e) => e.ev !== 'refuse' && e.ev !== 'react').map(({ t, who, ev, act: a }) => `${t}|${who}|${ev}|${a}`);

// ------------------------------------------------------------------------------------------------------------------------------------ the decisions
test('the decisions: a guard 1 AP, a dodge 2 AP, a parry in the last 0.4 s, the riposte at half the charge; a parry opens its striker 6 s, a dodge 2.5 s', () => {
  const R = AU.AUTO_RULES;
  assert.deepEqual(R.reaction, { guard: 1, dodge: 2, parryWin: 0.4, tempo: 0.5, rival: { parry: 0.2, guard: 0.8, dodge: 0.5 } });
  assert.equal(R.parry.open, 6);
  assert.equal(R.whiff, 2.5);
  assert.equal(R.open.dmg, 1.25);
  assert.equal(R.gauge.guardMul, 0.5);
});

// ----------------------------------------------------------------------------------------------------------------------------------- a guard
test('a guard pressed early is an ordinary guard: 1 AP paid at once, the blow guarded for half at equal stats, half its gauge, nothing opened', () => {
  const plain = duel(fighter(), foe(), 5, rules(), { trace: true }), g = press(2.0, 'guard', { trace: true });
  const r = mine(g, 'react')[0];
  assert.deepEqual([r.how, r.cost, r.act, r.parry], ['guard', 1, 'big', undefined]);
  assert.equal(r.pa, 2, '3 AP held, 1 paid');
  assert.equal(r.t, 2.0);
  const hit = theirs(plain, 'hit')[0], gd = theirs(g, 'guarded')[0];
  assert.equal(hit.t, gd.t, 'the same moment');
  assert.equal(hit.dmg, 1000);
  assert.equal(gd.dmg, 500, 'at equal Attack and Defence a guard takes half');
  assert.ok(Math.abs(gd.g - hit.g * AU.AUTO_RULES.gauge.guardMul) < 1e-9, `the guard gauge ×0.5: ${gd.g} against ${hit.g}`);
  assert.equal(theirs(g, 'pay').length >= 1, true, 'the guarded skill was paid as it left');
  assert.equal(g.log.filter((e) => e.ev === 'parry').length, 0);
});

test('a guard\'s share runs 0.3 to 0.7 by Defence against Attack: a stronger defence guards for more', () => {
  const strong = theirs(press(2.0, 'guard', {}, fighter({ def: 40 })), 'guarded')[0], weak = theirs(press(2.0, 'guard', {}, fighter({ def: 2 })), 'guarded')[0];
  const plainStrong = theirs(none(fighter({ def: 40 })), 'hit')[0], plainWeak = theirs(none(fighter({ def: 2 })), 'hit')[0];
  const taken = (g, h) => g.dmg / h.dmg;
  assert.ok(taken(strong, plainStrong) < 0.5 && taken(weak, plainWeak) > 0.5, `${taken(strong, plainStrong)} / ${taken(weak, plainWeak)}`);
  for (const t of [taken(strong, plainStrong), taken(weak, plainWeak)]) assert.ok(t >= 0.3 - 1e-3 && t <= 0.7 + 1e-3, `${t} within 0.3 to 0.7`);
});

// ------------------------------------------------------------------------------------------------------------------------------------- a parry
test('a guard pressed in the last 0.4 s is a parry: nothing lands, the charge is cut for nothing, the striker is open 6 s', () => {
  const R = rules(), at = 3.0;
  for (const t of [2.6, 2.75, 2.99]) {
    const p = press(t, 'guard', {}, fighter({ light: act({ charge: 0.5, power: 10 }) }), foe(), R);
    const rx = mine(p, 'react')[0];
    assert.equal(rx.parry, 1, `pressed at ${t}`);
    assert.equal(theirs(p, 'hit').filter((e) => e.act === 'big' && e.t <= at + 1e-6).length, 0, 'no blow lands');
    assert.equal(p.log.filter((e) => e.ev === 'parry' && e.who === 'a').length, 1);
    assert.equal(p.log.find((e) => e.ev === 'parry').t, at);
    // no price for the striker: no `pay` for the parried skill at its leave
    assert.equal(theirs(p, 'pay').filter((e) => e.t <= at + 1e-6).length, 0, 'a charge that is cut costs nothing');
    // the striker is open for 6 s: Ren's light hits in that time deal `open.dmg` times a hit out of it
    const hits = mine(p, 'hit'), before = hits.filter((e) => e.t < at), inside = hits.filter((e) => e.t > at && e.t <= at + 6 - 1e-6), after = hits.filter((e) => e.t > at + 6 + 0.6);
    assert.ok(inside.length >= 5, `${inside.length} blows inside the opening`);
    const d0 = before[0]?.dmg ?? after[0]?.dmg;
    for (const e of inside) assert.equal(e.dmg, +(d0 * AU.AUTO_RULES.open.dmg).toFixed(0), `a blow at ${e.t} in the opening`);
  }
  // one hundredth before the window: an ordinary guard
  const early = press(2.59, 'guard');
  assert.equal(mine(early, 'react')[0].parry, undefined);
  assert.equal(theirs(early, 'guarded').length >= 1, true);
  // the window's own edge: exactly 0.4 s before the leave is a parry
  assert.equal(mine(press(2.6, 'guard'), 'react')[0].parry, 1);
});

test('a skill that cannot be parried (Disarm) is guarded plainly; a skill that goes through a guard (the Feint) refuses the guard', () => {
  const dis = press(2.8, 'guard', {}, fighter(), foe({ skills: [big({ unparry: true })] }));
  assert.equal(mine(dis, 'react')[0].parry, undefined, 'no parry against an unparryable blow');
  assert.equal(theirs(dis, 'guarded').length >= 1, true);
  const pi = press(2.8, 'guard', {}, fighter(), foe({ skills: [big({ pierce: true })] }));
  const rf = mine(pi, 'refuse')[0];
  assert.deepEqual([rf.how, rf.why, rf.pa], ['guard', 'cant', 3], 'refused and free');
  assert.equal(mine(pi, 'react').length, 0);
  assert.deepEqual(strip(pi), strip(none(fighter(), foe({ skills: [big({ pierce: true })] }))), 'nothing else changes');
});

// ------------------------------------------------------------------------------------------------------------------------------------- a dodge
test('a dodge costs 2 AP, makes the whole action miss and leaves its striker open 2.5 s', () => {
  const R = rules(), d = press(2.0, 'dodge', {}, fighter({ light: act({ charge: 0.5, power: 10 }) }), foe(), R);
  const rx = mine(d, 'react')[0];
  const held = mine(d, 'hit').filter((e) => e.t < 2.0).at(-1)?.pa ?? R.pa.start;
  assert.deepEqual([rx.how, rx.cost, rx.pa, rx.parry], ['dodge', 2, held - 2, undefined]);
  const dg = theirs(d, 'dodged')[0];
  assert.equal(dg.t, 3.0);
  assert.equal(theirs(d, 'hit').filter((e) => e.t <= 3.0 + 1e-6).length, 0);
  const hits = mine(d, 'hit'), inside = hits.filter((e) => e.t > 3.0 && e.t <= 3.0 + 2.5 - 1e-6), after = hits.filter((e) => e.t > 3.0 + 2.5 + 0.6);
  assert.ok(inside.length >= 3 && after.length >= 2);
  for (const e of inside) assert.equal(e.dmg, +(after[0].dmg * AU.AUTO_RULES.open.dmg).toFixed(0), `a blow at ${e.t} in the opening`);
});

test('a dodge covers the whole action, every hit of a chain; a guard covers all of them too', () => {
  const two = foe({ skills: [big({ hits: [0.5, 0.5], gap: 0.3 })] });
  const dd = press(2.0, 'dodge', {}, fighter(), two);
  assert.equal(theirs(dd, 'dodged').filter((e) => e.act === 'big').length, 1, 'the action dodged whole: one line, none of its other hits lands (U-20)');
  assert.equal(theirs(dd, 'hit').concat(theirs(dd, 'guarded')).filter((e) => e.t < 3.9).length, 0);
  assert.equal(theirs(dd, 'charge').filter((e) => e.t > 3).length >= 1, true, 'the opponent goes on');
  const gg = press(2.0, 'guard', {}, fighter(), two), plain = none(fighter(), two);
  const gs = theirs(gg, 'guarded').filter((e) => e.act === 'big' && e.t < 4.5), hs = theirs(plain, 'hit').filter((e) => e.act === 'big' && e.t < 4.5);
  assert.equal(gs.length, 2);
  assert.equal(gs.reduce((s, e) => s + e.dmg, 0), hs.reduce((s, e) => s + e.dmg, 0) / 2, 'both hits guarded for half');
});

test('a dodge is refused against a blow that cannot be dodged (the Whirlwind, the Wild blow, the Northern cleave, Hamstring), free, nothing else changes', () => {
  const B = foe({ skills: [big({ undodge: true })] }), p = press(2.0, 'dodge', {}, fighter(), B);
  const rf = mine(p, 'refuse')[0];
  assert.deepEqual([rf.how, rf.why, rf.pa, rf.cost], ['dodge', 'cant', 3, 2]);
  assert.deepEqual(strip(p), strip(none(fighter(), B)));
  for (const id of ['t3', 'm_cleave', 'b_hobble']) assert.equal(AD.AUTO_ROLES[id].undodge, true, `${id} cannot be dodged`);
});

// -------------------------------------------------------------------------------------------------------------------------------------- refusals
test('a refused press costs nothing and changes nothing: the points short, nothing to answer, already answered, open, broken', () => {
  // the points short: a dodge at 2 AP with 1 held
  const R1 = rules(); R1.pa.start = 1;
  const short = press(2.0, 'dodge', {}, fighter(), foe(), R1);
  assert.deepEqual([mine(short, 'refuse')[0].why, mine(short, 'refuse')[0].pa], ['pa', 1]);
  assert.deepEqual(strip(short), strip(none(fighter(), foe(), R1)));
  // nothing to answer: the opponent's light attack is never targeted (U-43), nor a ward or a support
  const lightOnly = foe({ skills: [], light: act({ charge: 3, power: 500 }) });
  const nothing = press(1.0, 'guard', {}, fighter(), lightOnly);
  assert.equal(mine(nothing, 'refuse')[0].why, 'none');
  assert.deepEqual(strip(nothing), strip(none(fighter(), lightOnly)));
  const ward = foe({ skills: [big({ id: 'wd', power: 0, hits: undefined, ward: { dur: 5, dmg: 0.5, gauge: 0.5 } })] });
  assert.equal(mine(press(1.0, 'guard', {}, fighter(), ward), 'refuse')[0].why, 'none', 'a ward is no blow');
  // already answered: one press per attack, the second refused whatever it is, nothing paid twice
  const two = duel(fighter(), foe(), 5, rules(), { reactions: [{ t: 1.0, how: 'dodge' }, { t: 2.0, how: 'guard' }] });
  assert.equal(mine(two, 'react').length, 1);
  const rf = mine(two, 'refuse')[0];
  assert.deepEqual([rf.how, rf.why], ['guard', 'done']);
  assert.equal(mine(two, 'react')[0].pa, 1, 'the dodge paid its two, the refused guard nothing');
  // the second attack may be answered again
  const again = duel(fighter(), foe(), 5, rules(), { reactions: [{ t: 1.0, how: 'guard' }, { t: 4.0, how: 'guard' }] });
  assert.equal(mine(again, 'react').length, 2);
});

test('open, broken or frozen: neither guard nor dodge', () => {
  // broken: a first blow that fills the gauge (the foe's skill 1000 gauge) breaks Ren; the second skill charged meanwhile cannot be answered
  const brk = foe({ skills: [big({ id: 'smash', charge: 1, gauge: 1000, price: 0, role: 'breaker' }), big({ id: 'big2', charge: 3, power: 500 })] });
  const rr = rules({ maxT: 6 });
  const r = duel(fighter(), brk, 5, rr, { reactions: [{ t: 2.5, how: 'guard' }] });
  const broke = r.log.find((e) => e.ev === 'break' && e.who === 'a');
  assert.ok(broke, 'the scenario breaks Ren');
  const rf = mine(r, 'refuse')[0];
  assert.equal(rf.why, 'down', 'while he is stunned the press is refused');
  assert.equal(mine(r, 'react').length, 0);
  // open: Ren left open (the foe's interrupt or opener): the press is refused 'down'
  const opener = foe({ skills: [big({ id: 'op', charge: 0.5, power: 1, role: 'opener' }), big()] });
  const o = duel(fighter(), opener, 5, rules({ maxT: 6 }), { reactions: [{ t: 1.0, how: 'guard' }, { t: 1.2, how: 'dodge' }] });
  for (const e of mine(o, 'refuse')) assert.ok(['down', 'none', 'done', 'cant'].includes(e.why));
});

test('a reaction needs the points: with 0 held a guard is refused, and the press never goes into debt', () => {
  const R0 = rules(); R0.pa.start = 0;
  const p = press(2.0, 'guard', {}, fighter(), foe(), R0);
  assert.deepEqual([mine(p, 'refuse')[0].why, mine(p, 'refuse')[0].pa, mine(p, 'refuse')[0].cost], ['pa', 0, 1]);
  assert.equal(mine(p, 'react').length, 0);
});

// ------------------------------------------------------------------------------------------------------------------- the presser's own action, the riposte
test('a reaction cancels the presser\'s own action without a loss of points: a skill pays when it leaves, so a cancelled one never paid', () => {
  const sk = act({ id: 'mine', kind: 'skill', charge: 5, power: 50, gauge: 1, price: 2, role: 'punish' });
  const A = fighter({ skills: [sk], light: act({ charge: 1e7, power: 1 }) });
  const p = press(2.0, 'guard', {}, A);
  const rx = mine(p, 'react')[0];
  assert.equal(mine(p, 'charge').some((e) => e.act === 'mine'), true, 'Ren was charging his skill');
  assert.equal(rx.cancel, 1, 'the cancelled action is told');
  assert.equal(rx.pa, 2, 'the guard cost 1; the cancelled skill nothing');
  assert.equal(mine(p, 'pay').filter((e) => e.act === 'mine' && e.t < 3.0).length, 0, 'the cancelled charge never paid');
});

test('held until the impact: nothing of Ren\'s between the press and the blow; then the riposte, his next light attack charges at half the time, no point given', () => {
  const A = fighter({ light: act({ charge: 1, power: 10 }) });
  const p = press(1.5, 'guard', {}, A), pt = 1.5, impact = 3.0;
  const between = mine(p).filter((e) => e.t > pt + 1e-6 && e.t < impact - 1e-6);
  assert.equal(between.length, 0, 'Ren does nothing while he holds the guard');
  const next = mine(p, 'charge').find((e) => e.t >= impact - 1e-3);
  assert.ok(Math.abs(next.at - next.t - 0.5) < 0.02, `the riposte: ${next.at - next.t} s for a 1 s charge`);
  // the charge after it is back to the full time
  const after = mine(p, 'charge').filter((e) => e.t > next.t + 1e-6)[0];
  assert.ok(Math.abs(after.at - after.t - 1) < 0.02, `then ${after.at - after.t} s`);
  // no point of action for the riposte: the light hit that follows gives its one, like any hit
  const hit = mine(p, 'hit').find((e) => e.t > impact);
  assert.equal(hit.pa, Math.min(AU.AUTO_RULES.pa.cap, mine(p, 'react')[0].pa + 1), 'the riposte\'s blow gives its one point like any hit: no bonus');
});

test('a dodge also gives the riposte', () => {
  const A = fighter({ light: act({ charge: 1, power: 10 }) });
  const p = press(1.5, 'dodge', {}, A);
  const next = mine(p, 'charge').find((e) => e.t >= 3.0 - 1e-3);
  assert.ok(Math.abs(next.at - next.t - 0.5) < 0.02);
});

// ------------------------------------------------------------------------------------------------------------------ the duel with no press, the lines before a press
test('no press: the duel is the duel of before, event for event (an empty list, a policy that answers nothing, a press with nothing to answer)', () => {
  const A = fighter({ light: act({ charge: 1, power: 10 }) }), B = foe();
  const base = AU.autoDuel(A, B, 5, { rules: rules(), log: true, trace: true });
  const empty = AU.autoDuel(A, B, 5, { rules: rules(), log: true, trace: true, reactions: [] });
  const policy = AU.autoDuel(A, B, 5, { rules: rules(), log: true, trace: true, reactPolicy: () => null });
  assert.deepEqual(empty, base);
  assert.deepEqual(policy, base);
  const lightB = foe({ skills: [], light: act({ charge: 2, power: 20 }) });
  const b0 = AU.autoDuel(A, lightB, 5, { rules: rules(), log: true }), b1 = AU.autoDuel(A, lightB, 5, { rules: rules(), log: true, reactions: [{ t: 1.0, how: 'guard' }, { t: 2.0, how: 'dodge' }] });
  assert.deepEqual(strip(b1), strip(b0), 'presses with nothing to answer only add refusals');
  assert.deepEqual({ ...b1, log: null }, { ...b0, log: null });
});

test('on the game\'s own duels, no press is the duel of before: the seven rivals at three stages, the result and the script', () => {
  const rivals = Object.keys(ST.RIVAL_SHEETS);
  let n = 0, reacted = 0;
  for (const id of rivals) for (const stage of [0, 1, 2]) for (const seed of [3, 11]) {
    const ren = AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1 } }, {});
    const f = AD.autoFoe(id, AD.autoRaceSheet(id, stage, 1));
    const a = AU.autoDuel(ren, f, seed, { log: true, trace: true }), b = AU.autoDuel(ren, f, seed, { log: true, trace: true, reactions: [] });
    assert.deepEqual(b, a, `${id} ${stage} ${seed}`);
    // a press changes only what follows it: the lines before it are the same (one draw per blow)
    const t = a.t * 0.4, c = AU.autoDuel(ren, f, seed, { log: true, trace: true, reactions: [{ t, how: 'guard' }] });
    const before = (r) => r.log.filter((e) => e.t < t - 0.011 && e.ev !== 'refuse').map(({ s, ...e }) => e);
    assert.deepEqual(before(c), before(a), `${id} ${stage}: before the press`);
    reacted += c.log.filter((e) => e.ev === 'react').length; n++;
  }
  assert.equal(n, 42);
  assert.ok(reacted > 0, 'some of the presses answered a skill');
});

test('the rivals answer the skills too (PQ-12 with BN-7, journal Passe CC26): each by its style alone, paying the same points; Ren by the plan never reacts', () => {
  // the habits as written for each rival: which answers, how often (the sheet of the catch-up lot, measured by tools/auto-rivals.mjs)
  const want = { vessa: { dodge: 0.45 }, tobin: { dodge: 0.15, guard: 0.1 }, cassius: { parry: 0.3, guard: 0.2 }, orla: { parry: 0.3 }, ilse: { guard: 0.5 }, marek: { guard: 0.35 }, rhosk: { guard: 0.2 } };
  assert.deepEqual(Object.fromEntries(Object.entries(AD.AUTO_STYLES).map(([id, s]) => [id, s.react])), want);
  const seen = {};
  for (const [id, style] of Object.entries(want)) {
    const ren = AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1 } }, {});
    for (let seed = 1; seed <= 12; seed++) {
      const r = AU.autoDuel(ren, AD.autoFoe(id, AD.autoRaceSheet(id, 1, 1)), seed, { log: true });
      for (const e of r.log.filter((x) => x.ev === 'react')) {
        assert.equal(e.who, id, `${id}: Ren by the plan presses nothing`);
        assert.equal(e.cost, AU.AUTO_RULES.reaction[e.how], `${id}: the same price as the player's`);
        assert.ok(e.how === 'dodge' ? style.dodge : style.guard || style.parry, `${id} never ${e.how}s`);
        seen[id] = (seen[id] ?? 0) + 1;
      }
    }
  }
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(want).sort(), 'every rival answers in some duel');
});

test('the same presses, the same duel: deterministic, and a later press does not change the lines before it', () => {
  const A = fighter({ light: act({ charge: 1, power: 10 }) }), B = foe(), R = rules();
  const run = (rx) => duel(A, B, 9, R, { reactions: rx, trace: true });
  assert.deepEqual(run([{ t: 2.7, how: 'guard' }]), run([{ t: 2.7, how: 'guard' }]));
  const one = run([{ t: 2.7, how: 'guard' }]), two = run([{ t: 2.7, how: 'guard' }, { t: 5.8, how: 'dodge' }]);
  assert.deepEqual(two.log.filter((e) => e.t < 5.8 - 1e-9), one.log.filter((e) => e.t < 5.8 - 1e-9));
  // a press listed out of order is taken in its time
  assert.deepEqual(run([{ t: 5.8, how: 'dodge' }, { t: 2.7, how: 'guard' }]), two);
});

// ------------------------------------------------------------------------------------------------------------------------------- the arena's replay
const duelOfGame = (foeId, stage, seed, reactions) => {
  const ren = AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1 } }, {});
  ren.hand = true;
  const f = AD.autoFoe(foeId, AD.autoRaceSheet(foeId, stage, 1));
  return { ren, foe: f, result: AU.autoDuel(ren, f, seed, { log: true, trace: true, ...(reactions ? { reactions } : {}) }) };
};

/** the first skill of a rival's that strikes (a ward or a support is no blow) in the game's duels, with a press `lead` s before its blow that the duel takes: { id, seed, c (its charge line), t (the press), d (the pressed duel) } */
function pressable(lead, how = 'guard') {
  for (const [id, seed] of [['orla', 3], ['vessa', 11], ['cassius', 5], ['marek', 7], ['tobin', 4], ['rhosk', 6]]) {
    const base = duelOfGame(id, 1, seed);
    for (const c of base.result.log.filter((e) => e.who !== 'ren' && e.ev === 'charge' && e.act !== 'm_light' && (e.at ?? 0) - e.t > 1)) {
      const t = +(c.at - lead).toFixed(3), d = duelOfGame(id, 1, seed, [{ t, how }]);
      if (d.result.log.some((e) => e.ev === 'react' && e.how === how)) return { id, seed, c, t, d, base };
    }
  }
  return null;
}

test('the replay: a reaction cuts Ren\'s charge, the guard is held until the blow, the parry is told, the HUD reads the zone and what each press would do', () => {
  const found = pressable(0.2);
  assert.ok(found, 'a rival skill that strikes is charged in one of the duels and a press is taken');
  const { id, c, t, d } = found, impact = c.at;
  const rx = d.result.log.find((e) => e.ev === 'react');
  assert.equal(rx.how, 'guard');
  const rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe }, { ren: 'Ren', marek: id });
  // before the press: the zone is on the opponent's bar and what a press would do
  rp.seek(t - 0.5);
  const M0 = rp.hud();
  const ch = M0.marek.charge;
  assert.ok(ch && ch.id === c.act, 'the rival\'s skill is on its charge bar');
  {
    assert.ok(ch.zone > 0, 'the parry zone is on the opponent\'s charge bar');
    assert.ok(Math.abs(ch.zone - (100 * AU.AUTO_RULES.reaction.parryWin) / (c.at - c.t)) < 2, `${ch.zone} % of the bar`);
    assert.ok(M0.react, 'the HUD offers the reactions');
    assert.equal(M0.ren.charge?.zone ?? 0, 0, 'no zone on his own charge bar');
  }
  // after the press: his charge is cut, the guard is held
  rp.seek(t + 0.01);
  const M1 = rp.hud();
  assert.equal(M1.ren.charge, null, 'his charge is cut');
  assert.equal(M1.react?.held, 'guard');
  // the events: the press is told once, with its cost and, being in the window, as a parry
  const rp2 = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe }, { ren: 'Ren', marek: id });
  const evs = [];
  for (let s = 0; s < 4000 && !rp2.over; s++) { rp2.step(1 / 60); evs.push(...rp2.drain()); }
  const reacts = evs.filter((e) => e.type === 'react');
  assert.equal(reacts.length, 1);
  assert.deepEqual([reacts[0].how, reacts[0].cost, reacts[0].parry], ['guard', 1, true]);
  assert.equal(evs.filter((e) => e.type === 'parry').length >= 1, true, 'the parry is told when the blow arrives');
  // the replay ends on the duel's own result
  assert.equal(rp2.winner, d.result.winner === 0 ? 'ren' : 'marek');
});

test('windowsOf: a guard is drawn as a block held from the press to the blow, and Ren\'s charge ends at the press', () => {
  const found = pressable(1.0);
  assert.ok(found, 'a press is taken');
  const { c, t, d: p, base: d } = found;
  const acts = { ren: new Map([...p.ren.skills, p.ren.light].map((a) => [a.id, a])), marek: new Map([...p.foe.skills, p.foe.light].map((a) => [a.id, a])) };
  const W = AV.windowsOf(p.result.log, { [p.ren.id]: 'ren', [p.foe.id]: 'marek' }, acts);
  const held = W.reacts.ren.find((w) => w.name === 'block' && Math.abs(w.t0 - t) < 0.02);
  assert.ok(held, 'a block starts at the press');
  assert.ok(held.dur >= c.at - t, `held ${held.dur} s until the blow at ${c.at - t} s`);
});

// ------------------------------------------------------------------------------------------------------------------------------------------ the lab
test('the lab\'s modelled hands: perfect parries every skill it can, late mostly guards or misses the window, on time sits between; deterministic, none presses nothing', () => {
  assert.equal(LAB.LAB_REACT.hand, 'none');
  assert.equal(LAB.labReactPolicy('none'), undefined);
  const stats = (hand) => {
    let react = 0, parry = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const r = duel(fighter({ hp: 4000, light: act({ charge: 1, power: 10 }) }), foe(), seed, rules({ maxT: 40 }), { reactPolicy: LAB.labReactPolicy(hand) });
      const rs = r.log.filter((e) => e.ev === 'react');
      react += rs.length; parry += rs.filter((e) => e.parry).length;
    }
    return { react, parry, rate: parry / Math.max(1, react) };
  };
  const p = stats('perfect'), o = stats('ontime'), l = stats('late');
  assert.ok(p.react > 100 && p.rate > 0.99, `perfect: ${p.parry} / ${p.react}`);
  assert.ok(o.rate > 0.35 && o.rate < 0.65, `on time: ${o.rate}`);
  assert.ok(l.rate < 0.2, `late: ${l.rate}`);
  assert.ok(p.rate > o.rate && o.rate > l.rate);
  assert.deepEqual(stats('ontime'), o, 'the same draws');
});

// ------------------------------------------------------------------------------------------------------------------------------------------- the words
const strings = (o, ks) => ks.every((k) => typeof o[k] === 'string' && o[k].length > 0);
test('the HUD\'s words and the guide: both languages, the same slots, nothing left that says the guard and the dodge are automatic', () => {
  for (const T of [HUD.AUTO_TEXTS_EN, HUD.AUTO_TEXTS_FR]) {
    assert.ok(strings(T, ['reactGuard', 'reactDodge', 'reactParry']));
    assert.deepEqual(Object.keys(T.reactWhy).sort(), ['cant', 'done', 'down', 'none', 'pa']);
    for (const w of Object.values(T.reactWhy)) assert.ok(w.length > 0);
  }
  const slots = (s) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort().join();
  for (const k of ['tut.ch.duel.body', 'tut.ch.react.body', 'tut.duel.start.handBody', 'tut.ch.prepare.body']) {
    assert.equal(slots(FRT[k]), slots(EN[k]), `${k}: the slots`);
    for (const s of [EN[k], FRT[k]]) assert.ok(!/guard and the dodge happen on their own|garde et l’esquive se font seuls|your guard and your dodge happen/.test(s.replace(/ /g, ' ')), `${k}: no automatic guard left`);
  }
  // (the points, the answers and the critical hit have a chapter of their own since journal Passe CC25, L5-11: « Reactions and action points »)
  for (const s of ['gcost', 'dcost', 'pwin', 'tempo']) { assert.ok(EN['tut.ch.react.body'].includes(`{${s}}`) && FRT['tut.ch.react.body'].includes(`{${s}}`), s); }
  assert.ok(EN['tut.ch.react.body'].includes('[K]') && EN['tut.ch.react.body'].includes('[L]'));
});

// ---------------------------------------------------------------------------------------------------------------------------------- the arena's wiring
test('the keys: the guard and the dodge are the reactions of a hand fought bout, the dodge still cuts a cinematic, nothing in the pause, no press skips a bout', () => {
  const src = fs.readFileSync(new URL('../src/arena/ArenaApp.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(src, /if \(id === 'dodge' \|\| id === 'guard'\) \{ if \(id === 'dodge' && this\.cineRun\) this\.cineRun\.cut\(\); else this\.react\(id\); return; \}/);
  const body = src.slice(src.indexOf('  react(how: \'guard\' | \'dodge\''), src.indexOf('  private handOff'));
  assert.match(body, /this\.paused/, 'not in the pause');
  assert.match(body, /fighters\.ren\.hand/, 'only a hand fought bout');
  assert.match(body, /this\.reacts\.push/);
  assert.match(src, /reactions: this\.reacts/);
  // no press skips a bout: the dodge's branch never reaches the skip
  assert.ok(!/id === 'dodge'[^\n]*askSkip/.test(src));
});
