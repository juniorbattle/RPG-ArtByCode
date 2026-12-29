// The training bout in a browser (the operator's request of 2026-11-29, « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut du jeu avant de
// commencer le tournoi ou defi contre quelqu'un », and his sheet EN-1 to EN-9, journal Passe EN1; src/ui/trainingBout.ts, playArena.ts `startTraining`, townUi.ts `openTraining`):
// the tutorial is on (`tutorial=1`: a browser driven by a tool keeps today's flow otherwise), every page change through the black curtain, the game's fingerprint unchanged.
//   node tools/training-flow.mjs <outDir> <offer|later|corvin|pad|old> [seed=9]   (DEV server: BASE_URL, W / H, CHROME_PATH / CHROME_ARGS / READY_MS as tools/play-flow.mjs;
//   PAGE_LANG=fr: every page in French, the texts read from the game's own French table; REDUCED=1: the game's reduced motion; MOTION=reduce: the system's, which the game ignores)
//   offer:  a new game: the news, the tour left with Esc, the offer (Enter), the match sheet's four bands (the hand's places, nothing of the computer: the operator's AU-1 and AU-2 of
//           journal Passe RT2), Enter onto the lists, the gate, the one bout fought by hand (the skills launched as the pick's quick hand does: the next of the four every 2 s) with its
//           lessons said, the result (nothing at stake), back to the city: the state's fingerprint the one before the training, only `$trained` set, the kit untouched, no tour again
//   later:  the offer left for later (Esc): nothing marked, the reminder on the first bout's match sheet and in the eve's hint, then Master Corvin's line taking it up from his dialogue
//   corvin: Master Corvin's dialogue at the training ground (a named state): his « train » line, the sheet, Esc back to him; the bout without a slot
//   pad:    a fake pad: A takes the offer, A goes through the bands and onto the lists, A answers the lessons, the D-pad launches the skills, A on the result
//   old:    a save from before (no mark): « Continue » plays, no offer, the first real bout teaches as ever
// SILHOUETTE=adventurer (journal Passe PR17): the games opened are Ren's second silhouette's and the pages fetch her sheets alone (tools/second-silhouette.mjs).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { LOOK, SECOND, allowSecond, watchSheets } from './second-silhouette.mjs';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir, mode, seedS = '9'] = process.argv.slice(2);
if (!outDir || !['offer', 'later', 'corvin', 'pad', 'old'].includes(mode)) throw new Error('usage: node tools/training-flow.mjs <outDir> <offer|later|corvin|pad|old> [seed]');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', W = +(process.env.W || 1280), H = +(process.env.H || 720), READY = +(process.env.READY_MS || 600000);
const LANG = process.env.PAGE_LANG === 'fr' ? 'fr' : 'en';
// the lessons the training bout teaches, read from the game (journal Passe AL3: the count written here had gone stale)
const LESSONS = fs.readFileSync(new URL('../src/ui/trainingBout.ts', import.meta.url), 'utf8').match(/TRAIN_LESSONS: readonly LessonId\[\] = \[([^\]]*)\]/)[1].split(',').length;
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--mute-audio', ...gl, '--ignore-gpu-blocklist', '--no-sandbox', `--window-size=${W},${H}`, '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 }, protocolTimeout: READY });
const errors = [];
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BTN = { A: 0, B: 1, X: 2, Y: 3, START: 9, UP: 12, DOWN: 13, RIGHT: 15, LEFT: 14 };

/** the fake pad of tools/cards-flow.mjs, defined before the page's scripts */
function fakePad() {
  const pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] };
  window.__fakePad = pad;
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [window.__fakePad, null, null, null] });
  window.__padSet = (i, on) => { const x = pad.buttons[i]; x.pressed = on; x.touched = on; x.value = on ? 1 : 0; pad.timestamp = performance.now(); };
}

try {
  const page = await b.newPage();
  if (SECOND) await allowSecond(page);
  const sheets = watchSheets(page);
  if (mode === 'pad') await page.evaluateOnNewDocument(fakePad);
  else await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  // the game's own reduced motion (RG-5), off by default; the system's is emulated by MOTION and ignored by the game
  if (process.env.REDUCED) await page.evaluateOnNewDocument(() => { try { const k = 'cite-du-tournoi.settings', s = JSON.parse(localStorage.getItem(k) ?? '{}'); if (s.reducedMotion !== true) localStorage.setItem(k, JSON.stringify({ ...s, reducedMotion: true })); } catch { /* none */ } });
  // the black curtain's frames of every page change: the curtain fully down before the page leaves (rule 6 bis, src/ui/curtain.ts)
  await page.evaluateOnNewDocument(() => { addEventListener('pagehide', () => { const c = document.querySelector('.pm-curtain'); try { sessionStorage.setItem('trainCurtain', JSON.stringify({ op: c ? +getComputedStyle(c).opacity : -1, n: +(sessionStorage.getItem('trainCurtainN') ?? 0) + 1 })); sessionStorage.setItem('trainCurtainN', String(+(sessionStorage.getItem('trainCurtainN') ?? 0) + 1)); } catch { /* none */ } }); });
  if (process.env.MOTION) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: process.env.MOTION }]);
  page.on('pageerror', (e) => { errors.push(e.message); console.log('[pageerror]', e.message); });
  const frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const padPress = async (i) => { await page.evaluate((i) => window.__padSet(i, true), i); await frames(3); await sleep(90); await page.evaluate((i) => window.__padSet(i, false), i); await frames(3); await sleep(160); };
  const open = async (q) => {
    // (a game opened from an address takes the silhouette's code: a new game and a named state; a save keeps its own)
    await page.goto(`${BASE}${q}${SECOND && /(new=1|state=)/.test(q) ? `&look=${LOOK}` : ''}&lang=${LANG}`, { waitUntil: 'load', timeout: READY });
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: READY });
    const e = await page.evaluate(() => window.__error ?? null); check(!e, `page ${q.slice(0, 60)} ready${e ? `: ${e}` : ''}`);
    await sleep(400);
  };
  /** the page after a change (the curtain, a navigation): waits for the next page's ready flag */
  const nextPage = async (why, urlPart) => {
    // (the old page keeps its ready flag while the curtain falls: wait for the address to change first when the next page is known, a race on a busy machine, journal Passe CC11)
    if (urlPart) await page.waitForFunction((u) => location.href.includes(u), { timeout: READY, polling: 100 }, urlPart).catch(() => {});
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: READY, polling: 200 }).catch(() => {});
    await sleep(500);
    check(!(await page.evaluate(() => window.__error ?? null)), `${why}: the page is ready`);
    const c = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('trainCurtain') ?? 'null'); } catch { return null; } });
    check(!!c && c.op >= 0.99, `${why}: the black curtain was fully down when the page before left (opacity ${c?.op})`);
  };
  const state = () => page.evaluate(() => window.__game.state());
  const hash = () => page.evaluate(() => window.__game.hash());
  const T = async (k, v) => page.evaluate(async (k, v) => { const u = performance.getEntriesByType('resource').map((r) => r.name).find((n) => /\/src\/narrative\/text\/index\.ts/.test(n)) ?? '/src/narrative/text/index.ts'; const m = await import(u); return m.tx(k, v); }, k, v);
  const bandText = () => page.evaluate(() => (document.querySelector('.tu-band .pm-body, .tu-hint .pm-body')?.textContent ?? '').trim());
  const press = async (key) => { if (mode === 'pad') await padPress(key === 'Enter' ? BTN.A : BTN.B); else { await page.keyboard.press(key); await sleep(320); } };
  const shot = async (name) => { await page.screenshot({ path: path.join(outDir, `${mode}-${name}.png`) }); };
  const lessonsSaid = [];

  /** the next of the four, as the pad's D-pad or the keys 1 to 4 launch them */
  const launch = async (i) => { if (mode === 'pad') await padPress([BTN.UP, BTN.RIGHT, BTN.DOWN, BTN.LEFT][i]); else await page.keyboard.press(String(i + 1)); };
  /** plays the arena page's duel to its result: every lesson band answered with Enter (noted), the clock doubled once the lessons have gone by, the skills launched as the pick's quick
   *  hand does (src/ui/trainingBout.ts TRAIN_HANDS[0]: from 1 s, the next of the four every 2 s of the duel) */
  const playBout = async (label) => {
    await page.waitForFunction('window.__arena && window.__training', { timeout: READY });
    await page.waitForSelector('.pm-card .pm-btn.primary', { timeout: READY });
    await shot(`${label}-gate`);
    // (the gate takes no press for a moment as it comes up, journal Passe MA1)
    await sleep(450);
    await press('Enter');
    let guard = 0, hand = 0;
    for (;;) {
      if (++guard > 4000) throw new Error('the bout never ended');
      const st = await page.evaluate(() => ({ band: document.querySelector('.tu-duel .pm-h')?.textContent ?? null, over: !!document.querySelector('.pm-big'), t: window.__arena?.auto?.t ?? 0 }));
      if (st.over) break;
      if (st.band) {
        if (lessonsSaid.at(-1)?.title !== st.band) lessonsSaid.push({ label, title: st.band });
        if (lessonsSaid.length === 1) await shot(`${label}-lesson`);
        await press('Enter'); continue;
      }
      if (st.t >= 1 + hand * 2) { await launch(hand % 4); hand++; }
      await page.evaluate(() => { if (window.__arena) window.__arena.speed = 2; });
      await sleep(200);
    }
    await sleep(500);
    return hand;
  };

  if (mode === 'corvin') {
    // Master Corvin at the training ground (a named state): his dialogue offers the training
    await open('?play=1&state=v2-training-morning&vis=0&tutorial=1&noreload=1');
    const s0 = await state();
    check(s0.place === 'training' && !s0.v2.$trained, 'at the training ground, the training not done');
    await page.evaluate(() => window.__ui.openPerson('corvin'));
    await sleep(500);
    const before = await hash(); // (talking to him is an action of the game: the fingerprint is taken once his dialogue is open)
    const line = await T('train.corvin');
    const has = await page.evaluate((t) => [...document.querySelectorAll('.pm-talk .pm-btn')].some((x) => x.textContent.trim() === t), line);
    check(has, `Master Corvin's dialogue has « ${line} »`);
    await shot('dialogue');
    await page.evaluate((t) => [...document.querySelectorAll('.pm-talk .pm-btn')].find((x) => x.textContent.trim() === t).click(), line);
    await sleep(900);
    check(!!(await page.$('.pm-vs')), 'the training sheet opens (the table of the two fighters)');
    check((await hash()) === before, 'opening the sheet changes nothing in the game');
    check(!!(await page.$('.tu-band')), 'the five bands over the sheet (the tutorial is on)');
    await page.keyboard.press('Escape'); await sleep(400); // the bands
    check(!(await page.$('.tu-band')) && !!(await page.$('.pm-vs')), 'Esc skips the bands, the sheet stays');
    await page.keyboard.press('Escape'); await sleep(500);
    check(!!(await page.$('.pm-talk')) && !(await page.$('.pm-vs')), 'Esc again: back to Master Corvin\'s dialogue');
    check(!(await state()).v2.$trained, 'nothing marked by a sheet left');
  } else if (mode === 'old') {
    // a save from before the training: a game with no mark plays on, no offer
    await open(`?play=1&new=1&name=Aster&seed=${seedS}&vis=0&noreload=1`);
    const s = await state();
    check(s.v2.$trained === undefined, 'a game has no mark until the training is done (an older save has none: it is offered Master Corvin\'s line, never blocked)');
    await page.evaluate(() => { window.__game.act({ type: 'wait' }); });
    await open('?play=1&vis=0&tutorial=1&noreload=1');
    check(!(await page.$('.tu-band')), 'a save of before, loaded again: no tour, no offer');
  } else {
    // 1. a new game: the news, the tour, the offer
    await open(`?play=1&new=1&name=Aster&seed=${seedS}&vis=0&tutorial=1`);
    const h0 = await hash(), s0 = await state();
    check(!s0.v2.$trained, 'a new game: not trained');
    await press('Enter'); // the news
    await page.waitForSelector('.tu-band', { timeout: READY });
    check(/1/.test(await page.evaluate(() => document.querySelector('.tu-step')?.textContent ?? '')), 'the tour begins');
    await press('Escape'); // leave the tour
    await page.waitForFunction(() => /./.test(document.querySelector('.tu-band .pm-h')?.textContent ?? ''), { timeout: READY });
    check((await page.evaluate(() => document.querySelector('.tu-band .pm-h')?.textContent)) === (await T('train.offer.title')), 'the tour left: the offer of the training bout');
    await shot('offer');
    if (mode === 'later') {
      await press('Escape'); await sleep(500);
      check(!(await page.$('.tu-band')), 'Later: the band is gone');
      const s = await state();
      check(!s.v2.$trained && (await hash()) === h0, 'later: nothing marked, the fingerprint the same');
      // the reminder on the first bout's match sheet, then the eve's hint, then Master Corvin's line from the training ground
      await page.evaluate(() => { window.__ui.openMatchSheet?.(); });
      await sleep(600);
      const txt = await page.evaluate(() => document.querySelector('.pm-match')?.textContent ?? '');
      const want = (await T('train.reminder', { corvin: 'X' })).split('X')[1] ?? '';
      check(txt.includes(want.slice(0, 20)), `the first bout's match sheet carries the reminder (« …${want.slice(0, 30)}… »)`);
      await shot('reminder');
    } else {
      await press('Enter'); // train now
      await page.waitForSelector('.pm-vs', { timeout: READY });
      await sleep(900);
      check(true, 'the training sheet opens (the table of the two fighters)');
      const step1 = await bandText();
      check(step1.length > 20, `band 1 of 5: ${step1.slice(0, 60)}…`);
      await shot('sheet-1');
      for (let i = 2; i <= 4; i++) { await press('Enter'); await sleep(300); const t = await page.evaluate(() => document.querySelector('.tu-step')?.textContent ?? ''); check(new RegExp(String(i)).test(t), `band ${i} of 4: « ${t} »`); }
      await shot('sheet-4');
      await press('Enter'); // understood
      await sleep(400);
      check(!(await page.$('.tu-band')), 'the four bands done');
      // the hand's six places (the keys 1 to 6, or the D-pad and R1), nothing of the computer (AU-1, AU-2)
      check(await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot .n kbd').length === 6 && !document.querySelector('.pm-skills .sk-modebox, .pm-skills .sk-mode, .pm-skills [data-fk="mode"]')), 'the sheet shows the hand\'s places and nothing of the computer');
      check(!('mode' in (await state()).v2.kit) && (await hash()) === h0, 'the game\'s own kit untouched, its fingerprint the same');
      // Enter goes onto the lists (the foot's primary button)
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.focus('.pm-foot .pm-btn.primary');
      await press('Enter');
      await nextPage('the arena', 'scene=arena');
      const info = await page.evaluate(() => window.__training);
      check(info?.part === undefined && info?.reached?.length === LESSONS, `one bout: the pick reaches ${info?.reached?.length} lessons of ${LESSONS} (seed ${info?.seed})`);
      await page.waitForSelector('.pm-card .pm-btn.primary', { timeout: READY });
      const gate = await page.evaluate(() => document.querySelector('.pm-card')?.textContent ?? '');
      check(gate.includes(await T('train.gate.hand')), 'the gate says that the player launches the skills');
      const launched = await playBout('bout');
      const names = lessonsSaid.map((l) => l.title);
      check(names.length >= LESSONS - 1, `${names.length} lessons said (${names.join(' · ')}), ${launched} skills asked for`);
      const out = await page.evaluate(() => window.__trainingOutcome);
      await shot('result');
      const body = await page.evaluate(() => document.querySelector('.pm-big')?.parentElement?.textContent ?? '');
      check(body.includes(await T('train.result.nothing', { corvin: 'X' }).then((x) => x.split('X')[1].slice(0, 30))), `the result: ${out?.winner}, « nothing at stake » said`);
      check((await page.evaluate(() => [...document.querySelectorAll('.pm-big ~ * .pm-btn:not([data-id=details]), .pm-card .pm-btn:not([data-id=details])')].map((x) => x.textContent.trim()))).filter(Boolean).length === 1, 'one button: back to the city, no second bout');
      // EN-6: what the training said is marked seen, so the first real bout holds none of it again (the browser's memory of the lessons, never the save)
      const seenKeys = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('cite-du-tournoi.auto-lessons') ?? '[]'); } catch { return []; } });
      check(['start', 'hand'].every((l) => seenKeys.includes(l)) && seenKeys.length >= names.length, `the lessons said are marked seen: ${seenKeys.join(', ')}`);
      const sMid = await page.evaluate(() => window.__game.state());
      check(sMid.v2.$trained === true, 'the mark $trained is written when the bout ends');
      check((await hash()) === h0, 'the fingerprint is still the one before the training (the mark is a « $ » key)');
      check(!('mode' in sMid.v2.kit) && sMid.player.coins === s0.player.coins && !(sMid.v2.cards) && !(sMid.v2.$notes?.length) && sMid.log.length === s0.log.length, 'no coin, card, note, health or log line');
      await press('Enter'); // « Back to the city »
      await nextPage('the town again');
      const s2 = await state();
      check(s2.place === s0.place && s2.day === 1 && s2.slot === 'morning', `back in the city: day ${s2.day} ${s2.slot}, ${s2.place}`);
      check((await hash()) === h0, 'the fingerprint after the whole training is the one before it');
      check(!(await page.$('.tu-band')), 'no tour again');
      await shot('back');
    }
  }
  check(sheets.seen().length > 0 && sheets.wrong().length === 0, `only the worn silhouette's sheets were fetched (${sheets.seen().join(', ')})`);
  check(errors.length === 0, `no page error (${errors.length})`);
} catch (e) { console.log('[flow error]', e.message); failed++; }
await b.close();
console.log(failed ? `FAILED: ${failed}` : 'ALL OK');
process.exit(failed ? 1 : 0);
