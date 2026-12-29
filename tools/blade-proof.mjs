// The weapon Ren wears, seen in every kind of duel of a game, in a browser (journal Passe PR12): the state is built in Node by the game's own actions with one of the
// catalogue's weapons worn, kept in the browser's save, the arena page opened from it - the day's bout, a challenge, the fight of a thief caught, a piece demanded by force,
// the training, a rehearsed bout watched again (the weapon of the rehearsal, another worn since), an event's fight and a quest's (the card sharps' leader) - and every frame of Ren's in the arena's texture compared texel by texel with
// what src/characters/HeroBlades.ts draws in Node over his colours; the opponent's frames the same whatever Ren wears; the training sword the sheet's own frames; today's
// game (v2=0) without a sheet. The game's state is never changed by it (the same fingerprint before and after).
//   node tools/blade-proof.mjs <outDir> [kind,kind...]   (a DEV server; BASE_URL, CHROME_PATH as tools/play-flow.mjs; Chrome muted; three browsers side by side)
//   While art-lab/characters/variants/blades.json waits for the operator, the file is served to the page as approved: the page then shows what an approval would.
//   SILHOUETTE=adventurer (journal Passe PR17): the games are Ren's second silhouette's, her duel sheet, her colour maps and her lines (tools/second-silhouette.mjs).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer } from 'vite';
import { LOOK, SECOND, allowSecond, watchSheets } from './second-silhouette.mjs';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const [outDir, only] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node tools/blade-proof.mjs <outDir> [kind,kind...]');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', W = +(process.env.W || 1280), H = +(process.env.H || 720), ROOT = path.resolve(import.meta.dirname, '..');
fs.mkdirSync(outDir, { recursive: true });
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) failed++; };
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const mod = (p) => server.ssrLoadModule(p);
const G = await mod('/src/simulation/index.ts'), HB = await mod('/src/characters/HeroBlades.ts'), HL = await mod('/src/characters/HeroLook.ts'), AP = await mod('/src/characters/appearance.ts');
const ENG = await mod('/src/events/engine.ts'), { V2_EVENTS } = await mod('/src/events/v2catalog.ts'), { computePulse } = await mod('/src/tournament/pulse.ts');
const { namedFrames } = await mod('/src/characters/FighterSkins.ts'), { decodePng } = await mod('/src/characters/BakedDecode.ts');
const read = (p) => fs.readFileSync(path.join(ROOT, p)), ID = SECOND ? 'hero-f-x3-combat' : 'hero-x3-combat';
const FILE = JSON.parse(read('art-lab/characters/variants/blades.json')), HERO = JSON.parse(read('art-lab/characters/variants/hero.json'));
const { fw, fh, frames } = namedFrames(await decodePng(new Uint8Array(read(`art-lab/characters/exports/${ID}.png`))), JSON.parse(read(`art-lab/characters/exports/${ID}.json`)), true);
const HERS = JSON.parse(read('art-lab/characters/variants/hero-f.json'));
const DYES = SECOND ? { ...HERO, approved: HERS.approved, approval: HERS.approval, sheets: HERS.sheets } : HERO;
const look = HL.sheetLook(DYES, ID, frames, fw, fh, 'approved', AP.rampsOf(AP.DEFAULT_LOOK));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
/** the rows the arena keeps of a frame (it drops the top 33), as its texture holds them */
const expected = (weapon) => { const draw = weapon === 'training-sword' ? null : HB.sheetBlade(FILE, ID, weapon, frames, fw, fh, 'candidate'); return Object.fromEntries(frames.map((f, n) => { const c = look(n, f.rgba); return [f.name, sha((draw ? draw(n, c) : c).slice(33 * fw * 4))]; })); };

const LOSE = { next: () => 0.999, fork() { return this; } }, WON = { winner: 'player', playerHp: 120, playerMaxHp: 200, opponentHp: 0, opponentMaxHp: 600, finisher: 'tech' };
/** a new game (or a named state), the weapon worn by the game's own action, then the script */
function build(weapon, script, from) {
  let s = from ? G.namedState(from) : G.makeV2(G.newGame(7, 'Aster'));
  const go = (a, rng) => { const r = G.advance(s, a, rng); if (!r.ok) throw new Error(`${a.type}: ${r.reason}`); s = r.state; };
  const wear = (w) => { if (w === 'training-sword') return; s.v2.gear.bag.push(w); go({ type: 'equip', item: w }); };
  wear(weapon); script(go, () => s, wear);
  if (SECOND) s.v2.$look = LOOK;
  return s;
}
const wait = (go, n) => { for (let i = 0; i < n; i++) go({ type: 'wait' }); };
const KINDS = {
  bout: { weapon: 'ember-sword', q: '', script: (go) => wait(go, 4) },
  sword: { weapon: 'training-sword', q: '', script: (go) => wait(go, 4) },
  challenge: { weapon: 'hex-falchion', q: '&challenge=1', script: (go) => { go({ type: 'move', to: 'training' }); go({ type: 'challenge', who: 'orla', stake: 'coins' }); } },
  caught: { weapon: 'viper-blade', q: '&challenge=1', script: (go) => { go({ type: 'steal', shop: 'mara' }, LOSE); go({ type: 'fightCatch' }); } },
  seize: { weapon: 'caravan-greatblade', q: '&challenge=1', script: (go, st) => { go({ type: 'move', to: 'forecourt' }); const a = G.actions(st()).find((o) => o.action.type === 'seize' && o.ok); if (!a) throw new Error('no passer-by here'); go(a.action); } },
  training: { weapon: 'torpor-rapier', q: '&train=1', script: () => {} },
  // rehearsed with the sabre, the mirror blade worn since: the bout watched again is the one rehearsed
  review: { weapon: 'duelist-sabre', q: '&review=win', script: (go, st, wear) => { go({ type: 'move', to: 'forecourt' }); const scout = G.actions(st()).find((o) => o.action.type === 'scout' && o.ok); if (scout) go(scout.action); while (!(st().day === 2 && st().slot === 'morning')) go({ type: 'wait' }); go({ type: 'move', to: 'training' }); go({ type: 'rehearse' }); wear('mirror-blade'); } },
  // the card sharps' event struck where the player is, its answer the fight (tools/quest-flow.mjs `fight`); Lio's quest, their leader faced on the sand (`qfight`)
  event: { weapon: 'mirror-blade', q: '&challenge=1', from: 'v2-quest-sharps', script: (go, st) => { go({ type: 'talk', who: 'lio' }); const s = st(), lucky = { fork: () => ({ next: () => 0, fork: () => lucky.fork() }) }; s.flags['pulse:festivity'] = 100; s.flags['pulse:security'] = -100; ENG.runEvents(s, computePulse(s), () => ({}), lucky, V2_EVENTS.filter((e) => e.id === 'v2-card-sharps')); go({ type: 'answer', how: 'fight' }); } },
  quest: { weapon: 'serrated-cutlass', q: '&challenge=1', from: 'v2-quest-sharps', script: (go, st) => { go({ type: 'talk', who: 'lio' }); st().player.coins = 60; go({ type: 'faceSharps', how: 'fight' }); } },
  // today's game: no combat sheet, no weapon drawn
  today: { classic: true },
};
const list = Object.keys(KINDS).filter((k) => !only || only.split(',').includes(k)), rival = {};
const run = async () => {
  const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', `--window-size=${W},${H}`], defaultViewport: { width: W, height: H }, protocolTimeout: 300000 });
  try {
    for (let k; (k = list.shift());) {
      if (KINDS[k].classic) { const p = await b.newPage(), asked = []; p.on('request', (r) => asked.push(r.url())); await p.goto(`${BASE}?scene=arena&v2=0&vis=0&weapon=ember-sword`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true || window.__error', { timeout: 200000 }); check(await p.evaluate(() => !window.__error && !window.__arena.sheets) && !asked.some((u) => /CombatCast|HeroBlades|blades\.json/.test(u)), `${k}: today's game loads neither a combat sheet nor the blades`); await p.close(); continue; }
      const { weapon, q, script, from } = KINDS[k], s = build(weapon, script, from), want = expected(weapon), page = await b.newPage(), errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const sheets = watchSheets(page);
      if (SECOND) { if (!FILE.approved) throw new Error('blades.json waits for the operator: the two proofs cannot both serve the page'); await allowSecond(page); }
      if (!FILE.approved) { await page.setRequestInterception(true); page.on('request', async (r) => { if (!/variants\/blades\.json/.test(r.url())) return void r.continue(); const t = await (await fetch(r.url())).text(); r.respond({ status: 200, contentType: 'text/javascript', body: t.replace('export const approved = false', 'export const approved = true').replace('export const approval = null', 'export const approval = {"by":"proof","date":"proof"}') }); }); }
      await page.goto(`${BASE}?vis=0`, { waitUntil: 'domcontentloaded' });
      await page.evaluate((t) => localStorage.setItem('cite-du-tournoi.save', t), G.serialize(s));
      await page.goto(`${BASE}?play=1&scene=arena${q}&vis=0&noreload=1&lang=en&tutorial=0`, { waitUntil: 'load' });
      await page.waitForFunction('window.__ready === true || window.__error', { timeout: 200000 });
      const got = await page.evaluate(async () => {
        const A = window.__arena, at = A.set.atlas, out = { ren: {}, marek: {} };
        const hash = async (u8) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', u8))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
        if (!A.sheets) return null;
        for (const [key, f] of at.frames) { const m = key.match(/^(ren|marek)\/side\/(.+)\/0$/); if (!m || !f.cell) continue; const [x0, y0, w, h] = f.cell, px = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) px.set(at.bakedRgba.subarray(((y0 + h - 1 - y) * at.bakedWidth + x0) * 4, ((y0 + h - 1 - y) * at.bakedWidth + x0 + w) * 4), y * w * 4); out[m[1]][m[2]] = await hash(px); }
        return { ...out, sheets: A.sheets.info.sheets.map((x) => x.id), foe: A.foe, hash: window.__game?.hash?.() ?? null };
      });
      const wrong = got ? Object.keys(want).filter((n) => got.ren[n] !== want[n]) : ['no sheet'];
      if (SECOND) check(!!got?.sheets.includes(ID), `${k}: the duel wears her sheet (${got?.sheets.join(', ')})`);
      check(wrong.length === 0, `${k}: ${weapon} in Ren's hand on his ${Object.keys(want).length} frames${wrong.length ? ` - ${wrong.length} differ (${wrong.slice(0, 4).join(', ')})` : ''} (against ${got?.foe})`);
      if (weapon !== 'training-sword') { const bare = expected('training-sword'), same = Object.keys(bare).filter((n) => got?.ren[n] === bare[n]); check(same.length === 0, `${k}: no frame still holds the training sword (${same.length})`); }
      if (got) { const h = JSON.stringify(got.marek); check((rival[got.foe] ??= h) === h, `${k}: ${got.foe}'s ${Object.keys(got.marek).length} frames are theirs whatever Ren wears`); }
      if (got?.hash) check(got.hash === G.hash(s), `${k}: the game's fingerprint is the one before (${got.hash})`);
      check(errors.length === 0, `${k}: no page error (${errors.join('; ')})`);
      check(sheets.seen().length > 0 && sheets.wrong().length === 0, `${k}: only the worn silhouette's sheets are fetched (${sheets.seen().join(', ')})`);
      await new Promise((r) => setTimeout(r, 1200)); // the loading screen's fade
      await page.evaluate(() => { const a = window.__arena; document.querySelectorAll('.pm-overlay').forEach((o) => { o.style.visibility = 'hidden'; }); a.renderOnce(); });
      await page.screenshot({ path: path.join(outDir, `${k}-${weapon}.png`) });
      await page.close();
    }
  } finally { await b.close(); }
};
await Promise.all([run(), run(), run()]);
await server.close();
console.log(failed ? `${failed} check(s) failed` : 'all checks passed');
process.exit(failed ? 1 : 0);
