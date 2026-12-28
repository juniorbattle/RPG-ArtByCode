// The skills of the second workshop of new skills (journal Passe SK5; the operator's sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, NK-1 to NK-16 read back sixteen of sixteen at the
// recommendation, « Construire maintenant »): nine skills on levers of the duel no skill touched: three spells that put a state on the opponent without a blow (Blinding Powder, Hex, Numbing Touch),
// Remedy, Thorn Guard, Reckless Fury, Rally, Flurry and the Last Stand, an ultimate. Each rule against an oracle written from the decisions, on hand-made fighters (tests/combat-auto.test.mjs's);
// who teaches or sells each, the words in both languages, the Last Stand's cinematic against the script. The breath's question was decided (NK-20 to NK-22, journal Passe SK6): a stock of uses that
// returns one at a time for every skill, the two spells shortened to 12 s; the hand-made skills below are tried without that stock (`regen: 0`, tests/souffle-stock.test.mjs holds the rule).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const AD = await load('/src/combat/autoData.ts'), AU = await load('/src/combat/auto.ts'), SB = await load('/src/combat/skillbook.ts'), K = await load('/src/combat/skills.ts');
const ST = await load('/src/combat/stats.ts'), S = await load('/src/simulation/v2skills.ts'), P = await load('/src/simulation/preview.ts'), N = await load('/src/combat/autoNotes.ts');
const H = await load('/src/arena/AutoHud.ts'), CR = await load('/src/arena/cineRule.ts'), CI = await load('/src/arena/cine.ts'), V = await load('/src/arena/autoView.ts');
const SFX = await load('/src/audio/sfx.ts'), R = await load('/src/arena/fx/fxRecipes.ts'), SC = await load('/src/simulation/v2scout.ts');
const T = await load('/src/narrative/text/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const SHEET = 'https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF';
// id: family, rank, role, how it is had (a price, 'train' or a teacher), the skill whose effects and sound it borrows, the skill whose charge it takes
const NINE = {
  q_dust: ['support', 'technique', 'hex', 30, 'k_feint', 'n_sidestep'], q_hex: ['support', 'technique', 'hex', 35, 'k_focus', 'n_wrist'], q_palsy: ['support', 'technique', 'hex', 35, 'k_feint', 'n_sidestep'],
  q_remedy: ['support', 'technique', 'mend', 40, 's1', 'n_wind'], q_thorns: ['defensive', 'technique', 'thorns', 40, 'k_iron', 'n_sidestep'], q_fury: ['support', 'technique', 'frenzy', 'train', 'k_cry', 'n_wind'],
  q_rally: ['support', 'technique', 'rally', 50, 's1', 'n_wind'], q_flurry: ['support', 'technique', 'flurry', 'train', 's1', 'n_sidestep'], q_last: ['offensive', 'ultimate', 'laststand', 'corra', 't4', 'n_grace'],
};
const v2 = () => G.makeV2(G.namedState('day1-morning'));
const act = (st, a) => { const r = G.advance(st, a); assert.ok(r.ok, `${a.type}: ${r.reason}`); return r.state; };
const refused = (st, a, re) => { const r = G.advance(st, a); assert.equal(r.ok, false, a.type); if (re) assert.match(r.reason, re); };
const inFrench = (f) => { T.useLanguage('fr', FR); try { return f(); } finally { T.useLanguage('en'); } };
const joined = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r?\n\s*(\*|\/\/)\s*/g, ' ');

// hand-made fighters (tests/combat-auto.test.mjs): one light attack, a heavy blow that never goes, the skills given
const A = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const noHeavy = () => A({ id: 'heavy', kind: 'heavy', charge: 1e9, power: 1 });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: A({ charge: 1e7 }), heavy: noHeavy(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', brain: 'rival', ...o });
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.crit.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 200; r.lightCharge = 1; r.hpScale = 1; r.chain = { perViv: 1, pmax: 1 }; r.pa.hit = 0; for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
const duel = (a, b, seed, rr, o = {}) => AU.autoDuel(a, b, seed, { rules: rr, log: true, ...o });
/** the rules without the clash of two blows leaving together (BL1-8), which would void both light attacks of a test that counts them */
const noClash = (o = {}) => { const r = rules(o); r.clash = null; return r; };
/** a skill of the catalogue at level 1 made quick and used once (or `uses` times), its numbers otherwise the game's */
const quick = (id, o = {}) => ({ ...AD.autoSkill(id, 1), charge: 0.5, price: 1, ...o });
const blows = (r, who, act = 'light') => r.log.filter((e) => e.who === who && e.act === act && e.ev === 'hit');
const within = (e, t0, len) => e.t > t0 + 1e-9 && e.t < t0 + len - 1e-9;

test('NK-1 / NK-11 / NK-12: thirty-three skills and the heavy blow (forty-one since the eight of journal Passe SC2); the nine, each its family, its rank by its role (the Last Stand an ultimate), its role, who gives it, the effects it borrows', () => {
  assert.equal(Object.keys(SB.SKILL_BOOK).filter((id) => !id.startsWith('c_') && !id.startsWith('b_')).length, 34, 'thirty-three skills and the heavy attack');
  for (const [id, [family, rank, role, how, looks]] of Object.entries(NINE)) {
    const info = SB.SKILL_BOOK[id];
    assert.deepEqual([info.family, AD.skillRank(id), AD.AUTO_ROLES[id].role, SB.looksOf(id)], [family, rank, role, looks], id);
    if (typeof how === 'number') assert.deepEqual([info.source, info.price], ['buy', how], `${id} bought`);
    else if (how === 'train') assert.equal(info.source, 'train', `${id} drilled`);
    else { assert.deepEqual([info.source, info.teacher], ['challenge', how]); assert.equal(SB.taughtBy(how), id, `${how} teaches ${id}`); }
  }
  // NK-12: an ultimate, so the kit's rule counts it (one ultimate at most); the rank follows the role
  assert.deepEqual(AD.RANK_OF_ROLE, { exploit: 'ultimate', finisher: 'ultimate', laststand: 'ultimate', breaker: 'super', rend: 'super', winded: 'super', hobble: 'super', crack: 'super', daze: 'super' });
  assert.equal(AD.kitRankFault(['t1', 't4', 'q_last', 'd1']), 'ultimate'); assert.equal(AD.kitRankFault(['t1', 'n_grace', 'q_last', 'd1']), 'ultimate');
  assert.equal(AD.kitRankFault(['t1', 'q_last', 'q_dust', 'q_remedy']), null);
  // the hexes and Remedy are supports, Thorn Guard a defence: a family each (the skills page's filters)
  assert.deepEqual(Object.fromEntries(Object.entries(NINE).map(([id, x]) => [id, SB.SKILL_BOOK[id].family === x[0]])), Object.fromEntries(Object.keys(NINE).map((id) => [id, true])));
  // the decisions quoted word for word where they are built
  for (const [f, words] of [['src/combat/autoData.ts', ['« Les neuf »', '« Construire maintenant »', '« Cette répartition »', '« Une ultime, la cinématique de l’Estoc »', '« Ces conditions »', '« L’adopter avec ces nombres »', SHEET]],
    ['src/combat/skillbook.ts', ['« Cette répartition »', '« Ces noms et ces emprunts »', SHEET]], ['src/combat/auto.ts', ['« L’adopter à 5 % »', '« L’adopter avec ces nombres »', SHEET]],
    ['src/arena/cineRule.ts', ['« Une ultime, la cinématique de l’Estoc »', SHEET]]]) {
    const src = joined(f); for (const w of words) assert.ok(src.includes(w), `${f}: ${w}`);
  }
});

test('NK-2 to NK-10 and NK-15: their numbers in the duel at level 1 (the charge of the skill each is measured against, its price, its effect), the rules\' own, a condition a role', () => {
  const C1 = AD.AUTO_CADENCE, B = AD.AUTO_BRUTE, rl = AU.AUTO_RULES;
  for (const [id, [, , , , , base]] of Object.entries(NINE)) for (let lv = 1; lv <= 3; lv++) assert.equal(K.chargeTime(id, lv), K.chargeTime(base, lv), `${id} charges as ${base}, level ${lv}`);
  assert.deepEqual(Object.keys(NINE).map((id) => K.chargeTime(id, 1)), [3.0, 3.4, 3.0, 4.25, 3.0, 4.25, 4.25, 3.0, 7.65]);
  // the prices (BN-2): the hexes and Thorn Guard and Flurry 2 points, Remedy, Fury and Rally (a long pause) 3, the Last Stand an ultimate 4; no gap, no stock, no breath
  const s = Object.fromEntries(Object.keys(NINE).map((id) => [id, AD.autoSkill(id, 1)]));
  assert.deepEqual(Object.values(s).map((a) => a.price), [2, 2, 2, 3, 2, 3, 3, 2, 4]);
  assert.ok(Object.values(s).every((a) => !('uses' in a) && !('cooldown' in a) && !('regen' in a) && !('breath' in a)), 'no uses, no gap, no stock');
  // the price does not change with the level (BN-2)
  assert.deepEqual([1, 2, 3, 4, 5].map((lv) => AD.autoSkill('q_remedy', lv).price), [3, 3, 3, 3, 3]);
  // the rules: Remedy 15 % of the health (5 % until journal Passe CC13, BN-6 « reprise des cinq faibles »: T3 of the action points found it 55 to 70 points under an empty place), the thorns return all, the frenzy 15 s × 1.75 given and × 1.25 taken, the flurry 15 s at 30 % of the charge, Rally one use back and 6 s of haste, the Last Stand × 3 under 45 %
  assert.deepEqual([rl.mend, rl.thorns, rl.frenzy, rl.flurry, rl.rally, rl.laststand], [{ share: 0.15 }, { reflect: 1 }, { dur: 15, dealt: 1.75, taken: 1.25 }, { dur: 15, k: 0.3 }, { haste: 6 }, { hi: 3, lo: 1, below: 0.45 }]);
  // the states the hexes put: length (the state's own × the skill's) and strength; NK-21 "Raccourcir les durées pour que rien ne couvre plus de 60 % du duel": 12 s each, the card's 28 s and 17.6 s shortened,
  // their strength raised since by NK-23 « Monter la force : Maléfice −75 %, Toucher 60 % » (journal Passe SK7): 49 % of the blows missing, 60 % of the actions frozen; the Hex then raised again by the operator's L3-5 « −100 % et 14 s » (journal Passe CC14): the Attack −100 % for 14 s
  const inf = AD.AUTO_SKILL_STATES;
  assert.deepEqual([inf.q_dust, inf.q_hex, inf.q_palsy], [{ state: 'blind', chance: 1, mul: 1.4 }, { state: 'curse', chance: 1, dur: 0.75, mul: 3.8 }, { state: 'paralysis', chance: 1, dur: 0.75, mul: 1.75 }]);
  assert.deepEqual([rl.states.blind.dur, rl.states.curse.dur * 0.75, rl.states.paralysis.dur * 0.75], [15, 15, 15]);
  assert.deepEqual([rl.states.blind.miss * 1.4, rl.states.curse.k * 3.8, rl.states.paralysis.chance * 1.75].map((x) => +x.toFixed(4)), [0.49, 0.95, 0.525]);
  // (the operator's ET-3, journal Passe CC26: the three spells at 15 s, their strength set again to keep their weight: the Hex −95 %, 52 % of the actions frozen)
  // the effects' lengths as the duel reads them: the thorns' ward (5 × the cadence's effect, as every ward: 15 s), the frenzy's and the flurry's 15 s, Rally's 6 s
  assert.deepEqual([s.q_thorns.ward, s.q_fury.boost.dur, s.q_flurry.boost.dur, s.q_rally.boost.dur], [{ dur: 5 * C1.effect, dmg: 0.6, gauge: 0.6 }, 15, 15, 6]);
  // the Last Stand: the Finishing Blow's charge, its power ×0.8 of the Thrust's (the Thrust ×1 here) and an ordinary weight on the gauge; a blow, no effect
  assert.ok(s.q_last.power > 0 && !s.q_last.ward && !s.q_last.boost, 'a blow');
  assert.ok(Math.abs(s.q_last.power - AD.autoSkill('n_grace', 1).power) < 1e-9, 'the Finishing Blow\'s power');
  // the nine are of the family-and-role conditions of NK-15
  assert.deepEqual(AD.autoCondsFor('q_dust'), ['auto', 'ready', 'start', 'incoming', 'never']); assert.deepEqual(AD.autoCondsFor('q_remedy'), ['auto', 'hurt', 'ready', 'never']);
  assert.deepEqual(AD.autoCondsFor('q_thorns'), ['auto', 'incoming', 'gauge', 'ready', 'never']); assert.deepEqual(AD.autoCondsFor('q_fury'), ['auto', 'start', 'finish', 'hurt', 'ready', 'never']);
  assert.deepEqual(AD.autoCondsFor('q_rally'), ['auto', 'ready', 'broken', 'open', 'never']); assert.deepEqual(AD.autoCondsFor('q_flurry'), ['auto', 'ready', 'start', 'broken', 'never']);
  assert.deepEqual(AD.autoCondsFor('q_last'), ['auto', 'hurt', 'finish', 'open', 'broken', 'ready']);
  // the breath's question is closed by the action points (PQ-16): nothing of the old stock or breath is left in the duel's data
  assert.deepEqual(Object.keys(B).sort(), ['charge', 'rivalLevel', 'roleCharge', 'usePower']);
});

test('NK-2 Blinding Powder / NK-3 Hex / NK-4 Numbing Touch: a state put on the opponent by the skill alone, for its length and strength, resisted by a piece; no blow, no damage', () => {
  const hexer = (id) => fighter({ skills: [quick(id)], tactic: ['ready'] });
  const foe = (o = {}) => dummy({ light: A({ charge: 1, power: 100 }), ...o });
  // the curse: the target's Attack −95 % for 15 s (ET-3, journal Passe CC26: its blows 10 against 100, the factor 2 × 0.5 / (0.5 + 10)), the state told once with its length, nothing struck by the skill
  const c = duel(hexer('q_hex'), foe(), 11, rules({ maxT: 70 }));
  const at = c.log.find((e) => e.ev === 'afflict');
  assert.deepEqual([at.who, at.act, at.state, at.dose, at.len], ['a', 'q_hex', 'curse', 1, 15]);
  assert.ok(!c.log.some((e) => e.who === 'a' && e.ev === 'hit'), 'the spell strikes nothing');
  const want = Math.max(1, Math.round(100 * ST.hitFactor(10 * (1 - AU.AUTO_RULES.states.curse.k * 3.8), 10))); assert.equal(want, 10);
  const foeHits = blows(c, 'b');
  assert.ok(foeHits.filter((e) => e.t < at.t).every((e) => e.dmg === 100) && foeHits.some((e) => within(e, at.t, 15)) && foeHits.filter((e) => within(e, at.t, 15)).every((e) => e.dmg === want), 'cursed: a tenth of a blow');
  assert.ok(foeHits.filter((e) => e.t > at.t + 15 + 0.5).every((e) => e.dmg === 100) && foeHits.some((e) => e.t > at.t + 16), 'whole again after 15 s');
  // the blindness: 15 s, 49 % of the target's blows miss (a miss told as dodged, `miss`), none after
  const b = duel(hexer('q_dust'), dummy({ light: A({ charge: 0.2, power: 100 }) }), 12, rules({ maxT: 40 }));
  const bat = b.log.find((e) => e.ev === 'afflict'); assert.deepEqual([bat.state, bat.len], ['blind', 15]);
  const inB = b.log.filter((e) => e.who === 'b' && e.act === 'light' && ['hit', 'dodged'].includes(e.ev) && within(e, bat.t, 15));
  const missed = inB.filter((e) => e.ev === 'dodged' && e.miss).length;
  assert.ok(inB.length >= 40 && missed / inB.length > 0.3 && missed / inB.length < 0.7, `${missed} of ${inB.length} blows miss (49 %)`);
  assert.ok(b.log.filter((e) => e.who === 'b' && e.t > bat.t + 15.5).every((e) => e.ev !== 'dodged'), 'no miss after the blindness');
  // the paralysis: 15 s, 52 % of the actions the target starts freeze it 1.5 s, none after
  const p = duel(hexer('q_palsy'), dummy({ light: A({ charge: 0.2, power: 100 }) }), 13, rules({ maxT: 50 }));
  const pat = p.log.find((e) => e.ev === 'afflict'); assert.deepEqual([pat.state, pat.len], ['paralysis', 15]);
  const freezes = p.log.filter((e) => e.ev === 'freeze');
  assert.ok(freezes.length >= 5 && freezes.every((e) => e.who === 'b' && e.len === 1.5 && e.t > pat.t - 1e-9 && e.t < pat.t + 15), `${freezes.length} freezes, all inside the 15 s`);
  // a piece that resists the state keeps it off (a resistance of 1): nothing told, the opponent unchanged
  for (const [id, state] of [['q_hex', 'curse'], ['q_dust', 'blind'], ['q_palsy', 'paralysis']]) {
    const r = duel(hexer(id), foe({ gfx: { resist: { [state]: 1 } } }), 14, rules({ maxT: 30 }));
    assert.ok(!r.log.some((e) => e.ev === 'afflict') && blows(r, 'b').every((e) => e.dmg === 100), `${state} resisted`);
  }
  // used again while its state still weighs, the length is refreshed and never doubled (one dose)
  const twice = duel(fighter({ skills: [quick('q_hex', { price: 1 })], tactic: ['ready'], light: A({ charge: 0.3, power: 1 }) }), foe(), 15, rules({ maxT: 20, pa: { start: 2 } }));
  const afs = twice.log.filter((e) => e.ev === 'afflict'); assert.equal(afs.length, 2); assert.ok(afs.every((e) => e.dose === 1));
  assert.ok(afs[1].len <= 15 + 1e-9 && afs[1].len > 14, 'a length of 15 s, not 30');
});

test('NK-5 Remedy: 15 % of one\'s maximum health given back at once (5 % before journal Passe CC13; never over the maximum), every state of one\'s own cured', () => {
  const SH = AU.AUTO_RULES.mend.share, MAXH = 2000, SHARE = Math.round(MAXH * SH);
  const heal = (e) => e.ev === 'heal' && e.act === 'q_remedy';
  // hurt: the health lost since the start, over the share of 15 % of 2000 (300): a big loss gives 300
  const lost = duel(fighter({ hp: 2000, skills: [quick('q_remedy', { charge: 5 })], tactic: ['ready'] }), dummy({ light: A({ charge: 0.5, power: 90 }) }), 21, rules({ maxT: 12 }));
  const h = lost.log.find(heal); assert.ok(h, 'healed');
  assert.deepEqual([h.who, h.dmg], ['a', SHARE]); assert.ok(MAXH - (h.hp - h.dmg) > SHARE, 'more than a share was lost');
  // a small loss: capped by what was lost (never over the maximum)
  const cap = duel(fighter({ hp: 2000, skills: [quick('q_remedy', { charge: 1.2 })], tactic: ['ready'] }), dummy({ light: A({ charge: 0.5, power: 20 }) }), 22, rules({ maxT: 3 }));
  const c = cap.log.find(heal); assert.ok(c && c.hp <= 2000 && c.dmg === 2000 - (c.hp - c.dmg) && c.dmg < SHARE, `${c?.dmg} given back, the health at ${c?.hp}`);
  // the states: a poison put on it by every blow reaches three doses, the remedy empties them, the next blow poisons afresh at one dose
  const poisoned = duel(fighter({ hp: 5000, skills: [quick('q_remedy', { charge: 6 })], tactic: ['ready'] }), dummy({ light: A({ charge: 1, power: 10 }), gfx: { inflict: { state: 'poison', chance: 1 } } }), 23, rules({ maxT: 14 }));
  const hh = poisoned.log.find(heal), af = poisoned.log.filter((e) => e.ev === 'afflict' && e.who === 'b' && e.state === 'poison');
  assert.equal(Math.max(...af.filter((e) => e.t < hh.t).map((e) => e.dose)), 3, 'three doses before');
  assert.equal(af.find((e) => e.t > hh.t).dose, 1, 'one dose after: the states were cured');
  // the automatic uses it only when something is to mend (a loss past 1.5 shares of the health (22.5 %), or a state), never at full health
  const calm = duel(fighter({ hp: 2000, skills: [quick('q_remedy', { charge: 1, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy(), 24, rules({ maxT: 60 }));
  assert.ok(!calm.log.some(heal), 'full health: nothing to mend');
  const hurt = duel(fighter({ hp: 2000, skills: [quick('q_remedy', { charge: 1, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy({ light: A({ charge: 0.5, power: 60 }) }), 24, rules({ maxT: 20 }));
  const first = hurt.log.find(heal); assert.ok(first, 'hurt: it heals');
  assert.ok(1 - (first.hp - first.dmg) / 2000 >= SH * 1.5 - 1e-9, 'not before a loss of 1.5 shares');
});

test('NK-6 Thorn Guard: the blows through the ward take 60 % of their damage and gauge, and the striker takes back as much as was taken; a blow that finishes the striker ends the duel', () => {
  const thorns = fighter({ skills: [quick('q_thorns', { charge: 0.2 })], tactic: ['ready'] });
  const foeHit = A({ charge: 1, power: 100 });
  const r = duel(thorns, dummy({ light: foeHit }), 31, rules({ maxT: 40 }));
  const up = r.log.find((e) => e.ev === 'ward' && e.act === 'q_thorns'), len = AD.autoSkill('q_thorns', 1).ward.dur; assert.equal(len, 15);
  const hits = blows(r, 'b');
  assert.ok(hits.filter((e) => e.t < up.t).every((e) => e.dmg === 100), 'whole before the ward');
  const inside = hits.filter((e) => within(e, up.t, len)); assert.ok(inside.length >= 10 && inside.every((e) => e.dmg === 60), 'a share of 60 % of the damage inside the ward');
  assert.ok(hits.filter((e) => e.t > up.t + len + 0.5).every((e) => e.dmg === 100), 'whole again after');
  // each blow through the ward is followed by the same damage on its striker (told as `reflect`, over the striker), and by nothing outside it
  const refl = r.log.filter((e) => e.ev === 'reflect'); assert.equal(refl.length, inside.length);
  for (const e of inside) { const i = r.log.indexOf(e), n = r.log[i + 1]; assert.deepEqual([n.ev, n.who, n.dmg], ['reflect', 'b', 60], 'the striker takes 60 back'); }
  assert.equal(refl[refl.length - 1].hp, 1e6 - 60 * refl.length, 'the striker\'s health is the sum of what came back');
  // it takes its share off the gauge too (a ward of 0.6): the gauge after a blow through it is 0.6 of a light blow's, the light attacks here weighing three blows of twelve (journal Passe JR3: ten of them break in two)
  const gauged = duel(fighter({ skills: [quick('q_thorns', { charge: 0.2 })], tactic: ['ready'] }), dummy({ light: A({ charge: 1, power: 1, gauge: 3 }) }), 32, rules({ maxT: 3, gauge: { decay: 0 } }), { trace: true });
  const bare = duel(fighter(), dummy({ light: A({ charge: 1, power: 1, gauge: 3 }) }), 32, rules({ maxT: 3, gauge: { decay: 0 } }), { trace: true });
  const g = (r2) => r2.log.filter((e) => e.s && e.who === 'b').pop().s[0]; assert.ok(g(gauged) > 0 && g(gauged) < g(bare), 'a lower gauge under the ward');
  // a blow that finishes the striker: the duel ends on the striker's side being down (a striker of 100 health, the blow through the ward 60: two blows)
  const dead = duel(fighter({ skills: [quick('q_thorns', { charge: 0.2 })], tactic: ['ready'] }), dummy({ hp: 100, light: foeHit }), 33, rules({ maxT: 40 }));
  const last = dead.log[dead.log.length - 1]; assert.deepEqual([last.ev, last.who, last.hp], ['reflect', 'b', 0], 'the striker down by its own blow');
  // the automatic raises it as a ward: on a big action coming (the foe's skill charging), or the gauge past two thirds
  const big = A({ id: 'big', kind: 'skill', charge: 6, power: 1, price: 0, cooldown: 1 });
  const auto = duel(fighter({ skills: [quick('q_thorns', { charge: 0.2, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy({ skills: [big], tactic: ['ready'] }), 34, rules({ maxT: 30 }));
  const firstUp = auto.log.find((e) => e.ev === 'ward'), firstBig = auto.log.find((e) => e.who === 'b' && e.ev === 'charge' && e.act === 'big');
  assert.ok(firstUp && firstBig && firstUp.t > firstBig.t, 'raised after the big action started charging');
  const idle = duel(fighter({ skills: [quick('q_thorns', { charge: 0.2, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy(), 35, rules({ maxT: 30 }));
  assert.ok(!idle.log.some((e) => e.ev === 'ward'), 'no big action, no gauge: no ward');
});

test('NK-7 Reckless Fury: for 15 s the blows of its user deal ×1.75 and the blows it takes ×1.25; whole before and after', () => {
  const r = duel(fighter({ skills: [quick('q_fury', { charge: 0.2 })], tactic: ['ready'], light: A({ charge: 0.5 }) }), dummy({ light: A({ charge: 0.5 }) }), 41, noClash({ maxT: 45 }));
  const up = r.log.find((e) => e.ev === 'boost' && e.act === 'q_fury'), mine = blows(r, 'a'), theirs = blows(r, 'b');
  assert.ok(mine.filter((e) => within(e, up.t, 15)).length >= 20 && mine.filter((e) => within(e, up.t, 15)).every((e) => e.dmg === 175), '×1.75 given inside the 15 s');
  assert.ok(theirs.filter((e) => within(e, up.t, 15)).length >= 20 && theirs.filter((e) => within(e, up.t, 15)).every((e) => e.dmg === 125), '×1.25 taken inside the 15 s');
  assert.ok(mine.filter((e) => e.t > up.t + 15.5).every((e) => e.dmg === 100) && theirs.filter((e) => e.t > up.t + 15.5).every((e) => e.dmg === 100) && mine.some((e) => e.t > up.t + 16), 'whole again after');
  // the automatic: while the opponent is under 70 % of its health and its user above 40 % (a fresh duel: not at the start)
  const fresh = duel(fighter({ hp: 2000, skills: [quick('q_fury', { charge: 0.5, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 0.5, power: 100 }) }), dummy({ hp: 2000, light: A({ charge: 0.5, power: 10 }) }), 42, noClash({ maxT: 30 }));
  const f = fresh.log.find((e) => e.ev === 'boost' && e.act === 'q_fury'); assert.ok(f, 'it comes once the opponent is hurt');
  const foeHp = blows(fresh, 'a').filter((e) => e.t < f.t).pop().hp; assert.ok(foeHp / 2000 < 0.7 + 0.06, `the opponent at ${foeHp} of 2000`);
});

test('NK-8 Rally (the operator\'s U-53): the next skill costs no point, and the charges are 30 % shorter for 6 s', () => {
  const dear = (id) => A({ id, kind: 'skill', charge: 0.5, power: 1, price: 2 });
  // one point to start with: the rally takes it, the dear skill that follows goes for nothing, and nothing else can be paid (no income in these rules)
  const kit = [quick('q_rally', { charge: 0.5 }), dear('b1')];
  const withRally = duel(fighter({ skills: kit, tactic: ['ready', 'ready'] }), dummy(), 51, rules({ maxT: 40 }));
  const pays = withRally.log.filter((e) => e.who === 'a' && e.ev === 'pay').map((e) => [e.act, e.cost]);
  assert.deepEqual(pays, [['q_rally', 1], ['b1', 0]], 'the rally pays its point, the next skill nothing, and nothing after');
  const ra = withRally.log.find((e) => e.ev === 'boost' && e.act === 'q_rally'), b1 = withRally.log.find((e) => e.who === 'a' && e.ev === 'charge' && e.act === 'b1');
  assert.ok(b1.t >= ra.t && b1.t < ra.t + 1, 'the next skill charges at once');
  // the charges 30 % shorter for 6 s (the haste's k 0.7), a skill charged without the rally 0.5 s
  assert.ok(Math.abs((b1.at - b1.t) - 0.5 * AU.AUTO_RULES.haste.k) < 0.011, `charged in ${(b1.at - b1.t).toFixed(2)} s`);
  const bare = duel(fighter({ skills: [dear('b1'), dear('b2')], tactic: ['ready', 'ready'] }), dummy(), 51, rules({ maxT: 40, pa: { start: 4 } }));
  const c0 = bare.log.find((e) => e.who === 'a' && e.ev === 'charge' && e.act === 'b1'); assert.ok(Math.abs((c0.at - c0.t) - 0.5) < 0.011);
  assert.deepEqual(bare.log.filter((e) => e.who === 'a' && e.ev === 'pay').map((e) => e.cost), [2, 2], 'without a rally, each at its price');
  // the automatic: when two of one's other skills cannot be paid yet
  const wait = (id) => A({ id, kind: 'skill', charge: 0.5, power: 1, price: 2 });
  const auto = duel(fighter({ skills: [wait('w1'), wait('w2'), quick('q_rally', { charge: 0.5 })], tactic: ['ready', 'ready', 'auto'] }), dummy(), 52, rules({ maxT: 30 }));
  const raUp = auto.log.find((e) => e.ev === 'boost' && e.act === 'q_rally'), w1 = auto.log.find((e) => e.who === 'a' && e.ev === 'hit' && e.act === 'w1');
  assert.ok(raUp && w1 && w1.t > raUp.t, 'rallied with two skills out of reach, then the next one went for nothing');
  const one = duel(fighter({ skills: [wait('w1'), quick('q_rally', { charge: 0.5 })], tactic: ['ready', 'auto'] }), dummy(), 53, rules({ maxT: 30 }));
  assert.ok(!one.log.some((e) => e.ev === 'boost' && e.act === 'q_rally'), 'one skill out of reach is not enough');
});

test('NK-9 Flurry: for 15 s the light attack charges at 30 % of its time, the other actions as they were', () => {
  const r = duel(fighter({ skills: [quick('q_flurry', { charge: 0.2 })], tactic: ['ready'], light: A({ charge: 1, power: 100 }) }), dummy(), 61, rules({ maxT: 50 }));
  const up = r.log.find((e) => e.ev === 'boost' && e.act === 'q_flurry'), mine = blows(r, 'a');
  const during = mine.filter((e) => within(e, up.t, 15)).length, after = mine.filter((e) => within(e, up.t + 15, 15)).length;
  assert.ok(during >= 2.5 * after && after >= 10, `${during} light blows in the 15 s of the flurry, ${after} in the 15 s after`);
  assert.ok(Math.abs(during / after - 1 / AU.AUTO_RULES.flurry.k) < 0.8, 'about 1 / 0.3 as many');
  // its length is the flurry's: a quarter after 15 s the pace is back
  const med = (l) => { const g = l.map((e, i) => (i ? e.t - l[i - 1].t : 0)).slice(1).sort((p, q) => p - q); return g[g.length >> 1]; };
  const pace = med(mine.filter((e) => within(e, up.t, 15))), back = med(mine.filter((e) => e.t > up.t + 16));
  assert.ok(Math.abs(pace / back - AU.AUTO_RULES.flurry.k) < 0.05, `the gap between two blows ${pace} s inside, ${back} s after`);
  // the automatic as soon as it is ready, the effect not running (the next use when it has ended)
  const auto = duel(fighter({ skills: [quick('q_flurry', { charge: 0.5, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 1, power: 1 }) }), dummy(), 62, rules({ maxT: 40 }));
  const ups = auto.log.filter((e) => e.ev === 'boost' && e.act === 'q_flurry'); assert.ok(ups.length >= 2 && ups[0].t < 2 && ups[1].t - ups[0].t >= 15, 'at once, again once it has ended');
});

test('NK-10 Last Stand: an ultimate that counts the health lost, ×3 when its user is under 45 % of its health, ×1 else; the automatic only then', () => {
  const ls = AD.autoSkill('q_last', 1);
  const mk = (tactic) => fighter({ hp: 2000, skills: [{ ...ls, power: 100, gauge: 0, charge: 0.5, price: 0, cooldown: 0.5, breath: 0, regen: 0 }], tactic: [tactic], light: A({ charge: 1, power: 1 }) });
  const foe = dummy({ light: A({ charge: 0.5, power: 100 }) });
  const r = duel(mk('ready'), foe, 71, noClash({ maxT: 40 }));
  const hits = r.log.filter((e) => e.who === 'a' && e.act === 'q_last' && e.ev === 'hit');
  let low = 0, high = 0;
  for (const e of hits) {
    const before = r.log.slice(0, r.log.indexOf(e)).reverse().find((x) => x.who === 'b' && x.ev === 'hit'), hp = before ? before.hp : 2000, under = hp / 2000 < 0.45;
    assert.equal(e.dmg, under ? 300 : 100, `at ${hp} of 2000`); if (under) low++; else high++;
  }
  assert.ok(low >= 2 && high >= 2, `${low} under 45 %, ${high} above`);
  // the automatic's condition: its user under 45 %, or the opponent under a quarter
  const auto = duel(mk('auto'), foe, 72, noClash({ maxT: 40 }));
  const ch = auto.log.filter((e) => e.who === 'a' && e.ev === 'charge' && e.act === 'q_last'); assert.ok(ch.length >= 1, 'it comes');
  for (const e of ch) { const before = auto.log.slice(0, auto.log.indexOf(e)).reverse().find((x) => x.who === 'b' && x.ev === 'hit'); assert.ok(before && before.hp / 2000 < 0.45, `charged at ${before?.hp}`); }
  const finish = duel(fighter({ hp: 2000, skills: [{ ...ls, power: 1, gauge: 0, charge: 0.5, price: 0, cooldown: 0.5, breath: 0, regen: 0 }], tactic: ['auto'], light: A({ charge: 0.5, power: 100 }) }), dummy({ hp: 2000 }), 73, noClash({ maxT: 40 }));
  const c2 = finish.log.find((e) => e.who === 'a' && e.ev === 'charge' && e.act === 'q_last'); assert.ok(c2, 'or on a nearly finished opponent');
  assert.ok(blows(finish, 'a').filter((e) => e.t <= c2.t + 1e-9).pop().hp / 2000 < 0.25, 'the opponent under a quarter');
});

test('NK-12 the Last Stand plays the cinematic of an ultimate every time it lands in full, outside the cap, on the duels of the arena; its HUD tab and its notebook line are an ultimate\'s', () => {
  assert.ok(CR.CINE_RULE.tiers.find((x) => x.tier === 'ultra').roles.includes('laststand'));
  let seen = 0;
  for (const foe of ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin']) for (const seed of [1337, 1, 2, 3]) {
    const d = V.sceneAutoDuel(foe, seed, { loadout: ['t1', 'q_last', 'd1', 's1'] }), F = { ren: d.ren, marek: d.foe };
    const got = CI.cineCandidates(d.result, F, { ...CR.CINE_RULE, max: undefined, gap: undefined }).filter((m) => m.action === 'q_last');
    const want = d.result.log.filter((e) => e.who === d.ren.id && e.act === 'q_last' && e.ev === 'hit').map((e) => e.t);
    assert.deepEqual(got.map((m) => m.t), want, `${foe} ${seed}`); assert.ok(got.every((m) => m.tier === 'ultra' && m.who === 'ren')); seen += got.length;
  }
  assert.ok(seen >= 3, `${seen} cinematics of the Last Stand`);
  // the notebook counts a failed Last Stand as a failed ultimate (a guard, a dodge: « ultMiss »)
  const note = (o = {}) => ({ won: false, open: [1, 0], taken: [10, 0, 0], breaks: [0, 0], skills: [], ...o });
  assert.equal(N.adviceOf(note({ skills: [{ id: 'q_last', used: 2, max: 2, landed: 1, clean: 1, void: 1, dmg: 0 }] }), { skills: [{ id: 'q_last', role: 'laststand' }] }, undefined, 0, 0).k, 'ultMiss');
  // the HUD marks it with the ultimate's tab (source: the role list of the HUD's constructor)
  assert.ok(joined('src/arena/AutoHud.ts').includes("a.role === 'exploit' || a.role === 'finisher' || a.role === 'laststand'"));
});

test('NK-11: Master Corvin sells six of them (30 to 50 coins, by day, no slot, refused without the coins), two are drilled on the practice sand, Corra teaches the Last Stand in either phase', () => {
  const base = v2(); base.place = 'training'; base.player.coins = 200;
  const sold = G.actions(base).filter((x) => x.action.type === 'buySkill').map((x) => x.action.skill).filter((id) => id.startsWith('q_'));
  assert.deepEqual(sold.sort(), ['q_dust', 'q_hex', 'q_palsy', 'q_rally', 'q_remedy', 'q_thorns']);
  for (const [id, price] of [['q_dust', 30], ['q_hex', 35], ['q_palsy', 35], ['q_remedy', 40], ['q_thorns', 40], ['q_rally', 50]]) {
    const o = G.actions(base).find((x) => x.action.type === 'buySkill' && x.action.skill === id); assert.ok(o.ok, id); assert.match(o.label, new RegExp(T.skillName(id)));
    const slot = base.slot, st = act(structuredClone(base), { type: 'buySkill', skill: id });
    assert.deepEqual([st.player.coins, st.v2.kit.levels[id]], [200 - Math.round(price * (base.player.reputation >= 40 ? 0.9 : 1)), 1], id); assert.equal(st.slot, slot, 'no slot');
    refused(st, { type: 'buySkill', skill: id }, /already/i);
  }
  const poor = structuredClone(base); poor.player.coins = 29; refused(poor, { type: 'buySkill', skill: 'q_dust' }, /^Master Corvin wants 30 coins\.$|30/);
  const night = structuredClone(base); night.slot = 'evening'; refused(night, { type: 'buySkill', skill: 'q_dust' });
  // the two drilled: learnt on the practice sand for a slot, no coin, then raised
  for (const id of ['q_fury', 'q_flurry']) {
    const o = G.actions(base).find((x) => x.action.type === 'drillSkill' && x.action.skill === id); assert.ok(o?.ok, `${id} drilled`);
    const st = act(structuredClone(base), { type: 'drillSkill', skill: id }); assert.deepEqual([st.player.coins, st.v2.kit.levels[id]], [200, 1]);
    const st2 = structuredClone(st); st2.slot = 'morning'; for (const k of Object.keys(st2.flags)) if (k.startsWith('drill')) delete st2.flags[k];
    assert.equal(act(st2, { type: 'drillSkill', skill: id }).v2.kit.levels[id], 2, `${id} raised`);
  }
  // the six bought are not drilled before they are owned; the Last Stand taught by Corra in both phases, learnt then raised
  for (const id of ['q_dust', 'q_remedy', 'q_last']) refused(structuredClone(base), { type: 'drillSkill', skill: id }, /base skills|first/i);
  const early = v2(), late = structuredClone(early); late.day = SB.SIGNATURE_DAY;
  assert.equal(S.challengeSkill(early, 'corra'), 'q_last'); assert.equal(S.challengeSkill(late, 'corra'), 'q_last');
  const st = v2(); S.learnFromChallenge(st, 'corra', () => {}); assert.equal(st.v2.kit.levels.q_last, 1);
  st.day = 7; S.learnFromChallenge(st, 'corra', () => {}); assert.equal(st.v2.kit.levels.q_last, 2, 'raised in the second phase');
});

test('NK-13: the words in English and in French (names, roles, descriptions built from the duel\'s own numbers, the arena\'s « Thorns » and the scouting\'s lines), the borrowed effects and sounds', () => {
  const names = { q_dust: ['Blinding Powder', 'Poudre aveuglante'], q_hex: ['Hex', 'Maléfice'], q_palsy: ['Numbing Touch', 'Toucher engourdissant'], q_remedy: ['Remedy', 'Remède'], q_thorns: ['Thorn Guard', 'Garde d’épines'],
    q_fury: ['Reckless Fury', 'Fureur téméraire'], q_rally: ['Rally', 'Ralliement'], q_flurry: ['Flurry', 'Rafale'], q_last: ['Last Stand', 'Dernier sursaut'] };
  for (const [id, [en, fr]] of Object.entries(names)) { assert.equal(T.skillName(id), en); assert.equal(inFrench(() => T.skillName(id)), fr); }
  assert.deepEqual(['hex', 'mend', 'thorns', 'frenzy', 'rally', 'flurry', 'laststand'].map((r) => EN[`ui.role.${r}`]), ['hex', 'mend', 'thorns', 'frenzy', 'rally', 'flurry', 'last stand']);
  assert.deepEqual(['hex', 'mend', 'thorns', 'frenzy', 'rally', 'flurry', 'laststand'].map((r) => FR[`ui.role.${r}`]), ['jeter un sort', 'soigner', 'renvoyer', 'se déchaîner', 'rallier', 'faire une rafale', 'dernier sursaut']);
  // every key in both tables with the same slots
  const slots = (s) => (s.match(/\{[^}]+\}/g) ?? []).sort().join(',');
  for (const k of Object.keys(EN).filter((x) => /^(skill\.q_|ui\.skill\.(hex|mend|thornsBack|frenzy|rally|flurry|lastStand|auto(Hex|Mend|Thorns|Frenzy|Rally|Flurry|LastStand))|ui\.role\.(hex|mend|thorns|frenzy|rally|flurry|laststand)|scout\.role\.(hex|mend|thorns|frenzy|rally|flurry|laststand))/.test(x))) {
    assert.ok(FR[k], `${k} in French`); assert.equal(slots(FR[k]), slots(EN[k]), `${k}: the same slots`);
  }
  assert.deepEqual([H.AUTO_TEXTS_EN.reflected, H.AUTO_TEXTS_FR.reflected], ['Thorns', 'Épines']);
  // the descriptions' figures are the duel's: the hexes' length and strength, in both languages
  const st = v2();
  const hex = (id) => P.skillFigures(st, id, 1).hex;
  assert.deepEqual([hex('q_dust'), hex('q_hex'), hex('q_palsy')], [{ state: 'blind', dur: 15, pct: 49, freeze: 1.5 }, { state: 'curse', dur: 15, pct: 95, freeze: 1.5 }, { state: 'paralysis', dur: 15, pct: 52.5, freeze: 1.5 }]);
  assert.equal(T.tx('ui.skill.hexBlind', { dur: 12, pct: 49 }), 'For 12 s, 49 % of the opponent\'s blows miss.');
  assert.equal(inFrench(() => T.tx('ui.skill.hexCurse', { dur: 12, pct: 75 })), 'Pendant 12 s, l’Attaque de l’adversaire est 75 % plus basse.');
  // the skills page reads them (the source of the page names each key)
  const page = fs.readFileSync(path.join(ROOT, 'src/ui/skills.ts'), 'utf8');
  for (const k of ['ui.skill.hexBlind', 'ui.skill.hexCurse', 'ui.skill.hexParalysis', 'ui.skill.mend', 'ui.skill.thornsBack', 'ui.skill.frenzy', 'ui.skill.rally', 'ui.skill.flurry', 'ui.skill.lastStand']) assert.ok(page.includes(k), `the page says ${k}`);
  // the sound and the effects each borrows (NK-13): the Feint's, the Focus's, the Rampart's... by their `looks`
  const hit = (action) => SFX.sfxOf({ type: 'impact', from: 'ren', to: 'marek', action, kind: 'skill', result: 'hit', damage: 300 }, 5)[0].id;
  assert.equal(hit('q_last'), 't4'); assert.equal(R.blowRecipe('q_last', 'skill', 'ren').id, 'q_last', 'a drawing of its own since journal Passe VX25');
  assert.deepEqual([SFX.sfxOf({ type: 'effect', who: 'ren', action: 'q_remedy', family: 'support' }, 5)[0].id, SFX.sfxOf({ type: 'effect', who: 'ren', action: 'q_thorns', family: 'defensive' }, 5)[0].id], ['s1', 'k_iron']);
  // the guide says where they come from and what they do (the chapters' own sentences)
  const g = T.tx('tut.ch.prepare.body', { train: 1, trainHp: 20, tcap: 3, tcapHp: 60, base: 300, vigour: 24, sessions: 3, hp: 3.6, gap: 3, wound: 10, anwen: 'Sister Anwen', rehearse: 30, sold: 22, cond: 8, drilled: 4, cap: 3, sday: 6 });
  assert.match(g, /On the training ground Master Corvin sells 22 skills, among them spells, supports, supers and 8 that count more in their moment; 4 skills are drilled on the practice sand; and Corra Dunmere, beaten in a challenge, teaches the Last Stand\./);
  assert.match(EN['tut.ch.duel.body'], /A hex puts one on the opponent without a blow; a remedy cures yours\./);
  assert.match(FR['tut.ch.prepare.body'], /Corra Dunmere/); assert.match(FR['tut.ch.duel.body'], /sort|maléfice/i);
  // the scouting: a rival's role line, from the data
  assert.deepEqual(['hex', 'mend', 'thorns', 'frenzy', 'rally', 'flurry', 'laststand'].map((r) => typeof EN[`scout.role.${r}`]), Array(7).fill('string'));
});

test('NK-14: the race is not refitted: no fighter of the laboratory carries the nine, the curious player keeps its kit', () => {
  const LAB = AD.AUTO_RACE;
  assert.ok(LAB && typeof LAB === 'object');
  // no rival's kit and no weapon carries one of them (they are Ren\'s: bought, drilled or taught)
  for (const f of Object.values(AD.AUTO_FOES)) for (const sk of f.skills) assert.ok(!(sk.id in NINE), `${sk.id} is Ren's`);
  // the planner and the reference of the laboratory never learn one: the policies' lists of skills bought or learnt hold none of them
  const lab = fs.readFileSync(path.join(ROOT, 'src/tournament/lab.ts'), 'utf8');
  for (const id of Object.keys(NINE)) assert.ok(!lab.includes(`'${id}'`), `the laboratory's players never name ${id}`);
});
