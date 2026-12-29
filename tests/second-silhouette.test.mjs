// Ren's second silhouette in the game (journal Passe PR17): the operator's S1 to S7 (Passe PR11), her town sheet (Passe PR14) and her duel sheet (Passe PR16). A step before the
// colours offers it (S5), the look's code keeps it (version 3, older codes read as the first), every page of the game wears it, it changes no rule, it is offered only once both of
// her sheets are approved for production; and the French speaks of the player without a gender (S6 « Des phrases neutres pour tous »).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const A = await load('/src/characters/appearance.ts');
const C = await load('/src/characters/HeroLookCast.ts');
const { FR_TEXTS } = await load('/src/narrative/text/fr-texts.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const inProduction = (id) => { const m = JSON.parse(read(`art-lab/characters/manifests/${id}.manifest.json`)); return m.approved === true && m.status === 'approved' && m.runtimeUse === 'production'; };
const BOTH = inProduction('hero-f-x2-v1') && inProduction('hero-f-x3-combat');

test('the look\'s code: version 3 keeps the silhouette; a code of before it means the first; anything else is refused', () => {
  const second = { ...A.DEFAULT_LOOK, silhouette: 'adventurer' };
  assert.equal(A.lookCode(second), '3.tan.steel.ivory.own.adventurer');
  assert.deepEqual(A.readLook(A.lookCode(second)), second);
  assert.equal(A.DEFAULT_LOOK.silhouette, 'ren', 'today\'s Ren is the starting choice');
  for (const old of ['1.tan.steel.ivory', '2.tan.steel.ivory.own']) assert.equal(A.readLook(old).silhouette, 'ren', old);
  for (const bad of ['3.tan.steel.ivory.own', '3.tan.steel.ivory.own.knight', '3.tan.steel.ivory.own.adventurer.x', '3.adventurer.tan.steel.ivory.own', '2.tan.steel.ivory.own.adventurer']) assert.equal(A.readLook(bad), null, bad);
  assert.deepEqual(A.rampsOf(second), A.rampsOf(A.DEFAULT_LOOK), 'the silhouette is no ramp: the colours are the same');
});

test('offered once both of her sheets are in production, and only then worn: each silhouette has its own town sheet, the colours follow', () => {
  assert.deepEqual(C.silhouettes(), BOTH ? ['ren', 'adventurer'] : ['ren']);
  assert.equal(C.townSheet('ren'), 'hero-x2-v5'); assert.equal(C.townSheet('adventurer'), 'hero-f-x2-v1');
  try {
    A.wearLook('3.tan.steel.ivory.own.adventurer');
    assert.equal(C.wornSilhouette(), BOTH ? 'adventurer' : 'ren');
    const [e] = C.heroEntries([{ manifest: { id: 'hero-x2-v5' }, replaces: ['player'], scale: 0.9 }]);
    assert.equal(e.manifest.id, BOTH ? 'hero-f-x2-v1' : 'hero-x2-v5'); assert.deepEqual(e.replaces, ['player']); assert.equal(e.scale, 0.9, 'no taller on screen (S2\'s note)');
    A.wearLook('2.tan.steel.ivory.own');
    assert.equal(C.wornSilhouette(), 'ren'); assert.equal(C.townSheet(), 'hero-x2-v5');
  } finally { A.wearLook(undefined); }
});

test('the pages: a step before the colours when there are two, every reader of his sheets following the silhouette worn', () => {
  const page = read('src/ui/lookPage.ts'), cast = read('src/arena/CombatCast.ts'), main = read('src/main.ts');
  assert.match(page, /const look: Appearance = \{ \.\.\.o\.start \}, offered = silhouettes\(\), two = offered\.length > 1;/, 'one silhouette in production: the page is the one of before');
  assert.match(page, /let step: 'silhouette' \| 'colours' = two \? 'silhouette' : 'colours';/);
  assert.match(page, /footBtn\('Esc', tx\('ui\.title\.back'\), two \? toSilhouettes : back\)/, 'Esc on the colours comes back to the silhouettes');
  assert.match(page, /breathe\(root\);\n  \};\n  const toColours/, 'a held Enter on the silhouettes does not begin the game');
  assert.match(cast, /const REN_DUEL: Readonly<Record<Silhouette, string>> = \{ ren: 'hero-x3-combat', adventurer: 'hero-f-x3-combat' \};/);
  assert.match(cast, /const id = REN_DUEL\[wornSilhouette\(\)\]/);
  assert.match(read('src/arena/CombatSheets.ts'), /heroHudSource\(\)/, 'the duel\'s face');
  assert.match(main, /import\.meta\.env\.DEV && params\.has\('look'\)/, '`look=` on the arena\'s own page: DEV only');
});

test('the French says nothing of the player in the masculine: the sentences rewritten for both silhouettes, the English untouched', () => {
  const gone = {
    'line.wynn.day': 'combattant', 'line.orla.meet': 'combattant', 'v2.line.folk.unknown': 'combattant', 'buyInfo.quiet': 'champion', 'line.cassius.hostile': 'Le nouveau chouchou',
    'v2.line.folk.wanted': 'Je ne t’ai pas vu', 'v2.law.warn': 'un combattant', 'v2.law.point': 'un combattant', 'v2.law.foundPocket': 'le combattant', 'tut.ch.law.body': 'Pris, vous êtes retenu',
    'train.reminder': 'entraîné', 'gear.fx.resist.half.poison': 'empoisonné', 'gear.fx.resist.half.burn': 'brûlé', 'gear.fx.resist.half.blind': 'aveuglé', 'v2.line.mara.regular': 'habitué,',
    'v2.line.hilde.regular': 'Mon meilleur client', 'v2.line.pip.regular': 'client préféré', 'v2.bargain.friend': 'En ami', 'tut.odds.friend': 'En ami', 'tut.ch.shops.body': 'en ami', 'tut.hint.shop.body': 'en ami',
    'v2.crowned': 'champion', 'v2.end.champion': 'champion', 'v2.scene.epilogue.crowned': 'champion', 'v2.hail.champion1': 'champion', 'v2.hail.champion2': 'champion', 'v2.hail.won1': 't’ai vu ',
    'v2.line.marek.crowned': 'champion', 'v2.scene.semiWon.honourable': 'champion', 'line.bard.day': 'champion', 'v2.line.corvin.regular': 'Un élève', 'v2.line.fenwick': 'maître combattant',
    'v2.passer.edda.won': 'qu’un brave', 'v2.scene.orla.1': 'Un champion', 'v2.scene.orla.3': 'du combattant', 'v2.sand.reportLog': 'un combattant', 'scout.role.frenzy': 'touché', 'scout.role.daze': 'brisé',
    'scout.role.burst': 'ralenti ou', 'tut.fame.unknown': 'Inconnu', 'tut.fame.noticed': 'Remarqué', 'tut.fame.known': 'Connu', 'v2.stance.friend': 'ses amis', 'v2.scene.arrival.2': 'l’un de vous',
    'v2.confront.gearLog': 'd’un combattant', 'line.odo.sign': 'Un combattant', 'v2.caught.hold': 'Pris', 'v2.caught.holdNight': 'Pris', 'v2.caught.title': 'Pris', 'tut.ch.money.body': 'à un finaliste',
    '=Mara takes a liking to you: 10 % off her prices while her goodwill holds.': 'vous a pris', '=a thief caught in the shops today': 'voleur pris',
    '=Master Corvin heard of your bout on the sand: « Come tomorrow. A fighter who wins in the street learns at a fifth off. »': 'Un combattant',
  };
  for (const [k, words] of Object.entries(gone)) { assert.ok(FR_TEXTS[k], k); assert.ok(!FR_TEXTS[k].includes(words), `${k}: « ${words} » is back`); }
  // nowhere in the table: the player called champion or client, an adjective agreeing with « vous » after « chances d’être »
  for (const [k, v] of Object.entries(FR_TEXTS)) for (const bad of [/vous êtes (le|un) (champion|combattant|client)/i, /chances d’être \p{L}+é(?!\p{L})/u, /[Mm]on (meilleur )?client/, /t’ai vu /]) assert.ok(!bad.test(v), `${k}: ${bad}`);
  // the step's own words, in both languages
  assert.ok(EN['look.sil.title'] && FR_TEXTS['look.sil.title']);
});
