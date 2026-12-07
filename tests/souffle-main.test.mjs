// The breath and the hand by default (the operator's request of 30/11/2026, journal Passes SO1, SO2; his sheet https://claude.ai/artifact/VHm8aSYQkmZmWUswS71Hua, `briefs/fiche-souffle-manuel.html`,
// his answers word for word in briefs/combat-auto.md § 47). What is proved here, in Node:
// - SF-1 to SF-3: a skill's uses are a SERIES (2, 2, 3, 3, 4 by its level); after the last use the skill comes back whole `AUTO_BRUTE.breath` (30 s, SF-2) later, in place of its gap, the
//   gap between two uses of a series kept; every fighter breathes, the rivals included; the gear's and the advice's delays scale it as they scale the gap; `breath = 0` is the cap per
//   duel of PB-2 again; each rule against an oracle written from the script alone;
// - the arena's replay tells it: a resting skill has none left and counts its seconds down, whole again when the breath ends, a press on it refused;
// - SF-4 A: the power per use kept; the race fitted again (the bracket's and the final's factors);
// - Master Corvin's notes no longer count a total of uses to stay under (a skill that never left in a bout of 45 s or more is the advice);
// NOTE (journal Passe SK6): the operator's NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) » made the stock of uses, returning one at
//   a time, the game's rule (`AUTO_BRUTE.regen`, tests/souffle-stock.test.mjs); the series-then-breath rule below is the laboratory's switch `regen = 0`, kept and proved here as the control of the race's fits;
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

/** the laboratory's switch `regen = 0`: the series and the breath of SF-1 to SF-3 as before NK-20 (journal Passe SK6); the fighters made inside it carry the breath */
function underBreath(f) { const keep = AD.AUTO_BRUTE.regen; AD.AUTO_BRUTE.regen = 0; try { return f(); } finally { AD.AUTO_BRUTE.regen = keep; } }

/** the oracle: a fighter's skill's charge times against its series and its waits: after a charge that is not the last of a series the gap, after the last the breath (both × the delays) */
function waitsOk(times, a, cd = 1) {
  const bad = [];
  times.forEach((t, k) => {
    if (k === 0) return;
    const prev = times[k - 1], last = k % a.uses === 0, need = (last ? a.breath : a.cooldown) * cd;
    if (t < prev + need - 1e-6) bad.push(`${a.id}: charge ${k + 1} at ${t} after ${prev}, needs ${need}`);
  });
  return bad;
}

test('SF-1 to SF-3 under the switch `regen = 0`: a series of uses, then the breath in place of the gap; every skill of both fighters, against an oracle written from the script', () => underBreath(() => {
  assert.equal(AD.AUTO_BRUTE.breath, 30, 'SF-2 « A · 30 secondes »');
  assert.deepEqual([...AD.AUTO_BRUTE.uses], [2, 2, 3, 3, 4], 'SF-1 « Par souffle : 2, 2, 3, 3, 4 selon le niveau »');
  let beyond = 0, series = 0, rivalBeyond = 0;
  for (const foeId of ['marek', 'vessa', 'rhosk', 'ilse']) for (const seed of [3, 11, 29]) for (const stage of [0, 2]) {
    const ren = renOf(), foe = foeOf(foeId, stage), r = AU.autoDuel(ren, foe, seed, { log: true });
    for (const a of ren.skills) {
      assert.equal(a.breath, 30, `${a.id}: Ren's skill carries the breath`);
      const ts = chargesOf(r.log, ren.id, a.id), bad = waitsOk(ts, a); assert.deepEqual(bad, [], `${foeId} ${seed}`);
      if (ts.length > a.uses) beyond++; if (ts.length >= a.uses + 1) series++;
    }
    for (const a of foe.skills) {
      assert.equal(a.breath, 30, `${a.id}: the rival's skill breathes too (SF-3)`);
      const ts = chargesOf(r.log, foe.id, a.id); assert.deepEqual(waitsOk(ts, a), [], `${foeId} ${a.id}`);
      if (ts.length > a.uses) rivalBeyond++;
    }
  }
  assert.ok(beyond >= 10 && series >= 10, `no cap per duel any more: ${beyond} skills of Ren used beyond their uses`);
  assert.ok(rivalBeyond >= 3, `and the rivals': ${rivalBeyond}`);
}));

test('the laboratory\'s switch: breath 0 is the cap per duel of PB-2 again; a delay of the gear or of the advice scales the breath as it scales the gap', () => underBreath(() => {
  const keep = AD.AUTO_BRUTE.breath;
  try {
    AD.AUTO_BRUTE.breath = 0;
    const ren = renOf(), foe = foeOf('marek'), r = AU.autoDuel(ren, foe, 5, { log: true });
    for (const a of ren.skills) { assert.equal(a.breath, undefined); assert.ok(chargesOf(r.log, ren.id, a.id).length <= a.uses, `${a.id}: a cap per duel`); }
  } finally { AD.AUTO_BRUTE.breath = keep; }
  const ren = renOf(), quick = { ...ren, gfx: { ...ren.gfx, cd: 0.5 } }, foe = foeOf('marek');
  let seen = 0;
  for (const seed of [3, 11, 29, 41]) {
    const r = AU.autoDuel(quick, foe, seed, { log: true });
    for (const a of quick.skills) {
      const ts = chargesOf(r.log, quick.id, a.id); assert.deepEqual(waitsOk(ts, a, 0.5), [], `${a.id}: the waits × 0.5`);
      ts.forEach((t, k) => { if (k > 0 && k % a.uses === 0 && t - ts[k - 1] < a.breath - 1e-6) seen++; });
    }
  }
  assert.ok(seen >= 3, `a breath shorter than 30 s is reached: ${seen}`);
}));

test('the replay tells the breath (switch `regen = 0`): a resting skill has no use left and counts its seconds down, whole when it ends; a press on it is refused; the squares of a series', () => underBreath(() => {
  let rests = 0, whole = 0;
  for (const seed of [3, 11]) {
    const ren = renOf(), foe = foeOf('marek', 2), r = AU.autoDuel(ren, foe, seed, { log: true, trace: true }), rp = new AV.AutoReplay(r, { ren, marek: foe });
    const charges = Object.fromEntries(ren.skills.map((a) => [a.id, chargesOf(r.log, ren.id, a.id)]));
    for (let i = 0; i < 1e6 && !rp.over; i++) {
      rp.step(rp.D.dt);
      const t = rp.t;
      for (const s of rp.hud().slots) {
        const a = ren.skills.find((x) => x.id === s.id), ts = charges[s.id].filter((c) => t - c > 0.05 && t - c < 1e6), n = ts.length;
        if (charges[s.id].some((c) => Math.abs(t - c) <= 0.05)) continue;
        const resting = n > 0 && n % a.uses === 0 && t < ts[n - 1] + a.breath - 0.05, ended = n > 0 && n % a.uses === 0 && t > ts[n - 1] + a.breath + 0.05;
        if (resting) { assert.equal(s.left, 0, `${s.id} at ${t}: nothing left while it rests`); assert.ok(s.cool > 0 && !s.usable, `${s.id}: its seconds count down`); assert.equal(rp.onBreath(s.id), true); rests++; }
        else if (ended) { assert.equal(s.left, s.uses, `${s.id} at ${t}: whole again`); assert.equal(rp.onBreath(s.id), false); whole++; }
        else if (n % a.uses !== 0) assert.equal(s.left, s.uses - (n % a.uses), `${s.id} at ${t}: the squares of the series`);
      }
    }
  }
  assert.ok(rests > 100 && whole > 100, `both states reached: ${rests} resting frames, ${whole} whole again`);
  assert.match(src('src/arena/ArenaApp.ts'), /if \(!sk \|\| a\.onBreath\(sk\.id\)\) return false;/, 'a press on a resting skill is refused');
}));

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
  for (const foeId of ['marek', 'vessa', 'orla']) for (let seed = 1; seed <= 12; seed++) {
    const ren = renOf({ loadout: ['t1', 't2', 'd1', 's1'], tactic: { t1: 'never', t2: 'ready', d1: 'ready', s1: 'ready' } }), foe = foeOf(foeId, 1), r = AU.autoDuel(ren, foe, seed, { log: true, trace: true });
    const note = AN.boutNote(r, ren, foe, { day: 4, foe: foeId, kind: 'bout' });
    assert.ok(note.skills.every((s) => !('max' in s)), 'no total of uses');
    if (note.advice.k === 'unspent') { unspent++; assert.ok(note.t >= 45); assert.equal(note.skills.find((s) => s.id === note.advice.skill).used, 0); assert.equal(note.advice.n, undefined); }
  }
  assert.ok(unspent >= 3, `the advice is reached: ${unspent}`);
  assert.ok(!('max' in AN.sumNotes([])), 'no total in the rehearsal' + 's sum either');
});

test('the words, in both languages with the same slots: the breath said, no use that never comes back, the mode\'s lines', () => {
  const slots = (s) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const key of ['ui.sk.modeAuto', 'ui.sk.modeManual', 'ui.sk.modeTournament', 'ui.order.uses', 'ui.skill.uses', 'ui.skill.regen', 'note.uses', 'note.usesVoid', 'advice.unspent', 'tut.duel.start.body', 'tut.duel.start.handBody', 'tut.duel.hand.body', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(EN[key] && FRT[key], `${key} in both tables`); assert.equal(slots(EN[key]), slots(FRT[key]), `${key}: the same slots`);
  }
  for (const key of ['tut.duel.start.body', 'tut.duel.start.handBody', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(!/never comes back/.test(EN[key]) && /one at a time/.test(EN[key]), `${key}: no use that never comes back, the return one at a time said (NK-20)`);
    assert.ok(!/ne revient pas/.test(FRT[key]) && /un à un/.test(FRT[key]), `${key} (fr)`);
  }
  assert.match(EN['ui.order.uses'], /\{regen\}/); assert.ok(!/\{max\}/.test(EN['note.uses'] + EN['note.usesVoid'] + FRT['note.uses'] + FRT['note.usesVoid']));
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
