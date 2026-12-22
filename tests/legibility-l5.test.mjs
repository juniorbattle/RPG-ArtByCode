// The duel's legibility, lot L5 of the consolidated combat (briefs/combat-atb-pa.md § 14.4 T11 « aucun chiffre caché », journal Passe CC24): what this pass corrected before the operator's sheet. The HUD
// is read in its source (the browser proofs, `tools/l5-inventory.mjs` and `tools/react-proof.mjs`, draw it): the price of a skill on its key at every window width, and a word never drawn on another.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const hud = fs.readFileSync(new URL('../src/arena/AutoHud.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const arenaCss = fs.readFileSync(new URL('../src/arena/ArenaHud.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('the arena hides a key\'s sub-label under 1240 px, and the duel\'s HUD gives the price back on a skill\'s key', () => {
  // the rule that hid the price (a sub-label of every key) ...
  assert.match(arenaCss, /@media \(max-width:1240px\)\{[^\n]*\.ah-b em\{display:none\}/);
  // ... and the rule laid after it, more specific, that shows it again on a skill (never the family beside it)
  const rule = hud.match(/@media \(max-width:1240px\)\{#arena-hud \.ah-b\.slot em\{([^}]*)\}/);
  assert.ok(rule, 'a narrow-window rule for the skills\' price');
  assert.match(rule[1], /display:block/);
  assert.match(rule[1], /grid-row:3/);
  assert.match(hud, /\.ah-b\.slot em \.fam\{display:none\}/);
  // the price is still the text the HUD writes from the duel's own data
  assert.match(hud, /t\.price\(s\.price\)/);
});

test('a word over a fighter stands above the ones still showing, never on them', () => {
  assert.match(hud, /private words: Record<Seat, HTMLElement\[\]> = \{ ren: \[\], marek: \[\] \}/);
  const fn = hud.slice(hud.indexOf('private float('), hud.indexOf('/** an action\'s name on the cards'));
  assert.match(fn, /if \(dy < 0\)/);
  assert.match(fn, /isConnected/);
  assert.match(fn, /offsetHeight/);
  assert.match(fn, /p\.y \+ dy - up/);
  // a number (a blow's damage, dy > 0) keeps its place
  assert.ok(!/dy > 0/.test(fn));
});

test('the sheet of the lot is in the repository, with its fourteen cards', () => {
  const s = fs.readFileSync(new URL('../briefs/fiche-lisibilite-l5.html', import.meta.url), 'utf8');
  assert.equal((s.match(/\{ id: 'L5-\d+'/g) ?? []).length, 14);
});
