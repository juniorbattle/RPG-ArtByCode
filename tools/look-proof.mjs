// Ren's colours in a browser (journal Passe PR7; the operator's sheet https://claude.ai/artifact/3jFrUdKQM8KTep5PqcxF3t, R1, E1, V1, O1): from the title screen, at the keyboard then at a
// fake pad, the page after the name (src/ui/lookPage.ts) and the look worn everywhere the game draws him, read back from the pixels:
//   - the page: the name kept, the starting look marked, the arrows changing a colour at once (both figures repainted), Esc back to the name with the choice kept, a held Enter that begins
//     nothing, every control inside the window at each size, the save untouched until the game begins;
//   - the game: the code in the save (`v2.$look`), the same fingerprint as the same game without a look, the figure of the gear page, the face of the duel's HUD and Ren in the town in the
//     chosen colours; a reload and « Continue » keep it, an address with another code does not change a game begun;
//   - a game with no look (an older save) wears today's Ren; the title's town too.
//   node tools/look-proof.mjs <outDir> [page|game|pad]   (DEV server; no argument: the three at once; BASE_URL, CHROME_PATH as play-flow; PAGE_LANG=fr, REDUCED=1); exit 1 on a failure
// SILHOUETTE=adventurer (journal Passe PR17): the same with Ren's second silhouette - the step before the colours, her sheets on the page and in the game (her two manifests served as
// production ones to the test browser while they wait for the operator's word: tools/second-silhouette.mjs).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { SECOND, SILHOUETTE, allowSecond, passSilhouette, watchSheets } from './second-silhouette.mjs';

const outDir = process.argv[2], part = process.argv[3];
if (!outDir) throw new Error('usage: node tools/look-proof.mjs <outDir> [page|game|pad]');
fs.mkdirSync(outDir, { recursive: true });
if (!part) {
  // three browsers side by side, a part each
  const codes = await Promise.all(['page', 'game', 'pad'].map((p) => new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), outDir, p], { stdio: 'inherit' }).on('exit', done))));
  process.exit(codes.some((c) => c) ? 1 : 0);
}
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', LANG = process.env.PAGE_LANG || 'en', W = +(process.env.W || 1280), H = +(process.env.H || 720);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${part}: ${what}`); if (!ok) fails++; };
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio'], protocolTimeout: 600000 });
const q = `vis=0&lang=${LANG}${process.env.REDUCED ? '&reduced=1' : ''}`;
const table = (f) => fs.readFileSync(new URL(`../src/narrative/text/${f}`, import.meta.url), 'utf8');
const TEXT = table(LANG === 'fr' ? 'fr-texts.ts' : 'en.ts');
const say = (key) => {
  const m = TEXT.match(new RegExp(`['"]${key.replace(/\./g, '\\.')}['"]: (['"])((?:\\\\.|(?!\\1).)*)\\1`));
  if (!m) throw new Error(`no text ${key}`);
  return m[2].split("\\'").join("'");
};

const page = await b.newPage();
page.on('pageerror', (e) => { fails++; console.log('KO  page error:', e.message); });
await page.evaluateOnNewDocument((withPad) => {
  if (!withPad) { Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }); return; }
  const pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] };
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [pad, null, null, null] });
  window.__padSet = (i, on) => { Object.assign(pad.buttons[i], { pressed: on, touched: on, value: on ? 1 : 0 }); pad.timestamp = performance.now(); };
}, part === 'pad');
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
if (SECOND) await allowSecond(page);
const sheets = watchSheets(page);
/** only the sheets of the silhouette worn are fetched by the page just opened (the page where it is chosen fetches both) */
const onlyWorn = (what) => { check(sheets.seen().length > 0 && sheets.wrong().length === 0, `${what}: only the worn silhouette's sheets are fetched (${sheets.seen().join(', ')})`); sheets.clear(); };

const title = async () => { await page.goto(`${BASE}?title=1&${q}`, { waitUntil: 'load' }); await page.waitForSelector('#title-menu [data-id="new"]', { timeout: 120000 }); await sleep(500); };
const ready = () => page.waitForFunction('window.__ready === true || window.__error', { timeout: 120000 });
const save = () => page.evaluate(() => { const t = Object.entries(localStorage).find(([, v]) => v.includes('cite-du-tournoi-save')); return t ? JSON.parse(t[1]).state : null; });
const shown = () => page.evaluate(() => ({
  chosen: [...document.querySelectorAll('.lk-opt[aria-checked=true]')].map((x) => x.dataset.c).join('.'), focus: document.activeElement?.dataset?.c ?? document.activeElement?.id ?? '',
  figs: [...document.querySelectorAll('.lk-fig .pm-hero')].map((x) => x.style.backgroundImage.length + x.style.backgroundImage.slice(-60)), title: document.querySelector('.lk .pm-h')?.textContent, go: document.querySelector('.lk .pm-foot .primary span')?.textContent,
}));
const opened = () => passSilhouette(page);
/** how much of the image at `src` (a data URL or a canvas) is painted in each of these looks' colours: the share of its opaque texels that this look's own repaint gives, read in the page */
const wears = (src, code) => page.evaluate(async (s, c) => {
  const A = await import('/src/characters/appearance.ts'), H = await import('/src/characters/HeroLookCast.ts');
  const look = A.readLook(c), t = await H.heroTownFrames(['downSide/idle.0']), [want] = H.heroPainter(t.id, t.frames, t.fw, t.fh)(look), all = new Set();
  for (let i = 0; i < want.length; i += 4) if (want[i + 3]) all.add((want[i] << 16) | (want[i + 1] << 8) | want[i + 2]);
  const img = new Image(); img.src = s; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data; let n = 0, k = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 255) { n++; if (all.has((d[i] << 16) | (d[i + 1] << 8) | d[i + 2])) k++; }
  return n ? k / n : 0;
}, src, code);

try {
  if (part === 'page') {
    await title();
    await page.click('#title-menu [data-id="new"]'); await page.waitForSelector('#title-name'); await page.type('#title-name', 'Ada');
    check((await page.$eval('#title-menu .pm-btn.primary', (x) => x.textContent)).includes('Ada'), `the name's button says what comes next: « ${await page.$eval('#title-menu .pm-btn.primary', (x) => x.textContent)} »`);
    await page.keyboard.press('Enter'); await opened();
    let v = await shown();
    check(v.chosen === 'tan.steel.own.ivory' && v.focus === 'tan', `today's Ren to begin with, the keyboard on his skin (${v.chosen}, ${v.focus})`);
    check(v.title.includes('Ada') && v.go.includes('Ada'), `the page and its button say the name (« ${v.title} », « ${v.go} »)`);
    check((await page.$$eval('.lk-opt span', (x) => x.map((y) => y.textContent))).join() === [['skin', 'own light medium tan brown dark ebony'], ['hair', 'own chestnut auburn copper ash blond silver steel grey dark blue crimson violet green'], ['eyes', 'own amber green blue grey violet red'], ['cloak', 'ivory own black crimson forest brown ochre']].flatMap(([m, cs]) => cs.split(' ').map((c) => say(`look.${m}.${c}`))).join(), 'the choices offered, in the page\'s language');
    const before = v.figs;
    await page.keyboard.press('ArrowRight'); v = await shown();
    check(v.chosen === 'brown.steel.own.ivory' && v.focus === 'brown' && v.figs.length === 3 && v.figs.every((f, i) => f !== before[i]), '→ takes the next skin and repaints the face and both figures');
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    v = await shown(); check(v.chosen === 'own.steel.own.ivory', '→ at the end goes round');
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowDown'); v = await shown(); check(v.focus === 'steel' && v.chosen === 'ebony.steel.own.ivory', '↓ goes to the hair\'s own choice and changes nothing');
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowDown'); const eyes = (await shown()).figs; for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    v = await shown(); check(v.chosen === 'ebony.silver.blue.ivory' && v.focus === 'blue' && v.figs.every((f, i) => f !== eyes[i]), 'the eyes, seen on the face and on both figures');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); v = await shown();
    check(v.chosen === 'ebony.silver.blue.own' && v.focus === 'own', `the four rows chosen (${v.chosen})`);
    await page.screenshot({ path: path.join(outDir, `look-${LANG}-chosen.png`) });
    await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true }))); await sleep(200);
    check(await page.$('.lk-root') !== null && (await save()) === null, 'a held Enter begins nothing');
    await page.keyboard.press('Escape');
    // (both of her sheets are in production since journal Passe PR17: the step is there whichever silhouette the proof plays)
    {
      await page.waitForSelector('.lk-root[data-step=silhouette][data-painted]', { timeout: 30000 }); await sleep(450);
      check(await page.$eval('.ls-opt[aria-checked=true]', (x) => x.dataset.s) === SILHOUETTE, 'Esc on the colours comes back to the silhouettes, the one taken still marked');
      await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true }))); await sleep(200);
      check(!!(await page.$('.lk-root[data-step=silhouette]')), 'a held Enter does not leave the silhouettes');
      for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768], [1024, 600], [844, 390], [568, 320], [390, 700]]) {
        await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await sleep(250);
        const out = await page.evaluate(() => [...document.querySelectorAll('.lk-root .ls-opt, .lk-root .ls-opt span, .lk-root .pm-foot button, .lk-root .pm-h, .lk-root .ls .pm-hero')].filter((e) => e.getClientRects().length).filter((e) => {
          const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), box = e.closest('.ls-opt')?.getBoundingClientRect();
          return r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || (box && (r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5)) || !(t && (e.contains(t) || t.contains(e)));
        }).map((e) => e.className || e.tagName));
        check(out.length === 0, `${w} × ${h}: the silhouettes whole inside the window${out.length ? ` (${out.join(', ')})` : ''}`);
        await page.screenshot({ path: path.join(outDir, `silhouettes-${LANG}-${w}x${h}.png`) });
      }
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await page.keyboard.press('Escape');
    }
    await page.waitForSelector('#title-name');
    check(await page.$eval('#title-name', (i) => i.value) === 'Ada' && !(await page.$('.lk-root')), 'Esc goes back to the name, kept');
    await page.keyboard.press('Enter'); await opened(); v = await shown();
    check(v.chosen === 'ebony.silver.blue.own', 'and the colours are kept too');
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768], [1024, 600], [844, 390], [568, 320], [390, 700]]) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await sleep(250);
      const out = await page.evaluate(() => [...document.querySelectorAll('.lk-root .lk-opt, .lk-root .pm-foot button, .lk-root .lk-fig .pm-hero, .lk-root .pm-h, .lk-root .lk-row .pm-sub')].filter((e) => e.offsetWidth || e.getClientRects().length).filter((e) => {
        const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
        const over = [...e.querySelectorAll('span')].some((s) => s.offsetWidth && s.scrollWidth > e.clientWidth);
        return over || r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || !(t && (e.contains(t) || t.contains(e)));
      }).map((e) => e.dataset.c ?? e.className));
      check(out.length === 0, `${w} × ${h}: everything inside the window, nothing covered${out.length ? ` (${out.join(', ')})` : ''}`);
      await page.screenshot({ path: path.join(outDir, `look-${LANG}-${w}x${h}.png`) });
    }
  }
  if (part === 'game') {
    const code = `3.ebony.blond.own.blue.${SILHOUETTE}`, nav = () => page.waitForNavigation({ waitUntil: 'load', timeout: 120000 });
    await title();
    await page.click('#title-menu [data-id="new"]'); await page.waitForSelector('#title-name'); await page.keyboard.press('Enter'); await opened();
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowRight']) await page.keyboard.press(k);
    sheets.clear();
    await Promise.all([nav(), page.keyboard.press('Enter')]);
    await ready();
    let s = await save();
    check(s?.v2?.$look === code && s.player.name === 'Ren', `the game keeps the look in its save (${s?.v2?.$look})`);
    check(await page.evaluate(async (seed) => { const { hash, newGame } = await import('/src/simulation/index.ts'), { withRules } = await import('/src/ui/play.ts'); return hash(withRules(newGame(seed, 'Ren'), new URLSearchParams(''), true)) === window.__game.hash(); }, s.seed), 'its fingerprint is the same game\'s without a look');
    /** the lit tone of the eyes chosen, in the image */
    const blue = (src) => page.evaluate(async (x) => { const img = new Image(); img.src = x; await img.decode(); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, img.width, img.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 0x5a && d[i + 1] === 0x9b && d[i + 2] === 0xe0) n++; return n; }, src);
    const figure = async (what, want, not) => {
      await page.evaluate(() => { document.querySelectorAll('.pm-overlay').forEach((x) => x.querySelector('.pm-btn.primary, .pm-btn')?.click()); window.__ui.openGear?.(); });
      // read off the gear page (a module asked again after a file changed on the dev server is another copy of it)
      await page.waitForSelector('.pm-gear .pm-hero', { timeout: 10000 });
      const src = await page.$eval('.pm-gear .pm-hero', (x) => x.style.backgroundImage.slice(5, -2));
      const a = await wears(src, want), n = await wears(src, not);
      check(a > 0.97 && n < 0.8, `${what}: Ren's figure in the look chosen (${(a * 100).toFixed(1)} % of its texels, ${(n * 100).toFixed(1)} % for another look)`);
      const n9 = await blue(src); const eyes = want.split('.').includes('blue'); check((n9 > 0) === eyes, `${what}: ${eyes ? 'his eyes are the blue chosen' : 'no blue in his eyes'} (${n9})`);
    };
    await figure('the town', code, '2.tan.steel.ivory.own');
    onlyWorn('the town'); 
    await page.screenshot({ path: path.join(outDir, `game-${LANG}-town.png`) });
    await Promise.all([nav(), page.evaluate((x) => { location.href = `?play=1&look=1.light.dark.ivory&${x}`; }, q)]); await ready();
    s = await save(); check(s.v2.$look === code, 'another code in the address does not change a game begun');
    await figure('after a reload', code, '2.light.dark.ivory.own');
    // the squares and the duel, from named states with the look their address gives
    sheets.clear();
    for (const [name, state, extra] of [['square', 'v2-training-morning', ''], ['duel', 'v2-day2-afternoon', '&scene=arena']]) {
      await page.goto(`${BASE}?play=1&state=${state}&look=${code}${extra}&${q}`, { waitUntil: 'load' });
      if (name === 'duel') {
        await page.waitForFunction('window.__arena && window.__arena.set?.portraits?.ren', { timeout: 120000 }).catch(() => {});
        await ready().catch(() => {});
        const src = await page.evaluate(() => { const p = window.__arena?.set?.portraits?.ren; return p?.toDataURL ? p.toDataURL() : typeof p === 'string' ? p : null; });
        check(!!src, 'the duel has Ren\'s face');
        if (src) { const a = await wears(src, code), n = await wears(src, '2.tan.steel.ivory.own'); check(await blue(src) > 0, 'the duel: his eyes are the blue chosen'); console.log(`    the duel's face: ${(a * 100).toFixed(1)} % / ${(n * 100).toFixed(1)} %`); check(a > n, 'the duel: Ren\'s face is nearer the look chosen'); }
      } else { await ready(); await figure('a square', code, '2.tan.steel.ivory.own'); }
      onlyWorn(name === 'duel' ? 'the duel' : 'a square');
      await sleep(600); await page.screenshot({ path: path.join(outDir, `game-${LANG}-${name}.png`) });
    }
    await page.goto(`${BASE}?play=1&state=v2-training-morning&${q}`, { waitUntil: 'load' }); await ready();
    await figure('a game with no look', '2.tan.steel.ivory.own', code);
    await page.goto(`${BASE}?play=1&state=v2-training-morning&look=1.light.dark.ivory&${q}`, { waitUntil: 'load' }); await ready();
    await figure('a game of before the eyes', '2.light.dark.ivory.own', code);
  }
  if (part === 'pad') {
    const press = async (i) => { await page.evaluate((n) => window.__padSet(n, true), i); await sleep(90); await page.evaluate((n) => window.__padSet(n, false), i); await sleep(160); };
    const [A, B_, UP, DOWN, LEFT, RIGHT] = [0, 1, 12, 13, 14, 15];
    await title(); await page.evaluate(() => window.dispatchEvent(new Event('gamepadconnected'))); await sleep(400);
    await press(DOWN); await press(UP);
    await page.evaluate(() => document.querySelector('#title-menu [data-id="new"]').focus()); await press(A); await page.waitForSelector('#title-name');
    await press(A);
    const toColours = async () => {
      await page.waitForSelector('.lk-root[data-painted]', { timeout: 90000 }); await sleep(450);
      if (await page.$eval('.ls-opt[aria-checked=true]', (x) => x.dataset.s) !== SILHOUETTE) await press(RIGHT);
      check(await page.$eval('.ls-opt[aria-checked=true]', (x) => x.dataset.s) === SILHOUETTE, 'the D-pad takes the silhouette');
      await press(A); await page.waitForSelector('.lk-root[data-step=colours][data-painted]', { timeout: 90000 }); await sleep(450);
    };
    await toColours();
    await press(RIGHT); await press(DOWN); await press(LEFT); await press(DOWN); await press(RIGHT); let v = await shown();
    check(v.chosen === 'brown.silver.amber.ivory', `the D-pad walks the rows and takes the colours (${v.chosen})`);
    await press(B_);
    await page.waitForSelector('.lk-root[data-step=silhouette]', { timeout: 5000 }); await sleep(450); await press(B_);
    await page.waitForSelector('#title-name', { timeout: 5000 }).catch(() => {});
    check(!(await page.$('.lk-root')) && !!(await page.$('#title-name')), 'the pad\'s B goes back to the name');
    await page.evaluate(() => document.querySelector('#title-name').focus()); await press(A); await toColours(); v = await shown();
    check(v.chosen === 'brown.silver.amber.ivory', 'the colours kept');
    await page.screenshot({ path: path.join(outDir, `pad-${LANG}.png`) });
    await Promise.all([page.waitForNavigation({ waitUntil: 'load', timeout: 120000 }), press(A)]); await ready();
    check((await save())?.v2?.$look === `3.brown.silver.ivory.amber.${SILHOUETTE}`, 'A begins the game in them');
  }
} catch (e) { fails++; console.log(`KO  ${part}:`, e.message); }
await b.close();
console.log(`${part}: ${fails ? `${fails} failure(s)` : 'all good'}`);
process.exit(fails ? 1 : 0);
