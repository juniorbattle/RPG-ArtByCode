// The tactical mock-up in a real browser (journal Passe TM7; /combat-tactique.html on a DEV server; BASE_URL, CHROME_PATH; Chrome muted; W / H the window, CALME=1 the reduced motion).
//   node tools/combat-tactique/page.mjs shots <outDir> "<query>" "name|js or seconds;..." ...   the page's own loop held, stepped at 1/60 s: `step(2)`, `go('attaque')`, any js
//     (the rules « enchaînements »: `x('attaque','garde')` an exchange, `one('attaque')` its first action; `regles=ligne` in the query the first rules)
//   node tools/combat-tactique/page.mjs play <outDir> <duel|equipe> <keys|pad> [seed] [scout]     a whole fight in real time from the start page to its end, every choice through real keys or a
//     fake PlayStation pad, the choices those of the simulated player who reads (bots.ts); the fight replayed in the page from the same choices must end the same; every page error a failure; REGLES=ligne the first rules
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
      const T = window.__tac; T.held = true; const { BOTS } = await import('/maquettes/combat-tactique/bots.ts'), R = await import('/maquettes/combat-tactique/rules.ts');
      window.auto = (n, bot = 'lecteur') => { for (let i = 0; i < n; i++) { window.till(); const s = T.state(); if (!s.stop || s.over) return; T.choose(BOTS[bot](s, R.choices(s))); T.step(1 / 60, false); } };
      window.to = (kind, max = 60) => { for (let i = 0; i < max; i++) { window.till(); if (T.state().stop?.kind === kind) return; window.auto(1); } throw new Error(`no stop ${kind}`); };
      window.step = (s) => T.step(s, false);
      window.till = (max = 12) => { for (let i = 0; i < max * 60 && !T.ready(); i++) T.step(1 / 60, false); };
      window.go = (k, tgt) => { const i = T.hud.tiles.findIndex((t) => t.id === k); if (i < 0) throw new Error(`no command ${k}`); T.choose(T.hud.tiles[i].choice(tgt ?? T.tgt())); T.step(1 / 60, false); };
      window.sel = (k) => { T.hud.onHover(T.hud.tiles.findIndex((t) => t.id === k)); T.step(1 / 60, false); };
      // the second rules: `x('attaque','garde')` plays an exchange, `one('attaque')` gives its first action
      window.one = (k, tgt) => { if (tgt !== undefined) T.aimAt(tgt); T.hover(T.hud.tiles.findIndex((t) => t.id === k)); T.commit(); T.step(1 / 60, false); };
      window.x = (a, b, tgt) => { window.till(); window.one(a, tgt); if (T.first()) window.one(b, tgt); };
      window.pa = (n) => { const s = T.state(); s.P.forEach((f) => { f.pa = n; }); T.playback().shown.P.forEach((f) => { f.pa = n; }); T.hud.refresh(); T.step(1 / 60, false); };
    });
    for (const s of shots) {
      const [name, js] = s.split('|');
      await page.evaluate(`(async()=>{ ${js || ''}; window.__tac.stage.render(); })()`); await sleep(350);
      await page.evaluate(() => window.__tac.stage.render()); await page.screenshot({ path: path.join(out, `${name}.png`) });
      console.log(name, JSON.stringify(await page.evaluate(() => { const T = window.__tac, s = T.state(); return s ? { t: +s.t.toFixed(2), stop: s.stop, sel: T.sel(), ready: T.ready() } : T.page()?.slice(0, 60); })));
    }
  } else {
    const [id, dev, seed = '5', scout = '1'] = rest, old = process.env.REGLES === 'ligne', pad = dev === 'pad', t0 = Date.now();
    if (pad) await page.evaluateOnNewDocument(fakePad);
    await page.goto(`${BASE}combat-tactique.html?graine=${seed}&reperage=${scout}${old ? '&regles=ligne' : ''}${calm ? '&calme=1' : ''}`, { waitUntil: 'load' });
    await ready(); await sleep(500);
    const BTN = { confirm: 0, guard: 1, dodge: 2, wait: 3, mate1: 4, mate2: 5, 'target-': 6, target: 7, pause: 9, undo: 1, up: 12, down: 13, left: 14, right: 15 };
    const KEY = { confirm: 'Enter', guard: 'KeyG', dodge: 'KeyE', wait: 'KeyT', mate1: 'KeyA', mate2: 'KeyZ', call1: 'KeyQ', call2: 'KeyS', target: 'Tab', pause: 'Escape', undo: 'Backspace', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    if (!old) Object.assign(BTN, { guard: 2, dodge: 3 });
    const press = async (c) => { if (pad) { await page.evaluate(async (k) => { const beat = () => new Promise((r) => { let n = 3; const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); }); window.__padSet(k, true); await beat(); window.__padSet(k, false); await beat(); }, BTN[c]); } else { await page.keyboard.press(c.startsWith('move') ? `Digit${c.slice(4)}` : KEY[c]); await sleep(40); } };
    const shot = (name) => page.screenshot({ path: path.join(out, `${id}-${dev}-${W}${calm ? '-calme' : ''}-${name}.png`) });
    // the start page: the fight chosen, then « Commencer » (the control in focus when the page opens)
    await shot('0-depart');
    if (id === 'equipe') { for (const k of ['up', 'up', 'up', 'up', 'right', 'confirm', 'down', 'down', 'down', 'down']) await press(k); }
    await press('confirm');
    await page.waitForFunction((w) => window.__tac.state()?.trial.id === w && window.__tac.ready(), { timeout: 60000 }, id);
    if (!old) {
      const start = Date.now(), log = [], times = []; let wrong = 0, cine = false; const at = () => page.evaluate(() => ({ sel: window.__tac.sel(), first: window.__tac.first(), count: window.__tac.state().count }));
      /** one action through the keys: the target, the way to its command (its own key one time in two), then the confirm */
      const give = async (c, mouse) => {
        const w = await page.evaluate((c) => { const T = window.__tac, n = T.hud.tiles.findIndex((x) => { const y = x.choice(c.tgt ?? 0); return x.id !== 'annuler' && y.k === c.k && y.move === c.move && y.to === c.to; }); return { n, id: T.hud.tiles[n]?.id, cap: T.hud.tiles[n]?.cap ?? `move${T.hud.tiles[n]?.digit}` }; }, c);
        if (w.n < 0) throw new Error(`no command for ${JSON.stringify(c)}`);
        for (let k = 0; c.tgt !== undefined && k < 3 && (await page.evaluate(() => window.__tac.tgt())) !== c.tgt; k++) await press('target');
        if (mouse) { const xy = await page.evaluate((id) => { const r = document.querySelector(`.t-chain .t-tile[data-id="${id}"]`).getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; }, w.id), was = await at(); await page.mouse.move(xy[0] - 9, xy[1]); await page.mouse.move(...xy); await sleep(300); const on = await at(); check(on.sel === w.id && on.count === was.count && JSON.stringify(on.first) === JSON.stringify(was.first), 'the mouse: a hover shows the choice and plays nothing'); await page.mouse.click(...xy); await sleep(60); return; }
        const way = await page.evaluate((n) => { const T = window.__tac, from = T.hud.tiles.findIndex((x) => x.id === T.sel()), prev = new Map([[from, null]]), Q = [from]; while (Q.length) { const i = Q.shift(); if (i === n) break; for (const d of ['up', 'down', 'left', 'right']) { const j = T.hud.step(i, d); if (!prev.has(j)) { prev.set(j, [i, d]); Q.push(j); } } } if (!prev.has(n)) return null; const w = []; for (let i = n; prev.get(i); i = prev.get(i)[0]) w.unshift(prev.get(i)[1]); return w; }, w.n);
        if (!way) throw new Error(`the arrows do not reach ${w.id}`);
        if (way.length && ((pad ? BTN : KEY)[w.cap] !== undefined || (!pad && w.cap.startsWith('move'))) && log.length % 2) await press(w.cap); else for (const d of way) await press(d);
        if ((await at()).sel !== w.id) wrong++; return () => press('confirm');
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
        const pair = await page.evaluate(async () => { const s = window.__tac.state(), B = await import('/maquettes/combat-tactique/chain-bots.ts'), C = await import('/maquettes/combat-tactique/chain.ts'); return B.thinker({ n: 4, deep: 3, wide: 8 })(s, C.pairs(s)); }), n = log.length;
        await sleep(200); if (n % 4 === 0) await shot(`choix-${String(n).padStart(2, '0')}-1`);
        if (n === 3) { await press('pause'); await sleep(400); await shot('pause'); await press('confirm'); await sleep(400); check(!(await page.evaluate(() => document.querySelector('.t-page.on'))) && (await at()).count === n, 'pause, then « Reprendre »: the fight as it was'); }
        let go = await give(pair[0], !pad && n === 2); await go?.();
        // the first action taken back once, then given again: nothing has been played
        if (n === 1 && pair[1]) { const was = await at(); await press('undo'); await sleep(60); const now = await at(); check(!!was.first && !now.first && now.count === n, 'the first action taken back: nothing was played'); await sleep(200); go = await give(pair[0]); await go(); }
        if (pair[1]) { await sleep(230); if (JSON.stringify((await at()).first) !== JSON.stringify(pair[0]) || (await at()).count !== n) wrong++; go = await give(pair[1]); if (n % 4 === 0) { await sleep(120); await shot(`choix-${String(n).padStart(2, '0')}-2`); } await go(); }
        await sleep(60); if ((await at()).count !== n + 1) wrong++; log.push(pair); if (log.length > 90) throw new Error('a fight without end');
      }
      await sleep(500); await shot('fin');
      const end = await page.evaluate(async (L) => { const s = window.__tac.state(), C = await import('/maquettes/combat-tactique/chain.ts'), D = await import('/maquettes/combat-tactique/data.ts'), z = C.start(D.TRIALS[s.trial.id], Number(new URLSearchParams(location.search).get('graine')), s.scout); for (const p of L) C.play(z, p); const sum = (x) => JSON.stringify([x.t, x.over, x.count, x.P.map((f) => [f.hp, f.pa]), x.E.map((f) => [f.hp, f.pa])]); return { over: s.over, count: s.count, same: sum(z) === sum(s), text: document.querySelector('.t-page.on')?.innerText.replace(/\s+/g, ' ') }; }, log);
      check(end.over !== 0, `${id}, ${dev}, ${W} x ${H}${calm ? ', mouvement réduit' : ''}: a whole fight to its end (${end.text})`);
      check(end.count === log.length && !wrong, `one exchange for two presses, each the one asked (${end.count} exchanges, ${wrong} wrong)`); check(end.same, 'the same exchanges give the same fight');
      const run = times.slice(1, -1).sort((x, y) => x - y); console.log(`    an exchange on screen: median ${(run[run.length >> 1] / 1000).toFixed(1)} s, longest ${(run.at(-1) / 1000).toFixed(1)} s, sum ${(run.reduce((u, x) => u + x, 0) / 1000).toFixed(0)} s; real ${((Date.now() - start) / 1000).toFixed(0)} s`);
      await press('confirm'); await page.waitForFunction(() => window.__tac.state()?.count === 0 && window.__tac.ready(), { timeout: 60000 }).then(() => check(true, '« Rejouer » opens a new fight'), () => check(false, '« Rejouer » opens a new fight'));
    } else {
    const start = Date.now(), log = [], seen = new Set(), times = []; let presses = 0, wrong = 0, paused = false;
    for (;;) {
      const at = Date.now(); let over = false, shots = 0;
      for (;;) {
        const st = await page.evaluate(() => ({ ready: window.__tac.ready(), page: !!document.querySelector('.t-page.on'), cine: window.__tac.stage.playing() }));
        if (st.ready) break; if (st.page) { over = true; break; }
        if (st.cine && !seen.has('cine')) { seen.add('cine'); await sleep(1500); await shot('ultime'); }
        if (Date.now() - at > 700 && log.length % 6 === 3 && !shots++) await shot(`action-${String(log.length).padStart(2, '0')}`);
        if (Date.now() - at > 30000) throw new Error('nothing for 30 s'); await sleep(40);
      }
      times.push(Date.now() - at); if (over) break;
      // what a player who thinks would do (the rules' own simulated player), as commands on this page
      const want = await page.evaluate(async () => {
        const T = window.__tac, s = T.state(), B = await import('/maquettes/combat-tactique/bots.ts'), R = await import('/maquettes/combat-tactique/rules.ts'), c = B.thinker({ n: 6, horizon: 9 })(s, R.choices(s));
        const n = T.hud.tiles.findIndex((x) => { const y = x.choice(c.tgt ?? 0); return y.k === c.k && y.move === c.move && y.to === c.to; });
        return { c, n, id: T.hud.tiles[n]?.id, cap: T.hud.tiles[n]?.cap ?? `move${T.hud.tiles[n]?.digit}`, kind: s.stop.kind, count: s.count, t: s.t };
      });
      if (want.n < 0) throw new Error(`no command for ${JSON.stringify(want.c)}`);
      if (!seen.has(want.kind) || log.length % 9 === 5) { const first = !seen.has(want.kind); seen.add(want.kind); await sleep(first ? 500 : 200); await shot(`${first ? want.kind : 'choix'}-${String(log.length).padStart(2, '0')}`); } else await sleep(240);
      if (log.length === 4 && !paused) { paused = true; await press('pause'); await sleep(400); await shot('pause'); const was = await page.evaluate(() => window.__tac.state().count); await press('confirm'); await sleep(400); check(await page.evaluate((k) => !document.querySelector('.t-page.on') && window.__tac.state().count === k, was), 'pause, then « Reprendre »: the fight as it was'); }
      for (let k = 0; want.c.tgt !== undefined && k < 3 && (await page.evaluate(() => window.__tac.tgt())) !== want.c.tgt; k++) await press('target');
      // the third choice of a keyboard fight is the mouse's: a hover shows, a click plays
      if (!pad && log.length === 2) { const at = await page.evaluate((id) => { const r = document.querySelector(`.t-tile[data-id="${id}"]`).getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; }, want.id); await page.mouse.move(at[0] - 9, at[1]); await page.mouse.move(...at); await sleep(120); const on = await page.evaluate(() => [window.__tac.sel(), window.__tac.state().count]); check(on[0] === want.id && on[1] === want.count, 'the mouse: a hover shows the choice and plays nothing'); await page.mouse.click(...at); await sleep(60); check(await page.evaluate(() => window.__tac.state().count) === want.count + 1, 'the mouse: a click plays it'); presses++; log.push(want.c); continue; }
      const way = await page.evaluate((n) => { const T = window.__tac, from = T.hud.tiles.findIndex((x) => x.id === T.sel()), prev = new Map([[from, null]]), Q = [from]; while (Q.length) { const i = Q.shift(); if (i === n) break; for (const d of ['up', 'down', 'left', 'right']) { const j = T.hud.step(i, d); if (!prev.has(j)) { prev.set(j, [i, d]); Q.push(j); } } } if (!prev.has(n)) return null; const w = []; for (let i = n; prev.get(i); i = prev.get(i)[0]) w.unshift(prev.get(i)[1]); return w; }, want.n);
      if (!way) throw new Error(`the arrows do not reach ${want.id}`);
      if ((pad ? BTN : KEY)[want.cap] !== undefined && log.length % 2 || !pad && want.cap.startsWith('move') && log.length % 3 === 1) { if (way.length) await press(want.cap); } else for (const d of way) await press(d);
      const on = await page.evaluate(() => ({ sel: window.__tac.sel(), count: window.__tac.state().count })); if (on.sel !== want.id || on.count !== want.count) wrong++;
      await press('confirm'); presses++; log.push(want.c);
      if (log.length > 150) throw new Error('a fight without end');
    }
    await sleep(500); await shot('fin');
    const end = await page.evaluate(async (L) => { const T = window.__tac, s = T.state(), R = await import('/maquettes/combat-tactique/rules.ts'), D = await import('/maquettes/combat-tactique/data.ts'), z = R.start(D.TRIALS[s.trial.id], s.seed ?? Number(new URLSearchParams(location.search).get('graine')), s.scout); R.advance(z); for (const c of L) { R.apply(z, c); R.advance(z); } const sum = (x) => JSON.stringify([x.t, x.over, x.count, x.P.map((f) => [f.hp, f.pa]), x.E.map((f) => [f.hp, f.pa])]); return { over: s.over, count: s.count, t: s.t, same: sum(z) === sum(s), text: document.querySelector('.t-page.on')?.innerText.replace(/\s+/g, ' ') }; }, log);
    check(end.over !== 0, `${id}, ${dev}, ${W} x ${H}${calm ? ', mouvement réduit' : ''}: a whole fight to its end (${end.text})`);
    check(end.count === presses && !wrong, `every choice is a press confirmed (${presses} presses, ${end.count} choices, ${wrong} wrong)`);
    check(end.same, 'the same choices give the same fight');
    const run = times.slice(1, -1).sort((a, b2) => a - b2); console.log(`    line ${end.t.toFixed(1)} s, on screen between two choices: median ${(run[run.length >> 1] / 1000).toFixed(1)} s, longest ${(run.at(-1) / 1000).toFixed(1)} s, sum ${(run.reduce((u, x) => u + x, 0) / 1000).toFixed(0)} s; real ${((Date.now() - start) / 1000).toFixed(0)} s (start page ${((start - t0) / 1000).toFixed(0)} s)`);
    await press('confirm'); await page.waitForFunction(() => window.__tac.state()?.count === 0 && window.__tac.ready(), { timeout: 60000 }).then(() => check(true, '« Rejouer » opens a new fight'), () => check(false, '« Rejouer » opens a new fight'));
    }
  }
} catch (e) { fails++; console.log('KO ', e.message.split('\n')[0]); } finally { await b.close(); }
if (fails) { console.log(`${fails} failure(s)`); process.exitCode = 1; }
