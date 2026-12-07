// The stock of uses (the operator's NK-20, journal Passe SK6; his sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, `briefs/fiche-competences-sk5.html`, his answers word for word in
// briefs/combat-auto.md §§ 48.5 and 49): NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) », NK-21 « Raccourcir les
// durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) », NK-22 « Garder 15 s, comme mesuré ». What is proved here, in Node:
// - every skill of every fighter carries a stock, not a breath: its uses (2, 2, 3, 3, 4 by its level) come back one at a time, each one pace after the one before, the pace the series' average
//   pace (the gap × (uses − 1) + the 30 s of the breath, over the uses) × 1.3, the gap between two uses kept, no breath after the last; the rivals' skills too (SF-3); the delays of the gear and of
//   the advice scale it; against an oracle written from the script alone;
// - the laboratory's switch `regen = 0` gives the breath of SF-1 back (a series then 30 s, in place of the gap), still proved against its own oracle;
// - the arena's replay tells the stock: the uses left against the same oracle, a skill with none left counts the seconds to its next use down and refuses a press;
// - NK-21: the three spells last 12 s; NK-22: the Thorn Guard 15 s; the race refitted; the words, in both languages with the same slots, no breath said.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const AV = await load('/src/arena/autoView.ts');
const ST = await load('/src/combat/stats.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');
const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

const LV = { t1: 2, t2: 1, t3: 1, t4: 1, d1: 1, s1: 1, k_iron: 1, k_parry: 1, k_cry: 1, k_focus: 1, k_sunder: 1, k_feint: 1, heavy: 1 };
const READY = { t1: 'ready', t4: 'ready', d1: 'ready', s1: 'ready' };
const renOf = (o = {}) => AD.autoRen({ ...ST.REN_BASE, hp: 324, atk: 17, def: 15 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: LV, tactic: READY, ...o }, { weapon: 'imported-blade' });
const foeOf = (id, stage = 0) => AD.autoFoe(id, AD.autoRaceSheet(id, stage, 1), { stage });
const chargesOf = (log, who, id) => log.filter((e) => e.ev === 'charge' && e.who === who && e.act === id).map((e) => e.t);
const withRegen = (v, fn) => { const keep = AD.AUTO_BRUTE.regen; try { AD.AUTO_BRUTE.regen = v; return fn(); } finally { AD.AUTO_BRUTE.regen = keep; } };

/** the oracle: a skill's charge times against its stock and its gap. Each use spent comes back one pace after the one before it (or after its own time if the stock was whole);
 *  a use needs one in stock (spent − returned < uses) and the gap since the one before. Returns the faults and the return times. */
function stockOf(times, a, cd = 1) {
  const bad = [], back = [];
  times.forEach((t, k) => {
    const returned = back.filter((b) => b <= t + 1e-6).length;
    if (k - returned >= a.uses) bad.push(`${a.id}: charge ${k + 1} at ${t}: ${k - returned} spent of ${a.uses}`);
    if (k > 0 && a.cooldown && t < times[k - 1] + a.cooldown * cd - 1e-6) bad.push(`${a.id}: charge ${k + 1} at ${t} within the gap after ${times[k - 1]}`);
    back.push(Math.max(t, back.length ? back[back.length - 1] : t) + a.regen * cd);
  });
  return { bad, back };
}

test('NK-20: every skill of both fighters carries the stock — the pace is the series\' average × 1.3, no breath after the last (SF-1 and SF-2 replaced, SF-3 kept)', () => {
  assert.equal(AD.AUTO_BRUTE.regen, 1.3, 'NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes »');
  assert.deepEqual([...AD.AUTO_BRUTE.uses], [2, 2, 3, 3, 4], 'the uses by level are SF-1\'s');
  assert.equal(AD.AUTO_BRUTE.breath, 30, 'the 30 s the pace is read from (SF-2)');
  const check = (a, who) => {
    assert.equal(a.breath, undefined, `${who} ${a.id}: no breath after the last use`);
    const want = 1.3 * (a.cooldown * (a.uses - 1) + 30) / a.uses;
    assert.ok(Math.abs(a.regen - want) < 1e-9, `${who} ${a.id}: its pace ${a.regen} is ${want}`);
  };
  for (const foeId of ['marek', 'vessa', 'rhosk', 'ilse', 'tobin']) for (const stage of [0, 2]) { for (const a of renOf().skills) check(a, 'Ren'); for (const a of foeOf(foeId, stage).skills) check(a, foeId); }
  // three examples written out: a medium skill at level 1 (2 uses, a 16 s gap), at level 3 (3 uses), a long one at level 5 (4 uses, a 28 s gap)
  const lng = (lv) => AD.autoSkill('s1', lv);
  assert.ok(Math.abs(AD.autoSkill('d1', 1).regen - 29.9) < 1e-9 && AD.autoSkill('d1', 3).uses === 3 && Math.abs(AD.autoSkill('d1', 3).regen - (16 * 2 + 30) / 3 * 1.3) < 1e-9, 'a medium skill: 29.9 s at level 1 (2 uses), 26.87 s at level 3 (3 uses)');
  assert.ok(lng(1).uses === 2 && lng(5).uses === 4 && Math.abs(lng(5).regen - 37.05) < 1e-9, 'a long one at level 5: 37.05 s');
});

test('NK-20: the script against the stock oracle — a use needs one in stock and the gap, a use comes back one pace after the one before; every skill of both fighters, the gear\'s delay scaling it', () => {
  let beyond = 0, partial = 0, rivalBeyond = 0;
  for (const foeId of ['marek', 'vessa', 'rhosk', 'ilse']) for (const seed of [3, 11, 29]) for (const stage of [0, 2]) {
    const ren = renOf(), foe = foeOf(foeId, stage), r = AU.autoDuel(ren, foe, seed, { log: true });
    for (const a of ren.skills) {
      const ts = chargesOf(r.log, ren.id, a.id), { bad, back } = stockOf(ts, a); assert.deepEqual(bad, [], `${foeId} ${seed}`);
      if (ts.length > a.uses) beyond++;
      // a use at a time when some are back and the stock is still not whole: the point of the rule
      ts.forEach((t, k) => { const ret = back.slice(0, k).filter((b) => b <= t + 1e-6).length; if (ret >= 1 && k - ret >= 1) partial++; });
    }
    for (const a of foe.skills) { const ts = chargesOf(r.log, foe.id, a.id); assert.deepEqual(stockOf(ts, a).bad, [], `${foeId} ${a.id}`); if (ts.length > a.uses) rivalBeyond++; }
  }
  assert.ok(beyond >= 10, `uses beyond a series' count: ${beyond}`);
  assert.ok(partial >= 5, `a use taken while the stock was partly back: ${partial}`);
  assert.ok(rivalBeyond >= 3, `and the rivals': ${rivalBeyond}`);
  const ren = renOf(), quick = { ...ren, gfx: { ...ren.gfx, cd: 0.5 } }, foe = foeOf('marek');
  for (const seed of [3, 11, 29, 41]) {
    const r = AU.autoDuel(quick, foe, seed, { log: true });
    for (const a of quick.skills) assert.deepEqual(stockOf(chargesOf(r.log, quick.id, a.id), a, 0.5).bad, [], `${a.id}: the pace and the gap × 0.5`);
  }
});

test('the laboratory\'s switch: regen 0 gives the breath of SF-1 back (a series, then 30 s in place of the gap) and breath 0 under it the cap per duel', () => {
  withRegen(0, () => {
    for (const seed of [3, 11, 29]) {
      const ren = renOf(), foe = foeOf('marek', 2), r = AU.autoDuel(ren, foe, seed, { log: true });
      for (const a of ren.skills) {
        assert.equal(a.breath, 30); assert.equal(a.regen, undefined);
        const ts = chargesOf(r.log, ren.id, a.id), bad = [];
        ts.forEach((t, k) => { if (k === 0) return; const need = k % a.uses === 0 ? a.breath : a.cooldown; if (t < ts[k - 1] + need - 1e-6) bad.push(`${a.id} ${k}`); });
        assert.deepEqual(bad, []);
      }
    }
  });
});

test('the replay tells the stock: the uses left against the oracle, a skill with none left counts the seconds to its next use down and refuses a press', () => {
  let empty = 0, partial = 0, full = 0;
  for (const seed of [3, 11]) {
    const ren = renOf(), foe = foeOf('marek', 2), r = AU.autoDuel(ren, foe, seed, { log: true, trace: true }), rp = new AV.AutoReplay(r, { ren, marek: foe });
    const charges = Object.fromEntries(ren.skills.map((a) => [a.id, chargesOf(r.log, ren.id, a.id)]));
    for (let i = 0; i < 1e6 && !rp.over; i++) {
      rp.step(rp.D.dt);
      const t = rp.t;
      for (const s of rp.hud().slots) {
        const a = ren.skills.find((x) => x.id === s.id), all = charges[s.id];
        if (all.some((c) => Math.abs(t - c) <= 0.05)) continue;
        const ts = all.filter((c) => c < t - 0.05), { back } = stockOf(ts, a);
        if (back.some((b) => Math.abs(t - b) <= 0.05)) continue;
        const left = Math.max(0, a.uses - (ts.length - back.filter((b) => b <= t).length));
        assert.equal(s.left, left, `${s.id} at ${t}: its uses left`);
        if (left === 0) { assert.ok(s.cool > 0 && !s.usable, `${s.id} at ${t}: none left, its seconds count down`); assert.equal(rp.onBreath(s.id), true); empty++; }
        else { assert.equal(s.usable, true, `${s.id} at ${t}`); assert.equal(rp.onBreath(s.id), false); if (left < a.uses) partial++; else full++; }
      }
    }
  }
  assert.ok(empty > 100 && partial > 100 && full > 100, `the three states reached: ${empty} empty, ${partial} partly back, ${full} whole`);
  assert.match(src('src/arena/ArenaApp.ts'), /if \(!sk \|\| a\.onBreath\(sk\.id\)\) return false;/, 'a press on a skill with none left is refused');
});

test('NK-21 and NK-22: the three spells last 12 s, the Hex ×3 and the Numbing Touch ×2 so that they stay alive; the Thorn Guard stays at 15 s', () => {
  const len = (id) => AD.autoEffectLen(AD.autoSkill(id, 1));
  assert.deepEqual([len('q_dust'), len('q_hex'), len('q_palsy')], [12, 12, 12], 'NK-21: no spell over 12 s');
  const S = AD.AUTO_SKILL_STATES;
  assert.deepEqual([S.q_hex.mul, S.q_palsy.mul, S.q_dust.mul], [3, 2, 1.4], 'the strengths of NK-23 « Monter la force : Maléfice −75 %, Toucher 60 % », the Powder as it was');
  assert.equal(len('q_thorns'), 15, 'NK-22 « Garder 15 s, comme mesuré »');
});

test('the race refitted for the stock (PB-3, the planner at 50 %: tools/auto-lab.mjs fit)', () => {
  assert.equal(AD.AUTO_BRUTE.usePower, 0.66);
  assert.deepEqual([...AD.AUTO_RACE.pool], [1, 1.075, 1.15], 'the pool\'s slope is SL1-1\'s');
  assert.deepEqual(AD.AUTO_RACE.stage, { 1: 1.623, 2: 2.281 });
  assert.deepEqual(AD.AUTO_RACE.norm, { vessa: 1.047, tobin: 1.182, cassius: 1.039, orla: 0.824, ilse: 0.808, marek: 0.723, rhosk: 1.112 });
});

test('the figures the pages read and the words, in both languages with the same slots: the stock said, no breath', () => {
  assert.match(src('src/simulation/preview.ts'), /regenS: \+\(\(a\.regen \?\? 0\)/, 'the figures carry the pace');
  const slots = (s) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join();
  for (const key of ['ui.order.uses', 'ui.skill.uses', 'ui.skill.regen', 'tut.duel.start.body', 'tut.duel.hand.body', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.ok(EN[key] && FRT[key], `${key} in both tables`); assert.equal(slots(EN[key]), slots(FRT[key]), `${key}: the same slots`);
  }
  assert.equal(EN['ui.skill.breath'], undefined); assert.equal(FRT['ui.skill.breath'], undefined);
  assert.match(EN['ui.order.uses'], /\{regen\}/); assert.ok(!/\{breath\}/.test(EN['ui.order.uses'] + FRT['ui.order.uses']));
  for (const key of ['tut.duel.start.body', 'train.s2.body', 'tut.ch.duel.body']) {
    assert.match(EN[key], /comes? back by itself, one at a time/, `${key}`); assert.ok(!/takes a breath/.test(EN[key]), `${key}: no breath`);
    assert.match(FRT[key], /revient de lui-même, un à un/, `${key} (fr)`); assert.ok(!/reprend son souffle/.test(FRT[key]), `${key} (fr): no breath`);
  }
  assert.match(EN['tut.duel.hand.body'], /no use left cannot be pressed/); assert.match(FRT['tut.duel.hand.body'], /sans usage restant ne peut pas être lancée/);
});
