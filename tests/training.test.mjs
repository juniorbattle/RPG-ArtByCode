// The training bout (the operator's request of 2026-11-29, word for word « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut du jeu avant de
// commencer le tournoi ou defi contre quelqu'un », and his sheet https://claude.ai/artifact/LByUYWzPcTk4Rf8kV23vAf, EN-1 to EN-9 all at the recommendation, journal Passe EN1): Master Corvin
// as the opponent (EN-1), a duel the game picks where every lesson comes up (EN-2), nothing at stake and nothing in the game's fingerprint (EN-3), offered at the end of the tour (EN-4), at will
// from Master Corvin (EN-7), reminded before the first real bout (EN-8), one bout by hand (the operator's AU-2 of journal Passe RT2, which replaced EN-5's three parts), the lessons seen at
// the training taken as seen (EN-6) and said whatever the browser has seen (EN-9).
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
const AMT = await load('/src/combat/autoMatch.ts');
const PREP = await load('/src/simulation/v2prep.ts');
const NPC = await load('/src/narrative/npcFighters.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const FRM = await load('/src/narrative/text/fr-texts.ts');
const FR = FRM.FR_TEXTS;

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const game = (seed = 9) => { const s = G.newGame(seed, 'Ren'); G.makeV2(s); return s; };

test('EN-1, EN-3 and AU-2: Master Corvin on his approved townsfolk template, a pupil\'s numbers that follow the player\'s, the bout by the player\'s hand', () => {
  const s = game();
  const a = TB.trainingFighters(s), plan = TB.trainingFighters(s, { hand: false });
  assert.equal(TB.TRAIN_FOE, 'corvin');
  assert.equal(a.foe.id, 'corvin');
  // his health and his arm make him strong; his Endurance and his Defence are Ren's (the operator's « Oui, les deux », journal Passe JR2; the numbers written out)
  const K = { hp: 2.7, atk: 2.2, def: 1, end: 1, viv: 1.1 };
  assert.deepEqual({ ...TB.TRAIN_STRENGTH }, K);
  for (const k of ['hp', 'atk', 'def', 'end', 'viv']) assert.ok(Math.abs(a.foe[k] - a.ren[k] * K[k]) < 1e-9, `Corvin's ${k} is Ren's × ${K[k]}`);
  assert.deepEqual(a.foe.style.react, { guard: 0.2, dodge: 0.05 }, 'he answers a skill as a rival does, with his points, and never by chance');
  assert.deepEqual([a.foe.style.dodge, a.foe.style.guard], [AMT.autoFightersFor(s, 'corvin', 0, 0, {}).foe.style.dodge, AMT.autoFightersFor(s, 'corvin', 0, 0, {}).foe.style.guard], 'his template\'s guard and dodge against the light attack, unchanged');
  // a stronger Ren meets a stronger Corvin: the same sort of bout for a game at its start and a game late
  const late = game(); late.v2.gear.weapon = 'duelist-sabre';
  const l = TB.trainingFighters(late);
  assert.ok(l.ren.atk > a.ren.atk && Math.abs(l.foe.atk - l.ren.atk * 2.2) < 1e-9, 'Corvin\'s numbers follow Ren\'s');
  assert.equal(a.ren.hand, true, 'AU-2: the training is played by hand');
  assert.equal(plan.ren.hand, false, 'the plan\'s duel, the measure of his strength');
  // an older save's mode does not decide the training: the hand alone (journal Passe CC11)
  const m = game(); m.v2.kit.mode = 'auto';
  assert.equal(TB.trainingFighters(m).ren.hand, true);
  // the foe's weapon is the template's sword (his look: src/narrative/npcFighters.ts)
  assert.equal(NPC.NPC_FIGHTERS.corvin.look.weapon, 'sword');
});

test('EN-2 under AU-2: a quick hand and a slow one both meet every lesson on the picked bout, for several games, the same pick twice, never a rehearsal\x27s seed', () => {
  // (and the answers': Master Corvin carries a protection and no skill that strikes, so nothing of his can be answered; the lesson waits for the first bout, journal Passe CC25)
  assert.deepEqual([...TB.TRAIN_LESSONS].sort(), [...DT.LESSONS].filter((l) => l !== 'hand' && l !== 'answer').sort(), 'every lesson but the hand\x27s own and the answers\x27, said as the bout begins');
  for (const seed of [1842, 7, 9, 21, 33]) {
    const s = game(seed), { ren, foe } = TB.trainingFighters(s);
    const p = TB.pickTrainingSeed(s, ren, foe), again = TB.pickTrainingSeed(s, ren, foe);
    assert.equal(p.seed, again.seed, 'deterministic');
    for (const [from, every] of TB.TRAIN_HANDS) {
      const got = TB.lessonsInScript(AU.autoDuel(ren, foe, p.seed, { log: true, trace: true, commands: TB.modelHand(ren, from, every) }), ren, foe);
      assert.deepEqual(TB.TRAIN_LESSONS.filter((l) => !(l in got)), [], `game ${seed}, a press every ${every} s: every lesson`);
    }
    assert.equal(p.reached.length, TB.TRAIN_LESSONS.length);
    assert.ok(TB.trainingSeeds(s).includes(p.seed));
    // the training's seeds are its own: none is a rehearsal's
    const reh = new Set(PREP.rehearsalSeeds(s, 'marek'));
    assert.ok(!TB.trainingSeeds(s).some((x) => reh.has(x)));
    // the arena begins with the duel nobody has pressed yet
    assert.deepEqual(p.result.hp, AU.autoDuel(ren, foe, p.seed, { log: true, trace: true }).hp);
  }
});

test('EN-2: the script oracle opens the lessons the coach opens on the replay, on the picked bout played by a hand that presses (the tests\x27 own oracle of tests/tutorial.test.mjs, ported)', () => {
  for (const seed of [9, 21]) {
    const s = game(seed), { ren, foe } = TB.trainingFighters(s), p = TB.pickTrainingSeed(s, ren, foe);
    const commands = TB.modelHand(ren, ...TB.TRAIN_HANDS[0]), played = AU.autoDuel(ren, foe, p.seed, { log: true, trace: true, commands });
    const want = TB.lessonsInScript(played, ren, foe);
    const rp = new AV.AutoReplay(played, { ren, marek: foe });
    rp.drain();
    const seen = { start: 0 };
    while (!rp.over) {
      rp.step();
      const evs = rp.drain();
      if (evs.some((e) => e.type === 'ko')) break;
      for (const e of evs) for (const id of DT.lessonsOf(e)) if (!(id in seen)) seen[id] = rp.t;
      const at = DT.lessonAt(rp.t); if (at && !(at in seen)) seen[at] = rp.t;
    }
    assert.deepEqual(Object.keys(seen).sort(), Object.keys(want).sort(), `game ${seed}: the lessons the replay opens are the script\x27s`);
  }
});

test('EN-2: a bout that can be lost and won: Ren by the plan wins some of them and not all (a pupil\x27s strength, never a bout the plan cannot lose)', () => {
  let w = 0; const N = 60, s = game(9), { ren, foe } = TB.trainingFighters(s, { hand: false });
  for (let i = 1; i <= N; i++) if (AU.autoWinner(AU.autoDuel(ren, foe, i * 7919)) === 0) w++;
  assert.ok(w > N * 0.25 && w < N * 0.9, `Ren wins ${w} of ${N}`);
});

test('JR2 / JR3: at the training a player who launches his skills breaks Corvin two or three times or more, both fighters fall, and most of Ren\'s skills land (the operator\'s first remark of his trial: « il est plus dur pour le rival/adversaire de tomber en rupture [...] les super et competences offesnsive se font souvent garder/esquiver »)', () => {
  let n = 0, blows = 0, stopped = 0; const brk = [0, 0];
  for (const seed of [1842, 7, 9]) {
    const { ren, foe } = TB.trainingFighters(game(seed)), big = new Set(ren.skills.filter((a) => a.power).map((a) => a.id));
    for (let i = 1; i <= 40; i++) {
      const r = AU.autoDuel(ren, foe, i * 7919 + seed, { log: true, commands: TB.modelHand(ren, 2, 3) });
      n++; brk[0] += r.n[0].breaks; brk[1] += r.n[1].breaks;
      for (const e of r.log) if (big.has(e.act)) { if (e.who === ren.id && e.ev === 'hit') blows++; else if (e.who === ren.id ? e.ev === 'guarded' || e.ev === 'dodged' : e.ev === 'parry') { blows++; stopped++; } }
    }
  }
  assert.ok(brk[1] / n > 2 && brk[1] / n < 4, `Corvin is broken ${(brk[1] / n).toFixed(2)} times a bout (0.04 before JR2, once after it)`);
  assert.ok(brk[0] / n > 0.5 && brk[0] / n < 2, `Ren ${(brk[0] / n).toFixed(2)} without a reaction: his own answers are what keeps him up`);
  assert.ok(stopped / blows > 0.08 && stopped / blows < 0.35, `${Math.round(100 * stopped / blows)} % of Ren's skill blows stopped (68 % before)`);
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
  // the sheet's copy: an order set on it never reaches the game (no plan, no mode: the hand alone, journal Passe CC11)
  let scratch = structuredClone(s);
  const four = [...scratch.v2.kit.loadout];
  { const r = G.advance(scratch, { type: 'setOrder', skills: [...four].reverse() }); assert.ok(r.ok, r.reason); scratch = r.state; }
  assert.deepEqual(scratch.v2.kit.order, [...four].reverse(), 'the order set in the copy');
  assert.equal(G.hash(s), h0, 'the game itself untouched');
  assert.equal(s.v2.kit.order, undefined);
  assert.ok(!('mode' in s.v2.kit) && !('plans' in s.v2.kit) && !('tactic' in s.v2.kit), 'a game holds no mode, plan or tactic');
  // the kit the training plays is the copy's: the order set on the sheet is the one Ren plays against Corvin
  const kitOf = (x) => TB.trainingFighters(x).ren.skills.map((k) => k.id).join();
  assert.notEqual(kitOf(scratch), kitOf(s), 'the order set on the sheet is the one the training plays');
});

test('EN-3: the arena\'s training touches the game only through the mark, written when the bout ends (source)', () => {
  const page = src('src/ui/playArena.ts');
  const i = page.indexOf('async function startTraining'), j = page.indexOf('/** a rehearsed bout watched again'), fn = page.slice(i, j);
  assert.ok(i > 0 && j > i);
  // no action, no outcome, no pending result, no cards: the game's own act is never called, and the only save is the mark's (written when the one bout ends)
  assert.doesNotMatch(fn, /__game\.act|\.act\(|advance\(|\$pending|pendingOffer|mountCards|applyChallenge|type: 'fight'|challengeResult/);
  assert.equal((fn.match(/writeSave\(/g) ?? []).length, 1);
  assert.match(fn, /if \(real\.v2 && !real\.v2\.\$trained\) \{ real\.v2\.\$trained = true; writeSave\(real\); \}/);
  // the training plays a copy of the game with the sheet's kit; the real state is only marked
  assert.match(fn, /const st = trainingState\(real\)/);
  assert.match(src('src/ui/trainingBout.ts'), /structuredClone\(s\)/);
  // the address: `train=1`, after the rehearsal's review and before a real bout
  assert.match(page, /if \(b\.params\.get\('train'\) === '1' && isV2\(st\)\) \{ await startTraining\(b, st\); return; \}/);
  // empty stands on the lists, as a challenge in town
  assert.match(fn, /piece: 'lices', empty: true/);
});

test('EN-9 and AU-2: the coach says every lesson whatever the browser has seen, in the one bout (source)', () => {
  const dt = src('src/ui/duelTutorial.ts'), fn = src('src/ui/playArena.ts');
  assert.match(dt, /\(!this\.opts\.always && lessonSeen\(id\)\)/);
  assert.match(dt, /tx\(this\.opts\.step \?\? 'tut\.duel\.step'\)/);
  assert.match(fn, /\{ always: true, step: 'train\.lesson\.step' \}/);
  assert.doesNotMatch(dt, /opts\.only/);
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

test('EN-5 under AU-2: the sheet\'s bands light elements the page has, on a plain ground over the sheet', () => {
  const tu = src('src/ui/tutorial.ts'), sk = src('src/ui/skills.ts'), town = src('src/ui/townUi.ts');
  const steps = [...tu.matchAll(/at: '([^']+)'/g)].map((m) => m[1]).filter((x) => x.startsWith('.'));
  assert.deepEqual(steps, ['.pm-vs', '.sk-places', '.sk-tiles']);
  assert.match(town, /class="pm-vs"/);
  for (const c of ['sk-places', 'sk-tiles']) assert.ok(sk.includes(c), c);
  assert.ok(!sk.includes('sk-modebox'), 'no mode switch on the skills page (AU-1)');
  assert.match(tu, /\.pm-overlay\.pm-band\.tu-band\.tu-solid\{background:var\(--ds-ink\)/);
  assert.match(town, /TRAIN_WORDS, true\)/);
  assert.equal(tu.match(/\{ title: 'train\.s\d\.title'/g).length, 4);
  // the training's sheet is the hand's
  assert.doesNotMatch(town, /scratch\.v2\.kit\.mode/, 'no mode to set on the copy: the hand alone (journal Passe CC11)');
});

test('the texts: every training key in both languages with the same slots, the name capitalised where a sentence begins, the figures never written in a text', () => {
  const OLD = new Set(['train.label', 'train.closed', 'train.sharp', 'train.log']);
  const keys = Object.keys(EN).filter((k) => (k.startsWith('train.') && !OLD.has(k)) || k === 'tut.hint.eve.train' || k === 'tut.ch.prepare.train');
  assert.ok(keys.length === 31, `${keys.length} keys`);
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

test('the training\'s advice names Master Corvin himself, never his champion, in both languages (journal Passe JR1); a fight with him in town keeps his champion', async () => {
  const NB = await load('/src/ui/notebook.ts'), T = await load('/src/narrative/text/index.ts');
  const inFrench = (f) => { T.useLanguage('fr', FR); try { return f(); } finally { T.useLanguage('en'); } };
  const a = { k: 'dodged', n: 4 };
  assert.match(NB.adviceText(a, 'corvin', 'Master Corvin'), /^Master Corvin dodged 4 of your big blows/);
  assert.match(inFrench(() => NB.adviceText(a, 'corvin', 'maître Corvin')), /^maître Corvin a esquivé 4 de vos gros coups/);
  assert.match(NB.adviceText(a, 'corvin'), /champion dodged 4/);
  // the note's own lines pass the name on to its advice, and the training's result gives it to both and begins the sentence with a capital
  assert.match(src('src/ui/notebook.ts'), /adviceText\(n\.advice, n\.foe, as\)/);
  const pa = src('src/ui/playArena.ts');
  assert.match(pa, /adviceHtml\(note, raw\)/);
  assert.match(pa, /cap\(adviceText\(note\.advice, note\.foe, as\)\)/);
});

test('the guide and the documents say the training; AGENTS.md says it is built', () => {
  assert.match(EN['tut.ch.prepare.train'], /training bout/);
  const agents = src('AGENTS.md');
  assert.match(agents, /The training bout/);
  assert.match(agents, /src\/ui\/trainingBout\.ts/);
});
