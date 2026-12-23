// The texts the alignment audit found false (journal Passe AL2) and those found with them: each says what the duel does since the action points (RC-1), the hand alone
// (PQ-9), the rivals' reactions (PQ-12) and the end of the player's wounds (BL-1). The simulation is not touched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS } = await load('/src/narrative/text/fr-texts.ts');
const G = await load('/src/simulation/index.ts');
const W = await load('/src/ui/wares.ts');
const V = await load('/src/simulation/v2gear.ts');
const TU = await load('/src/ui/tutorial.ts');
const AD = await load('/src/combat/autoData.ts');
const source = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const slots = (t) => [...t.matchAll(/\{[^}]+\}|\[[^\]]+\]/g)].map((m) => m[0]).sort();
const v2 = () => { const s = G.newGame(1842, 'Ren'); G.makeV2(s); return s; };

test('a weapon sets no number of blows (RC-1: Speed does): neither the gear page nor the guide says it', () => {
  const s = v2();
  for (const id of Object.keys(AD.AUTO_WEAPONS)) assert.equal(W.pieceAbout(s, id), V.pieceWords(id), id);
  for (const t of [EN, FR_TEXTS]) assert.equal(t['ui.wares.blows'], undefined);
  assert.doesNotMatch(EN['tut.ch.prepare.body'], /how many blows/);
  assert.doesNotMatch(FR_TEXTS['tut.ch.prepare.body'], /nombre de coups de votre attaque/);
});

test('the guide counts the skills Master Corvin sells and those drilled from the book', () => {
  assert.deepEqual(TU.skillCounts(), { sold: 22, cond: 8, drilled: 4 });
  const text = TU.chapterText(v2(), TU.CHAPTERS.find((c) => c.id === 'prepare'));
  assert.match(text, /Master Corvin sells 22 skills, among them spells, supports, supers and 8 that count more in their moment; 4 skills are drilled/);
  assert.doesNotMatch(text, /[{}]/);
});

test('a rival and a fighter of the town answer a skill with action points, not by chance (PQ-12): the sheet, the guide and the lesson say so', () => {
  for (const [id, st] of Object.entries(AD.AUTO_STYLES)) assert.ok(st.react, `${id} has reactions`);
  for (const [id, k] of Object.entries(AD.AUTO_TOWN_KITS)) assert.equal(k.style.react, undefined, `a townsperson's ${id} guards by chance`);
  assert.match(source('src/ui/townUi.ts'), /foe\.style\?\.react \? tx\('auto\.sheet\.byAp'\) : pc\(fr\.guardSkill\)/);
  assert.equal(EN['auto.sheet.byAp'], 'with AP');
  assert.equal(FR_TEXTS['auto.sheet.byAp'], 'avec des PA');
  assert.match(EN['tut.ch.duel.body'], /do not guard or dodge your skills by chance: they answer them with action points/);
  assert.match(FR_TEXTS['tut.ch.duel.body'], /ne gardent ni n’esquivent vos compétences au hasard/);
  assert.match(EN['tut.duel.react.body'], /dodges \{fd\} % of your light attacks and guards \{fg\} % of them/);
  assert.match(FR_TEXTS['tut.duel.react.body'], /esquive \{fd\} % de vos attaques simples/);
});

test('no plan of the player\'s, no wound, no skill « spent »: what is left says what the duel does', () => {
  for (const [t, plan, wound] of [[EN, /set your plan/, /your wounds/], [FR_TEXTS, /votre plan/, /vos blessures/]]) {
    assert.doesNotMatch(t['tut.hint.eve.body'], plan);
    for (const k of ['advice.foeSkill', 'advice.state']) assert.doesNotMatch(t[k], wound, k);
  }
  assert.equal(EN['scout.role.allin'], 'when it takes their last action point');
  assert.equal(EN['scout.role.rally'], 'when two of their other skills cost more points than they hold');
  // the match sheet: the line of what a light attack takes is named, not « the last two lines » (the states and the resistances follow it)
  assert.match(EN['auto.sheet.hpWhy'], new RegExp(`« ${EN['auto.sheet.lightRow']} »`));
  assert.match(FR_TEXTS['auto.sheet.hpWhy'], new RegExp(`« ${FR_TEXTS['auto.sheet.lightRow']} »`));
});

test('both languages keep the same slots and caps in every text touched', () => {
  for (const k of ['tut.ch.prepare.body', 'tut.ch.duel.body', 'tut.duel.react.body', 'tut.hint.eve.body', 'auto.sheet.hpWhy', 'auto.sheet.byAp', 'scout.role.allin', 'scout.role.rally', 'advice.foeSkill', 'advice.state'])
    assert.deepEqual(slots(FR_TEXTS[k]), slots(EN[k]), k);
});
