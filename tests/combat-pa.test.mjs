// The action points of the duel (the operator's PQ-16 and the decisions of briefs/combat-atb-pa.md: A1 « plafond 4, un au départ », BN-1 « 1,25 s », BN-2 the prices 2 / 3 / 4, BN-6, BN-7, RC-1 the chain,
// U-29 the patient plan, U-53 the four skills, journal Passes CC9 / CC10): each rule against an oracle written from the decisions, on hand-made fighters and on the game's own duels, never read from the code.
// Lot L1 of the build: the points in the duel; the hand alone, the critical hit and the removal of the heavy blow are lot L1 bis (tests/combat-crit.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const ST = await load('/src/combat/stats.ts');
const { GENERICS } = await load('/src/narrative/generics.ts');
const G = await load('/src/simulation/index.ts');
const AM = await load('/src/combat/autoMatch.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');

const RIVALS = Object.keys(ST.RIVAL_SHEETS);
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/** a hand-made fighter: one light attack (power 100, no gauge, one hit, 1 s), no skill; a skill has no price unless given */
const act = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: act(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', light: act({ charge: 1e7, power: 1 }), brain: 'rival', ...o });
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.crit.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 200; r.hpScale = 1; r.cap = 0; for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
const duel = (A, B, seed, R, o = {}) => AU.autoDuel(A, B, seed, { rules: R, log: true, ...o });
const lights = (r, who = 'a') => r.log.filter((e) => e.who === who && e.act === 'light' && ['hit', 'guarded', 'dodged'].includes(e.ev));

test('the decisions: the points cap at 4 and start at 1 (A1), a light hit gives one, no style a bonus (BN-7); the chain 3 % a point (6 % before VIV-1, journal Passe CC23) of Speed, 90 % at most (RC-1); the light attack 1.25 s (BN-1)', () => {
  const P = AU.AUTO_RULES.pa;
  assert.deepEqual([P.cap, P.start, P.hit], [4, 1, 1]);
  assert.deepEqual([AU.AUTO_RULES.chain.perViv, AU.AUTO_RULES.chain.pmax], [0.03, 0.9]);
  assert.equal(AD.AUTO_LIGHT.charge, 1.25); assert.equal(AD.AUTO_LIGHT.hits, 3);
  // the rivals' styles carry no bonus of points (BN-7)
  for (const [id, st] of Object.entries(AD.AUTO_STYLES)) assert.ok(!('pa' in st) && !('paBonus' in st), `${id}: no income bonus`);
  // a skill has no pause, no stock of uses and no breath any more: nothing of the sort in the data, and the duel's rules keep none
  for (const k of ['uses', 'gap', 'breath', 'regen', 'lasting', 'ultUses']) assert.ok(!(k in AD.AUTO_BRUTE), `AUTO_BRUTE.${k} is gone`);
  for (const [id, r] of Object.entries(AD.AUTO_ROLES)) assert.ok(!('gap' in r), `${id}: no gap`);
  assert.ok(!('uses' in AU.AUTO_RULES.rally));
  const ren = AD.autoRen({ ...ST.REN_BASE }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 3, t4: 5, d1: 2, s1: 4 } });
  for (const s of ren.skills) for (const k of ['uses', 'breath', 'regen']) assert.ok(!(k in s), `${s.id}: no ${k}`);
});

test('A1 and BN-7: a light hit that lands gives one point up to 4, a point at the cap is lost; the first point is the start', () => {
  const r = duel(fighter(), dummy(), 5, rules({ maxT: 20 }));
  const hits = lights(r).filter((e) => e.ev === 'hit');
  assert.ok(hits.length >= 10);
  let pa = 1;
  for (const [k, e] of hits.entries()) {
    const lost = pa >= 4; pa = Math.min(4, pa + 1);
    assert.equal(e.pa, pa, `hit ${k}: the points after it`);
    assert.equal(!!e.lost, lost, `hit ${k}: lost at the cap`);
  }
  assert.equal(r.n[0].paGained, 3); assert.equal(r.n[0].paLost, hits.length - 3); assert.equal(r.n[0].paSpent, 0);
  // the opponent's own light attack never goes: it holds its start
  assert.equal(r.n[1].paGained, 0);
});

test('A1: a blow dodged, guarded or missed gives nothing; a hit of a skill gives nothing', () => {
  const dodge = duel(fighter(), dummy(), 5, rules({ maxT: 30, react: { dodge: 1 } }));
  assert.ok(lights(dodge).length > 10 && lights(dodge).every((e) => e.ev === 'dodged' && e.pa === undefined));
  assert.equal(dodge.n[0].paGained, 0);
  const guard = duel(fighter(), dummy(), 5, rules({ maxT: 30, react: { guard: 1, cap: 1 } }));
  assert.ok(lights(guard).every((e) => e.ev === 'guarded' && e.pa === undefined));
  assert.equal(guard.n[0].paGained, 0);
  // a skill that lands gives no point (the points are the light attack's)
  const sk = act({ id: 'sk', kind: 'skill', charge: 0.4, power: 50, price: 1 });
  const r = duel(fighter({ light: act({ charge: 1e7 }), skills: [sk], tactic: ['ready'] }), dummy(), 3, rules({ maxT: 20 }));
  assert.ok(r.log.some((e) => e.act === 'sk' && e.ev === 'hit'));
  assert.ok(r.log.filter((e) => e.act === 'sk').every((e) => e.pa === undefined || e.ev === 'pay'));
  assert.equal(r.n[0].paGained, 0);
});

/** the points as the decisions count them, read back from a script: the start 1, a light hit that landed +1 up to 4, a skill paid as it leaves (its `pay` line) */
function replayPoints(log, who, price, rally, label) {
  let pa = 1, pending = null, paid = 0, cut = 0, free = false;
  const prices = (id) => price[id], cost = (id) => (free ? 0 : price[id]);
  for (const e of log) {
    if (e.who !== who && !(e.ev === 'interrupt')) continue;
    if (e.ev === 'interrupt') { if (e.who !== who) { if (pending) { pending = null; cut++; } } continue; }
    if (e.ev === 'charge' && prices(e.act) !== undefined) {
      assert.ok(pa + 1e-9 >= cost(e.act), `${label}: ${e.act} chosen at t=${e.t} with ${pa} points for a price of ${cost(e.act)}`);
      pending = e.act;
    }
    // a reaction (PQ-12, journal Passe CC26): the guard or the dodge paid at once, the reactor's own action cut and never paid
    if (e.ev === 'react') { pa -= e.cost; paid += e.cost; assert.equal(e.pa, pa, `${label}: what is left after a reaction at t=${e.t}`); pending = null; continue; }
    if (e.ev === 'pay') {
      assert.equal(e.act, pending, `${label}: paid ${e.act} at t=${e.t} while ${pending} was charging`);
      assert.equal(e.cost, cost(e.act), `${label}: the price paid`);
      pa -= e.cost; paid += e.cost; pending = null; free = rally.has(e.act);
      assert.ok(pa >= -1e-9, `${label}: never below nothing`);
      assert.equal(e.pa, pa, `${label}: what is left after ${e.act}`);
    }
    if (e.ev === 'hit' && e.act && prices(e.act) === undefined && e.pa !== undefined) {
      pa = Math.min(4, pa + 1);
      assert.equal(e.pa, pa, `${label}: the points after the light hit at t=${e.t}`);
    }
    if (e.ev === 'clash' && pending && e.act === pending) { /* the clash pays the skill that meets it (its pay line follows) */ }
  }
  return { pa, paid, cut };
}

test('BN-2 and the choice: a skill is chosen only with its price in hand, paid as it leaves; a charge that is cut costs nothing — on the game\'s own duels, replayed from the script', () => {
  const kits = [['t1', 't4', 'd1', 's1'], ['k_sunder', 'k_feint', 't4', 'k_focus'], ['q_rally', 'c_chain', 'b_rend', 'q_last']];
  let duels = 0, pays = 0, cuts = 0, refused = 0;
  for (const loadout of kits) for (const foe of [...RIVALS.slice(0, 5), 'aldric']) for (const seed of [3, 71, 9001]) {
    const stats = { ...ST.REN_BASE, viv: 10 };
    const A = AD.autoRen(stats, { loadout, levels: Object.fromEntries(loadout.map((id) => [id, 2])) });
    const Gn = GENERICS[foe];
    const B = Gn ? AD.autoFoe(foe, AD.autoGenericSheet(Gn.profile, Gn, 1, 0), { kitOf: Gn.profile, stage: 1 }) : AD.autoFoe(foe, AD.autoRaceSheet(foe, 1, 0), { stage: 1 });
    const r = AU.autoDuel(A, B, seed, { log: true });
    duels++;
    const price = (x) => Object.fromEntries(x.skills.map((s) => [s.id, s.price])), rally = (x) => new Set(x.skills.filter((s) => s.role === 'rally').map((s) => s.id));
    const a = replayPoints(r.log, A.id, price(A), rally(A), `${loadout} v ${foe} ${seed} (Ren)`), b = replayPoints(r.log, B.id, price(B), rally(B), `${loadout} v ${foe} ${seed} (${foe})`);
    assert.equal(r.n[0].paSpent, a.paid); assert.equal(r.n[1].paSpent, b.paid);
    pays += a.paid + b.paid; cuts += a.cut + b.cut; refused += r.log.filter((e) => e.ev === 'refuse').length;
  }
  assert.ok(duels >= 50 && pays > 100, `${duels} duels, ${pays} points paid`);
  assert.ok(cuts > 0, 'a charge cut by a Feint was met');
});

test('BN-2: the prices — an ultimate 4, a super 3, a technique 2 or, if its effect weighs (the long pause), 3; Wrist Strike and the Feint a notch more (BN-6), Concussion 4', () => {
  // the long-pause techniques of briefs/combat-atb-pa.md § 7.2 and the model's old class « L »
  const LONG = new Set(['s1', 'k_cry', 'k_focus', 'm_tempo', 'm_grit', 'm_gild', 'm_prayer', 'm_resolve', 'm_roar', 'n_wind', 'q_remedy', 'q_fury', 'q_rally', 'c_brink']);
  const OVER = { n_wrist: 3, k_feint: 3, b_daze: 4 };
  let n = 0;
  for (const id of Object.keys(AD.AUTO_ROLES)) {
    const rank = AD.skillRank(id);
    const want = OVER[id] ?? (rank === 'ultimate' ? 4 : rank === 'super' ? 3 : LONG.has(id) ? 3 : 2);
    assert.equal(AD.AUTO_PRICE[id], want, `${id} (${rank})`); n++;
  }
  assert.ok(n >= 50);
  // the price is written data of each skill: built into the action, a skill with none refused at build time
  const ren = AD.autoRen({ ...ST.REN_BASE }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} });
  for (const s of ren.skills) assert.equal(s.price, AD.AUTO_PRICE[s.id]);
  assert.equal(ren.light.price, undefined); assert.ok(!('heavy' in ren), 'no heavy blow any more: a critical hit takes its place (lot L1 bis)');
  for (const id of RIVALS) { const f = AD.autoFoe(id, AD.autoRaceSheet(id, 0, 0)); for (const s of f.skills) assert.equal(s.price, AD.AUTO_PRICE[s.id], `${id}: ${s.id}`); }
});

test('the press: refused at once with a signal when the points fall short (nothing waits), the base attack goes on; accepted with its price, paid as it leaves, never before', () => {
  const sk = act({ id: 'sk', kind: 'skill', charge: 2, power: 50, price: 3 });
  const R = rules({ maxT: 30 });
  // two points short at the start: refused, a line in the script saying what was held and what it cost
  const r = duel(fighter({ hand: true, skills: [sk], light: act({ charge: 0.5, gap: 0.2 }) }), dummy(), 4, rules({ maxT: 30, react: { dodge: 1 } }), { commands: [{ t: 0, skill: 'sk' }] });
  const refuse = r.log.find((e) => e.ev === 'refuse');
  assert.ok(refuse && refuse.who === 'a' && refuse.act === 'sk' && refuse.pa === 1 && refuse.cost === 3, JSON.stringify(refuse));
  assert.ok(!r.log.some((e) => e.act === 'sk' && e.ev === 'charge'), 'the skill never charges');
  assert.ok(lights(r).length > 10, 'the base attack goes on');
  // with the points in hand (the light hits landed) the same press is accepted at the next choice and paid as it leaves
  const r2 = duel(fighter({ hand: true, skills: [sk], light: act({ charge: 0.5, gap: 0.2 }) }), dummy(), 4, R, { commands: [{ t: 6, skill: 'sk' }] });
  const ch = r2.log.find((e) => e.act === 'sk' && e.ev === 'charge'), pay = r2.log.find((e) => e.ev === 'pay');
  assert.ok(ch && ch.t >= 6 && pay && pay.act === 'sk' && pay.cost === 3 && pay.pa === 1, `${JSON.stringify(ch)} ${JSON.stringify(pay)}`);
  assert.ok(pay.t > ch.t, 'paid when it leaves, after its charge');
  assert.ok(!r2.log.some((e) => e.ev === 'refuse'));
  // the points held at its choice and at its exit: a charge of two seconds in which the light attack is not played: nothing gained meanwhile, the points left are 4 − 3
  assert.equal(r2.n[0].paSpent, 3);
});

test('a charge that is cut costs nothing (the Feint); the same skill that is not cut pays', () => {
  const big = act({ id: 'big', kind: 'skill', charge: 20, power: 500, price: 1 }), feint = act({ id: 'fe', kind: 'skill', role: 'interrupt', charge: 1, power: 10, price: 1 });
  const B = dummy({ skills: [big], tactic: ['ready'], light: act({ charge: 5, power: 1 }) });
  const r = duel(fighter({ skills: [feint], tactic: ['ready'], light: act({ charge: 30 }) }), B, 4, rules({ maxT: 40 }));
  const cut = r.log.find((e) => e.ev === 'interrupt' && e.act === 'big');
  assert.ok(cut, 'the big action is cut');
  // the first charge of the big action is the one cut: nothing is paid at the cut, nor before the second charge ends; a pay follows only a charge that went to its end
  const charges = r.log.filter((e) => e.who === 'b' && e.ev === 'charge' && e.act === 'big'), pays = r.log.filter((e) => e.who === 'b' && e.ev === 'pay' && e.act === 'big'), lands = r.log.filter((e) => e.act === 'big' && e.ev === 'hit');
  assert.ok(charges.length >= 2 && charges[0].t < cut.t, 'it charged, was cut, and charged again');
  assert.ok(!pays.some((e) => e.t <= charges[1].t), 'nothing was paid for the charge that was cut');
  assert.equal(pays.length, lands.length, 'a charge is paid once, when its blow leaves');
  assert.equal(r.n[1].paSpent, pays.length);
  assert.ok(r.log.some((e) => e.who === 'a' && e.ev === 'pay' && e.act === 'fe'), 'the Feint that cut it was paid');
});

test('U-53 Ralliement: the next skill costs nothing, once; haste for 6 s', () => {
  assert.equal(AU.AUTO_RULES.rally.haste, 6);
  const rl = act({ id: 'rl', kind: 'skill', role: 'rally', boost: { dur: 6, damage: 1, resist: 1 }, charge: 0.3, power: 0, price: 1 });
  const sk = act({ id: 'sk', kind: 'skill', charge: 0.5, power: 50, price: 3 });
  const cmds = [{ t: 0, skill: 'rl' }, { t: 3, skill: 'sk' }, { t: 8, skill: 'sk' }];
  // no income of points (every light attack dodged): the start point pays the rally, the next skill is free, the one after is refused
  const r = duel(fighter({ hand: true, skills: [rl, sk], light: act({ charge: 0.5 }) }), dummy(), 6, rules({ maxT: 20, react: { dodge: 1 } }), { commands: cmds });
  const pays = r.log.filter((e) => e.ev === 'pay');
  assert.deepEqual(pays.map((e) => [e.act, e.cost, e.pa]), [['rl', 1, 0], ['sk', 0, 0]]);
  const refuse = r.log.find((e) => e.ev === 'refuse');
  assert.ok(refuse && refuse.act === 'sk' && refuse.cost === 3 && refuse.pa === 0, 'the second one is paid at its price: refused');
});

test('RC-1: the first hit of a light attack is certain, each next one 3 % × Speed likely (90 % at most), three at most — the share of each follows', () => {
  const trio = act({ charge: 0.3, hits: [1 / 3, 1 / 3, 1 / 3], gap: 0.1 });
  const freq = (viv) => {
    const r = duel(fighter({ viv, light: trio }), dummy(), 11, rules({ maxT: 3000 }));
    const per = []; let cur = 0;
    for (const e of r.log.filter((x) => x.who === 'a')) { if (e.ev === 'charge') { if (cur) per.push(cur); cur = 0; } else if (e.act === 'light' && e.ev === 'hit') cur++; }
    const n = per.length, f = [1, 2, 3].map((k) => per.filter((c) => c === k).length / n);
    return { n, f };
  };
  for (const viv of [5, 10, 20]) {
    const p = Math.min(0.9, 0.03 * viv), want = [1 - p, p * (1 - p), p * p], { n, f } = freq(viv);
    assert.ok(n > 2000, `${n} actions`);
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(f[k] - want[k]) < 0.025, `Speed ${viv}, ${k + 1} hits: ${f[k].toFixed(3)} for ${want[k].toFixed(3)}`);
  }
  // one hit alone is certain whatever the Speed (a Speed of 0 never draws a second)
  const lone = duel(fighter({ viv: 0.0001, tempo: 1, light: trio }), dummy(), 3, rules({ maxT: 50 }));
  assert.ok(lone.log.filter((e) => e.act === 'light' && e.ev === 'hit').length > 20);
  assert.ok(!lone.log.some((e) => e.act === 'light' && e.ev === 'hit' && e.hit > 1));
});

test('BN-1 and RC-1: the weapon no longer says how many blows — three equal shares, a charge of 1.25 s, the value of its second kept (the neutral weight of the bench)', () => {
  const p = (viv) => Math.min(0.9, 0.03 * viv), E = (viv) => 1 + p(viv) + p(viv) ** 2;
  const per = new Set();
  for (const [w, { hits, gap }] of Object.entries(AD.AUTO_WEAPONS)) {
    const ren = AD.autoRen({ ...ST.REN_BASE, viv: 10 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }, { weapon: w });
    const L = ren.light, n0 = hits.length, sum0 = hits.reduce((a, b) => a + b, 0), e = E(10);
    assert.equal(L.charge, 1.25, `${w}: 1.25 s at Speed 10`); assert.equal(L.hits.length, 3, `${w}: three hits at most`);
    assert.ok(L.hits.every((h) => near(h, sum0 / e)), `${w}: three equal shares of ${sum0}/${e}`);
    // the cycle it takes against the cycle of before (2.916 s of charge, then the gap between its n0 blows): its power and its gauge carry the ratio
    const cyc0 = AD.AUTO_LIGHT.before + (n0 - 1) * L.gap, cyc1 = 1.25 + (e - 1) * L.gap, W = cyc1 / cyc0;
    assert.ok(near(L.gauge, W * n0 / e, 1e-9), `${w}: its gauge ${L.gauge} for ${W * n0 / e}`);
    per.add((L.power / W).toFixed(9));
  }
  assert.equal(per.size, 1, 'the power of its second before the rescale is the same for every weapon');
});

test('U-29: the patient plan keeps the points for the dear skill; a brawler spends at once; the rivals play the same rules, no bonus', () => {
  const cheap = act({ id: 'ch', kind: 'skill', charge: 0.3, power: 10, price: 2, role: 'punish' }), dear = act({ id: 'dr', kind: 'skill', charge: 0.3, power: 10, price: 4, role: 'exploit' });
  // the patient: carrying a skill of 3 points or more, a cheaper one leaves only if 3 remain after it (or the fighter is at the cap)
  const r = duel(fighter({ skills: [cheap, dear], tactic: ['ready', 'never'] }), dummy(), 5, rules({ maxT: 30 }));
  const firstCheap = r.log.find((e) => e.ev === 'pay' && e.act === 'ch');
  assert.ok(firstCheap && (firstCheap.pa >= 3 - 1e-9 || firstCheap.pa + firstCheap.cost >= 4 - 1e-9), `the cheap skill leaves with 3 left, or at the cap: ${JSON.stringify(firstCheap)}`);
  assert.ok(firstCheap.t > 3, 'not at the first point it can be paid');
  // the greedy way (a brawler's: the style greedy) spends it as soon as it is paid
  const g = duel(fighter({ skills: [cheap, dear], tactic: ['ready', 'never'] }), dummy(), 5, rules({ maxT: 30 }), { deciders: { player: AU.autoGreedy } });
  assert.ok(g.log.find((e) => e.ev === 'pay' && e.act === 'ch').t < firstCheap.t, 'the brawler spends first');
  // a rival fighter's duel: same rules, same start, no income bonus, each side's points by its own light hits
  const A = AD.autoRen({ ...ST.REN_BASE }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }), B = AD.autoFoe('marek', AD.autoRaceSheet('marek', 0, 0));
  const duelR = AU.autoDuel(A, B, 12, { log: true });
  for (const [who, side] of [[A.id, 0], [B.id, 1]]) {
    const hits = duelR.log.filter((e) => e.who === who && e.ev === 'hit' && e.pa !== undefined).length;
    assert.equal(duelR.n[side].paGained + duelR.n[side].paLost, hits, 'one point a light hit that landed, nothing else');
  }
});

test('U-53 Ralliement: a rally never makes another rally free (it would pay for itself for ever)', () => {
  const rl = act({ id: 'rl', kind: 'skill', role: 'rally', boost: { dur: 6, damage: 1, resist: 1 }, charge: 0.3, power: 0, price: 1 });
  const r = duel(fighter({ skills: [rl], tactic: ['ready'], light: act({ charge: 0.5 }) }), dummy(), 6, rules({ maxT: 12, react: { dodge: 1 }, pa: { start: 3 } }), { deciders: { player: AU.autoGreedy } });
  const pays = r.log.filter((e) => e.ev === 'pay');
  assert.deepEqual(pays.map((e) => [e.act, e.cost]), [['rl', 1], ['rl', 1], ['rl', 1]], 'three points, three rallies, each paid');
});

test('the race refitted at lot L4 (PB-3: the planner at 50 % in the semi-final and the final, tools/auto-lab.mjs fit, journal Passe CC23 with the Speed\'s rule VIV-1, the three levels, the permanent training and the draught; the pool\'s slope is SL1-1\'s)', () => {
  assert.deepEqual([...AD.AUTO_RACE.pool], [1, 1.075, 1.15]);
  // (fitted again with the rivals' reactions, against a player who reacts a little late: the operator's RB-2, journal Passe CC26)
  // (and with the gauge's decay × 10 / each fighter's Endurance, on the same player: the operator's « Oui, les deux », journal Passe JR2)
  // (and with the skills weighing eight blows of twelve on the gauge, on the same player: the operator's « on devra avoir 2-3 ruptures par combat selon nos actions », journal Passe JR3)
  assert.deepEqual(AD.AUTO_RACE.stage, { 1: 1.279, 2: 1.535 });
  assert.deepEqual(AD.AUTO_RACE.norm, { vessa: 0.88, tobin: 2.166, cassius: 1.312, orla: 0.906, ilse: 1.322, marek: 1.325, rhosk: 1.881 });
  assert.equal(AD.AUTO_BRUTE.usePower, 0.66);
});

test('the words: the price and the points said in both languages, nothing of the uses, the gap or the breath left in the tables of the skills\' pages', () => {
  const slots = (x) => (x.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const key of ['ui.order.price', 'ui.skill.price', 'ui.skill.whenChain', 'ui.skill.whenAllin']) {
    assert.ok(EN[key] && FRT[key], key); assert.equal(slots(EN[key]), slots(FRT[key]), `${key}: the same slots`);
  }
  for (const key of ['ui.order.uses', 'ui.skill.uses', 'ui.skill.gap', 'ui.skill.regen', 'ui.skill.breath']) assert.ok(!(key in EN) && !(key in FRT), `${key} is gone`);
  assert.match(EN['ui.skill.whenAllin'], /last action point/); assert.match(FRT['ui.skill.whenAllin'], /dernier point d’action/);
  assert.match(EN['ui.skill.rally'], /next skill/);
});

test('an older game reads as it was: a save written before the points (no mode, a JSON round trip) plays its bout and the ten days with them, the state holding nothing of them', () => {
  const fresh = G.makeV2(G.newGame(3, 'Ren'));
  const save = JSON.parse(JSON.stringify(fresh));
  delete save.v2.kit.mode; // a save from before the hand by default has no mode key and stays in auto
  let s = save, n = 0;
  while (!(s.day === 2 && s.slot === 'afternoon') && n++ < 40) s = G.advance(s, { type: 'wait' }).state;
  const o = AM.autoOutcome(s);
  assert.ok(['player', 'opponent'].includes(o.winner) && o.duel.t > 20, 'the bout is played');
  // nothing of the points in the saved state: no field of them, the fingerprint from the actions alone
  assert.doesNotMatch(JSON.stringify(s), /"pa":|"paSpent"|"actionPoints"/);
  const again = G.advance(structuredClone(s), { type: 'fight', outcome: { winner: o.winner, playerHp: o.playerHp, playerMaxHp: o.playerMaxHp, opponentHp: o.opponentHp, opponentMaxHp: o.opponentMaxHp, finisher: 'tech' } }).state;
  assert.equal(typeof G.hash(again), 'string');
});
