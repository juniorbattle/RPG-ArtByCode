// The skills' combinations (journal Passes SC3 / SC4; the operator's sheet https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53, read back on 2026-12-07: CO-1 « Après une ultime ou une
// super », CO-2 « ×4 », CO-3 « Rien : au joueur de découvrir », CO-4 « Aussi ralenti ou désarmé », CO-5 « Un coup ôte au plus 40 % de la vie »). Each rule against an oracle written
// from the decisions, on hand-made fighters; then the game's own duels: no action over the cap, and the arena's mark against the lines it has played.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const AD = await load('/src/combat/autoData.ts'), AU = await load('/src/combat/auto.ts'), V = await load('/src/arena/autoView.ts');
const T = await load('/src/narrative/text/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const joined = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r?\n\s*(\*|\/\/)\s*/g, ' ');
const inFrench = (f) => { T.useLanguage('fr', FR); try { return f(); } finally { T.useLanguage('en'); } };

// hand-made fighters (tests/new-skills-sc2.test.mjs's)
const A = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const noHeavy = () => A({ id: 'heavy', kind: 'heavy', charge: 1e9, power: 1 });
const never = () => A({ charge: 1e7 });
const little = () => A({ charge: 0.5, power: 1 });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: little(), heavy: noHeavy(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', brain: 'rival', light: never(), ...o });
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 100; r.lightCharge = 1; r.hpScale = 1; r.chain = { perViv: 1, pmax: 1 }; r.clash = null; r.whiff = 0; for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
// the hand-made players choose as soon as a skill can be paid (the greedy decider): the patient plan that keeps points for a dear skill is tests/combat-pa.test.mjs's
const duel = (a, b, seed, rr, o = {}) => AU.autoDuel(a, b, seed, { rules: rr, log: true, trace: true, deciders: { player: AU.autoGreedy }, ...o });
const quick = (id, o = {}) => ({ ...AD.autoSkill(id, 1), charge: 0.5, price: 1, ...(AD.autoSkill(id, 1).boost ? {} : { power: 100, gauge: 0 }), ...o });
const plain = (id, o = {}) => A({ id, kind: 'skill', charge: 0.5, power: 1, price: 1, ...o });
const hitsOf = (r, who, act) => r.log.filter((e) => e.who === who && e.act === act && e.ev === 'hit');

test('the decisions: the sheet\'s words in the duel, the numbers they give, and CO-3 adding nothing', () => {
  const src = joined('src/combat/auto.ts');
  for (const w of ['https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53', '« Après une ultime ou une super »', '« ×4 »', '« Aussi ralenti ou désarmé »', '« Un coup ôte au plus 40 % de la vie »']) assert.ok(src.includes(w), w);
  assert.deepEqual([AU.AUTO_RULES.when.allin.mul, AU.AUTO_RULES.when.chain.mul, AU.AUTO_RULES.when.chain.win, AU.AUTO_RULES.when.burst.mul, AU.AUTO_RULES.when.burst.disarmed, AU.AUTO_RULES.cap], [4, 6, 15, 4.5, 12, 0.4]);
  // CO-1: « an ultimate or a super » by the game's own ranks (SK-1)
  assert.deepEqual([...AU.AUTO_BIG_ROLES].sort(), Object.keys(AD.RANK_OF_ROLE).filter((r) => AD.RANK_OF_ROLE[r] !== 'technique').sort());
  // CO-3 « Rien : au joueur de découvrir »: no page names which skill goes with which
  for (const k of Object.keys(EN)) assert.ok(!/goes with|va avec/i.test(`${EN[k]} ${FR[k] ?? ''}`) || !k.startsWith('ui.skill'), k);
});

test('CO-1 Follow-through (the operator\'s U-53): after a skill of three action points or more that struck, never after a cheaper one; the last skill to strike is the one read', () => {
  const sight = (o) => ({ at: 100, id: 'c_chain', dry: false, wardUntil: 0, hp: 0.9, foe: { hp: 0.5, gauge: 0, broken: false, statesUntil: 0, slowUntil: 0, disarmedUntil: 0 }, ...o });
  for (const price of [3, 4]) assert.equal(AU.autoWhen('chain', sight({ skillAt: 85, skillPrice: price })), true, `a skill of ${price} points`);
  for (const price of [0, 1, 2, undefined]) assert.equal(AU.autoWhen('chain', sight({ skillAt: 99, skillPrice: price })), false, `a skill of ${price} points`);
  assert.equal(AU.autoWhen('chain', sight({ skillAt: 84.9, skillPrice: 4 })), false, 'past 15 s');
  // the price is the written data of the skills: the ultimates (4) and the supers (3) are dear, a technique costs 2 unless it pauses long (3)
  assert.deepEqual(['t4', 'n_grace', 'b_rend', 'k_cry', 't1', 'c_counter'].map((id) => AD.AUTO_PRICE[id] >= AU.AUTO_RULES.when.chain.price), [true, true, true, true, false, false]);
  // in a duel: a dear skill, the follow-through at once, then it is the follow-through itself that struck last: no more bonus
  const big = plain('big', { charge: 1, role: 'breaker', price: 3 });
  const r = duel(fighter({ skills: [big, quick('c_chain', { price: 2 })], tactic: ['ready', 'ready'] }), dummy(), 1, rules({ maxT: 30, pa: { start: 3 } }));
  const mine = hitsOf(r, 'a', 'c_chain'); assert.ok(mine.length >= 4);
  for (const e of mine) {
    const last = r.log.slice(0, r.log.indexOf(e)).reverse().find((x) => x.who === 'a' && x.ev === 'hit' && x.act !== 'light');
    assert.equal(e.dmg, last?.act === 'big' && e.t - last.t <= 15 + 1e-9 ? 600 : 100, `at ${e.t}, the last skill ${last?.act}`);
  }
  assert.ok(mine.some((e) => e.dmg === 600) && mine.some((e) => e.dmg === 100));
});

test('CO-2 All In (the operator\'s U-53): ×4 when its blow takes the last action point', () => {
  const run = (start, seed = 4) => duel(fighter({ skills: [quick('c_allin', { price: 2 })], tactic: ['ready'] }), dummy(), seed, rules({ maxT: 20, pa: { start, hit: 0 } }));
  assert.deepEqual(hitsOf(run(2), 'a', 'c_allin').map((e) => e.dmg), [400], 'the last point: ×4');
  assert.deepEqual(hitsOf(run(3), 'a', 'c_allin').map((e) => e.dmg), [100], 'one left: ×1');
});

test('CO-4 Detonation: also on a slowed opponent, and 12 s after a disarm that lifted something; neither a sap nor an empty disarm', () => {
  const at = (skills, o = {}) => duel(fighter({ skills, tactic: skills.map(() => 'ready') }), dummy(o), 5, rules({ maxT: 40, pa: { start: 4 } })); // (a skill of four points goes once: the purse is four at most)
  // slowed: the War Cry's own length
  const slow = quick('k_cry', { price: 4 }), r = at([slow, quick('c_burst')]);
  const up = r.log.find((e) => e.ev === 'boost' && e.act === 'k_cry'); assert.ok(up);
  const mine = hitsOf(r, 'a', 'c_burst'); assert.ok(mine.some((e) => e.t > up.t + AU.AUTO_RULES.slow.dur));
  for (const e of mine) assert.equal(e.dmg, e.t >= up.t && e.t < up.t + AU.AUTO_RULES.slow.dur - 1e-9 ? 450 : 100, `at ${e.t}, slowed from ${up.t}`);
  assert.ok(mine.some((e) => e.dmg === 450));
  // disarmed: the opponent raises a protection, the disarm lifts it, 12 s
  const ward = A({ id: 'wd', kind: 'skill', charge: 0.2, price: 1, ward: { dur: 60, dmg: 1, gauge: 1 } });
  const d = at([quick('n_disarm', { charge: 2, price: 4, power: 1 }), quick('c_burst')], { skills: [ward], tactic: ['ready'] });
  const strip = d.log.find((e) => e.ev === 'strip'); assert.ok(strip, 'something lifted');
  const cut = hitsOf(d, 'a', 'c_burst'); assert.ok(cut.some((e) => e.t > strip.t + 12));
  for (const e of cut) assert.equal(e.dmg, e.t > strip.t - 1e-9 && e.t < strip.t + 12 - 1e-9 ? 450 : 100, `at ${e.t}, disarmed at ${strip.t}`);
  assert.ok(cut.some((e) => e.dmg === 450));
  // a disarm with nothing to lift, and a sap: nothing
  for (const id of ['n_disarm', 'n_wrist']) {
    const x = at([quick(id, { price: 4, power: 1 }), quick('c_burst')]);
    assert.ok(hitsOf(x, 'a', id).length === 1 && hitsOf(x, 'a', 'c_burst').every((e) => e.dmg === 100), id);
  }
});

test('CO-5: one action takes at most 40 % of its target\'s maximum health, its hits together, for every fighter, a thorns ward too', () => {
  // one blow, from either side
  const huge = (id, o = {}) => plain(id, { power: 1e6, ...o });
  const r = duel(fighter({ hp: 5000, skills: [huge('x')], tactic: ['ready'] }), dummy({ hp: 1000, skills: [huge('y', { charge: 2 })], tactic: ['ready'] }), 2, rules({ maxT: 10, pa: { hit: 0 } }));
  assert.deepEqual([hitsOf(r, 'a', 'x')[0].dmg, hitsOf(r, 'b', 'y')[0].dmg], [400, 2000]);
  // three hits of one action: together 40 %
  const many = duel(fighter({ skills: [huge('m', { hits: [1, 1, 1] })], tactic: ['ready'] }), dummy({ hp: 1000 }), 3, rules({ maxT: 4, pa: { hit: 0 } }));
  assert.deepEqual(hitsOf(many, 'a', 'm').map((e) => e.dmg), [400, 0, 0]);
  const small = duel(fighter({ skills: [plain('s', { power: 150, hits: [1, 1, 1] })], tactic: ['ready'] }), dummy({ hp: 1000 }), 3, rules({ maxT: 4, pa: { hit: 0 } }));
  assert.deepEqual(hitsOf(small, 'a', 's').map((e) => e.dmg), [150, 150, 100]);
  // the next action has its own 40 %
  const twice = duel(fighter({ skills: [huge('t')], tactic: ['ready'] }), dummy({ hp: 1000 }), 4, rules({ maxT: 6, pa: { start: 2, hit: 0 } }));
  assert.deepEqual(hitsOf(twice, 'a', 't').map((e) => e.dmg), [400, 400]);
  // a thorns ward sends back no more than 40 % of the striker
  const thorns = A({ id: 'th', kind: 'skill', role: 'thorns', charge: 0.2, price: 1, ward: { dur: 30, dmg: 1, gauge: 1 } });
  const t = duel(fighter({ hp: 500, skills: [huge('z', { charge: 2 })], tactic: ['ready'] }), dummy({ hp: 10000, skills: [thorns], tactic: ['ready'] }), 5, rules({ maxT: 6, pa: { hit: 0 } }));
  assert.deepEqual([hitsOf(t, 'a', 'z')[0].dmg, t.log.find((e) => e.ev === 'reflect').dmg], [4000, 200]);
  // the laboratory's switch: no cap
  const off = duel(fighter({ skills: [huge('x')], tactic: ['ready'] }), dummy({ hp: 1000 }), 2, rules({ maxT: 4, cap: 0, pa: { hit: 0 } }));
  assert.equal(off.log.find((e) => e.ev === 'hit' && e.act === 'x').hp, 0);
});

test('CO-5 in the game\'s duels: no action of either side ever takes more than 40 % of the other\'s health, on kits whose bonuses pile up', () => {
  const kits = [['c_chain', 't3', 'q_fury', 'k_focus'], ['c_first', 'c_chain', 'q_fury', 'k_focus'], ['t4', 'k_sunder', 'q_fury', 'k_focus'], ['c_burst', 'q_hex', 'q_fury', 'k_focus'], ['t1', 't4', 'd1', 's1']];
  let most = 0, actions = 0;
  for (const kit of kits) for (const foe of ['marek', 'vessa', 'cassius', 'rhosk']) for (let seed = 1; seed <= 8; seed++) {
    const d = V.sceneAutoDuel(foe, seed, { loadout: kit });
    const max = { [d.ren.id]: d.result.maxHp[0], [d.foe.id]: d.result.maxHp[1] }, sum = {};
    for (const e of d.result.log) {
      if (e.ev === 'charge') { sum[e.who] = 0; continue; }
      if (e.ev !== 'hit' && e.ev !== 'guarded') continue;
      const target = e.who === d.ren.id ? d.foe.id : d.ren.id;
      sum[e.who] = (sum[e.who] ?? 0) + e.dmg; actions++;
      most = Math.max(most, sum[e.who] / max[target]);
      assert.ok(sum[e.who] <= Math.round(0.4 * max[target]), `${kit} against ${foe}, seed ${seed}: ${e.act} at ${e.t}`);
    }
  }
  assert.ok(actions > 1000 && most > 0.39, `the cap is reached (${most})`);
});

test('the arena\'s mark: on the follow-through only after a skill of three points or more, on the detonation only on a state, a slowing or a disarming, read from the lines played', () => {
  const seen = { chain: 0, slow: 0, strip: 0 };
  const run = (kit, foe, seed) => {
    const d = V.sceneAutoDuel(foe, seed, { loadout: kit }), rp = new V.AutoReplay(d.result, { ren: d.ren, marek: d.foe });
    for (let i = 0; i < 6000 && !rp.over; i++) {
      for (let k = 0; k < 12; k++) rp.step();
      const m = rp.hud(); if (m.over) break;
      const played = d.result.log.slice(0, rp.i);
      for (const s of m.slots) {
        if (!s.met) continue;
        if (s.id === 'c_chain') {
          const last = [...played].reverse().find((e) => e.who === d.ren.id && (e.ev === 'hit' || e.ev === 'guarded') && e.act !== 'light' && e.act !== 'heavy');
          assert.ok(last && AD.AUTO_PRICE[last.act] >= AU.AUTO_RULES.when.chain.price && rp.t - last.t <= 15 + 1e-9, `${foe} ${seed}: marked after ${last?.act}`);
          assert.equal(s.met, 6); seen.chain++;
        }
        if (s.id === 'c_burst') {
          const states = (m.marek.states ?? []).length > 0;
          const slowed = played.some((e) => e.who === d.ren.id && e.ev === 'boost' && e.act === 'k_cry' && e.t + AU.AUTO_RULES.slow.dur > rp.t);
          const stripped = played.some((e) => e.who === d.ren.id && e.ev === 'strip' && e.t + 12 > rp.t);
          assert.ok(states || slowed || stripped, `${foe} ${seed}: marked with nothing on the opponent at ${rp.t}`);
          assert.equal(s.met, 4.5); if (!states && slowed) seen.slow++; if (!states && stripped) seen.strip++;
        }
      }
    }
  };
  for (const foe of ['marek', 'vessa', 'orla', 'cassius']) for (let seed = 1; seed <= 4; seed++) {
    run(['c_chain', 't4', 'c_burst', 'k_cry'], foe, seed);
    run(['c_burst', 't4', 'n_disarm', 'c_chain'], foe, seed);
  }
  assert.ok(seen.chain > 0 && seen.slow > 0 && seen.strip > 0, JSON.stringify(seen));
});

test('the words in both languages: when each counts, and the guide\'s sentence on the cap', () => {
  const k = { k: T.num(4.5), win: 12 };
  assert.equal(T.tx('ui.skill.whenBurst', k), '×4.5 on an opponent under a state, slowed, or disarmed in the last 12 s: another skill or a weapon has to set it up.');
  assert.equal(inFrench(() => T.tx('ui.skill.whenBurst', { k: T.num(4.5), win: 12 })), '×4,5 sur un adversaire sous un état, ralenti, ou désarmé depuis 12 s au plus : une autre compétence ou une arme doit le préparer.');
  assert.equal(inFrench(() => T.tx('ui.skill.whenChain', { k: 6, price: 3, win: 15 })), '×6 juste après une compétence de 3 points d’action ou plus qui a touché, depuis 15 s au plus.');
  for (const key of ['ui.skill.autoBurst', 'ui.skill.autoChain', 'scout.role.burst', 'scout.role.chain']) assert.ok(EN[key] && FR[key], key);
  assert.match(EN['tut.ch.duel.body'], /one action never takes more than \{cap\} %/);
  assert.match(FR['tut.ch.duel.body'], /une action n’ôte jamais plus de \{cap\}\s%/);
  assert.ok(fs.readFileSync(path.join(ROOT, 'src/ui/tutorial.ts'), 'utf8').includes('cap: pct(R.cap)'));
  assert.ok(fs.readFileSync(path.join(ROOT, 'src/ui/skills.ts'), 'utf8').includes('win: w.burst.disarmed'));
});
