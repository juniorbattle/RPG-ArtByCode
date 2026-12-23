// The townsfolk's blows (journal Passe HB2; the operator's « Une technique par arme », 23/12/2026, after Passe HB1 measured that Ren beat every townsperson every time: the light attack
// and the brace were all they had). The oracle is the decision: each weapon one blow that strikes, a technique (no cinematic), answerable, with its own name in both languages and a
// borrowed look and sound; Master Corvin keeps to his protection on the lists (the training bout is not a town fight); and a townsperson can win again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const AD = await load('/src/combat/autoData.ts');
const AM = await load('/src/combat/autoMatch.ts');
const A = await load('/src/combat/auto.ts');
const NF = await load('/src/narrative/npcFighters.ts');
const SB = await load('/src/combat/skillbook.ts');
const R = await load('/src/arena/fx/fxRecipes.ts');
const SFX = await load('/src/audio/sfx.ts');
const TB = await load('/src/ui/trainingBout.ts');
const T = await load('/src/narrative/text/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS } = await load('/src/narrative/text/fr-texts.ts');

const BLOWS = { sword: ['v_sword', 'Side Cut', 'Coup de taille'], dagger: ['v_dagger', 'Low Stab', 'Coup en dessous'], axe: ['v_axe', 'Woodsman’s Chop', 'Coup de bûcheron'], hammer: ['v_hammer', 'Anvil Swing', 'Coup d’enclume'], mace: ['v_mace', 'Club Blow', 'Coup de gourdin'] };

test('HB2: each weapon of the townsfolk has one blow that strikes, a technique of two points, beside the brace', () => {
  assert.deepEqual(Object.keys(AD.AUTO_TOWN_KITS).sort(), Object.keys(BLOWS).sort());
  for (const [w, [id]] of Object.entries(BLOWS)) {
    const k = AD.AUTO_TOWN_KITS[w];
    assert.deepEqual(k.skills.map((s) => [s.id, s.family]), [['m_brace', 'defensive'], [id, 'offensive']], w);
    assert.equal(AD.skillRank(id), 'technique', `${id}: no cinematic`);
    assert.equal(AD.AUTO_PRICE[id], 2);
    assert.equal(k.style.tactic[id], 'auto');
    assert.equal(k.style.react, undefined);
    assert.ok(!AD.AUTO_SKILL_STATES[id], `${id}: no harmful state`);
    assert.ok(!SB.SKILL_BOOK[id], `${id}: nobody learns it`);
  }
});

test('HB2: each blow has its name in both languages and borrows a look and a sound', () => {
  for (const [id, en, fr] of Object.values(BLOWS)) {
    assert.equal(T.skillName(id), en);
    assert.equal(FR_TEXTS[`skill.${id}`], fr);
    assert.ok(R.recipeOf(id), `${id}: a recipe`);
    const [cue] = SFX.sfxOf({ type: 'impact', from: 'marek', to: 'ren', result: 'hit', kind: 'skill', action: id, damage: 10 }, 5);
    assert.ok(!['m_slash', 'm_heavy'].includes(cue.id), `${id}: a skill's sound (${cue.id})`);
  }
  assert.match(EN['tut.ch.law.body'], /one blow that comes with their weapon: you can guard or dodge it/);
  assert.match(FR_TEXTS['tut.ch.law.body'], /un coup qui vient avec son arme : vous pouvez le parer ou l’esquiver/);
});

test('HB2: a townsperson can beat Ren again (before, none did in 2 000 seeds by hand with no press), and Master Corvin keeps to his protection on the lists', () => {
  const s = G.makeV2(G.newGame(1842, 'Ren'));
  s.v2.challenge = { who: 'mara', day: 1, kind: 'seize' };
  const b = AM.autoFightersFor(s, 'mara', 0, 0, { hand: true });
  assert.ok(b.foe.skills.some((x) => x.id === 'v_dagger'), 'Mara’s champion strikes with the dagger’s blow');
  let lost = 0, struck = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = A.autoDuel(b.ren, b.foe, seed, { log: true });
    if (A.autoWinner(r) === 1) lost++;
    if (r.log.some((e) => e.act === 'v_dagger' && e.ev === 'hit')) struck++;
  }
  assert.ok(lost > 0, `a player who presses nothing can lose (${lost} of 60)`);
  assert.ok(struck > 30, `the blow lands (${struck} of 60 duels)`);
  const train = TB.trainingFighters(s);
  assert.deepEqual(train.foe.skills.map((x) => x.id), ['m_brace']);
  assert.deepEqual(train.foe.tactic, ['incoming']);
  assert.equal(AM.autoFightersFor(s, 'corvin', 0, 0, {}).foe.skills.length, 2, 'caught at his stall, his champion strikes like any');
  assert.equal(NF.NPC_FIGHTERS.corvin.look.weapon, 'sword');
});
