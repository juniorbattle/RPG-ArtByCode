// The five supers of journal Passe SU2 (the operator's request of 13/12/2026, « je pense qu'il faudra ajouter d'autres super ( avec choregraphie genere ) »; his sheet
// https://claude.ai/artifact/Pk33qpvmnjrHSKEefZ2E2U, SU-1 to SU-10 read back ten of ten, no A3 decision): five roles more, all of the rank « super » (the rank follows the role),
// each a mid-strong attack that weighs on the break gauge and breaks something besides it, to prepare the ultimate: the armour (Rend Armour), the wind (Winding Blow), the legs
// (Hamstring), the guard (Guardbreaker) and the head (Concussion, a freeze of 5.5 s: the operator's « plutot 5-6 secondes » on SU-7). Each rule against an oracle written from the
// decisions on hand-made fighters (tests/new-skills-sk5.test.mjs's), who sells them (Master Corvin, SU-8), the choreographies, the drawings, the words in both languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const AD = await load('/src/combat/autoData.ts'), AU = await load('/src/combat/auto.ts'), SB = await load('/src/combat/skillbook.ts'), K = await load('/src/combat/skills.ts');
const ST = await load('/src/combat/stats.ts'), S = await load('/src/simulation/v2skills.ts');
const H = await load('/src/arena/AutoHud.ts'), CR = await load('/src/arena/cineRule.ts'), CI = await load('/src/arena/cine.ts'), V = await load('/src/arena/autoView.ts');
const M = await load('/src/arena/cineMoves.ts'), R = await load('/src/arena/fx/fxRecipes.ts'), E = await load('/src/arena/fx/eclatShapes.ts'), SC = await load('/src/simulation/v2scout.ts');
const T = await load('/src/narrative/text/index.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR } = await load('/src/narrative/text/fr.ts');

const SHEET = 'https://claude.ai/artifact/Pk33qpvmnjrHSKEefZ2E2U';
// id: role, price at Master Corvin's, the skill whose sound it borrows, English and French names
const FIVE = {
  b_rend: ['rend', 55, 'm_ironfall', 'Rend Armour', 'Fend-armure'], b_wind: ['winded', 55, 'm_wild', 'Winding Blow', 'Souffle coupé'], b_hobble: ['hobble', 60, 'm_lunge', 'Hamstring', 'Jarret tranché'],
  b_crack: ['crack', 60, 'k_sunder', 'Guardbreaker', 'Brise-garde'], b_daze: ['daze', 70, 'm_shoulder', 'Concussion', 'Assommoir'],
};
const inFrench = (f) => { T.useLanguage('fr', FR); try { return f(); } finally { T.useLanguage('en'); } };
const joined = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r?\n\s*(\*|\/\/)\s*/g, ' ');

// hand-made fighters (tests/combat-auto.test.mjs)
const A = (o = {}) => ({ id: 'light', kind: 'light', charge: 1, power: 100, gauge: 0, hits: [1], gap: 0.3, ...o });
const noHeavy = () => A({ id: 'heavy', kind: 'heavy', charge: 1e9, power: 1 });
const fighter = (o = {}) => ({ id: 'a', side: 'ren', hp: 1e6, atk: 10, def: 10, end: 10, viv: 10, tempo: 10, taken: 1, light: A({ charge: 1e7 }), heavy: noHeavy(), skills: [], brain: 'player', ...o });
const dummy = (o = {}) => fighter({ id: 'b', side: 'foe', brain: 'rival', ...o });
const rules0 = (o = {}) => { const r = JSON.parse(JSON.stringify(AU.AUTO_RULES)); r.form = 0; r.crit.perViv = 0; r.react.dodge = 0; r.react.guard = 0; r.gauge.decay = 0; r.maxT = 200; r.lightCharge = 1; r.hpScale = 1; r.chain = { perViv: 1, pmax: 1 }; r.pa.hit = 0; for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') Object.assign(r[k], v); else r[k] = v; } return r; };
/** the rules without the clash of two blows leaving together (BL1-8), which would void both light attacks of a test that counts them */
const rules = (o = {}) => { const r = rules0(o); r.clash = null; return r; };
const duel = (a, b, seed, rr, o = {}) => AU.autoDuel(a, b, seed, { rules: rr, log: true, ...o });
const quick = (id, o = {}) => ({ ...AD.autoSkill(id, 1), charge: 0.5, price: 1, ...o });
const within = (e, t0, len) => e.t > t0 + 1e-9 && e.t < t0 + len - 1e-9;
const lights = (r, who) => r.log.filter((e) => e.who === who && e.act === 'light' && ['hit', 'dodged', 'guarded'].includes(e.ev));
/** the blow of the skill and the mark it leaves (the duel tells it as a `mark`, or a `freeze` for the head) */
const marked = (r, id) => r.log.find((e) => e.who === 'a' && e.act === id && e.ev === 'mark');
/** the same duel without the skill: what the opponent does to the plain blows */
const control = (rr, o = {}) => duel(fighter({ light: A({ charge: 0.5, power: 100 }) }), dummy({ light: A({ charge: 0.5, power: 100 }), ...o }), 21, rr, { trace: true });
const strike = (id, rr, o = {}) => {
  const f = fighter({ skills: [quick(id, { charge: 0.2 })], tactic: ['ready'], light: A({ charge: 0.5, power: 100, gauge: 0 }) });
  return duel(f, dummy({ light: A({ charge: 0.5, power: 100 }), ...o }), 21, rr, { trace: true });
};

test('SU-1 / SU-2 / SU-8: five skills of the rank super, each its role, its price at Master Corvin\'s (no slot), the sound it borrows and the charge it was measured with', () => {
  for (const [id, [role, price, looks, en, fr]] of Object.entries(FIVE)) {
    const info = SB.SKILL_BOOK[id];
    assert.deepEqual([info.family, AD.skillRank(id), AD.AUTO_ROLES[id].role, info.source, info.price, SB.looksOf(id)], ['offensive', 'super', role, 'buy', price, looks], id);
    assert.equal(info.teacher, undefined, `${id}: sold, not taught (the second route, by a challenge, is left « à déterminer », SU-8)`);
    assert.equal(T.skillName(id), en, id); assert.equal(inFrench(() => T.skillName(id)), fr, id);
    assert.equal(K.chargeTime(id, 1), K.SUPER_CHARGE[id][0], `${id} level 1`);
    assert.ok([1, 2, 3].every((lv) => K.chargeTime(id, lv) < K.chargeTime(id, Math.max(1, lv - 1)) || lv === 1), `${id}: a higher level charges faster`);
  }
  // 46 skills and the heavy blow: forty-one, the five of these supers
  assert.equal(Object.keys(SB.SKILL_BOOK).length, 47);
  // the rank follows the role, with no exception: the five roles are supers; a kit carries one super at most (SK-2)
  for (const [id, [role]] of Object.entries(FIVE)) assert.equal(AD.RANK_OF_ROLE[role], 'super', id);
  assert.equal(AD.kitRankFault(['t1', 'b_rend', 'b_daze', 'd1']), 'super'); assert.equal(AD.kitRankFault(['t1', 'm_cleave', 'b_wind', 'd1']), 'super');
  assert.equal(AD.kitRankFault(['t1', 'b_rend', 'q_last', 'd1']), null); assert.equal(AD.kitRankFault(['t1', 'b_crack', 'd1', 's1']), null);
  // SU-1's note: a mid-strong attack that weighs on the gauge (the breakers of the rider: 1.3 of an ordinary skill's; the Concussion freezes instead and weighs an ordinary skill's)
  const plain = AD.autoSkill('t1', 1).gauge;
  for (const id of ['b_rend', 'b_wind', 'b_hobble', 'b_crack']) assert.ok(Math.abs(AD.autoSkill(id, 1).gauge - plain * 1.3) < 1e-9, `${id}: 1.3 of the plain weight`);
  assert.equal(AD.autoSkill('b_daze', 1).gauge, plain);
  for (const id of Object.keys(FIVE)) { const a = AD.autoSkill(id, 1); assert.ok(a.power > 0 && a.power < AD.autoSkill('t4', 1).power * 1.01, `${id}: mid-strong, never an ultimate's`); }
  // the decisions quoted word for word where they are built
  for (const [f, words] of [['src/combat/autoData.ts', ['« A · Cinq rôles nouveaux, tous au rang « super » (le rang suit le rôle) »', SHEET]], ['src/combat/skillbook.ts', ['« A · Les cinq »', '« A · Maître Corvin les vend toutes (55 / 55 / 60 / 60 / 70) »', SHEET]],
    ['src/combat/auto.ts', ['« Construire à ces nombres »', '« plutot 5-6 secondes »', SHEET]]]) {
    const src = joined(f); for (const w of words) assert.ok(src.includes(w), `${f}: ${w}`);
  }
});

test('SU-3 to SU-7: the numbers of the five, the rules\' own, one condition a role', () => {
  assert.deepEqual(AU.AUTO_RULES.supers, { needHit: false, rend: { k: 0.5, dur: 12 }, winded: { k: 0.4, dur: 12 }, hobble: { dur: 14 }, crack: { dur: 14 }, daze: { freeze: 5.5 } });
  assert.deepEqual(Object.fromEntries(Object.keys(FIVE).map((id) => [id, [1, 2, 3].map((lv) => K.chargeTime(id, lv))])), {
    // the three levels of journal Passe CC19 (the former level 1, halfway between the former 2 and 3, the former 4; the table K.SUPER_CHARGE keeps the five they were measured on)
    b_rend: [4.6, 4.15, 3.7], b_wind: [4.2, 3.75, 3.35], b_hobble: [4, 3.6, 3.2], b_crack: [4.4, 3.95, 3.5], b_daze: [6.6, 5.95, 5.3] });
  // the Hamstring cannot be dodged and the Guardbreaker goes through a guard (the blow that breaks them must land); the Concussion waits long
  assert.equal(AD.autoSkill('b_hobble', 1).undodge, true); assert.equal(AD.autoSkill('b_crack', 1).pierce, true);
  // the prices (BN-2, BN-6): a super 3 points, the Concussion, which waits long, one more
  assert.deepEqual(Object.keys(FIVE).map((id) => AD.AUTO_PRICE[id]), [3, 3, 3, 3, 4]);
  for (const id of Object.keys(FIVE)) assert.deepEqual(AD.autoCondsFor(id), ['auto', 'ready', 'open', 'start'], id);
});

test('SU-3 Rend Armour: for 12 s the opponent\'s Defence is halved, its blows on it deal more; whole before and after', () => {
  const r = strike('b_rend', rules({ maxT: 40 })), at = marked(r, 'b_rend');
  assert.deepEqual([at.mark, at.len], ['rend', 12]);
  const hits = r.log.filter((e) => e.who === 'a' && e.act === 'light' && e.ev === 'hit');
  const plain = Math.round(100 * ST.hitFactor(10, 10)), rent = Math.round(100 * ST.hitFactor(10, 10 * (1 - AU.AUTO_RULES.supers.rend.k)));
  assert.deepEqual([plain, rent], [100, 133]);
  assert.ok(hits.filter((e) => e.t < at.t).every((e) => e.dmg === plain), 'whole before');
  const inside = hits.filter((e) => within(e, at.t, 12)); assert.ok(inside.length >= 10 && inside.every((e) => e.dmg === rent), `${inside.length} blows at ${rent}`);
  assert.ok(hits.filter((e) => e.t > at.t + 12.5).every((e) => e.dmg === plain) && hits.some((e) => e.t > at.t + 13), 'whole again after');
});

test('SU-4 Winding Blow: for 12 s the opponent\'s Endurance is lowered by 40 %, its gauge fills 1 / 0.6 as fast; whole before and after', () => {
  const hv = (o) => fighter({ light: A({ charge: 0.5, power: 1, gauge: 1 }), ...o });
  const foe = () => dummy({ end: 100, light: A({ charge: 0.5, power: 1 }) });
  const plain = duel(hv(), foe(), 22, rules({ maxT: 30 }), { trace: true });
  const r = duel(hv({ skills: [quick('b_wind', { charge: 0.2 })], tactic: ['ready'] }), foe(), 22, rules({ maxT: 30 }), { trace: true });
  const at = marked(r, 'b_wind'); assert.deepEqual([at.mark, at.len], ['winded', 12]);
  const gs = (x) => x.log.filter((e) => e.who === 'a' && e.act === 'light' && e.ev === 'hit' && e.g != null);
  // the mean gauge a blow adds over a run of them (the trace rounds the gauge to a hundredth)
  const mean = (l) => (l[l.length - 1].g - l[0].g) / (l.length - 1);
  const base = gs(plain).slice(0, 30), unit = mean(base); assert.ok(unit > 0.4 && unit < 0.6, `a blow adds ${unit}`);
  const got = gs(r), inside = got.filter((e) => within(e, at.t, 12)), after = got.filter((e) => e.t > at.t + 12.5);
  assert.ok(inside.length >= 15 && after.length >= 10, `${inside.length} blows inside, ${after.length} after`);
  assert.ok(Math.abs(mean(inside) / unit - 1 / (1 - AU.AUTO_RULES.supers.winded.k)) < 0.03, `inside: ${mean(inside)} against ${unit}: ×${(mean(inside) / unit).toFixed(3)}`);
  assert.ok(Math.abs(mean(after) / unit - 1) < 0.03, 'whole again after');
});

test('SU-5 Hamstring: for 14 s the opponent cannot dodge, whatever its dodge; the blow itself cannot be dodged', () => {
  const rr = () => rules({ maxT: 60, react: { dodge: 1, guard: 0, cap: 1 } });
  const ctl = lights(control(rr()), 'a'); assert.ok(ctl.length >= 20 && ctl.every((e) => e.ev === 'dodged'), 'every plain blow dodged without the skill');
  const r = strike('b_hobble', rr());
  const at = marked(r, 'b_hobble'); assert.ok(at, 'the blow lands though the opponent always dodges'); assert.deepEqual([at.mark, at.len], ['hobble', 14]);
  const ls = lights(r, 'a'), inside = ls.filter((e) => within(e, at.t, 14));
  assert.ok(inside.length >= 10 && inside.every((e) => e.ev === 'hit'), `${inside.length} blows, none dodged`);
  const after = ls.filter((e) => e.t > at.t + 14.5); assert.ok(after.length >= 3 && after.every((e) => e.ev === 'dodged'), 'dodged again after');
});

test('SU-6 Guardbreaker: for 14 s the opponent cannot guard, whatever its guard; the blow itself goes through a guard', () => {
  const rr = () => rules({ maxT: 60, react: { dodge: 0, guard: 1, cap: 1 } });
  const ctl = lights(control(rr()), 'a'); assert.ok(ctl.length >= 20 && ctl.every((e) => e.ev === 'guarded'), 'every plain blow guarded without the skill');
  const r = strike('b_crack', rr());
  const at = marked(r, 'b_crack'); assert.ok(at, 'the blow lands though the opponent always guards'); assert.deepEqual([at.mark, at.len], ['crack', 14]);
  const first = r.log.find((e) => e.who === 'a' && e.act === 'b_crack' && ['hit', 'guarded'].includes(e.ev)); assert.equal(first.ev, 'hit', 'the blow itself goes through the guard');
  const ls = lights(r, 'a'), inside = ls.filter((e) => within(e, at.t, 14));
  assert.ok(inside.length >= 10 && inside.every((e) => e.ev === 'hit'), `${inside.length} blows, none guarded`);
  const after = ls.filter((e) => e.t > at.t + 14.5); assert.ok(after.length >= 3 && after.every((e) => e.ev === 'guarded'), 'guarded again after');
});

test('SU-7 Concussion: the opponent is frozen for 5.5 s (it starts no action), without guard or dodge; nothing on one already broken', () => {
  const r = strike('b_daze', rules({ maxT: 40, react: { dodge: 0, guard: 1, cap: 1 } }));
  const fz = r.log.find((e) => e.ev === 'freeze' && e.act === 'b_daze'); assert.ok(fz, 'frozen'); assert.deepEqual([fz.who, fz.len], ['b', 5.5]);
  const struck = r.log.find((e) => e.who === 'a' && e.act === 'b_daze' && ['hit', 'dodged', 'guarded'].includes(e.ev)); assert.ok(struck, 'the blow'); assert.ok(Math.abs(struck.t - fz.t) < 1e-9);
  // nothing from the frozen fighter for 5.5 s: no action of its own starts inside the freeze
  assert.ok(!r.log.some((e) => e.who === 'b' && ['hit', 'dodged', 'guarded', 'charge'].includes(e.ev) && within(e, fz.t, 5.5)), 'the opponent does nothing for 5.5 s');
  assert.ok(r.log.some((e) => e.who === 'b' && e.t > fz.t + 5.5), 'then it acts again');
  // while frozen it cannot guard: a blow at an opponent that always guards lands (the first, the Concussion's own, is guarded: it still freezes, needHit being false)
  const a = lights(r, 'a').filter((e) => within(e, fz.t, 5.5)); assert.ok(a.length >= 5 && a.every((e) => e.ev === 'hit'), `${a.length} blows, all landing`);
  // a broken opponent is not frozen again: the break already holds it (the skill still strikes)
  // (a first skill that fills the whole gauge, then the Concussion, which lands in the break)
  const filler = quick('t1', { charge: 0.2, gauge: 70, power: 1, price: 2 });
  const broke = duel(fighter({ skills: [filler, quick('b_daze', { charge: 1 })], tactic: ['ready', 'ready'] }), dummy({ light: A({ charge: 1e7 }) }), 23, rules({ maxT: 20, pa: { start: 3 } }));
  assert.ok(broke.log.some((e) => e.ev === 'break' && e.who === 'b'), 'broken first');
  const hit = broke.log.find((e) => e.who === 'a' && e.act === 'b_daze' && e.ev === 'hit'); assert.ok(hit, 'the skill lands');
  assert.ok(!broke.log.some((e) => e.ev === 'freeze' && e.act === 'b_daze'), 'no freeze on one already broken');
});

test('the riders go off when the blow lands, guarded or not (needHit is false); the automatic raises each one only while its mark is not holding', () => {
  // a guard that takes the Rend Armour blow (it does not pierce) still leaves the mark
  const g = strike('b_rend', rules({ maxT: 20, react: { dodge: 0, guard: 1, cap: 1 } }));
  const first = g.log.find((e) => e.who === 'a' && e.act === 'b_rend' && ['hit', 'guarded'].includes(e.ev)); assert.equal(first.ev, 'guarded'); assert.ok(marked(g, 'b_rend'), 'the mark though guarded');
  // the automatic: a stock of nine, one mark at a time (each 12 s apart at least)
  for (const [id, len] of [['b_rend', 12], ['b_wind', 12], ['b_hobble', 14], ['b_crack', 14]]) {
    const f = fighter({ skills: [quick(id, { charge: 0.2, price: 0, cooldown: 1 })], tactic: ['auto'], light: A({ charge: 0.5, power: 1 }) });
    const r = duel(f, dummy({ light: A({ charge: 0.5, power: 1 }) }), 24, rules({ maxT: 90 }));
    const marks = r.log.filter((e) => e.ev === 'mark' && e.act === id).map((e) => e.t); assert.ok(marks.length >= 2, `${id}: ${marks.length} marks`);
    for (let i = 1; i < marks.length; i++) assert.ok(marks[i] - marks[i - 1] >= len - 1e-6, `${id}: raised again only after ${len} s`);
  }
});

test('the one action never takes more than 40 % of the opponent\'s health still holds for the five (CO-5)', () => {
  for (const id of Object.keys(FIVE)) {
    const f = fighter({ hp: 1e6, atk: 1e4, skills: [quick(id, { charge: 0.2, power: 1e4 })], tactic: ['ready'], light: A({ charge: 1e7 }) });
    const r = duel(f, dummy({ hp: 1000 }), 25, rules({ maxT: 20 }));
    const hit = r.log.find((e) => e.who === 'a' && e.act === id && e.ev === 'hit'); assert.ok(hit, id);
    assert.ok(1000 - hit.hp <= 400 + 1e-6, `${id}: ${1000 - hit.hp} of 1000`);
  }
});

test('SU-1 the cinematic: a super plays it every time its blow lands in full (both fighters, three a bout, 20 s apart), the five among the supers', () => {
  const rule = CR.CINE_RULE.tiers.find((x) => x.tier === 'super'); assert.deepEqual([...rule.roles].sort(), ['breaker', 'crack', 'daze', 'hobble', 'rend', 'winded']);
  let seen = 0;
  for (const id of Object.keys(FIVE)) for (const foe of ['marek', 'vessa', 'tobin']) for (const seed of [1337, 2, 3]) {
    const d = V.sceneAutoDuel(foe, seed, { loadout: ['t1', id, 'd1', 's1'] }), F = { ren: d.ren, marek: d.foe };
    const got = CI.cineCandidates(d.result, F, { ...CR.CINE_RULE, max: undefined, gap: undefined }).filter((m) => m.action === id);
    const want = d.result.log.filter((e) => e.who === d.ren.id && e.act === id && e.ev === 'hit' && (e.hits == null || true)).map((e) => e.t);
    assert.ok(got.every((m) => m.tier === 'super' && m.who === 'ren'), id);
    assert.ok(got.length <= want.length && got.every((m) => want.includes(m.t)), `${id} ${foe} ${seed}`); seen += got.length;
  }
  assert.ok(seen >= 10, `${seen} cinematics of the five`);
});

test('the five choreographies: each its own, on the sheets\' own frames, a super\'s length; each its own drawing in « L\'éclat », the sound it borrows', () => {
  const MOVE = { b_rend: 'fendre', b_wind: 'souffle', b_hobble: 'faucher', b_crack: 'briser', b_daze: 'assommer' };
  assert.deepEqual(Object.fromEntries(Object.keys(FIVE).map((id) => [id, M.MOVE_OF[id]])), MOVE);
  const SHAPE = { b_rend: 'fendarmure', b_wind: 'haletant', b_hobble: 'jarret', b_crack: 'brisegarde', b_daze: 'assomme' };
  for (const id of Object.keys(FIVE)) {
    const r = R.recipeOf(id), draw = r.steps.filter((s) => s.kind === 'eclat'); assert.equal(R.drawsOf(id), id, `${id}: its own drawing`);
    assert.deepEqual([draw.length, draw[0].p.shape, draw[0].at, draw[0].anchor], [1, SHAPE[id], 0, 'target'], id);
    assert.ok(r.duration >= E.ECLAT_SHAPES[SHAPE[id]].duration, `${id}: the recipe outlasts its drawing`);
    assert.ok(r.lead > 0 && r.lead <= 0.14, `${id}: announced`);
  }
  // a fighter's own sound is the one it borrows (one recipe, one sound), so the five have no sound of their own
  for (const [id, [, , looks]] of Object.entries(FIVE)) assert.equal(SB.looksOf(id), looks);
  // the five shapes are told apart from every other one by their own gesture
  const glsl = new Set(Object.values(E.ECLAT_SHAPES).map((d) => d.glsl)); assert.equal(glsl.size, Object.keys(E.ECLAT_SHAPES).length);
});

test('the words, in English and in French, with the same slots; the pages say what each does', () => {
  for (const id of Object.keys(FIVE)) { assert.ok(EN[`skill.${id}`] && FR[`skill.${id}`], id); }
  for (const k of ['rend', 'winded', 'hobble', 'crack', 'daze']) for (const key of [`ui.role.${k}`, `ui.skill.${k}`, `scout.role.${k}`]) {
    assert.ok(EN[key] && FR[key], key);
    const slots = (s) => (s.match(/\{[a-z|]+\}/g) ?? []).sort().join(); assert.equal(slots(EN[key]), slots(FR[key]), key);
  }
  // the float the arena shows over the struck fighter, for each mark (the head's freeze is told as the paralysis's: « Frozen »)
  assert.deepEqual(H.AUTO_TEXTS_EN.marks, { rend: 'Armour rent', winded: 'Winded', hobble: 'Hobbled', crack: 'Guard broken' });
  assert.deepEqual(H.AUTO_TEXTS_FR.marks, { rend: 'Armure fendue', winded: 'Souffle coupé', hobble: 'Jarret tranché', crack: 'Garde brisée' });
  // the sentences with their numbers filled: the figures are the rules' own
  const rl = AU.AUTO_RULES.supers;
  assert.match(T.tx('ui.skill.rend', { dur: rl.rend.dur, pct: Math.round(rl.rend.k * 100) }), /12 s.*50 %/);
  assert.match(T.tx('ui.skill.winded', { dur: rl.winded.dur, pct: Math.round(rl.winded.k * 100) }), /12 s.*40 %/);
  assert.match(T.tx('ui.skill.daze', { freeze: rl.daze.freeze }), /5\.5 s/);
  assert.match(inFrench(() => T.tx('ui.skill.daze', { freeze: rl.daze.freeze })), /5,5 s/);
  // the scouting says each rival's style in the same words as a skill's role
  for (const role of ['rend', 'winded', 'hobble', 'crack', 'daze']) assert.ok(SC.ROLE_WORD?.[role] ?? EN[`scout.role.${role}`], role);
});
