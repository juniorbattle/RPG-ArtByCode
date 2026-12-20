// The operator's play-test with a PlayStation controller (journal Passe MA1), word for word: « lorsque nous interragissons avec les pnjs il y a des actions/evenements qui
// s'activent automatiquement sans meme confirmer » and « pareil pour les combats la touche croix de la manettre fait skip le combat alors que ca devrait se faire avec start
// puis skip ou non ou plutot abandonner ». The oracles are those words and what the task wrote from them: opening a panel never does anything; what spends a slot or coins,
// fights, steals, takes a quest or cannot be undone asks first; no press skips a bout: Options pauses, and from the pause skipping (the rest played without the player) and
// giving up (a defeat, CM-13) each ask. The first three tests are the player's own scenarios and use only what the game had before: they fail on 2fba247.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from './load.mjs';

const G = await load('/src/simulation/index.ts');
const P = await load('/src/input/pad.ts');
const { ArenaApp } = await load('/src/arena/ArenaApp.ts');
const { TownUi } = await load('/src/ui/townUi.ts');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const v2 = (name = 'day1-morning') => G.makeV2(G.namedState(name));
const act = (st, a) => { const r = G.advance(st, a); assert.ok(r.ok, `${a.type}: ${r.reason}`); return r.state; };

/** just enough of a document for a button of a list: made, filled, listened to, clicked */
const fakeDocument = () => ({
  createElement: (tag) => {
    const on = {};
    return { tag, className: '', innerHTML: '', disabled: false, dataset: {}, addEventListener: (t, f) => { (on[t] ??= []).push(f); }, click() { for (const f of on.click ?? []) f({}); } };
  },
});
const withDocument = (f) => { const had = globalThis.document; globalThis.document = fakeDocument(); try { return f(); } finally { globalThis.document = had; } };
/** one press on the dialogue's button of `offer`: what was done, and what was asked */
const press = (st, offer) => withDocument(() => {
  const done = [], asked = [];
  const ui = { st, run: (a) => done.push(a), ask: (o) => asked.push(o) };
  TownUi.prototype.optionButton.call(ui, offer).click();
  return { done, asked };
});

/** the arena as the duel played by the computer holds it, every way out of the replay counted */
const arena = (over = {}) => {
  const calls = [];
  const a = Object.assign(Object.create(ArenaApp.prototype), {
    auto: { over: false, fighters: { ren: { hand: false } } }, sim: {}, lesson: false, gaveUp: false, skipFade: null, paused: false, moment: false, speed: 1, snd: null, hud: null, told: false, opts: {},
    cineRun: { cut: () => calls.push('cineCut') }, beginSkip: () => calls.push('SKIP'), askSkip: () => calls.push('asks'), togglePause: () => calls.push('pause'),
    openSettings: () => calls.push('settings'), press: (i) => calls.push(`skill${i + 1}`),
  }, over);
  return { a, calls };
};

// ------------------------------------------------------------------------------------------------- the player's scenarios

test('scenario 1: greeting someone who has a quest does not take it (the dialogue talks, a line of it accepts)', () => {
  const st = v2();
  const greeted = act(st, { type: 'talk', who: 'tam', hold: true });
  assert.equal(greeted.quests.cargo, undefined, 'a greeting took the quest');
  assert.ok(!greeted.log.some((e) => e.id === 'quest:cargo'));
});

test('scenario 2: one press on a line of a dialogue that spends or fights does nothing yet: it asks', () => {
  // every offer of the first days that spends a slot or coins, or takes something that is not taken back
  const costly = [];
  for (const name of ['day1-morning', 'v2-forecourt-morning', 'v2-training-morning', 'v2-square-night', 'v2-day2-afternoon']) {
    const st = v2(name);
    for (const o of G.actions(st)) if (o.ok && (o.cost || o.coins || ['buy', 'sell', 'steal', 'challenge', 'fight'].includes(o.action.type))) costly.push([st, o]);
  }
  assert.ok(costly.length >= 8, `offers to press: ${costly.length}`);
  for (const [st, o] of costly) {
    const { done, asked } = press(st, o);
    assert.deepEqual(done, [], `one press did ${o.action.type}`);
    assert.equal(asked.length, 1, o.action.type);
  }
});

test('scenario 3: Cross (the dodge) does not skip a bout, and neither does the bar\'s « Skip » on its own', () => {
  assert.equal(P.DUEL[P.BTN.A], 'dodge', 'Cross is the standard mapping\'s A, the duel\'s dodge');
  // in the middle of an ordinary exchange: nothing happens
  const cross = arena({ cineRun: null });
  cross.a.action('dodge', true);
  assert.ok(!cross.calls.includes('SKIP'), 'Cross skipped the bout');
  assert.deepEqual(cross.calls, []);
  // during a cinematic it cuts the animation, the duel going on (CI-7)
  const film = arena();
  film.a.action('dodge', true);
  assert.deepEqual(film.calls, ['cineCut']);
  // a replay nobody plays (a rehearsal watched again, the arena's own page): the bar's « Skip » asks first
  const bar = arena({ cineRun: null });
  bar.a.action('skip', true, 'hud');
  assert.deepEqual(bar.calls, ['asks']);
  // a fight the player fights by hand has no « Skip » at all (the operator's PQ-9, journal Passe CC11)
  const hand = arena({ cineRun: null, auto: { over: false, fighters: { ren: { hand: true } } } });
  hand.a.action('skip', true, 'hud'); hand.a.action('confirmSkip', true, 'hud');
  assert.deepEqual(hand.calls, [], 'no skip in a fight by hand');
});

// ------------------------------------------------------------------------------------------------- the duel's pause

test('the pause: Options (Start) opens it; skipping and giving up only once confirmed there, never after the K.O. or while a lesson is read', () => {
  assert.equal(P.DUEL[P.BTN.START], 'pause');
  // no button of the pad is a skip or a confirmation of its own
  for (const id of Object.values(P.DUEL)) assert.ok(!['skip', 'confirmSkip', 'confirmGiveUp'].includes(id), id);
  // confirmed: the rest of the bout is played without the player, behind the curtain
  const yes = arena({ paused: true });
  yes.a.action('confirmSkip', true);
  assert.deepEqual(yes.calls, ['cineCut', 'SKIP']);
  assert.equal(yes.a.paused, false, 'the duel runs on to its result');
  // given up: the game is told once, the duel stands where it is, and nothing answers afterwards
  const left = [];
  const quit = arena({ paused: true, opts: { match: { onGiveUp: () => left.push(1) } } });
  quit.a.action('confirmGiveUp', true);
  assert.deepEqual([left.length, quit.a.gaveUp, quit.a.paused, quit.a.told], [1, true, true, true]);
  for (const id of ['confirmGiveUp', 'confirmSkip', 'attack', 'dodge', 'pause', 'skip', 'skill1']) quit.a.action(id, true);
  assert.equal(left.length, 1);
  assert.deepEqual(quit.calls, []);
  assert.equal(quit.a.speed, 1);
  // after the K.O. or while a lesson is read: neither
  for (const state of [{ auto: { over: true, fighters: { ren: { hand: false } } } }, { lesson: true }]) {
    const none = arena({ paused: true, ...state, opts: { match: { onGiveUp: () => left.push(2) } } });
    none.a.action('confirmSkip', true); none.a.action('confirmGiveUp', true);
    assert.ok(!none.calls.includes('SKIP'));
    assert.equal(left.length, 1);
  }
  // « No », « Resume »: the duel again
  const back = arena({ paused: true, resumeDuel() { this.paused = false; } });
  back.a.action('resume', true);
  assert.equal(back.a.paused, false);
});

test('the pause asks with « No » first and in focus; the pad and the mouse reach it; its words in both languages', async () => {
  const hud = src('src/arena/AutoHud.ts'), zone = src('src/input/zone.ts');
  // the pause's menu is a page of its own for the pad: Cross presses the line in focus, Circle goes back
  assert.match(zone, /#arena-hud\.auto #ah-pause\.on/);
  // a question: its consequence, « No » before « Yes » and in focus, deaf for a breath
  assert.match(hud, /\$\{btn\('no', t\.no\)\}\$\{btn\('yes', t\.yes\)\}/);
  assert.ok(hud.includes("focus ?? (this.view === 'menu' ? 'resume' : 'no')"), '« Resume » in focus on the menu, « No » on a question');
  assert.match(hud, /breathe\(this\.q<HTMLElement>\('#ah-pause'\), BREATH_MS, activates\)/);
  const H = await load('/src/arena/AutoHud.ts');
  const keys = ['resumeBtn', 'skipBtn', 'giveUpBtn', 'launch', 'skipAsk', 'skipWhat', 'giveUpAsk', 'giveUpWhat', 'giveUpFree', 'giveUpReview', 'yes', 'no', 'cineSkip'];
  for (const k of keys) {
    assert.ok(H.AUTO_TEXTS_EN[k] && H.AUTO_TEXTS_FR[k], k);
    if (k !== 'no') assert.notEqual(H.AUTO_TEXTS_EN[k], H.AUTO_TEXTS_FR[k], `${k} not in French`);
  }
  // CM-13 said where it is decided: giving up is a defeat; a bout by hand has no « Skip » any more (the operator's PQ-9, journal Passe CC11), so no line of its own for it
  assert.match(H.AUTO_TEXTS_EN.giveUpWhat, /defeat/); assert.match(H.AUTO_TEXTS_FR.giveUpWhat, /défaite/);
  assert.ok(!('skipWhatHand' in H.AUTO_TEXTS_EN) && !('skipWhatHand' in H.AUTO_TEXTS_FR));
});

test('given up in a game: the defeat of a bout left (CM-13); in training and in a rehearsal nothing is written', () => {
  const play = src('src/ui/playArena.ts');
  assert.match(play, /onGiveUp: \(\) => void settle\(leftOutcome\(ao\)\) \}/);
  assert.equal([...play.matchAll(/onOver: \(r\) => void end\(r\), onGiveUp: \(\) => go\(b\.params\) \}/g)].length, 2, 'the training and the rehearsal go back, nothing written');
  assert.match(play, /giveUpWhat: own\.giveUpFree/); assert.match(play, /giveUpWhat: own\.giveUpReview/);
});

// ------------------------------------------------------------------------------------------------- what asks, and what one press does

test('what one press does is what costs nothing and is taken back at once; every other action asks', async () => {
  const C = await load('/src/ui/confirm.ts');
  // the list written out from the decision (walking, talking, the gear, the four skills, the plan, the way of deciding, a scene seen)
  assert.deepEqual([...C.ONE_PRESS].sort(), ['equip', 'move', 'setLoadout', 'setOrder', 'talk', 'unequip', 'watched']);
  const free = { action: { type: 'equip' } };
  assert.equal(C.needsConfirm(free), false);
  // the same action asks as soon as it spends or leads to a fight
  for (const more of [{ cost: 1 }, { coins: 3 }, { later: true }]) assert.equal(C.needsConfirm({ ...free, ...more }), true);
  for (const type of ['buy', 'sell', 'steal', 'challenge', 'rest', 'wait', 'train', 'fight', 'seize', 'scout', 'work', 'report', 'rehearse', 'takeCard']) assert.equal(C.needsConfirm({ action: { type } }), true, type);
  // the question says what yes does
  assert.equal(C.confirmLines({ cost: 1, coins: 8 }).length, 2);
  assert.equal(C.confirmLines({ later: true }).length, 1);
  assert.equal(C.confirmLines({}).length, 1, 'a free one that asks says it cannot be undone');
});

test('the quest accepted from its own line is the quest of before; today\'s game keeps taking it by talking', () => {
  const st = v2();
  assert.equal(act(st, { type: 'talk', who: 'tam' }).quests.cargo, 'asked');
  assert.equal(act(G.namedState('day1-morning'), { type: 'talk', who: 'tam' }).quests.cargo, 'asked');
  const ui = src('src/ui/townUi.ts');
  assert.match(ui, /this\.run\(isV2\(s\) \? \{ type: 'talk', who, hold: true \} : \{ type: 'talk', who \}\)/);
  assert.match(ui, /askIn\(\{ root, box: list, line: b, title, lines: \[tx\('ui\.confirm\.quest', \{ when: deadlineText\(offer\) \}\)\], yes: \(\) => \{ this\.run\(\{ type: 'talk', who \}\); again\(\); \} \}\)/);
});

test('a panel that comes up by itself takes no press for a moment, and a held Enter does not press again', async () => {
  const K = await load('/src/input/press.ts');
  assert.ok(K.BREATH_MS >= 300 && K.BREATH_MS <= 600);
  const on = {}, root = { addEventListener: (t, f) => { on[t] = f; }, removeEventListener: (t) => { delete on[t]; } };
  const heard = (type) => { let stopped = 0; on[type]?.({ preventDefault: () => {}, stopImmediatePropagation: () => stopped++ }); return stopped; };
  K.breathe(root, 40);
  assert.deepEqual([heard('click'), heard('keydown')], [1, 1]);
  await new Promise((r) => setTimeout(r, 120));
  assert.deepEqual([heard('click'), heard('keydown')], [0, 0]);
  // the duel's pause: only what presses a button waits; a skill's key goes through (CM-10)
  assert.deepEqual([{ type: 'click' }, { type: 'keydown', key: 'Enter' }, { type: 'keydown', key: ' ' }, { type: 'keydown', key: '2' }, { type: 'keydown', key: 'Escape' }].map(K.activates), [true, true, true, false, false]);
  // a repeated Enter on a button is dropped; a first press and another key go through
  const hadDoc = globalThis.document, hadButton = globalThis.HTMLButtonElement;
  let down = null;
  globalThis.HTMLButtonElement = class {};
  globalThis.document = { addEventListener: (t, f) => { down = f; } };
  try {
    K.installPressGuards();
    const stopped = (e) => { let n = 0; down({ target: new globalThis.HTMLButtonElement(), preventDefault: () => n++, ...e }); return n; };
    assert.equal(stopped({ repeat: true, key: 'Enter' }), 1);
    assert.equal(stopped({ repeat: false, key: 'Enter' }), 0);
    assert.equal(stopped({ repeat: true, key: 'ArrowDown' }), 0);
  } finally { globalThis.document = hadDoc; globalThis.HTMLButtonElement = hadButton; }
  assert.match(src('src/main.ts'), /installPressGuards\(\)/);
});

test('a controller seen twice (a virtual pad beside the real one) presses once', () => {
  const seen = new Map(), A = 0, O = 1;
  assert.deepEqual(P.ownPresses(seen, 0, [A], 1000), [A]);
  assert.deepEqual(P.ownPresses(seen, 1, [A], 1016), [], 'the mirror of the same press');
  assert.deepEqual(P.ownPresses(seen, 1, [O], 1020), [O], 'another button is its own');
  assert.deepEqual(P.ownPresses(seen, 1, [A], 1000 + P.MIRROR_MS + 20), [A], 'later, the second pad is a player');
  assert.deepEqual(P.ownPresses(seen, 1, [A], 1100 + P.MIRROR_MS), [A], 'the same pad may press again at once');
});

// ------------------------------------------------------------------------------------------------- « Non » partout

// The coordination session's question to the operator, « En ville, quel bouton présélectionner dans les confirmations ? », answered « « Non » partout » (04/12/2026,
// journal Passe DA2): every question that engages something preselects the refusal, and validating without moving the focus does nothing.

/** a document, a panel and its box, just enough for a question to be asked and answered; the clock is the test's */
const stage = async (f) => {
  const had = globalThis.document, now = performance.now;
  let t = 1000;
  const doc = { activeElement: null };
  const make = (tag) => {
    const on = {};
    const node = {
      tag, className: '', innerHTML: '', disabled: false, dataset: {}, children: [],
      addEventListener: (type, g) => { (on[type] ??= []).push(g); }, removeEventListener: (type, g) => { on[type] = (on[type] ?? []).filter((x) => x !== g); },
      replaceChildren(...c) { node.children = c; }, focus() { doc.activeElement = node; },
      click() { for (const g of [...(on.click ?? [])]) g({}); },
      key(k) { let taken = 0; for (const g of [...(on.keydown ?? [])]) g({ key: k, preventDefault: () => taken++, stopPropagation: () => {} }); return taken > 0; },
    };
    return node;
  };
  doc.createElement = make;
  globalThis.document = doc;
  performance.now = () => t;
  try { await f({ doc, make, later: (ms = 500) => { t += ms; } }); } finally { globalThis.document = had; performance.now = now; }
};

test('a town\'s question puts the keyboard on « No »: a press that has not moved does nothing, even after the breath; « Yes » is an arrow away', async () => {
  const C = await load('/src/ui/confirm.ts');
  await stage(({ doc, make, later }) => {
    const root = make('div'), box = make('div'), line = make('button');
    box.children = [line];
    let done = 0;
    const ask = () => { box.children = [line]; C.askIn({ root, box, line, title: 'Rest', lines: ['It takes this moment of the day.'], yes: () => done++ }); return { yes: box.children.find((c) => c.dataset.confirm === 'yes'), no: box.children.find((c) => c.dataset.confirm === 'no') }; };
    let q = ask();
    assert.equal(doc.activeElement, q.no, 'the refusal has the keyboard');
    assert.ok(!/primary/.test(q.yes.className), '« Yes » does not wear the accent of the button in focus');
    // a hurried second press: nothing, the question stays
    doc.activeElement.click();
    assert.deepEqual([done, box.children.includes(q.no)], [0, true]);
    // a considered press without moving: the lines come back, nothing done
    later(); doc.activeElement.click();
    assert.deepEqual([done, box.children, doc.activeElement], [0, [line], line]);
    // an arrow (the pad's D-pad presses it) reaches « Yes »; it too is deaf for the breath
    q = ask();
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      assert.ok(root.key(k), `${k} is the question's`);
      assert.equal(doc.activeElement, q.yes); root.key(k); assert.equal(doc.activeElement, q.no);
    }
    root.key('ArrowUp'); q.yes.click(); assert.equal(done, 0, 'deaf');
    later(); q.yes.click(); assert.equal(done, 1);
    // Esc (the pad's B) refuses at once and the question takes its keys off
    q = ask();
    assert.ok(root.key('Escape'));
    assert.deepEqual([done, box.children, root.key('ArrowUp')], [1, [line], false]);
  });
});

test('a sale in a dialogue puts the keyboard on « Keep the piece » (it replaces IA-07\'s « Enter sells »)', async () => {
  await stage(({ doc, make, later }) => {
    const root = make('div'), list = make('div'), line = make('button');
    list.children = [line];
    let sold = 0;
    const offer = { action: { type: 'sell', item: 'imported-blade' }, gain: 12 };
    TownUi.prototype.askSale.call({}, offer, list, root, () => sold++, line);
    const keep = list.children.find((c) => c.dataset.confirm === 'no'), yes = list.children.find((c) => c.dataset.confirm === 'yes');
    assert.equal(doc.activeElement, keep);
    later(); doc.activeElement.click();
    assert.deepEqual([sold, list.children, doc.activeElement], [0, [line], line], 'a press that has not moved keeps the piece');
    TownUi.prototype.askSale.call({}, offer, list, root, () => sold++, line);
    root.key('ArrowUp'); later(); doc.activeElement.click();
    assert.equal(sold, 1);
    assert.ok(yes && keep);
  });
});

test('the gear page\'s two questions and the new game over a save preselect the refusal too', () => {
  const gear = src('src/ui/gearPage.ts'), title = src('src/ui/title.ts');
  // the gear page: both questions answered on the foot, through the one rule (focus on the refusal); Enter presses the answer in focus and nothing else confirms
  assert.match(gear, /if \(S\.ask\) \{ question\(tx\('ui\.gear\.sellIt'\), tx\('ui\.gear\.keep'\), confirmSell\); return; \}/);
  assert.match(gear, /if \(S\.buy\) \{ question\(tx\('ui\.confirm\.yes'\), tx\('ui\.confirm\.no'\), confirmBuy\); return; \}/);
  assert.match(gear, /drop = armQuestion\(card, y, n, \{ yes, no:/);
  assert.equal([...gear.matchAll(/confirmSell\b/g)].length, 2, 'declared, and given to the question: no other way to sell');
  assert.equal([...gear.matchAll(/confirmBuy\b/g)].length, 2, 'declared, and given to the question: no other way to buy');
  // the pointer going to an answer does not take the keyboard from the question
  assert.match(gear, /if \(b && !S\.ask && !S\.buy && document\.activeElement !== b\)/);
  // a new game over a save: the keyboard goes to « Back », which waits the breath as « Yes, replace » does
  assert.match(title, /go\.classList\.remove\('primary'\); back\.focus\(\);/);
  assert.match(title, /back\.addEventListener\('click', \(\) => \{ if \(!breath\(\)\) menuButtons\(\); \}\)/);
});

test('the shops, the cards and the panels that come up by themselves', () => {
  const gear = src('src/ui/gearPage.ts'), cards = src('src/ui/cardsPage.ts'), ui = src('src/ui/townUi.ts'), play = src('src/ui/playArena.ts');
  // a purchase or a bargain on the goods' page asks; its answers are deaf for a breath (armQuestion, tested above)
  assert.match(gear, /const askBuy = \(fk: string\): void => \{ S\.buy = fk;/);
  // a card of a victory is taken once confirmed
  assert.match(cards, /askIn\(\{[\s\S]{0,260}yes: take \}\)/);
  // an encounter, the end of the tournament, a theft caught, a card: each takes its breath; so do the arena's gate and results
  assert.equal([...ui.matchAll(/breathe\(root\)|breathe\(o\.root\)|this\.current = o\.root; breathe\(o\.root\)/g)].length >= 4, true);
  assert.match(play, /const ready = \(o: \{ root: HTMLElement; done: Promise<string> \}\): Promise<string> => \{ breathe\(o\.root\); return o\.done; \};/);
  assert.doesNotMatch(play, /await overlay\(/, 'no arena panel answers the press before it');
  // the questions are worded in both languages
  assert.match(src('src/narrative/text/en.ts'), /'ui\.confirm\.yes'/);
  assert.match(src('src/narrative/text/fr-texts.ts'), /"?ui\.confirm\.yes/);
});

// journal Passe DA3 (recorded at Passe MA1, DA1): the bar of a duel left to the computer cut its labels at 1280 x 720 in French (« Comme l’automatique », « deux fois plus vi »,
// « le combat atte »: seven controls, measured by `tools/arena-bar-proof.mjs`, which fails on the base): the single row holds the four skills' second lines OR the controls' sentences, not both
test('the arena’s bottom bar keeps its controls to a key and a name on a laptop window, and the narrow layouts as they were', () => {
  const AH = src('src/arena/AutoHud.ts');
  const rule = AH.match(/@media \(min-width:1241px\) and \(max-width:1500px\)\{([^\n]*)\}\n/);
  assert.ok(rule, 'a rule for the single-row band, 1241 to 1500 px wide (the stacked layout below 1241 held)');
  assert.match(rule[1], /#arena-hud\.auto \.ah-b\.ctl em\{display:none\}/, 'the controls’ second lines leave');
  assert.match(rule[1], /#arena-hud\.auto \.ah-b\{column-gap:8px;padding:0 8px 0 4px\}/, 'a tighter button');
  // the rule never reaches the stacked layouts (≤ 1240 px) nor the larger windows where the bar holds whole (> 1500 px)
  assert.doesNotMatch(AH, /@media \(max-width:1500px\)\{#arena-hud\.auto \.ah-b\.ctl/);
  // the sentences are still in the tables, said in the guide and the tutorial
  assert.match(AH, /speedSub: 'deux fois plus vite'/);
  assert.match(src('src/narrative/text/fr-texts.ts'), /"tut\.duel\.speed\.handBody": "\[J\] joue le combat deux fois plus vite/);
  assert.match(src('tools/arena-bar-proof.mjs'), /a text sticking out of its button or clipped by it fails/);
});
