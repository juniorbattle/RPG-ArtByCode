// The duel's legibility, lot L5 of the consolidated combat (briefs/combat-atb-pa.md § 14.4 T11 « aucun chiffre caché », journal Passe CC24): what this pass corrected before the operator's sheet. The HUD
// is read in its source (the browser proofs, `tools/l5-inventory.mjs` and `tools/react-proof.mjs`, draw it): the price of a skill on its key at every window width, and a word never drawn on another.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const HUD = await load('/src/arena/AutoHud.ts');
const AV = await load('/src/arena/autoView.ts');
const AU = await load('/src/combat/auto.ts');
const SFX = await load('/src/audio/sfx.ts');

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

// ------------------------------------------------------------------------------------------------------------------------------------------------------------ journal Passe CC25: the operator's answers
// (the sheet read back fourteen of fourteen at the recommendation, no note: L5-1 to L5-13, built)

const FOES = ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin'];

test('L5-1: the points are counted beside their squares, « 1 / 4 AP » and « 1 / 4 PA », from the duel\'s own numbers', () => {
  assert.equal(HUD.AUTO_TEXTS_EN.paCount(1, 4), '1 / 4 AP');
  assert.equal(HUD.AUTO_TEXTS_FR.paCount(3, 4), '3 / 4 PA');
  assert.match(hud, /<span class="pn"><\/span>/);
  assert.match(hud, /t\.paCount\(g\.pa, g\.paCap\)/);
});

test('L5-2: a point gained lights its square, a point lost at the cap blinks the four; none under the game\'s reduced motion; told from the script\'s own line', () => {
  assert.match(hud, /@keyframes ahpg/); assert.match(hud, /@keyframes ahpb/);
  assert.match(hud, /html\.cdt-reduced #arena-hud \.ah-pa i\.gain,html\.cdt-reduced #arena-hud \.ah-pa\.full i[^{]*\{animation:none\}/);
  let lost = 0, told = 0;
  for (const foe of FOES) {
    const d = AV.sceneAutoDuel(foe, 1337), rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    rp.drain();
    while (!rp.over) { rp.step(); for (const e of rp.drain()) if (e.type === 'paLost') told++; }
    lost += d.result.log.filter((e) => e.lost && e.t <= d.result.log.at(-1).t).length;
  }
  assert.ok(lost > 0, 'a duel loses points at the cap');
  assert.ok(told > 0 && told <= lost, `paLost told (${told} of ${lost} lines)`);
});

test('L5-3: a key the points do not pay is dimmed to 45 %, its aria-disabled follows', () => {
  assert.match(hud, /\.ah-b\.slot\.spent\{opacity:\.45\}/);
  assert.match(hud, /b\.setAttribute\('aria-disabled', String\(off\)\)/);
});

test('L5-4: a refused press shakes its key and says why above it, not over the fighter; none of the shake under the reduced motion', () => {
  assert.match(hud, /private refused\(e: ReplayEvent\)/);
  assert.match(hud, /this\.btn\.get\(`slot:\$\{String\(e\.action\)\}`\)/);
  assert.match(hud, /else if \(e\.type === 'refuse' && e\.who === 'ren'\) this\.refused\(e\)/);
  assert.match(hud, /@keyframes ahsh/);
  assert.match(hud, /html\.cdt-reduced \.ah-b\.slot\.refused[^{]*\{animation:none\}/);
});

test('L5-5: a critical hit is a larger number in the accent with its word on a line above; a later blow of a chain keeps it', () => {
  assert.match(hud, /#ah-dmg \.hit\.crit\{display:flex;flex-direction:column-reverse[^}]*color:var\(--ds-accent\)/);
  assert.match(hud, /private critWord\(el: HTMLElement\)/);
  assert.match(hud, /crit \? 'hit crit' : res/);
  assert.match(hud, /guarded \? 'guarded' : crit \? 'hit crit' : 'hit'/);
  assert.equal(HUD.AUTO_TEXTS_EN.crit, 'Critical!'); assert.equal(HUD.AUTO_TEXTS_FR.crit, 'Critique !');
});

test('L5-6: a critical hit that is not its action\'s first blow gets the run-up its gap allows, 0.25 s at most and 80 % of the gap, never more', () => {
  assert.equal(AV.WIND.critChain, 0.25);
  let crits = 0, chain = 0;
  for (const foe of FOES) for (const seed of [1337, 7, 42]) {
    const d = AV.sceneAutoDuel(foe, seed), rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    for (const s of ['ren', 'marek']) for (const w of rp.wins[s]) if (w.follow && w.kind === 'heavy') { crits++; assert.ok(w.impactAt <= 0.25 + 1e-9, `a critical chain blow: ${w.impactAt}`); if (w.impactAt > 0.12 + 1e-9) chain++; }
  }
  assert.ok(crits > 0, 'critical blows that are not the first of their action');
  assert.ok(chain > 0, 'some run up longer than a chain blow\'s 0.12 s');
});

test('L5-7: the parry band is labelled with the word and the guard\'s key on a thicker bar, shown while a blow can be answered', () => {
  assert.match(hud, /#arena-hud \.ah-cb\{position:relative;align-self:stretch;height:6px/);
  assert.match(hud, /<u aria-hidden="true"><span class="w">\$\{t\.parryLabel\}<\/span>\$\{bindCap\('guard'\)\}<\/u>/);
  assert.match(hud, /\.zn:not\(\.on\)\{visibility:hidden\}/);
  assert.match(hud, /this\.cls\('znon', zn, 'on', zone > 0\)/);
  assert.equal(HUD.AUTO_TEXTS_EN.parryLabel, 'Parry'); assert.equal(HUD.AUTO_TEXTS_FR.parryLabel, 'Parade');
});

test('L5-8: the model says why a reaction would do nothing, the HUD writes it under the control; the words in both languages', () => {
  const seen = new Set();
  for (const foe of FOES) for (const seed of [1337, 7]) {
    const d = AV.sceneAutoDuel(foe, seed), rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    rp.drain();
    while (!rp.over) {
      rp.step(); rp.drain();
      const r = rp.hud().react; if (!r) continue;
      // the reason is there exactly when the press would not be taken and nothing is held
      assert.equal(r.guard, !r.held && r.whyGuard === null, 'the guard\'s reason');
      assert.equal(r.dodge, !r.held && r.whyDodge === null, 'the dodge\'s reason');
      if (r.whyGuard) seen.add(r.whyGuard); if (r.whyDodge) seen.add(r.whyDodge);
    }
  }
  assert.ok(seen.has('pierce') || seen.has('undodge') || seen.has('pa'), `a reason shown: ${[...seen]}`);
  for (const T of [HUD.AUTO_TEXTS_EN, HUD.AUTO_TEXTS_FR]) { assert.ok(T.reactNoGuard.length > 0 && T.reactNoDodge.length > 0); }
  assert.equal(HUD.AUTO_TEXTS_EN.reactNoGuard, 'Goes through a guard'); assert.equal(HUD.AUTO_TEXTS_FR.reactNoDodge, 'Ne s’esquive pas');
  assert.match(hud, /class="why" data-why="guard"/); assert.match(hud, /class="why" data-why="dodge"/);
});

test('L5-9: no parry aid in this version: the window stays the duel\'s 0.4 s', () => {
  assert.equal(AU.AUTO_RULES.reaction.parryWin, 0.4);
});

test('L5-12 and L5-13: a refusal plays the approved « denied », a parry of the player\'s adds the crowd\'s « cheer »; no new sound', () => {
  assert.deepEqual(SFX.sfxOf({ type: 'refuse', who: 'ren' }, 4).map((c) => c.id), ['denied']);
  assert.deepEqual(SFX.sfxOf({ type: 'refuse', who: 'marek' }, 4), []);
  assert.equal(SFX.crowdOf({ type: 'parry', who: 'ren', to: 'marek' }), 'cheer');
  assert.equal(SFX.crowdOf({ type: 'parry', who: 'marek', to: 'ren' }), null, 'the rival\'s parry is not cheered');
  assert.deepEqual(SFX.sfxOf({ type: 'parry', who: 'ren' }, 4).map((c) => c.id), ['guardHeavy'], 'the guard\'s heavy sound plays as before');
});
