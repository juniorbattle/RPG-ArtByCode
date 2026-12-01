// The training bout (the operator's request of 2026-11-29, word for word « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut du jeu avant de
// commencer le tournoi ou defi contre quelqu'un », and his sheet https://claude.ai/artifact/LByUYWzPcTk4Rf8kV23vAf, EN-1 to EN-9 all at the recommendation, journal Passe EN1): Master Corvin
// as the opponent (EN-1), a duel the game picks where every lesson comes up (EN-2), nothing at stake and nothing in the game's fingerprint (EN-3), offered at the end of the tour (EN-4), at will
// from Master Corvin (EN-7), reminded before the first real bout (EN-8), three parts (EN-5), the lessons seen at the training taken as seen (EN-6) and said whatever the browser has seen (EN-9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const V2 = await load('/src/simulation/v2.ts');
const TB = await load('/src/ui/trainingBout.ts');
const DT = await load('/src/ui/duelTutorial.ts');
const AV = await load('/src/arena/autoView.ts');
const AU = await load('/src/combat/auto.ts');
const PREP = await load('/src/simulation/v2prep.ts');
const NPC = await load('/src/narrative/npcFighters.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const FRM = await load('/src/narrative/text/fr-texts.ts');
const FR = FRM.FR_TEXTS;

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const game = (seed = 9) => { const s = G.newGame(seed, 'Ren'); G.makeV2(s); return s; };

test('EN-1 and EN-3: Master Corvin on his approved townsfolk template, a pupil\'s numbers that follow the player\'s, the hand only in the second part', () => {
  const s = game();
  const a = TB.trainingFighters(s), h = TB.trainingFighters(s, { hand: true });
  assert.equal(TB.TRAIN_FOE, 'corvin');
  assert.equal(a.foe.id, 'corvin');
  for (const k of ['hp', 'atk', 'def', 'end', 'viv']) assert.ok(Math.abs(a.foe[k] - a.ren[k] * TB.TRAIN_MIRROR) < 1e-9, `Corvin's ${k} is Ren's × ${TB.TRAIN_MIRROR}`);
  assert.ok(TB.TRAIN_MIRROR > 1 && TB.TRAIN_MIRROR < 1.5, 'a little stronger than the player, never a mannequin');
  // a stronger Ren meets a stronger Corvin: the same sort of bout for a game at its start and a game late
  const late = game(); late.v2.gear.weapon = 'duelist-sabre';
  const l = TB.trainingFighters(late);
  assert.ok(l.foe.atk >= l.ren.atk, 'Corvin\'s numbers follow Ren\'s');
  assert.equal(a.ren.hand, false);
  assert.equal(h.ren.hand, true, 'the second part is played by hand');
  // the kit's mode does not decide the first part: it is the duel that plays itself
  const m = game(); m.v2.kit.mode = 'manual';
  assert.equal(TB.trainingFighters(m).ren.hand, false);
  // the foe's weapon is the template's sword (his look: src/narrative/npcFighters.ts)
  assert.equal(NPC.NPC_FIGHTERS.corvin.look.weapon, 'sword');
});

test('EN-2: the pick reaches every lesson the training teaches, for several games, the same pick twice, never a real bout\'s seed', () => {
  assert.deepEqual([...TB.TRAIN_LESSONS].sort(), [...DT.LESSONS].filter((l) => l !== 'hand').sort(), 'every lesson of the duel played by itself');
  for (const seed of [1842, 7, 9, 21, 33]) {
    const s = game(seed), { ren, foe } = TB.trainingFighters(s);
    const p = TB.pickTrainingSeed(s, ren, foe), again = TB.pickTrainingSeed(s, ren, foe);
    assert.equal(p.seed, again.seed, 'deterministic');
    assert.equal(p.reached.length, TB.TRAIN_LESSONS.length, `game ${seed}: every lesson reached (${p.reached.join(', ')})`);
    assert.ok(TB.trainingSeeds(s, 1).includes(p.seed));
    // the training's seeds are its own: none is a rehearsal's
    const reh = new Set(PREP.rehearsalSeeds(s, 'marek'));
    assert.ok(!TB.trainingSeeds(s, 1).some((x) => reh.has(x)));
    assert.notEqual(TB.handSeed(s), p.seed);
  }
});

test('EN-2: the script oracle opens the lessons the coach opens on the replay, on the picked bout (the tests\' own oracle of tests/tutorial.test.mjs, ported)', () => {
  for (const seed of [9, 21]) {
    const s = game(seed), { ren, foe } = TB.trainingFighters(s), p = TB.pickTrainingSeed(s, ren, foe);
    const want = TB.lessonsInScript(p.result, ren, foe);
    const rp = new AV.AutoReplay(p.result, { ren, marek: foe });
    rp.drain();
    const seen = { start: 0 };
    while (!rp.over) {
      rp.step();
      const evs = rp.drain();
      if (evs.some((e) => e.type === 'ko')) break;
      for (const e of evs) for (const id of DT.lessonsOf(e)) if (!(id in seen)) seen[id] = rp.t;
      const at = DT.lessonAt(rp.t); if (at && !(at in seen)) seen[at] = rp.t;
    }
    assert.deepEqual(Object.keys(seen).sort(), Object.keys(want).sort(), `game ${seed}: the lessons the replay opens are the script's`);
    // and the bout is the duel's own: a result the game's duel gives for that seed
    const r = AU.autoDuel(ren, foe, p.seed, { log: true, trace: true });
    assert.equal(r.winner, p.result.winner);
    assert.deepEqual(r.hp, p.result.hp);
  }
});

test('EN-2: a bout that can be lost and won: Ren by the plan wins some of them and not all (a pupil\'s strength, never a bout the plan cannot lose)', () => {
  let w = 0; const N = 60, s = game(9), { ren, foe } = TB.trainingFighters(s);
  for (let i = 1; i <= N; i++) if (AU.autoWinner(AU.autoDuel(ren, foe, i * 7919)) === 0) w++;
  assert.ok(w > N * 0.25 && w < N * 0.9, `Ren wins ${w} of ${N}`);
});

test('EN-3: nothing at stake, nothing in the fingerprint: the mark is a « $ » key, an older save has none, the training\'s sheet works on a copy', () => {
  const s = game();
  const h0 = G.hash(s);
  assert.equal(V2.trained(s), false, 'a new game has done no training');
  const t = structuredClone(s); t.v2.$trained = true;
  assert.equal(V2.trained(t), true);
  assert.equal(G.hash(t), h0, 'the mark is outside the fingerprint');
  // today's game never trains
  const old = G.newGame(1, 'Ren');
  assert.equal(V2.trained(old), false);
  // the sheet's copy: an order, a plan and a mode set on it never reach the game
  let scratch = structuredClone(s);
  const four = [...scratch.v2.kit.loadout];
  for (const a of [{ type: 'setOrder', skills: [...four].reverse(), foe: 'corvin' }, { type: 'setMode', mode: 'auto' }]) {
    const r = G.advance(scratch, a); assert.ok(r.ok, r.reason); scratch = r.state;
  }
  assert.equal(scratch.v2.kit.mode, undefined, 'the copy set to auto (the game itself starts in manual, MS-1)');
  assert.ok(scratch.v2.kit.plans?.corvin, 'a plan kept for Corvin in the copy');
  assert.equal(G.hash(s), h0, 'the game itself untouched');
  assert.equal(s.v2.kit.mode, 'manual');
  assert.equal(s.v2.kit.plans, undefined);
  // the kit the training plays is the copy's, and the copy's plan is the one Ren plays against Corvin
  const kitOf = (x) => TB.trainingFighters(x).ren.skills.map((k) => k.id).join();
  assert.notEqual(kitOf(scratch), kitOf(s), 'the plan set on the sheet is the one the training plays');
});

test('EN-3: the arena\'s training touches the game only through the mark, written when part 1 ends (source)', () => {
  const page = src('src/ui/playArena.ts');
  const i = page.indexOf('async function startTraining'), j = page.indexOf('/** a rehearsed bout watched again'), fn = page.slice(i, j);
  assert.ok(i > 0 && j > i);
  // no action, no outcome, no pending result, no cards: the game's own act is never called, and the only save is the mark's
  assert.doesNotMatch(fn, /__game\.act|\.act\(|advance\(|\$pending|pendingOffer|mountCards|applyChallenge|type: 'fight'|challengeResult/);
  assert.equal((fn.match(/writeSave\(/g) ?? []).length, 1);
  assert.match(fn, /if \(part === 1 && real\.v2 && !real\.v2\.\$trained\) \{ real\.v2\.\$trained = true; writeSave\(real\); \}/);
  // the training plays a copy of the game with the sheet's kit; the real state is only marked
  assert.match(fn, /const st = trainingState\(real\)/);
  assert.match(src('src/ui/trainingBout.ts'), /structuredClone\(s\)/);
  // the address: `train=1` and `train=2`, after the rehearsal's review and before a real bout
  assert.match(page, /const train = b\.params\.get\('train'\);\n\s*if \(\(train === '1' \|\| train === '2'\) && isV2\(st\)\)/);
  // empty stands on the lists, as a challenge in town
  assert.match(fn, /piece: 'lices', empty: true/);
});

test('EN-9 and EN-5: the coach says every lesson whatever the browser has seen, the second part says the first and the manual one only (source)', () => {
  const dt = src('src/ui/duelTutorial.ts'), fn = src('src/ui/playArena.ts');
  assert.match(dt, /\(!this\.opts\.always && lessonSeen\(id\)\)/);
  assert.match(dt, /\(this\.opts\.only && !this\.opts\.only\.includes\(id\)\)/);
  assert.match(dt, /tx\(this\.opts\.step \?\? 'tut\.duel\.step'\)/);
  assert.match(fn, /\{ always: true, step: 'train\.lesson\.step', \.\.\.\(part === 2 \? \{ only: \['start', 'hand'\] as const \} : \{\}\) \}/);
  // what it says is marked seen as ever (EN-6): the first real bout holds only what the training did not reach
  assert.match(dt, /mark\(\[id\]\); this\.said\.add\(id\);/);
});

test('EN-4, EN-7, EN-8: offered after the tour, at will from Master Corvin, a line on the first bout\'s sheet and the eve\'s hint while it is not done (source)', () => {
  const town = src('src/ui/townUi.ts'), tu = src('src/ui/tutorial.ts');
  // after the tour, done or left, once, never for a game already trained
  assert.match(town, /await this\.tour\(\);\n[^\n]*\n\s*if \(!trained\(this\.st\)\) \{\n[^\n]*\n\s*const yes = await offerTraining\(\);/);
  assert.match(town, /if \(yes\) \{ this\.welcomed = true; this\.openTraining\(\); return; \}/);
  // Master Corvin's dialogue: a line of its own, no slot (no action), back to him on Esc
  assert.match(town, /if \(who === 'corvin' && isV2\(st\)\) \{ const b = el\('button', 'pm-btn', `<span>\$\{esc\(tx\('train\.corvin'\)\)\}<\/span>`\); b\.addEventListener\('click', \(\) => this\.openTraining\(\(\) => this\.openPerson\(who\)\)\)/);
  // the sheet reminder on a bout's and a challenge's sheet until the training is done or a bout fought
  assert.match(town, /return !trained\(s\) && !s\.v2\?\.\$notes\?\.length \?/);
  assert.equal((town.match(/this\.trainReminder\(s\)/g) ?? []).length, 2);
  // the eve's hint
  assert.match(tu, /if \(id === 'eve'\) return `\$\{tx\(k, \{ odo: nameOf\('odo'\), room: STRONGROOM \}\)\}\$\{trained\(s\) \? '' : `\\n\$\{tx\('tut\.hint\.eve\.train'/);
  // the guide says where it is
  assert.match(tu, /tx\('tut\.ch\.prepare\.train', \{ corvin: nameOf\('corvin'\) \}\)/);
  // a tutorial's: the five bands only with the tutorial (a driven browser keeps the sheet alone)
  assert.match(town, /if \(this\.host\.tutorial\) setTimeout\(\(\) => void runTour\(scratch, TRAIN_STEPS/);
});

test('EN-5: the sheet\'s five bands light elements the page has, on a plain ground over the sheet', () => {
  const tu = src('src/ui/tutorial.ts'), sk = src('src/ui/skills.ts'), town = src('src/ui/townUi.ts');
  const steps = [...tu.matchAll(/at: '([^']+)'/g)].map((m) => m[1]).filter((x) => x.startsWith('.'));
  assert.deepEqual(steps, ['.pm-vs', '.sk-places', '.sk-tiles', '.sk-modebox']);
  assert.match(town, /class="pm-vs"/);
  for (const c of ['sk-places', 'sk-tiles', 'sk-modebox']) assert.ok(sk.includes(c), c);
  assert.match(tu, /\.pm-overlay\.pm-band\.tu-band\.tu-solid\{background:var\(--ds-ink\)/);
  assert.match(town, /TRAIN_WORDS, true\)/);
  assert.equal(tu.match(/\{ title: 'train\.s\d\.title'/g).length, 5);
});

test('the texts: every training key in both languages with the same slots, the name capitalised where a sentence begins, the figures never written in a text', () => {
  const OLD = new Set(['train.label', 'train.closed', 'train.sharp', 'train.log']);
  const keys = Object.keys(EN).filter((k) => (k.startsWith('train.') && !OLD.has(k)) || k === 'tut.hint.eve.train' || k === 'tut.ch.prepare.train');
  assert.ok(keys.length === 36, `${keys.length} keys`);
  const slots = (t) => [...String(t).matchAll(/\{([a-z]+)(?:\|[a-z]+)?\}/gi)].map((m) => m[1]).sort().join();
  for (const k of keys) {
    assert.ok(FR[k] !== undefined, `${k} in French`);
    assert.equal(slots(FR[k]), slots(EN[k]), `${k}: the same slots`);
    assert.doesNotMatch(String(EN[k]), /\d/, `${k}: no figure written in an English text`);
    assert.doesNotMatch(String(FR[k]), /\d/, `${k}: no figure written in a French text`);
  }
  for (const k of ['train.offer.body', 'train.result.nothing', 'tut.hint.eve.train']) { assert.doesNotMatch(EN[k], /\|cap/, k); assert.match(FR[k], /\{corvin\|cap\}/, k); } // (the English name is already capitalised)
  assert.match(FR['train.reminder'], /\{corvin\|cap\} vous attend/);
});

test('the guide and the documents say the training; AGENTS.md says it is built', () => {
  assert.match(EN['tut.ch.prepare.train'], /training bout/);
  const agents = src('AGENTS.md');
  assert.match(agents, /The training bout/);
  assert.match(agents, /src\/ui\/trainingBout\.ts/);
});
