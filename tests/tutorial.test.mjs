// The tutorial of the default game (journal Passes TU1 to TU3, the operator's sheet TU-1 to TU-12): its texts in the table with every number read from the
// game's data (TU-6: no digit written into a chapter or a hint), every key in a cap the gamepad and the keyboard layout follow, the fourteen chapters and the
// eight hints (and the line of TU-8) each with its words and its chapter, the tour's six bands; what it remembers lives in the browser's storage and never in
// the save; where it shows (a new game's tour, a game begun before's line, each hint's moment) and that a browser driven by a tool keeps today's flow; the
// constants it reads are the ones the rules use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const { EN } = await load('/src/narrative/text/en.ts');
const G = await load('/src/simulation/index.ts');
const TU = await load('/src/ui/tutorial.ts');
const CAP = await load('/src/input/caps.ts');
const LAW = await load('/src/simulation/v2law.ts');
const TOWN = await load('/src/simulation/v2town.ts');
const INTEL = await load('/src/simulation/v2intel.ts');
const GEAR = await load('/src/simulation/v2gear.ts');
const STATS = await load('/src/combat/stats.ts');
const { POINTS } = await load('/src/narrative/roster.ts');
const WORK = await load('/src/simulation/v2work.ts');
const POOL = await load('/src/tournament/pool.ts');
// the first duel's lessons (lot 3, journal Passe LC5): loaded before any test runs (a load after the first tests ran met the closed loader)
const DT = await load('/src/ui/duelTutorial.ts');
const AV = await load('/src/arena/autoView.ts');
const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const AM = await load('/src/combat/autoMatch.ts');
const T = await load('/src/narrative/text/index.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const v2 = () => { const s = G.newGame(1842, 'Ren'); G.makeV2(s); return s; };
const tutKeys = Object.keys(EN).filter((k) => k.startsWith('tut.'));

test('the texts: in the table, numbers only through slots, every cap known (TU-5, TU-6)', () => {
  assert.ok(tutKeys.length >= 100, `tut keys: ${tutKeys.length}`);
  // a chapter or a hint writes no number of its own: each comes from the data through a slot (a rebalance cannot make the guide wrong)
  for (const k of tutKeys.filter((x) => /^tut\.(ch|hint)\./.test(x))) assert.doesNotMatch(EN[k], /\d/, `${k} writes a number: ${EN[k]}`);
  // a key in a text is a cap the gamepad and the keyboard layout redraw, never a letter in the prose
  // [Move] and [Run], the walk's keys and the run, since the remapping (journal Passe RM2, RM-6: the words « the arrow keys », « Shift » became caps that follow)
  for (const k of tutKeys) for (const m of EN[k].matchAll(/\[([^\]]+)\]/g)) assert.ok(['E', 'Q', 'Menu', 'M', 'Space', 'Enter', 'Back', 'J', 'K', 'L', 'Pause', 'Move', 'Run', 'Left', 'Right', 'C', 'Hand', 'Big', 'Journal'].includes(m[1]), `${k}: unknown cap [${m[1]}]`);
  // an action's cap carries its action (data-bind) and shows the player's key; a fixed key's carries its English name (data-key) and shows its name
  const html = TU.rich('Press [E], then [Menu]; <b>x</b>');
  assert.match(html, /<kbd data-bind="talk" data-cap="hints">E<\/kbd>/);
  assert.match(html, /<kbd data-key="Esc" data-cap="hints">Esc<\/kbd>/);
  // the walk's four keys and the run, each the player's (WASD or ZQSD by the keyboard this machine announces, and Shift)
  const move = TU.rich('[Move] [Run]');
  assert.equal(move, '<p>' + ['up', 'left', 'down', 'right'].map((a) => `<kbd data-bind="${a}" data-cap="hints">${CAP.actName(a)}</kbd>`).join('') + ' <kbd data-bind="run" data-cap="hints">Shift</kbd></p>');
  assert.ok(['WASD', 'ZQSD'].includes(['up', 'left', 'down', 'right'].map(CAP.actName).join('')));
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/, 'the rest is escaped');
});

test('the guide: fifteen chapters (« Reactions and action points » since journal Passe CC25, L5-11; « Earning coins » since journal Passe ECO2, ECO-7; « Events and sabotage » since journal Passe QE2, GP-11 and Q-07), each filled from the game\'s data (TU-1, TU-6)', () => {
  const s = v2();
  assert.deepEqual(TU.CHAPTERS.map((c) => c.id), ['tournament', 'time', 'moving', 'places', 'shops', 'money', 'law', 'challenges', 'intel', 'events', 'renown', 'prepare', 'duel', 'react', 'keys']);
  const text = Object.fromEntries(TU.CHAPTERS.map((c) => [c.id, TU.chapterText(s, c)]));
  for (const [id, t] of Object.entries(text)) assert.doesNotMatch(t, /[{}]/, id);
  assert.match(text.tournament, new RegExp(`a win is worth ${POINTS.win} points, a close defeat ${POINTS.close}`));
  assert.match(text.tournament, /pool on days 2, 4 and 5/);
  assert.match(text.tournament, /semi-finals on day 6/);
  assert.match(text.law, new RegExp(`up to ${TOWN.STEAL_FINE.day} coins by day, ${TOWN.STEAL_FINE.night} at night`));
  assert.match(text.law, new RegExp(`At ${LAW.LAW.wanted} marks`));
  // the money (journal Passe ECO2): the jobs' pay and the purses by stage read from the game's own tables
  assert.match(text.money, new RegExp(`pays ${WORK.WORK.pay} coins`));
  assert.match(text.money, new RegExp(`${POOL.PURSES.pool[0]} or ${POOL.PURSES.pool[1]} coins in the pool, ${POOL.PURSES.semi[0]} or ${POOL.PURSES.semi[1]} on day 6, ${POOL.PURSES.third[0]} or ${POOL.PURSES.third[1]} on day 8, ${POOL.PURSES.final[0]} or ${POOL.PURSES.final[1]} in the final`));
  assert.match(text.money, /Mara's crates on the quay/);
  assert.match(text.challenges, new RegExp(`You stake ${TOWN.STAKE.coins} coins or ${TOWN.STAKE.name} of your reputation`));
  assert.match(text.intel, new RegExp(`${INTEL.RUMOUR.lio.coins} coins, right about 67 %`));
  assert.match(text.intel, new RegExp(`for ${INTEL.STRONGROOM} coins`));
  // what watching gives since lot 3 of « La Brute » (src/simulation/v2scout.ts), said since the operator's GP-16 « Les corriger » (journal Passe GP2): the style at a
  // first watch or a bout fought, the plan at a second watch another day, the rehearsal opened; no longer « tells you their skills »
  assert.doesNotMatch(text.intel, /tells you their skills/);
  assert.match(text.intel, /A first watch, or a bout or a challenge already fought against them, shows their style: their skills and the role of each\. A second watch, on another day, shows their plan: when they use each skill\. Once you know your next opponent's style, Master Corvin can rehearse your bout against their shadow/);
  assert.doesNotMatch(FR['tut.ch.intel.body'], /vous apprend ses compétences/);
  // a challenge teaches up to the training's cap (GP-16), and adds no health (GP-14)
  assert.match(text.challenges, /teaches it to you or raises it, up to level 3, but adds no health: only the tournament's bouts give vigour\./);
  // a session since journal Passe DB8 (the operator's DB7-3 « +1 à la stat choisie, pour le prochain combat »)
  // since DB11-5 « Le dire partout, et une séance « Santé » (+20 PV au prochain combat) » (journal Passe DB13), a session may go to health, and the guide
  // says where Ren's health comes from, the rules' own numbers
  assert.match(text.prepare, new RegExp(`gives \\+${STATS.TRAIN_POINT} to the stat you choose \\(Attack, Defence, Endurance or Speed\\), or \\+${STATS.TRAIN_HP} health, for good: up to ${GEAR.TRAIN_MAX} sessions before a bout, and training takes no stat past \\+${STATS.TRAIN_STAT_CAP.atk} \\(health past \\+${STATS.TRAIN_STAT_CAP.hp}\\)`));
  // GP-14 (A3, « La vigueur pour les combats du tournoi seulement (décision A3 : précise DB7-4) », journal Passe GP3): the tournament's bouts alone
  assert.match(text.prepare, new RegExp(`Your health starts at ${STATS.REN_BASE.hp} and grows by ${STATS.VIGOUR_HP} for good with each bout of the tournament you win \\(a challenge won adds none\\)`));
  // no wound any more (the operator's BL-1 « plus aucune blessure du joueur », journal Passe CC26): the guide never speaks of one
  assert.doesNotMatch(text.prepare + text.challenges, /wound you|a wound|salve/i);
  // (how the places connect, journal Passe AL1: the quay has two ways, the Training Ground opens from the forecourt)
  assert.match(text.places, /the Festival Square at its west end, the Arena Forecourt past the guards at its east end; the Training Ground opens from the Arena Forecourt/);
});

test('the constants the guide reads are the rules\' own (the training, the fine)', () => {
  // the bout's numbers are made from them (src/simulation/v2gear.ts), the theft's fine too (src/simulation/v2town.ts)
  const gear = src('src/simulation/v2gear.ts'), train = src('src/simulation/v2train.ts'), town = src('src/simulation/v2town.ts');
  assert.match(train, /const n = Math\.min\(TRAIN_MAX, s\.player\.training\)/);
  assert.match(gear, /for \(const k of TRAINED_STATS\) st\[k\] \+= trainedGain\(s, k\);/);
  assert.deepEqual(STATS.TRAIN_STAT_CAP, { atk: 3, def: 3, end: 3, viv: 3, hp: 60 }); // the operator's QT-3: of the order of +3, health +60
  assert.match(src('src/combat/stats.ts'), /export const trainGain = \(k: TrainedStat\): number => \(k === 'hp' \? TRAIN_HP : TRAIN_POINT\);/);
  assert.match(town, /const cap = night \? STEAL_FINE\.night : STEAL_FINE\.day/);
  assert.deepEqual([STATS.TRAIN_POINT, STATS.TRAIN_HP, STATS.REN_BASE.hp, STATS.VIGOUR_HP, GEAR.TRAIN_MAX, TOWN.STEAL_FINE.day, TOWN.STEAL_FINE.night], [1, 20, 300, 24, 2, 15, 25]);
});

test('the tour\'s six bands and the hints, each with its words and its chapter (TU-2, TU-3, TU-8)', () => {
  assert.equal(TU.TOUR.length, 6);
  assert.deepEqual(TU.TOUR.map((b) => b.at ?? null), [null, 'status', 'figs', 'list', 'menu', null]);
  for (const b of TU.TOUR) { assert.ok(b.title in EN && b.body in EN, b.title); }
  // 'vigour' since journal Passe DB13 (the operator's DB11-5 « Le dire partout »): after the first bout won, how Ren's health grows
  const ids = ['square', 'shop', 'steal', 'mark', 'eve', 'challenge', 'evening', 'guide', 'vigour'];
  for (const id of ids) {
    assert.ok(`tut.hint.${id}.title` in EN && `tut.hint.${id}.body` in EN, id);
    assert.ok(TU.CHAPTERS.some((c) => c.id === TU.hintChapter(id)), `${id} opens a chapter`);
  }
});

test('what it remembers lives in the browser, never in the save; a driven browser keeps today\'s flow', () => {
  const t = src('src/ui/tutorial.ts');
  assert.doesNotMatch(t, /writeSave|__game|advance\(|\.act\(/, 'the tutorial never acts on the game nor writes its save');
  assert.match(t, /'cite-du-tournoi\.tutorial'/);
  assert.match(t, /'cite-du-tournoi\.places'/);
  assert.equal(TU.tutorialOn(new URLSearchParams('tutorial=1')), true);
  assert.equal(TU.tutorialOn(new URLSearchParams('tutorial=0')), false);
  assert.match(t, /t === '1' \|\| \(t !== '0' && !navigator\.webdriver\)/);
  // no localStorage in Node: the tutorial forgets quietly
  assert.equal(TU.hintSeen('shop'), false);
  assert.doesNotThrow(() => TU.markHint('shop'));
  assert.equal(TU.told(), false);
});

test('where it shows: the tour of a new game, the line of a game begun before, each hint at its moment (TU-2, TU-3, TU-8, TU-9)', () => {
  const ui = src('src/ui/townUi.ts'), town = src('src/ui/playTown.ts'), plaza = src('src/ui/playPlaza.ts');
  assert.match(town, /if \(isV2\(st\) && tutorialOn\(b\.params\)\) \{ void ui\.welcome\(b\.opening \?\? b\.params\.has\('new'\)\);/);  // the opening: `new` in the address, or the page reloaded after it (journal Passe IA3, IA-01)
  assert.match(plaza, /if \(tutorialOn\(b\.params\)\) \{ keepPlace\(st\.place, .*\); await ui\.welcome\(false\); ui\.hint\('square'\); \}/);
  // (the training bout's offer follows the tour since journal Passe EN1: tests/training.test.mjs)
  assert.match(ui, /if \(fresh\) \{\n\s*await this\.tour\(\);/);
  assert.match(ui, /\} else if \(!told\(\)\) \{ this\.hint\('guide'\); markTold\(\); \}/);
  assert.match(ui, /if \(next === s\.day \+ 1 && s\.slot === 'afternoon'\) this\.hint\('eve'\);/);
  assert.match(ui, /if \(s\.slot === 'evening'\) this\.hint\('evening'\);/);
  assert.match(ui, /if \(grp === 'steal' && o\.ok\) b\.addEventListener\('focus', \(\) => this\.hint\(isSabotage\(o\.action\.type\) \? 'sabotage' : 'steal'\), \{ once: true \}\);/);
  assert.match(ui, /if \(opts\.some\(\(o\) => o\.ok && o\.action\.type === 'challenge'\)\) this\.hint\('challenge', who\);/);
  assert.match(ui, /if \(who\) this\.hint\('shop'\);/);
  assert.match(ui, /if \(this\.welcomed && v2 && sus > 0\) this\.hint\('mark'\);/);
  // the guide: in the menu on a line of its own (H), the tour replayed from it (TU-7)
  assert.match(ui, /if \(isV2\(s\)\) add\(tx\('tut\.guide'\), \(\) => this\.openGuide\(\), 'guide'\);/);
  assert.match(ui, /replay: \(\) => void this\.tour\(\)/);
  // today's game (v2=0) shows none of it
  assert.match(town, /tutorial: isV2\(st\) && tutorialOn\(b\.params\)/);
  assert.match(ui, /if \(!this\.host\.tutorial \|\| !isV2\(this\.st\) \|\| hintSeen\(id\)\) return;/);
});

test('it moves by fades only (TU-10: the reduced motion is the game\'s own setting)', () => {
  const css = src('src/ui/tutorial.ts').match(/const CSS = `([\s\S]*?)`;/)[1];
  assert.doesNotMatch(css, /transform|translate|ds-rise|ds-in\b/, 'no slide');
  assert.match(css, /\.tu-spot\{[^}]*transition:opacity \.2s/);
  assert.match(css, /tu-band\{animation:ds-fade/);
  assert.match(css, /tu-hint\{[^}]*animation:ds-fade/);
});

// ------------------------------------------------------------------------------------------------ the first duel's lessons (TU-11): the duel played by the computer
// (lot 3 of briefs/combat-auto.md, journal Passe LC5; the three-button duel's lessons of journal Passe TU4 went with lot 2)
const R = AU.AUTO_RULES, pc = (x) => Math.round(x * 100);
const FOES = ['marek', 'vessa', 'orla', 'cassius', 'ilse', 'rhosk', 'tobin'];
const lessonDuel = (d, names = { ren: 'Ren', marek: 'Marek' }) => ({ ren: d.ren, foe: d.foe, form: d.result.form, names });

test('the first duel\'s lessons: one per first of the duel played by the computer, their numbers the bout\'s own (TU-11, TU-6)', () => {
  // (the action points' lesson left with them: the model « La Brute » has none, PB-1, journal Passe BL1)
  // (lot 2 of « La Brute », journal Passe BL2: an opening and a clash)
  // (a tenth lesson, the manual mode's, journal Passe CM2: the operator's CM-14 « Une dixième leçon à la première fois qu'on joue en manuel »)
  // (three lessons more, journal Passe CC25: the operator's L5-10 « A · Trois leçons (PA, réaction, critique) »)
  assert.deepEqual(DT.LESSONS, ['start', 'hand', 'charge', 'points', 'combo', 'react', 'answer', 'crit', 'form', 'gauge', 'break', 'open', 'clash', 'speed']);
  assert.ok(!('tut.duel.ap.body' in EN));
  for (const k of tutKeys.filter((x) => /^tut\.duel\./.test(x))) assert.doesNotMatch(EN[k], /\d/, `${k} writes a number`);
  for (const id of DT.LESSONS) assert.ok(`tut.duel.${id}.title` in EN && `tut.duel.${id}.body` in EN, id);
  // the old duel's lessons are gone with it (no priority of the opponent, no riposte: AC-07, A3)
  assert.ok(!('tut.duel.priority.body' in EN) && !('tut.duel.riposte.body' in EN));
  const d = AV.sceneAutoDuel('marek', 1337), D = lessonDuel(d);
  assert.match(DT.lessonText('start', D), new RegExp(`You use your ${d.ren.skills.length} skills in your order`));
  // a manual bout (CM-07): the first lesson says the hand, not the plan; the manual lesson names the keys, the ring, the pause and « Skip » (the auto plays on)
  const DH = { ...D, ren: { ...d.ren, hand: true } };
  assert.match(DT.lessonText('start', DH), new RegExp(`^You launch your skills and answer the blows you see coming;[\\s\\S]*Your ${d.ren.skills.length} skills are at the foot of the screen`));
  assert.doesNotMatch(DT.lessonText('start', DH), /auto|computer/i, 'a bout by hand says nothing of the computer (AU-1)');
  assert.equal(DT.lessonTitle('start', DH), EN['tut.duel.start.handTitle']);
  assert.equal(DT.lessonTitle('start', D), EN['tut.duel.start.title']);
  assert.doesNotMatch(DT.lessonText('start', DH), /each when its condition holds/);
  assert.match(TU.rich(DT.lessonText('hand', D)), /<kbd data-bind="skill1"[^>]*>.*<\/kbd>.*ringed.*pause and press while it is paused.*also gives it up \(a defeat\), asked first\. Leaving the bout before its end loses it\./s);
  assert.doesNotMatch(DT.lessonText('hand', D), /skip|computer/i, 'no « Skip » and no computer for a bout by hand (PQ-9, journal Passe CC11)');
  assert.match(DT.lessonText('charge', D), new RegExp(`your light attack charges ${+AD.AUTO_LIGHT.charge.toFixed(2)} seconds at your Speed of ${d.ren.viv}`));
  assert.match(DT.lessonText('combo', D), new RegExp(`your light attack strikes up to ${AD.AUTO_LIGHT.hits}`));
  // the three lessons of journal Passe CC25: their numbers the duel's (the points, the answers' prices and window, the critical hit's chance and damage)
  const prices = d.ren.skills.map((a) => a.price ?? 0).filter((x) => x > 0);
  assert.match(DT.lessonText('points', D), new RegExp(`up to ${R.pa.cap}; you began with ${R.pa.start}\\. A skill costs ${Math.min(...prices)} to ${Math.max(...prices)} points`));
  assert.match(DT.lessonText('answer', D), new RegExp(`in the last ${R.reaction.parryWin} seconds parries \\(cost ${R.reaction.guard}\\).*left open for ${R.parry.open} seconds.*dodges \\(cost ${R.reaction.dodge}\\)`, 's'));
  assert.match(DT.lessonText('crit', D), new RegExp(`${+(R.crit.perViv * 100).toFixed(2)} % a point of Speed, so ${+(Math.min(1, R.crit.perViv * d.ren.viv) * 100).toFixed(1)} % for you, ${R.crit.mul} times the damage`));
  assert.deepEqual(DT.lessonsOf({ type: 'answerStart', who: 'marek' }), ['answer']);
  assert.deepEqual(DT.lessonsOf({ type: 'impact', from: 'ren', to: 'marek', kind: 'heavy', crit: true, result: 'hit' }), ['points', 'crit', 'form']);
  assert.deepEqual(DT.lessonsOf({ type: 'impact', from: 'marek', to: 'ren', kind: 'light', result: 'hit' }), [], 'the opponent\'s light hit teaches no point');
  const rr = AM.autoReactions(d.ren, d.foe), fr = AM.autoReactions(d.foe, d.ren);
  // the guard by the stats (PB-1: 30 to 70 % by the Defence against the Attack), each side's for this bout
  assert.match(DT.lessonText('react', D), new RegExp(`${R.react.skillGuard} times as often against a skill seen coming\\. A guarded blow loses part of its damage, by Defence against Attack: here your guard takes ${pc(rr.reduce)} % off Marek’s blows, theirs ${pc(fr.reduce)} % off yours`));
  assert.match(DT.lessonText('react', D), new RegExp(`you dodge ${pc(rr.dodge)} % of Marek’s blows and guard ${pc(rr.guard)} %, ${pc(rr.guardSkill)} % of those seen coming; Marek dodges ${pc(fr.dodge)} % of your light attacks and guards ${pc(fr.guard)} % of them`));
  const sg = (f) => `${f >= 1 ? '\\+' : '−'}${Math.round(Math.abs(f - 1) * 100)}`;
  assert.match(DT.lessonText('form', D), new RegExp(`up to ${pc(R.form)} % either way: today ${sg(d.result.form[0])} % for you, ${sg(d.result.form[1])} % for Marek`));
  assert.match(DT.lessonText('gauge', D), new RegExp(`a guarded blow only ${Math.round(R.gauge.guardMul * 100)} % as much, a dodged one nothing`));
  assert.match(DT.lessonText('break', D), new RegExp(`stunned for ${R.brk.stun} seconds, and takes ${R.brk.dmg} times the damage`));
  // an opening: whose and how long (the event's), the duel's multiplier and the seconds of each way of opening; a clash's window
  assert.match(DT.lessonText('open', D, { type: 'open', who: 'marek', why: 'parry', dur: R.parry.open }), new RegExp(`^Marek is open for ${R.parry.open} seconds: neither guard nor dodge, and every blow ${Math.round((R.open.dmg - 1) * 100)} % harder\. Breach opens the opponent for ${R.opener} seconds, a Feint that cuts a big blow for ${R.interrupt.open}, a parry for ${R.parry.open}, a big blow dodged leaves its striker open for ${R.whiff}\.`));
  assert.match(DT.lessonText('clash', D), new RegExp(`leave within ${R.clash.w} seconds of each other meet`));
  // ×2 on the attack's key (LC3-8); « Skip » only behind the pause's key since journal Passe MA1: no key of the duel skips it
  assert.match(TU.rich(DT.lessonText('speed', D)), /<kbd data-bind="attack" data-cap="arena">J<\/kbd> plays it twice as fast, and back; <kbd data-bind="pause" data-cap="arena">[^<]+<\/kbd> pauses: « Skip the bout » there goes to the result, once confirmed\./);
  assert.doesNotMatch(TU.rich(DT.lessonText('speed', D)), /data-bind="dodge"/);
  // the numbers follow the bout, not constants: a Ren at Speed 8 with the sabre
  const ren = AD.autoRen({ ...d.ren, hp: 300, viv: 8 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }, { weapon: 'duelist-sabre' });
  const D2 = { ...D, ren };
  assert.match(DT.lessonText('charge', D2), new RegExp(`charges ${+(AD.AUTO_LIGHT.charge * AU.autoPace({ tempo: 10, viv: 8 })).toFixed(2)} seconds at your Speed of 8`));
  assert.match(DT.lessonText('combo', D2), new RegExp(`strikes up to ${AD.AUTO_LIGHT.hits}, the first certain and each next one by chance`));
  // in French: the decimal comma, the article meeting the name (« des coups d’Orla »)
  const o = AV.sceneAutoDuel('orla', 7), DO = lessonDuel(o, { ren: 'Ren', marek: 'Orla' });
  T.useLanguage('fr', FR);
  try {
    assert.match(DT.lessonText('charge', D2), new RegExp(`se charge en ${String(+(AD.AUTO_LIGHT.charge * AU.autoPace({ tempo: 10, viv: 8 })).toFixed(2)).replace('.', ',')} secondes à votre Vivacité de 8`));
    assert.match(DT.lessonText('react', DO), /des coups d’Orla et en gardez/);
    for (const id of DT.LESSONS) assert.doesNotMatch(DT.lessonText(id, DO), /[{}]|\b(the|your|and)\b/, id);
  } finally { T.useLanguage('en'); }
});

/** the first time each lesson opens in a duel, from the script alone (its lines and their trace), independent of the replay's events: a blow that is not its
 *  action's first, a guard or a dodge, a skill or a heavy blow landing, a target's gauge a third full at a blow, a break, Ren
 *  charging a skill, an opening (an opener's first blow landing, a big action's first blow dodged, an interruption, a parry), a clash; the clock's lesson at
 *  SPEED_AT; none at the K.O.'s blow or after it */
function oracle(d) {
  const log = d.result.log, light = new Set([d.ren.light.id, d.foe.light.id]), first = { start: 0 }, fresh = {};
  const acts = new Map([d.ren.light, ...d.ren.skills, d.foe.light, ...d.foe.skills].map((a) => [a.id, a]));
  // a target's gauge just after a blow, from the script alone: the next line's trace (written before its own blow fills anything) with its decay undone, full at
  // that fighter's break or while it is broken (lot 4, journal Passe LC6: the HUD shows the gauge at the blow, no longer one line late)
  // (k: 0 the first fighter, 1 the second: the trace's `s` holds both gauges since PB-1)
  const after = (i, k) => { const e = log[i], n = log[i + 1]; if (e.s[k] >= R.gauge.max) return R.gauge.max; if (!n) return 0; if (n.ev === 'break' && n.s[k] >= R.gauge.max) return R.gauge.max; return n.s[k] > 0 ? n.s[k] + R.gauge.decay * (10 / (k ? d.foe : d.ren).end) * (n.t - e.t) : 0; };
  const put = (id, t) => { if (!(id in first)) first[id] = t; };
  const koAt = log.find((e) => e.hp !== undefined && e.hp <= 0)?.t ?? Infinity;
  for (const [i, e] of log.entries()) {
    if (e.t >= koAt) break;
    // (a harmful state taking hold or ticking is no blow: journal Passe GP4-2)
    if (e.ev === 'afflict' || e.ev === 'tick') continue;
    // (a payment or a refusal of the action points is no blow either: journal Passe CC10)
    if (e.ev === 'pay' || e.ev === 'refuse') continue;
    if (e.ev === 'charge') {
      fresh[e.who] = true; if (e.who === d.ren.id && e.act !== d.ren.light.id) put('charge', e.t);
      // the opponent charges a skill that strikes (journal Passe CC25): the lesson of the answers
      const a = e.who === d.foe.id ? acts.get(e.act) : undefined; if (a && a.kind === 'skill' && AU.isBlow(a)) put('answer', e.t);
      continue;
    }
    if (e.ev === 'break') { put('break', e.t); continue; }
    // a clash of two blows of the same weight (BL1-8; a light attack beaten by a big action is not one); an interruption or a parry opens a fighter (lot 2)
    if (e.ev === 'clash') { if (!e.beat) put('clash', e.t); continue; }
    if (e.ev === 'parry' || e.ev === 'interrupt') { put('open', e.t); continue; }
    if (e.ev === 'ward' || e.ev === 'boost') { fresh[e.who] = false; continue; }
    const follow = !fresh[e.who]; fresh[e.who] = false;
    // an opener's first blow that lands opens its target; a big action's first blow dodged opens its striker (src/combat/auto.ts hitOnce)
    const act = acts.get(e.act);
    if (!follow && act && ((e.ev !== 'dodged' && act.role === 'opener') || (e.ev === 'dodged' && act.kind !== 'light'))) put('open', e.t);
    if (follow) put('combo', e.t);
    // a light hit of the player's that lands gives a point, a critical hit says itself (journal Passe CC25)
    if (e.ev === 'hit' && e.who === d.ren.id && (light.has(e.act) || e.crit)) put('points', e.t);
    if (e.ev === 'hit' && e.crit) put('crit', e.t);
    // (a blow its striker's blindness made miss is no guard nor dodge: journal Passe GP4-2)
    if (e.ev !== 'hit' && !e.miss) put('react', e.t);
    // a skill, or a critical hit of the light attack (the blow that took the heavy blow's place: the biggest number of the bout, the form in it)
    if (e.ev === 'hit' && (!light.has(e.act) || e.crit)) put('form', e.t);
    if (e.ev !== 'dodged' && after(i, e.who === d.ren.id ? 1 : 0) >= R.gauge.max / 3) put('gauge', e.t);
  }
  if (DT.SPEED_AT < koAt) put('speed', DT.SPEED_AT);
  return first;
}

test('each lesson opens on the line of the script that opens it, at the arena\'s step, once, never at the K.O. (TU-11)', () => {
  let n = 0;
  for (const foe of FOES) for (const seed of [1337, 7, 42]) {
    const d = AV.sceneAutoDuel(foe, seed), rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe }), dt = rp.D.dt;
    rp.drain();
    const seen = { start: 0 }, count = {};
    while (!rp.over) {
      rp.step();
      const evs = rp.drain();
      if (evs.some((e) => e.type === 'ko')) break;
      for (const e of evs) for (const id of DT.lessonsOf(e)) { count[id] = (count[id] ?? 0) + 1; if (!(id in seen)) seen[id] = rp.t; }
      const at = DT.lessonAt(rp.t); if (at && !(at in seen)) seen[at] = rp.t;
    }
    const want = oracle(d);
    assert.deepEqual(Object.keys(seen).sort(), Object.keys(want).sort(), `${foe} ${seed}: the lessons the bout reaches`);
    for (const [id, t] of Object.entries(want)) {
      assert.ok(seen[id] >= t - 1e-9 && seen[id] - t <= dt + 1e-9, `${foe} ${seed} ${id}: opens at ${seen[id]}, its line at ${t}`);
      n++;
    }
    // each opens once in a bout whatever the events after it (the coach keeps what it said)
    assert.ok(Object.keys(count).length >= 4, `${foe} ${seed}: lessons reached`);
  }
  assert.ok(n >= 7 * 3 * 6, `lessons checked: ${n}`);
  // the replay's impact says what the lessons read: its blow's place in its action (no AP gained since PB-1)
  const d = AV.sceneAutoDuel('marek', 1337), rp = new AV.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
  rp.skip(); rp.reset(); rp.drain();
  const imp = [];
  while (!rp.over) { rp.step(); imp.push(...rp.drain().filter((e) => e.type === 'impact')); }
  assert.ok(imp.some((e) => e.follow === true) && imp.some((e) => e.follow === false));
  assert.ok(imp.every((e) => e.apGain === 0), 'no AP');
});

test('the coach holds the bout on the step a lesson opens and its keys; the guide teaches it again (TU-7); every bout of a game has it', () => {
  const arena = src('src/arena/ArenaApp.ts'), page = src('src/ui/playArena.ts'), dt = src('src/ui/duelTutorial.ts'), tu = src('src/ui/tutorial.ts');
  // the settings page over a paused duel holds its keys too (journal Passe RG3, RG-2)
  assert.match(arena, /if \(e\.repeat \|\| e\.metaKey \|\| e\.ctrlKey \|\| e\.altKey \|\| !this\.ready \|\| this\.lesson \|\| this\.settingsOpen\) return;/);
  assert.match(arena, /this\.lesson = on; this\.paused = on; this\.moment = on; this\.hud\?\.still\(on\);/);
  // no step after the one that opened a lesson; neither ×2 nor « Skip » while it is read; no lesson under « Skip »'s curtain
  assert.match(arena, /while \(!this\.paused && this\.acc >= step && n\+\+ < 24\)/);
  assert.match(arena, /if \(!down \|\| this\.lesson \|\| this\.gaveUp\) return;/);
  assert.match(arena, /if \(!this\.skipFade\) this\.onDuelEvents\?\.\(evs as unknown as Array<\{ type: string \} & Record<string, unknown>>, this\.sim\.t\);/);
  // a version 2 game's bout or challenge (the duel played by the computer): the coach with the bout's fighters and forms
  assert.match(page, /if \(ao\) \{\n\s*const duel = \{ ren: ao\.bout\.ren, foe: ao\.bout\.foe, form: ao\.duel\.form, names: \{ ren: st\.player\.name, marek: opp\.name \} \};\n\s*const coach = new DuelCoach\(\{ hold: \(on\) => app\.holdForLesson\(on\), data: \(\) => duel \}, b\.params\);/);
  assert.match(page, /app\.onDuelEvents = \(evs, t\) => coach\.onEvents\(evs, t\);\n\s*coach\.begin\(\);/);
  assert.match(dt, /this\.off = !tutorialOn\(params\)/);
  assert.match(dt, /'cite-du-tournoi\.auto-lessons'/);
  assert.match(dt, /if \(evs\.some\(\(e\) => e\.type === 'ko'\)\) \{ this\.ended = true; this\.queue = \[\]; return; \}/);
  assert.doesNotMatch(dt, /writeSave|__game|\.act\(/);
  assert.match(tu, /if \(at\.id === 'duel' \|\| at\.id === 'react'\) \{ forgetLessons\(\);/);
  // fades only (TU-10): the light appears at its place
  assert.match(tu, /export function spotlight\(sel: string\): \(\) => void/);
  // no localStorage in Node: nothing is said twice, nothing throws
  assert.equal(DT.lessonSeen('start'), false);
  assert.doesNotThrow(() => DT.forgetLessons());
});

test('the guide\'s « The duel » and « Preparing a bout » for the duel played by the computer, their numbers the duel\'s (lot 3)', () => {
  const s = v2(), duel = TU.chapterText(s, TU.CHAPTERS.find((c) => c.id === 'duel')), prep = TU.chapterText(s, TU.CHAPTERS.find((c) => c.id === 'prepare'));
  // the hand first, one sentence on the computer (the operator's AU-1, journal Passe RT2)
  assert.match(duel, /^You fight your bouts: you launch your skills/);
  assert.equal((duel.match(/computer/g) ?? []).length, 0, 'no « Skip » and nothing of the computer for the player (PQ-9, journal Passe CC11)');
  // the points, the answers and the critical hit have a chapter of their own (journal Passe CC25, L5-11): « Reactions and action points »
  const react = TU.chapterText(s, TU.CHAPTERS.find((c) => c.id === 'react'));
  assert.doesNotMatch(duel, /Your action points are the squares|A light attack that lands may be critical|You answer a rival/);
  assert.match(react, new RegExp(`A light attack that lands may be critical: ${+(R.crit.perViv * 100).toFixed(2)} % a point of Speed, ${R.crit.mul} times the damage and two blows on the break gauge; a skill never is\\.`));
  assert.match(react, /parry band marks those last seconds/);
  assert.match(react, new RegExp(`Your action points are the squares under your name: each blow of your light attack that lands gives one, up to ${R.pa.cap}, and you start the bout with ${R.pa.start}\\. Each skill has a price, \\d to \\d points, written on its key and paid when the skill leaves: a skill waits for nothing else, and a charge that is cut costs nothing\\.`));
  // the openings and the clash (lot 2 of « La Brute »), the duel's own numbers
  assert.match(duel, new RegExp(`neither guard nor dodge, and every blow ${Math.round((R.open.dmg - 1) * 100)} % harder\. Breach opens the opponent for ${R.opener} seconds; a Feint cuts a big blow being charged and opens its fighter for ${R.interrupt.open}; a parry takes a big blow and leaves its striker open for ${R.parry.open}; a big blow dodged leaves its striker open for ${R.whiff}\. Two blows that leave within ${R.clash.w} seconds clash`));
  assert.doesNotMatch(duel, /nothing cuts one/, 'a Feint cuts a big blow');
  assert.doesNotMatch(duel, /stock of uses|gap between two|breath/, 'no stock of uses, no gap, no breath since PQ-16');
  assert.match(duel, new RegExp(`your light attack up to ${AD.AUTO_LIGHT.hits}, the first certain and each next one by chance, more often at a higher Speed \\(${Math.round(R.chain.perViv * 100)} % per point, ${Math.round(R.chain.pmax * 100)} % at most\\)`));
  assert.match(duel, new RegExp(`${R.react.skillGuard} times as often against a skill seen coming; a guarded blow loses ${pc(R.guard.lo)} to ${pc(R.guard.hi)} % of its damage, by Defence against Attack`));
  assert.match(duel, new RegExp(`stunned for ${R.brk.stun} seconds and takes ${R.brk.dmg} times the damage`));
  assert.match(duel, new RegExp(`up to ${pc(R.form)} % either way`));
  assert.doesNotMatch(duel, /riposte|priority|Hold \[J\]/, 'nothing of the duel of before');
  assert.match(prep, /bring up to six skills, four techniques, a super and an ultimate \(a click puts one in its place or takes it out\), and set the order of the techniques: in a bout you launch them yourself/);
  assert.doesNotMatch(prep, /let the computer fight|\[C\] sets|uses in stock|heavy blow/, 'no mode, no condition, no stock of uses, no heavy blow in the guide (journal Passe CC11)');
  assert.doesNotMatch(prep + duel, /auto mode|manual mode|A switch there/);
  assert.match(duel, /Leaving a bout before its end loses it\./);
  assert.match(prep, new RegExp(`every fighter's health is multiplied by ${R.hpScale}`));
  // the order set on a match sheet is the one the bouts are played in (the plan kept for a rival left with PQ-9, journal Passe CC11)
  assert.match(prep, /The order you set there with \[Left\] and \[Right\] is the one you play your bouts in/);
  assert.match(TU.rich('[Left] [Right]'), /<kbd data-bind="left">.*<\/kbd> <kbd data-bind="right">.*<\/kbd>/);
  // the duel's keys in « Keys »: ×2 on the attack's, « Skip » on the dodge's, the pause; the guard's does nothing there (lot 5 renames them)
  assert.match(src('src/ui/tutorial.ts'), /const duel = row\(a\('attack'\), 'tut\.key\.attack'\) \+ row\(a\('dodge'\), 'tut\.key\.dodge'\) \+ row\(a\('pause'\), 'tut\.key\.pause'\);/);
  assert.equal(EN['tut.key.attack'], 'the bout twice as fast, and back');
  assert.equal(EN['tut.key.dodge'], 'finish the fight');
  // equal numbers read from different rules (the guard against a skill seen coming and a guarded blow's gauge are both 2): each text reads its own constant
  const tuSrc = src('src/ui/tutorial.ts'), dtSrc = src('src/ui/duelTutorial.ts');
  for (const [file, line] of [
    [tuSrc, 'crit: num(+(R.crit.perViv * 100).toFixed(2)), cmul: num(R.crit.mul), hi: AUTO_LIGHT.hits, chain: pct(R.chain.perViv), pmax: pct(R.chain.pmax), pa: R.pa.cap, start: R.pa.start, plo: Math.min(...prices), phi: Math.max(...prices), times: R.react.skillGuard, glo: pct(R.guard.lo), ghi: pct(R.guard.hi), stun: R.brk.stun, dmg: R.brk.dmg, form: pct(R.form)'],
    [dtSrc, 'return tx(k, { times: R.react.skillGuard, rr: pct(rr.reduce), fr: pct(fr.reduce), foe,'],
    [dtSrc, "case 'gauge': return tx(k, { pct: Math.round(R.gauge.guardMul * 100) });"],
    [dtSrc, "case 'break': return tx(k, { stun: R.brk.stun, times: R.brk.dmg });"],
  ]) assert.ok(file.includes(line), line);
  // the chapter's figure: the order of the four as the duel follows it (the match sheet's, autoOrderView)
  assert.equal(TU.CHAPTERS.find((c) => c.id === 'duel').fig, 'order');
  // the light attack has one name in the order (the match sheet, the skills page, this chapter's figure) and on the duel's HUD, in English and in French
  // (journal Passe LC5: the French order said « Coup rapide », the old duel's quick blow, where the HUD says « Attaque simple »)
  assert.equal(EN['ui.skill.light'], EN['auto.light']);
  T.useLanguage('fr', FR);
  try { assert.equal(T.tx('ui.skill.light'), T.tx('auto.light')); } finally { T.useLanguage('en'); }
  // the eve's hint sends to the match sheet, the tour's last band says the hand (AU-1)
  // GP-12 (« La fiche dès que l’adversaire est connu », journal Passe GP3): the eve's hint sends to the match sheet and the rehearsal
  assert.match(EN['tut.hint.eve.body'], /read your opponent’s match sheet \(in the menu\), order your skills, rehearse with Master Corvin/);
  assert.match(EN['tut.tour.end.body'], /you prepare it, then fight it, launching your skills yourself/);
});

// journal Passe DA1 (a defect recorded at Passe MA1): the guide's chapter on the events wrote [J] for the journal, the token of the duel's attack: the pad showed X,
// a remapped keyboard the attack's key
test('the journal’s key in a text is the journal’s cap; [J], [K], [L] are the duel’s alone, in both languages', () => {
  for (const [lang, table] of [['en', EN], ['fr', FR]]) {
    const html = TU.rich(table['tut.ch.events.body']);
    assert.match(html, new RegExp(`<kbd data-bind="journal" class="kb">${CAP.actName('journal')}</kbd>`), lang);
    assert.doesNotMatch(html, /data-bind="(attack|guard|dodge)"/, lang);
    for (const k of Object.keys(EN).filter((x) => x.startsWith('tut.') && !/^tut\.(ch\.duel|ch\.react|duel)\./.test(x)))
      assert.doesNotMatch(table[k], /\[(J|K|L)\]/, `${lang} ${k}: a duel's cap outside the duel's texts`);
  }
  // a gamepad reaches the journal through the menu: the cap is hidden there, never a button of the duel
  assert.match(src('src/ui/tutorial.ts'), /body\.pm-pad \.tu-k\.kb,body\.pm-pad \.pm-sub\.kb,body\.pm-pad kbd\.kb\{display:none\}/);
});
