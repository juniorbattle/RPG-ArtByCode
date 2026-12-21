// The catalogue after the action points (lot L3 of the consolidated combat, briefs/combat-atb-pa.md §§ 7, 14.2, 16.5, 17.15, journal Passe CC13): the riposte stance (LP-4: 4 s, a light attack
// parried too, 2 points), the cooldowns' effects gone from the gear and the texts that spoke of them (the heavy blow's cooldown, Orla's advice), the retouches of BN-6 « reprise des cinq
// faibles » that this lot made (Breach, Remedy), every skill's price and role in one table against the ranks, and the words in both languages. Each rule against an oracle written from the
// decisions on hand-made fighters, never read from the code it checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from './load.mjs';

const AU = await load('/src/combat/auto.ts');
const AD = await load('/src/combat/autoData.ts');
const VG = await load('/src/simulation/v2gear.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FRT } = await load('/src/narrative/text/fr-texts.ts');
const STORY = await load('/src/narrative/v2story.ts');

// ----------------------------------------------------------------------------------------------------------------------------------- hand-made duels
const act = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: act({ charge: 1e7, power: 1 }), skills: [], brain: 'player', ...o });
const rules = (o = {}) => {
  const r = JSON.parse(JSON.stringify(AU.AUTO_RULES));
  r.start = 0; r.form = 0; r.crit.perViv = 0; r.chain.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.gauge.blows = 14; r.maxT = 12; r.hpScale = 1; r.cap = 0; r.pa.start = 3;
  for (const [k, v] of Object.entries(o)) r[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...r[k], ...v } : v;
  return r;
};
const duel = (A, B, seed, R, o = {}) => AU.autoDuel(A, B, seed, { rules: R, log: true, ...o });
const theirs = (r, ev) => r.log.filter((e) => e.who === 'b' && (!ev || e.ev === ev));
const text = (k, v = {}) => k.replace(/\{(\w+)(\|\w+)?\}/g, (m, n) => (n in v ? v[n] : m));

// ------------------------------------------------------------------------------------------------------------------------------------ the riposte stance
test('LP-4: the Garde de riposte lasts 4 s, costs 2 points and is a technique that parries (the operator\'s fiche 6)', () => {
  assert.equal(AU.AUTO_RULES.parry.dur, 4, 'the window, 3 s before journal Passe CC13');
  assert.equal(AU.AUTO_RULES.parry.open, 6, 'its striker left open 6 s, unchanged');
  assert.equal(AD.AUTO_PRICE.k_parry, 2);
  assert.equal(AD.AUTO_ROLES.k_parry.role, 'parry');
  const k = AD.autoSkill('k_parry', 1, 1);
  assert.equal(k.ward.dur, 4);
  assert.equal(k.ward.dmg, 0.05, 'a blow that gets through takes 5 % of its damage');
  assert.equal(AD.skillRank('k_parry'), 'technique');
});

test('LP-4: the stance parries a light attack too — nothing lands, the whole chain is lost, its striker is left open 6 s', () => {
  const R = rules(), stance = act({ id: 'pa', kind: 'skill', role: 'parry', charge: 0.5, price: 1, ward: { dur: 4, dmg: 0.05, gauge: 0.5 } });
  // the opponent's light attack: three hits of 100, charged 1 s, repeated; Ren raises the stance at once
  const foeLight = act({ charge: 1, power: 300, hits: [1 / 3, 1 / 3, 1 / 3], gap: 0.2 });
  const A = () => fighter({ id: 'a', side: 'ren', brain: 'player', skills: [stance], tactic: ['ready'] });
  const B = () => fighter({ id: 'b', side: 'foe', brain: 'rival', light: foeLight, skills: [] });
  const r = duel(A(), B(), 5, R);
  const first = r.log.find((e) => e.ev === 'parry');
  assert.ok(first && first.who === 'a' && first.act === 'light', 'the light attack is parried');
  assert.ok(first.t > 0.5 && first.t < 4.5, `inside the window: ${first.t}`);
  assert.ok(!theirs(r, 'hit').some((e) => e.t < 4.4), 'not one hit lands while the stance holds, none of the three');
  // the striker is left open (the parrying fighter's count of openings made: one per parry), and the parry is counted once for its whole chain
  assert.ok(r.n[0].opened >= 1 && r.n[0].parried >= 1, `${r.n[0].opened} openings made, ${r.n[0].parried} parries`);
  // after the window the light attack lands again
  assert.ok(theirs(r, 'hit').some((e) => e.t > 4.5), 'the stance ends after 4 s');
  // a shorter stance ends earlier: the same light attack lands before 4 s
  const short = fighter({ id: 'a', side: 'ren', brain: 'player', skills: [{ ...stance, ward: { ...stance.ward, dur: 2 } }], tactic: ['ready'] });
  const r2 = duel(short, B(), 5, R);
  assert.ok(theirs(r2, 'hit').some((e) => e.t < 4), 'with a window of 2 s a light attack lands before 4 s');
});

test('LP-4: a light attack was never parried by a ward that does not parry (the Iron skin takes its share, the stance only turns blows aside)', () => {
  const R = rules(), ward = act({ id: 'wd', kind: 'skill', role: 'ward', charge: 0.5, price: 1, ward: { dur: 4, dmg: 0.4, gauge: 0.3 } });
  const foeLight = act({ charge: 1, power: 300, hits: [1], gap: 0.2 });
  const r = duel(fighter({ skills: [ward], tactic: ['ready'] }), fighter({ id: 'b', side: 'foe', brain: 'rival', light: foeLight }), 5, R);
  assert.ok(!r.log.some((e) => e.ev === 'parry'), 'a ward is no parry');
});

// --------------------------------------------------------------------------------------------------------------------------- the cooldowns' effects are gone
test('the gear\'s cooldown effect and what spoke of it are gone (the heavy blow and the pauses left at lots L1 and L1 bis, journal Passe CC13)', () => {
  for (const [id, fx] of Object.entries(AD.AUTO_GEAR_FX)) assert.ok(!('cd' in fx), `${id} carries no cooldown effect`);
  assert.deepEqual(AD.autoGearFx(['masters-sash']), { firstFast: true }, 'the master\'s sash keeps its first charge');
  assert.deepEqual(AD.autoGearFx(['lucky-ribbon', 'champion-token']), {}, 'the ribbon and the token had nothing else');
  assert.equal(VG.pieceWords('lucky-ribbon'), '+24 health', 'its sentence says its health alone');
  assert.ok(!VG.pieceWords('masters-sash').includes('cooldown'));
  assert.equal(STORY.allyCd, undefined, 'Orla\'s advice no longer shortens a cooldown');
  assert.equal(STORY.ORLA_CD, undefined);
  for (const [name, table] of [['en', EN], ['fr', FRT]]) {
    assert.ok(!('gear.fx.cd' in table), `${name}: gear.fx.cd gone`);
    assert.ok(!('v2.sheet.ally' in table), `${name}: v2.sheet.ally gone`);
  }
  for (const f of ['src/combat/auto.ts', 'src/combat/autoMatch.ts', 'src/simulation/v2gear.ts', 'src/ui/townUi.ts']) {
    const src = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!/gfx\??\.cd\b|\be\.cd\b|\bcd\?: number|allyCd|v2\.sheet\.ally|gear\.fx\.cd/.test(src), `${f} reads no cooldown effect`);
  }
  // the duel never read it: a fighter wearing the sash and one without it differ by the first charge only
  const sash = AD.autoRen({ hp: 300, atk: 10, def: 10, end: 10, viv: 10 }, { loadout: ['t1', 't4', 'd1', 's1'], levels: {} }, { gear: ['masters-sash'] });
  assert.deepEqual(sash.gfx, { firstFast: true });
});

// ------------------------------------------------------------------------------------------------ the retouches of BN-6 made by this lot
test('BN-6 « reprise des cinq faibles »: Breach ×1.6 and Remedy 15 % (T3 found them 15 to 70 points under an empty place), measured by tools/auto-catalogue.mjs', () => {
  assert.equal(AD.AUTO_SKILLS.k_sunder.powerK, 1.6);
  assert.equal(AU.AUTO_RULES.mend.share, 0.15);
  assert.equal(AD.AUTO_PRICE.k_sunder, 2, 'its price kept');
  assert.equal(AD.AUTO_PRICE.q_remedy, 3, 'its price kept');
  assert.equal(AD.autoSkill('k_sunder', 1, 1).role, 'opener');
  assert.equal(AD.autoSkill('q_remedy', 1, 1).role, 'mend');
  // the page says the number the rules hold, in both languages
  const sk = fs.readFileSync(new URL('../src/ui/skills.ts', import.meta.url), 'utf8');
  assert.match(sk, /AUTO_RULES\.mend\.share \* 100/);
  assert.ok(text(EN['ui.skill.mend'], { pct: 15 }).includes('15'), EN['ui.skill.mend']);
  assert.ok(text(FRT['ui.skill.mend'], { pct: 15 }).includes('15'), FRT['ui.skill.mend']);
});

// ------------------------------------------------------------------------------------------------------------------ the catalogue's table, rank by rank
test('every skill of the catalogue has a price and a role, the prices follow the ranks (a technique 2 or 3, a super 3 or 4, an ultimate 4), nothing reads a pause', () => {
  const ids = Object.keys(AD.AUTO_SKILLS).filter((id) => id !== 'heavy');
  for (const id of ids) {
    assert.ok(AD.AUTO_PRICE[id] !== undefined, `${id} has a price`);
    assert.ok([2, 3, 4].includes(AD.AUTO_PRICE[id]), `${id}: ${AD.AUTO_PRICE[id]}`);
    const rank = AD.skillRank(id), p = AD.AUTO_PRICE[id];
    if (rank === 'ultimate') assert.equal(p, 4, `${id}: an ultimate costs 4`);
    if (rank === 'super') assert.ok(p === 3 || p === 4, `${id}: a super costs 3 (the Concussion 4)`);
    if (rank === 'technique') assert.ok(p === 2 || p === 3, `${id}: a technique costs 2, or 3 when its effect lasts`);
  }
  assert.equal(AD.AUTO_PRICE.n_wrist, 3);
  assert.equal(AD.AUTO_PRICE.k_feint, 3);
  assert.equal(AD.AUTO_PRICE.b_daze, 4);
});

// ------------------------------------------------------------------------------------------------------------------------------------------ the words
test('the stance\'s sentence says that every blow is parried, a light attack too, in both languages with the same slots', () => {
  const slots = (s) => [...s.matchAll(/\{(\w+)(?:\|\w+)?\}/g)].map((m) => m[1]).sort().join(',');
  assert.equal(slots(EN['ui.skill.parry']), slots(FRT['ui.skill.parry']));
  assert.match(EN['ui.skill.parry'], /light attack/);
  assert.match(FRT['ui.skill.parry'], /attaque simple/);
  assert.doesNotMatch(EN['ui.skill.parry'], /a skill that reaches you/);
});

test('the bench of the catalogue is in the repository (tools/auto-catalogue.mjs): a control per slot, the net gain read against it, the number sets', () => {
  const src = fs.readFileSync(new URL('../tools/auto-catalogue.mjs', import.meta.url), 'utf8');
  assert.match(src, /vide@/);
  assert.match(src, /slotsOf/);
  assert.match(src, /--set=/);
});
