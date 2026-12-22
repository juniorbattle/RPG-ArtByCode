// The permanent training (the operator's QT-3, journal Passes CC17 / CC21): his answer on the revised simplification fiche, word for word, « A · Permanent, avec un plafond par statistique
// (de l'ordre de +3, la vie +60) » (his note: « on est dans un rpg donc le concept de progression reste bon... si il s'entraine il est normal qui surpasse des opposants avec le temps »).
// No decision A3. A session counts for the next bout as before and, that bout fought, it stays; a stat takes at most TRAIN_STAT_CAP from training, a card, a quest or a piece of gear
// counting apart. Oracles written from the decision, not read from the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load } from './load.mjs';

const ST = await load('/src/combat/stats.ts');
const G = await load('/src/simulation/index.ts');
const VG = await load('/src/simulation/v2gear.ts');
const TR = await load('/src/simulation/v2train.ts');
const R = await load('/src/simulation/roles.ts');
const L = await load('/src/tournament/lab.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const { FR_TEXTS: FR } = await load('/src/narrative/text/fr-texts.ts');
const ROOT = path.resolve(import.meta.dirname, '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');

const WON = { winner: 'player', playerHp: 100, playerMaxHp: 150, opponentHp: 0, opponentMaxHp: 600, finisher: 'tech' };
const LOST = { winner: 'opponent', playerHp: 0, playerMaxHp: 150, opponentHp: 300, opponentMaxHp: 600, finisher: 'tech' };
const fresh = () => { const s = G.makeV2(G.namedState('day2-afternoon')); s.place = 'training'; return s; };
/** a morning at the training ground with no bout waiting: a session may be taken */
const morning = () => { const s = fresh(); s.slot = 'morning'; return s; };
const STATS = ['atk', 'def', 'end', 'viv'];

test('QT-3: the decision written out: of the order of +3 a stat and +60 health, one constant each, two sessions before a bout as before', () => {
  assert.deepEqual(ST.TRAIN_STAT_CAP, { atk: 3, def: 3, end: 3, viv: 3, hp: 60 });
  for (const k of ST.TRAINED_STATS) assert.equal(ST.trainSessionsMax(k), 3, `${k}: the cap over what one session gives`);
  assert.equal(ST.TRAIN_POINT, 1); assert.equal(ST.TRAIN_HP, 20); assert.equal(TR.TRAIN_MAX, 2); assert.equal(VG.TRAIN_MAX, 2);
});

test('QT-3: a session stays after the bout: it is no longer emptied but kept, bout after bout, and what is kept is read as stats', () => {
  const b = fresh(); b.player.training = 2; b.v2.prep = ['def', 'end'];
  assert.equal(VG.v2Stats(b).def, 11); assert.equal(VG.v2Stats(b).end, 11);
  const w = G.advance(b, { type: 'fight', outcome: WON }); assert.ok(w.ok, w.reason);
  assert.deepEqual([w.state.player.training, w.state.v2.prep], [0, []], 'the sessions count again from none');
  assert.deepEqual(w.state.v2.trained, { def: 1, end: 1 }, 'what the sessions gave is kept');
  assert.equal(VG.v2Stats(w.state).def, 11); assert.equal(VG.v2Stats(w.state).end, 11);
  // a defeat keeps it too: the training was done
  const l = G.advance(b, { type: 'fight', outcome: LOST }); assert.ok(l.ok, l.reason);
  assert.deepEqual(l.state.v2.trained, { def: 1, end: 1 });
  // the next sessions add to it, then the next bout keeps all
  const s = structuredClone(w.state); s.place = 'training'; s.slot = 'morning';
  const a = G.advance(s, { type: 'train', stat: 'def' }); assert.ok(a.ok, a.reason);
  const c = G.advance(a.state, { type: 'train', stat: 'hp' }); assert.ok(c.ok, c.reason);
  assert.equal(VG.v2Stats(c.state).def, 12); assert.equal(VG.v2Stats(c.state).hp, VG.v2Stats(w.state).hp + 20);
  assert.deepEqual(c.state.v2.trained, { def: 1, end: 1 }, 'the two waiting sessions are not kept before the bout');
  c.state.v2.wins = 1;
  const f = structuredClone(c.state); f.day = 2; f.slot = 'afternoon';
  const k = TR.foldTraining; const g = structuredClone(f); k(g);
  const before = VG.v2Stats(f);
  assert.deepEqual(g.v2.trained, { def: 2, end: 1, hp: 1 }); assert.deepEqual([g.player.training, g.v2.prep], [0, []]);
  assert.deepEqual(VG.v2Stats(g), before, 'folded or waiting, the same stats');
  assert.equal(VG.v2Stats(g).def, 12); assert.equal(VG.v2Stats(g).hp, VG.v2Stats(f).hp);
  k(g); assert.deepEqual(g.v2.trained, { def: 2, end: 1, hp: 1 }, 'folding twice changes nothing');
});

test('QT-3: a stat takes at most its cap from training (+3, health +60): the session is refused and says why, kept and waiting sessions counted together', () => {
  for (const stat of ST.TRAINED_STATS) {
    const s = morning(); s.v2.trained = { [stat]: 3 };
    assert.equal(VG.trainRoom(s, stat), 0);
    const line = G.actions(s).find((o) => o.action.type === 'train' && o.action.stat === stat);
    assert.ok(line && !line.ok, `${stat}: listed and refused`);
    assert.match(line.reason, /no further/); assert.ok(line.reason.includes(String(ST.TRAIN_STAT_CAP[stat])), line.reason);
    const r = G.advance(s, { type: 'train', stat }); assert.equal(r.ok, false); assert.equal(r.reason, line.reason);
    // a stat with room is still open
    const other = ST.TRAINED_STATS.find((k) => k !== stat);
    assert.ok(G.advance(s, { type: 'train', stat: other }).ok, `${other} still takes a session`);
  }
  // kept and waiting together: two kept and one waiting is the cap
  const s = morning(); s.v2.trained = { atk: 2 }; s.player.training = 1; s.v2.prep = ['atk'];
  assert.equal(VG.trainRoom(s, 'atk'), 0); assert.equal(VG.v2Stats(s).atk, 13);
  assert.equal(G.advance(s, { type: 'train', stat: 'atk' }).ok, false);
  // one the first session of the bout away: the room is one
  const t = morning(); t.v2.trained = { atk: 2 }; assert.equal(VG.trainRoom(t, 'atk'), 1);
  // a save that carries more than the cap (a hand-edited one) is read at the cap
  const over = fresh(); over.v2.trained = { atk: 9, hp: 9 };
  assert.equal(VG.v2Stats(over).atk, 13); assert.equal(VG.v2Stats(over).hp, 360);
  // however the sessions are spread, no stat is raised past its cap by training alone, over a whole run of sessions and bouts
  let x = morning();
  for (let i = 0; i < 12; i++) {
    x.slot = 'morning'; x.place = 'training';
    for (let n = 0; n < 2; n++) { const r = G.advance(x, { type: 'train', stat: 'viv' }); if (r.ok) { x = r.state; x.slot = 'morning'; } }
    TR.foldTraining(x); // the bout kept them
    assert.ok(VG.trainedGain(x, 'viv') <= 3 && VG.v2Stats(x).viv <= 13, `bout ${i}`);
  }
  assert.equal(x.v2.trained.viv, 3); assert.equal(VG.v2Stats(x).viv, 13);
  assert.equal(VG.trainedGain(x, 'viv'), 3);
});

test('QT-3: Orla\'s sparring is a session like the sand\'s: kept, and refused at the cap', () => {
  assert.match(src('src/simulation/roles.ts'), /trainCapRefusal\(st, a\.stat/);
  let found = 0;
  for (let day = 1; day <= 5; day++) for (const slot of ['morning', 'afternoon']) {
    const s = fresh(); s.day = day; s.slot = slot; s.place = 'training';
    if (R.ROLE_ACTIONS?.spar && R.ROLE_ACTIONS.spar.check(s, { type: 'spar', stat: 'viv' }) === null) {
      found++;
      s.v2.trained = { viv: 3 };
      assert.match(R.ROLE_ACTIONS.spar.check(s, { type: 'spar', stat: 'viv' }), /no further/);
      assert.equal(R.ROLE_ACTIONS.spar.check(s, { type: 'spar', stat: 'atk' }), null);
    }
  }
  assert.ok(found >= 1, 'Orla is on the training ground at some moment of the first days');
});

test('QT-3: an older save reads as it was, and a game that never trains keeps its state to the key', () => {
  // a save from before: sessions waiting in `prep`, no `trained`: they count for the next bout and are kept by it
  const old = fresh(); old.player.training = 1; old.v2.prep = ['viv']; delete old.v2.trained;
  assert.equal(VG.v2Stats(old).viv, 11);
  const w = G.advance(old, { type: 'fight', outcome: WON }).state; assert.deepEqual(w.v2.trained, { viv: 1 });
  // a game that never trains writes nothing: no `trained`, `prep` as it was
  const plain = fresh();
  assert.equal('trained' in plain.v2, false);
  const keys = JSON.stringify(plain.v2);
  const n = G.advance(plain, { type: 'fight', outcome: WON }).state;
  assert.equal('trained' in n.v2, false, 'a bout with no session writes no key');
  const copy = structuredClone(plain); TR.foldTraining(copy); assert.equal(JSON.stringify(copy.v2), keys, 'folding nothing writes nothing');
  assert.equal(G.hash(copy), G.hash(plain));
  // the sessions recorded before DB7 (a training count with no stat) still read as Attack, kept as such
  const ancient = fresh(); ancient.player.training = 2; delete ancient.v2.prep;
  assert.equal(VG.v2Stats(ancient).atk, 12);
  assert.deepEqual(G.advance(ancient, { type: 'fight', outcome: WON }).state.v2.trained, { atk: 2 });
  // the fingerprint of a game that trains changes with what it keeps (a stat kept is the state's, `canonical`)
  const t = fresh(); t.v2.trained = { atk: 1 };
  assert.notEqual(G.hash(t), G.hash(plain));
  // the save round-trips it
  const back = G.deserialize(G.serialize(t));
  assert.deepEqual(back.v2.trained, { atk: 1 });
});

test('QT-3: the match sheet says Ren\'s training the way it says the rival\'s, and what is kept counts in his health', () => {
  const s = fresh(); s.v2.trained = { atk: 1, viv: 3, hp: 2 };
  assert.deepEqual(VG.trainSummary(s), [{ stat: 'atk', have: 1, max: 3 }, { stat: 'viv', have: 3, max: 3 }, { stat: 'hp', have: 40, max: 60 }]);
  assert.equal(VG.healthParts(s).train, 40);
  assert.equal(VG.v2Stats(s).hp, 340); assert.equal(VG.v2Stats(s).atk, 11); assert.equal(VG.v2Stats(s).viv, 13);
  assert.deepEqual(VG.trainSummary(fresh()), []);
  const ui = src('src/ui/townUi.ts');
  assert.match(ui, /trainSummary\(s\)/); assert.match(ui, /'v2\.sheet\.trainFull' : 'v2\.sheet\.trainPart'/); assert.match(ui, /tx\('v2\.sheet\.train', \{ parts: mine \}\)/);
  // the line, in the two languages
  assert.equal(EN['v2.sheet.train'], 'Your training stays with you: {parts}.');
  assert.match(FR['v2.sheet.train'], /^Votre entraînement reste avec vous\s?: \{parts\}\.$/);
});

test('QT-3: the words: a session says it is for good and how far it goes, the refusal says the most, in the two languages with the same slots, no number of their own', () => {
  const keys = ['v2.train.stat', 'v2.train.cap', 'v2.train.log.atk', 'v2.train.log.def', 'v2.train.log.end', 'v2.train.log.viv', 'v2.train.log.hp', 'v2.spar.stat',
    'v2.sheet.train', 'v2.sheet.trainPart', 'v2.sheet.trainFull', 'v2.sheet.hp.train', 'tut.ch.prepare.body', 'tut.hint.vigour.body'];
  const slots = (s) => [...s.matchAll(/\{(\w+)(?:\|\w+)?\}/g)].map((m) => m[1]).sort().join(',');
  for (const k of keys) {
    assert.ok(EN[k] && FR[k], k); assert.equal(slots(EN[k]), slots(FR[k]), `${k}: the same slots`);
  }
  for (const k of keys.filter((x) => !x.startsWith('tut.'))) assert.doesNotMatch(EN[k] + FR[k], /\d/, `${k}: no number of its own`);
  for (const k of ['v2.train.stat', 'v2.spar.stat', 'v2.train.log.atk', 'v2.train.log.hp']) { assert.match(EN[k], /for good/); assert.match(FR[k], /pour de bon/); assert.doesNotMatch(EN[k] + FR[k], /next bout|prochain combat/); }
  for (const k of ['v2.train.stat', 'v2.spar.stat']) assert.deepEqual(slots(EN[k]).split(','), ['have', 'max', 'n', 'stat']);
  assert.deepEqual(slots(EN['v2.train.cap']).split(','), ['max', 'stat']);
  // the guide says it with the rules' own numbers
  const tut = src('src/ui/tutorial.ts');
  assert.match(tut, /tcap: TRAIN_STAT_CAP\.atk, tcapHp: TRAIN_STAT_CAP\.hp/); assert.match(tut, /tcapHp: TRAIN_STAT_CAP\.hp \}\)/);
  assert.match(EN['tut.ch.prepare.body'], /for good: up to \{sessions\} sessions before a bout, and training takes no stat past \+\{tcap\} \(health past \+\{tcapHp\}\)/);
  assert.match(EN['tut.hint.vigour.body'], /for good, up to \+\{tcapHp\}/); assert.match(FR['tut.hint.vigour.body'], /pour de bon, jusqu’à \+\{tcapHp\}/);
});

test('QT-3: the laboratory\'s player trains the next stat that has room, never a refused one', () => {
  const s = fresh(); s.slot = 'morning'; s.player.coins = 0; s.v2.trained = { atk: 3, def: 3 };
  const pick = (st) => { const a = L.POLICIES.diligent.choose(st); return a; };
  const a = pick(s);
  if (a.type === 'train') assert.ok(!['atk', 'def'].includes(a.stat), `trains ${a.stat}`);
  s.v2.trained = { atk: 3, def: 3, viv: 3, end: 3, hp: 3 };
  const b = L.POLICIES.diligent.choose(s); assert.ok(!(b.type === 'train'), 'every stat full: no session is chosen');
  // a stat that has room is the first of its order: Attack then Defence
  const f = fresh(); f.slot = 'morning'; f.player.coins = 0; const c = L.POLICIES.diligent.choose(f); assert.deepEqual([c.type, c.stat], ['train', 'atk']);
});

test('QT-3: what training does not touch: a card, the quest\'s Wyrmsteel and the gear count apart, the cap is on the training alone', () => {
  const s = fresh(); s.v2.trained = { atk: 3 }; s.v2.cards = { offers: [], taken: [], stats: { atk: 2 } };
  assert.equal(VG.v2Stats(s).atk, 10 + 3 + 2, 'the training capped at +3, the cards\' two points on top');
  s.player.items.push('tempered-blade'); assert.equal(VG.v2Stats(s).atk, 10 + 3 + 2 + 1, 'the Wyrmsteel\'s point on top');
  assert.match(src('src/combat/stats.ts'), /export const TRAIN_STAT_CAP: Record<TrainedStat, number> = \{ atk: 3, def: 3, end: 3, viv: 3, hp: 60 \};/);
  // the draught of Sister Anwen counts apart from the training's cap, once brewed (QT2-2, journal Passe CC23: tests/speed-viv1.test.mjs)
  assert.equal(VG.healthParts(s).draught, 0);
});
