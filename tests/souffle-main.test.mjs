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
  for (const foeId of ['marek', 'vessa', 'orla', 'tobin', 'ilse']) for (let seed = 1; seed <= 20; seed++) {
    // a hand that presses the last three skills over the bout and never the first (the player has no plan any more, journal Passe CC11)
    const ren = { ...renOf({ loadout: ['t1', 't2', 'd1', 's1'] }), hand: true }, foe = foeOf(foeId, 0);
    const commands = [8, 22, 40, 60, 85, 110, 140].flatMap((t) => [['t2', 0], ['d1', 3], ['s1', 6]].map(([skill, dt]) => ({ t: t + dt, skill })));
    const r = AU.autoDuel(ren, foe, seed, { log: true, trace: true, commands });
    const note = AN.boutNote(r, ren, foe, { day: 4, foe: foeId, kind: 'bout' });
    assert.ok(note.skills.every((s) => !('max' in s)), 'no total of uses');
    if (note.advice.k === 'unspent') { unspent++; assert.ok(note.t >= 45); assert.equal(note.skills.find((s) => s.id === note.advice.skill).used, 0); assert.equal(note.advice.n, undefined); }
  }
  assert.ok(unspent >= 3, `the advice is reached: ${unspent}`);
  assert.ok(!('max' in AN.sumNotes([])), 'no total in the rehearsal' + 's sum either');
});

test('the words, in both languages with the same slots: the price in action points said, no use and no breath, the mode\'s lines', () => {
  const slots = (s) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const key of ['ui.sk.modeManual', 'ui.order.price', 'ui.skill.price', 'note.uses', 'note.usesVoid', 'advice.unspent', 'tut.duel.start.body', 'tut.duel.start.handBody', 'tut.duel.hand.body', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(EN[key] && FRT[key], `${key} in both tables`); assert.equal(slots(EN[key]), slots(FRT[key]), `${key}: the same slots`);
  }
  for (const key of ['tut.duel.start.body', 'tut.duel.start.handBody', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(!/never comes back|one at a time|breath/.test(EN[key]) && /action point/.test(EN[key]), `${key}: the points said, no use that comes back (PQ-16)`);
    assert.ok(!/ne revient pas|un à un|souffle/.test(FRT[key]) && /point/.test(FRT[key]), `${key} (fr)`);
  }
  assert.match(EN['ui.order.price'], /\{n\}/); assert.ok(!/\{max\}/.test(EN['note.uses'] + EN['note.usesVoid'] + FRT['note.uses'] + FRT['note.usesVoid']));
  assert.match(EN['ui.sk.modeManual'], /yourself/); assert.match(FRT['ui.sk.modeManual'], /vous-même/);
  for (const k of ['ui.sk.modeAuto', 'ui.sk.modeTournament']) assert.ok(!(k in EN) && !(k in FRT), `${k} left with the computer's mode (PQ-9, journal Passe CC11)`);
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
  assert.match(hud, /data-label="\$\{n \|\| i \+ 1\}\. \$\{this\.name\(s\.id\)\}\$\{rankTxt \? ` \(\$\{rankTxt\}\)` : ''\}"/, 'the rank is in the label that is read aloud');
});

test('PQ-9 (replaces MS-2 and AU-1): no sheet offers the computer, no mode to choose anywhere; the training\'s copy and every fight are the hand\'s', () => {
  const t = src('src/ui/townUi.ts'), k = src('src/ui/skills.ts');
  assert.ok(!/tournament: true,|computer: true,/.test(t), 'no flag of the tournament nor of the computer on any sheet');
  assert.doesNotMatch(k, /host\.computer|host\.tournament|sk-modebox|sk-mode"|sk-hand|ui\.sk\.takeBack/, 'no switch, no box, no way back on the skills page');
  assert.doesNotMatch(t, /scratch\.v2\.kit\.mode/, 'the training\'s copy needs no mode: the hand is the only way');
  assert.doesNotMatch(src('src/ui/playArena.ts'), /byComputer|handIn/, 'the gate never says who fights');
  assert.match(src('src/arena/AutoHud.ts'), /\$\{hand \? '' : \`<span class="ah-mode">/, 'the bar\'s badge only on a replay nobody plays');
  assert.ok(ROOT);
});
