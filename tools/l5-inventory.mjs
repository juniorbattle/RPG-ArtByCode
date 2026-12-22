// The duel's legibility inventory (lot L5 of the consolidated combat, journal Passe CC24): a bout by hand of the second day's afternoon (Vessa Lark) in a browser, captured at the moments a
// player has to read: the start (action points, prices), a critical hit, the opponent's charge far from and inside its parry zone, a press refused for want of points, a parry, a dodge.
//   node tools/l5-inventory.mjs <outDir>   (DEV server: named states; BASE_URL, CHROME_PATH as react-proof; W / H the window; PAGE_LANG=fr; TUTORIAL=1 keeps the first-duel lessons; REDUCED=1; Chrome muted)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', LANG = process.env.PAGE_LANG || 'en', outDir = process.argv[2];
if (!outDir) throw new Error('usage: node tools/l5-inventory.mjs <outDir>');
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio'], protocolTimeout: 600000 });
const tag = `${process.env.W || 1280}x${process.env.H || 720}-${LANG}${process.env.TUTORIAL ? '-tut' : ''}`;
const q = `vis=0&tutorial=${process.env.TUTORIAL ? 1 : 0}&lang=${LANG}${process.env.REDUCED ? '&reduced=1' : ''}`;
const shot = async (page, name) => { await page.screenshot({ path: path.join(outDir, `${tag}-${name}.png`) }); console.log('shot', name); };
const ready = async (page) => { await page.waitForFunction('window.__ready === true || window.__error', { timeout: 600000 }); await page.waitForFunction('window.__ui || window.__arena', { timeout: 600000 }); await sleep(600); };
try {
  const page = await b.newPage();
  await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  await page.setViewport({ width: +(process.env.W || 1280), height: +(process.env.H || 720) });
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
  await page.evaluate(() => window.__ui.openMatchSheet());
  await sleep(800);
  await shot(page, '0-sheet');
  await page.keyboard.press('Enter');
  const to = await page.evaluate(() => window.__go);
  await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.keyboard.press('Enter');
  await sleep(900);
  await shot(page, '1-start');
  const jump = (t) => page.evaluate((t) => { const A = window.__arena; A.paused = false; A.auto.seek(t); A.onEvents(A.auto.drain()); A.presentFighters(0); }, t);
  // a refused press: the first skill costs more than the one point held at the start
  await page.keyboard.press('1'); await sleep(250); await shot(page, '2-refused');
  const info = await page.evaluate(() => {
    const a = window.__arena.auto, L = a.result.log;
    const crit = L.find((e) => e.ev === 'hit' && e.who === 'ren' && e.crit);
    const acts = new Map(a.fighters.marek.skills.map((s) => [s.id, s]));
    const blows = L.filter((e) => e.who !== 'ren' && e.ev === 'charge' && acts.get(e.act)?.kind === 'skill' && (acts.get(e.act)?.power ?? 0) > 0 && !acts.get(e.act)?.ward && !acts.get(e.act)?.boost).slice(0, 6).map((e) => ({ id: e.act, t: e.t, at: e.at }));
    return { crit: crit ? { t: crit.t } : null, blows, kinds: [...new Set(L.map((e) => e.ev))] };
  });
  console.log(JSON.stringify(info));
  if (info.crit) { await jump(info.crit.t + 0.25); await sleep(200); await shot(page, '3-crit'); }
  const real = info.blows[1] ?? info.blows[0];
  if (real) {
    await jump(real.t + 0.3); await sleep(250); await shot(page, '4-oppcharge-far');
    await jump(real.at - 0.25); await sleep(60); await shot(page, '5-oppcharge-zone');
    await page.keyboard.press('k'); await sleep(200); await shot(page, '6-pressed');
    await sleep(900); await shot(page, '7-after');
  }
  await page.close();
} finally { await b.close(); }
