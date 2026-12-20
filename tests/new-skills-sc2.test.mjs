// The conditional skills (journal Passes SC1 / SC2; the operator's sheet https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv, CS-1 to CS-12: CS-1 « Elles se lancent quand je veux, plus fortes
// dans la condition », CS-2 to CS-5 and CS-7 « L’adopter avec ces nombres », CS-6 « L’adopter à ×6 », CS-8 and CS-9 with no box ticked and a note each that keeps them, CS-10 « Oui, pour toutes
// les compétences sous condition », CS-11 « Maître Corvin les vend, 30 à 50 pièces », CS-12 « Ces noms et ces emprunts »). Eight skills: seven blows that count more in their moment and a heal that
// gives more near the fall. Each rule against an oracle written from the decisions, on hand-made fighters (tests/combat-auto.test.mjs's); the automatic, who sells them, the words in both
// languages, and the arena's mark against what the HUD itself shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const AD = await load('/src/combat/autoData.ts'), AU = await load('/src/combat/auto.ts'), SB = await load('/src/combat/skillbook.ts'), K = await load('/src/combat/skills.ts');
const V = await load('/src/arena/autoView.ts'), SC = await load('/src/simulation/v2scout.ts'), P = await load('/src/simulation/preview.ts');
const SFX = await load('/src/audio/sfx.ts'), R = await load('/src/arena/fx/fxRecipes.ts'), LAB = await load('/src/tournament/lab.ts');
const T = await load('/src/narrative/text/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const SHEET = 'https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv';
// id: family, role, price, the skill whose effects and sound it borrows, the skill whose charge it takes
const EIGHT = {
  c_counter: ['offensive', 'counter', 40, 'm_riposte', 't1'], c_topple: ['offensive', 'topple', 45, 'm_shoulder', 't2'], c_allin: ['offensive', 'allin', 45, 'm_wild', 't2'],
  c_burst: ['offensive', 'burst', 40, 'k_sunder', 't1'], c_chain: ['offensive', 'chain', 35, 't1', 't1'], c_bash: ['offensive', 'bash', 35, 't2', 't2'],
  c_first: ['offensive', 'first', 30, 't2', 't2'], c_brink: ['support', 'reprieve', 40, 's1', 'q_remedy'],
};
// the sheet's numbers: what a blow counts more in its moment, and on the gauge
// (All In at ×4 since the sheet of the combinations, CO-2: tests/combos-sc4.test.mjs)
const MUL = { c_counter: [4, 1], c_topple: [5, 5], c_allin: [4, 1], c_burst: [4.5, 1], c_chain: [6, 1], c_bash: [3.5, 1.5], c_first: [6, 1] };

const v2 = () => G.makeV2(G.namedState('day1-morning'));
const act = (st, a) => { const r = G.advance(st, a); assert.ok(r.ok, `${a.type}: ${r.reason}`); return r.state; };
const refused = (st, a) => { const r = G.advance(st, a); assert.equal(r.ok, false, a.type); };
const inFrench = (f) => { T.useLanguage('fr', FR); try { return f(); } finally { T.useLanguage('en'); } };
const joined = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r?\n\s*(\*|\/\/)\s*/g, ' ');

// hand-made fighters (tests/combat-auto.test.mjs): one light attack, a heavy blow that never goes, the skills given
const A = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const noHeavy = () => A({ id: 'heavy', kind: 'heavy', charge: 1e9, power: 1 });
// a light attack that never comes (the opponent's), and one of a quick little blow for Ren so that he goes on choosing between two skills
const never = () => A({ charge: 1e7 });
const little = () => A({ charge: 0.5, power: 1 });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: little(), heavy: noHeavy(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', brain: 'rival', light: never(), ...o });
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 100; r.lightCharge = 1; r.hpScale = 1; r.chain = { perViv: 1, pmax: 1 }; r.clash = null; r.whiff = 0; for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
// the hand-made players choose as soon as a skill can be paid (the greedy decider): the patient plan that keeps points for a dear skill is tests/combat-pa.test.mjs's
const duel = (a, b, seed, rr, o = {}) => AU.autoDuel(a, b, seed, { rules: rr, log: true, trace: true, deciders: { player: AU.autoGreedy }, ...o });
/** a skill of the catalogue at level 1, quick, with as many uses as wanted, its power 100 (so a multiplier reads on the damage) and nothing to the gauge (a break would read on the damage too), its numbers otherwise the game's */
const quick = (id, o = {}) => ({ ...AD.autoSkill(id, 1), charge: 0.5, price: 1, ...(AD.autoSkill(id, 1).boost ? {} : { power: 100, gauge: 0 }), ...o });
/** a plain blow of the catalogue's kind: a skill that is no conditional one */
const plain = (id, o = {}) => A({ id, kind: 'skill', charge: 0.5, power: 1, price: 1, ...o });
const hitsOf = (r, who, act) => r.log.filter((e) => e.who === who && e.act === act && e.ev === 'hit');

test('CS-1 to CS-9, CS-11, CS-12: forty-one skills and the heavy blow; the eight, each its family, a technique, its role, its price at Master Corvin\'s, the effects it borrows and the charge it was measured with', () => {
  assert.equal(Object.keys(SB.SKILL_BOOK).length, 47, 'forty-six skills and the heavy attack (forty-one before the five supers of journal Passe SU2)');
  for (const [id, [family, role, price, looks, base]] of Object.entries(EIGHT)) {
    const info = SB.SKILL_BOOK[id];
    assert.deepEqual([info.family, AD.skillRank(id), AD.AUTO_ROLES[id].role, SB.looksOf(id), info.source, info.price], [family, 'technique', role, looks, 'buy', price], id);
    for (let lv = 1; lv <= 5; lv++) assert.equal(K.chargeTime(id, lv), K.chargeTime(base, lv), `${id} charges as ${base} at level ${lv}`);
    assert.ok(price >= 30 && price <= 50, `CS-11: ${id} 30 to 50 coins`);
    // one usage rule for every skill (PQ-16): a price in points, the same at every level, no uses and no stock
    assert.deepEqual([1, 2, 3, 4, 5].map((lv) => AD.autoSkill(id, lv).price), [1, 2, 3, 4, 5].map(() => AD.AUTO_PRICE[id]), id);
    assert.ok(!('uses' in AD.autoSkill(id, 1)) && !('regen' in AD.autoSkill(id, 1)), `${id}: no uses, no stock`);
  }
  // CS-1: none is closed outside its moment: no condition of usage, a multiplier only. Every one is a technique: a kit may carry four of them
  assert.equal(AD.kitRankFault(['c_counter', 'c_topple', 'c_burst', 'c_brink']), null);
  // the sheet's numbers
  const w = AU.AUTO_RULES.when;
  for (const [id, [mul, gauge]] of Object.entries(MUL)) assert.deepEqual([w[EIGHT[id][1]].mul, w[EIGHT[id][1]].gauge], [mul, gauge], id);
  assert.deepEqual([w.counter.win, w.chain.win, w.topple.above, w.first.above], [7, 15, 0.5, 0.7]);
  assert.deepEqual([AU.AUTO_RULES.reprieve, AU.AUTO_RULES.lastResort], [{ below: 0.35, hi: 0.06, lo: 0.02 }, 0.3]);
  for (const [f, words] of [['src/combat/auto.ts', ['« Elles se lancent quand je veux, plus fortes dans la condition »', '« L’adopter avec ces nombres »', '« L’adopter à ×6 »', SHEET]],
    ['src/combat/skillbook.ts', ['« Maître Corvin les vend, 30 à 50 pièces »', '« Ces noms et ces emprunts »']], ['src/arena/autoView.ts', ['« Oui, pour toutes les compétences sous condition »']]]) {
    const src = joined(f); for (const x of words) assert.ok(src.includes(x), `${f}: ${x}`);
  }
});

test('autoWhen: each moment alone opens its own skill, nothing else does, the windows to their bounds', () => {
  const none = { at: 100, id: 'x', dry: false, wardUntil: 0, hp: 0.9, foe: { hp: 0.5, gauge: 0, broken: false, statesUntil: 0, slowUntil: 0, disarmedUntil: 0 } };
  const yes = (role, o = {}, foe = {}) => AU.autoWhen(role, { ...none, ...o, foe: { ...none.foe, ...foe } });
  for (const role of ['counter', 'topple', 'allin', 'burst', 'chain', 'bash', 'first', 'reprieve']) assert.equal(yes(role), false, `${role} outside its moment`);
  assert.equal(yes('counter', { defAt: 93 }), true); assert.equal(yes('counter', { defAt: 92.9 }), false);
  assert.equal(yes('topple', {}, { gauge: 35 }), true); assert.equal(yes('topple', {}, { gauge: 34.9 }), false); assert.equal(yes('topple', {}, { gauge: 70, broken: true }), false, 'a broken opponent is not toppled');
  assert.equal(yes('allin', { dry: true }), true);
  assert.equal(yes('burst', {}, { statesUntil: 100.1 }), true); assert.equal(yes('burst', {}, { statesUntil: 100 }), false);
  assert.equal(yes('chain', { skillAt: 85, skillPrice: 3 }), true); assert.equal(yes('chain', { skillAt: 84.9, skillPrice: 3 }), false); assert.equal(yes('chain', { skillAt: 99, skillPrice: 2 }), false, 'a skill of two points is not a dear one');
  assert.equal(yes('bash', { wardUntil: 100.1 }), true);
  assert.equal(yes('first', {}, { hp: 0.71 }), true); assert.equal(yes('first', {}, { hp: 0.7 }), false);
  assert.equal(yes('reprieve', { hp: 0.34 }), true); assert.equal(yes('reprieve', { hp: 0.35 }), false);
  for (const role of ['punish', 'exploit', 'ward', 'mend']) assert.equal(yes(role, { dry: true, defAt: 100 }), false, `${role} is no conditional skill`);
});

test('CS-2 Counterstroke: ×4 within 7 s of a blow dodged, guarded or parried, ×1 else; a blow the blindness made miss is no dodge', () => {
  // the opponent strikes once (a skill of one use) at the second second; Ren dodges every blow, the opponent none
  const big = plain('big', { charge: 1, power: 1 });
  const ren = fighter({ skills: [quick('c_counter')], tactic: ['ready'], gfx: { dodge: 1 } });
  const r = duel(ren, dummy({ skills: [big], tactic: ['ready'], gfx: { dodge: 0 } }), 1, rules({ maxT: 30, react: { dodge: 1 } }));
  const dodged = r.log.find((e) => e.who === 'b' && e.act === 'big' && e.ev === 'dodged'); assert.ok(dodged, 'dodged');
  const mine = hitsOf(r, 'a', 'c_counter'); assert.ok(mine.length >= 6);
  for (const e of mine) assert.equal(e.dmg, e.t >= dodged.t && e.t <= dodged.t + 7 + 1e-9 ? 400 : 100, `at ${e.t}, dodged at ${dodged.t}`);
  assert.ok(mine.some((e) => e.dmg === 400) && mine.some((e) => e.t > dodged.t + 7 && e.dmg === 100), 'both seen');
  // never defended: ×1 all along
  const bare = duel(fighter({ skills: [quick('c_counter')], tactic: ['ready'] }), dummy({ skills: [big], tactic: ['ready'] }), 1, rules({ maxT: 30 }));
  assert.ok(hitsOf(bare, 'a', 'c_counter').every((e) => e.dmg === 100));
  // a guard counts too (the guarded blow's share taken, no dodge)
  let g, guarded;
  for (let seed = 2; seed < 60 && !guarded; seed++) { g = duel(fighter({ skills: [quick('c_counter')], tactic: ['ready'], gfx: { guardChance: 1 } }), dummy({ skills: [big], tactic: ['ready'], gfx: { guardChance: 0 } }), seed, rules({ maxT: 12, react: { guard: 1, cap: 1 } })); guarded = g.log.find((e) => e.who === 'b' && e.act === 'big' && e.ev === 'guarded'); }
  assert.ok(guarded, 'guarded (a seed where the guard is up when the blow arrives: the one who charges a skill cannot guard)');
  assert.ok(hitsOf(g, 'a', 'c_counter').filter((e) => e.t > guarded.t && e.t <= guarded.t + 7).every((e) => e.dmg === 400));
});

test('CS-3 Tipping Point: ×5 on the damage and on the gauge once the opponent\'s gauge is at half or more and they are not broken', () => {
  // the light attack fills the gauge (5 a blow at 10 Endurance), the decay off: half of 70 after seven blows
  const mk = (skills) => fighter({ skills, tactic: skills.map(() => 'ready'), light: A({ charge: 1, power: 1, gauge: 1 }) });
  const r = duel(mk([quick('c_topple', { gauge: 0.2 })]), dummy(), 3, rules({ maxT: 25 }));
  const mine = hitsOf(r, 'a', 'c_topple'); assert.ok(mine.length >= 5);
  let seen = [0, 0];
  for (const e of mine) {
    const i = r.log.indexOf(e), before = r.log.slice(0, i).reverse().find((x) => x.s)?.s[1] ?? 0, broken = r.log.slice(0, i).filter((x) => x.ev === 'break' && x.who === 'b').some((x) => x.t + x.dur > e.t);
    const on = !broken && before >= 35;
    assert.equal(e.dmg, on ? 500 : e.dmg, `at a gauge of ${before}`);
    if (on) seen[1]++; else if (!broken) { assert.equal(e.dmg, 100, `at a gauge of ${before}`); seen[0]++; }
    // and on the gauge: ×5 of its own gauge (0.2 × 5 a blow = 1, ×5 = 5)
    if (!broken && e.g !== undefined && e.g < 70) assert.ok(Math.abs(e.g - before - (on ? 5 : 1)) < 1e-6, `the gauge from ${before} to ${e.g}`);
  }
  assert.ok(seen[0] >= 1 && seen[1] >= 1, `${seen[0]} below half, ${seen[1]} above`);
});

test('CS-4 All In (the operator\'s U-53): ×4 when this blow takes your last action point, ×1 else', () => {
  const run = (o, seed = 4) => duel(fighter({ skills: [quick('c_allin', { price: 2 })], tactic: ['ready'] }), dummy(), seed, rules({ maxT: 25, ...o }));
  // two points and a price of two: the blow takes the last one; three: one is left
  assert.deepEqual(hitsOf(run({ pa: { start: 2, hit: 0 } }), 'a', 'c_allin').map((e) => e.dmg), [400]);
  assert.deepEqual(hitsOf(run({ pa: { start: 3, hit: 0 } }), 'a', 'c_allin').map((e) => e.dmg), [100], 'a point left: no bonus');
  // with the points that come back (a light hit each): every blow's multiplier follows what its payment left
  const r = run({ pa: { start: 1, hit: 1, cap: 4 } }, 5), mine = hitsOf(r, 'a', 'c_allin');
  assert.ok(mine.length >= 3);
  for (const e of mine) { const paid = r.log.slice(0, r.log.indexOf(e)).reverse().find((x) => x.who === 'a' && x.ev === 'pay' && x.act === 'c_allin'); assert.equal(e.dmg, paid.pa === 0 ? 400 : 100, `at ${e.t}, ${paid.pa} point(s) left`); }
});

test('CS-5 Detonation: ×4.5 while a state weighs on the opponent, ×1 else', () => {
  // the hex costs the whole purse (4 points) and so goes once; the points that come back go to the blow
  const r = duel(fighter({ skills: [quick('q_hex', { price: 4 }), quick('c_burst')], tactic: ['ready', 'ready'] }), dummy(), 5, rules({ maxT: 40, pa: { start: 4 } }));
  const af = r.log.find((e) => e.ev === 'afflict'); assert.ok(af);
  const mine = hitsOf(r, 'a', 'c_burst'); assert.ok(mine.some((e) => e.t > af.t + af.len + 0.5), 'after the state too');
  for (const e of mine) assert.equal(e.dmg, e.t > af.t - 1e-9 && e.t < af.t + af.len - 1e-9 ? 450 : 100, `at ${e.t}, state from ${af.t} for ${af.len}`);
  assert.ok(mine.some((e) => e.dmg === 450));
});

test('CS-6 Follow-through (the operator\'s U-53): ×6 within 15 s of a skill of three points or more striking; never after a cheap one, never a light attack', () => {
  // the opener takes the whole starting purse (3 points: a dear skill) and goes once; the chain costs two
  const opener = plain('op', { charge: 1, price: 3, role: 'breaker' });
  const r = duel(fighter({ skills: [opener, quick('c_chain', { price: 2 })], tactic: ['ready', 'ready'] }), dummy(), 6, rules({ maxT: 40, pa: { start: 3 } }));
  const hit = hitsOf(r, 'a', 'op')[0]; assert.ok(hit);
  const mine = hitsOf(r, 'a', 'c_chain'); assert.ok(mine.length >= 3);
  // (its own blows are the last skill to strike after the first of them: the dear one counts only until another skill of one's own has struck, « juste après »)
  for (const e of mine) {
    const last = r.log.slice(0, r.log.indexOf(e)).reverse().find((x) => x.who === 'a' && x.ev === 'hit' && x.act !== 'light');
    assert.equal(e.dmg, last && last.act === 'op' && e.t - last.t <= 15 + 1e-9 ? 600 : 100, `at ${e.t}, the last skill ${last?.act} at ${last?.t}`);
  }
  assert.ok(mine.some((e) => e.dmg === 600) && mine.some((e) => e.dmg === 100));
  const alone = duel(fighter({ skills: [quick('c_chain', { price: 2 })], tactic: ['ready'], light: A({ charge: 1, power: 1 }) }), dummy(), 6, rules({ maxT: 20 }));
  assert.ok(hitsOf(alone, 'a', 'c_chain').every((e) => e.dmg === 100), 'a light attack is no skill');
});

test('CS-7 / CS-8 Shield Bash: ×3.5 on the damage and ×1.5 on the gauge while one\'s protection is up, ×1 else', () => {
  const ward = A({ id: 'wd', kind: 'skill', charge: 0.5, price: 4, ward: { dur: 9, dmg: 1, gauge: 1 } });
  const r = duel(fighter({ skills: [ward, quick('c_bash', { gauge: 0.2 })], tactic: ['ready', 'ready'] }), dummy(), 7, rules({ maxT: 25, pa: { start: 4 } }));
  const up = r.log.find((e) => e.ev === 'ward'); assert.ok(up);
  const mine = hitsOf(r, 'a', 'c_bash'); assert.ok(mine.some((e) => e.t > up.t + 9));
  let g = 0;
  for (const e of mine) {
    const on = e.t > up.t && e.t < up.t + 9;
    assert.equal(e.dmg, on ? 350 : 100, `at ${e.t}`);
    if (e.g < 70) assert.ok(Math.abs(e.g - g - (on ? 1.5 : 1)) < 1e-6, `the gauge from ${g} to ${e.g}`);
    g = e.g;
  }
  assert.ok(mine.some((e) => e.dmg === 350));
});

test('CS-9 First Blood: ×6 while the opponent\'s health is above 70 %, ×1 after', () => {
  const r = duel(fighter({ skills: [quick('c_first')], tactic: ['ready'], light: A({ charge: 0.4, power: 100 }) }), dummy({ hp: 4000 }), 8, rules({ maxT: 40 }));
  const mine = hitsOf(r, 'a', 'c_first');
  for (const e of mine) assert.equal(e.dmg, (e.hp + e.dmg) / 4000 > 0.7 ? 600 : 100, `from ${e.hp + e.dmg} of 4000`);
  assert.ok(mine.some((e) => e.dmg === 600) && mine.some((e) => e.dmg === 100), 'early strong, then plain');
});

test('CS-7 Reprieve: 2 % of one\'s maximum health, 6 % under 35 %; no state cured; never over the maximum', () => {
  const brink = () => quick('c_brink', { charge: 0.5 });
  const r = duel(fighter({ hp: 2000, skills: [brink()], tactic: ['ready'] }), dummy({ light: A({ charge: 0.5, power: 60 }) }), 9, rules({ maxT: 30 }));
  const heals = r.log.filter((e) => e.ev === 'heal' && e.act === 'c_brink'); assert.ok(heals.length >= 4);
  for (const e of heals) {
    const before = e.hp - e.dmg, want = Math.min(2000 - before, before / 2000 < 0.35 ? 120 : 40);
    assert.equal(e.dmg, want, `from ${before} of 2000`);
  }
  assert.ok(heals.some((e) => e.dmg === 120) && heals.some((e) => e.dmg === 40), 'both shares seen');
  // a state stays: the poison keeps its doses through a reprieve
  const p = duel(fighter({ hp: 5000, skills: [brink()], tactic: ['ready'] }), dummy({ light: A({ charge: 1, power: 10 }), gfx: { inflict: { state: 'poison', chance: 1 } } }), 10, rules({ maxT: 20 }));
  const poisoned = p.log.find((e) => e.ev === 'afflict'), first = p.log.find((e) => e.ev === 'heal' && e.t > poisoned.t), doses = p.log.filter((e) => e.ev === 'afflict' && e.t > first.t).map((e) => e.dose);
  assert.ok(doses.length > 0 && doses[0] > 1, `the poison goes on (${doses[0]} doses after the heal)`);
});

test('the automatic keeps each for its moment, or nearly down (a player left to the computer)', () => {
  const state = (id, o = {}) => duel(fighter({ hp: 2000, skills: [quick(id)], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy(o), 11, rules({ maxT: 30 }));
  const charges = (r, id) => r.log.filter((e) => e.who === 'a' && e.ev === 'charge' && e.act === id);
  // nothing of its moment ever and full health: never launched
  for (const id of ['c_counter', 'c_burst', 'c_chain', 'c_bash']) assert.equal(charges(state(id), id).length, 0, `${id} has no moment`);
  // All In has one: it leaves when its blow takes the last point (a price of two, the points that come back one a light hit)
  const ai = duel(fighter({ hp: 2000, skills: [quick('c_allin', { price: 2 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy(), 11, rules({ maxT: 30 }));
  assert.ok(charges(ai, 'c_allin').length > 0 && ai.log.filter((e) => e.ev === 'pay' && e.act === 'c_allin').every((e) => e.pa === 0), 'all in: only when it takes the last point');
  assert.equal(charges(state('c_topple'), 'c_topple').length, 0, 'no gauge');
  assert.equal(charges(state('c_brink'), 'c_brink').length, 0, 'full health: no reprieve');
  assert.ok(charges(state('c_first'), 'c_first').length > 0, 'the opponent fresh: first blood at once');
  // nearly down (under 30 % of one's health): the blows leave outside their moment
  const low = duel(fighter({ hp: 2000, skills: [quick('c_burst')], tactic: ['auto'] }), dummy({ light: A({ charge: 0.5, power: 100 }) }), 12, rules({ maxT: 30 }));
  const c = charges(low, 'c_burst'); assert.ok(c.length > 0);
  for (const e of c) { const hp = low.log.slice(0, low.log.indexOf(e)).reverse().find((x) => x.who === 'b' && x.ev === 'hit')?.hp ?? 2000; assert.ok(hp / 2000 < 0.3, `launched at ${hp} of 2000`); }
  // the conditions a plan offers: its role's, 'auto' first
  for (const id of Object.keys(EIGHT)) assert.equal(AD.autoCondsFor(id)[0], 'auto', id);
  assert.deepEqual(AD.autoCondsFor('c_topple'), ['auto', 'ready', 'foeGauge', 'finish', 'never']);
  assert.deepEqual(AD.autoCondsFor('c_first'), ['auto', 'ready', 'start', 'never']);
  assert.deepEqual(AD.autoCondsFor('c_brink'), ['auto', 'hurt', 'ready', 'never']);
});

test('CS-11: Master Corvin sells the eight by day, without a slot; refused without the coins; no player of the laboratory buys one (the race is untouched)', () => {
  const base = v2(); base.place = 'training'; base.player.coins = 400;
  for (const [id, [, , price]] of Object.entries(EIGHT)) {
    const o = G.actions(base).find((x) => x.action.type === 'buySkill' && x.action.skill === id); assert.ok(o?.ok, id); assert.match(o.label, new RegExp(T.skillName(id)));
    const slot = base.slot, st = act(structuredClone(base), { type: 'buySkill', skill: id });
    assert.deepEqual([st.player.coins, st.v2.kit.levels[id]], [400 - Math.round(price * (base.player.reputation >= 40 ? 0.9 : 1)), 1], id); assert.equal(st.slot, slot, 'no slot');
    const poor = structuredClone(base); poor.player.coins = price - 5; refused(poor, { type: 'buySkill', skill: id });
  }
  assert.ok(!fs.readFileSync(path.join(ROOT, 'src/tournament/lab.ts'), 'utf8').includes('c_'), 'the laboratory players name none');
  assert.ok(typeof LAB === 'object');
});

test('CS-12: the words in English and in French, the roles, when each counts more with the duel\'s numbers, the scouting\'s lines; the borrowed effects and sounds', () => {
  const names = { c_counter: ['Counterstroke', 'Contre-pied'], c_topple: ['Tipping Point', 'Bascule'], c_allin: ['All In', 'Tout pour le tout'], c_burst: ['Detonation', 'Détonation'],
    c_chain: ['Follow-through', 'Dans la foulée'], c_bash: ['Shield Bash', 'Choc du rempart'], c_first: ['First Blood', 'Premier sang'], c_brink: ['Reprieve', 'Sursis'] };
  for (const [id, [en, fr]] of Object.entries(names)) { assert.equal(T.skillName(id), en); assert.equal(inFrench(() => T.skillName(id)), fr); }
  const roles = ['counter', 'topple', 'allin', 'burst', 'chain', 'bash', 'first', 'reprieve'];
  const slots = (s) => (s.match(/\{[^}]+\}/g) ?? []).sort().join(',');
  const keys = [...Object.keys(EIGHT).map((id) => `skill.${id}`), ...roles.map((r) => `ui.role.${r}`), ...roles.map((r) => `scout.role.${r}`),
    ...roles.map((r) => `ui.skill.auto${r[0].toUpperCase()}${r.slice(1)}`.replace('autoAllin', 'autoAllin')),
    ...['Counter', 'Topple', 'Allin', 'Burst', 'Chain', 'Bash', 'First'].map((x) => `ui.skill.when${x}`), 'ui.skill.reprieve'];
  for (const k of keys) { assert.ok(EN[k], `${k} in English`); assert.ok(FR[k], `${k} in French`); assert.equal(slots(FR[k]), slots(EN[k]), `${k}: the same slots`); }
  for (const r of roles) assert.ok(SC.ROLE_WORD[r], `${r} has a word`);
  // the figures a page reads are the duel's: a blow's damage out of its moment, then the multiplier in the sentence
  const st = v2();
  for (const id of Object.keys(MUL)) { const f = P.skillFigures(st, id, 1); assert.ok(f.damage > 0 && f.role === EIGHT[id][1], id); }
  assert.equal(P.skillFigures(st, 'c_brink', 1).role, 'reprieve');
  assert.equal(T.tx('ui.skill.whenChain', { k: T.num(AU.AUTO_RULES.when.chain.mul), price: AU.AUTO_RULES.when.chain.price, win: AU.AUTO_RULES.when.chain.win }), '×6 right after a skill of 3 action points or more that struck, within 15 s.');
  assert.equal(inFrench(() => T.tx('ui.skill.whenAllin', { k: T.num(AU.AUTO_RULES.when.allin.mul) })), '×4 quand ce coup prend votre dernier point d’action.');
  const page = fs.readFileSync(path.join(ROOT, 'src/ui/skills.ts'), 'utf8');
  for (const k of keys.filter((x) => x.startsWith('ui.skill.when') || x === 'ui.skill.reprieve')) assert.ok(page.includes(k), `the page says ${k}`);
  // the sound and the effects each borrows (CS-12)
  const hit = (action) => SFX.sfxOf({ type: 'impact', from: 'ren', to: 'marek', action, kind: 'skill', result: 'hit', damage: 300 }, 5)[0].id;
  assert.deepEqual([hit('c_chain'), hit('c_bash')], [hit('t1'), hit('t2')]);
  assert.equal(SFX.sfxOf({ type: 'effect', who: 'ren', action: 'c_brink', family: 'support' }, 5)[0].id, 's1');
  // the effects: a drawing of its own since journal Passe VX25 (the operator's VX-4)
  assert.equal(R.blowRecipe('c_burst', 'skill', 'ren').id, 'c_burst');
});

test('CS-10: the arena\'s mark is on when the button can be pressed and the moment would be there as the blow arrives (read from what the HUD shows), and says what it counts more; a reprieve cures no state in the arena', () => {
  const kit = ['c_first', 'c_burst', 'n_grace', 'c_brink'];
  let seen = { first: 0, burst: 0, finisher: 0 }, off = { first: 0 };
  for (const [foe, seed] of [['marek', 1], ['marek', 2], ['vessa', 3], ['orla', 4]]) {
    const d = V.sceneAutoDuel(foe, seed, { loadout: kit }), rp = new V.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    for (let i = 0; i < 6000 && !rp.over; i++) {
      for (let k = 0; k < 12; k++) rp.step();
      const m = rp.hud();
      if (m.over) break;
      for (const s of m.slots) {
        const pressable = s.usable && !s.charging;
        if (!pressable) { assert.equal(s.met, 0, `${s.id}: nothing marked on a button that cannot be pressed`); continue; }
        if (s.id === 'c_first') { assert.equal(s.met, m.marek.hp / m.marek.maxHp > 0.7 ? 6 : 0, `first blood at ${m.marek.hp}/${m.marek.maxHp}`); if (s.met) seen.first++; else off.first++; }
        if (s.id === 'n_grace') { assert.equal(s.met, m.marek.hp / m.marek.maxHp < 0.5 && m.marek.hp > 0 ? 2.5 : 0, `finishing blow at ${m.marek.hp}`); if (s.met) seen.finisher++; }
        if (s.id === 'c_burst' && s.met) { assert.equal(s.met, 4.5); assert.ok((m.marek.states ?? []).length > 0, 'a state shown'); seen.burst++; }
        if (s.id === 'c_brink') assert.equal(s.met, m.ren.hp / m.ren.maxHp < 0.35 ? 3 : 0, `reprieve at ${m.ren.hp}/${m.ren.maxHp}`);
      }
    }
  }
  assert.ok(seen.first > 0 && off.first > 0 && seen.finisher > 0, `first blood on ${seen.first} and off ${off.first}, finishing blow ${seen.finisher}`);
  // a reprieve in the arena's replay leaves the states on the card
  const D = V.sceneAutoDuel('vessa', 1337, { loadout: ['c_brink', 't1', 'd1', 's1'] });
  let checked = 0;
  for (let seed = 1; seed < 80 && !checked; seed++) {
    const d = V.sceneAutoDuel('vessa', seed, { loadout: ['c_brink', 't1', 'd1', 's1'] });
    const at = d.result.log.find((e) => e.ev === 'heal' && e.act === 'c_brink'); if (!at) continue;
    const rp = new V.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    rp.seek(at.t - 0.01); const held = rp.hud().ren.states ?? [], before = held.map((x) => x.id).sort();
    if (!before.length || held.some((x) => (x.until ?? x.left ?? 1) < 0.1)) continue; // (a state that ends by itself in the same instant proves nothing)
    rp.seek(at.t + 0.01); const after = (rp.hud().ren.states ?? []).map((x) => x.id).sort();
    assert.deepEqual(after, before, `seed ${seed}: the states stay`); checked++;
  }
  assert.ok(D && checked, 'a reprieve drunk while a state weighed was seen');
});
