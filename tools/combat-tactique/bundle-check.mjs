// The page to publish (publish-page.mjs's output, its page named index.html) opened as it is, from its own files alone, its sound asked for: the start page, a few choices of each fight at the keyboard;
// no request outside its files, no error (journal Passe TM7).   node tools/combat-tactique/bundle-check.mjs <folder> [shot.png]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const [dir, png] = process.argv.slice(2), exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const b = await createRequire(import.meta.url)('puppeteer-core').launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'], protocolTimeout: 100000 });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webm': 'audio/webm', '.woff2': 'font/woff2' }, bad = [], got = new Set(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const page = await b.newPage(); await page.setViewport({ width: 1280, height: 720 }); await page.setRequestInterception(true);
  page.on('request', (r) => { const u = new URL(r.url()); if (u.pathname === '/favicon.ico') return r.respond({ status: 204 }); if (/^(data|blob):/.test(u.protocol)) return r.continue(); const f = path.join(dir, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (u.host !== 'localhost' || !fs.existsSync(f)) { bad.push(r.url()); return r.respond({ status: 404 }); } got.add(path.extname(f)); return r.respond({ status: 200, contentType: TYPE[path.extname(f)], body: fs.readFileSync(f) }); });
  page.on('pageerror', (e) => bad.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' || /audio|decode/i.test(m.text())) bad.push(m.text()); });
  await page.goto('http://localhost/?son=1&graine=3'); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await sleep(500);
  await page.keyboard.press('Enter'); await sleep(900); await page.keyboard.press('Enter'); // the start, then the preparation
  const ready = (n) => page.waitForFunction((k) => window.__tac.ready() && window.__tac.state().count >= k, { timeout: 30000 }, n);
  for (let i = 0; i < 3; i++) { await ready(i); for (let k = 0; k < 6 && (await page.evaluate((n) => window.__tac.ready() && window.__tac.state().count === n, i)); k++) { await sleep(280); await page.keyboard.press('Enter'); await sleep(40); } }
  await ready(3); if (png) await page.screenshot({ path: png });
  const s = await page.evaluate(() => ({ count: window.__tac.state().count, foe: window.__tac.state().E[0].hp }));
  console.log(JSON.stringify(s), [...got].join(' ')); if (!got.has('.webm')) bad.push('no sound file asked for'); if (s.count !== 3) bad.push(`count ${s.count}`);
} catch (e) { bad.push(e.message); } finally { await b.close(); }
console.log(bad.length ? `KO ${bad.slice(0, 5).join(' | ')}` : 'OK  the page plays from its own files, no error'); process.exitCode = bad.length ? 1 : 0;
