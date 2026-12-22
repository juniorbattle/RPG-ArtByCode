// The perceived latency of a press in the duel by hand (lot L5, journal Passe CC24, T12 of briefs/combat-atb-pa.md § 14): in a browser, the bout of the second day's afternoon; for a series of real
// key presses (the DevTools protocol's key events, as a keyboard sends them) in the duel's second half, the time from the key event to (a) the end of the handler (the duel played again with the press:
// `reduel`, measured by wrapping the arena's `react` / `press`), (b) the first frame whose HUD shows the press (a float over Ren or a control's state), and (c) how far the press's stamp on the duel's clock
// is from the clock at the key event (a press is stamped on the last frame drawn: never later than the key). Nothing in `src/` is touched.
//   node tools/l5-latency.mjs   (DEV server: BASE_URL, CHROME_PATH as react-proof; W / H the window; Chrome muted)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio'], protocolTimeout: 600000 });
const ready = async (page) => { await page.waitForFunction('window.__ready === true || window.__error', { timeout: 600000 }); await page.waitForFunction('window.__ui || window.__arena', { timeout: 600000 }); await sleep(600); };
const stat = (xs) => { const s = [...xs].sort((a, c) => a - c), q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { n: s.length, min: +s[0].toFixed(1), median: +q(0.5).toFixed(1), p90: +q(0.9).toFixed(1), max: +s[s.length - 1].toFixed(1) }; };
try {
  const page = await b.newPage();
  await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  await page.setViewport({ width: +(process.env.W || 1280), height: +(process.env.H || 720) });
  await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&vis=0&tutorial=0&lang=en`, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
  await page.evaluate(() => window.__ui.openMatchSheet());
  await sleep(800); await page.keyboard.press('Enter');
  const to = await page.evaluate(() => window.__go);
  await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
  await ready(page); await page.keyboard.press('Enter'); await sleep(900);
  await page.evaluate(() => {
    const A = window.__arena; window.__lat = [];
    for (const m of ['react', 'press']) { const f = A[m].bind(A); A[m] = (...x) => { const t0 = performance.now(), c0 = A.auto.t, r = f(...x); window.__lat.push({ m, handler: performance.now() - t0, clock: c0, stamp: (A.reacts[A.reacts.length - 1] ?? {}).t, ok: r }); return r; }; }
    window.addEventListener('keydown', (e) => { window.__key = e.timeStamp; window.__seen = null; }, true);
    new MutationObserver(() => { if (window.__key !== undefined && window.__seen === null && document.querySelector('#ah-dmg div')) { window.__seen = performance.now() - window.__key; } }).observe(document.body, { childList: true, subtree: true });
  });
  const out = [];
  for (let k = 0; k < 14; k++) {
    await page.evaluate((t) => { const A = window.__arena; A.paused = false; A.auto.seek(t); A.onEvents(A.auto.drain()); A.presentFighters(0); }, 6 + k * 9);
    await sleep(350);
    const t0 = await page.evaluate(() => { document.querySelector('#ah-dmg').textContent = ''; window.__seen = null; window.__key = undefined; return window.__lat.length; });
    await page.keyboard.press(k % 2 ? 'l' : 'k');
    await sleep(250);
    out.push(await page.evaluate((n) => { const l = window.__lat[n]; return l ? { ...l, frame: window.__seen ?? undefined } : null; }, t0));
  }
  const ok = out.filter(Boolean);
  console.log('presses', out.length, 'seen by the arena', ok.length);
  console.log('handler (ms, key event to the duel played again):', JSON.stringify(stat(ok.map((x) => x.handler))));
  console.log('presses accepted by the duel:', ok.filter((x) => x.ok).length);
  const fr = ok.filter((x) => typeof x.frame === 'number').map((x) => x.frame);
  if (fr.length) console.log('to the first frame showing the press (ms):', JSON.stringify(stat(fr)));
  console.log(JSON.stringify(ok.slice(0, 4)));
  await page.close();
} finally { await b.close(); }
