// The opening of the game (the operator's request of 2026-11-30, word for word « nous allons aussi prevoir une cinematique runtime d'ouverture du jeu afin d'avoir une introduction
// concrete avant de mettre le focus sur notre scene de depart par la suie », his answer of 2026-12-01 « j'aimerai plutot un plan sur la ville festif vu de dessus avec l'apercu de la
// populace dynamaque avec un jeu de camera qui navigue et des transitions vers les divers districts. une inspiration comme final fantasy 9 avec la ville d'alexandrie et son cote
// festif avant de rencentrer sur le protagoniste vivi », then « moins haut » and « camera moins haut encore », his sheet OV-1 to OV-7 read back seven of seven at the recommendation,
// journal Passe OV2; then, 2026-12-02, « CONCERNANT NOTRE CINEMATIQUE JE PREFERAIS un bon texte narrative qui explique la trame narrative plutot que des titres de lieux ... par
// ailleurs on ne voit pas la zone marchande  bref la scene d'ouverture est a optimiser » and, on the sheet OR-1 to OR-5, « Tout recommandé », journal Passes OV3 / OV4): the plan
// (three shots, one a district, the cross-fades), the camera from 14° down to 8° and the calm version, the black, the title, the narration's eight lines and their times, the
// quay's own shot along the merchant district to Ren, the crowd and the bunting the game itself shows, when it plays and where it leads, the mark outside the fingerprint, the
// words in both languages, and the places of the code that carry it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const OP = await load('/src/ui/opening.ts');
const R = await load('/src/simulation/v2react.ts');
const PL = await load('/src/simulation/v2places.ts');
const PLAY = await load('/src/ui/play.ts');
const { CameraGraph } = await load('/src/app/CameraGraph.ts');
const { WALK } = await load('/src/architecture/StreetComposer.ts');
const { EN } = await load('/src/narrative/text/en.ts');
const CARRY = await load('/src/ui/openingCarry.ts');
const FR = (await load('/src/narrative/text/fr-texts.ts')).FR_TEXTS;

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const game = (seed = 9) => { const s = G.newGame(seed, 'Ren'); G.makeV2(s); return s; };
const q = (s) => new URLSearchParams(s);
const DEG = 180 / Math.PI;
/** the film's timings from the real texts, as the pages compute them */
const secsIn = (table) => (key) => OP.lineSecs(table[key].replace('{name}', 'Ren'));
const { slots, cues } = OP.timeline(secsIn(EN));
/** the player's spawn on the quay, where the quay's shot ends (src/characters/ActorSystem.ts) */
const REN = [-7.5, 1.8];
const ALL_KEYS = ['open.story.1', 'open.story.2', 'open.story.3', 'open.story.4', 'open.story.5', 'open.story.6', 'open.story.7', 'open.story.8'];

test('OV-1 and OR-3: three shots of survey in the order the Cité\'s ways run, then the quay\'s own; the next starts as the last one\'s cross-fade does; about a minute in all', () => {
  assert.deepEqual(OP.SURVEY.map((s) => s.kind), ['forecourt', 'training', 'festival']);
  assert.deepEqual(OP.SURVEY.map((s) => s.place), ['forecourt', 'training', 'lanterns'], 'the Arena Forecourt, the Training Ground, the Festival Square');
  for (const [lang, table] of [['English', EN], ['French', FR]]) {
    const t = OP.timeline(secsIn(table)), quay = OP.quayPlan(secsIn(table));
    assert.equal(t.slots.length, 3);
    for (let i = 1; i < t.slots.length; i++) assert.ok(Math.abs(t.slots[i].start - (t.slots[i - 1].end - OP.TIMES.cross)) < 1e-9, `shot ${i + 1} starts as the cross-fade begins`);
    assert.ok(t.total > 36 && t.total < 46, `${lang}: the survey lasts about 40 s (${t.total.toFixed(1)})`);
    assert.ok(quay.total > 13 && quay.total < 22, `${lang}: the quay's shot (${quay.total.toFixed(1)})`);
    assert.ok(t.total + quay.total >= 52 && t.total + quay.total <= 62, `${lang}: « environ 55 à 60 s » (${(t.total + quay.total).toFixed(1)})`);
    for (const s of t.slots) assert.ok(s.end - s.start >= s.shot.min - 1e-9, 'never shorter than its least');
  }
  assert.ok(OP.TIMES.cross >= 1.2 && OP.TIMES.cross <= 2.4, 'a cross-fade, not a cut and not a long drift');
  for (const s of OP.SURVEY) assert.ok(s.min > OP.TIMES.cross * 4, 'long enough to be seen whole between its cross-fades');
});

test('OR-1: eight lines in their order, two over the parvis, two over the lists, one over the hall\'s square, three over the quay; each long enough to be read', () => {
  assert.deepEqual(Object.values(OP.STORY).flat(), ALL_KEYS);
  assert.deepEqual([OP.STORY.forecourt.length, OP.STORY.training.length, OP.STORY.festival.length, OP.STORY.quay.length], [2, 2, 1, 3]);
  assert.equal(OP.lineSecs(''), 3.6, 'a short line still stays');
  assert.equal(OP.lineSecs('x'.repeat(400)), 6.5, 'a long one does not stay for ever');
  for (const table of [EN, FR]) for (const k of ALL_KEYS) {
    const text = table[k].replace('{name}', 'Ren'), secs = secsIn(table)(k), whole = secs - 2 * OP.TIMES.lineFade;
    assert.ok(text.length / whole <= 27, `${k}: ${(text.length / whole).toFixed(1)} characters a second once whole`);
    assert.ok(text.length <= 90, `${k}: two lines at most on a phone held sideways (${text.length})`);
  }
});

test('OR-2 and OR-5: one line at a time, each inside its own shot, after the title and clear of the cross-fades; they go by themselves', () => {
  for (const table of [EN, FR]) {
    const { slots: sl, cues: c } = OP.timeline(secsIn(table));
    assert.equal(c.length, 5);
    for (let i = 1; i < c.length; i++) assert.ok(c[i].at >= c[i - 1].at + c[i - 1].secs + OP.TIMES.lineGap - 1e-9, 'never two at once');
    let n = 0;
    for (const s of sl) for (const key of OP.STORY[s.shot.kind]) {
      const cue = c[n++];
      assert.equal(cue.key, key);
      const from = s.start + (s.index === 0 ? OP.TIMES.titleAt + OP.TIMES.titleFor : OP.TIMES.cross);
      const to = s.end - (s.index === sl.length - 1 ? OP.TIMES.tail : OP.TIMES.cross);
      assert.ok(cue.at >= from - 1e-9, `${key} waits for its shot to be whole`);
      assert.ok(cue.at + cue.secs <= to + 1e-9, `${key} is over before the shot leaves`);
    }
  }
  // at each moment: the line due and its fades; the veil holds from the first line of a run to its last, and no frame jumps
  const total = OP.timeline(secsIn(EN)).total, dt = 1 / 30;
  let prevL = 0, prevV = 0, prevKey = null, order = [];
  for (let t = 0; t <= total; t += dt) {
    const s = OP.storyAt(cues, t);
    assert.ok(s.opacity >= 0 && s.opacity <= 1 && s.veil >= 0 && s.veil <= 1);
    assert.ok(s.opacity <= s.veil + 1e-9, 'a line is never without its veil');
    if (s.cue && s.cue.key !== prevKey) { order.push(s.cue.key); prevKey = s.cue.key; prevL = 0; }
    assert.ok(Math.abs(s.opacity - prevL) < 0.08 || !s.cue, 'a line fades, it never pops');
    assert.ok(Math.abs(s.veil - prevV) < 0.08, 'the veil fades too');
    assert.ok(!(s.cue && OP.titleAt(t) > 0), `title and line together at ${t.toFixed(2)} s`);
    prevL = s.opacity; prevV = s.veil;
  }
  assert.deepEqual(order, ALL_KEYS.slice(0, 5));
  const between = cues[0].at + cues[0].secs + OP.TIMES.lineGap / 2;
  assert.equal(OP.storyAt(cues, between).cue, null);
  assert.ok(OP.storyAt(cues, between).veil > 0.99, 'the veil does not blink between two lines');
});

test('OR-4: the game\'s title at the start, before the first line; no district\'s card any more, and no place name', () => {
  assert.equal(OP.titleAt(0), 0);
  assert.equal(OP.titleAt(OP.TIMES.titleAt + OP.TIMES.titleFor / 2), 1);
  assert.ok(OP.TIMES.titleAt < 2, 'at the start');
  assert.ok(cues[0].at >= OP.TIMES.titleAt + OP.TIMES.titleFor, 'the first line after the title');
  assert.equal(OP.cardsAt, undefined);
  for (const k of ['open.card.forecourt', 'open.card.training', 'open.card.festival']) { assert.equal(EN[k], undefined); assert.equal(FR[k], undefined); }
  for (const f of ['src/ui/playOpening.ts', 'src/ui/quayShot.ts']) assert.doesNotMatch(src(f), /showZoneCard|placeName/);
});

test('OV-2: the camera starts at 14° and comes down to 8°, never above 14°, easing in and out; the pivot, the yaw and the distance glide with it', () => {
  assert.deepEqual({ ...OP.PITCH }, { from: 14, to: 8 });
  for (const shot of OP.SURVEY) {
    let last = Infinity;
    for (let k = 0; k <= 100; k++) {
      const p = OP.cameraAt(shot, k / 100), deg = p.pitch * DEG;
      assert.ok(deg <= 14 + 1e-9 && deg >= 8 - 1e-9, `${shot.kind}: ${deg.toFixed(2)}° at ${k}%`);
      assert.ok(deg <= last + 1e-9, 'it only comes down');
      last = deg;
    }
    const a = OP.cameraAt(shot, 0), z = OP.cameraAt(shot, 1), mid = OP.cameraAt(shot, 0.5);
    assert.ok(Math.abs(a.pitch * DEG - 14) < 1e-9 && Math.abs(z.pitch * DEG - 8) < 1e-9);
    // the glide eases at both ends: the first and last hundredth move far less than the middle's
    const step = (u) => Math.abs(OP.cameraAt(shot, u + 0.01).pitch - OP.cameraAt(shot, u).pitch);
    assert.ok(step(0) < step(0.5) / 8 && step(0.99) < step(0.5) / 8, 'rule 6 bis: a camera move eases in and out');
    assert.ok(z.dist < a.dist, 'the distance closes');
    assert.notEqual(a.tx, z.tx, 'the pivot travels over the place');
    assert.equal(a.fov, 36); assert.equal(mid.shift, 0);
  }
});

test('OV-7: the calm version holds each shot\'s camera at 14°, the same pose all along, nothing glides', () => {
  for (const shot of OP.SURVEY) {
    const first = OP.cameraAt(shot, 0, true);
    for (const u of [0, 0.25, 0.5, 0.75, 1]) assert.deepEqual(OP.cameraAt(shot, u, true), first);
    assert.ok(Math.abs(first.pitch * DEG - 14) < 1e-9);
    assert.deepEqual(first, OP.cameraAt(shot, 0), 'the first pose of the full version');
  }
});

test('OR-3: the quay\'s shot walks the merchant district from its bridge end to Ren: the frontage, the forge, the stalls, with the district\'s own framings, on the ground the visibility bake covers', () => {
  for (const table of [EN, FR]) {
    const plan = OP.quayPlan(secsIn(table));
    assert.deepEqual(plan.cues.map((c) => c.key), ['open.story.6', 'open.story.7', 'open.story.8']);
    assert.ok(plan.cues[0].at >= OP.QUAY.lead - 1e-9 && plan.total >= plan.cues[2].at + plan.cues[2].secs);
    const dt = 1 / 60, graph = new CameraGraph(), framings = [];
    let prev = OP.quayFocus(0, plan, REN), maxSpeed = 0, zone = null;
    assert.deepEqual(prev, [22, 1.2], 'it begins among the frontage');
    for (let t = dt; t <= plan.total + 1e-9; t += dt) {
      const p = OP.quayFocus(t, plan, REN);
      assert.ok(p[0] <= prev[0] + 1e-9, 'it never turns back along the quay');
      assert.ok(p[0] >= WALK.x0 && p[0] <= WALK.x1 && p[1] >= WALK.z0 && p[1] <= WALK.z1, `on the quay (${p.map((v) => v.toFixed(2))})`);
      maxSpeed = Math.max(maxSpeed, Math.hypot(p[0] - prev[0], p[1] - prev[1]) / dt);
      zone = graph.zoneFor(p[0], p[1], zone);
      if (framings[framings.length - 1] !== zone) framings.push(zone);
      prev = p;
    }
    assert.deepEqual(framings, ['D', 'C', 'B'], 'the frontage (D), the forge (C), the stalls and Ren (B): never the establishing view');
    assert.ok(maxSpeed < 5.6, `no faster than Ren runs (${maxSpeed.toFixed(2)} m/s)`);
    assert.deepEqual(OP.quayFocus(plan.total, plan, REN), REN, 'it ends where Ren stands');
    // at rest at both ends, and each line's end finds the walk at its landmark
    const speed = (t) => Math.hypot(...OP.quayFocus(t + dt, plan, REN).map((v, i) => v - OP.quayFocus(t, plan, REN)[i])) / dt;
    assert.ok(speed(0) < 0.2, 'it sets off gently');
    assert.ok(speed(plan.cues[2].at + plan.cues[2].secs - 2 * dt) < 0.2, 'and comes to rest on Ren');
    const knot = (i) => OP.quayFocus(plan.cues[i].at + plan.cues[i].secs, plan, REN);
    assert.ok(Math.hypot(knot(0)[0] - 15, knot(0)[1] - 1.2) < 1e-6 && Math.hypot(knot(1)[0] - 5, knot(1)[1] - 0.8) < 1e-6);
  }
});

test('OV-7 on the quay: under the game\'s reduced motion three still views, a line each, joined by a dip through the page\'s ink that hides each change', () => {
  const plan = OP.quayPlan(secsIn(EN)), dt = 1 / 60;
  const seen = [];
  let prevView = 0, prevDip = OP.quayDip(0, plan);
  assert.equal(prevDip, 0);
  for (let t = 0; t <= plan.total; t += dt) {
    const p = OP.quayFocus(t, plan, REN, true), v = OP.quayView(t, plan), dip = OP.quayDip(t, plan);
    if (!seen.some((s) => s[0] === p[0] && s[1] === p[1])) seen.push(p);
    if (v !== prevView) assert.ok(dip > 0.93, `the view changes in the dark (${dip.toFixed(2)})`);
    assert.ok(Math.abs(dip - prevDip) < 0.08, 'the ink fades, it never cuts');
    prevView = v; prevDip = dip;
  }
  assert.deepEqual(seen, [[18, 1.2], [9, 0.8], REN]);
  assert.equal(OP.quayDip(plan.total, plan), 0, 'it ends in the light, on Ren');
});

test('OV-1 and TR-1: the cross-fades and the black: no jump at 30 frames a second, the first shot from black, never back to black (the last picture fades into the quay)', () => {
  const { total } = OP.timeline(secsIn(EN));
  const dt = 1 / 30;
  let maxBlack = 0, prevB = OP.blackAt(0);
  assert.ok(prevB > 0.999, 'it opens from black');
  assert.ok(OP.blackAt(OP.TIMES.fadeIn + 0.05) < 0.001, 'the black has lifted when the fade-in ends');
  for (const t of [total - 1.4, total - 0.5, total, total + 0.1]) assert.equal(OP.blackAt(t), 0, 'no black at the end (TR-1)');
  for (let t = dt; t <= total; t += dt) { const b = OP.blackAt(t); maxBlack = Math.max(maxBlack, Math.abs(b - prevB)); prevB = b; }
  assert.ok(maxBlack < 0.08, `the black never jumps (${maxBlack.toFixed(3)})`);
  for (const i of [1, 2]) {
    let prev = 0, maxStep = 0;
    for (let t = slots[i].start - 1; t <= total; t += dt) { const o = OP.shotOpacity(slots, i, t); assert.ok(o >= prev - 1e-9 && o >= 0 && o <= 1); maxStep = Math.max(maxStep, o - prev); prev = o; }
    assert.ok(maxStep < 0.08, `shot ${i + 1} dissolves in without a jump (${maxStep.toFixed(3)})`);
    assert.equal(OP.shotOpacity(slots, i, slots[i].start - 0.01), 0);
    assert.ok(OP.shotOpacity(slots, i, slots[i].start + OP.TIMES.cross) > 0.999, 'whole by the end of the cross-fade');
  }
  assert.equal(OP.shotOpacity(slots, 0, 0), 1, 'the first shot is under the black from the first frame');
});

test('what the survey shows is what the game shows: midday, the crowd at its ceiling, the bunting at its highest tier, the people who stand there at that hour', () => {
  assert.equal(OP.SURVEY_LOOK, 'midday');
  assert.equal(OP.SURVEY_BUNTING, 3);
  assert.equal(R.PLAZA_CROWD_MAX, 15, 'the game\'s ceiling, the operator\'s « coherent et adaptes avec ce que nous allons jouer »');
  // the ceiling is what the game itself reaches: a state at the top of the pulse and a gathering never exceeds it, and the base of midday (12) is under it
  const s = game(); s.pulse.excitement = 100; s.slot = 'afternoon'; s.place = 'forecourt'; s.day = 4;
  assert.ok(R.plazaCrowd(s) <= R.PLAZA_CROWD_MAX && R.plazaCrowd(s) >= PL.PLAZA_CROWD.midday);
  assert.equal(R.plazaBunting({ pulse: { festivity: 100 } }), OP.SURVEY_BUNTING, 'the highest tier is the one the game hangs at a festivity of 90');
  for (const shot of OP.SURVEY) {
    const sst = OP.surveyState(game(), shot.place);
    assert.equal(sst.place, shot.place);
    assert.equal(G.lookOf(sst), OP.SURVEY_LOOK, `${shot.kind}: the afternoon slot is the midday look`);
    assert.ok(PL.plazaPeople(sst).length > 0, `${shot.kind}: someone stands there at that hour`);
  }
  // the survey asks of the square exactly these, and Ren stands out of the picture (he appears on the quay)
  const p = src('src/ui/playOpening.ts');
  assert.match(p, /crowd: PLAZA_CROWD_MAX/);
  assert.match(p, /bunting: SURVEY_BUNTING/);
  assert.match(p, /time: SURVEY_LOOK/);
  assert.match(p, /plazaPeople\(sst\)/);
  assert.match(p, /app\.player\.hidden = true/);
  // the quay's shot is the game's own first morning, as it stands: no crowd or bunting of its own
  assert.doesNotMatch(src('src/ui/quayShot.ts'), /crowd|bunting|spawn\(/);
});

test('OV-6 and OR-5: it plays on a new game\'s first page once, never in a browser a tool drives unless asked, the menu and the guide replay it, today\'s game has none; seen to its end it shows the quay, passed everything is', () => {
  const fresh = game();
  assert.equal(OP.openingOn(q(''), false), true);
  assert.equal(OP.openingOn(q(''), true), false, 'a driven browser keeps today\'s flow, as the title screen does');
  assert.equal(OP.openingOn(q('opening=1'), true), true);
  assert.equal(OP.openingOn(q('opening=0'), false), false);
  assert.equal(OP.openingPlan(q('play=1&new=1'), fresh, true, false), 'first');
  assert.equal(OP.openingPlan(q('play=1&new=1'), fresh, true, true), null, 'driven, no `opening=1`');
  assert.equal(OP.openingPlan(q('play=1&new=1&opening=1'), fresh, true, true), 'first');
  assert.equal(OP.openingPlan(q('play=1'), fresh, false, false), null, 'a game taken up with « Continue » is never offered it');
  for (const w of ['1', 'quay']) assert.equal(OP.openingPlan(q(`play=1&welcome=${w}`), fresh, true, false), null, 'the page the opening leads to never plays it again');
  const seen = game(); seen.v2.$opening = true;
  assert.equal(OP.openingPlan(q('play=1'), seen, true, false), null, 'once, the mark written');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), seen, false, false), 'replay', 'the menu and the guide replay it');
  assert.equal(OP.openingPlan(q('play=1&scene=opening&welcome=quay'), seen, false, false), 'film', 'the replay\'s last shot');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), seen, false, true), null, 'driven without `opening=1`');
  assert.equal(OP.openingPlan(q('play=1&scene=opening&opening=1'), seen, false, true), 'replay');
  const old = G.newGame(9, 'Ren');
  assert.equal(OP.openingPlan(q('play=1&new=1&v2=0'), old, true, false), null, 'today\'s game (v2=0) keeps its flow');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), old, false, false), null);
  assert.equal(OP.openingPlan(q('play=1&scene=opening&welcome=quay'), old, false, false), null);
  // where it leads
  assert.deepEqual(OP.afterOpening('first', false), { welcome: 'quay' });
  assert.deepEqual(OP.afterOpening('first', true), { welcome: '1' }, '« Échap passe tout » : straight to Ren');
  assert.deepEqual(OP.afterOpening('replay', false), { scene: 'opening', welcome: 'quay' });
  assert.deepEqual(OP.afterOpening('replay', true), {}, 'back to the game as it stands');
});

test('OV-6: the mark `$opening` is a « $ » key: outside the fingerprint, kept in the save, absent from a game that never saw it', () => {
  const a = game(), b = game();
  assert.equal(a.v2.$opening, undefined, 'a new game has none');
  b.v2.$opening = true;
  assert.equal(G.hash(a), G.hash(b), 'the fingerprint is the same with and without the mark');
  assert.ok(JSON.stringify(b).includes('"$opening":true'), 'the save keeps it');
  // the address a new game's first page loses (a reload never makes it anew) loses `welcome` too, and a replay never carries `scene`
  assert.equal(PLAY.withoutNew('?play=1&new=1&name=Ren&welcome=quay'), '?play=1&name=Ren');
  assert.match(PLAY.playUrl(q('play=1&opening=1&scene=opening'), { welcome: 'quay' }), /welcome=quay/);
  assert.match(PLAY.playUrl(q('play=1&opening=1&scene=opening')), /opening=1/, '`opening` is carried from page to page');
  assert.doesNotMatch(PLAY.playUrl(q('play=1&opening=1&scene=opening&welcome=quay')), /scene=opening|welcome/);
});

test('the words, in both languages, with the same slots: the French narration is the sheet\'s (« Sur le parvis » for its « Au parvis », the game\'s French since journal Passe TF1); the player\'s name closes it; no dialogue', () => {
  const keys = ['open.skip', 'open.menu', 'tut.guide.opening', ...ALL_KEYS];
  const slotsOf = (t) => (t.match(/\{[a-z|]+\}/gi) ?? []).sort().join();
  for (const k of keys) {
    assert.ok(EN[k], `${k} in English`); assert.ok(FR[k], `${k} in French`);
    assert.equal(slotsOf(EN[k]), slotsOf(FR[k]), `${k}: the same slots`);
    assert.notEqual(EN[k], FR[k]);
  }
  assert.deepEqual(ALL_KEYS.map((k) => FR[k].replace(/ /g, ' ')), [
    'Une fois l’an, la Cité ne parle plus que d’une chose : son tournoi.',
    'Sur le parvis de l’arène, huit noms viennent d’être inscrits. L’un d’eux est le vôtre.',
    'Marek Varn, la Porte de Fer, champion de l’an dernier, entend garder son titre.',
    'D’autres se battent pour un quai, un hôpital, un contrat, ou pour gagner à tout prix.',
    'Pendant dix jours, la ville sort ses fanions et choisit ses favoris.',
    'Au quartier marchand, on trouve tout : une lame, un conseil, un travail payé.',
    'Tous les moyens sont bons : se préparer, marchander, voler, saboter.',
    'Chacun a son prix. À vous de choisir votre voie, {name}.',
  ]);
  for (const k of ALL_KEYS) assert.doesNotMatch(FR[k], / [:;!?]/, `${k}: a French mark keeps its space`);
  assert.deepEqual(ALL_KEYS.filter((k) => /\{name\}/.test(EN[k])), ['open.story.8']);
  // no dialogue (OV-4): the opening says no line of a person
  for (const f of ['src/ui/playOpening.ts', 'src/ui/quayShot.ts', 'src/ui/storyLine.ts']) assert.doesNotMatch(src(f), /playCutscene|say\(|portraitUrl/);
});

test('the survey\'s places in the code: the black it opens from, Esc and the pad, the calm version from the game\'s own setting, the narration, « titre »', () => {
  const p = src('src/ui/playOpening.ts');
  // the page opens from black and leaves through `go`: with its last picture when seen to its end (TR-1), behind the curtain when passed
  assert.match(p, /el\('div', 'pm-curtain op-black'\)/);
  assert.match(p, /go\(b\.params, afterOpening\(plan, passed\), img !== null && keepStill\(img, calm\)\);/);
  assert.match(p, /passKeys\(\(\) => finish\(true\)\)/);
  assert.match(p, /skipButton\(\(\) => finish\(true\)\)/);
  assert.match(p, /finish\(false\)/);
  assert.match(p, /installPad\(/);
  // the narration, its lines as long as their words ask, the player's name in them
  assert.match(p, /timeline\(storySecs\(st\.player\.name\)\)/);
  assert.match(p, /storyLine\(st\.player\.name\)/);
  assert.match(p, /storyAt\(cues, t\)/);
  // passable anywhere: Esc and the pad's B (1) and Start (9) by an edge, never A (0); a button out of the keyboard's reach
  const s = src('src/ui/storyLine.ts');
  assert.match(s, /e\.key !== 'Escape'/);
  assert.match(s, /g\.buttons\[1\]\?\.pressed \|\| g\.buttons\[9\]\?\.pressed/);
  assert.doesNotMatch(s, /buttons\[0\]/);
  assert.match(s, /skip\.tabIndex = -1/, 'Enter, Space and the pad\'s A never pass it by mistake');
  assert.doesNotMatch(p + s, /skip\.focus\(/);
  // the game's own reduced motion, never the system's
  assert.match(p, /reducedMotion\(\)/);
  for (const f of ['src/ui/playOpening.ts', 'src/ui/opening.ts', 'src/ui/quayShot.ts', 'src/ui/storyLine.ts']) {
    const t = src(f);
    assert.doesNotMatch(t, /prefers-reduced-motion|matchMedia/);
    // no combat or arena module, no draw from Math.random
    assert.doesNotMatch(t, /from '\.\.\/(combat|arena)\//); assert.doesNotMatch(t, /Math\.random/);
  }
  // the mark, only for a new game's opening
  assert.match(p, /plan === 'first' && st\.v2 && !st\.v2\.\$opening/);
  // « titre » throughout (OV-5): the scene's music is the opening's
  assert.match(p, /\{ opening: true \}/);
  // a shot failing never blocks the game: it ends the opening; the clock waits for a shot not built yet
  assert.match(p, /failed\.has\(s\.index\)/);
  assert.match(p, /gone\.has\(s\.index\)/, 'a shot given back is not a shot waited for (the clock froze at the second cross-fade)');
  assert.match(p, /if \(t < s\.start - 0\.2\) continue;/, 'a square built ahead of its turn is not drawn before it');
  // PlazaApp: the director's camera, the shared uniforms given back before each draw, the listeners and the context given up
  const a = src('src/world/PlazaApp.ts');
  assert.match(a, /cinema: CamPose \| null = null/);
  assert.match(a, /this\.bindShared\(\);/);
  assert.match(a, /U\.uShadowMap\.value = this\.shadow\.rt\.depthTexture/);
  assert.match(a, /U\.uLightGrid\.value = this\.lights\.grid/);
  assert.match(a, /forceContextLoss/);
});

test('the quay\'s shot in the code: the district\'s own camera follows a point in the player\'s place, before the page\'s interface; then the morning piece, the news and the tour as ever; a replay\'s shot over a first morning never saved', () => {
  const shot = src('src/ui/quayShot.ts');
  assert.match(shot, /app\.graph\.arrival = false;\s+app\.tour = focus;\s+app\.graph\.snap\(focus, app\.rig\);/);
  assert.match(shot, /app\.actors\.interact = \(\) => \{\};/, 'E opens nothing during the shot');
  assert.match(shot, /app\.tour = null; app\.graph\.snap\(ren, app\.rig\)/, 'passed: Ren\'s framing at once, under the ink');
  assert.match(shot, /curtainDown\(\)/);
  assert.match(shot, /quayDip\(t, plan\)/);
  const app = src('src/app/App.ts');
  assert.match(app, /tour: THREE\.Vector3 \| null = null;/);
  assert.match(app, /if \(shot\) \{ a\.keys\.clear\(\); a\.pad = null; \}/, 'the keys move no one during the shot');
  assert.match(app, /this\.graph\.update\(shot \?\? a\.player\.pos, dt, this\.rig\)/);
  assert.match(app, /this\.occlusion\.update\(dt, this\.rig\.camera, shot \? null : a\.player,/, 'nothing cut out for a player who is not in view');
  const t = src('src/ui/playTown.ts');
  assert.match(t, /const quayShot = isV2\(st\) && b\.params\.get\('welcome'\) === 'quay';/);
  const at = (s) => { const i = t.indexOf(s); assert.ok(i > 0, s); return i; };
  assert.ok(at('a.bubble = null') < at('playQuayShot(app'), 'no bubble on the picture');
  assert.ok(at('playQuayShot(app') < at('new TownUi('), 'the news, the marks and the tour come after the shot');
  assert.match(t, /leaving: !!film/);
  assert.match(t, /if \(film\) \{ go\(b\.params\); return; \}/);
  assert.match(t, /installGameApi\(\(\) => film\?\.replayOf \?\? st, \(s\) => \{ if \(!film\) st = s; \}/);
  // (after the opening « titre » has played its part: the quay takes the morning's piece, the operator's OV-5)
  assert.match(t, /opening: \(b\.opening \?\? b\.params\.has\('new'\)\) && !b\.params\.has\('welcome'\)/);
  // OV2's arrival view and its card are gone (OR-3, OR-4)
  assert.doesNotMatch(t, /q\.delete\('intro'\)|graph\.arrival = false; \}, 2300|b\.params\.has\('welcome'\) && !reducedMotion/);
  // play.ts: the dispatch, the replay's film over a fresh first morning, the tour kept for the page after (`welcome` is a fresh page as `new` is, a replay's is not)
  const pl = src('src/ui/play.ts');
  assert.match(pl, /openingPlan\(b\.params, state, b\.opening, !!navigator\.webdriver\)/);
  assert.match(pl, /open === 'film'/);
  assert.match(pl, /withRules\(newGame\(state\.seed, state\.player\.name\), b\.params, true\), undefined, \{ replayOf: state \}/);
  assert.match(pl, /const fresh = b\.params\.has\('new'\) \|\| \(b\.params\.has\('welcome'\) && b\.params\.get\('scene'\) !== 'opening'\);/);
  // the menu (after the guide, before the saves) and the guide's chapter on the places
  const u = src('src/ui/townUi.ts');
  assert.ok(u.indexOf("add(tx('tut.guide')") < u.indexOf("add(tx('open.menu')") && u.indexOf("add(tx('open.menu')") < u.indexOf("body.appendChild(el('p', 'pm-sub pm-gap', tx('ui.menu.saves')))"), 'the menu\'s line sits after the guide and before the saves');
  assert.match(u, /host\.reload\(\{ scene: 'opening' \}\)/);
  const tu = src('src/ui/tutorial.ts');
  assert.match(tu, /at\.id === 'places' && host\.opening/);
  assert.match(tu, /'tut\.guide\.opening'/);
});

// TR-1 « A · Fondu enchaîné, sans écran de chargement » (journal Passe RT2): the survey's last picture over the change of page, faded into the quay.
/** runs index.html's inline script in a made-up page; what it put in the body, and what is left in the storage */
function carried(search, stored, now = 1000) {
  const html = src('index.html');
  const script = html.match(/<canvas id="view"><\/canvas>\s*<script>([\s\S]*?)<\/script>/)[1];
  const store = new Map(stored === undefined ? [] : [[CARRY.CARRY_KEY, stored]]), body = [];
  const element = (tag) => ({ tag, style: {}, attrs: {}, children: [], setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { this.children.push(c); } });
  const sessionStorage = { getItem: (k) => store.get(k) ?? null, removeItem: (k) => { store.delete(k); } };
  const document = { createElement: element, body: { appendChild: (c) => body.push(c) } };
  new Function('location', 'sessionStorage', 'document', 'Image', 'Date', script)({ search }, sessionStorage, document, function () { return element('img'); }, { now: () => now });
  return { body, left: [...store.keys()] };
}
const kept = (o = {}) => JSON.stringify({ img: 'data:image/jpeg;base64,AAAA', calm: false, at: 500, ...o });

test('TR-1: the page paints the carried picture over the whole window from its first frame, with a slight push-in, still when calm; read once, only for the quay', () => {
  assert.equal(CARRY.CARRY_KEY, 'cdt-op-still');
  const got = carried('?play=1&welcome=quay', kept());
  assert.equal(got.body.length, 1);
  const box = got.body[0], img = box.children[0];
  assert.equal(box.id, CARRY.STILL_ID);
  assert.equal(box.attrs['aria-hidden'], 'true');
  assert.match(box.style.cssText, /position:fixed;inset:0;z-index:25/);
  assert.equal(img.src, 'data:image/jpeg;base64,AAAA');
  assert.equal(img.decoding, 'sync', 'painted with the first frame');
  assert.match(img.style.cssText, /animation:op-push 10s/);
  assert.deepEqual(got.left, [], 'read once: a reload shows the loading screen');
  assert.doesNotMatch(carried('?play=1&welcome=quay', kept({ calm: true })).body[0].children[0].style.cssText, /animation/, 'calm: the picture holds still');
  const html = src('index.html');
  assert.match(html, /@keyframes op-push \{ from \{ transform: scale\(1\) \} to \{ transform: scale\(1\.045\) \} \}/, 'a very slight push-in');
  // nothing for another page, a stale or a foreign entry, or none
  for (const [search, stored, now] of [['?play=1&welcome=1', kept()], ['?play=1', kept()], ['?play=1&welcome=quay', undefined], ['?play=1&welcome=quay', kept({ at: 500 }), 70000], ['?play=1&welcome=quay', kept({ img: 'javascript:1' })], ['?play=1&welcome=quay', 'not json']]) {
    assert.equal(carried(search, stored, now).body.length, 0, `${search} ${stored}`);
  }
  assert.equal(carried('?play=1&scene=opening&welcome=quay', kept()).body.length, 1, 'the replay\'s film too');
});

test('TR-1: the picture is kept for the next page only when it can be (else the curtain, as before), and the quay starts later, once the picture has faded', () => {
  const before = globalThis.sessionStorage;
  const store = new Map();
  try {
    globalThis.sessionStorage = { setItem: (k, v) => store.set(k, v), getItem: (k) => store.get(k) ?? null, removeItem: (k) => store.delete(k) };
    assert.equal(CARRY.keepStill('data:image/jpeg;base64,BB', true), true);
    const d = JSON.parse(store.get(CARRY.CARRY_KEY));
    assert.equal(d.img, 'data:image/jpeg;base64,BB'); assert.equal(d.calm, true); assert.ok(Math.abs(Date.now() - d.at) < 5000);
    globalThis.sessionStorage = { setItem: () => { throw new Error('quota'); } };
    assert.equal(CARRY.keepStill('data:image/jpeg;base64,BB', false), false);
  } finally { globalThis.sessionStorage = before; }
  assert.ok(Math.abs(OP.QUAY.leadCarried - (OP.TIMES.cross + OP.TIMES.lineGap)) < 1e-9);
  for (const table of [EN, FR]) {
    const p = OP.quayPlan(secsIn(table), OP.QUAY.leadCarried), plain = OP.quayPlan(secsIn(table));
    assert.ok(Math.abs(p.cues[0].at - OP.QUAY.leadCarried) < 1e-9, 'the first line once the quay is whole');
    assert.ok(Math.abs((p.total - plain.total) - (OP.QUAY.leadCarried - OP.QUAY.lead)) < 1e-9);
  }
});

test('TR-1 in the code: no curtain and no loading screen for that one change of page; « titre » resumes under the picture, then the morning piece over the fade; passing drops the picture', () => {
  const p = src('src/ui/playOpening.ts');
  // only the survey seen to its end carries its picture (passed: finish(true) without a canvas, the curtain)
  assert.match(p, /if \(t >= total\) \{ const top = [^\n]*finish\(false, top === undefined \? null : canvases\[top\]\); return; \}/);
  assert.match(p, /const img = picture \? captureStill\(picture\) : null;/);
  const cur = src('src/ui/curtain.ts');
  const bare = cur.slice(cur.indexOf('export function leaveCarried'), cur.indexOf('export function leavePage'));
  assert.match(bare, /__soundLeave/); assert.doesNotMatch(bare, /curtainDown\(/);
  assert.match(src('src/ui/play.ts'), /if \(carried\) \{ leaveCarried\(playUrl\(params, extra\)\); return; \}/);
  const m = src('src/main.ts');
  assert.match(m, /if \(carried\) loading\.style\.display = 'none';/);
  assert.match(m, /Promise\.all\(\[import\('\.\/ui\/play'\), ld\.ready, painted\]\)/, 'the picture painted before the heavy work');
  assert.match(src('src/ui/loading.ts'), /getElementById\('op-still'\)\?\.remove\(\)/, 'a failure still shows');
  const shot = src('src/ui/quayShot.ts');
  assert.match(shot, /if \(o\.carried\) \{ await frames\(3\); if \(passed \|\| done\) return; revealStill\(\); \}\s*requestAnimationFrame\(step\);/);
  assert.equal((shot.match(/dropStill\(\)/g) ?? []).length, 2, 'passed: the picture leaves under the ink');
  const t = src('src/ui/playTown.ts');
  assert.ok(t.indexOf('{ opening: true }') > 0 && t.indexOf('{ opening: true }') < t.indexOf('await app.init()'), '« titre » takes up before the quay is built');
  assert.match(t, /\.\.\.\(carried \? \{ cross: TIMES\.cross \} : \{\}\)/);
  assert.match(src('src/audio/Sound.ts'), /const fade = this\.sceneFade = music\.cross \?\? FADE\.scene;/);
});
