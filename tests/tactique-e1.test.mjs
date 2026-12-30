// The tactical fight in the game's sources (lot E1, journal Passe TM26, briefs/combat-tactique-entree.md §§ 4 and 7): the operator's entry choices EN-2, EN-3, EN-4 and EN-7 against the numbers,
// Ren and his opponent from a game's state, the statistics in a blow, the Speed's action, nothing told that the player does not know, no fight that blocks, and no page of the game reading it yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, load } from './load.mjs';

const R = await load('/src/combat/tactique/rules.ts'), D = await load('/src/combat/tactique/data.ts'), T = await load('/src/combat/tactique/match.ts'), P = await load('/src/combat/tactique/players.ts');
const A = await load('/src/simulation/advance.ts'), V = await load('/src/simulation/v2.ts'), G = await load('/src/simulation/v2gear.ts'), S = await load('/src/simulation/v2scout.ts'), AD = await load('/src/combat/autoData.ts'), ST = await load('/src/combat/stats.ts');
const { MOVES, HABITS, WRITTEN } = D, { RULES, able, begin, look, play, foresee, actions, refusal, weigh } = R, { TACTIQUE } = T, FOES = Object.keys(HABITS), DAYS = [[2, 0], [4, 0], [5, 0], [6, 1], [8, 1], [10, 2]];
const near = (a, b, e = 0.051, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ''} ${a} for ${b}`), hit = (move = 'attaque') => ({ k: 'coup', by: 0, move, tgt: 0 });
/** a version 2 game on a day, Ren as `more` makes him */
const game = (day = 2, more = {}) => { const s = A.newGame(7, 'Ren'); V.makeV2(s); s.day = day; Object.assign(s.v2, more); return s; };
const HERO = { id: 'ren', name: 'Ren', hp: 300, atk: 0.34, brk: 1, cut: 0.6, stats: { atk: 10, def: 10, end: 10, viv: 10 }, kit: ['t1', 'd1', 's1', 't4', 'k_sunder', 't3'] }, FOE = { id: 'rhosk', name: 'Rhosk', hp: 400, atk: 2, brk: 1, cut: 0.5, stats: { atk: 10, def: 10, end: 10, viv: 10 }, ...HABITS.rhosk };
const SET = { id: 'jeu', dmg: 1, brk: 1, grain: 10, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } };
const duel = (h = {}, f = {}, seed = 3, scout = 1) => begin(SET, [{ ...HERO, ...h, stats: { ...HERO.stats, ...h.stats } }], [{ ...FOE, ...f, stats: { ...FOE.stats, ...f.stats } }], seed, scout);
/** the exchange to come, written by hand */
const write = (s, seq) => { let n = 0; s.seq = seq.split(' ').map((x) => (x === 'P' ? { side: 'P', n: n++ } : { side: 'E', i: 0, move: x, tgt: 0 })); s.plans = [{ stance: null, charge: null }]; s.charged = [null]; for (const e of s.E) { e.hold = null; e.ward = 0; } return s; };
const blows = (L, side) => L.run.cells.flatMap((c) => c.ev).filter((e) => e.type === 'blow' && e.side === side);

test('no page of the game reads it before lot E2: its files are read by each other alone', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
  const files = walk(path.join(ROOT, 'src')), mine = files.filter((f) => /[\\/]tactique[\\/]/.test(f)); assert.equal(mine.length, 4);
  for (const f of files) if (!mine.includes(f)) assert.ok(!/from '[^']*tactique|import\('[^']*tactique/.test(fs.readFileSync(f, 'utf8')), f);
  for (const f of mine) assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), `${f}: pure`);
});

test('EN-4 « Six : quatre techniques, une super, une ultime »: a hero brings the game’s six places, each skill at its price and rank; one that is an opponent’s only is never given to him', () => {
  const RANK = { technique: 'technique', super: 'super', ultimate: 'ultime' };
  assert.equal(WRITTEN.length, 18); for (const id of WRITTEN) { assert.equal(MOVES[id].cost, AD.AUTO_PRICE[id], id); assert.equal(MOVES[id].rank, RANK[AD.skillRank(id)], id); assert.ok(!MOVES[id].crush, `${id} never takes a share of a whole life`); }
  const six = ['t1', 'k_sunder', 'c_topple', 'd1', 't3', 't4'], st = game(2, { kit: { ...game().v2.kit, loadout: six, levels: { t1: 2, k_sunder: 3 } } }), b = T.tactiqueFightersFor(st, 'vessa', 0);
  assert.deepEqual([...b.hero.kit].sort(), [...six].sort()); assert.deepEqual(b.missing, []); near(b.hero.power.t1, 1.15, 1e-9); near(b.hero.power.k_sunder, 1.3, 1e-9); near(b.hero.power.t4, 1, 1e-9);
  const L = look(T.tactiqueStart(b, 5)); assert.deepEqual(R.kitOf(L.s.P[0]), ['attaque', ...b.hero.kit]);
  st.v2.kit.loadout = ['t1', 'm_ironfall', 'k_parry']; const c = T.tactiqueFightersFor(st, 'vessa', 0); assert.deepEqual(c.hero.kit, ['t1']); assert.deepEqual([...c.missing].sort(), ['k_parry', 'm_ironfall'], 'said, never guessed');
});

test('EN-2 « ×1,2 à ×1,5, plus pour la finale et les boss »: whatever Ren’s health, his opponent’s stays between the bounds; a little more in the final', () => {
  assert.deepEqual(TACTIQUE.bounds.map((x) => [...x]), [[1.2, 1.5], [1.2, 1.5], [1.35, 1.7]]);
  for (const id of FOES) for (const [day, stage] of DAYS) for (const hp of [300, 340, 380, 420, 468, 520]) { const k = T.foeLife(id, stage, stage ? 0 : AD.autoRound(day), hp) / hp; assert.ok(k >= TACTIQUE.bounds[stage][0] - 0.001 && k <= TACTIQUE.bounds[stage][1] + 0.001, `${id} ${day} ${hp}: ×${k}`); }
  for (const id of FOES) assert.ok(T.foeLife(id, 2, 0, 450) > T.foeLife(id, 1, 0, 450), id);
  // health he gains is his: until the lower bound his opponent has no more of it
  assert.equal(T.foeLife('rhosk', 1, 0, 420), T.foeLife('rhosk', 1, 0, 460));
});

test('Ren and his opponent from a game’s state: his statistics, what he knows of them, an injury, a night’s sabotage; the state is only read', () => {
  const st = game(2), before = A.hash(st), b = T.tactiqueFightersFor(st, 'rhosk', 0), a = G.v2Stats(st); assert.deepEqual(b.hero.stats, { atk: a.atk, def: a.def, end: a.end, viv: a.viv }); near(b.hero.hp, a.hp); assert.equal(b.hero.name, st.player.name); assert.equal(b.scout, S.scoutTier(st, 'rhosk')); assert.equal(A.hash(st), before);
  // gear, training and a won bout count, in points
  const w = game(2, { wins: 2, gear: { ...st.v2.gear, weapon: 'imported-blade' } }), c = T.tactiqueFightersFor(w, 'rhosk', 0); near(c.hero.hp - b.hero.hp, 2 * ST.VIGOUR_HP); assert.ok(c.hero.stats.atk > b.hero.stats.atk);
  const hurt = game(2); hurt.competitors.rhosk.healthState = 'injured'; near(T.tactiqueFightersFor(hurt, 'rhosk', 0).foe.hp, b.foe.hp * 0.7, 0.2);
  for (const e of [{ gesture: 'strap', taken: 1.15, atk: 1 }, { gesture: 'blade', taken: 1, atk: 0.8 }, { gesture: 'both', taken: 1.15, atk: 0.8 }]) {
    const z = game(6), was = T.tactiqueFightersFor(z, 'marek', 1, 0, 6).foe; z.v2.sabotage = { eves: { 5: { foe: 'marek', result: 'cut', gesture: e.gesture } } };
    const now = T.tactiqueFightersFor(z, 'marek', 1, 0, 6).foe; near(now.taken / was.taken, e.taken, 1e-6); near(now.stats.atk / was.stats.atk, e.atk, 1e-6); assert.deepEqual(T.tactiqueFightersFor(z, 'marek', 1, 0).foe, T.tactiqueFightersFor(game(6), 'marek', 1, 0).foe, 'the day’s bout alone');
  }
  assert.throws(() => T.tactiqueFightersFor(st, 'orla', 0), /habits/);
});

test('the day’s bout in the tactical fight: Vessa on day 2, the same fight twice; none against someone whose habits wait for lot E3, none on a day without a bout', () => {
  const st = game(2); st.slot = 'afternoon'; const b = T.tactiqueBoutOf(st); assert.equal(b.foeId, 'vessa'); assert.equal(b.stage, 0); assert.deepEqual(T.tactiqueBoutOf(st), b);
  const run = () => { const s = T.tactiqueStart(b, b.seed), log = []; while (!s.over) { const g = P.BOTS.repond(s); log.push(g); play(s, g); } return [s, log]; }, [x, g] = run(), [y, h] = run(); assert.deepEqual(g, h); assert.deepEqual(x, y);
  const four = game(4); four.slot = 'afternoon'; assert.equal(T.tactiqueBoutOf(four), null, 'Orla, day 4'); const three = game(3); three.slot = 'afternoon'; assert.equal(T.tactiqueBoutOf(three), null);
});

test('a blow by the statistics: Attack against Defence for its damage, the target’s Endurance for its gauge, the level of the skill, the strap; to the tenth, so that a point always counts', () => {
  const dmg = (h, f, move = 'attaque') => { const s = duel(h, f); return weigh(s, s.P[0], MOVES[move], { ...s.E[0], hold: null, ward: 0 }); };
  for (const [atk, def] of [[10, 10], [11, 10], [17, 13], [26, 23]]) near(dmg({ stats: { atk } }, { stats: { def } }).dmg, MOVES.attaque.dmg * 0.34 * ((2 * atk) / (atk + def)));
  for (const end of [7, 10, 23]) near(dmg({}, { stats: { end } }).gauge, (MOVES.attaque.gauge * 10) / end, 1e-9);
  for (let v = 10; v < 30; v++) { assert.ok(dmg({ stats: { atk: v + 1 } }, {}, 't4').dmg > dmg({ stats: { atk: v } }, {}, 't4').dmg, `Attack ${v}`); assert.ok(dmg({}, { stats: { def: v + 1 } }, 't4').dmg < dmg({}, { stats: { def: v } }, 't4').dmg, `Defence ${v}`); }
  near(dmg({ power: { t1: 1.3 } }, {}, 't1').dmg, dmg({}, {}, 't1').dmg * 1.3, 0.1); near(dmg({}, { taken: 1.15 }, 't4').dmg, dmg({}, {}, 't4').dmg * 1.15, 0.1);
  // his guard holds more with his Defence, between its bounds
  const cut = (def) => T.tactiqueFightersFor(game(2, { gear: { ...game().v2.gear, ...(def ? { armour: 'knight-hauberk' } : {}) } }), 'rhosk', 0).hero.cut; near(cut(false), 0.6, 1e-9); assert.ok(cut(true) > cut(false) && cut(true) <= 0.7);
});

test('EN-3 « Plus vif que l’adversaire : une action de plus, tous les quelques échanges selon l’écart »: without chance, first in the exchange, seen before it is filled; never for the slower', () => {
  const every = (viv, foe) => { const s = duel({ hp: 99999, stats: { viv } }, { hp: 99999, stats: { viv: foe } }), at = []; while (s.count < 60 && !s.over) { if (!s.cur && s.seq[0]?.swift) { at.push(s.count); assert.equal(s.seq.filter((c) => c.swift).length, 1); if (!s.dazed && able(s.P[0])) assert.ok(look(s).run.q[0].swift); } play(s, P.BOTS.garde(s)); s.P[0].hp = s.P[0].max; } return at; };
  assert.deepEqual(every(10, 10), []); assert.deepEqual(every(9, 14), []);
  for (const gap of [2, 5, 10]) { const at = every(10 + gap, 10), step = 1 / Math.min(RULES.swift.max, gap * RULES.swift.per); assert.ok(at.length >= 1, `${gap}`); near(at.length, 60 / step, 1.6, `gap ${gap}`); }
  assert.ok(every(20, 10).length > every(15, 10).length); assert.ok(RULES.swift.max <= 1 / 3 + 1e-9, 'one exchange in three at the very most');
  const none = begin(SET, [{ ...HERO, hp: 99999, stats: undefined }], [{ ...FOE, stats: undefined }], 3, 1); for (let i = 0; i < 5; i++) { assert.equal(none.swift, 0); play(none, P.BOTS.garde(none)); }
});

test('Ren’s start kit: Rampart covers its owner alone, Fervour strengthens his own blows for two exchanges, the Flash cut is a strong quick cut', () => {
  const s = write(duel({}, {}), 'P elan'), bare = write(duel({}, {}), 'P elan'); s.P[0].pa = 4; const a = blows(play(s, [hit('d1')]), 'E')[0], b = blows(play(bare, [hit()]), 'E')[0]; assert.ok(a.warded && !b.warded); near(a.dmg, b.dmg * (1 - RULES.shield), 0.1);
  const two = begin(SET, [HERO, { ...HERO, id: 'x' }], [FOE], 3, 1); write(two, 'P'); two.P[0].pa = 4; play(two, [hit('d1')]); assert.equal(two.P[1].ward, 0); assert.ok(two.P[0].ward > 0);
  const f = write(duel({}, {}), 'P P'), g = write(duel({}, {}), 'P P'); f.P[0].pa = 4; near(blows(play(f, [hit('s1'), hit()]), 'P')[0].dmg, blows(play(g, [hit(), hit()]), 'P')[0].dmg * 1.4, 0.15);
  assert.ok(MOVES.t1.dmg > 2 * MOVES.attaque.dmg && MOVES.t1.weight === 'vif');
});

test('alone, Vessa and Marek lead exchanges of their own: two blows at most, one heavy at most, the player always first and never without an action', () => {
  assert.ok(!HABITS.rhosk.solo, 'Rhosk fights as in the operator’s duel');
  for (const id of ['vessa', 'marek']) { const H = HABITS[id]; assert.ok(H.solo.length >= 6); const heavy = (x) => x.split('/').some((m) => MOVES[m].weight === 'lourd'); for (const s of H.solo) { const E = s.seq.filter((x) => x !== 'P'); assert.equal(s.seq[0], 'P'); assert.ok(E.length <= 2 && E.filter(heavy).length <= 1, s.seq.join(' ')); for (const m of E.flatMap((x) => x.split('/'))) assert.ok(H.habit.some((h) => h.seq.some((x) => x.split('/').includes(m))), `${id} ${m}: one of their blows`); }
    const f = { ...FOE, ...HABITS[id], id }; assert.equal(R.waysOf(begin(SET, [HERO], [f], 1), { def: f }), H.solo); assert.equal(R.waysOf(begin(SET, [HERO], [f, f], 1), { def: f }), H.habit); }
});

test('nothing tells what the player does not know: the same page and the same refusals whatever the doubtful blow is, on games’ own fighters', () => {
  let n = 0; for (const id of FOES) for (const scout of [0, 1]) for (let seed = 1; seed <= 6; seed++) {
    const b = T.tactiqueFightersFor(game(6), id, 1), s = begin(b.setup, [b.hero], [b.foe], seed, scout);
    while (!s.over && s.count < 25) {
      const L = look(s), k = s.seq.findIndex((c) => c.side === 'E' && c.maybe);
      if (k >= 0 && !s.cur) { const z = R.fork(s), c = z.seq[k]; z.seq[k] = { ...c, move: c.maybe.find((m) => m !== c.move) }; const M = look(z), page = (x) => JSON.stringify([x.run.cells.map((q) => [q.side, q.ev.map((e) => ({ ...e, ...(s.scout ? {} : { tgt: 0 }) }))]), actions(x), x.done]), g = P.BOTS.repond(s); assert.equal(page(M), page(L)); assert.equal(page(foresee(z, g)), page(foresee(s, g))); n++; }
      play(s, P.BOTS.repond(s));
    }
  } assert.ok(n > 80, String(n));
});

test('no fight blocks, whatever the player does: health, points and gauges stay in their bounds, a refused action says why, every fight ends', () => {
  let x = 9; const d = (n) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; }, KITS = [undefined, ['k_sunder', 'c_topple', 'k_feint', 't1', 't3', 't4'], ['q_remedy', 'c_brink', 'm_prayer', 'n_wind', 'b_daze', 'm_smite'], ['d1', 's1', 'c_bash', 'k_cry', 't3', 't4'], []];
  for (let k = 0; k < 260; k++) {
    const [day, stage] = DAYS[d(DAYS.length)], b = T.tactiqueFightersFor(game(day), FOES[d(3)], stage), kit = KITS[d(5)], bot = ['hasard', 'hasard', 'flou', 'soigne'][d(4)], s = begin(b.setup, [{ ...b.hero, ...(kit ? { kit } : {}), stats: { ...b.hero.stats, viv: 5 + d(20) } }], [b.foe], d(99999), d(3)), tag = `${k} ${b.foe.id} ${bot}`; let n = 0;
    while (!s.over) { assert.ok(++n < 400, `${tag}: endless`); for (const f of [...s.P, ...s.E]) { assert.ok(f.hp >= 0 && f.hp <= f.max && Math.abs(f.hp * 10 - Math.round(f.hp * 10)) < 1e-6, `${tag} hp ${f.hp}`); assert.ok(f.pa >= 0 && f.pa <= RULES.paMax && f.gauge >= 0 && f.gauge < RULES.gauge, tag); } const L = look(s); if (!L.done) { assert.ok(actions(L).length > 0, tag); assert.equal(refusal(L, { k: 'coup', by: 0, move: 'm_ironfall', tgt: 0 }), 'arret'); } play(s, P.BOTS[bot](s)); }
    assert.ok(s.P[0].hp > 0 !== s.E[0].hp > 0, tag);
  }
});

test('EN-7 « Comme ton duel partout, 20 à 25 », on the numbers fitted: a simulated player who weighs the exchange takes about twenty; hammering, guarding or caring alone never wins; knowing them helps', () => {
  /** Ren about as the laboratory’s games make him at each stage */
  const ren = { 0: { hp: 345, stats: { atk: 18, def: 16, end: 10, viv: 9 } }, 1: { hp: 424, stats: { atk: 21, def: 16.5, end: 11, viv: 9 } }, 2: { hp: 448, stats: { atk: 26, def: 18, end: 13, viv: 10 } } };
  const run = (id, stage, bot, n, scout = 1) => { const b = T.tactiqueFightersFor(game(stage === 2 ? 10 : stage ? 6 : 4), id, stage), h = { ...b.hero, ...ren[stage], cut: 0.63 }, f = { ...b.foe, hp: T.foeLife(id, stage, stage ? 0 : 1, h.hp) }; return Array.from({ length: n }, (_, i) => P.playOut(begin(b.setup, [h], [f], 500 + i, scout), P.BOTS[bot])); };
  const win = (l) => l.filter((r) => r.win).length / l.length, med = (l) => l.map((r) => r.n).sort((a, b) => a - b)[l.length >> 1]; let know = 0, blind = 0;
  for (const id of FOES) for (const stage of [0, 1, 2]) { const F = run(id, stage, 'flou', 40), tag = `${id} ${stage}`; assert.ok(med(F) >= 16 && med(F) <= 25, `${tag}: ${med(F)} exchanges`); assert.ok(win(F) >= [0.65, 0.45, 0.2][stage], `${tag}: ${win(F)}`); for (const bot of ['martele', 'garde', 'soigne', 'competences']) assert.ok(win(run(id, stage, bot, 12)) <= 0.09, `${tag} ${bot}`); know += win(run(id, stage, 'flou', 20, 2)); blind += win(run(id, stage, 'flou', 20, 0)); }
  assert.ok(know > blind + 2, `well known ${know}, unknown ${blind}`);
});
