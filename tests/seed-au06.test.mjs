// AU-06, « Corriger les deux (graine tirée et montrée ; la version 2 gardée, le défaut dit) » (the operator's sheet of journal Passe AU2; built in journal Passe AL3):
// every « New game » draws its own seed (in the interface, never in the simulation), the journal shows it, the save keeps it; the tools' addresses keep 1842; a page
// without a readable save keeps the version 2 and says that the game could not be kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const S = await load('/src/ui/seed.ts');
const P = await load('/src/ui/play.ts');
const G = await load('/src/simulation/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS } = await load('/src/narrative/text/fr-texts.ts');
const q = (s) => new URLSearchParams(s);
const source = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

/** the browser's storage as the test decides it: throwing (blocked), empty, or holding `text` */
function storage(kind, text) {
  globalThis.localStorage = kind === 'blocked'
    ? { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }
    : { getItem: () => text ?? null, setItem() {} };
}

test('a seed drawn from 1 to SEED_MAX, never zero', () => {
  assert.equal(S.drawSeed(() => 0), 1);
  assert.equal(S.drawSeed(() => S.SEED_MAX - 1), S.SEED_MAX);
  assert.equal(S.drawSeed(() => S.SEED_MAX), 1);
  const drawn = new Set(Array.from({ length: 200 }, () => S.drawSeed()));
  assert.ok(drawn.size >= 199, `two hundred draws, ${drawn.size} different`);
  for (const n of drawn) assert.ok(Number.isInteger(n) && n >= 1 && n <= S.SEED_MAX);
});

test('the title screen\'s « New game » opens an address with the seed it drew', () => {
  assert.equal(S.newGameUrl('Ada L', 42), '?play=1&new=1&name=Ada%20L&seed=42');
  assert.equal(S.newGameUrl('Ada L', 42, '1.tan.steel.ivory'), '?play=1&new=1&name=Ada%20L&seed=42&look=1.tan.steel.ivory', 'and the look chosen (journal Passe PR7)');
  assert.match(source('src/ui/title.ts'), /newGameUrl\(name, drawSeed\(\), lookCode\(a\)\)/);
  assert.doesNotMatch(source('src/simulation/advance.ts'), /drawSeed|Math\.random|getRandomValues/, 'the simulation draws nothing');
});

test('an address\'s seed makes the game; a tool\'s address without one keeps 1842', () => {
  assert.equal(P.startingState(q('play=1&new=1&seed=7')).state.seed, 7);
  assert.equal(P.startingState(q('play=1&new=1')).state.seed, 1842);
  assert.equal(P.startingState(q('play=1&new=1&seed=7')).state.flags.v2, true);
});

test('the seed is kept by the save and by the pages that follow', () => {
  const st = P.startingState(q('play=1&new=1&seed=987654')).state;
  assert.equal(G.deserialize(G.serialize(st)).seed, 987654);
  const next = P.playUrl(q('play=1&new=1&name=Ada&seed=987654'), { arrive: 'district' });
  assert.match(next, /seed=987654/);
  assert.match(next, /name=Ada/);
  // the first page consumes `new` only: F5 or a change of language reads the save, the seed still there for a page that cannot
  assert.equal(P.withoutNew('?play=1&new=1&name=Ada&seed=987654'), '?play=1&name=Ada&seed=987654');
});

test('a page without a readable save keeps the version 2, the address\'s seed, and says so', () => {
  storage('blocked');
  const r = P.startingState(q('play=1&name=Ada&seed=31'));
  assert.equal(r.state.flags.v2, true, 'not today\'s game');
  assert.equal(r.state.seed, 31);
  assert.equal(r.state.player.name, 'Ada');
  assert.equal(r.state.day, 1);
  assert.ok(r.unread);
  assert.equal(P.saveNote(false, r.unread), EN['ui.save.notKept']);
  storage('empty');
  const fresh = P.startingState(q('play=1'));
  assert.equal(fresh.state.flags.v2, true);
  assert.ok(fresh.state.seed >= 1 && fresh.state.seed <= S.SEED_MAX);
  assert.equal(P.saveNote(true, fresh.unread), undefined, 'nothing to say when there was simply no save');
  assert.equal(P.saveNote(false, undefined), EN['ui.save.notKept'], 'a browser that reads but cannot write says it too');
  storage('broken', '{not a save');
  const broken = P.startingState(q('play=1&seed=5'));
  assert.equal(broken.state.flags.v2, true);
  assert.match(P.saveNote(true, broken.unread), /could not be read/);
  delete globalThis.localStorage;
});

test('the journal shows the game\'s seed, in both languages; the town says the save\'s trouble before the tour', () => {
  assert.match(source('src/ui/journal.ts'), /isV2\(s\) \? `<p class="pm-sub pm-seed">\$\{esc\(tx\('ui\.journal\.seed', \{ n: String\(s\.seed\) \}\)\)\}/);
  for (const k of ['ui.journal.seed', 'ui.save.notKept', 'ui.save.unread']) assert.ok(EN[k] && FR_TEXTS[k], k);
  const town = source('src/ui/playTown.ts');
  assert.ok(town.indexOf('ui.notice(') > 0 && town.indexOf('ui.notice(') < town.indexOf('ui.welcome('));
});
