// The stock of uses (the operator's NK-20, journal Passe SK6; his sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, `briefs/fiche-competences-sk5.html`, his answers word for word in
// briefs/combat-auto.md §§ 48.5 and 49): NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) », NK-21 « Raccourcir les
// durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) », NK-22 « Garder 15 s, comme mesuré ». What is proved here, in Node:
// - NK-21: the three spells last 12 s; NK-22: the Thorn Guard 15 s; the race refitted.
// NOTE (journal Passe CC10): NK-20's stock of uses, returning one at a time, was replaced by the action points (the operator's PQ-16, tests/combat-pa.test.mjs); its tests left with it and the
// laboratory's switches `regen` and `breath` with the rules. NK-21 and NK-22 stand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const AD = await load('/src/combat/autoData.ts');

test('NK-21 and NK-22: the Powder and the Numbing Touch last 12 s, the Hex 14 s since the operator\'s L3-5 « −100 % et 14 s » (journal Passe CC14); the Thorn Guard stays at 15 s', () => {
  const len = (id) => AD.autoEffectLen(AD.autoSkill(id, 1));
  assert.deepEqual([len('q_dust'), len('q_hex'), len('q_palsy')], [15, 15, 15], 'ET-3: the three spells at 15 s (it replaces NK-21\'s 12 s and L3-5\'s 14 s, journal Passe CC26)');
  const S = AD.AUTO_SKILL_STATES;
  assert.deepEqual([S.q_hex.mul, S.q_palsy.mul, S.q_dust.mul], [3.8, 1.75, 1.4], 'the strengths set again with the longer lengths (ET-3): the Hex −95 %, the Numbing Touch 52 %, the Powder as it was');
  assert.equal(len('q_thorns'), 15, 'NK-22 « Garder 15 s, comme mesuré »');
});

