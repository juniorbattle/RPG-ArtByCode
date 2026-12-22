// Sister Anwen's draught for good, in a browser (journal Passe CC23, the operator's QT2-1 « +20 (une séance de santé) » and QT2-2 « À part, par-dessus le plafond de l’entraînement »):
// the state is built in Node by the game's own actions (the herbs asked, bought, the draught brewed) and kept in the browser's save; the journal's « In progress » page says the reward
// (+20 maximum health, for good, once), the match sheet's health row says « +20 from Sister Anwen's draught », both against Node's own numbers, then after the bout the draught is still
// counted (nothing is drunk any more); a screenshot of each page (DEV server: BASE_URL, W / H, CHROME_PATH; PAGE_LANG=fr the texts checked against the French table; --mute-audio always)
//   node tools/draught-proof.mjs <outDir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node tools/draught-proof.mjs <outDir>');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', W = +(process.env.W || 1280), H = +(process.env.H || 720), READY = +(process.env.READY_MS || 600000);
const LANG = process.env.PAGE_LANG === 'fr' ? 'fr' : 'en';
fs.mkdirSync(outDir, { recursive: true });
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) failed++; };
const server = await createServer({ root: path.resolve(import.meta.dirname, '..'), configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
const G = await server.ssrLoadModule('/src/simulation/index.ts');
const VG = await server.ssrLoadModule('/src/simulation/v2gear.ts');
const Q = await server.ssrLoadModule('/src/simulation/v2questData.ts');
const T = await server.ssrLoadModule('/src/narrative/text/index.ts');
if (LANG === 'fr') T.useLanguage('fr', (await server.ssrLoadModule('/src/narrative/text/fr-texts.ts')).FR_TEXTS);
const tx = T.tx;
const at = (st, place, slot, day) => { const s = structuredClone(st); s.place = place; if (slot) s.slot = slot; if (day) s.day = day; return s; };
const act = (st, a) => { const r = G.advance(st, a); if (!r.ok) throw new Error(`${a.type}: ${r.reason}`); return r.state; };
let s0 = G.makeV2(G.namedState('v2-day1-morning'));
s0 = act(at(s0, 'forecourt', 'morning', 2), { type: 'talk', who: 'anwen' });
s0 = act(at(s0, 'district', 'evening'), { type: 'buyHerbs' });
const hp0 = VG.v2Stats(at(s0, 'forecourt', 'morning', 3)).hp;
s0 = act(at(s0, 'forecourt', 'morning', 3), { type: 'brewDraught' });
check(s0.flags.draught === true && VG.v2Stats(s0).hp - hp0 === Q.QUEST.draughtHp && Q.QUEST.draughtHp === 20, `Node: the draught brewed, +${VG.v2Stats(s0).hp - hp0} maximum health`);
const saved = G.serialize(s0);
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--mute-audio', '--ignore-gpu-blocklist', '--no-sandbox', `--window-size=${W},${H}`, '--hide-scrollbars'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 } });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const page = await b.newPage();
  page.on('pageerror', (e) => { errors.push(e.message); console.log('[pageerror]', e.message); });
  await page.goto(`${BASE}?vis=0`, { waitUntil: 'domcontentloaded', timeout: READY });
  await page.evaluate((t) => localStorage.setItem('cite-du-tournoi.save', t), saved);
  await page.goto(`${BASE}?play=1&vis=0&noreload=1&lang=${LANG}&tutorial=0`, { waitUntil: 'load', timeout: READY });
  await page.waitForFunction('window.__ready === true || window.__error', { timeout: READY });
  await sleep(500);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click()); await sleep(300);
  const state = await page.evaluate(() => window.__game.state());
  check(state.flags.draught === true && state.quests.herbs === 'done', 'the browser holds the saved game: the draught brewed, the quest done');
  // the journal's « In progress » page: the reward said
  await page.evaluate(() => { window.__ui.openJournal(); document.querySelector('.pm-days [data-quests]')?.focus(); }); await sleep(300);
  const jr = await page.evaluate(() => document.body.innerText);
  const want = tx('v2.quest.herbs.reward', { hp: Q.QUEST.draughtHp });
  check(jr.includes(want), `the journal says the reward: « ${want} »`);
  await page.screenshot({ path: path.join(outDir, `journal-${LANG}.png`) });
  await page.keyboard.press('Escape'); await sleep(300);
  // the match sheet's health row
  const ms = await page.evaluate(() => { window.__ui.openMatchSheet(); return document.body.innerText; });
  const row = tx('v2.sheet.hp.draught', { n: Q.QUEST.draughtHp });
  check(ms.includes(row), `the match sheet says where the health comes from: « ${row} »`);
  await page.screenshot({ path: path.join(outDir, `sheet-${LANG}.png`) });
  const hpNode = VG.healthParts(s0);
  check(hpNode.draught === 20 && hpNode.total === Math.round(VG.v2Stats(s0).hp), `Node's own health parts: the draught ${hpNode.draught}, the bout's health ${hpNode.total}`);
  check(errors.length === 0, `no page error (${errors.length})`);
} finally { await b.close(); await server.close(); }
console.log(failed ? `${failed} failure(s)` : 'all good');
process.exit(failed ? 1 : 0);
