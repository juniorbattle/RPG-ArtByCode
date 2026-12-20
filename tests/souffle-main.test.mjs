// The breath and the hand by default (the operator's request of 30/11/2026, journal Passes SO1, SO2; his sheet https://claude.ai/artifact/VHm8aSYQkmZmWUswS71Hua, `briefs/fiche-souffle-manuel.html`,
// his answers word for word in briefs/combat-auto.md § 47). What is proved here, in Node:
// - SF-4 A: the power per use kept;
//   NOTE (journal Passe CC10): the operator's PQ-16 (the action points: a skill has a price, no stock of uses, no gap, no breath) replaced SF-1 and SF-2 for good and NK-20 with them; the tests of
//   the series, the breath and the stock left with the rules (tests/combat-pa.test.mjs holds the points), the SF-3 and SF-4 decisions stand;
// - Master Corvin's notes no longer count a total of uses to stay under (a skill that never left in a bout of 45 s or more is the advice);
// - the words, in both languages, with the same slots, no « a use spent never comes back »; the ultimate and the super stand out on the HUD's bar (the operator's request of 01/12/2026);
// - MS-2: the match sheet of a bout of the tournament has no mode to choose, the skills page's switch is off there, the training's copy opens in auto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, ROOT } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const AV = await load('/src/arena/autoView.ts');
const AN = await load('/src/combat/autoNotes.ts');
const ST = await load('/src/combat/stats.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');
const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

const LV = { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1, k_iron: 1, k_parry: 1, k_cry: 1, k_focus: 1, k_sunder: 1, k_feint: 1, heavy: 1 };
const READY = { t1: 'ready', t4: 'ready', d1: 'ready', s1: 'ready' };
const renOf = (o = {}) => AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: LV, tactic: READY, ...o }, { weapon: 'imported-blade' });
const foeOf = (id, stage = 0) => AD.autoFoe(id, AD.autoRaceSheet(id, stage, 1), { stage });
/** a fighter's charges of each skill, by time, from the script alone */
const chargesOf = (log, who, id) => log.filter((e) => e.ev === 'charge' && e.who === who && e.act === id).map((e) => e.t);

test('SF-4 A: the power per use kept; the race fitted again (since NK-20 for the stock of uses)', () => {
  assert.equal(AD.AUTO_BRUTE.usePower, 0.66);
  // the race of SF-4 A (fitted with the breath: the bracket ×1.349, the final ×1.672) was refitted for the stock of uses of NK-20 (journal Passe SK6, tests/souffle-stock.test.mjs holds its values)
  assert.deepEqual(Object.keys(AD.AUTO_RACE.stage), ['1', '2']);
  assert.deepEqual(Object.keys(AD.AUTO_RACE.norm), ['vessa', 'tobin', 'cassius', 'orla', 'ilse', 'marek', 'rhosk']);
  assert.deepEqual([...AD.AUTO_RACE.pool], [1, 1.075, 1.15], 'the pool\'s slope is SL1-1\'s');
});

test('Master Corvin\'s notes: no total of uses; the advice is a blow skill that never left in a bout of 45 s or more, and says no number', () => {
  assert.equal(AN.NOTE_RULES.unspentFrom, 45); assert.ok(!('unspent' in AN.NOTE_RULES));
  let unspent = 0;
  for (const foeId of ['marek', 'vessa', 'orla']) for (let seed = 1; seed <= 30; seed++) {
    const ren = renOf({ loadout: ['t1', 't2', 'd1', 's1'], tactic: { t1: 'never', t2: 'ready', d1: 'ready', s1: 'ready' } }), foe = foeOf(foeId, 1), r = AU.autoDuel(ren, foe, seed, { log: true, trace: true });
    const note = AN.boutNote(r, ren, foe, { day: 4, foe: foeId, kind: 'bout' });
    assert.ok(note.skills.every((s) => !('max' in s)), 'no total of uses');
    if (note.advice.k === 'unspent') { unspent++; assert.ok(note.t >= 45); assert.equal(note.skills.find((s) => s.id === note.advice.skill).used, 0); assert.equal(note.advice.n, undefined); }
  }
  assert.ok(unspent >= 3, `the advice is reached: ${unspent}`);
  assert.ok(!('max' in AN.sumNotes([])), 'no total in the rehearsal' + 's sum either');
});

test('the words, in both languages with the same slots: the price in action points said, no use and no breath, the mode\'s lines', () => {
  const slots = (s) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const key of ['ui.sk.modeAuto', 'ui.sk.modeManual', 'ui.sk.modeTournament', 'ui.order.price', 'ui.skill.price', 'note.uses', 'note.usesVoid', 'advice.unspent', 'tut.duel.start.body', 'tut.duel.start.handBody', 'tut.duel.hand.body', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(EN[key] && FRT[key], `${key} in both tables`); assert.equal(slots(EN[key]), slots(FRT[key]), `${key}: the same slots`);
  }
  for (const key of ['tut.duel.start.body', 'tut.duel.start.handBody', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(!/never comes back|one at a time|breath/.test(EN[key]) && /action point/.test(EN[key]), `${key}: the points said, no use that comes back (PQ-16)`);
    assert.ok(!/ne revient pas|un à un|souffle/.test(FRT[key]) && /point/.test(FRT[key]), `${key} (fr)`);
  }
  assert.match(EN['ui.order.price'], /\{n\}/); assert.ok(!/\{max\}/.test(EN['note.uses'] + EN['note.usesVoid'] + FRT['note.uses'] + FRT['note.usesVoid']));
  assert.match(EN['ui.sk.modeTournament'], /always fought by hand/); assert.match(FRT['ui.sk.modeTournament'], /toujours à la main/);
  assert.match(EN['ui.sk.modeAuto'], /outside the tournament/); assert.match(FRT['ui.sk.modeAuto'], /hors tournoi/);
  assert.ok(FR, 'the French module loads');
});

test('the ultimate and the super stand out on the HUD\'s bar (the operator\'s request of 01/12/2026): the rank of each slot, a tab, a diamond, a ring, both languages', () => {
  assert.equal(AD.skillRank('t4'), 'ultimate'); assert.equal(AD.skillRank('t3'), 'super'); assert.equal(AD.skillRank('t1'), 'technique');
  const hud = src('src/arena/AutoHud.ts');
  assert.match(hud, /import \{ skillRank \} from '\.\.\/combat\/autoData';/);
  assert.match(hud, /rk === 'technique' \? '' : ` rk-\$\{rk\}`/, 'a class by rank on the slot, none for a technique');
  assert.match(hud, /<u class="rk" aria-hidden="true">\$\{rankTxt\}<\/u>/, 'the rank\'s tab');
  for (const sel of ['.ah-b.slot.rk-ultimate{', '.ah-b.slot.rk-super{', '.ah-b.slot.rk-ultimate b::before', '.ah-b.slot.rk-super b::before', '.ah-b.slot.rk-ultimate.ready{', 'html.cdt-reduced .ah-b.slot.rk-ultimate.ready{animation:none}']) assert.ok(hud.includes(sel), sel);
  assert.ok(hud.includes('var(--ds-accent)') && !/rk-ultimate[^}]*#[0-9a-f]{3,6}/i.test(hud), 'the design system\'s tokens only');
  for (const k of ['ui.rank.ultimate', 'ui.rank.super']) assert.ok(EN[k] && FRT[k], k);
  assert.match(hud, /data-label="\$\{i \+ 1\}\. \$\{this\.name\(s\.id\)\}\$\{rankTxt \? ` \(\$\{rankTxt\}\)` : ''\}"/, 'the rank is in the label that is read aloud');
});

test('MS-2 under AU-1: the match sheet of a bout of the tournament has no mode to choose; the computer is offered on the sheet before a fight outside it, and nowhere else', () => {
  const t = src('src/ui/townUi.ts'), k = src('src/ui/skills.ts');
  const sheet = t.slice(t.indexOf('openMatchSheet(back'), t.indexOf('openTraining(back'));
  assert.match(sheet, /tournament: true,/);
  const ch = t.slice(t.indexOf('openChallengeSheet(back'), t.indexOf('private challengeSheetHtml'));
  assert.ok(!/tournament: true/.test(ch), 'a challenge\'s sheet: the mode applies');
  assert.match(k, /const manual = \(\): boolean => !!host\.tournament \|\| v2KitOf\(host\.state\(\)\)\.mode === 'manual';/);
  assert.doesNotMatch(k, /sk-modebox|sk-mode"/, 'no switch on the skills page nor on a sheet (AU-1)');
  assert.match(ch, /computer: true,/, 'the one place the computer is offered: the sheet before a fight outside the tournament');
  assert.equal((t.match(/computer: true,/g) ?? []).length, 1);
  // the line: a box on that sheet, the way back to the hand on the skills page while the computer is chosen, nothing else
  assert.match(k, /if \(host\.computer\) return \`<button class="pm-btn sk-hand" type="button" data-fk="mode" role="checkbox"/);
  assert.match(k, /return solo && !manual\(\) \? \`<button class="pm-btn sk-hand"[^\n]*ui\.sk\.takeBack/);
  assert.match(t, /scratch\.v2\.kit\.mode = 'manual';/, 'the training\'s copy is the hand\'s (AU-2)');
  assert.match(src('src/ui/playArena.ts'), /const byComputer = handIn\(st, challenge \? 'challenge' : 'bout'\) \? '' : /, 'the gate says who fights only when it is the computer');
  assert.match(src('src/arena/AutoHud.ts'), /\$\{hand \? '' : \`<span class="ah-mode">/, 'the bar\'s badge only when the computer fights');
  assert.ok(ROOT);
});
