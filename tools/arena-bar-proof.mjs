// The arena HUD's bottom bar at each window size (journal Passe DA3: the bar of a duel left to the computer cut its labels at 1280 x 720 in French), on a running DEV server:
// the arena's own page (`?scene=arena&vis=0&lang=en|fr`, the duel played by the computer), and for every control of the bar (the four skills, ×2, « Skip », the pause) the
// widest text node against its button's edge and against any box that clips it inside it: a text sticking out of its button or clipped by it fails. Window sizes from a
// 1920 x 1080 screen to a phone held sideways; one capture of the bar at `SHOT` (1280x720 by default) per language.
//   node tools/arena-bar-proof.mjs <outDir>   (BASE_URL, CHROME_PATH; LANGS=en,fr; SIZES=WxH,...; SHOT=WxH; EXTRA=&query for another state of the page); exit 1 on a failure
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const outDir = process.argv[2];
if (!outDir || !exe) { console.error('usage: node tools/arena-bar-proof.mjs <outDir> (BASE_URL, CHROME_PATH)'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/';
const SIZES = (process.env.SIZES || '1920x1080,1500x900,1366x768,1280x720,1241x700,1240x700,1100x700,1024x768,800x600,667x375,568x320').split(',').map((s) => s.split('x').map(Number));
const SHOT = process.env.SHOT || '1280x720';
const EXTRA = process.env.EXTRA || '';
let failures = 0;
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--mute-audio', '--ignore-gpu-blocklist'], defaultViewport: { width: 1280, height: 720 } });
try {
  for (const l of (process.env.LANGS || 'en,fr').split(',')) {
    const page = await b.newPage();
    await page.goto(`${BASE}?scene=arena&vis=0&lang=${l}${EXTRA}`, { waitUntil: 'load' });
    await page.waitForFunction('window.__ready === true || window.__error', { timeout: 180000 });
    await page.waitForSelector('#ah-bar .ah-b');
    for (const [w, h] of SIZES) {
      await page.setViewport({ width: w, height: h });
      await new Promise((r) => setTimeout(r, 250));
      const rows = await page.evaluate(() => {
        const out = [];
        for (const btn of document.querySelectorAll('#ah-bar .ah-b')) {
          if (getComputedStyle(btn).display === 'none') continue;
          const bb = btn.getBoundingClientRect();
          const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
          let cut = 0, worst = '';
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!n.textContent.trim()) continue;
            const p = n.parentElement;
            if (getComputedStyle(p).display === 'none' || p.getClientRects().length === 0) continue;
            const r = document.createRange(); r.selectNodeContents(n);
            const rr = r.getBoundingClientRect();
            const over = Math.max(rr.right - bb.right, bb.left - rr.left);
            let clipped = 0;
            for (let e = p; e && e !== btn.parentElement; e = e.parentElement) {
              const cs = getComputedStyle(e);
              if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'visible' && e !== btn) clipped = Math.max(clipped, e.scrollWidth - e.clientWidth);
            }
            const c = Math.max(over, clipped);
            if (c > cut) { cut = c; worst = n.textContent.trim().slice(0, 40); }
          }
          out.push({ text: (btn.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), cut: Math.round(cut), worst, w: Math.round(bb.width) });
        }
        const bar = document.querySelector('#ah-bar').getBoundingClientRect();
        return { rows: out, left: Math.round(bar.left), right: Math.round(bar.right), vw: innerWidth };
      });
      const bad = rows.rows.filter((r) => r.cut > 1);
      const inside = rows.left >= 0 && rows.right <= rows.vw;
      const ok = bad.length === 0 && inside && rows.rows.length >= 7;
      if (!ok) failures++;
      console.log(`${ok ? 'OK ' : 'KO '} ${l} ${w}x${h}: bar ${rows.left}-${rows.right} of ${rows.vw}, ${rows.rows.length} controls${bad.length ? ', cut: ' + bad.map((r) => `« ${r.worst} » by ${r.cut}px (${r.text})`).join('; ') : ''}`);
      if (`${w}x${h}` === SHOT) await page.screenshot({ path: path.join(outDir, `bar-${l}-${w}x${h}.png`) });
    }
    await page.close();
  }
} finally { await b.close(); }
console.log(failures ? `${failures} size(s) failed` : 'all checks passed');
process.exit(failures ? 1 : 0);
