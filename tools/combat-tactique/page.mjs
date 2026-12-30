// The tactical mock-up in a real browser (journal Passes TM7 to TM10; /combat-tactique.html on a DEV server; BASE_URL, CHROME_PATH; Chrome muted; W / H the window, CALME=1 the reduced motion; KIT=soin / soins the fight with one care / with nothing but cares).
//   node tools/combat-tactique/page.mjs shots <outDir> "<query>" "name|js or seconds;..." ...   the page's own loop held, stepped at 1/60 s: `step(2)`, `till()` to the next choice,
//     `one('garde')` an action, `hero(1)` another hero, `x('attaque','garde')` several in a row, `auto(3)` whole exchanges by a simulated player, any js
//   node tools/combat-tactique/page.mjs play <outDir> <duel|equipe|boss> <keys|pad> [seed] [scout]     a whole fight in real time from the start page to its end, every choice through real keys or a
//     fake PlayStation pad, the choices those of the simulated player who reads (bots.ts); the fight replayed in the page from the same choices must end the same; every page error a failure
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5231/', W = +(process.env.W || 1280), H = +(process.env.H || 720), calm = process.env.CALME === '1';
const [mode, out, ...rest] = process.argv.slice(2);
if (!['shots', 'play'].includes(mode) || !out) throw new Error('usage: page.mjs shots|play <outDir> ...');
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) fails++; };
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio'], protocolTimeout: 300000 });
function fakePad() {
  const mk = () => ({ pressed: false, touched: false, value: 0 });
  const pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, mk), vibrationActuator: null };
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [pad, null, null, null] });
  window.__padSet = (i, on) => { const x = pad.buttons[i]; x.pressed = on; x.touched = on; x.value = on ? 1 : 0; };
}
const page = await b.newPage();
await page.setViewport({ width: W, height: H });
page.on('pageerror', (e) => { fails++; console.log('KO  page error:', e.message); });
page.on('console', (m) => { if (m.type() === 'error') { fails++; console.log('KO  console:', m.text()); } });
/** the page started, or its first error (never a long wait on a page that cannot start) */
async function ready() { for (let k = 0; k < 450; k++) { if (fails) throw new Error('the page did not start'); if (await page.evaluate('window.__ready === true')) return; await sleep(200); } throw new Error('the page took more than 90 s'); }
try {
  if (mode === 'shots') {
    const [query, ...shots] = rest;
    await page.goto(`${BASE}combat-tactique.html?${query}${calm ? '&calme=1' : ''}`, { waitUntil: 'load' });
    await ready();
    await page.evaluate(async () => {
      const T = window.__tac; T.held = true; const { BOTS } = await import('/maquettes/combat-tactique/bots.ts');
      window.step = (s) => T.step(s, false);
      window.till = (max = 20) => { for (let i = 0; i < max * 60 && !T.ready(); i++) T.step(1 / 60, false); };
      window.sel = (k) => { T.hud.onHover(T.hud.tiles.findIndex((t) => t.id === k)); T.step(1 / 60, false); };
      window.sac = (on) => { if (T.hud.bag !== on) { T.hover(T.hud.tiles.findIndex((t) => t.id === (on ? 'sac' : 'fermer'))); T.commit(); T.step(1 / 60, false); } };
      window.one = (k, tgt) => { window.sac(k in T.state().bag); if (tgt !== undefined) { T.aimAt(tgt); T.tend(tgt); } T.hover(T.hud.tiles.findIndex((t) => t.id === k)); T.commit(); T.step(1 / 60, false); };
      window.x = (...ks) => { window.till(); for (const k of ks) if (T.ready()) window.one(k); };
      window.hero = (i) => { T.hero(i); T.step(1 / 60, false); };
      window.give = (a) => { T.hero(a.by); window.sac(a.move in T.state().bag); if (a.tgt !== undefined) { T.aimAt(a.tgt); T.tend(a.tgt); } T.hover(T.hud.tiles.findIndex((x) => { const y = x.choice(a.tgt ?? 0); return y && y.k === a.k && y.move === a.move; })); T.commit(); T.step(1 / 60, false); };
      window.auto = (n, bot = 'lecteur') => { for (let i = 0; i < n; i++) { window.till(); if (T.state().over) return; for (const a of BOTS[bot](T.state())) window.give(a); } };
      window.pa = (n) => { const s = T.state(); s.P.forEach((f) => { f.pa = n; }); T.playback().shown.P.forEach((f) => { f.pa = n; }); T.hud.refresh(); T.step(1 / 60, false); };
    });
    for (const s of shots) {
      const [name, js] = s.split('|');
      await page.evaluate(`(async()=>{ ${js || ''}; window.__tac.stage.render(); })()`); await sleep(350);
      await page.evaluate(() => window.__tac.stage.render()); await page.screenshot({ path: path.join(out, `${name}.png`) });
      console.log(name, JSON.stringify(await page.evaluate(() => { const T = window.__tac, s = T.state(); return s ? { t: +s.t.toFixed(2), seq: s.seq.map((c) => (c.side === 'P' ? 'P' : c.move)).join(' '), sel: T.sel(), ready: T.ready() } : T.page()?.slice(0, 60); })));
    }
  } else {
    let loaded = null; const [id, dev, seed = '5', scout = '1'] = rest, pad = dev === 'pad', t0 = Date.now();
    if (pad) await page.evaluateOnNewDocument(fakePad);
    await page.goto(`${BASE}combat-tactique.html?graine=${seed}&reperage=${scout}${calm ? '&calme=1' : ''}`, { waitUntil: 'load' });
    await ready(); await sleep(500);
    const BTN = { confirm: 0, guard: 2, dodge: 3, 'hero-': 4, hero: 5, parry: 6, target: 7, pause: 9, bag: 8, undo: 1, up: 12, down: 13, left: 14, right: 15 };
    const KEY = { confirm: 'Enter', guard: 'KeyG', parry: 'KeyR', dodge: 'KeyE', 'hero-': 'KeyA', hero: 'KeyZ', target: 'Tab', pause: 'Escape', bag: 'KeyO', undo: 'Backspace', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    const press = async (c) => { if (pad) { await page.evaluate(async (k) => { const beat = () => new Promise((r) => { let n = 6; const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); }); window.__padSet(k, true); await beat(); window.__padSet(k, false); await beat(); }, BTN[c]); } else { await page.keyboard.press(c.startsWith('move') ? `Digit${c.slice(4)}` : KEY[c]); await sleep(40); } };
    const shot = (name) => page.screenshot({ path: path.join(out, `${id}-${dev}-${W}${calm ? '-calme' : ''}-${name}.png`) });
    // the start page: the fight chosen, then « Commencer » (the control in focus when the page opens)
    await shot('0-depart');
    if (id !== 'duel') { for (const k of ['up', 'up', 'up', 'right', ...(id === 'boss' ? ['right'] : []), 'confirm', 'down', 'down', 'down']) await press(k); }
    await press('confirm'); await sleep(700); await shot('0-preparation');
    // the preparation: the command in focus is « Combattre »; first one care taken out and put back, a third one refused
    {
      const kit = () => page.evaluate(() => JSON.stringify(window.__tac.load())), basic = await kit(), sel = () => page.evaluate(() => document.querySelector('.t-page.on .t-opt.sel').innerText.replace(/\s+/g, ' ')), text = () => page.evaluate(() => document.querySelector('.t-warn').textContent);
      const to = async (name) => { for (const d of [...Array(6).fill('up'), ...Array(8).fill('down')]) { for (let i = 0; i < 5; i++) await press('left'); for (let i = 0; i < 5; i++) { if ((await sel()).includes(name)) return; await press('right'); } await press(d); } throw new Error(`not reached: ${name}`); };
      await to('Second souffle'); await press('confirm'); check((await text()).startsWith('Les quatre places') && (await kit()) === basic, 'the preparation: a fifth skill is refused, and says why');
      await to('Feinte'); await press('confirm'); await to('Second souffle'); await press('confirm'); await sleep(100); await shot('0-preparation-2');
      const L = JSON.parse(await kit()).ren; check(!L.kit.includes('k_feint') && L.kit.includes('n_wind'), `the preparation: a care in place of a skill (${L.kit.join(' ')})`);
      if (process.env.KIT === 'soins') { for (const x of ['Brèche', 'Tourbillon', 'Estoc', 'Remède', 'Sursis', 'Veillée']) { await to(x); await press('confirm'); } await sleep(100); await shot('0-preparation-soins'); check(JSON.parse(await kit()).ren.kit.join() === 'n_wind,q_remedy,c_brink,m_prayer', 'the preparation: nothing but cares, allowed'); }
      if (!process.env.KIT) { await to('Équipement conseillé'); await press('confirm'); check((await kit()) === basic, 'the preparation: the advised equipment back'); }
      await to('Combattre'); loaded = JSON.parse(await kit()); await press('confirm');
    }
    await page.waitForFunction((w) => window.__tac.state()?.trial.id === w && window.__tac.ready(), { timeout: 60000 }, id);
    // the exchange as one passage of arms (journal Passe TM24): each blow told, how far apart its two fighters stand; at a choice, everybody back at its place; the commands shown only then
    await page.evaluate(async () => { const all = Object.values((await import('/maquettes/combat-tactique/data.ts')).MOVES).filter((m) => m.all).map((m) => m.id), S = window.__tac.stage, R = (window.__arms = { far: [], gap: [], n: 0, shown: 0, hid: 0 }), blow = S.blow.bind(S); S.blow = (b, d) => { const x = (k) => S.units.get(k).actor.pos.x; R.n++; const g = Math.abs(x(b.from) - x(b.to)); if (all.includes(b.move)) R.wide = Math.max(R.wide ?? 0, g); else R.gap.push(g); if (getComputedStyle(document.querySelector('.t-deck')).opacity > 0.5) R.shown++; blow(b, d); }; });
    {
      const start = Date.now(), log = [], times = [], sizes = {}; let wrong = 0, cared = 0, bags = 0, cine = false, stops = 0; const at = () => page.evaluate(() => ({ sel: window.__tac.sel(), given: window.__tac.given(), ally: window.__tac.ally(), count: window.__tac.state().count, cur: !!window.__tac.state().cur }));
      /** one action through the keys: the target, the way to its command (its own key one time in two), then the confirm */
      const give = async (c, mouse) => {
        for (let k = 0; k < 6 && (await page.evaluate(() => window.__tac.who())) !== c.by; k++) await press(c.by ? 'hero-' : 'hero');
        // an item is in the bag: opened by its key, closed again by the way back
        if (await page.evaluate((c) => c.move in window.__tac.state().bag && !window.__tac.hud.bag, c)) { await press('bag'); await sleep(260); await press('bag'); await sleep(260); if (!(await page.evaluate(() => window.__tac.hud.bag))) wrong++; bags++; if (bags === 1) await shot('sac'); }
        const w = await page.evaluate((c) => { const T = window.__tac, n = T.hud.tiles.findIndex((x) => { const y = x.choice(c.tgt ?? 0); return y && y.k === c.k && y.move === c.move; }), y = T.hud.tiles[n]?.choice(-1, -2); return { n, care: c.k === 'coup' && y?.tgt !== -1, ally: y?.tgt === -2, id: T.hud.tiles[n]?.id, cap: T.hud.tiles[n]?.cap ?? `move${T.hud.tiles[n]?.digit}` }; }, c);
        if (w.n < 0) throw new Error(`no command for ${JSON.stringify(c)}`);
        for (let k = 0; !w.care && c.tgt !== undefined && k < 6 && (await page.evaluate(() => window.__tac.tgt())) !== c.tgt; k++) await press('target');
        if (mouse) { const xy = await page.evaluate((id) => { const r = document.querySelector(`#tac .t-tile[data-id="${id}"]`).getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; }, w.id), was = await at(); await page.mouse.move(xy[0] - 9, xy[1]); await page.mouse.move(...xy); await sleep(300); const on = await at(); check(on.sel === w.id && on.count === was.count && JSON.stringify(on.given) === JSON.stringify(was.given), 'the mouse: a hover shows the choice and plays nothing'); await page.mouse.click(...xy); await sleep(60); return; }
        const way = await page.evaluate((n) => { const T = window.__tac, from = T.hud.tiles.findIndex((x) => x.id === T.sel()), prev = new Map([[from, null]]), Q = [from]; while (Q.length) { const i = Q.shift(); if (i === n) break; for (const d of ['up', 'down', 'left', 'right']) { const j = T.hud.step(i, d); if (!prev.has(j)) { prev.set(j, [i, d]); Q.push(j); } } } if (!prev.has(n)) return null; const w = []; for (let i = n; prev.get(i); i = prev.get(i)[0]) w.unshift(prev.get(i)[1]); return w; }, w.n);
        if (!way) throw new Error(`the arrows do not reach ${w.id}`);
        if (way.length && ((pad ? BTN : KEY)[w.cap] !== undefined || (!pad && w.cap.startsWith('move'))) && log.length % 2) await press(w.cap); else for (const d of way) await press(d);
        if ((await at()).sel !== w.id) wrong++;
        // a care: its hero, once its command is under the hand
        if (w.ally && id !== 'duel') { for (let k = 0; k < 4 && (await at()).ally !== c.tgt; k++) await press('target'); if ((await at()).ally !== c.tgt) wrong++; cared++; } return () => press('confirm');
      };
      for (;;) {
        const t = Date.now(); let over = false, shots = 0;
        for (;;) {
          const st = await page.evaluate(() => ({ ready: window.__tac.ready(), page: !!document.querySelector('.t-page.on'), cine: window.__tac.stage.playing() })); if (st.ready) break; if (st.page) { over = true; break; }
          if (st.cine && !cine) { cine = true; await sleep(1500); await shot('ultime'); }
          if (Date.now() - t > 900 && log.length % 5 === 2 && !shots++) await shot(`action-${String(log.length).padStart(2, '0')}`);
          if (Date.now() - t > 30000) throw new Error('nothing for 30 s'); await sleep(40);
        }
        times.push(Date.now() - t); if (over) break;
        await sleep(450); await page.evaluate(() => { const T = window.__tac; for (const u of T.stage.units.values()) if (Math.abs(u.x - u.homeX) > 0.3 || Math.abs(u.homeX) < 1.6) window.__arms.far.push(u.key); });
        const from = await at(); if (from.cur) { stops++; if (stops < 3) await shot(`riposte-${stops}`); }
        const acts = await page.evaluate(async () => (await import('/maquettes/combat-tactique/bots.ts')).thinker({ n: 3, deep: 2, wide: 6 })(window.__tac.state())), n = log.length;
        await sleep(200); if (n % 4 === 0) await shot(`choix-${String(n).padStart(2, '0')}-1`);
        if (n === 3) { await press('pause'); await sleep(400); await shot('pause'); await press('confirm'); await sleep(400); check(!(await page.evaluate(() => document.querySelector('.t-page.on'))) && (await at()).count === from.count, 'pause, then « Reprendre »: the fight as it was'); }
        for (let k = 0; k < acts.length; k++) {
          if (k) { await sleep(230); const now = await at(); if (JSON.stringify(now.given) !== JSON.stringify(acts.slice(0, k)) || now.count !== from.count) wrong++; }
          let go = await give(acts[k], !pad && n === 2 && !k); if (k === acts.length - 1 && n % 4 === 0) { await sleep(120); await shot(`choix-${String(n).padStart(2, '0')}-${k + 1}`); } await go?.();
          // the first action taken back once, then given again: nothing has been played
          if (n === 1 && !k && acts[1]) { const was = await at(); await press('undo'); await sleep(60); const now = await at(); check(was.given.length === 1 && !now.given.length && now.count === from.count, 'the first action taken back: nothing was played'); await sleep(200); go = await give(acts[0]); await go(); }
        }
        await sleep(60); if ((await at()).count !== from.count + (from.cur ? 0 : 1)) wrong++; log.push(acts); sizes[acts.length] = (sizes[acts.length] ?? 0) + 1; if (log.length > 90) throw new Error('a fight without end');
      }
      await sleep(500); await shot('fin');
      const end = await page.evaluate(async (L, load) => { const s = window.__tac.state(), C = await import('/maquettes/combat-tactique/rules.ts'), D = await import('/maquettes/combat-tactique/data.ts'), z = C.start(D.TRIALS[s.trial.id], Number(new URLSearchParams(location.search).get('graine')), Number(new URLSearchParams(location.search).get('reperage')), load); for (const p of L) C.play(z, p); const sum = (x) => JSON.stringify([x.t, x.over, x.count, x.P.map((f) => [f.hp, f.pa]), x.E.map((f) => [f.hp, f.pa])]); return { over: s.over, count: s.count, same: sum(z) === sum(s), text: document.querySelector('.t-page.on')?.innerText.replace(/\s+/g, ' ') }; }, log, loaded);
      check(end.over !== 0, `${id}, ${dev}, ${W} x ${H}${calm ? ', mouvement réduit' : ''}: a whole fight to its end (${end.text})`);
      check(end.count === log.length - stops && !wrong, `each action the one asked, each exchange played once (${end.count} exchanges, ${wrong} wrong; ${stops} stopped for a choice, the bag opened ${bags} times, ${cared} cares for another chosen; actions given at once: ${Object.entries(sizes).map(([k, v]) => `${k} ×${v}`).join(', ')})`); check(end.same, 'the same exchanges give the same fight');
      const A = await page.evaluate(() => window.__arms), g = [...A.gap].sort((x, y) => x - y); check(A.n > 0 && g.at(-1) < 3.4 && !A.shown && !A.far.length, `one passage of arms: ${A.n} blows, their fighters ${g[g.length >> 1].toFixed(1)} m apart (${g.at(-1).toFixed(1)} at most), the commands away at each, everybody back at its place at each choice`);
      const run = times.slice(1, -1).sort((x, y) => x - y); console.log(`    an exchange on screen: median ${(run[run.length >> 1] / 1000).toFixed(1)} s, longest ${(run.at(-1) / 1000).toFixed(1)} s, sum ${(run.reduce((u, x) => u + x, 0) / 1000).toFixed(0)} s; real ${((Date.now() - start) / 1000).toFixed(0)} s`);
      await press('confirm'); await page.waitForFunction(() => window.__tac.state()?.count === 0 && window.__tac.ready(), { timeout: 60000 }).then(() => check(true, '« Rejouer » opens a new fight'), () => check(false, '« Rejouer » opens a new fight'));
    }
  }
} catch (e) { fails++; console.log('KO ', e.message.split('\n')[0]); } finally { await b.close(); }
if (fails) { console.log(`${fails} failure(s)`); process.exitCode = 1; }
