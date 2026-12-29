// The opening of the game in a browser (journal Passes OV2 / OV4 / RT2; the operator's OV-1 to OV-7, OR-1 to OR-5 and TR-1; src/ui/opening.ts, playOpening.ts, openingCarry.ts,
// quayShot.ts): a new game's first page plays the survey of the festive Cité (three districts, the camera from 14° down to 8°, cross-fades, the title, the narration's first five
// lines, « titre » throughout), whose last picture is carried over the change of page and fades into the quay's own shot (no black, no loading screen), then that shot (the frontage, the forge, the stalls, Ren; the last three lines), then the news and the tour still to come. Played in real time, every frame
// measured in the page (`__opening.state()` / `__quay.state()` each animation frame, the survey's kept across the page change in the tab's sessionStorage).
//   node tools/opening-flow.mjs <outDir> <play|skip|pad|quayskip|replay|old>
//   play      a new game, the whole opening: the plan's times, the three squares built in order, the camera between 14° and 8° and gliding, the crowd at the game's ceiling, the bunting
//             at its highest tier, no frame where a shot jumps in or the black jumps, the title and each line, the pauses of the page, the curtain down before the page leaves, the
//             mark `$opening` outside the fingerprint; the picture carried over, over the whole window from the page's first frames, pushed in slightly (calm: still), no loading
//             screen, faded out over about 1.6 s and gone; then the quay's shot: its framings D, C, B, its three lines, the camera never jumping (the calm version: only in the dark), the
//             keys moving no one, the end on Ren, then the news and the tour
//   skip      Esc at about 5 s of the survey: the curtain, the quay on Ren (no shot), the news and the tour, the mark written
//   pad       a fake pad's A passes nothing, its B passes the survey; the same landing
//   quayskip  the quay's shot passed by Esc, then (a second new game) by the pad's B: the ink, Ren's framing, the ink lifts, the news; then an Esc pressed while the quay is still
//             being built behind a carried picture (a picture put in the tab's storage): kept, the shot passed, the picture gone
//   replay    the menu's line from the quay: the survey and the quay's shot over a first morning, back to the game as it stands (no tour, the same fingerprint, the save untouched);
//             then the guide's Space, passed by Esc
//   old       a game whose mark is written, a new page: no opening, the fingerprint unchanged
//   (DEV server: BASE_URL, W / H the window (1280 x 720), CHROME_PATH, CHROME_ARGS, READY_MS; PAGE_LANG=fr the texts checked against the French table;
//   REDUCED=1 the game's own reduced motion (the calm version: each camera still, the fades kept); MOTION=reduce the system's, which the game ignores)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { LOOK, SECOND, allowSecond, watchSheets } from './second-silhouette.mjs';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir, mode = 'play'] = process.argv.slice(2);
const MODES = ['play', 'skip', 'pad', 'quayskip', 'replay', 'old'];
if (!outDir || !MODES.includes(mode)) throw new Error(`usage: node tools/opening-flow.mjs <outDir> <${MODES.join('|')}>`);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', W = +(process.env.W || 1280), H = +(process.env.H || 720), READY = +(process.env.READY_MS || 240000);
const LANG = process.env.PAGE_LANG || 'en', REDUCED = process.env.REDUCED === '1';
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const ok = (c, m, extra = '') => { if (!c) failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${m}${extra ? `  ${extra}` : ''}`); };
// the narration as the sheet approved it (French) and as the table says it (English): the first words of each line
const LINES = {
  en: ['Once a year', 'On the forecourt', 'Marek Varn', 'Others fight', 'For ten days', 'In the merchant district', 'Every way to win', 'Each one has its price'],
  fr: ['Une fois l’an', 'Sur le parvis', 'Marek Varn', 'D’autres se battent', 'Pendant dix jours', 'Au quartier marchand', 'Tous les moyens', 'Chacun a son prix'],
}[LANG];

// a fake Xbox pad (the opening's B): `navigator.getGamepads` replaced before the page's scripts
const FAKE_PAD = `(() => { const pad = { id: 'Xbox 360 Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  window.__fakePad = { press(i, on) { pad.buttons[i] = { pressed: on, touched: on, value: on ? 1 : 0 }; pad.timestamp++; } };
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [pad] }); })();`;
// each frame, in the page: the survey's (the frame's time, the clock, the black, each shot's opacity and pitch, the title, the line and its opacity, its words) and the quay shot's
// (the clock, the black, the line, the framing, the camera, the arrival hold); the survey's kept across the page change
const MONITOR = `(() => { window.__frames = []; window.__qframes = []; window.__texts = {}; window.__still = []; window.__loadingShown = false;
  const text = (k) => { if (k && !(k in window.__texts)) window.__texts[k] = document.querySelector('.op-story p')?.textContent ?? ''; };
  const loop = (now) => {
    const st = document.getElementById('op-still'), ld = document.getElementById('loading');
    // (the page removes "welcome" from its address once the game is saved: the page asked for is the navigation's own)
    if (/welcome=quay/.test(performance.getEntriesByType('navigation')[0]?.name ?? location.search) && window.__still.length < 3000) {
      window.__still.push([now, st ? Number(getComputedStyle(st).opacity) : null, st ? getComputedStyle(st.firstChild).animationName : null, st ? st.getBoundingClientRect().width / innerWidth : null]);
      if (ld && getComputedStyle(ld).display !== 'none' && getComputedStyle(ld).visibility !== 'hidden') window.__loadingShown = true;
    }
    const o = window.__opening; if (o) { const s = o.state(); text(s.line); window.__frames.push([now, s.t, s.black, ...s.shots.map((x) => x.opacity), ...s.shots.map((x) => x.pitchDeg), s.titleOpacity, s.line, s.lineOpacity]); }
    const q = window.__quay; if (q) { const s = q.state(); if (!s.done) { text(s.line); window.__qframes.push([now, s.t, s.black, s.line, s.lineOpacity, s.framing, ...s.camera, window.__app.graph.arrival, ...s.ren]); } }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.addEventListener('pagehide', () => { try { const c = [...document.querySelectorAll('.pm-curtain')].map((e) => e.style.opacity);
    if (window.__opening) { sessionStorage.setItem('opening-frames', JSON.stringify(window.__frames)); sessionStorage.setItem('opening-texts', JSON.stringify(window.__texts)); sessionStorage.setItem('opening-leave', JSON.stringify({ curtains: c, t: window.__opening.t() })); }
    if (window.__quay) { sessionStorage.setItem('quay-frames', JSON.stringify(window.__qframes)); sessionStorage.setItem('quay-leave', JSON.stringify({ curtains: c, t: window.__quay.state().t })); } } catch {} }); })();`;

const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio', `--window-size=${W},${H}`], protocolTimeout: READY });
try {
  const page = await b.newPage();
  if (SECOND) await allowSecond(page);
  const sheets = watchSheets(page);
  page.on('pageerror', (e) => { failed++; console.log('[pageerror]', e.message); });
  page.on('console', (m) => { if (/\[opening\]/.test(m.text())) console.log('[console]', m.text().slice(0, 200)); });
  if (mode === 'pad' || mode === 'quayskip') await page.evaluateOnNewDocument(FAKE_PAD); else await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  await page.evaluateOnNewDocument(MONITOR);
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  if (process.env.MOTION) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: process.env.MOTION }]);
  // the game's own reduced motion (RG-5): the stored settings, set before the page's scripts
  if (REDUCED) await page.evaluateOnNewDocument(() => { try { localStorage.setItem('cite-du-tournoi.settings', JSON.stringify({ reducedMotion: true })); } catch {} });
  const shot = async (name) => { await page.screenshot({ path: path.join(outDir, `${mode}-${name}.png`) }); };
  const hash = () => page.evaluate(() => window.__game?.hash?.() ?? null);
  const waitT = async (t) => { await page.waitForFunction((x) => window.__opening && window.__opening.t() >= x, { timeout: 120000, polling: 100 }, t); };
  const waitQ = async (t) => { await page.waitForFunction((x) => window.__quay && (window.__quay.state().t >= x || window.__quay.state().done), { timeout: 120000, polling: 50 }, t); };
  const lang = `&lang=${LANG}`;
  const nav = (f) => Promise.all([page.waitForNavigation({ waitUntil: 'load', timeout: 90000 }), f()]);
  const stored = (k) => page.evaluate((key) => { try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; } }, k);
  const maxDelta = (xs) => xs.slice(1).reduce((m, x, i) => (Number.isFinite(x) && Number.isFinite(xs[i]) ? Math.max(m, Math.abs(x - xs[i])) : m), 0);
  const inOrder = (rows, k, o) => { const keys = []; let top = {}; for (const r of rows) { if (!r[k]) continue; if (keys[keys.length - 1] !== r[k]) keys.push(r[k]); top[r[k]] = Math.max(top[r[k]] ?? 0, r[o]); } return { keys, top }; };
  const words = (keys, texts, from) => keys.every((k, i) => (texts[k] ?? '').startsWith(LINES[from + i]));

  // ---- the survey's frames, analysed on the page after it
  const analyse = async (planned) => {
    const rows = (await stored('opening-frames')) ?? [];
    ok(rows.length > 600, 'the frames of the survey were measured', `${rows.length} frames`);
    if (rows.length < 100) return;
    const col = (i) => rows.map((r) => r[i]);
    const [now, T, black] = [col(0), col(1), col(2)], op = [col(3), col(4), col(5)], pitch = [col(6), col(7), col(8)], title = col(9), lineOp = col(11);
    ok(T.every((x, i) => i === 0 || x >= T[i - 1]), 'the clock never goes back');
    ok(black[0] >= 0.95, 'it opens from black', `first black ${black[0]}`);
    const at = (t) => rows.find((r) => r[1] >= t);
    ok(at(1.4)[2] <= 0.02, 'the black has lifted by 1.4 s', `${at(1.4)[2].toFixed(3)}`);
    const last = rows[rows.length - 1];
    if (mode === 'play') {
      ok(Math.max(...T) >= planned - 0.3, 'the clock ran to the end of the plan', `${Math.max(...T).toFixed(1)} of ${planned.toFixed(1)} s`);
      ok(last[2] <= 0.02, 'no black at the end: the last picture goes to the quay (TR-1)', `last black ${last[2]}`);
    }
    ok(maxDelta(black) <= 0.12, 'the black never jumps from one frame to the next', `max step ${maxDelta(black).toFixed(3)}`);
    for (const i of [1, 2]) if (op[i].some((x) => x > 0)) ok(maxDelta(op[i]) <= 0.12, `shot ${i + 1} dissolves in (no frame where it jumps in)`, `max step ${maxDelta(op[i]).toFixed(3)}`);
    ok(maxDelta(lineOp) <= 0.12 || mode !== 'play', 'a line fades, it never pops', `max step ${maxDelta(lineOp).toFixed(3)}`);
    ok(rows.every((r) => !(r[9] > 0 && r[11] > 0)), 'never the title and a line together');
    if (mode === 'play') {
      for (const i of [0, 1, 2]) ok(op[i].some((x) => x > 0.99), `shot ${i + 1} was shown whole`);
      ok(op[1].findIndex((x) => x > 0) > op[0].findIndex((x) => x > 0) && op[2].findIndex((x) => x > 0) > op[1].findIndex((x) => x > 0), 'the shots come in order: forecourt, lists, hall\'s square');
      ok(Math.max(...title) >= 0.95, 'the game\'s title was shown');
      const { keys, top } = inOrder(rows, 10, 11), texts = (await stored('opening-texts')) ?? {};
      ok(keys.join() === [1, 2, 3, 4, 5].map((n) => `open.story.${n}`).join() && keys.every((k) => top[k] > 0.99), 'the survey says the first five lines, in order, each whole', keys.join(' '));
      ok(words(keys, texts, 0), `their words are the narration's in ${LANG === 'fr' ? 'French' : 'English'}`, JSON.stringify(Object.values(texts)).slice(0, 200));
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

  // ---- the quay's shot: its frames
  const analyseQuay = (rows, texts, total, label) => {
    ok(rows.length > 300, `${label}: the frames of the quay's shot were measured`, `${rows.length} frames`);
    if (rows.length < 100) return;
    const { keys, top } = inOrder(rows, 3, 4);
    ok(keys.join() === 'open.story.6,open.story.7,open.story.8' && keys.every((k) => top[k] > 0.99), `${label}: the last three lines, in order, each whole`, keys.join(' '));
    ok(words(keys, texts, 5), `${label}: their words are the narration's`, keys.map((k) => texts[k]).join(' / ').slice(0, 200));
    ok(/Ren/.test(texts['open.story.8'] ?? ''), `${label}: the player's name closes it`);
    const framings = rows.map((r) => r[5]).filter((f, i, a) => i === 0 || f !== a[i - 1]);
    ok(framings.join() === 'D,C,B', `${label}: the district's own framings: the frontage (D), the forge (C), the stalls and Ren (B)`, framings.join(' '));
    ok(rows.every((r) => r[9] === false), `${label}: never the establishing view's hold`);
    // the camera never jumps. Calm: no step of half a metre from one frame to the next outside the dark. Full: its speed over spans of 50 ms (a page may render at 165 images a
    // second: frame to frame, the clock's 6 ms would say nothing) stays under 30 m/s; the district's own blends swing it round its pivot at up to ~26 m/s, a jump would show far above
    const apart = (a, c) => Math.hypot(c[6] - a[6], c[7] - a[7], c[8] - a[8]);
    let jumpLit = 0, speed = 0;
    for (let k = 1, j = 0; k < rows.length; k++) {
      const c = rows[k];
      if (apart(rows[k - 1], c) > 0.5 && c[2] < 0.9) jumpLit++;
      while (j + 1 < k && c[1] - rows[j + 1][1] >= 0.05) j++;
      const dt = c[1] - rows[j][1];
      if (!REDUCED && dt >= 0.05) speed = Math.max(speed, apart(rows[j], c) / dt);
    }
    if (REDUCED) {
      ok(jumpLit === 0, `${label}: calm, the view changes only in the dark`, `${jumpLit} lit jumps`);
      const still = rows.filter((r) => r[2] === 0);
      ok(new Set(still.map((r) => r.slice(6, 9).map((v) => v.toFixed(1)).join())).size <= 12, `${label}: calm, the camera stands (a few poses only)`, `${new Set(still.map((r) => r.slice(6, 9).map((v) => v.toFixed(1)).join())).size} poses`);
    } else ok(speed > 0.5 && speed < 30, `${label}: the camera glides, no jump`, `fastest ${speed.toFixed(1)} m/s`);
    const rens = new Set(rows.map((r) => r.slice(10, 12).join()));
    ok(rens.size === 1, `${label}: Ren does not move during the shot`, [...rens].join(' | '));
    ok(Math.max(...rows.map((r) => r[1])) >= total - 0.3, `${label}: the shot ran to its end`, `${Math.max(...rows.map((r) => r[1])).toFixed(1)} of ${total.toFixed(1)} s`);
    const now = rows.map((r) => r[0]), gaps = now.slice(1).map((x, i) => x - now[i]), worst = Math.max(...gaps);
    console.log(`INFO  ${label}: frames over 50 ms: ${gaps.filter((g) => g > 50).length}, the longest ${worst.toFixed(0)} ms`);
  };

  const onRen = () => page.evaluate(() => ({ arrival: window.__app.graph.arrival, target: window.__app.graph.target, tour: window.__app.tour, black: document.querySelector('.op-black')?.style.opacity ?? null, story: !!document.querySelector('.op-story'), skip: !!document.querySelector('.op-skip'), zone: !!document.querySelector('.pm-zone') }));
  const landed = async (label) => {
    await sleep(900);
    const s = await onRen();
    ok(!s.arrival && s.target === 'B' && !s.tour && !s.story && !s.skip && !s.zone && s.black === null, `${label}: on Ren's own framing, nothing of the film left, no place's card`, JSON.stringify(s));
    await shot(`${label}-2-ren`);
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
  // TR-1: the picture over the quay's page, from its first frames to its fade
  const carriedPicture = async (label) => {
    await page.waitForFunction(() => window.__still?.length > 20 && !document.getElementById('op-still'), { timeout: READY, polling: 100 });
    const { rows, shown } = await page.evaluate(() => ({ rows: window.__still, shown: window.__loadingShown }));
    const first = rows.findIndex((r) => r[1] !== null);
    ok(first >= 0 && first <= 1 && rows[first][1] === 1, `${label}: the carried picture is over the quay's page from its first frames, whole`, `first at frame ${first}`);
    ok(rows[first][3] >= 0.999, `${label}: over the whole window`, `${rows[first][3]}`);
    ok(rows[first][2] === (REDUCED ? 'none' : 'op-push'), `${label}: ${REDUCED ? 'calm, the picture holds still' : 'a slight push-in'}`, rows[first][2]);
    ok(!shown, `${label}: the loading screen never shows (no title, no bar)`);
    const on = rows.filter((r) => r[1] !== null), fading = on.filter((r) => r[1] < 0.999);
    ok(on.length === rows.findIndex((r, i) => i > first && r[1] === null) - first, `${label}: once gone, it never comes back`);
    const secs = fading.length ? (on[on.length - 1][0] - fading[0][0]) / 1000 : 0, step = maxDelta(on.map((r) => r[1]));
    ok(secs > 1.2 && secs < 2.2 && step <= 0.12, `${label}: it fades into the quay over about 1.6 s, no jump`, `${secs.toFixed(2)} s, max step ${step.toFixed(3)}`);
    console.log(`INFO  ${label}: the picture held ${((fading[0]?.[0] - on[0][0]) / 1000).toFixed(2)} s while the quay was built`);
  };

  // the page the survey sent the player to: the address it was requested with
  const requested = () => page.evaluate(() => (performance.getEntriesByType('navigation')[0]?.name ?? '').replace(/^.*\?/, '?'));

  // ---- the quay's shot played to its end on the page (a new game's)
  const watchQuay = async (label) => {
    await page.waitForFunction('window.__quay && window.__ready === true', { timeout: READY, polling: 100 });
    const q0 = await page.evaluate(() => ({ calm: window.__quay.calm, total: window.__quay.total, cues: window.__quay.cues, hud: document.querySelectorAll('.pm-hud, .pm-state, .pm-bubble').length }));
    ok(q0.calm === REDUCED, `${label}: the ${REDUCED ? 'calm' : 'full'} version (the game's own setting)`);
    ok(q0.total > 13 && q0.total < 22, `${label}: about 17 s`, `${q0.total.toFixed(1)} s`);
    const mid = q0.cues.map((c) => c.at + c.secs / 2);
    await waitQ(mid[0]); await shot(`${label}-q1-frontage`);
    // the keys move no one and E opens nothing during the shot
    await page.keyboard.down('d'); await sleep(500); await page.keyboard.up('d'); await page.keyboard.press('e');
    await waitQ(mid[1]); await shot(`${label}-q2-forge`);
    ok(!(await page.$('.pm-talk')), `${label}: E opens nothing during the shot`);
    await waitQ(mid[2]); await shot(`${label}-q3-ren`);
    await page.waitForFunction(() => window.__quay.state().done, { timeout: 60000, polling: 100 });
    const data = await page.evaluate(() => ({ rows: window.__qframes, texts: window.__texts }));
    analyseQuay(data.rows, data.texts, q0.total, label);
  };

  // (SILHOUETTE=adventurer, journal Passe PR17: the new game is Ren's second silhouette's)
  const look = SECOND ? `&look=${LOOK}` : '';
  const newGame = (extra = '') => `${BASE}?play=1&new=1&name=Ren&seed=1842&opening=1&tutorial=1${lang}${look}${extra}`;
  if (mode === 'play' || mode === 'skip' || mode === 'pad') {
    const t0 = Date.now();
    await page.goto(newGame(), { waitUntil: 'load', timeout: READY });
    await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
    console.log(`INFO  the first shot ready in ${Date.now() - t0} ms`);
    const plan0 = await page.evaluate(() => ({ plan: window.__opening.plan, calm: window.__opening.calm, planned: window.__opening.planned, kinds: window.__opening.slots.map((s) => s.shot.kind), slots: window.__opening.slots.map((s) => [s.start, s.end]), cues: window.__opening.cues.map((c) => c.at + c.secs / 2) }));
    ok(plan0.plan === 'first', 'a new game\'s first page plays the opening');
    ok(plan0.calm === REDUCED, `the opening is the ${REDUCED ? 'calm' : 'full'} version (the game's own setting)`);
    ok(plan0.planned > 36 && plan0.planned < 46, 'the survey lasts about 40 s (the quay\'s shot brings it to about a minute)', `${plan0.planned.toFixed(1)} s`);
    ok(plan0.kinds.join() === 'forecourt,training,festival', 'the three districts in the Cité\'s order: the forecourt, the lists, the hall\'s square');
    const addr = await page.evaluate(() => location.search);
    ok(!/new=1/.test(addr), 'the address lost `new` at once (a reload never makes the game anew)', addr);
    // the page's words in the page's language: the button, the tag under the title
    const said = await page.evaluate(() => ({ skip: document.querySelector('.op-skip span')?.textContent ?? '', tag: document.querySelector('.op-title small')?.textContent ?? '', lang: document.documentElement.lang }));
    ok(LANG === 'fr' ? /Passer l’introduction/.test(said.skip) && /La poule des huit/.test(said.tag) : /Skip the opening/.test(said.skip) && /The pool of eight/.test(said.tag), `the button and the title's tag are in ${LANG === 'fr' ? 'French' : 'English'}`, JSON.stringify(said));

    if (mode === 'play' || mode === 'pad') {
      const [s1, s2] = [plan0.slots[1][0], plan0.slots[2][0]], c = plan0.cues;
      const marks = [[0.3, 'a-black'], [2.4, 'b-title'], [c[0], 'c-line1'], [c[1], 'd-line2'], [s1 + 0.8, 'e-cross1'], [c[2], 'f-lists'], [s2 + 0.8, 'g-cross2'], [c[4], 'h-hall'], [plan0.planned - 0.8, 'i-fade-out']];
      for (const [t, name] of marks) {
        if (mode === 'pad' && t > 5) break;
        await waitT(t); console.log(`INFO  t >= ${t.toFixed(1)} s, capturing ${name}`); await shot(name);
        if (name === 'b-title') {
          // the keys a player presses to go on never pass it by mistake: Enter, Space and the pad's A (only Esc, the pad's B or a click on the button do)
          const t1 = await page.evaluate(() => window.__opening.t());
          await page.keyboard.press('Enter'); await page.keyboard.press('Space');
          if (mode === 'pad') { await page.evaluate(() => window.__fakePad.press(0, true)); await sleep(160); await page.evaluate(() => window.__fakePad.press(0, false)); }
          await sleep(600);
          const s = await page.evaluate(() => ({ ended: window.__opening.state().ended, t: window.__opening.t() }));
          ok(!s.ended && s.t > t1 + 0.3, `Enter, Space${mode === 'pad' ? ' and the pad\'s A' : ''} go on without passing it`, `${t1.toFixed(1)} s then ${s.t.toFixed(1)} s`);
        }
        if (name === 'c-line1') {
          const s = await page.evaluate(() => window.__opening.state());
          ok(s.shots[0].crowd === 15, 'the crowd is the game\'s own, at its ceiling: 15 walkers', `${s.shots[0].crowd} walkers, ${s.shots[0].people} people in all`);
          ok(s.shots[0].bunting === 3, 'the bunting hangs at its highest tier', `tier ${s.shots[0].bunting}`);
          ok(s.shots[1].built && s.shots[0].built, 'the second square was built while the first was on screen', JSON.stringify(s.shots.map((x) => x.built)));
          // the line stands at the foot, whole inside the window, clear of the button
          const box = await page.evaluate(() => { const p = document.querySelector('.op-story p').getBoundingClientRect(), k = document.querySelector('.op-skip').getBoundingClientRect(); return { p: [p.left, p.top, p.right, p.bottom], k: [k.left, k.top, k.right, k.bottom], w: innerWidth, h: innerHeight, size: getComputedStyle(document.querySelector('.op-story p')).fontSize }; });
          const clear = box.p[3] <= box.k[1] + 0.5 || box.p[2] <= box.k[0] || box.p[0] >= box.k[2];
          ok(box.p[0] >= 0 && box.p[2] <= box.w && box.p[1] > box.h / 2 && box.p[3] <= box.h && clear, 'the line stands at the foot of the picture, whole, clear of the button', JSON.stringify(box));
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
      const left = await stored('opening-leave');
      ok(!!left && left.t < 12, 'the pad\'s B passed the opening (the clock stopped early, not at the end of the film)', `left at ${left?.t?.toFixed?.(1)} s`);
    } else if (mode === 'skip') {
      await waitT(5.0); await shot('a-before-skip');
      await nav(() => page.keyboard.press('Escape'));
    } else {
      await page.waitForNavigation({ waitUntil: 'load', timeout: 90000 });
    }
    const leave = await stored('opening-leave');
    if (mode === 'play') ok(!!leave && !leave.curtains.includes('1'), 'seen to its end, the page leaves with its picture, no curtain (TR-1)', JSON.stringify(leave));
    else ok(!!leave && leave.curtains.includes('1'), 'passed, the page left behind a curtain fully down (no hard cut)', JSON.stringify(leave));
    await analyse(plan0.planned);
    const req = await requested();
    if (mode === 'play') {
      ok(/welcome=quay/.test(req), `${mode}: seen to its end, the survey leads to the quay's shot`, req);
      await carriedPicture(mode);
      await watchQuay(mode);
      await landed(mode);
    } else {
      ok(/welcome=1/.test(req), `${mode}: passed, it leads straight to Ren (the tour still to come)`, req);
      await page.waitForFunction('window.__ready === true && window.__app', { timeout: READY, polling: 200 });
      ok(!(await page.evaluate(() => !!window.__quay)), `${mode}: no quay's shot once passed`);
      ok(!(await page.$('#op-still')), `${mode}: no picture carried once passed`);
      await landed(mode);
    }
    await tourAfterNews(mode);
    ok(await page.evaluate(() => !!window.__game.state().v2?.$opening), 'the mark `$opening` is written (watched or passed)');
  }

  if (mode === 'quayskip') {
    for (const [how, press] of [['esc', () => page.keyboard.press('Escape')], ['padb', async () => { await page.evaluate(() => window.__fakePad.press(1, true)); await sleep(160); await page.evaluate(() => window.__fakePad.press(1, false)); }]]) {
      await page.goto(newGame('&welcome=quay'), { waitUntil: 'load', timeout: READY });
      await page.waitForFunction('window.__quay && window.__ready === true', { timeout: READY, polling: 100 });
      await waitQ(3); await shot(`${how}-1-before`);
      // Enter and Space pass nothing
      await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await sleep(400);
      ok(!(await page.evaluate(() => window.__quay.state().passed)), `${how}: Enter and Space pass nothing`);
      const before = await page.evaluate(() => window.__quay.state().t);
      await press();
      const ink = await page.waitForFunction(() => Number(document.querySelector('.op-black')?.style.opacity) === 1, { timeout: 3000, polling: 20 }).then(() => true).catch(() => false);
      ok(ink, `${how}: the ink comes up first (no hard cut)`);
      await page.waitForFunction(() => window.__quay.state().done && !document.querySelector('.op-black'), { timeout: 20000, polling: 50 });
      ok(before < 8, `${how}: passed early`, `at ${before.toFixed(1)} s`);
      await landed(how);
      await tourAfterNews(how);
    }
    // an Esc while the quay is being built behind the carried picture is kept (TR-1: the film looks as if it went on)
    await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 32; c.height = 18; const g = c.getContext('2d'); g.fillStyle = '#6688aa'; g.fillRect(0, 0, 32, 18); sessionStorage.setItem('cdt-op-still', JSON.stringify({ img: c.toDataURL('image/jpeg'), calm: false, at: Date.now() })); });
    await page.goto(newGame('&welcome=quay'), { waitUntil: 'domcontentloaded', timeout: READY });
    await page.waitForFunction('window.__app', { timeout: READY, polling: 'mutation' });
    const picture = !!(await page.$('#op-still'));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__quay?.state().done && !document.querySelector('.op-black') && !document.getElementById('op-still'), { timeout: READY, polling: 100 });
    const at = await page.evaluate(() => ({ passed: window.__quay.state().passed, t: window.__quay.state().t }));
    ok(picture && at.passed && at.t === 0, 'held: an Esc pressed while the quay was built passes it, before any of the shot', JSON.stringify({ picture, ...at }));
    await landed('held');
    await tourAfterNews('held');
  }

  if (mode === 'old' || mode === 'replay') {
    // a new game made with the opening passed, so that the mark stands
    await page.goto(`${BASE}?play=1&new=1&name=Ren&seed=1842&opening=1&tutorial=0${lang}${look}`, { waitUntil: 'load', timeout: READY });
    await page.waitForFunction('window.__opening && window.__ready === true', { timeout: READY, polling: 100 });
    await sleep(1500);
    await nav(() => page.keyboard.press('Escape'));
    await page.waitForFunction('window.__ready === true && window.__game', { timeout: READY, polling: 200 });
    const h0 = await hash();
    ok(await page.evaluate(() => !!window.__game.state().v2?.$opening), 'the mark stands once the opening is passed');
    if (mode === 'old') {
      await page.goto(`${BASE}?play=1&opening=1&tutorial=0${lang}`, { waitUntil: 'load', timeout: READY });
      await page.waitForFunction('window.__ready === true', { timeout: READY, polling: 200 });
      const has = await page.evaluate(() => !!window.__opening || !!window.__quay);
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
      ok((await page.evaluate(() => window.__opening.plan)) === 'replay', 'the line plays the opening again over the game as it stands');
      await waitT(3); await shot('a-replay');
      // watched to its end: the survey leaves for the quay's shot, then the game's own page
      await page.waitForNavigation({ waitUntil: 'load', timeout: 90000 });
      const req = await requested();
      ok(/scene=opening/.test(req) && /welcome=quay/.test(req), 'the survey leaves for the quay\'s shot', req);
      await page.waitForFunction('window.__quay && window.__ready === true', { timeout: READY, polling: 100 });
      await carriedPicture('replay');
      const film = await page.evaluate(() => ({ hud: !!window.__ui, hash: window.__game.hash() }));
      ok(!film.hud && film.hash === h0, 'the shot plays alone, without the page\'s interface, over the game left as it is', JSON.stringify(film));
      await waitQ(6); await shot('b-replay-quay');
      await page.waitForNavigation({ waitUntil: 'load', timeout: 90000 });
      const left = await stored('quay-leave');
      ok(!!left && left.curtains.includes('1'), 'the shot leaves behind a curtain fully down', JSON.stringify(left));
      await page.waitForFunction('window.__ready === true && window.__game && window.__ui', { timeout: READY, polling: 200 });
      const addr = await page.evaluate(() => location.search);
      ok(!/welcome/.test(addr) && !/scene=opening/.test(addr), 'back on the game\'s own page', addr);
      ok((await hash()) === h0, 'the fingerprint is the same after the replay');
      // (the film's first morning carries no mark: had it been saved over the game, the mark would be gone)
      ok(await page.evaluate(() => /"\$opening":true/.test(localStorage.getItem('cite-du-tournoi.save') ?? '')), 'the save still holds the game, never the film\'s');
      ok(!(await page.$('.tu-band')), 'no tour is played again');
      // the guide: H, the chapter on the places (the fourth row), Space replays the opening (its foot says so); passed by Esc
      await sleep(800);
      if (await page.$('.pm-overlay .pm-btn')) { await page.keyboard.press('Enter'); await sleep(500); }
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
      ok(!(await page.evaluate(() => location.search.includes('welcome'))), 'passed, straight back to the game');
      ok((await hash()) === h0 && !(await page.$('.tu-band')), 'back on the game after the guide\'s replay: the same fingerprint, no tour');
    }
  }
  ok(sheets.seen().length > 0 && sheets.wrong().length === 0, 'only the worn silhouette\'s sheets were fetched', sheets.seen().join(', '));
} finally { await b.close(); }
if (failed) { console.log(`${failed} failure(s)`); process.exit(1); }
console.log('all checks passed');
