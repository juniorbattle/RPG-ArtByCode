// Speed as one stat among the others, and Sister Anwen's draught for good (the operator's sheet https://claude.ai/artifact/QQeXXregRzNMn1cZYT19Jx, journal Passes CC22 / CC23): his answers, word for word,
//   VIV-1 « A · Une règle de duel : la Vivacité vaut un point comme les autres (charge ^0,3, critique et chaîne par point ÷2, rivaux ré-exprimés), entraînement inchangé »,
//   VIV-2 « Laisser : le créneau est le prix », QT2-1 « +20 (une séance de santé) », QT2-2 « À part, par-dessus le plafond de l’entraînement (une fois, +N) ».
// No decision A3. Oracles written from the decisions: the cadence a power of Speed, the critical hit and the chain per point at half of what they were, a rival's pace the one its sheets were written for,
// the draught +20 once brewed, apart from the training's cap, an older save's two states read the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const ST = await load('/src/combat/stats.ts');
const G = await load('/src/simulation/index.ts');
const VG = await load('/src/simulation/v2gear.ts');
const Q = await load('/src/simulation/v2questData.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FR } = await load('/src/narrative/text/fr-texts.ts');
const RIVALS = ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin'];
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

test('VIV-1: the decision written out: the cadence at Speed^0.3, the critical hit 0.75 % and the chain 3 % a point (half of before)', () => {
  assert.equal(AU.AUTO_RULES.cadence.k, 0.3);
  assert.equal(AU.AUTO_RULES.crit.perViv, 0.015 / 2); assert.equal(AU.AUTO_RULES.chain.perViv, 0.06 / 2);
  assert.equal(AU.AUTO_RULES.crit.mul, 2.5); assert.equal(AU.AUTO_RULES.chain.pmax, 0.9);
  // the cadence is 10 at Speed 10 and grows as Speed^0.3: Speed 20 charges 2^0.3 = 1.231 times as fast, no longer twice
  assert.equal(AU.autoCadence(10), 10);
  assert.ok(near(AU.autoCadence(20), 10 * 2 ** 0.3)); assert.ok(near(AU.autoCadence(5), 10 * 0.5 ** 0.3));
  assert.ok(near(AU.autoCadence(0), AU.autoCadence(1)), 'a Speed under one counts as one, as before');
  // a charge at Speed 10 is what it was; one more point from 10 shortens it by 2.8 %, not 9.1 %
  assert.equal(AU.autoPace({ tempo: 10, viv: 10 }), 1);
  assert.ok(near(AU.autoPace({ tempo: 10, viv: 11 }), 10 / (10 * 1.1 ** 0.3)));
  assert.ok(AU.autoPace({ tempo: 10, viv: 11 }) > 0.97 && AU.autoPace({ tempo: 10, viv: 11 }) < 0.975);
  // the mean of a hit and the chain's expected hits follow the new numbers, the light attack's power keeping its mean
  assert.ok(near(AD.CRIT_MEAN, 1 + 0.075 * 1.5));
  assert.ok(near(AD.autoLightHits(10), 1 + 0.3 + 0.09));
  assert.ok(near(AD.AUTO_LIGHT.power * AD.CRIT_MEAN, ST.POWER.light * AD.AUTO_WEIGHT.light, 1e-9));
});

test('VIV-1: the rivals are re-expressed: each fights at the pace of its sheet (10 / Speed) whatever the exponent, at each stage; Ren follows the rule', () => {
  for (const id of RIVALS) for (const stage of [0, 1, 2]) {
    const sheet = AD.autoRaceSheet(id, stage, 0, {}), f = AD.autoFoe(id, sheet, { stage });
    assert.ok(near(AU.autoPace(f), 10 / Math.max(1, sheet.viv)), `${id} stage ${stage}: its pace the sheet's`);
    assert.ok(near(f.tempo, AD.rivalPace(sheet.viv)));
  }
  const kit = { loadout: ['t1', 't4', 'd1', 's1'], levels: {} };
  const ren10 = AD.autoRen({ ...ST.REN_BASE }, kit), ren13 = AD.autoRen({ ...ST.REN_BASE, viv: 13 }, kit);
  assert.equal(ren10.tempo, 10); assert.ok(near(AU.autoPace(ren13), 10 / (10 * 1.3 ** 0.3)));
  // changing the exponent changes Ren and leaves the rivals' pace
  const R2 = { cadence: { k: 1 } };
  assert.ok(near(AU.autoPace(ren13, R2), 10 / 13));
});

test('VIV-1: the critical hit and the chain read the same Speed, per point, for every fighter', () => {
  const light = AD.autoLight(null, 'light', undefined, 10);
  const hitsOf = (viv) => AD.autoLightHits(viv);
  assert.ok(hitsOf(12) > hitsOf(10) && hitsOf(10) > hitsOf(8));
  // a point of Speed adds 3 % to the chain's second hit, not 6 %
  assert.ok(near(hitsOf(11) - hitsOf(10), (0.33 - 0.3) + (0.33 ** 2 - 0.3 ** 2)));
  assert.equal(light.hits.length, 3);
});

test('QT2-1 and QT2-2: the draught is +20 maximum health for good once brewed, apart from the training\'s cap and from the vigour, an older save\'s two states read the same', () => {
  assert.equal(Q.QUEST.draughtHp, 20); assert.equal(Q.QUEST.draughtHp, ST.TRAIN_HP, 'one session of health');
  const s = G.makeV2(G.namedState('day2-afternoon'));
  const base = VG.v2Stats(s).hp;
  assert.equal(Q.draughtHp(s), 0);
  const waiting = structuredClone(s); waiting.flags.draught = true;
  const drunk = structuredClone(s); drunk.flags.draught = 'drunk';
  assert.equal(VG.v2Stats(waiting).hp - base, 20); assert.equal(VG.v2Stats(drunk).hp - base, 20, 'the temporary draught\'s flag of an older save: the same +20');
  assert.equal(VG.healthParts(waiting).draught, 20); assert.equal(VG.healthParts(drunk).draught, 20);
  // apart from the cap: the training at its +60 and the draught's +20 both count
  const full = structuredClone(waiting); full.v2.trained = { hp: 3 };
  assert.equal(VG.v2Stats(full).hp - base, 60 + 20);
  assert.equal(VG.healthParts(full).train, 60); assert.equal(VG.healthParts(full).draught, 20);
  // it is no longer drunk by a bout: the flag stays
  assert.ok(!('drinkDraught' in Q), 'nothing drinks it any more');
  const b = G.advance(waiting, { type: 'fight', outcome: { winner: 'player', playerHp: 100, playerMaxHp: 150, opponentHp: 0, opponentMaxHp: 600, finisher: 'tech' } });
  assert.ok(b.ok, b.reason); assert.equal(b.state.flags.draught, true); assert.equal(VG.healthParts(b.state).draught, 20);
});

test('the words: the quest says the draught is for good, in both languages, with the same slots', () => {
  const slots = (x) => (x.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const k of ['v2.quest.herbs.offer', 'v2.quest.herbs.reward', 'v2.quest.herbs.brewLabel', 'v2.quest.herbs.brewLog']) { assert.ok(EN[k] && FR[k], k); assert.equal(slots(EN[k]), slots(FR[k]), `${k}: the same slots`); }
  assert.match(EN['v2.quest.herbs.reward'], /for good/); assert.match(FR['v2.quest.herbs.reward'], /pour de bon/);
  for (const k of ['v2.quest.herbs.reward', 'v2.quest.herbs.brewLabel', 'v2.quest.herbs.brewLog']) { assert.doesNotMatch(EN[k], /next bout/); assert.doesNotMatch(FR[k], /prochain combat/); }
});
