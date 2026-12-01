// The opening of the game (the operator's request of 2026-11-30, word for word « nous allons aussi prevoir une cinematique runtime d'ouverture du jeu afin d'avoir une introduction
// concrete avant de mettre le focus sur notre scene de depart par la suie », his answer of 2026-12-01 « j'aimerai plutot un plan sur la ville festif vu de dessus avec l'apercu de la
// populace dynamaque avec un jeu de camera qui navigue et des transitions vers les divers districts. une inspiration comme final fantasy 9 avec la ville d'alexandrie et son cote
// festif avant de rencentrer sur le protagoniste vivi », then « moins haut » and « camera moins haut encore », his sheet OV-1 to OV-7 read back seven of seven at the recommendation,
// journal Passe OV2): the plan (three shots, one a district, the cross-fades), the camera from 14° down to 8° and the calm version, the black and the cards, the crowd and the bunting
// the game itself shows, when it plays and where it leads, the mark outside the fingerprint, the words in both languages, and the places of the code that carry it.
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
const { EN } = await load('/src/narrative/text/en.ts');
const FR = (await load('/src/narrative/text/fr-texts.ts')).FR_TEXTS;

const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const game = (seed = 9) => { const s = G.newGame(seed, 'Ren'); G.makeV2(s); return s; };
const DEG = 180 / Math.PI;
const slots = OP.timeline().slots;

test('OV-1: three shots, one a district, in the order the Cité\'s ways run; the next starts as the last one\'s cross-fade does; about 40 s (the quay\'s landing brings it to about 50)', () => {
  assert.deepEqual(OP.SURVEY.map((s) => s.kind), ['forecourt', 'training', 'festival']);
  assert.deepEqual(OP.SURVEY.map((s) => s.place), ['forecourt', 'training', 'lanterns'], 'the Arena Forecourt, the Training Ground, the Festival Square');
  const { slots: sl, total } = OP.timeline();
  assert.equal(sl.length, 3);
  for (let i = 1; i < sl.length; i++) assert.ok(Math.abs(sl[i].start - (sl[i - 1].end - OP.TIMES.cross)) < 1e-9, `shot ${i + 1} starts as the cross-fade begins`);
  assert.ok(total > 36 && total < 46, `the survey lasts about 40 s (${total.toFixed(1)})`);
  assert.ok(OP.TIMES.cross >= 1.2 && OP.TIMES.cross <= 2.4, 'a cross-fade, not a cut and not a long drift');
  // every shot is long enough to be seen whole between its cross-fades
  for (const s of OP.SURVEY) assert.ok(s.secs > OP.TIMES.cross * 4);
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

test('OV-1 and OV-4: the cross-fades and the black: no jump at 30 frames a second, the first shot from black, the last to black, the titles and the cards in order', () => {
  const { total } = OP.timeline();
  const dt = 1 / 30;
  let maxBlack = 0, prevB = OP.blackAt(0, total);
  assert.ok(prevB > 0.999, 'it opens from black');
  assert.ok(OP.blackAt(OP.TIMES.fadeIn + 0.05, total) < 0.001, 'the black has lifted when the fade-in ends');
  assert.ok(OP.blackAt(total, total) > 0.999, 'it ends on black (the curtain the page leaves behind)');
  for (let t = dt; t <= total; t += dt) { const b = OP.blackAt(t, total); maxBlack = Math.max(maxBlack, Math.abs(b - prevB)); prevB = b; }
  assert.ok(maxBlack < 0.08, `the black never jumps (${maxBlack.toFixed(3)})`);
  for (const i of [1, 2]) {
    let prev = 0, maxStep = 0;
    for (let t = slots[i].start - 1; t <= total; t += dt) { const o = OP.shotOpacity(slots, i, t); assert.ok(o >= prev - 1e-9 && o >= 0 && o <= 1); maxStep = Math.max(maxStep, o - prev); prev = o; }
    assert.ok(maxStep < 0.08, `shot ${i + 1} dissolves in without a jump (${maxStep.toFixed(3)})`);
    assert.equal(OP.shotOpacity(slots, i, slots[i].start - 0.01), 0);
    assert.ok(OP.shotOpacity(slots, i, slots[i].start + OP.TIMES.cross) > 0.999, 'whole by the end of the cross-fade');
  }
  assert.equal(OP.shotOpacity(slots, 0, 0), 1, 'the first shot is under the black from the first frame');
  // the title, then each district's name in its turn, never two cards at once
  let title = null, seen = [];
  for (let t = 0; t <= total; t += 0.05) {
    const c = OP.cardsAt(slots, t);
    if (c.title && title === null) title = t;
    if (c.district !== null && seen[seen.length - 1] !== c.district) seen.push(c.district);
    assert.ok(!(c.title && c.district !== null), `title and card together at ${t.toFixed(2)} s`);
  }
  assert.ok(title !== null && title < 2, 'the game\'s title at the start');
  assert.deepEqual(seen, [0, 1, 2], 'each district\'s card, in order');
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
});

test('OV-6: the opening plays on a new game\'s first page once, never in a browser a tool drives unless asked, the menu and the guide replay it, today\'s game has none', () => {
  const q = (s) => new URLSearchParams(s);
  const fresh = game();
  assert.equal(OP.openingOn(q(''), false), true);
  assert.equal(OP.openingOn(q(''), true), false, 'a driven browser keeps today\'s flow, as the title screen does');
  assert.equal(OP.openingOn(q('opening=1'), true), true);
  assert.equal(OP.openingOn(q('opening=0'), false), false);
  assert.equal(OP.openingPlan(q('play=1&new=1'), fresh, true, false), 'first');
  assert.equal(OP.openingPlan(q('play=1&new=1'), fresh, true, true), null, 'driven, no `opening=1`');
  assert.equal(OP.openingPlan(q('play=1&new=1&opening=1'), fresh, true, true), 'first');
  assert.equal(OP.openingPlan(q('play=1'), fresh, false, false), null, 'a game taken up with « Continue » is never offered it');
  assert.equal(OP.openingPlan(q('play=1&welcome=1'), fresh, true, false), null, 'the page the opening leads to never plays it again');
  const seen = game(); seen.v2.$opening = true;
  assert.equal(OP.openingPlan(q('play=1'), seen, true, false), null, 'once, the mark written');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), seen, false, false), 'replay', 'the menu and the guide replay it');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), seen, false, true), null, 'driven without `opening=1`');
  assert.equal(OP.openingPlan(q('play=1&scene=opening&opening=1'), seen, false, true), 'replay');
  const old = G.newGame(9, 'Ren');
  assert.equal(OP.openingPlan(q('play=1&new=1&v2=0'), old, true, false), null, 'today\'s game (v2=0) keeps its flow');
  assert.equal(OP.openingPlan(q('play=1&scene=opening'), old, false, false), null);
  // where it leads: a new game to the quay with the tour to come (`welcome`), a replay back to the game as it stands
  assert.deepEqual(OP.afterOpening('first'), { welcome: '1' });
  assert.deepEqual(OP.afterOpening('replay'), {});
});

test('OV-6: the mark `$opening` is a « $ » key: outside the fingerprint, kept in the save, absent from a game that never saw it', () => {
  const a = game(), b = game();
  assert.equal(a.v2.$opening, undefined, 'a new game has none');
  b.v2.$opening = true;
  assert.equal(G.hash(a), G.hash(b), 'the fingerprint is the same with and without the mark');
  assert.ok(JSON.stringify(b).includes('"$opening":true'), 'the save keeps it');
  // the address a new game's first page loses (a reload never makes it anew) loses `welcome` too, and a replay never carries `scene`
  assert.equal(PLAY.withoutNew('?play=1&new=1&name=Ren&welcome=1'), '?play=1&name=Ren');
  assert.match(PLAY.playUrl(q('play=1&opening=1&scene=opening'), { welcome: '1' }), /welcome=1/);
  assert.match(PLAY.playUrl(q('play=1&opening=1&scene=opening')), /opening=1/, '`opening` is carried from page to page');
  assert.doesNotMatch(PLAY.playUrl(q('play=1&opening=1&scene=opening')), /scene=opening/);
  function q(s) { return new URLSearchParams(s); }
});

test('the words, in both languages, with the same slots; the districts\' cards for each shot; the French is not the English', () => {
  const keys = ['open.skip', 'open.menu', 'open.card.forecourt', 'open.card.training', 'open.card.festival', 'tut.guide.opening'];
  const slotsOf = (t) => (t.match(/\{[a-z|]+\}/gi) ?? []).sort().join();
  for (const k of keys) {
    assert.ok(EN[k], `${k} in English`); assert.ok(FR[k], `${k} in French`);
    assert.equal(slotsOf(EN[k]), slotsOf(FR[k]), `${k}: the same slots`);
    assert.notEqual(EN[k], FR[k]);
  }
  const card = src('src/ui/playOpening.ts').match(/const CARD_KEY = ({[^}]*})/)[1];
  for (const shot of OP.SURVEY) assert.ok(card.includes(`${shot.kind}: 'open.card.${shot.kind}'`), `a card line for ${shot.kind}`);
  // no dialogue (OV-4): the opening says no line of a person
  assert.doesNotMatch(src('src/ui/playOpening.ts'), /playCutscene|say\(|portraitUrl/);
});

test('the opening\'s places in the code: the curtain before and after, Esc and the pad, the calm version from the game\'s own setting, « titre » then the morning piece, the arrival view, the menu and the guide', () => {
  const p = src('src/ui/playOpening.ts');
  // the black curtain: the page opens from black, ends on a curtain the page leaves behind (curtain.ts reads a `.pm-curtain` at opacity 1 as down), leaves through `go`
  assert.match(p, /el\('div', 'pm-curtain op-black'\)/);
  assert.match(p, /go\(b\.params, afterOpening\(plan\)\)/);
  // passable anywhere: Esc (the pad's B presses it), a button; the pad installed
  assert.match(p, /e\.key !== 'Escape'/);
  assert.match(p, /skip\.addEventListener\('click', finish\)/);
  assert.match(p, /skip\.tabIndex = -1/, 'Enter, Space and the pad\'s A never pass it by mistake');
  assert.doesNotMatch(p, /skip\.focus\(/);
  assert.match(p, /installPad\(/);
  // the pad's B (button 1) and Start (9) pass it by an edge, A (0) never: the pad layer has no context on this page, so the page reads the pad itself
  assert.match(p, /g\.buttons\[1\]\?\.pressed \|\| g\.buttons\[9\]\?\.pressed/);
  assert.doesNotMatch(p, /buttons\[0\]/);
  // the game's own reduced motion, never the system's
  assert.match(p, /reducedMotion\(\)/);
  assert.doesNotMatch(p, /prefers-reduced-motion|matchMedia/);
  // the mark, only for a new game's opening
  assert.match(p, /plan === 'first' && st\.v2 && !st\.v2\.\$opening/);
  // « titre » throughout (OV-5): the scene's music is the opening's
  assert.match(p, /\{ opening: true \}/);
  // a shot failing never blocks the game: it ends the opening; the clock waits for a shot not built yet
  assert.match(p, /failed\.has\(s\.index\)/);
  assert.match(p, /gone\.has\(s\.index\)/, 'a shot given back is not a shot waited for (the clock froze at the second cross-fade)');
  assert.match(p, /if \(t < s\.start - 0\.2\) continue;/, 'a square built ahead of its turn is not drawn before it');
  // no combat or arena module, no draw from Math.random
  for (const f of ['src/ui/playOpening.ts', 'src/ui/opening.ts']) { const t = src(f); assert.doesNotMatch(t, /from '\.\.\/(combat|arena)\//); assert.doesNotMatch(t, /Math\.random/); }
  // the quay after it (OV-3, OV-5): the arrival view the play mode leaves out is given back, comes down after 2.3 s, the morning's piece, the card
  const t = src('src/ui/playTown.ts');
  assert.match(t, /b\.params\.has\('welcome'\) && !reducedMotion\(\)/);
  assert.match(t, /q\.delete\('intro'\)/);
  assert.match(t, /app\.graph\.arrival = false; \}, 2300\)/);
  assert.match(t, /opening: \(b\.opening \?\? b\.params\.has\('new'\)\) && !b\.params\.has\('welcome'\)/);
  // play.ts: the dispatch, the tour kept for the page after (`welcome` is a fresh page as `new` is)
  const pl = src('src/ui/play.ts');
  assert.match(pl, /openingPlan\(b\.params, state, b\.opening, !!navigator\.webdriver\)/);
  assert.match(pl, /const fresh = b\.params\.has\('new'\) \|\| b\.params\.has\('welcome'\)/);
  // the menu (after the guide, before the saves) and the guide's chapter on the places
  const u = src('src/ui/townUi.ts');
  assert.ok(u.indexOf("add(tx('tut.guide')") < u.indexOf("add(tx('open.menu')") && u.indexOf("add(tx('open.menu')") < u.indexOf("body.appendChild(el('p', 'pm-sub pm-gap', tx('ui.menu.saves')))"), 'the menu\'s line sits after the guide and before the saves');
  assert.match(u, /host\.reload\(\{ scene: 'opening' \}\)/);
  const tu = src('src/ui/tutorial.ts');
  assert.match(tu, /at\.id === 'places' && host\.opening/);
  assert.match(tu, /'tut\.guide\.opening'/);
  // PlazaApp: the director's camera, the shared uniforms given back before each draw, the listeners and the context given up
  const a = src('src/world/PlazaApp.ts');
  assert.match(a, /cinema: CamPose \| null = null/);
  assert.match(a, /this\.bindShared\(\);/);
  assert.match(a, /U\.uShadowMap\.value = this\.shadow\.rt\.depthTexture/);
  assert.match(a, /U\.uLightGrid\.value = this\.lights\.grid/);
  assert.match(a, /forceContextLoss/);
});
