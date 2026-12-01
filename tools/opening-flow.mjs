// The opening of the game in a browser (journal Passe OV2; the operator's OV-1 to OV-7, src/ui/opening.ts, playOpening.ts): a new game's first page plays the survey of the
// festive Cité (three districts, the camera from 14° down to 8°, cross-fades, the title and the districts' cards, « titre » throughout), the curtain, then the quay whose arrival
// view comes down on Ren by itself, the news and the tour still to come. Played in real time, every frame measured in the page (`__opening.state()` each animation frame, kept
// across the page change in the tab's sessionStorage and read on the quay).
//   node tools/opening-flow.mjs <outDir> <play|skip|replay|pad|old>
//   play    a new game, the whole opening, then the quay: the plan's times, the three shots built in order, the camera between 14° and 8° and gliding, the crowd at the game's ceiling,
//           the bunting at its highest tier, no frame where a shot jumps in or the black jumps, the cards, the pauses of the page, the curtain down before the page leaves, the mark
//           `$opening` outside the fingerprint, the quay's arrival view held then coming down, the district's card, the tour after the news
//   skip    Esc at about 5 s: the curtain, the quay with `welcome`, the mark written
//   replay  the menu's line from the quay: the opening again over the game as it stands, then back to the quay, no tour, the fingerprint the same
//   pad     a fake pad's B passes the opening
//   old     a game whose mark is written, a new page: no opening, the fingerprint unchanged
//   (DEV server: BASE_URL, W / H the window (1280 x 720), CHROME_PATH, CHROME_ARGS, READY_MS; PAGE_LANG=fr the texts checked against the French table;
//   REDUCED=1 the game's own reduced motion (the calm version: the camera fixed at 14° in each shot, the fades kept); MOTION=reduce the system's, which the game ignores)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir, mode = 'play'] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node tools/opening-flow.mjs <outDir> <play|skip|replay|pad|old>');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', W = +(process.env.W || 1280), H = +(process.env.H || 720), READY = +(process.env.READY_MS || 240000);
const LANG = process.env.PAGE_LANG || 'en', REDUCED = process.env.REDUCED === '1';
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const ok = (c, m, extra = '') => { if (!c) failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${m}${extra ? `  ${extra}` : ''}`); };

// a fake Xbox pad (the opening's B): `navigator.getGamepads` replaced before the page's scripts
const FAKE_PAD = `(() => { const pad = { id: 'Xbox 360 Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  window.__fakePad = { press(i, on) { pad.buttons[i] = { pressed: on, touched: on, value: on ? 1 : 0 }; pad.timestamp++; } };
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [pad] }); })();`;
// each frame of the opening page, in the page: the frame's time, the clock, the black, each shot's opacity and pitch, the title, the card; and, on the quay, when the arrival hold
// changed (kept across the page change)
const MONITOR = `(() => { window.__frames = []; window.__arr = [];
  const loop = (now) => { const o = window.__opening; if (o) { const s = o.state(); window.__frames.push([now, s.t, s.black, ...s.shots.map((x) => x.opacity), ...s.shots.map((x) => x.pitchDeg), s.titleOpacity, s.card ?? -1]); }
    const g = window.__app?.graph; if (g && (window.__arr.length === 0 || window.__arr[window.__arr.length - 1][1] !== g.arrival)) window.__arr.push([now, g.arrival]);
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.addEventListener('pagehide', () => { try { const c = [...document.querySelectorAll('.pm-curtain')].map((e) => e.style.opacity);
    if (window.__opening) { sessionStorage.setItem('opening-frames', JSON.stringify(window.__frames)); sessionStorage.setItem('opening-leave', JSON.stringify({ curtains: c, t: window.__opening.t() })); } } catch {} }); })();`;

const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio', `--window-size=${W},${H}`], protocolTimeout: READY });
try {
  const page = await b.newPage();
  page.on('pageerror', (e) => { failed++; console.log('[pageerror]', e.message); });
  page.on('console', (m) => { if (/\[opening\]/.test(m.text())) console.log('[console]', m.text().slice(0, 200)); });
  if (mode === 'pad') await page.evaluateOnNewDocument(FAKE_PAD); else await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  await page.evaluateOnNewDocument(MONITOR);
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  if (process.env.MOTION) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: process.env.MOTION }]);
  // the game's own reduced motion (RG-5): the stored settings, set before the page's scripts
  if (REDUCED) await page.evaluateOnNewDocument(() => { try { localStorage.setItem('cite-du-tournoi.settings', JSON.stringify({ reducedMotion: true })); } catch {} });
  const shot = async (name) => { await page.screenshot({ path: path.join(outDir, `${mode}-${name}.png`) }); };
  const hash = () => page.evaluate(() => window.__game?.hash?.() ?? null);
  const waitT = async (t) => { await page.waitForFunction((x) => window.__opening && window.__opening.t() >= x, { timeout: 120000, polling: 100 }, t); };
  const lang = `&lang=${LANG}`;
  const nav = (f) => Promise.all([page.waitForNavigation({ waitUntil: 'load', timeout: 90000 }), f()]);

  // ---- the frames of the opening page, analysed on the page after it
  const analyse = async (planned) => {
    const rows = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('opening-frames') || '[]'); } catch { return []; } });
    ok(rows.length > 600, 'the frames of the opening were measured', `${rows.length} frames`);
    if (rows.length < 100) return;
    const col = (i) => rows.map((r) => r[i]);
    const [now, T, black] = [col(0), col(1), col(2)], op = [col(3), col(4), col(5)], pitch = [col(6), col(7), col(8)], title = col(9), card = col(10);
    const maxDelta = (xs) => xs.slice(1).reduce((m, x, i) => (Number.isFinite(x) && Number.isFinite(xs[i]) ? Math.max(m, Math.abs(x - xs[i])) : m), 0);
    ok(T.every((x, i) => i === 0 || x >= T[i - 1]), 'the clock never goes back');
    ok(black[0] >= 0.95, 'it opens from black', `first black ${black[0]}`);
    const at = (t) => rows.find((r) => r[1] >= t);
    ok(at(1.4)[2] <= 0.02, 'the black has lifted by 1.4 s', `${at(1.4)[2].toFixed(3)}`);
    const last = rows[rows.length - 1];
    if (mode === 'play' || mode === 'pad') {
      ok(Math.max(...T) >= planned - 0.3 || mode === 'pad', 'the clock ran to the end of the plan', `${Math.max(...T).toFixed(1)} of ${planned.toFixed(1)} s`);
      ok(last[2] >= 0.98 || mode === 'pad', 'the last frames are black (the curtain then takes over)', `last black ${last[2]}`);
    }
    ok(maxDelta(black) <= 0.12, 'the black never jumps from one frame to the next', `max step ${maxDelta(black).toFixed(3)}`);
    for (const i of [1, 2]) if (op[i].some((x) => x > 0)) ok(maxDelta(op[i]) <= 0.12, `shot ${i + 1} dissolves in (no frame where it jumps in)`, `max step ${maxDelta(op[i]).toFixed(3)}`);
    if (mode === 'play') {
      for (const i of [0, 1, 2]) ok(op[i].some((x) => x > 0.99), `shot ${i + 1} was shown whole`);
      ok(op[1].findIndex((x) => x > 0) > op[0].findIndex((x) => x > 0) && op[2].findIndex((x) => x > 0) > op[1].findIndex((x) => x > 0), 'the shots come in order: forecourt, lists, hall\'s square');
      ok(Math.max(...title) >= 0.95, 'the game\'s title was shown');
      const seen = [...new Set(card.filter((x) => x >= 0))];
      ok(seen.join() === '0,1,2', 'each district\'s card, in order', seen.join());
    }
    // the camera: between 14° and 8°, gliding (or fixed at 14° in the calm version)
    for (const i of [0, 1, 2]) {
      const p = pitch[i].filter(Number.isFinite);
      if (!p.length) { ok(mode !== 'play', `shot ${i + 1}'s camera was read`); continue; }
      ok(Math.max(...p) <= 14.01 && Math.min(...p) >= 7.99, `shot ${i + 1}: the camera stays between 14° and 8° (never higher than 14°)`, `${Math.max(...p).toFixed(2)}° to ${Math.min(...p).toFixed(2)}°`);
      if (REDUCED) ok(Math.max(...p) - Math.min(...p) < 0.01 && Math.abs(p[0] - 14) < 0.01, `shot ${i + 1}: the calm version holds the camera at 14°`, `${p[0]}°`);
      else if (mode === 'play') ok(p[0] > 13.5 && p[p.length - 1] < 8.8 && p.every((x, k) => k === 0 || x <= p[k - 1] + 0.01), `shot ${i + 1}: it comes down from 14° to 8°`, `${p[0].toFixed(2)}° to ${p[p.length - 1].toFixed(2)}°`);
    }
    // the page's pauses: the longest frame and the frames over 50 ms while the clock runs (the next square is built meanwhile)
    const gaps = []; for (let k = 1; k < rows.length; k++) if (T[k] < (planned + 1)) gaps.push([now[k] - now[k - 1], T[k]]);
    const big = gaps.filter((g) => g[0] > 50), worst = gaps.reduce((m, g) => (g[0] > m[0] ? g : m), [0, 0]);
    console.log(`INFO  frames: ${gaps.length}, over 50 ms: ${big.length}, over 100 ms: ${gaps.filter((g) => g[0] > 100).length}, the longest ${worst[0].toFixed(0)} ms at t = ${worst[1].toFixed(1)} s`);
    console.log(`INFO  the frames over 80 ms: ${gaps.filter((g) => g[0] > 80).map((g) => `${g[0].toFixed(0)} ms @ ${g[1].toFixed(1)} s`).join(', ') || 'none'}`);
    ok(worst[0] < 700, 'no freeze of the page (the longest frame under 700 ms)', `${worst[0].toFixed(0)} ms`);
  };

  // ---- the quay: a page that follows the opening (the arrival view, the card, the news, the tour)
  const quay = async (label) => {
    await page.waitForFunction('window.__ready === true && window.__app', { timeout: READY, polling: 200 });
    // the page the opening sent the player to: the address it was requested with carried `welcome` (the page then strips it, so that a reload never makes the game anew)
    const req = await page.evaluate(() => performance.getEntriesByType('navigation')[0]?.name ?? '');
    ok(/welcome=1/.test(req), `${label}: the opening sent the player to the quay with \`welcome\` (the tour still to come)`, req.replace(/^.*\?/, '?'));
    await sleep(1000);
    await shot(`${label}-1-arrival`);
    const zone = await page.evaluate(() => ({ zone: document.querySelector('.pm-zone b')?.textContent ?? null, line: document.querySelector('.pm-zone small')?.textContent ?? null }));
    ok(!!zone.zone && /Day|Jour/.test(zone.line ?? ''), `${label}: the district's name and the moment on a card`, JSON.stringify(zone));
    if (!REDUCED) await sleep(3500); else await sleep(1000);
    const arr = await page.evaluate(() => window.__arr);
    if (REDUCED) ok(arr.length >= 1 && arr[0][1] === false, `${label}: calm, the page opens on Ren's own framing (nothing glides)`, JSON.stringify(arr));
    else {
      // (the first entry is the camera graph before the page's init: its hold is false until the district is built)
      const held = arr.findIndex((a) => a[1] === true), freed = arr.findIndex((a, k) => k > held && a[1] === false);
      ok(held >= 0 && freed > held && arr[freed][0] - arr[held][0] >= 2000, `${label}: the arrival view is held, then comes down on Ren by itself (no key pressed)`, JSON.stringify(arr.map((a) => [Math.round(a[0]), a[1]])));
    }
    await sleep(1200);
    await shot(`${label}-2-settled`);
  };
  const tourAfterNews = async (label) => {
    const news = await page.waitForSelector('.pm-overlay .pm-btn', { timeout: 20000 }).then(() => true).catch(() => false);
    ok(news, `${label}: the news band is up`);
    await sleep(400);
    await page.keyboard.press('Enter');
    const tour = await page.waitForSelector('.tu-band', { timeout: 20000 }).then(() => true).catch(() => false);
    ok(tour, `${label}: the tour's first band follows the news (a new game's welcome)`);
    await shot(`${label}-3-tour`);
  };

  if (mode === 'play' || mode === 'skip' || mode === 'pad') {
    const t0 = Date.now();
    await page.goto(`${BASE}?play=1&new=1&name=Ren&seed=1842&opening=1&tutorial=1${lang}`, { waitUntil: 'load', timeout: READY });
    await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
    console.log(`INFO  the first shot ready in ${Date.now() - t0} ms`);
    const plan0 = await page.evaluate(() => ({ plan: window.__opening.plan, calm: window.__opening.calm, planned: window.__opening.planned, kinds: window.__opening.slots.map((s) => s.shot.kind) }));
    ok(plan0.plan === 'first', 'a new game\'s first page plays the opening');
    ok(plan0.calm === REDUCED, `the opening is the ${REDUCED ? 'calm' : 'full'} version (the game's own setting)`);
    ok(plan0.planned > 36 && plan0.planned < 46, 'the survey lasts about 40 s (the quay\'s landing brings it to about 50 s)', `${plan0.planned.toFixed(1)} s`);
    ok(plan0.kinds.join() === 'forecourt,training,festival', 'the three districts in the Cité\'s order: the forecourt, the lists, the hall\'s square');
    const addr = await page.evaluate(() => location.search);
    ok(!/new=1/.test(addr), 'the address lost `new` at once (a reload never makes the game anew)', addr);
    // the page's words in the page's language: the button, the tag under the title
    const words = await page.evaluate(() => ({ skip: document.querySelector('.op-skip span')?.textContent ?? '', tag: document.querySelector('.op-title small')?.textContent ?? '', lang: document.documentElement.lang }));
    ok(LANG === 'fr' ? /Passer l’introduction/.test(words.skip) && /La poule des huit/.test(words.tag) : /Skip the opening/.test(words.skip) && /The pool of eight/.test(words.tag), `the button and the title's tag are in ${LANG === 'fr' ? 'French' : 'English'}`, JSON.stringify(words));

    if (mode === 'play' || mode === 'pad') {
      const marks = [[0.3, 'a-black'], [2.4, 'b-title'], [6.6, 'c-card'], [12.3, 'd-before-cross'], [13.7, 'e-mid-cross'], [20.0, 'f-lists'], [26.6, 'g-cross2'], [33.0, 'h-hall'], [39.0, 'i-fade-out']];
      let checked = false;
      for (const [t, name] of marks) {
        if (mode === 'pad' && t > 5) break;
        await waitT(t); console.log('INFO  t >= ' + t + ' s, capturing ' + name); await shot(name);
        if (name === 'b-title') {
          // the keys a player presses to go on never pass it by mistake: Enter, Space and the pad's A (only Esc, the pad's B or a click on the button do)
          const t1 = await page.evaluate(() => window.__opening.t());
          await page.keyboard.press('Enter'); await page.keyboard.press('Space');
          if (mode === 'pad') { await page.evaluate(() => window.__fakePad.press(0, true)); await sleep(160); await page.evaluate(() => window.__fakePad.press(0, false)); }
          await sleep(600);
          const s1 = await page.evaluate(() => ({ ended: window.__opening.state().ended, t: window.__opening.t() }));
          ok(!s1.ended && s1.t > t1 + 0.3, `Enter, Space${mode === 'pad' ? ' and the pad\'s A' : ''} go on without passing it`, `${t1.toFixed(1)} s then ${s1.t.toFixed(1)} s`);
        }
        if (!checked && t >= 12.3) {
          checked = true;
          const s = await page.evaluate(() => window.__opening.state());
          ok(s.shots[1].built && s.shots[0].built, 'the second square was built while the first was on screen', JSON.stringify(s.shots.map((x) => x.built)));
        }
        if (t >= 6.6 && name === 'c-card') {
          const s = await page.evaluate(() => window.__opening.state());
          ok(s.shots[0].crowd === 15, 'the crowd is the game\'s own, at its ceiling: 15 walkers', `${s.shots[0].crowd} walkers, ${s.shots[0].people} people in all`);
          ok(s.shots[0].bunting === 3, 'the bunting hangs at its highest tier', `tier ${s.shots[0].bunting}`);
          const card = await page.evaluate(() => ({ name: document.querySelector('.pm-zone b')?.textContent ?? '', line: document.querySelector('.pm-zone small')?.textContent ?? '' }));
          ok(LANG === 'fr' ? /tableau du greffier/.test(card.line) : /registrar's board/.test(card.line), `the first district's card is in ${LANG === 'fr' ? 'French' : 'English'}`, JSON.stringify(card));
        }
        if (name === 'h-hall') {
          const s = await page.evaluate(() => window.__opening.state());
          ok(s.shots[2].crowd === 15 && s.shots[2].bunting === 3, 'the hall\'s square too: 15 walkers, the bunting at its highest', `${s.shots[2].crowd}, tier ${s.shots[2].bunting}`);
          ok(s.shots[0].gone && s.shots[1].gone, 'the squares left behind are given back (their contexts freed)', JSON.stringify(s.shots.map((x) => x.gone)));
        }
      }
    }
    if (mode === 'pad') {
      await nav(async () => { await page.evaluate(() => window.__fakePad.press(1, true)); await sleep(160); await page.evaluate(() => window.__fakePad.press(1, false)); });
      const left = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('opening-leave') || 'null'); } catch { return null; } });
      ok(!!left && left.t < 12, 'the pad\'s B passed the opening (the clock stopped early, not at the end of the film)', `left at ${left?.t?.toFixed?.(1)} s`);
    } else if (mode === 'skip') {
      await waitT(5.0); await shot('a-before-skip');
      await nav(() => page.keyboard.press('Escape'));
    } else {
      await page.waitForNavigation({ waitUntil: 'load', timeout: 90000 });
    }
    const leave = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('opening-leave') || 'null'); } catch { return null; } });
    ok(!!leave && leave.curtains.includes('1'), 'the page left behind a curtain fully down (no hard cut)', JSON.stringify(leave));
    await analyse(plan0.planned);
    await quay(mode);
    await tourAfterNews(mode);
    const mark = await page.evaluate(() => ({ opening: !!window.__game.state().v2?.$opening }));
    ok(mark.opening, 'the mark `$opening` is written (watched or passed)');
  }
  if (mode === 'old' || mode === 'replay') {
    // a new game made with the opening passed, so that the mark stands
    await page.goto(`${BASE}?play=1&new=1&name=Ren&seed=1842&opening=1&tutorial=0${lang}`, { waitUntil: 'load', timeout: READY });
    await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
    await sleep(1500);
    await nav(() => page.keyboard.press('Escape'));
    await page.waitForFunction('window.__ready === true && window.__game', { timeout: READY, polling: 200 });
    const h0 = await hash();
    ok(await page.evaluate(() => !!window.__game.state().v2?.$opening), 'the mark stands once the opening is passed');
    if (mode === 'old') {
      await page.goto(`${BASE}?play=1&opening=1&tutorial=0${lang}`, { waitUntil: 'load', timeout: READY });
      await page.waitForFunction('window.__ready === true', { timeout: READY, polling: 200 });
      const has = await page.evaluate(() => !!window.__opening);
      ok(!has, 'a game whose mark is written never plays the opening on its own', `opening=${has}`);
      ok((await hash()) === h0, 'the fingerprint is the game\'s own (the mark sits outside it)');
    } else {
      // the quay's news band first (Enter), then the menu on Esc
      await page.waitForSelector('.pm-overlay .pm-btn', { timeout: 20000 });
      await sleep(400);
      await page.keyboard.press('Enter');
      await sleep(600);
      await page.keyboard.press('Escape');
      await page.waitForSelector('.pm-menu', { timeout: 10000 });
      const lines = await page.$$eval('.pm-menu .pm-btn', (bs) => bs.map((x) => x.textContent.trim()));
      const want = LANG === 'fr' ? /Revoir l’introduction/ : /Watch the opening/;
      const i = lines.findIndex((l) => want.test(l));
      ok(i >= 0, 'the menu has a line for the opening', JSON.stringify(lines.slice(-6)));
      const btns = await page.$$('.pm-menu .pm-btn');
      await nav(() => btns[i].click());
      await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
      const p = await page.evaluate(() => window.__opening.plan);
      ok(p === 'replay', 'the line plays the opening again over the game as it stands', p);
      await waitT(3); await shot('a-replay');
      await nav(() => page.keyboard.press('Escape'));
      await page.waitForFunction('window.__ready === true && window.__game', { timeout: READY, polling: 200 });
      const addr = await page.evaluate(() => location.search);
      ok(!/welcome/.test(addr) && !/scene=opening/.test(addr), 'back on the game\'s own page, no tour', addr);
      ok((await hash()) === h0, 'the fingerprint is the same after the replay');
      ok(!(await page.$('.tu-band')), 'no tour is played again');
      // the guide: H, the chapter on the places (the fourth row), Space replays the opening (its foot says so); back on the game's page with no tour
      await page.keyboard.press('h');
      await page.waitForSelector('.tu-guide', { timeout: 10000 });
      for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowDown');
      await sleep(400);
      const foot = await page.$eval('.tu-guide .pm-foot button', (e) => e.textContent.trim());
      ok(LANG === 'fr' ? /Revoir l’introduction/.test(foot) : /Watch the opening/.test(foot), 'the guide\'s places chapter offers the opening on Space', foot);
      await nav(() => page.keyboard.press('Space'));
      await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
      ok((await page.evaluate(() => window.__opening.plan)) === 'replay', 'Space plays the opening again from the guide');
      await waitT(2);
      await nav(() => page.keyboard.press('Escape'));
      await page.waitForFunction('window.__ready === true && window.__game', { timeout: READY, polling: 200 });
      ok((await hash()) === h0 && !(await page.$('.tu-band')), 'back on the game after the guide\'s replay: the same fingerprint, no tour');
    }
  }
} finally { await b.close(); }
if (failed) { console.log(`${failed} failure(s)`); process.exit(1); }
console.log('all checks passed');
