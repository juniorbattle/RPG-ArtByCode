// The duel played by the computer (src/combat/auto.ts, autoData.ts, autoMatch.ts): the model « La Brute » since lot 1 (the operator's PB-1 « Construire ce
// modèle » and PB-2 « 2, 2, 3, 3, 4 selon le niveau », journal Passe CF3; briefs/combat-auto.md §§ 32-33; journal Passe BL1), on the same rules for every fighter
// (SY-01). Three kinds of proof:
// 1. the port: the final workshop's laboratory copy of the duel (tools/auto-final/sim.mjs) under the set of rules the game plays (`SK2`: `BE1` with an exploit at full strength at least, journal Passe SK2; `BE1`: `BK5`, the haste when
//    hurt alone, the health of SL1-2, the clash and the gauge of BL1-8 and BL1-9, the opener's opening of journal Passe BE1), run beside the game on the game's own fighters, gives the same duels event for event, on inputs that reach every path
//    (the principle of journal Passe P1); tools/auto-final/port-identity.mjs proves the fighters' building too, against the laboratory of the commit before;
// 2. each rule and each table against an oracle written from the decisions (PB-1, PB-2, SY-01, SY-02, SY-04, AC-02, AC-05, AC-08, AC-11, AC-13, AC-16 with PB-3,
//    AC-17, AC-18, DB5-3 for the heavy blow, DB5-4 with RY-3, DB7-1, SL1-2), on hand-made fighters and views, never read from the code;
// 3. the game: every version 2 game plays it, its bouts, challenges and off-screen bouts; today's game (`v2=0`) keeps its own duel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import nodeFs from 'node:fs';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const HANDS = await load('/src/combat/hands.ts');
const AD = await load('/src/combat/autoData.ts');
const AM = await load('/src/combat/autoMatch.ts');
const ST = await load('/src/combat/stats.ts');
const SK = await load('/src/combat/skills.ts');
const L = await load('/src/tournament/lab.ts');
const G = await load('/src/simulation/index.ts');
const PO = await load('/src/tournament/pool.ts');
const VG = await load('/src/simulation/v2gear.ts');
const GEAR_MOD = await load('/src/simulation/gear.ts');
const PROF = await load('/src/combat/profiles.ts');
const { Rng } = await load('/src/core/rng.ts');
const { GENERICS } = await load('/src/narrative/generics.ts');

const RIVALS = Object.keys(ST.RIVAL_SHEETS);
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

// ------------------------------------------------------------------------------------------------- 1. the port (gone with the action points)
// The laboratory's copy of the duel (tools/auto-final/sim.mjs) models the rules of before the action points (journal Passe CC10: PQ-16 replaced the uses, the gaps and the breath): the port
// proof against it is left to its own tool and no longer a test; `tests/combat-pa.test.mjs` proves the new rules against oracles written from the decisions, and the duel stays deterministic.

test('the duel is deterministic: the same fighters, seed and rules give the same script, and a press changes only what follows it', () => {
  const A = AD.autoRen({ ...ST.REN_BASE }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }), B = AD.autoFoe('marek', AD.autoRaceSheet('marek', 0, 0));
  const x = AU.autoDuel(A, B, 31, { log: true }), y = AU.autoDuel(A, B, 31, { log: true });
  assert.deepEqual(x, y);
  assert.notDeepEqual(AU.autoDuel(A, B, 32, { log: true }).log, x.log);
});

// ------------------------------------------------------------------------------------------------- 2. the tables against the decisions

/** the roles of § 32.2 (PB-1), written here: exploit, punish, pierce, breaker, opener, interrupt, ward, parry, haste, slow, load; the second letter is the old gap's class, which the price of the technique reads (a long pause costs a point more: BN-2) */
const ROLE = {
  t1: ['punish', 'R'], t2: ['pierce', 'R'], t3: ['breaker', 'M'], t4: ['exploit', 'L'], d1: ['ward', 'M'], s1: ['haste', 'L'], k_sunder: ['opener', 'M'], k_feint: ['interrupt', 'R'],
  k_iron: ['ward', 'M'], k_parry: ['parry', 'M'], k_cry: ['slow', 'L'], k_focus: ['load', 'L'],
  m_lunge: ['punish', 'R'], m_tempo: ['haste', 'L'], m_brace: ['ward', 'M'], m_wild: ['breaker', 'M'], m_grit: ['load', 'L'], m_riposte: ['pierce', 'R'], m_gild: ['load', 'L'],
  m_shoulder: ['opener', 'M'], m_smite: ['exploit', 'L'], m_aegis: ['ward', 'M'], m_prayer: ['load', 'L'], m_ironfall: ['exploit', 'L'], m_bulwark: ['ward', 'M'], m_resolve: ['load', 'L'],
  m_cleave: ['breaker', 'M'], m_roar: ['slow', 'L'], m_hide: ['ward', 'M'],
};
const PRICE = (role, cls) => (role === 'exploit' ? 4 : role === 'breaker' || cls === 'L' ? 3 : 2);

test('PB-1 with PQ-16: every skill a role and a price in points (no uses, no gap), the light attack of RC-1; no heavy blow (PQ-9, L1 bis)', () => {
  const C = AD.AUTO_CADENCE, c = C.charge, w = C.power;
  assert.deepEqual([C.charge, C.gap, C.effect], [1.8, 3, 3], 'RY-1, RY-2: the rhythm ×3 of SY-03');
  // the model's numbers (§ 32.2), with the blows' weights of journal Passe BE1 (the operator's question of 13/11/2026 on the skills' damage): every skill ×0.55 of the
  // model's ×1.2, the light attack ×1.75 and the heavy blow ×1.5; the exploits ×0.36 their charge (×0.4 in the model) with the opener's opening of 4 s
  assert.deepEqual([AD.AUTO_BRUTE.charge, AD.AUTO_BRUTE.roleCharge.exploit, AD.AUTO_BRUTE.usePower], [0.6, 0.6, 0.66], 'the skills ×0.6 their charge, the exploits ×0.36, each ×0.66 its power');
  assert.deepEqual([AD.AUTO_WEIGHT.light, AD.AUTO_WEIGHT.skills], [1.75, 0.55], 'the blows\' weights (journal Passe BE1)');
  assert.ok(near(AD.AUTO_LIGHT.power, 10.5 / 1.1125) && !('heavy' in AD.AUTO_WEIGHT), 'the light attack\'s weight divided by the mean of a hit: the critical hit takes the heavy blow\'s share (journal Passe CC11)');
  assert.deepEqual([AU.AUTO_RULES.opener, AD.AUTO_SKILLS.d1.ward.dur, AD.AUTO_SKILLS.k_iron.ward.dur], [4, 4.5, 5.6], 'the opener\'s opening 4 s, the protections half as long (journal Passe BE1)');
  assert.deepEqual([AD.AUTO_WEAPONS['training-sword'].hits, AD.AUTO_WEAPONS['imported-blade'].hits, AD.AUTO_WEAPONS['duelist-sabre'].hits], [[0.85, 0.85], [0.8, 0.8], [0.47, 0.47, 0.47]], 'the weapons (journal Passe BE1)');
  assert.equal(SK.SKILLS.heavy.charge[0], 1.7); assert.equal(SK.SKILLS.t4.charge[0], 7.65);
  assert.equal(AD.AUTO_SKILLS.k_sunder.powerK, 1.6, 'Breach ×1.6 at T3 of the action points (journal Passe CC13; ×0.6 at AC-12\'s test before, journal Passe BL1)');
  for (let lv = 1; lv <= SK.MAX_LEVEL; lv++) {
    const ren = AD.autoRen(ST.REN_BASE, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: lv, t4: lv, d1: lv, s1: lv, heavy: lv } }, { weapon: 'imported-blade' });
    assert.deepEqual([ren.light.kind, ren.light.hits.length, ren.light.gap], ['light', 3, 0.32 * C.gap]);
    assert.ok(ren.light.charge === 1.25 && !('ap' in ren.light) && !('price' in ren.light), 'the light attack 1.25 s (BN-1), three hits at most (RC-1: tests/combat-pa.test.mjs), no price');
    assert.ok(!('heavy' in ren), 'no heavy blow: a critical hit takes its place');
    for (const s of ren.skills) {
      const [role, cls] = ROLE[s.id], k = role === 'exploit' ? 0.6 * 0.6 : 0.6;
      assert.equal(s.role, role, s.id); assert.equal(s.price, PRICE(role, cls, s.id), `${s.id}: its price`); assert.ok(!('uses' in s) && !('cooldown' in s) && !('breath' in s) && !('regen' in s), `${s.id}: no uses, no gap, no breath`);
      assert.ok(!('ap' in s), `${s.id}: no AP of the three-button duel`);
      assert.ok(near(s.charge, AD.autoCharge(s.id, lv) * c * k), `${s.id}: its charge`);
      if (s.power) assert.ok(near(s.power, 120 * (AD.autoCharge(s.id, 1) / 7.65) * (AD.AUTO_SKILLS[s.id].powerK ?? 1) * SK.LEVEL_POWER[lv - 1] * w * 0.66), `${s.id}: its power`);
    }
  }
  assert.ok(!AD.autoRen(ST.REN_BASE, { loadout: ['heavy', 't1', 't4', 's1'], levels: {} }).skills.some((s) => s.id === 'heavy'), 'never one of the four');
  // what each role carries besides: Tourbillon cannot be dodged, Fente goes through the guard and a ward, the Feint through the guard; a parry's window of 4 s (LP-4, journal Passe CC13: it was 3 s)
  // that takes 95 %; a support its role's effect (the haste ×0.7 15 s, the slow ×1.4 12 s, the load ×2 and ×1.5 on the gauge, 15 s)
  const one = (id) => AD.autoSkill(id, 1);
  assert.ok(one('t3').undodge && one('t2').pierce && one('t2').pierceWard && one('k_feint').pierce && !one('t1').pierce);
  assert.deepEqual([one('k_parry').ward.dur, one('k_parry').ward.dmg], [4, 0.05]);
  assert.deepEqual([AU.AUTO_RULES.haste, AU.AUTO_RULES.slow, AU.AUTO_RULES.load], [{ k: 0.7, dur: 15 }, { k: 1.4, dur: 12 }, { dmg: 2, gauge: 1.5, dur: 15 }]);
  assert.deepEqual([one('s1').boost.dur, one('k_cry').boost.dur, one('k_focus').boost.dur], [15, 12, 15]);
  for (const id of Object.keys(AD.AUTO_SKILLS)) if (id !== 'heavy') assert.ok(AD.AUTO_ROLES[id], `${id} has a role`);
});

test('SY-01 with PB-1 and PQ-16: the rivals on the same tables, their skills\' prices, the same light attack, each its style', () => {
  const C = AD.AUTO_CADENCE, c = C.charge, w = C.power;
  /** the styles of § 32.2, written here: the dodge and the guard ×, the points spent as soon as they can pay for the brawlers (the greedy plan; Rhosk too since journal Passe CC26, briefs/combat-atb-pa.md § 9), Cassius's brace a parry */
  const STYLE = { vessa: [2, 0.5], tobin: [0.8, 0.4, true], cassius: [1.3, 1.2], orla: [0.6, 1, true], ilse: [0.5, 1.6], marek: [0.3, 1.3], rhosk: [0.3, 0.8, true] };
  for (const id of RIVALS) for (const stage of [0, 1, 2]) {
    const f = AD.autoFoe(id, ST.RIVAL_SHEETS[id], { stage }), p = Math.min(0.9, 0.03 * ST.RIVAL_SHEETS[id].viv), E = 1 + p + p * p;
    // VIV-1 (journal Passe CC23): its pace is the one its sheets were written for, 10 / Speed, whatever the cadence's exponent (its tempo re-expressed)
    assert.ok(near(AU.autoPace(f), 10 / Math.max(1, ST.RIVAL_SHEETS[id].viv), 1e-9), `${id}: its pace the sheet's (10 / Speed)`);
    assert.deepEqual([f.light.kind, f.light.hits.length], ['light', 3], `${id}: its light attack, three hits at most`);
    assert.ok(f.light.charge === 1.25 && f.light.hits.every((h) => near(h, 1.1 / E, 1e-3)), `${id}: 1.25 s, three equal shares of the chain's expected value`);
    const [dodge, guard, greedy] = STYLE[id];
    assert.deepEqual([f.style.dodge, f.style.guard, !!f.style.greedy], [dodge, guard, !!greedy], `${id}: its style`);
    assert.ok(!('heavy' in f), `${id}: no heavy blow`);
    for (const s of f.skills) {
      const [role, cls] = ROLE[s.id], parry = id === 'cassius' && s.id === 'm_brace';
      assert.equal(s.role, parry ? 'parry' : role, `${id} ${s.id}`); assert.equal(s.price, PRICE(role, cls, s.id), `${id} ${s.id}: its price at stage ${stage}`); assert.ok(!('uses' in s) && !('cooldown' in s), `${id} ${s.id}: no uses, no gap`);
      if (s.power) assert.ok(near(s.power, 120 * (s.charge / (c * 0.6 * (role === 'exploit' ? 0.6 : 1)) / 7.65) * w * 0.66), `${id} ${s.id}: its power by its charge`);
    }
    assert.deepEqual(f.tactic, f.skills.map((s) => AD.AUTO_STYLES[id].tactic[s.id] ?? 'auto'), `${id}: its plan`);
    const fam = f.skills.map((s) => (s.ward ? 0 : s.boost ? 1 : 2));
    assert.deepEqual(fam, [...fam].sort(), `${id}: its order (the wards, the supports, then the offensive skills)`);
  }
  // a generic fighter fights in its rival's style
  assert.deepEqual(AD.autoFoe('aldric', ST.RIVAL_SHEETS.marek, { kitOf: 'marek' }).style, AD.autoFoe('marek', ST.RIVAL_SHEETS.marek).style);
  // the chances the match sheet shows (the duel's formulas): the stats, a style, the gear's effects
  assert.deepEqual(AM.autoReactions({ def: 10, viv: 10 }, { atk: 10, viv: 10 }), { dodge: 0.12, guard: 0.35, guardSkill: 0.7, reduce: 0.5 }, 'the stats alone');
  const r = AM.autoReactions({ def: 10, viv: 10, style: { dodge: 2, guard: 0.5 }, gfx: { dodge: 0.5, guardChance: 0.85 } }, { atk: 10, viv: 10 });
  assert.ok(near(r.dodge, 0.12) && near(r.guard, 0.35 * 0.5 * 0.85));
});

// ------------------------------------------------------------------------------------------------- the rules against their oracles (hand-made fighters)

/** a gauge in the old units (what a hit adds at Endurance 10) as the weight the rule of RY-3 takes */
const W = (g) => (g * AU.AUTO_RULES.gauge.blows) / AU.AUTO_RULES.gauge.max;
/** a hand-made fighter: one light attack (power 100, no gauge, one hit, 1 s), a heavy blow that never goes (a charge for ever: no opponent stays open or broken
 *  that long), no skill */
const act = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: act(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', light: act({ charge: 1e7, power: 1 }), brain: 'rival', ...o });
/** the rules with only what a test isolates: no form, no reaction, no gauge decay, the light attack's charge ×1, health ×1, unless given */
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.crit.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 200; r.lightCharge = 1; r.hpScale = 1; r.cap = 0; r.chain = { perViv: 1, pmax: 1 }; r.pa.hit = 0; for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
const blows = (r, who = 'a') => r.log.filter((e) => e.who === who && ['hit', 'guarded', 'dodged'].includes(e.ev));
const duel = (A, B, seed, R, o = {}) => AU.autoDuel(A, B, seed, { rules: R, log: true, ...o });

test('DB7-1: a blow\'s damage is its power × 2·Atk / (Atk + Def); every health ×2.5 (RB-3 on ×3.6: AC-13\'s ×2, the model\'s ×1.2, SL1-2\'s ×1.45, ×0.9 with the clash of BL1-8, ×1.15 with the blows\' weights of journal Passe BE1)', () => {
  for (const [atk, def] of [[15, 10], [10, 20], [7, 7], [22, 16.5]]) {
    const r = duel(fighter({ atk }), dummy({ def, hp: 1000 }), 5, rules());
    assert.equal(blows(r)[0].dmg, Math.round(100 * (2 * atk) / (atk + def)), `${atk} against ${def}`);
  }
  // × 2.5 since the rivals react (the operator's RB-3 « A · Baisser la vie de tous les combattants (× 0,7) », journal Passe CC26)
  assert.equal(AU.AUTO_RULES.hpScale, 2.5);
  assert.equal(AU.autoDuel(fighter({ hp: 500 }), dummy({ hp: 1000 }), 1, { rules: { ...rules(), hpScale: AU.AUTO_RULES.hpScale } }).maxHp[1], 2500);
});

test('AC-05 with PB-1: the guard\'s chance from the stats (35 % at equality, ×2 against a big action seen coming, at most 90 %, × a style), a guarded blow loses 30 to 70 % by the Defence against the Attack (DB5-2 changed), ×0.5 to the guarder\'s gauge (BL1-9, A3; ×2 before)', () => {
  assert.deepEqual(AU.AUTO_RULES.react, { dodge: 0.12, guard: 0.35, skillGuard: 2, cap: 0.9 });
  assert.deepEqual(AU.AUTO_RULES.guard, { base: 0.5, lo: 0.3, hi: 0.7 });
  const freq = (A, B, R) => { const b = blows(duel(A, B, 77, R)); return { p: b.filter((e) => e.ev === 'guarded').length / b.length, b }; };
  const R = rules({ react: { guard: 0.35 }, maxT: 2000 });
  // the share taken off (the oracle: 50 % × 2·Def / (Def + Atk), between 30 and 70 %)
  for (const [def, atk, kind, want, off] of [[10, 10, 'light', 0.35, 0.5], [30, 10, 'light', 0.525, 0.7], [10, 10, 'skill', 0.7, 0.5], [10, 10, 'heavy', 0.7, 0.5], [30, 10, 'skill', 0.9, 0.7], [10, 30, 'light', 0.175, 0.3], [14, 10, 'light', 0.35 * 2 * 14 / 24, 0.5 * 2 * 14 / 24]]) {
    const { p, b } = freq(fighter({ atk, light: act({ kind, charge: 0.2 }) }), dummy({ def }), R);
    assert.ok(Math.abs(p - want) < 0.02, `def ${def}, atk ${atk}, ${kind}: ${p.toFixed(3)} for ${want} (${b.length} blows)`);
    const g = b.find((e) => e.ev === 'guarded'), h = b.find((e) => e.ev === 'hit'), k = (2 * atk) / (atk + def);
    assert.equal(g.dmg, Math.round(100 * k * (1 - off)), `the guard takes ${off * 100} % off`); assert.equal(h.dmg, Math.round(100 * k));
  }
  // a style multiplies the guard's chance: Ilse's shield ×1.6
  assert.ok(Math.abs(freq(fighter({ light: act({ charge: 0.2 }) }), dummy({ style: { dodge: 1, guard: 1.6 } }), R).p - 0.56) < 0.02);
  const certain = rules({ react: { guard: 1, cap: 1 } });
  assert.equal(freq(fighter({ light: act({ pierce: true, charge: 0.2 }) }), dummy(), certain).p, 0, 'a pierce blow is never guarded');
  const brk = (R2) => { const r = duel(fighter({ light: act({ gauge: W(10) }) }), dummy(), 3, R2); const i = r.log.findIndex((e) => e.ev === 'break'); return blows(r).filter((e) => r.log.indexOf(e) < i).length; };
  assert.equal(brk(certain), 14, 'a guarded blow fills the gauge half as much (BL1-9)'); assert.equal(brk(rules()), 7);
});

test('AC-05 with SY-01: the dodge from the Speed (12 % at equality, × a style); a fighter charging anything but its light attack neither guards nor dodges', () => {
  const R = rules({ react: { dodge: 0.12 }, maxT: 2000 });
  for (const [vd, va, st, want] of [[10, 10, 1, 0.12], [20, 10, 1, 0.16], [10, 20, 1, 0.08], [10, 10, 2, 0.24], [10, 10, 0.3, 0.036]]) {
    const b = blows(duel(fighter({ viv: va, light: act({ charge: 0.2 }) }), dummy({ viv: vd, style: { dodge: st, guard: 1 } }), 9, R));
    const p = b.filter((e) => e.ev === 'dodged').length / b.length;
    assert.ok(Math.abs(p - want) < 0.02, `${vd} against ${va}, style ×${st}: ${p.toFixed(3)} for ${want}`);
  }
  const sure = rules({ react: { dodge: 1 }, maxT: 2000 });
  const exposed = (kind) => blows(duel(fighter(), dummy({ light: act({ kind, charge: 1e7 }) }), 4, sure)).filter((e) => e.t > 0.6);
  assert.ok(exposed('light').every((e) => e.ev === 'dodged'));
  assert.ok(exposed('skill').every((e) => e.ev === 'hit')); assert.ok(exposed('heavy').every((e) => e.ev === 'hit'));
  // Tourbillon's role: never dodged
  assert.ok(blows(duel(fighter({ light: act({ undodge: true, charge: 0.2 }) }), dummy(), 9, sure)).every((e) => e.ev === 'hit'));
});

test('SY-04: one draw per blow — a reaction’s draw keyed by the striker, its action’s rank and the hit’s rank; a choice changes only what follows from it', () => {
  const R = rules({ react: { dodge: 0.3 }, maxT: 60 }), seed = 321;
  const r = duel(fighter({ light: act({ hits: [0.5, 0.5], charge: 0.5 }) }), dummy(), seed, R);
  let k = 0, j = 0, n = 0;
  for (const e of r.log.filter((x) => x.who === 'a')) {
    if (e.ev === 'charge') { k++; j = 0; continue; }
    j++; n++;
    assert.equal(e.ev === 'dodged', AU.autoDraw(seed, 0, k, j, 1) < 0.3, `action ${k}, hit ${j}`);
  }
  assert.ok(n > 50);
  const sk = act({ id: 'sk', kind: 'skill', charge: 0.5, price: 1, hits: [0.5, 0.5] });
  const a = duel(fighter({ light: act({ hits: [0.5, 0.5], charge: 0.5 }) }), dummy(), seed, R), b = duel(fighter({ light: act({ hits: [0.5, 0.5], charge: 0.5 }), skills: [sk], tactic: ['ready'] }), dummy(), seed, R);
  const reactions = (x) => x.log.filter((e) => e.who === 'a' && !['charge', 'pay', 'refuse'].includes(e.ev)).map((e) => `${e.ev}:${e.t}`);
  assert.equal(b.log.find((e) => e.who === 'a' && e.ev === 'charge').act, 'sk', 'the skill at the first choice');
  assert.deepEqual(reactions(a).slice(2), reactions(b).slice(2), 'the same reactions from the second action on');
});

test('AC-02: an enchaînement strikes its hits `gap` apart, each its share of the power, each guarded or dodged alone', () => {
  const A = () => fighter({ light: act({ hits: [0.4, 0.4, 0.4], gap: 0.22 }) });
  const first = blows(duel(A(), dummy(), 6, rules({ maxT: 60 }))).slice(0, 3);
  assert.deepEqual(first.map((e) => e.hit), [1, 2, 3]);
  assert.ok(Math.abs(first[1].t - first[0].t - 0.22) < 0.011 && Math.abs(first[2].t - first[1].t - 0.22) < 0.011);
  for (const e of first) assert.equal(e.dmg, 40);
  const r = duel(A(), dummy(), 6, rules({ react: { dodge: 0.3 }, maxT: 60 })), actions = [];
  for (const e of r.log.filter((x) => x.who === 'a')) { if (e.ev === 'charge') actions.push([]); else actions[actions.length - 1].push(e.ev); }
  assert.ok(actions.some((evs) => evs.includes('dodged') && evs.includes('hit')));
  assert.equal(AD.autoSkill('t1', 1).hits.length, 2); assert.equal(AD.autoSkill('t3', 1).hits.length, 3);
  assert.deepEqual(['training-sword', 'imported-blade', 'duelist-sabre'].map((w) => AD.autoLight(w).hits.length), [3, 3, 3], 'RC-1: three hits at most whatever the weapon');
  // the light attack's charge is its own 1.25 s since the action points; the rules' multiplier (1.35 before) stays a laboratory knob at 1
  assert.equal(AU.AUTO_RULES.lightCharge, 1);
  const c = duel(fighter(), dummy(), 6, rules({ lightCharge: 1.35, maxT: 30 })).log.filter((e) => e.who === 'a' && e.ev === 'charge');
  assert.ok(near(c[1].at - c[1].t, 1.35, 0.011));
});

test('PQ-16: a skill leaves as many times as its price lets the points go, nothing else gaps it', () => {
  const sk = act({ id: 'sk', kind: 'skill', charge: 1, price: 1 });
  const starts = duel(fighter({ skills: [sk], tactic: ['ready'] }), dummy(), 2, rules({ maxT: 120, pa: { start: 3 } })).log.filter((e) => e.act === 'sk' && e.ev === 'charge').map((e) => e.t);
  assert.equal(starts.length, 3, 'three points, a price of one, no income: three uses, then never again');
  // with no pause, the three leave one right after the other (a light attack of one second between them at most)
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] < 4);
  for (const id of ['t1', 't4', 'k_cry']) assert.ok(!('uses' in AD.autoSkill(id, 3)) && AD.autoSkill(id, 3).price === AD.AUTO_PRICE[id]);
});

test('PB-1: the opening (« la faille ») — neither guard nor dodge, ×1.25 taken; made by an opener (4 s), an interrupt (6 s, its action cut, its use spent, 1 s before it acts), a parry (a big blow taken, 6 s) or a big action dodged (2.5 s)', () => {
  // (an opener's opening 4 s: the laboratory's 8 shortened to 5 at AC-12's test, journal Passe BL1, then to 4 with the blows' weights, journal Passe BE1)
  assert.deepEqual([AU.AUTO_RULES.open.dmg, AU.AUTO_RULES.whiff, AU.AUTO_RULES.opener, AU.AUTO_RULES.interrupt, AU.AUTO_RULES.parry], [1.25, 2.5, 4, { open: 6, stagger: 1 }, { open: 6, dur: 4 }]);
  // an opener: the target certain to guard and dodge takes every blow for 4 s after it, ×1.25
  const sure = rules({ react: { dodge: 0, guard: 1, cap: 1 }, maxT: 30 });
  const opener = act({ id: 'op', kind: 'skill', role: 'opener', charge: 1, price: 1, pierce: true });
  const r = duel(fighter({ skills: [opener], tactic: ['ready'], light: act({ charge: 0.5 }) }), dummy(), 3, sure);
  const hitOp = r.log.find((e) => e.act === 'op' && e.ev === 'hit'), after = blows(r).filter((e) => e.act === 'light' && e.t > hitOp.t);
  assert.ok(after.filter((e) => e.t < hitOp.t + 4 - 0.01).every((e) => e.ev === 'hit' && e.dmg === 125), 'open: every blow lands, ×1.25');
  assert.ok(after.filter((e) => e.t > hitOp.t + 4 + 0.01).every((e) => e.ev === 'guarded'), 'closed after 4 s');
  // an interrupt: the target charging a big action has it cut (its use spent), acts again 1 s later, open 6 s
  const big = act({ id: 'big', kind: 'skill', charge: 20, power: 500, price: 1 }), feint = act({ id: 'fe', kind: 'skill', role: 'interrupt', charge: 1, power: 10, price: 1 });
  const B = dummy({ skills: [big], tactic: ['ready'], light: act({ charge: 5, power: 1 }) });
  const r2 = duel(fighter({ skills: [feint], tactic: ['ready'], light: act({ charge: 30 }) }), B, 4, rules({ maxT: 40 }));
  const cut = r2.log.find((e) => e.ev === 'interrupt');
  assert.ok(cut && cut.act === 'big' && cut.who === 'a', 'the big action cut');
  const next = r2.log.find((e) => e.who === 'b' && e.ev === 'charge' && e.t > cut.t);
  assert.ok(near(next.t, cut.t + 1, 0.011), 'it acts again 1 s later');
  assert.ok(!r2.log.some((e) => e.act === 'big' && e.ev === 'hit' && e.t < cut.t + 1 + 19), 'the charge cut never lands, and costs nothing (a new charge of the same skill needs its 20 s again)');
  assert.equal(r2.log.filter((e) => e.who === 'b' && e.ev === 'pay').length, r2.log.filter((e) => e.act === 'big' && e.ev === 'hit').length, 'nothing is paid for a charge that was cut');
  // a parry: a big blow landing in its 3 s window is taken whole, its striker open 6 s; a light blow is not parried
  const parry = act({ id: 'pa', kind: 'skill', role: 'parry', charge: 0.5, price: 1, ward: { dur: 3, dmg: 0.05, gauge: 0.5 } });
  const strike = act({ id: 'st', kind: 'skill', charge: 2, power: 300, price: 1 });
  const r3 = duel(dummy({ id: 'a', side: 'ren', brain: 'player', skills: [parry], tactic: ['ready'] }), fighter({ id: 'b', side: 'foe', brain: 'rival', skills: [strike], tactic: ['ready'], light: act({ charge: 1e7 }) }), 5, rules({ maxT: 10 }));
  const pa = r3.log.find((e) => e.ev === 'parry');
  assert.ok(pa && pa.who === 'a' && pa.act === 'st', 'the big blow parried');
  assert.ok(!r3.log.some((e) => e.act === 'st' && e.ev === 'hit'), 'no damage');
  // a big action dodged: its striker open 2.5 s (the target then lands everything)
  const dodgeAll = rules({ react: { dodge: 1, guard: 1, cap: 1 }, maxT: 30 });
  const r4 = duel(fighter({ skills: [act({ id: 'sw', kind: 'skill', charge: 1, power: 50, price: 1 })], tactic: ['ready'], light: act({ charge: 40 }) }), dummy({ light: act({ charge: 0.3, power: 10 }) }), 6, dodgeAll);
  const wh = r4.log.find((e) => e.act === 'sw' && e.ev === 'dodged'), back = blows(r4, 'b').filter((e) => e.t > wh.t);
  assert.ok(back.filter((e) => e.t < wh.t + 2.5 - 0.01).every((e) => e.ev === 'hit') && back.some((e) => e.t > wh.t + 2.5 + 0.01 && e.ev !== 'hit'));
});

test('PB-1: the roles in the blow — the exploit ×2 in an opening, a break or on a fighter charging a big action and ×1 else (SK-6, journal Passe SK2; ×0.6 before), the punish ×1.7 on a fighter charging a big action, the piercer through a ward, the supports on the charges and the next blow', () => {
  assert.deepEqual([AU.AUTO_RULES.exploit, AU.AUTO_RULES.punish], [{ hi: 2, lo: 1 }, 1.7]);
  const dmgOf = (A, B, id) => { const b = blows(duel(A, B, 7, rules({ maxT: 60 }))).find((e) => e.act === id); assert.ok(b, `${id} lands`); return b.dmg; };
  const ex = act({ id: 'ex', kind: 'skill', role: 'exploit', charge: 1, power: 100, price: 1 }), pu = act({ id: 'pu', kind: 'skill', role: 'punish', charge: 1, power: 100, price: 1 });
  const charging = dummy({ skills: [act({ id: 'big', kind: 'skill', charge: 50, price: 1, power: 1 })], tactic: ['ready'] });
  assert.equal(dmgOf(fighter({ skills: [ex], tactic: ['ready'], light: act({ charge: 9 }) }), dummy(), 'ex'), 100, 'the exploit ×1 on a fighter at rest (SK-6, journal Passe SK2: at full strength at least)');
  assert.equal(dmgOf(fighter({ skills: [ex], tactic: ['ready'], light: act({ charge: 9 }) }), charging, 'ex'), 200, 'the exploit ×2 on a fighter charging a big action');
  assert.equal(dmgOf(fighter({ skills: [pu], tactic: ['ready'], light: act({ charge: 9 }) }), dummy(), 'pu'), 100);
  assert.equal(dmgOf(fighter({ skills: [pu], tactic: ['ready'], light: act({ charge: 9 }) }), charging, 'pu'), 170, 'the punish ×1.7');
  // a ward takes its share off; the piercer goes through it
  const warded = dummy({ skills: [act({ id: 'w', kind: 'skill', charge: 0.1, price: 1, ward: { dur: 50, dmg: 0.4, gauge: 1 } })], tactic: ['ready'] });
  assert.equal(dmgOf(fighter({ light: act({ charge: 2 }) }), warded, 'light'), 40);
  assert.equal(dmgOf(fighter({ light: act({ charge: 2, pierceWard: true }) }), warded, 'light'), 100);
  // the haste: the fighter's charges ×0.7 for 15 s; the slow: the opponent's ×1.4 for 12 s; the load: the next skill or heavy blow ×2 (×1.5 on the gauge)
  const haste = act({ id: 'h', kind: 'skill', role: 'haste', charge: 0.5, price: 1, boost: { dur: 15, dmg: 1, gauge: 1 } });
  const ch = duel(fighter({ skills: [haste], tactic: ['ready'] }), dummy(), 1, rules({ maxT: 20 })).log.filter((e) => e.who === 'a' && e.ev === 'charge' && e.act === 'light');
  assert.ok(near(ch[0].at - ch[0].t, 0.7, 0.011), 'the haste ×0.7');
  const slow = act({ id: 'sl', kind: 'skill', role: 'slow', charge: 0.5, price: 1, boost: { dur: 12, dmg: 1, gauge: 1 } });
  const B = dummy({ light: act({ charge: 1, power: 1 }) }), sl = duel(fighter({ skills: [slow], tactic: ['ready'], light: act({ charge: 30 }) }), B, 1, rules({ maxT: 20 }));
  const land = sl.log.find((e) => e.ev === 'boost').t, bc = sl.log.find((e) => e.who === 'b' && e.ev === 'charge' && e.t > land);
  assert.ok(near(bc.at - bc.t, 1.4, 0.011), 'the slow ×1.4 on the opponent');
  const load = act({ id: 'lo', kind: 'skill', role: 'load', charge: 0.5, price: 2, boost: { dur: 15, dmg: 2, gauge: 1.5 } }), hit = act({ id: 'hi', kind: 'skill', charge: 0.5, power: 100, price: 1 });
  const lr = duel(fighter({ skills: [load, hit], tactic: ['ready', 'ready'], light: act({ charge: 30 }) }), dummy(), 1, rules({ maxT: 20, pa: { start: 4 } })), hits = blows(lr).filter((e) => e.act === 'hi');
  assert.deepEqual([hits[0].dmg, hits[1].dmg], [200, 100], 'the load on the next offensive action only');
});

test('DB5-4 (A3) with RY-3 (A3) and BL1-9 (A3): the break — a gauge of 70 broken by 12 blows by default (journal Passe JR3; 14 before), stunned 10 s (the iron ring 7), ×1.4 taken, its charge paused, its enchaînement cut; the decay', () => {
  // (the clash left out: the striker's light attacks land every second, the stunned one's would meet one of them)
  const B = dummy({ light: act({ charge: 30, power: 1 }) }), r = duel(fighter({ light: act({ gauge: W(10) }) }), B, 8, rules({ maxT: 200, clash: undefined }));
  const brk = r.log.find((e) => e.ev === 'break' && e.who === 'b'), b = blows(r), i = b.findIndex((e) => e.t > brk.t);
  assert.equal(b.filter((e) => e.t <= brk.t).length, 7);
  assert.ok(b.slice(i).filter((e) => e.t < brk.t + 10).every((e) => e.dmg === 140), 'the damage ×1.4 while stunned (RY-3)');
  assert.ok(b.find((e) => e.t > brk.t + 10).dmg === 100, 'back to ×1 after');
  const charge = r.log.find((e) => e.who === 'b' && e.ev === 'charge'), landed = r.log.find((e) => e.who === 'b' && ['hit', 'guarded', 'dodged'].includes(e.ev));
  const stuns = r.log.filter((e) => e.ev === 'break' && e.who === 'b' && e.t < landed.t).length;
  assert.ok(stuns >= 2 && Math.abs(landed.t - (charge.at + 10 * stuns)) < 0.011, 'its charge paused by each stun');
  const ring = duel(fighter({ light: act({ gauge: W(10) }) }), dummy({ light: act({ charge: 30, power: 1 }), gfx: { stun: 0.7 } }), 8, rules({ maxT: 200 }), { trace: true });
  const rb = ring.log.find((e) => e.ev === 'break' && e.who === 'b');
  assert.equal(rb.dur, 7, 'the iron ring: its break 7 s (the trace says it)');
  const C = dummy({ light: act({ charge: 0.5, power: 1, hits: [0.2, 0.2, 0.2, 0.2, 0.2], gap: 1 }), gauge: 0 });
  const r2 = duel(fighter({ light: act({ charge: 1.25, gauge: W(70) }) }), C, 1, rules({ maxT: 20 }));
  const b2 = r2.log.find((e) => e.ev === 'break' && e.who === 'b');
  assert.equal(r2.log.filter((e) => e.who === 'b' && e.ev === 'hit' && e.t > b2.t && e.t < b2.t + 10).length, 0, 'no hit of its chain during its stun');
  // BL1-9's 0.3 a second is the one of Endurance 10 since journal Passe JR2 (the test below)
  assert.equal(AU.AUTO_RULES.gauge.decay, 0.3);
  assert.deepEqual([AU.AUTO_RULES.gauge.max, AU.AUTO_RULES.gauge.blows, AU.AUTO_RULES.gauge.guardMul, AU.AUTO_RULES.brk.stun, AU.AUTO_RULES.brk.dmg], [70, 12, 0.5, 10, 1.4]);
  const plain = (end) => { const x = duel(fighter({ light: act({ charge: 1, gauge: 1 }) }), dummy({ end }), 1, rules({ gauge: { decay: 0 }, maxT: 400 })); const k = x.log.find((e) => e.ev === 'break'); return blows(x).filter((e) => e.t <= k.t).length; };
  assert.deepEqual([plain(10), plain(20)], [12, 24]);
  assert.ok(near(AD.autoLight('imported-blade').gauge, 0.6030, 1e-3), 'the light attack\'s gauge, rescaled to the cycle it takes since RC-1 (tests/combat-pa.test.mjs)'); assert.equal(AD.autoSkill('t4', 1).gauge, 8); assert.ok(near(AD.autoSkill('t3', 1).gauge, 11.2)); assert.equal(AD.autoSkill('k_sunder', 1).gauge, 8, 'Breach, an opener, at an ordinary weight (SK-10, journal Passe SK2)');
  // a traced blow carries its target's gauge right after it (the arena reads it)
  const tr = duel(fighter({ light: act({ gauge: 1 }) }), dummy(), 1, rules({ maxT: 5 }), { trace: true }), h = tr.log.find((e) => e.ev === 'hit');
  assert.ok(near(h.g, (70 / 12), 0.006) && h.s.length === 2);
});

test('JR2 (A3, the operator\'s « Oui, les deux » of 26/12/2026): the gauge empties × 10 / its fighter\'s Endurance, as it fills — a blow a second takes the same time to wear off whatever the Endurance; a Winding Blow never empties a gauge faster', () => {
  assert.deepEqual([5, 10, 20, 30].map((e) => +AU.autoGaugeDecay(e).toFixed(4)), [0.6, 0.3, 0.15, 0.1]);
  // a blow worth two (2 × 70 / 12 points at Endurance 10) every 4 s and more: what each leaves on the gauge, against the rule written out
  for (const end of [10, 20, 30]) {
    const r = duel(fighter({ light: act({ charge: 4, gauge: 2 }) }), dummy({ end }), 1, rules({ gauge: { decay: 0.3 }, start: 0, maxT: 30 }), { trace: true });
    const hits = r.log.filter((e) => e.ev === 'hit' && e.who === 'a'); let g = 0, last = null;
    assert.ok(hits.length > 4, `${hits.length} blows`);
    for (const h of hits) { if (g > 60) break; /* the next one breaks */ if (last) g = Math.max(0, g - 0.3 * (10 / end) * (h.t - last.t)); g += 2 * (70 / 12) * (10 / end); assert.ok(near(h.g, g, 0.03), `Endurance ${end}, at ${h.t}: ${h.g} for ${g}`); last = h; }
    // the share of a blow that wears off between two is the same for all: 0.3 × 4 s of 2 × 70 / 12 points
    const share = 1 - (hits[1].g - hits[0].g) / hits[0].g;
    assert.ok(near(share, 1.2 / (140 / 12), 0.01), `Endurance ${end}: ${share} of a blow worn off in 4 s`);
  }
  // its own Endurance, never the one a mark lowers for a time (read in the source: `f.x.end`)
  assert.match(nodeFs.readFileSync(new URL('../src/combat/auto.ts', import.meta.url), 'utf8'), /f\.g - autoGaugeDecay\(f\.x\.end, R\) \* \(t - f\.gT\)/);
});

test('JR3 (A3, the operator\'s « Oui voila on devra avoir 2-3 ruptures par combat selon nos actions et etc... » of 27/12/2026): a skill weighs eight of the gauge\'s twelve blows, a breaker at most 1.4 of it, a townsperson\'s blow half; no blow alone breaks an empty gauge at Endurance 10', () => {
  assert.equal(AU.AUTO_RULES.gauge.blows, 12);
  const weights = {};
  for (const id of Object.keys(AD.AUTO_SKILLS).filter((x) => x !== 'heavy')) {
    const a = AD.autoSkill(id, 1); if (!a.gauge) continue;
    weights[id] = a.gauge;
    assert.ok(a.gauge >= 8 && a.gauge <= 8 * 1.4 + 1e-9, `${id}: ${a.gauge} blows`);
    assert.ok(a.gauge < AU.AUTO_RULES.gauge.blows, `${id}: never the whole gauge at once`);
  }
  assert.ok(weights.t1 === 8 && near(weights.t3, 11.2) && near(weights.m_wild, 11.2) && near(weights.m_cleave, 11.2) && near(weights.b_rend, 10.4));
  // a rival's own skill weighs what it weighs in Ren's hands (the same rules for every fighter); the townsfolk's half
  for (const foe of ['vessa', 'tobin', 'cassius', 'orla', 'ilse', 'marek', 'rhosk']) for (const a of AD.autoFoeActions(foe, 0).skills) if (a.gauge) assert.ok(near(a.gauge, weights[a.id]), `${foe}'s ${a.id}`);
  for (const kit of Object.keys(AD.AUTO_TOWN_KITS)) for (const a of AD.autoFoeActions(kit, 0).skills) if (a.gauge) assert.equal(a.gauge, 4, `${kit}: ${a.id}`);
});

test('JR3: who breaks is decided by what the fighters do — Ren\'s skills break a rival two or three times where his light attack alone does it less often, and his answers keep him up', () => {
  const ren = AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1 } }, {}); ren.hand = true;
  const quick = Array.from({ length: 160 }, (_, i) => ({ t: 2 + i * 3, skill: ren.skills[i % ren.skills.length].id }));
  const run = (o) => { let n = 0, me = 0, foe = 0; for (const id of ['vessa', 'tobin', 'cassius', 'orla', 'ilse', 'marek', 'rhosk']) for (let seed = 1; seed <= 16; seed++) { const r = AU.autoDuel(ren, AD.autoFoe(id, AD.autoRaceSheet(id, 1, 1)), seed, o); n++; me += r.n[0].breaks; foe += r.n[1].breaks; } return { me: me / n, foe: foe / n }; };
  const idle = run({ commands: [] }), skills = run({ commands: quick }), answers = run({ commands: quick, reactPolicy: HANDS.labReactPolicy('ontime') });
  const say = JSON.stringify({ idle, skills, answers });
  assert.ok(skills.foe >= 2 && skills.foe <= 3 && answers.foe >= 2 && answers.foe <= 3, `two or three with his skills: ${say}`);
  assert.ok(idle.foe < skills.foe - 0.7, `fewer without them: ${say}`);
  assert.ok(answers.me < skills.me - 0.2 && skills.me < idle.me - 0.4 && answers.me < 1.3, `his own breaks fall as he strikes and answers: ${say}`);
});

test('JR5 (A3, the operator\'s « ×3 au plus » of 27/12/2026): no opponent of Ren\'s has more than three times his health in the bout, and its blows give back what the ceiling took', () => {
  assert.deepEqual([AD.AUTO_RACE.gap, AD.AUTO_RACE.blow], [3, 1]);
  // the rule on hand-made numbers: under the ceiling the very same fighter; over it the health at three times, the blows × what was over
  const foe = AD.autoFoe('rhosk', { hp: 1200, atk: 12, def: 10, end: 13, viv: 5 });
  assert.equal(AD.autoGap(foe, 400), foe); assert.equal(foe.dealt, undefined);
  const cut = AD.autoGap(foe, 300);
  assert.ok(near(cut.hp, 900) && near(cut.dealt, 4 / 3)); assert.deepEqual([cut.atk, cut.def, cut.end, cut.viv, cut.skills], [foe.atk, foe.def, foe.end, foe.viv, foe.skills], 'nothing else of its sheet moves');
  assert.ok(near(AD.autoGap(foe, 360).dealt * AD.autoGap(foe, 360).hp, 1200), 'health Ren adds raises its bar with his and softens its blows by as much');
  // `dealt` in the duel: every blow of that fighter × it, the other's untouched, up to the cap of an action
  const ren = AD.autoRen({ ...ST.REN_BASE, hp: 9000 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }), first = (f) => { const l = AU.autoDuel(ren, f, 11, { log: true }).log, h = (who) => l.find((e) => e.who === who && e.ev === 'hit' && !e.crit)?.dmg; return [h('ren'), h('rhosk')]; };
  const [a, b] = first(foe), [a2, b2] = first({ ...foe, dealt: 2 });
  assert.equal(a, a2); assert.ok(Math.abs(b2 - 2 * b) <= 1 && b > 3, `${b} then ${b2}`);
  // the game's bouts (whole games of two players): the ceiling holds in each, some are cut and hit harder, an injured rival still weaker
  let n = 0, over = 0;
  for (const pn of ['planner', 'curious']) for (const seed of [3, 7, 12, 19]) L.autoplay(seed, { name: 'w', skill: 0.6, choose: (s) => {
    const act = L.POLICIES[pn].choose(s), kind = act.type === 'fight' ? 'bout' : act.type === 'challengeResult' ? 'challenge' : null;
    if (kind) {
      const o = AM.autoBoutOf(s, kind), c = s.competitors[o.foeId], share = c ? PO.rivalMods(c).hp ?? 1 : 1; n++;
      assert.ok(o.foe.hp <= 3 * o.ren.hp * share + 1e-6, `${pn} ${seed} day ${s.day} ${o.foeId}: ${o.foe.hp} for ${o.ren.hp}`);
      const sheet = GENERICS[o.foeId] || !c ? null : AD.autoRaceSheet(o.foeId, o.stage, o.round, { preparation: c.preparation });
      if (o.foe.dealt) { over++; assert.ok(o.foe.dealt > 1 && near(o.foe.hp, 3 * o.ren.hp * share, 1e-6)); if (sheet) assert.ok(near(o.foe.dealt, sheet.hp / (3 * o.ren.hp), 1e-6)); }
      else if (sheet) assert.ok(near(o.foe.hp, sheet.hp * share, 1e-6), 'under the ceiling, its own sheet');
    }
    return act;
  } }, 'Ren', 260, 'v2');
  assert.ok(n > 40 && over >= 5 && over < n / 2, `${over} of ${n}`);
  // two rivals off screen keep their sheets
  const x = AD.autoOffscreen('rhosk', 'vessa', { stage: 2, seed: 5 }); assert.equal(x.maxHp[0], Math.round(AD.autoRaceSheet('rhosk', 2).hp * AU.AUTO_RULES.hpScale));
});

test('JR3: a guard whose first hit breaks its fighter guards the next ones no more', () => {
  const two = act({ id: 'two', kind: 'skill', charge: 3, power: 100, gauge: 60, hits: [0.5, 0.5], price: 1 });
  const striker = fighter({ id: 'b', side: 'foe', light: act({ charge: 60 }), skills: [two], tactic: ['ready'] });
  const r = AU.autoDuel(fighter({ light: act({ charge: 60 }) }), striker, 5, { rules: rules({ start: 0, maxT: 5, pa: { start: 4 } }), log: true, trace: true, reactions: [{ t: 1, how: 'guard' }] });
  const seq = r.log.filter((e) => (e.who === 'b' && e.act === 'two' && ['hit', 'guarded'].includes(e.ev)) || (e.who === 'a' && e.ev === 'break')).map((e) => e.ev);
  assert.deepEqual(seq, ['guarded', 'break', 'hit']);
});

test('BL1-8: the clash — two blows leaving within 0.3 s of each other: two of the same weight meet (no damage, nothing to the gauges, both spent, each back after 0.4 s + 0.6 s × its own draw); a skill or a heavy blow against a light attack goes through, the light attack lost', () => {
  assert.deepEqual(AU.AUTO_RULES.clash, { w: 0.3, recoil: 0.4, spread: 0.6 });
  const seed = 7, R = rules({ start: 0, maxT: 3 });
  // the oracle: the recoil's own keyed draw (the side, its action's rank, the purpose 5)
  const back = (i, acts, t) => +(t + 0.4 + 0.6 * AU.autoDraw(seed, i, acts, 0, 5)).toFixed(2);
  const lands = (r, who, t0, t1) => r.log.filter((e) => e.who === who && ['hit', 'guarded', 'dodged'].includes(e.ev) && e.t >= t0 && e.t < t1);
  // two light attacks leaving together
  const pair = (cb) => duel(fighter({ light: act({ gauge: 1 }) }), dummy({ light: act({ charge: cb, gauge: 1 }) }), seed, R, { trace: true });
  const r = pair(1), c = r.log.find((e) => e.ev === 'clash');
  assert.deepEqual([c.t, c.who, c.act, c.vs, c.beat], [1, 'a', 'light', 'light', undefined]);
  assert.equal(lands(r, 'a', 0, 1.3).length + lands(r, 'b', 0, 1.3).length, 0, 'neither blow lands');
  assert.deepEqual(c.s, [0, 0], 'nothing to the gauges');
  for (const [who, i] of [['a', 0], ['b', 1]]) assert.equal(r.log.filter((e) => e.who === who && e.ev === 'charge')[1].t, back(i, 1, 1), `${who} back after its recoil`);
  const n = AU.autoDuel(fighter({ light: act({ gauge: 1 }) }), dummy({ light: act({ charge: 1, gauge: 1 }) }), seed, { rules: R }).n, met = r.log.filter((e) => e.ev === 'clash' && !e.beat).length;
  assert.deepEqual([n[0].clashes, n[1].clashes], [met, met], 'each side counts its clashes');
  // the window: 0.29 s apart they meet, 0.31 s apart both land
  assert.equal(pair(1.29).log.find((e) => e.ev === 'clash')?.t, 1);
  const far = pair(1.31);
  assert.ok(!far.log.some((e) => e.ev === 'clash' && e.t < 1.5)); assert.equal(lands(far, 'a', 0, 1.1).length, 1); assert.equal(lands(far, 'b', 1.3, 1.4).length, 1);
  // a skill against a light attack: the skill lands, the light attack is lost and its striker back after its recoil
  const sk = (id, o = {}) => act({ id, kind: 'skill', role: 'punish', charge: 1, price: 1, ...o });
  const r3 = duel(fighter({ skills: [sk('s')], tactic: ['ready'] }), dummy({ light: act({ charge: 1.1 }) }), seed, R), c3 = r3.log.find((e) => e.ev === 'clash');
  assert.deepEqual([c3.t, c3.who, c3.act, c3.beat], [1, 'b', 'light', 's']);
  assert.equal(lands(r3, 'a', 1, 1.01)[0]?.act, 's', 'the skill lands'); assert.equal(lands(r3, 'b', 0, 1.3).length, 0, 'the light attack lost');
  assert.equal(r3.log.filter((e) => e.who === 'b' && e.ev === 'charge')[1].t, back(1, 1, 1));
  // a light attack against a skill about to leave: the light attack lost, the skill lands when its charge ends
  const r4 = duel(fighter(), dummy({ skills: [sk('t', { charge: 1.2 })], tactic: ['ready'] }), seed, R), c4 = r4.log.find((e) => e.ev === 'clash');
  assert.deepEqual([c4.t, c4.who, c4.act, c4.beat], [1, 'a', 'light', 't']);
  assert.equal(lands(r4, 'a', 0, 1.3).length, 0); assert.equal(lands(r4, 'b', 1.2, 1.21)[0]?.act, 't');
  assert.equal(r4.log.filter((e) => e.who === 'a' && e.ev === 'charge')[1].t, back(0, 1, 1));
  // two skills: they meet, both uses spent
  const r5 = duel(fighter({ skills: [sk('s')], tactic: ['ready'] }), dummy({ skills: [sk('t')], tactic: ['ready'] }), seed, rules({ start: 0, maxT: 30 })), c5 = r5.log.find((e) => e.ev === 'clash');
  assert.deepEqual([c5.t, c5.who, c5.act, c5.vs], [1, 'a', 's', 't']);
  assert.equal(r5.log.filter((e) => (e.act === 's' || e.act === 't') && e.ev === 'charge').length, 2, 'each skill charged once, never again (its point spent: a clash pays both skills)');
  // a ward leaving at the same moment does not clash
  const ward = act({ id: 'w', kind: 'skill', role: 'ward', charge: 1, price: 1, power: undefined, ward: { dur: 5, dmg: 0.5, gauge: 1 } });
  const r6 = duel(fighter(), dummy({ skills: [ward], tactic: ['ready'] }), seed, R);
  assert.ok(!r6.log.some((e) => e.ev === 'clash')); assert.equal(lands(r6, 'a', 1, 1.01).length, 1);
});

test('AC-08: each fighter\'s form of the day, ±15 %, from its own stream: the duel\'s other draws are the same without it', () => {
  const forms = [];
  for (let s = 1; s <= 300; s++) { const r = duel(fighter(), dummy({ hp: 50 }), s, rules({ form: 0.15 })); forms.push(...r.form); assert.equal(blows(r)[0].dmg, Math.max(1, Math.round(100 * r.form[0]))); }
  assert.ok(Math.min(...forms) >= 0.85 && Math.max(...forms) <= 1.15 && Math.min(...forms) < 0.87 && Math.max(...forms) > 1.13);
  assert.ok(Math.abs(forms.reduce((a, b) => a + b, 0) / forms.length - 1) < 0.01);
  const ev = (R) => blows(duel(fighter(), dummy(), 42, R)).map((e) => `${e.t} ${e.ev}`);
  assert.deepEqual(ev(rules({ react: { dodge: 0.12, guard: 0.35 }, form: 0.15 })), ev(rules({ react: { dodge: 0.12, guard: 0.35 }, form: 0 })));
  assert.equal(AU.AUTO_RULES.form, 0.15);
  for (const seed of [1, 42, 99991]) {
    const r = duel(fighter(), dummy(), seed, rules({ form: 0.15 })), fr = new Rng((seed ^ 0x9e3779b9) >>> 0);
    assert.deepEqual(r.form, [1 + 0.15 * (2 * fr.next() - 1), 1 + 0.15 * (2 * fr.next() - 1)]);
    assert.equal(r.log.find((e) => e.who === 'a' && e.ev === 'charge').t, +(AU.autoDraw(seed, 0, 0, 0, 3) * AU.AUTO_RULES.start).toFixed(2));
  }
});

test('determinism: the same seed gives the same duel, another seed another', () => {
  const A = () => AD.autoRen({ hp: 324, atk: 17, def: 17, end: 10, viv: 9 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 2 } }, { weapon: 'imported-blade', gear: ['imported-blade', 'mail-shirt'], pieceViv: -1 });
  const B = () => AD.autoFoe('orla', AD.autoRaceSheet('orla', 0, 1, { preparation: 61 }));
  const a = AU.autoDuel(A(), B(), 1234, { log: true }), b = AU.autoDuel(A(), B(), 1234, { log: true }), c = AU.autoDuel(A(), B(), 1235, { log: true });
  assert.deepEqual(a, b); assert.notDeepEqual(a.log, c.log);
});

// ------------------------------------------------------------------------------------------------- the plan and the automatic (hand-made views)

const side = (o = {}) => ({ ward: null, broken: false, act: null, at: 0, stunEnd: 0, hp: 100, maxHp: 100, openUntil: 0, hasteUntil: 0, slowUntil: 0, next: null, combo: null, x: { style: undefined }, ...o });
const view = (o = {}) => ({ t: 10, me: side(o.me), foe: side(o.foe), rules: AU.AUTO_RULES, usable: o.usable ?? ((a) => !(a.cooldown >= 1e9)), gauge: (s) => s?.g ?? 0, chargeOf: (_, a) => a.charge, rand: () => 0.99 });
const sk = (id, role, o = {}) => ({ id, kind: 'skill', role, charge: 3, uses: 2, ...o });
const X = (skills, tactic) => ({ ...fighter(), skills, tactic });

test('SY-01: one automatic for every fighter, Ren as a rival', () => {
  assert.equal(AU.DECIDERS.player, AU.DECIDERS.rival);
  assert.equal(AU.DECIDERS.player, AU.autoDecider);
});

test('SL1-3 changed by PB-1: the automatic plays the general plan, its rule by each skill\'s role, in the fighter\'s order (AC-09), a skill whose effect runs never raised again', () => {
  const C = (s, o, x = X([s])) => AU.autoSkillChoice(view(o), x) === s;
  const ex = sk('t4', 'exploit'), pu = sk('t1', 'punish'), pi = sk('t2', 'pierce'), br = sk('t3', 'breaker');
  // the exploit: in an opening or a break long enough for it to land, to finish (under a quarter), or Ren nearly down (under 30 %)
  assert.ok(!C(ex, {}) && C(ex, { foe: { openUntil: 13.5 } }) && !C(ex, { foe: { openUntil: 12 } }) && C(ex, { foe: { broken: true, stunEnd: 14 } }));
  assert.ok(C(ex, { foe: { hp: 24 } }) && !C(ex, { foe: { hp: 26 } }) && C(ex, { me: { hp: 29 } }) && !C(ex, { me: { hp: 31 } }));
  // the punish, the piercer and the breaker as soon as they are ready
  assert.ok(C(pu, {}) && C(pi, {}) && C(br, {}));
  // the opener when another skill can profit from it (or no exploit in the kit)
  const op = sk('k_sunder', 'opener');
  assert.ok(C(op, {}, X([op, pu])), 'no exploit in the kit');
  assert.ok(!C(op, { usable: (a) => a !== ex && !(a.cooldown >= 1e9) }, X([op, ex])) && C(op, {}, X([op, ex])), 'an exploit ready to follow');
  // the interrupt on a big action it can cut before it leaves
  const fe = sk('k_feint', 'interrupt', { charge: 1 });
  assert.ok(C(fe, { foe: { act: { kind: 'skill' }, at: 12 } }) && !C(fe, { foe: { act: { kind: 'skill' }, at: 10.5 } }) && !C(fe, { foe: { act: { kind: 'light' }, at: 15 } }));
  // the ward on a big action it can be up for, or its own gauge past two thirds; the parry on a big action coming within its window
  const wa = sk('d1', 'ward', { ward: { dur: 9 } }), pa = sk('k_parry', 'parry', { charge: 1, ward: { dur: 3 } });
  assert.ok(C(wa, { foe: { act: { kind: 'skill' }, at: 15 } }) && !C(wa, { foe: { act: { kind: 'heavy' }, at: 12 } }) && C(wa, { me: { g: 47 } }) && !C(wa, { me: { g: 46 } }));
  assert.ok(C(pa, { foe: { act: { kind: 'skill' }, at: 12 } }) && !C(pa, { foe: { act: { kind: 'skill' }, at: 15 } }));
  assert.ok(!C(wa, { me: { g: 50, ward: { until: 15 } } }), 'a ward up: not raised again');
  // the haste when hurt alone (lot 1: « blessé » seul, journal Passe BL1), never twice at once
  const ha = sk('s1', 'haste', { boost: { dur: 15 } });
  assert.ok(C(ha, { me: { hp: 49 } }) && !C(ha, { me: { hp: 51 } }) && !C(ha, { foe: { broken: true, stunEnd: 20 } }) && !C(ha, { me: { hp: 30, hasteUntil: 12 } }));
  // the slow on a big action coming, or late (past half of either health); the load when something can follow it
  const sl = sk('k_cry', 'slow', { boost: { dur: 12 } }), lo = sk('k_focus', 'load', { boost: { dur: 15 } });
  assert.ok(C(sl, { foe: { act: { kind: 'skill' }, at: 15 } }) && !C(sl, {}) && C(sl, { foe: { hp: 49 } }) && C(sl, { me: { hp: 49 } }));
  assert.ok(C(lo, {}, X([lo, pu])) && !C(lo, { usable: (a) => a === lo }, X([lo, pu])), 'something to follow it');
  // the first that holds in the order; none: the base attacks
  assert.equal(AU.autoSkillChoice(view({}), X([ex, pu, br])), pu);
  assert.equal(AU.autoSkillChoice(view({}), X([ex])), null);
  assert.deepEqual(AD.autoDefaultOrder(['t1', 't4', 'd1', 's1'], { t1: 1, t4: 1 }), ['d1', 's1', 't4', 't1']);
});

test('SY-08 with PB-1: a plan\'s conditions, « dans une faille » and « au début » with them; « never » never leaves by itself; a skill the points cannot pay never', () => {
  const t1 = sk('t1', 'punish'), Cd = (c, o, s = t1, x = X([t1])) => AU.condHolds(c, view(o), x, s);
  assert.ok(Cd('ready', {}) && !Cd('never', {}));
  assert.ok(Cd('open', { foe: { openUntil: 14 } }) && !Cd('open', { foe: { openUntil: 12 } }) && Cd('open', { foe: { broken: true, stunEnd: 14 } }), 'in an opening long enough for it to land');
  assert.ok(Cd('start', { }) && !AU.condHolds('start', { ...view({}), t: 15 }, X([t1]), t1), 'the first 15 s');
  assert.ok(Cd('foeGauge', { foe: { g: 47 } }) && !Cd('foeGauge', { foe: { g: 47, broken: true } }));
  assert.ok(Cd('warded', { foe: { ward: { until: 14 } } }) && !Cd('warded', { foe: { ward: { until: 12 } } }), 'a ward still up when it lands');
  assert.ok(Cd('follow', {}, sk('s1', 'haste', { boost: {} }), X([sk('s1', 'haste', { boost: {} }), t1])) && !Cd('follow', { usable: () => false }, sk('s1', 'haste', { boost: {} }), X([sk('s1', 'haste', { boost: {} }), t1])));
  assert.ok(Cd('hurt', { me: { hp: 49 } }) && Cd('finish', { foe: { hp: 33 } }) && Cd('incoming', { foe: { act: { kind: 'skill' }, at: 14 } }) && Cd('broken', { foe: { broken: true, stunEnd: 14 } }));
  assert.equal(AU.planChoice(view({}), X([t1, sk('t4', 'exploit')]), ['never', 'ready']).id, 't4', '« never » never leaves by itself');
  assert.equal(AU.planChoice(view({ usable: (a) => a.id !== 't1' }), X([t1]), ['ready']), null, 'not usable (its price is not in hand)');
  // the duel: a skill whose points are spent never leaves again
  const used = duel(fighter({ skills: [act({ id: 'u', kind: 'skill', charge: 1, price: 1 })], tactic: ['ready'] }), dummy(), 3, rules({ maxT: 60, pa: { start: 2 } })).log.filter((e) => e.act === 'u' && e.ev === 'charge');
  assert.equal(used.length, 2);
});

test('PQ-9 (L1 bis) with PQ-16: no heavy blow — the automatic chooses a skill or the light attack; the patient plan keeps three points for a dear skill, a greedy style spends as soon as it can pay', () => {
  const t1 = sk('t1', 'punish', { price: 2 }), dear = sk('t4', 'exploit', { price: 4 }), x = (style) => ({ ...fighter(), skills: [t1, dear], ...(style ? { style } : {}) });
  const v = (pa, style) => { const w = view({ me: { pa }, usable: (a) => (a.price ?? 0) <= pa }); w.me.x = { style }; return w; };
  assert.equal(AU.autoDecider(v(3), x()).id, 'light', 'the patient plan keeps three points for a dear skill');
  assert.equal(AU.autoDecider(v(4), x()).id, 't1', 'at the cap the patient plan spends');
  const g = { dodge: 1, guard: 1, greedy: true };
  assert.equal(AU.autoDecider(v(3, g), x(g)).id, 't1', 'a greedy style spends as soon as it can pay');
  assert.equal(AU.autoDecider(v(1, g), x(g)).id, 'light', 'a skill the points cannot pay never leaves');
  assert.equal(AU.autoDecider(v(4), { ...fighter(), skills: [] }).id, 'light', 'nothing but the light attack');
  assert.ok(!('heavy' in fighter()) && !('heavies' in AU.autoDuel(fighter(), dummy(), 1, { rules: rules({ maxT: 5 }) }).n[0]), 'no heavy blow, nothing counted for it');
});

// ------------------------------------------------------------------------------------------------------------------ the race and the gear

test('AC-16 changed by PB-3 (A3), SL1-1 (A3): the race — each rival\'s shape at a common level, +7.5 % each round of the pool, more at the bracket, more again in the final, its pool Speed kept', () => {
  const R = AD.AUTO_RACE;
  assert.deepEqual(R.pool.map((x) => +(x / R.pool[0]).toFixed(6)), [1, 1.075, 1.15]);
  assert.ok(R.stage[1] > R.pool[2] && R.stage[2] > R.stage[1], 'little by little in the pool, a lot in the final phase');
  for (const id of RIVALS) {
    const b = ST.RIVAL_SHEETS[id];
    for (const [stage, round, k] of [[0, 0, R.norm[id] * R.pool[0]], [0, 1, R.norm[id] * R.pool[1]], [0, 2, R.norm[id] * R.pool[2]], [1, 0, R.norm[id] * R.stage[1]], [2, 0, R.norm[id] * R.stage[2]]]) {
      const s = AD.autoRaceSheet(id, stage, round);
      for (const key of ['hp', 'atk', 'def', 'end']) assert.ok(near(s[key], b[key] * k), `${id} ${key} at stage ${stage} round ${round}`);
      assert.equal(s.viv, b.viv, `${id}: its pool Speed at every stage`);
    }
  }
});

test('AC-17: a rival\'s preparation as visible Attack points, +1 per 25 over 20; an injury\'s share of its health; a generic fighter its rival\'s raced sheet by its shares', () => {
  for (const [prep, pts] of [[0, 0], [20, 0], [45, 1], [70, 2], [100, 3.2]]) assert.ok(near(AD.autoPrepPoints(prep), pts), `${prep}`);
  const base = AD.autoRaceSheet('orla', 1), s = AD.autoRaceSheet('orla', 1, 0, { preparation: 70, hp: 0.85 });
  assert.ok(near(s.atk - base.atk, 2)); assert.ok(near(s.hp, base.hp * 0.85)); assert.equal(s.def, base.def);
  for (const g of Object.values(GENERICS)) {
    const r = AD.autoRaceSheet(g.profile, 2), x = AD.autoGenericSheet(g.profile, g, 2);
    assert.ok(near(x.hp, r.hp * g.hp) && near(x.atk, r.atk * g.damage) && x.def === r.def);
  }
});

/** a version 2 game's state on the morning of day 2, with what a test gives it */
function v2State(o = {}) {
  const st = G.newGame(1842, 'Ren'); G.makeV2(st);
  const g = VG.gearOf(st); Object.assign(g, o.gear ?? {});
  for (const it of o.items ?? []) st.player.items.push(it);
  return st;
}

test('AC-11 (A3): every stat point of every piece and of the forge ×2, the penalties included, in the gear\'s own table; PB-1: the duel counts the pieces\' Speed at half and adds their effects', () => {
  const GR = GEAR_MOD;
  // (the pieces the operator's EQ-4 « Ces retouches » left alone, journal Passe GP5-2: the sabre, the ribbon, the ring and the fervour charm have their own numbers below)
  const DB72 = {
    'imported-blade': { atk: 2 }, 'padded-jack': { def: 1 }, 'mail-shirt': { def: 3, viv: -0.5 }, 'dock-leathers': { def: 1.5, end: 1 },
    'swift-boots': { viv: 1 }, 'docker-wrap': { hp: 18 },
    'river-pearl': { end: 1.5, hp: 10 }, 'knight-hauberk': { def: 3.5, viv: -0.5 }, 'pilgrim-medal': { hp: 16, effect: 1.15 }, whetstone: { atk: 0.5 },
  };
  assert.deepEqual(Object.fromEntries(['duelist-sabre', 'lucky-ribbon', 'iron-ring', 'fervour-charm'].map((id) => [id, GR.GEAR[id].fx])), { 'duelist-sabre': { atk: 5, viv: 2 }, 'lucky-ribbon': { hp: 24, ap: 1 }, 'iron-ring': { end: 3 }, 'fervour-charm': { effect: 1.6 } }, 'EQ-4');
  for (const [id, fx] of Object.entries(DB72)) assert.deepEqual(GR.GEAR[id].fx, Object.fromEntries(Object.entries(fx).map(([k, v]) => [k, k === 'ap' || k === 'effect' ? v : v * 2])), id);
  // the champion's token, given by nothing, left the catalogue (the operator's GP-20 « Les corriger », journal Passe GP2); its effect stays the laboratory's (the port above)
  assert.equal(GR.GEAR['champion-token'], undefined);
  assert.equal(GR.WEAPON_TIER_ATK, 2);
  const base = AM.autoRenStats(v2State());
  assert.deepEqual(base, VG.v2Stats(v2State()));
  for (const [o, d] of [[{ gear: { weapon: 'imported-blade' } }, { atk: 4 }], [{ gear: { armour: 'mail-shirt' } }, { def: 6, viv: -1 }], [{ gear: { acc: ['iron-ring', 'docker-wrap'] } }, { end: 3, hp: 36 }], [{ items: ['whetstone'] }, { atk: 1 }]]) {
    const st = AM.autoRenStats(v2State(o));
    for (const key of ['hp', 'atk', 'def', 'end', 'viv']) assert.ok(near(st[key], base[key] + (d[key] ?? 0)), `${JSON.stringify(o)} ${key}`);
  }
  // the duel's Ren: the sabre's and the boots' Speed points at half (AUTO_PIECE_VIV), the pieces' effects merged (the sabre's last cut, the boots' first charge)
  const st = v2State({ gear: { weapon: 'duelist-sabre', acc: ['swift-boots', 'lucky-ribbon'] } }), b = AM.autoBoutOf(G.namedState('v2-day2-afternoon'));
  assert.ok(b && b.ren.gfx !== undefined);
  const ren = AD.autoRen(VG.v2Stats(st), { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }, { gear: VG.wornPieces(st), pieceViv: VG.piecesViv(st) });
  assert.equal(AD.AUTO_PIECE_VIV, 0.5);
  assert.ok(near(ren.viv, VG.v2Stats(st).viv - 0.5 * (2 + 2)), 'the sabre +2 and the boots +2 count +2 in the duel');
  assert.deepEqual(ren.gfx, { lastPierce: true, gauge: 0.7, firstFast: true });
  // the cooldowns' shortening (the ribbon's and the token's) left with the cooldowns: no piece carries `cd` any more (journal Passe CC13)
  assert.deepEqual(AD.autoGearFx(['lucky-ribbon', 'champion-token']), {});
  assert.ok(!Object.values(AD.AUTO_GEAR_FX).some((fx) => 'cd' in fx), 'no gear effect on a cooldown');
});

// ------------------------------------------------------------------------------------------------------------------ 3. the game: every version 2 game

test('AC-18 with SY-11: an off-screen bout is the same duel, the same automatic on both sides, each rival at the bout\'s stage in its style; a version 2 game resolves its off-screen bouts with it', () => {
  const r = AD.autoOffscreen('marek', 'vessa', { stage: 1, seed: 77 });
  const a = AD.autoFoe('marek', AD.autoRaceSheet('marek', 1), { side: 'ren', stage: 1 }), b = AD.autoFoe('vessa', AD.autoRaceSheet('vessa', 1), { stage: 1 });
  assert.deepEqual(r, AU.autoDuel(a, b, 77));
  assert.deepEqual([a.style.dodge, b.style.dodge, a.skills[0].price], [0.3, 2, AD.AUTO_PRICE[a.skills[0].id]], 'each its own style, its skills at their prices');
  const st = G.newGame(1842, 'Ren'); G.makeV2(st);
  const m0 = st.tournament.matches.find((m) => !m.seen); st.day = m0.day;
  const before = JSON.parse(JSON.stringify(st)), rng = new Rng(4242), events = [];
  PO.playOffscreenMatches(st, (e) => events.push(e), rng);
  const today = st.tournament.matches.filter((m) => m.day === m0.day && !m.seen);
  assert.ok(today.length >= 2);
  for (const m of today) {
    const A = before.competitors[m.a], B = before.competitors[m.b], seed = Math.floor(new Rng(4242).fork(PO.matchId(m)).next() * 4294967296);
    const d = AD.autoOffscreen(m.a, m.b, { stage: 0, round: AD.autoRound(m.day), seed, a: { preparation: A.preparation, hp: PO.rivalMods(A).hp }, b: { preparation: B.preparation, hp: PO.rivalMods(B).hp } });
    assert.equal(m.winner, AU.autoWinner(d) === 0 ? m.a : m.b, PO.matchId(m));
  }
});

test('the game: every version 2 game plays this duel, its bouts, challenges and off-screen bouts; today\'s game (v2=0) keeps its own', () => {
  const st = G.newGame(1842, 'Ren'); G.makeV2(st);
  assert.equal(PO.autoDuelRules(st), true); assert.equal(PO.autoDuelRules(G.newGame(1842, 'Ren')), false);
  let fights = 0;
  const wrap = { name: 'w', skill: 0.6, choose: (s) => {
    const a = L.POLICIES.reference.choose(s);
    if (a.type === 'fight') { fights++; const o = AM.autoOutcome(s, 'bout', { log: true }), lab = L.botOutcome(s, 0.6); assert.deepEqual(lab, { winner: o.winner, playerHp: o.playerHp, playerMaxHp: o.playerMaxHp, opponentHp: o.opponentHp, opponentMaxHp: o.opponentMaxHp, finisher: o.finisher, note: o.note }); }
    return a;
  } };
  const run = L.autoplay(7, wrap, 'Ren', 260, 'v2');
  assert.ok(run.state.over && fights >= 5);
  const c = L.autoplay(7, L.POLICIES.diligent, 'Ren', 260, 'classic');
  assert.ok(c.state.over && !c.state.flags.v2);
});
