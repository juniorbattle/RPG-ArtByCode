// The player's reactions in a browser (lot L2 of the consolidated combat, the operator's PQ-1 to PQ-3, journal Passe CC12; briefs/combat-atb-pa.md §§ 3 bis, 5): a version 2 game's bout of the second
// day's afternoon (the state `v2-day2-afternoon`, Vessa Lark and her lunge), played through the page's interface at the keyboard then at a fake pad. The replay holds the whole script ahead, so the
// proof jumps the clock to each blow Vessa charges and presses the keys as a player does, at a chosen time before the blow:
//   - the parry zone on the opponent's charge bar, lit when the charge is in its last 0.4 s; the two controls under Ren's name, ivory when the press would be taken, the accent when a guard now is a parry;
//   - K (the pad's B) in the last 0.4 s: a parry (the word, the press paid, his own charge cut, the guard held until the blow, « Parried » over the striker, the striker open);
//   - K earlier: an ordinary guard (the blow guarded, nothing opened); L (the pad's A): a dodge for 2 points, the action missed, its striker open 2.5 s;
//   - a second press on the same attack refused (« Already answered »), a press with nothing to answer refused (« Nothing to answer »), each costing nothing;
//   - the pad: B and LT the guard, A the dodge;
//   - what the page played is the duel Node plays from the same presses (the script, the result, event for event).
//   node tools/react-proof.mjs <outDir>   (DEV server: named states; BASE_URL, CHROME_PATH as play-flow; PAGE_LANG=fr, REDUCED=1, MOTION=reduce; Chrome muted)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', LANG = process.env.PAGE_LANG || 'en', outDir = process.argv[2];
if (!outDir) throw new Error('usage: node tools/react-proof.mjs <outDir>');
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) fails++; };
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars', '--mute-audio'], protocolTimeout: 600000 });
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const q = `vis=0&tutorial=0&lang=${LANG}${process.env.REDUCED ? '&reduced=1' : ''}`;

/** a fake pad (navigator.getGamepads replaced before the page's scripts) */
function fakePad() {
  const mk = () => ({ pressed: false, touched: false, value: 0 });
  const pad = { id: 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, mk), vibrationActuator: null };
  window.__fakePad = pad;
  Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [window.__fakePad, null, null, null] });
  window.__padSet = (i, on) => { const x = pad.buttons[i]; x.pressed = on; x.touched = on; x.value = on ? 1 : 0; pad.timestamp = performance.now(); };
}

async function newPage(withPad) {
  const page = await b.newPage();
  if (withPad) await page.evaluateOnNewDocument(fakePad);
  else await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  await page.evaluateOnNewDocument(() => {
    window.__floats = [];
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.parentElement?.id === 'ah-dmg') window.__floats.push({ t: performance.now(), text: n.textContent }); }).observe(document, { childList: true, subtree: true });
  });
  if (process.env.MOTION === 'reduce') await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: +(process.env.W || 1600), height: +(process.env.H || 900) });
  page.on('pageerror', (e) => { fails++; console.log('KO  page error:', e.message); });
  return page;
}
const ready = async (page) => { await page.waitForFunction('window.__ready === true || window.__error', { timeout: 600000 }); await page.waitForFunction('window.__ui || window.__arena', { timeout: 600000 }); await sleep(600); };

/** the bout of the second day's afternoon, from its first instant (the gate passed) */
async function openBout(withPad) {
  const page = await newPage(withPad);
  await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
  await page.evaluate(() => window.__ui.openMatchSheet());
  await sleep(800);
  await page.keyboard.press('Enter');
  const to = await page.evaluate(() => window.__go);
  await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.keyboard.press('Enter');
  await sleep(800);
  return page;
}

// what the page is asked, all of it read from the arena's own replay
const blowAfter = (page, after) => page.evaluate((after) => {
  const a = window.__arena.auto, acts = new Map(a.fighters.marek.skills.map((s) => [s.id, s]));
  const e = a.result.log.find((x) => x.who !== 'ren' && x.ev === 'charge' && x.t > after && acts.get(x.act)?.kind === 'skill' && (acts.get(x.act)?.power ?? 0) > 0 && !acts.get(x.act)?.ward && !acts.get(x.act)?.boost);
  return e ? { id: e.act, t: e.t, at: e.at } : null;
}, after);
/** the clock jumped to just after the blow's charge began (the arena told what it passed), the loop running */
const jumpTo = (page, t) => page.evaluate((t) => { const A = window.__arena; A.paused = false; A.auto.seek(t); A.onEvents(A.auto.drain()); A.presentFighters(0); }, t);
const untilLead = (page, impact, lead) => page.waitForFunction(([imp, l]) => imp - window.__arena.auto.t <= l, { polling: 'raf', timeout: 60000 }, [impact, lead]);
const hudNow = (page) => page.evaluate(() => {
  const el = (s) => document.querySelector(s), cls = (s) => [...(el(s)?.classList ?? [])];
  return { zone: parseFloat(el('#ah-marek .zn')?.style.width || '0'), zoneNow: cls('#ah-marek .zn').includes('now'), guard: cls('#ah-ren .ah-rx [data-rx="guard"]'), dodge: cls('#ah-ren .ah-rx [data-rx="dodge"]'), floats: [...document.querySelectorAll('#ah-dmg div')].map((d) => d.textContent), pa: document.querySelectorAll('#ah-ren .ah-pa i.on').length, renCharge: !el('#ah-ren .ah-ch')?.classList.contains('off'), t: window.__arena.auto.t };
});
const mark = (page) => page.evaluate(() => performance.now());
const floatsSince = (page, t0) => page.evaluate((t0) => window.__floats.filter((x) => x.t >= t0).map((x) => x.text), t0);
const lastReact = (page) => page.evaluate(() => { const l = window.__arena.auto.result.log.filter((e) => e.ev === 'react' || (e.ev === 'refuse' && e.how)); return l[l.length - 1] ?? null; });
const logAt = (page, from, to, ev) => page.evaluate(([from, to, ev]) => window.__arena.auto.result.log.filter((e) => e.t >= from - 1e-6 && e.t <= to + 1e-6 && (!ev || ev.includes(e.ev))).map(({ s, ...e }) => e), [from, to, ev]);
const words = (page) => page.evaluate(() => { const t = window.__arena.hud.t; return { guard: t.reactGuard, dodge: t.reactDodge, parry: t.reactParry, why: t.reactWhy, parried: t.parried, noPoints: t.noPoints }; });

/** one scenario: jump to the next blow after `after`, wait until `lead` s before it, press with `press(page)`, let the blow arrive */
async function scenario(page, after0, lead, press, tag, shot, need = 'guard') {
  let blow = null, before = null, after = after0;
  for (let k = 0; k < 8; k++) {
    blow = await blowAfter(page, after);
    if (!blow) break;
    await jumpTo(page, blow.t + 0.3);
    await sleep(150);
    before = await hudNow(page);
    if ((need === 'dodge' ? before.dodge : before.guard).includes('on')) break;
    console.log(`    (${tag}: ${blow.id} at ${blow.t}: the ${need} would be refused there (Ren down or short of points): the next one)`);
    after = blow.at + 0.5; blow = null;
  }
  check(!!blow, `${tag}: the opponent charges a skill that strikes after ${after0.toFixed(1)} s that a ${need} can answer (${blow?.id} at ${blow?.t}, leaving at ${blow?.at})`);
  if (!blow) return null;
  // the zone is on the opponent's bar while it charges; the controls say what a press would do
  check(before.zone > 0 && before.zone < 60, `${tag}: the parry zone is on the opponent's charge bar (${before.zone.toFixed(1)} % of it)`);
  check(!before.zoneNow, `${tag}: and not lit while the charge is far from its end`);
  check(before.guard.includes('on') && !before.guard.includes('parry'), `${tag}: the guard control is ivory (a press is taken), not yet a parry`);
  await untilLead(page, blow.at, lead);
  const at = await page.evaluate(() => window.__arena.auto.t), t0 = await mark(page);
  await press(page);
  await sleep(120);
  const after1 = await hudNow(page), r = await lastReact(page);
  after1.floats = await floatsSince(page, t0);
  if (shot) await page.screenshot({ path: path.join(outDir, `${shot}-press.png`) });
  return { blow, before, at, t0, lead: +(blow.at - at).toFixed(3), after: after1, r };
}

try {
  const W = {};
  // ============================================================================================================================ the keyboard
  let page = await openBout(false);
  const w = await words(page);
  check(await page.evaluate(() => !!window.__arena.auto.fighters.ren.hand && !!document.querySelector('#ah-ren .ah-rx') && !document.querySelector('#ah-marek .ah-rx')), 'a bout by hand: Ren\'s card carries the two controls (the opponent\'s none)');
  const caps = await page.evaluate(() => [...document.querySelectorAll('#ah-ren .ah-rx button')].map((x) => `${x.querySelector('kbd')?.textContent}|${x.querySelector('b')?.textContent}|${x.querySelector('em')?.textContent}`));
  check(caps.length === 2 && /^K\|/.test(caps[0].toUpperCase()) && /^L\|/.test(caps[1].toUpperCase()) && /1/.test(caps[0]) && /2/.test(caps[1]), `the controls show their key, name and price: ${caps.join('  ')}`);
  await page.screenshot({ path: path.join(outDir, '0-controls.png') });
  // the two controls inside the window, clear of the opponent's card and of the bottom bar, their text whole (any window: `W` / `H`, `PAGE_LANG=fr`)
  const lay = await page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect(), hit = (x, y) => x.left < y.right - 0.5 && y.left < x.right - 0.5 && x.top < y.bottom - 0.5 && y.top < x.bottom - 0.5;
    const rx = document.querySelector('#ah-ren .ah-rx'), bs = [...document.querySelectorAll('#ah-ren .ah-rx button')], rr = r(rx);
    const others = ['#ah-marek', '#ah-bar'].map((q) => document.querySelector(q)).filter(Boolean).map(r);
    const bad = [];
    for (const b of bs) { const x = r(b); if (x.left < -0.5 || x.top < -0.5 || x.right > innerWidth + 0.5 || x.bottom > innerHeight + 0.5) bad.push('outside the window'); if (others.some((o) => hit(x, o))) bad.push('over the opponent\'s card or the bar'); if (b.scrollWidth > b.clientWidth + 1) bad.push('text cut'); if (!(x.width > 0 && x.height > 0)) bad.push('empty'); }
    if (bs.length === 2 && hit(r(bs[0]), r(bs[1]))) bad.push('the two overlap');
    return { bad, n: bs.length, size: innerWidth + 'x' + innerHeight, box: [Math.round(rr.left), Math.round(rr.top), Math.round(rr.right), Math.round(rr.bottom)].join(',') };
  });
  check(lay.n === 2 && lay.bad.length === 0, `the controls fit the ${lay.size} window (box ${lay.box}): ${lay.bad.join(', ') || 'whole, clear of the opponent and the bar'}`);

  // ---- A: a parry (K in the last 0.4 s)
  const A = await scenario(page, 5, 0.28, (p) => p.keyboard.press('k'), 'parry', '1-parry');
  if (A) {
    W.A = A;
    check(A.lead > 0.05 && A.lead < 0.4, `parry: pressed ${A.lead} s before the blow, inside the 0.4 s zone`);
    check(A.r?.ev === 'react' && A.r.how === 'guard' && A.r.parry === 1 && A.r.cost === 1, `parry: the duel took it as a parry for 1 point (${JSON.stringify(A.r)})`);
    check(A.after.floats.some((f) => f.includes(w.parry)), `parry: the word « ${w.parry} » over Ren (${A.after.floats.join(' | ')})`);
    check(A.after.guard.includes('held') && !A.after.renCharge, `parry: the guard control is held and his own charge is cut (${JSON.stringify([A.after.guard, A.after.renCharge, A.blow.at, A.at])})`);
    await sleep(Math.max(0, A.lead * 1000) + 500);
    const impact = A.blow.at, evs = await logAt(page, impact - 0.05, impact + 0.3, ['parry', 'hit', 'guarded', 'dodged']);
    check(evs.some((e) => e.ev === 'parry' && e.who === 'ren') && !evs.some((e) => e.who !== 'ren' && ['hit', 'guarded'].includes(e.ev)), 'parry: at the blow a parry, nothing lands');
    const fl = await floatsSince(page, A.t0);
    check(fl.some((f) => f.includes(w.parried)), `parry: « ${w.parried} » over the striker, left open (${fl.join(' | ')})`);
    await page.screenshot({ path: path.join(outDir, '1-parry-after.png') });
  }

  // ---- B: an early guard (K a second before the blow)
  const B = await scenario(page, (W.A?.blow.at ?? 5) + 1, 1.1, (p) => p.keyboard.press('k'), 'guard', '2-guard');
  if (B) {
    W.B = B;
    check(B.lead > 0.7, `guard: pressed ${B.lead} s before the blow, outside the zone`);
    check(B.r?.ev === 'react' && B.r.how === 'guard' && !B.r.parry, `guard: an ordinary guard, no parry (${JSON.stringify(B.r)})`);
    check(B.after.floats.some((f) => f.includes(w.guard)) && !B.after.floats.some((f) => f.includes(w.parry)), `guard: the word « ${w.guard} » over Ren`);
    await sleep(B.lead * 1000 + 500);
    const evs = await logAt(page, B.blow.at - 0.05, B.blow.at + 0.3, ['parry', 'hit', 'guarded', 'dodged']);
    check(evs.some((e) => e.who !== 'ren' && e.ev === 'guarded'), 'guard: the blow arrives guarded (half its damage)');
    check(!evs.some((e) => e.ev === 'parry'), 'guard: nothing parried, nothing opened');
  }

  // ---- C: a dodge (L, two points)
  const C = await scenario(page, (W.B?.blow.at ?? 8) + 1.5, 1.0, (p) => p.keyboard.press('l'), 'dodge', '3-dodge', 'dodge');
  if (C) {
    W.C = C;
    check(C.r?.ev === 'react' && C.r.how === 'dodge' && C.r.cost === 2, `dodge: taken for 2 points (${JSON.stringify(C.r)})`);
    check(C.after.floats.some((f) => f.includes(w.dodge)), `dodge: the word « ${w.dodge} » over Ren`);
    await sleep(C.lead * 1000 + 600);
    const evs = await logAt(page, C.blow.at - 0.05, C.blow.at + 0.3, ['parry', 'hit', 'guarded', 'dodged']);
    check(evs.some((e) => e.who !== 'ren' && e.ev === 'dodged') && !evs.some((e) => e.who !== 'ren' && e.ev === 'hit'), 'dodge: the blow dodged, nothing lands');
    const fl = await floatsSince(page, C.t0);
    check(fl.some((f) => f === w.noPoints) === false, `dodge: no refusal word (${fl.join(' | ')})`);
    await page.screenshot({ path: path.join(outDir, '3-dodge-after.png') });
  }

  // ---- D: a second press on the same attack is refused and costs nothing
  const D = await scenario(page, (W.C?.blow.at ?? 12) + 1.5, 1.3, async (p) => { await p.keyboard.press('k'); await sleep(250); await p.keyboard.press('l'); }, 'twice', '4-twice');
  if (D) {
    const rs = await page.evaluate((t0) => window.__arena.auto.result.log.filter((e) => e.t >= t0 && (e.ev === 'react' || (e.ev === 'refuse' && e.how))).map(({ s, ...e }) => e), D.blow.t);
    check(rs.filter((e) => e.ev === 'react').length === 1 && rs.some((e) => e.ev === 'refuse' && e.why === 'done' && e.how === 'dodge'), `twice: the second press refused, « done » (${JSON.stringify(rs.map((e) => [e.ev, e.how, e.why]))})`);
    const fl = await floatsSince(page, D.t0);
    check(fl.some((f) => f.includes(w.why.done)), `twice: « ${w.why.done} » over Ren (${fl.join(' | ')})`);
    const reacts = await page.evaluate(() => window.__arena.reacts.length);
    check(reacts >= 4, `the arena keeps every press (${reacts})`);
  }

  // ---- E: a press with nothing to answer: free, a signal
  {
    // a moment when the opponent charges no blow: just after the K.O.-free start, before its first skill
    await page.evaluate(() => { const A = window.__arena; A.paused = false; A.auto.seek(0.5); A.onEvents(A.auto.drain()); A.presentFighters(0); });
    await sleep(150);
    const pa0 = (await hudNow(page)).pa, t0 = await mark(page);
    await page.keyboard.press('k');
    await sleep(150);
    const r = await page.evaluate(() => window.__arena.auto.result.log.find((e) => e.ev === 'refuse' && e.how && e.t > 0.4 && e.t < 3) ?? null), h = await hudNow(page), fl = await floatsSince(page, t0);
    check(r?.ev === 'refuse' && r.how === 'guard' && r.why === 'none', `nothing to answer: refused (${JSON.stringify(r && { ev: r.ev, why: r.why, t: r.t })})`);
    check(fl.some((f) => f.includes(w.why.none)) && h.pa === pa0, `nothing to answer: « ${w.why.none} » over Ren, the points as they were (${pa0} → ${h.pa}; ${fl.join(' | ')})`);
  }

  // ---- F: the rival answers Ren's skills (PQ-12, journal Passe CC26), each answer watched at its moment on the arena's own page (Ren's skills by the plan there): Vessa's dodge and Orla's parry, their habits,
  // on two duels where they come (`duelseed`; journal Passe JR3: the bout by hand and the page's own duel no longer held one for sure)
  {
    const rivalAt = async (p2, how, parry) => {
      const r = await p2.evaluate(([how, parry]) => {
        const A = window.__arena, hit = () => A.auto.result.log.find((e) => e.ev === 'react' && e.who !== 'ren' && e.how === how && (!parry || e.parry) && e.at > A.auto.t + 0.2);
        for (let k = 0; k < 300 && !hit() && !A.auto.over; k++) {
          A.paused = false;
          if (!(A.auto.fighters.ren.hand && A.press(k % 4, true)) || !hit()) { A.auto.seek(A.auto.t + 0.9); A.onEvents(A.auto.drain()); }
        }
        const e = hit(); return e ? { t: e.t, at: e.at, how: e.how, parry: !!e.parry, cost: e.cost, act: e.act, who: e.who } : null;
      }, [how, parry]);
      const name = parry ? 'parry' : how;
      check(!!r, `the opponent answers a skill of Ren's by a ${name} (${JSON.stringify(r)})`);
      if (!r) return;
      const t0 = await mark(p2);
      await jumpTo(p2, r.t - 0.15);
      await p2.waitForFunction((x) => window.__arena.auto.t >= x + 0.12, { polling: 'raf', timeout: 60000 }, r.t);
      await p2.evaluate(() => { window.__arena.paused = true; });
      const word = how === 'dodge' ? w.dodge : parry ? w.parry : w.guard;
      const where = await p2.evaluate((word) => { const e = [...document.querySelectorAll('#ah-dmg > *')].reverse().find((n) => n.textContent.includes(word)); if (!e) return null; const b = e.getBoundingClientRect(); return { x: +((b.left + b.right) / 2 / innerWidth).toFixed(2), text: e.textContent }; }, word);
      check(!!where && where.x > 0.5, `the opponent's ${name} at ${r.t} s: « ${word} » over them with what it cost (${JSON.stringify(where)}; ${(await floatsSince(p2, t0)).join(' | ')})`);
      await p2.screenshot({ path: path.join(outDir, `6-rival-${name}.png`) });
      await sleep(200);
      await p2.evaluate(() => { window.__arena.paused = false; });
      await sleep(Math.max(0, (r.at - r.t) * 1000) + 300);
      const evs = await logAt(p2, r.at - 0.05, r.at + 0.3, ['parry', 'hit', 'guarded', 'dodged']);
      check(evs.some((e) => e.ev === (how === 'dodge' ? 'dodged' : parry ? 'parry' : 'guarded')), `the opponent's ${name}: at the blow, ${evs.map((e) => e.who + ' ' + e.ev).join(', ')}`);
      await p2.screenshot({ path: path.join(outDir, `6-rival-${name}-after.png`) });
    };
    let p2 = await newPage(false);
    await p2.goto(`${BASE}?scene=arena&foe=vessa&duelseed=1&${q}`, { waitUntil: 'load', timeout: 600000 });
    await p2.waitForFunction('window.__ready === true && window.__arena?.auto', { timeout: 600000 });
    await sleep(600);
    await rivalAt(p2, 'dodge', false);
    await p2.close();
    p2 = await newPage(false);
    await p2.goto(`${BASE}?scene=arena&foe=orla&duelseed=16&${q}`, { waitUntil: 'load', timeout: 600000 });
    await p2.waitForFunction('window.__ready === true && window.__arena?.auto', { timeout: 600000 });
    await sleep(600);
    await rivalAt(p2, 'guard', true);
    await p2.close();
  }

  // ---- Node plays the same presses
  const mine = await page.evaluate(() => ({ presses: window.__arena.presses, reacts: window.__arena.reacts, log: window.__arena.auto.result.log.map(({ s, ...e }) => e), hp: window.__arena.auto.result.hp }));
  const G = await server.ssrLoadModule('/src/simulation/index.ts'), AM = await server.ssrLoadModule('/src/combat/autoMatch.ts'), AU = await server.ssrLoadModule('/src/combat/auto.ts');
  const st = G.namedState('v2-day2-afternoon'), bout = AM.autoBoutOf(st, 'bout');
  const node = AU.autoDuel(bout.ren, bout.foe, bout.seed, { log: true, trace: true, commands: mine.presses, reactions: mine.reacts });
  const nlog = node.log.map(({ s, ...e }) => e);
  check(mine.reacts.length >= 5 && nlog.length === mine.log.length && JSON.stringify(nlog) === JSON.stringify(mine.log), `Node plays the same duel from the same presses: ${nlog.length} lines against ${mine.log.length}, ${mine.reacts.length} reactions, ${mine.presses.length} skill presses`);
  await page.close();

  // ============================================================================================================================ the fake pad
  page = await openBout(true);
  check(await page.evaluate(() => !!window.__pad), 'the pad layer is up');
  const padPress = (i) => async (p) => { await p.evaluate((i) => window.__padSet(i, true), i); await sleep(110); await p.evaluate((i) => window.__padSet(i, false), i); };
  const P1 = await scenario(page, 5, 0.3, padPress(1), 'pad B', '5-pad-b');
  if (P1) {
    check(P1.r?.ev === 'react' && P1.r.how === 'guard' && P1.r.parry === 1, `pad B: a guard, in the zone a parry (${JSON.stringify(P1.r)})`);
    const kbd = await page.evaluate(() => [...document.querySelectorAll('#ah-ren .ah-rx kbd')].map((k) => k.textContent + '|' + (k.innerHTML.includes('svg') ? 'svg' : '')));
    check(kbd.length === 2 && !/^[KL]\|/i.test(kbd[0]), `the controls' caps show the pad's buttons (${kbd.join(', ')})`);
  }
  const P2 = await scenario(page, (P1?.blow.at ?? 5) + 1.5, 1.0, padPress(0), 'pad A', '6-pad-a');
  if (P2) check(P2.r?.ev === 'react' && P2.r.how === 'dodge' && P2.r.cost === 2, `pad A: a dodge for 2 points (${JSON.stringify(P2.r)})`);
  const P3 = await scenario(page, (P2?.blow.at ?? 9) + 1.5, 0.3, padPress(6), 'pad LT', null);
  if (P3) check(P3.r?.ev === 'react' && P3.r.how === 'guard' && P3.r.parry === 1, `pad LT: the guard too (${JSON.stringify(P3.r)})`);
  // the pad's B and A skip nothing and leave no bout: the bout runs
  check(await page.evaluate(() => !window.__outcome && !window.__arena.skipFade && !window.__arena.paused), 'no pad press skipped or left the bout');
  await page.close();
} finally { await b.close(); await server.close(); }
console.log(fails ? `${fails} check(s) failed` : 'all checks passed');
process.exit(fails ? 1 : 0);
