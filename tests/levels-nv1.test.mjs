// The three levels of a skill (journal Passe CC19; the operator's NV-1, word for word « B · Trois niveaux, marches élargies (×1,15 puis ×1,3), un seul plafond », read back on the
// revised simplification fiche https://claude.ai/artifact/XRy3c5RSDRYiwvqnrFezAi, journal Passe CC17; his note on the first fiche: « cinq niveau de progression semble trop important »).
// Each rule against an oracle written from the decision: the cap, the power of each level, the charge time of each level read from the former scale of five, the one cap of every source,
// the rivals' levels, an older save at the former levels 4 and 5, the treatise taking a skill straight to the cap (journal Passe CC20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const K = await load('/src/combat/skills.ts');
const AD = await load('/src/combat/autoData.ts');
const SB = await load('/src/combat/skillbook.ts');
const S = await load('/src/simulation/v2skills.ts');
const G = await load('/src/simulation/index.ts');
const CARDS = await load('/src/simulation/v2cards.ts');
const QD = await load('/src/simulation/v2questData.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const FORMER_POWER = [1.0, 1.1, 1.2, 1.3, 1.4];
const r05 = (x) => +(Math.round(x / 0.05 + 1e-9) * 0.05).toFixed(2);
const v2 = () => G.makeV2(G.namedState('day1-morning'));

test('NV-1: three levels, one cap; the power ×1.0, ×1.15, ×1.3 (the former level 4\'s at the top, 7 % under the former level 5\'s)', () => {
  assert.equal(K.MAX_LEVEL, 3); assert.deepEqual([...K.LEVEL_POWER], [1.0, 1.15, 1.3]);
  assert.equal(K.LEVEL_POWER[2], FORMER_POWER[3], 'level 3 is the former level 4 in power');
  assert.equal(+(K.LEVEL_POWER[2] / FORMER_POWER[4]).toFixed(3), 0.929, '7 % under the former top');
  assert.equal(+((FORMER_POWER[1] + FORMER_POWER[2]) / 2).toFixed(2), K.LEVEL_POWER[1], 'level 2 halfway between the former levels 2 and 3');
  assert.deepEqual([...K.FORMER_LEVEL], [1, 2.5, 4]);
  // the wider steps: 0.15 then 0.15 where the five went by 0.1
  assert.deepEqual([K.LEVEL_POWER[1] - K.LEVEL_POWER[0], K.LEVEL_POWER[2] - K.LEVEL_POWER[1]].map((x) => +x.toFixed(2)), [0.15, 0.15]);
  // a level beyond the cap is read at the cap, a level under 1 at 1
  assert.deepEqual([K.clampLevel(9), K.clampLevel(4), K.clampLevel(0)], [3, 3, 1]);
  assert.equal(K.chargeTime('t4', 5), K.chargeTime('t4', 3));
  const base = { damage: 100, resist: 10, ward: { dur: 6 }, boost: { dur: 8 } };
  assert.deepEqual([1, 2, 3].map((lv) => K.atLevel(base, lv).damage), [100, 115, 130]);
  assert.deepEqual([1, 2, 3].map((lv) => K.atLevel(base, lv).ward.dur), [6, 6.9, 7.8]);
  assert.equal(S.TRAIN_CAP, K.MAX_LEVEL, 'the one cap of the sand, a challenge, the sand\'s lesson');
  assert.equal(S.SAND_LESSON.cap, 3); assert.equal(CARDS.CARD_RULES.levelCap, 3, 'and of the winner\'s card');
});

test('NV-1: every skill\'s three charge times read the former scale of five at its level 1, halfway between its levels 2 and 3, and its level 4 (to 0.05 s)', () => {
  const tables = { base: Object.fromEntries(Object.entries(K.BASE_CHARGE).map(([id, t]) => [id, K.trimmed(t)])), signature: K.SIGNATURE_CHARGE, town: K.TOWN_CHARGE, extra: K.EXTRA_CHARGE, when: K.WHEN_CHARGE, supers: K.SUPER_CHARGE };
  let n = 0;
  for (const [name, table] of Object.entries(tables)) for (const [id, five] of Object.entries(table)) {
    const three = K.SKILLS[id].charge; n++;
    assert.equal(three.length, 3, `${name} ${id}`);
    assert.deepEqual([...three], [r05(five[0]), r05((five[1] + five[2]) / 2), r05(five[3])], `${name} ${id}`);
    assert.ok(three[0] > three[1] && three[1] > three[2], `${id}: a higher level charges faster`);
    for (let lv = 1; lv <= 3; lv++) assert.equal(K.chargeTime(id, lv), three[lv - 1]);
  }
  assert.ok(n >= 45, `${n} skills read`); assert.equal(Object.keys(K.SKILLS).length, n, 'no skill left on a table of its own');
  // the top is the former level 4's, to the digit
  for (const [id, five] of Object.entries(tables.base)) assert.equal(K.chargeTime(id, 3), five[3], id);
  // some by hand: the Thrust 7.65 / 6.65 / 5.7, the Flash cut 3.4 / 3.1 / 2.75, the heavy attack 1.7 / 1.5 / 1.35
  assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime('t4', lv)), [7.65, 6.65, 5.7]);
  assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime('t1', lv)), [3.4, 3.1, 2.75]);
  assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime('heavy', lv)), [1.7, 1.5, 1.35]);
  // a skill that borrows another's charge keeps it at every level (the town's, the spells', the conditionals')
  assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime('n_grace', lv)), [1, 2, 3].map((lv) => K.chargeTime('t4', lv)));
  assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime('c_counter', lv)), [1, 2, 3].map((lv) => K.chargeTime('t1', lv)));
});

test('NV-1: the duel reads the three levels (power and charge of a skill, the length of a ward), a rival\'s level is one of them', () => {
  const t4 = [1, 2, 3].map((lv) => AD.autoSkill('t4', lv));
  assert.deepEqual(t4.map((a) => +(a.power / t4[0].power).toFixed(2)), [1, 1.15, 1.3]);
  assert.ok(t4[0].charge > t4[1].charge && t4[1].charge > t4[2].charge);
  assert.deepEqual([1, 2, 3].map((lv) => +(AD.autoSkill("d1", lv).ward.dur / AD.autoSkill("d1", 1).ward.dur).toFixed(2)), [1, 1.15, 1.3]);
  assert.deepEqual([4, 5].map((lv) => AD.autoSkill('t4', lv).power), [t4[2].power, t4[2].power], 'a kit still holding a former level 4 or 5 plays the cap');
  // the rivals' skills level 1, 2, 3 at the pool, the bracket, the final (PB-1): the three levels of the game, the signatures on the pattern of Ren\'s skill of their role
  assert.deepEqual([0, 1, 2].map((st) => AD.autoRivalLevel(st)), [1, 2, 3]);
  for (const id of Object.values(SB.SIGNATURES)) assert.deepEqual([1, 2, 3].map((lv) => K.chargeTime(id, lv)), [...K.threeOf(K.SIGNATURE_CHARGE[id])], id);
});

test('NV-1: Master Corvin\'s lessons of the levels 4 and 5 are gone, the treatise takes a skill straight to the cap (the operator\'s A, 2026-12-21)', () => {
  assert.ok(!Object.keys(G.actions(Object.assign(v2(), { place: 'training', day: 9 })).map((o) => o.action.type)).includes('lessonSkill'));
  assert.equal(S.LESSON, undefined); assert.equal(S.lessonPrice, undefined); assert.equal(S.lessonCost, undefined);
  assert.equal(QD.QUEST.treatiseTo, K.MAX_LEVEL, 'A: niveau 3 d\'un coup'); assert.equal(QD.QUEST.treatiseCap, undefined);
  for (const t of [EN, FR]) for (const k of Object.keys(t)) assert.ok(!/^v2\.lesson\./.test(k) && k !== 'ui.skill.lesson', k);
});

test('NV-1: a save with five levels is read at the cap; a skill at the former level 5 is given its last lesson\'s 60 coins back, a former level 4 loses nothing (its ×1.3 and its charge are the new level 3\'s)', () => {
  const st = v2(); st.v2.kit.levels.t4 = 5; st.v2.kit.levels.t1 = 4; st.v2.kit.levels.d1 = 3; st.v2.kit.levels.s1 = 5; st.v2.kit.levels.heavy = 1;
  const coins = st.player.coins, back = G.deserialize(G.serialize(st));
  assert.deepEqual([back.v2.kit.levels.t4, back.v2.kit.levels.t1, back.v2.kit.levels.d1, back.v2.kit.levels.s1, back.v2.kit.levels.heavy], [3, 3, 3, 3, 1]);
  assert.equal(back.player.coins, coins + 120, 'two skills at the former level 5: 60 each');
  // nothing is given twice: the state read again is the state read
  const again = G.deserialize(G.serialize(back));
  assert.equal(again.player.coins, back.player.coins); assert.equal(G.hash(again), G.hash(back));
  // a former level 4 plays exactly what the new level 3 plays (power and charge)
  const f4 = AD.autoSkill('t1', 4), n3 = AD.autoSkill('t1', 3);
  assert.deepEqual([f4.power, f4.charge], [n3.power, n3.charge]);
  // a game that never went past the cap is untouched: the fingerprint and the coins the same before and after the reload
  const ok = v2(); ok.v2.kit.levels.t4 = 3; const h = G.hash(ok), rd = G.deserialize(G.serialize(ok));
  assert.equal(G.hash(rd), h); assert.equal(rd.player.coins, ok.player.coins);
  // the helper itself, on a plain record
  const rec = { a: 5, b: 4, c: 2, d: 5 }; assert.equal(K.capSavedLevels(rec), 120); assert.deepEqual(rec, { a: 3, b: 3, c: 2, d: 3 }); assert.equal(K.capSavedLevels(rec), 0);
  assert.equal(K.FORMER_FIFTH_LESSON, 60, 'the price of the lesson to the former level 5 (NC-11: 30 then 60)');
});
