// The critical hit and the hand alone (lot L1 bis of the consolidated combat, briefs/combat-atb-pa.md §§ 4.4, 8.1 to 8.4, journal Passe CC11): each rule against an oracle written from the decisions,
// on hand-made fighters and on the game's own duels, never read from the code it checks. The heavy blow is gone; a light attack that lands may be critical (1.5 % a point of Speed, ×2.5 the damage,
// two blows on the break gauge), never a skill, never a blow guarded, dodged or missed; a K.O. by an ultimate wounds (RC-2); the player has no automatic mode, no plan, no « Skip ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const ST = await load('/src/combat/stats.ts');
const AM = await load('/src/combat/autoMatch.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');

const act = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: act(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', light: act({ charge: 1e7, power: 1 }), brain: 'rival', ...o });
const rules = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 200; r.hpScale = 1; r.cap = 0; for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
const duel = (A, B, seed, R, o = {}) => AU.autoDuel(A, B, seed, { rules: R, log: true, ...o });
const lights = (r, who = 'a') => r.log.filter((e) => e.who === who && e.act === 'light' && ['hit', 'guarded', 'dodged'].includes(e.ev));
const hitsOf = (A, seeds, R) => seeds.flatMap((s) => lights(duel(A, dummy(), s, R)).filter((e) => e.ev === 'hit'));

test('the decisions: 0.75 % a point of Speed (1.5 % before VIV-1), ×2.5 the damage, two blows on the gauge; the heavy blow is gone, its weight shared out so that the mean damage is unchanged', () => {
  assert.deepEqual([AU.AUTO_RULES.crit.perViv, AU.AUTO_RULES.crit.mul, AU.AUTO_RULES.crit.gauge], [0.0075, 2.5, 2]);
  // at Speed 10 the chance is 7.5 % (VIV-1, journal Passe CC23: per point half of before): the mean of a hit is 1 + 0.075 × 1.5 = 1.1125 times a plain one, and the light attack's power is its former weight divided by it (§ 4.4)
  assert.ok(Math.abs(AD.CRIT_MEAN - (1 + 0.075 * 1.5)) < 1e-12);
  assert.ok(Math.abs(AD.CRIT_MEAN - 1.1125) < 1e-12);
  assert.ok(Math.abs(AD.AUTO_LIGHT.power * AD.CRIT_MEAN - ST.POWER.light * AD.AUTO_WEIGHT.light) < 1e-9, "the light attack\'s power is its former weight divided by the mean of a hit");
  assert.ok(!('heavy' in AD.AUTO_WEIGHT) && !('autoHeavy' in AD) && !('AUTO_COOLDOWN' in AD), 'no heavy blow weight, builder or cooldown in the data');
  const ren = AD.autoRen({ ...ST.REN_BASE }, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 3, t4: 5, d1: 2, s1: 4 } });
  assert.ok(!('heavy' in ren) && !('tactic' in ren), 'Ren has no heavy blow and no plan of his own');
  for (const id of Object.keys(AD.AUTO_FOES)) { const f = AD.autoFoe(id, ST.RIVAL_SHEETS[id] ? AD.autoRaceSheet(id, 0, 1, {}) : undefined, { stage: 0 }); assert.ok(!('heavy' in f), `${id}: no heavy blow`); }
});

test('the chance is 0.75 % a point of Speed of a light hit that lands: 7.5 % at Speed 10, 3 % at 4, 0 at 0, 100 % at the most (the frequency over 12 duels)', () => {
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  for (const [viv, p] of [[10, 0.075], [4, 0.03], [20, 0.15]]) {
    const hits = hitsOf(fighter({ viv }), seeds, rules());
    assert.ok(hits.length > 800, `${viv}: ${hits.length} hits`);
    const f = hits.filter((e) => e.crit).length / hits.length, sd = Math.sqrt(p * (1 - p) / hits.length);
    assert.ok(Math.abs(f - p) < 5 * sd, `Speed ${viv}: ${f.toFixed(3)} against ${p}`);
  }
  assert.equal(hitsOf(fighter({ viv: 0 }), [1, 2], rules()).filter((e) => e.crit).length, 0);
});

test('a critical hit deals ×2.5 and two blows on the gauge, gives its point like any hit; a plain one is the same blow without them', () => {
  const R = rules({ maxT: 150 });
  R.gauge.blows = 200;
  const A = fighter({ light: act({ gauge: 1 }) }), r = duel(A, dummy(), 7, R, { trace: true });
  const hits = lights(r).filter((e) => e.ev === 'hit');
  const plain = hits.filter((e) => !e.crit), crits = hits.filter((e) => e.crit);
  assert.ok(plain.length > 20 && crits.length > 3, `${plain.length} plain, ${crits.length} critical`);
  const base = plain[0].dmg;
  assert.ok(plain.every((e) => Math.abs(e.dmg - base) <= 1));
  for (const e of crits) assert.ok(Math.abs(e.dmg - 2.5 * base) <= 2, `a critical hit ${e.dmg} against 2.5 × ${base}`);
  // the gauge: a plain hit adds x, a critical hit 2x (the gauge after each blow is written on its line)
  const gs = hits.map((e) => e.g), inc = gs.map((g, i) => (i ? g - gs[i - 1] : g));
  const unit = inc[hits.findIndex((e) => !e.crit)];
  hits.forEach((e, i) => { if (i > 0) assert.ok(Math.abs(inc[i] - unit * (e.crit ? 2 : 1)) < 1e-6 * Math.max(1, unit), `hit ${i}: ${inc[i]} against ${unit} × ${e.crit ? 2 : 1}`); });
  // its point of action: one, as any light hit does (up to the cap)
  let pa = 1;
  for (const e of hits) { pa = Math.min(4, pa + 1); assert.equal(e.pa, pa); }
});

test('only a light hit that lands: a blow dodged or guarded is never critical, a skill never is, a critical hit never takes more than the cap', () => {
  const dodge = duel(fighter(), dummy(), 5, rules({ maxT: 30, react: { dodge: 1 } }));
  assert.ok(lights(dodge).length > 10 && lights(dodge).every((e) => e.ev === 'dodged' && !e.crit));
  const guard = duel(fighter(), dummy(), 5, rules({ maxT: 30, react: { guard: 1, cap: 1 } }));
  assert.ok(lights(guard).length > 10 && lights(guard).every((e) => e.ev === 'guarded' && !e.crit));
  const sk = act({ id: 'sk', kind: 'skill', charge: 0.4, power: 100, price: 0 });
  const r = duel(fighter({ light: act({ charge: 1e7 }), skills: [sk], tactic: ['ready'] }), dummy(), 3, rules({ maxT: 60 }));
  const hits = r.log.filter((e) => e.act === 'sk' && e.ev === 'hit');
  assert.ok(hits.length > 30 && hits.every((e) => !e.crit), 'a skill that lands is never critical');
  // the cap of one action (CO-5: 40 % of the target's health) holds on a critical hit: a target of 150 health takes at most 60 from a blow that would deal 250
  const cap = duel(fighter({ light: act({ power: 100 }) }), dummy({ hp: 150 }), 4, rules({ maxT: 60, cap: 0.4 }));
  const crit = lights(cap).filter((e) => e.crit);
  for (const e of lights(cap).filter((x) => x.ev === 'hit')) assert.ok(e.dmg <= 0.4 * 150 + 1e-9, `${e.dmg} over the cap`);
  assert.ok(crit.length === 0 || crit.every((e) => e.dmg <= 60 + 1e-9));
});

test('the finisher: a K.O. by an ultimate says « ultimate », a light attack « light », a skill « skill » (RC-2 reads it)', () => {
  const ult = act({ id: 'ult', kind: 'skill', role: 'exploit', charge: 0.4, power: 1e5, price: 0 });
  const r = duel(fighter({ light: act({ charge: 1e7 }), skills: [ult], tactic: ['ready'] }), dummy({ hp: 100 }), 3, rules({ maxT: 20 }));
  assert.equal(r.finisher, 'ultimate');
  const l = duel(fighter({ light: act({ power: 1e5 }) }), dummy({ hp: 100 }), 3, rules({ maxT: 20 }));
  assert.equal(l.finisher, 'light');
  const tech = act({ id: 'tk', kind: 'skill', role: 'punish', charge: 0.4, power: 1e5, price: 0 });
  const s = duel(fighter({ light: act({ charge: 1e7 }), skills: [tech], tactic: ['ready'] }), dummy({ hp: 100 }), 3, rules({ maxT: 20 }));
  assert.equal(s.finisher, 'skill');
});

test('the hand alone: the plan, the mode and the plans kept for a rival of an older save are ignored; every fight of the player\'s is a hand fight', () => {
  const kit = { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: 3, t4: 5, d1: 2, s1: 4 }, order: ['t1', 'd1', 't4', 's1'], tactic: { t1: 'ready' }, mode: 'manual', plans: { marek: { order: ['s1', 't1', 'd1', 't4'], tactic: { s1: 'never' } } } };
  const k = AD.autoKitFor(kit, 'marek');
  assert.ok(!('tactic' in k) && !('mode' in k) && !('plans' in k));
  assert.deepEqual(k.order, kit.order, 'the order of the four stays the general one');
  const ren = AD.autoRen({ ...ST.REN_BASE }, kit);
  assert.ok(!('tactic' in ren));
  assert.deepEqual(ren.skills.map((s) => s.id), AD.autoRen({ ...ST.REN_BASE }, { loadout: kit.loadout, levels: kit.levels, order: kit.order }).skills.map((s) => s.id));
  assert.ok(!('handIn' in AM), 'no `handIn`: the hand is every fight of the player\'s');
});

test('the words: the critical row, the greedy style and the guide\'s slots in both languages; nothing of the heavy blow, the computer or the skip left in the duel\'s texts', () => {
  for (const [T, name] of [[EN, 'EN'], [FRT, 'FR']]) {
    for (const k of ['auto.sheet.critRow', 'auto.style.greedy']) assert.ok(T[k], `${name}: ${k}`);
    for (const k of ['auto.sheet.heavyRow', 'auto.style.heavy', 'v2.tactic.label', 'v2.mode.label', 'ui.sk.computer', 'ui.sk.takeBack', 'ui.skill.autoWard', 'v2.arena.byComputer']) assert.ok(!(k in T), `${name}: ${k} is gone`);
    // (the critical hit's sentence moved to its own chapter with the points and the answers, journal Passe CC25, L5-11)
    const g = T['tut.ch.react.body'], gd = T['tut.ch.duel.body'];
    assert.ok(g.includes('{crit}') && g.includes('{cmul}') && !g.includes('{cool}'), `${name}: the guide's critical hit slots, no cooldown`);
    assert.ok(!/Skip the bout|Passer le combat|heavy blow|coup puissant/.test(g + gd), `${name}: no skip and no heavy blow in the guide's duel`);
    for (const k of ['tut.duel.hand.body', 'tut.duel.speed.handBody', 'tut.duel.start.handBody']) assert.ok(!/Skip|Passer|heavy blow|coup puissant/.test(T[k]), `${name}: ${k}`);
  }
  assert.equal(EN['auto.sheet.critRow'], 'Critical hit chance'); assert.equal(FRT['auto.sheet.critRow'], 'Chance de coup critique');
});

test('the hand alone in the duel\'s HUD: a bout by hand has no « Skip » control and the controls update never reaches for it (a browser proof found it throwing every frame)', async () => {
  const fs = await import('node:fs');
  const hud = fs.readFileSync(new URL('../src/arena/AutoHud.ts', import.meta.url), 'utf8');
  assert.ok(/for \(const id of \['speed', 'skip', 'pause'\]\) \{ const c = this\.btn\.get\(id\); if \(c\) this\.cls\(`on\$\{id\}`, c, 'on', !over\); \}/.test(hud), 'each control looked up, the missing one passed over');
  assert.ok(hud.includes("${this.hand ? '' : btn('skip', t.skipBtn)}"), 'the pause\'s « Skip the bout » only for a replay that is not by hand');
  assert.ok(!/skipWhatHand/.test(hud), 'no line of the computer finishing a bout by hand');
  const arena = fs.readFileSync(new URL('../src/arena/ArenaApp.ts', import.meta.url), 'utf8');
  assert.ok(arena.includes("if (!this.auto.fighters.ren.hand) this.skipBout(from === 'hud')"), 'a confirmed « Skip » does nothing in a bout by hand');
});
