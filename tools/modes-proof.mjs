// The hand alone in a browser (the operator's PQ-9, journal Passe CC11; it replaces the proof of the two combat modes of journal Passes CM1, CM2, SO2, RT2): the player has no
// automatic mode, no plan, no « let the computer fight » box and no « Skip » any more. A version 2 game's bout of the first afternoon and Orla's challenge, through the page's interface:
//   - the skills page (K): four places in a row, each with its key, no mode switch, no condition, no computer; a place taken out stays free on the screen (the game keeps its skill) and Esc
//     keeps it; a skill that replaces another takes its place; Space works on a square (CM-01); the hand's line says that each skill is launched by its key;
//   - an older save that held the auto mode, a tactic and plans: ignored, the same fight by hand;
//   - the sheets and the arena's gate: nothing of the computer; « leaving the bout counts as a defeat » said (CM-13);
//   - the fight: Ren is a hand fighter, the bar shows four keys with their prices and no condition, no « Skip » control, the keys launch the skill (a press while paused too, CM-10), the pause
//     menu has Resume, the settings and « Give up » (asked first, « No » in focus) and no « Skip the bout », the dodge's key skips nothing; giving up is a defeat the game applies;
//   - a bout left before its end (the page reloaded) is LOST, never wounding (CM-13).
//   node tools/modes-proof.mjs <outDir>   (DEV server: named states; BASE_URL, CHROME_PATH as play-flow; PAGE_LANG=fr, REDUCED=1, MOTION=reduce)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const puppeteer = createRequire(import.meta.url)('puppeteer-core');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173/', LANG = process.env.PAGE_LANG || 'en', outDir = process.argv[2];
if (!outDir) throw new Error('usage: node tools/modes-proof.mjs <outDir>');
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const check = (ok, what) => { console.log(`${ok ? 'OK ' : 'KO '} ${what}`); if (!ok) fails++; };
const gl = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ').filter(Boolean) : ['--use-gl=angle', '--use-angle=d3d11'];
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: [...gl, '--ignore-gpu-blocklist', '--no-sandbox', '--hide-scrollbars'], protocolTimeout: 600000 });
const q = `vis=0&tutorial=0&lang=${LANG}${process.env.REDUCED ? '&reduced=1' : ''}`;
async function newPage() {
  const page = await b.newPage();
  await page.evaluateOnNewDocument(() => Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => [] }));
  if (process.env.MOTION === 'reduce') await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 1600, height: 900 });
  page.on('pageerror', (e) => { fails++; console.log('KO  page error:', e.message); });
  return page;
}
const ready = async (page) => { await page.waitForFunction('window.__ready === true || window.__error', { timeout: 600000 }); await page.waitForFunction('window.__ui || window.__arena', { timeout: 600000 }); await sleep(1500); };
const key = async (page, k, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await sleep(130); } };
try {
  // ---- the skills page on the training ground (a square)
  let page = await newPage();
  await page.goto(`${BASE}?play=1&noreload=1&state=v2-training-morning&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
  await page.evaluate(() => { Object.assign(window.__game.state().v2.kit.levels, { k_cry: 1, k_iron: 1, k_feint: 1, m_ironfall: 1, t3: 1 }); window.__ui.openSkills(false); });
  await sleep(800);
  const slots = () => page.evaluate(() => [...document.querySelectorAll('.pm-skills .sk-slot')].map((x) => (x.classList.contains('free') ? '·' : x.querySelector('.sk-main b')?.textContent)));
  const kit = () => page.evaluate(() => window.__game.state().v2.kit);
  const s0 = await slots();
  const filled = (a) => a.filter((x) => x !== '·').length;
  check(s0.length === 6 && filled(s0) === 4 && s0[3] === '·' && s0[4] === '·' && s0[5] !== '·', `K opens six places in a row of cards (four of techniques, the super, the ultimate; the start kit holds three techniques and the Thrust): ${s0.join(', ')}`);
  const nothing = () => page.evaluate(() => !document.querySelector('.pm-skills .sk-modebox, .pm-skills .sk-mode, .pm-skills [data-fk="mode"], .pm-skills .sk-hand, .pm-skills .sk-conds, .pm-skills .sk-slot .chip, .pm-skills .sk-slot .cond'));
  check(await page.evaluate(() => !!document.querySelector('.pm-skills.pm-solo') && document.querySelectorAll('.pm-skills .sk-tile').length >= 5 && !!document.querySelector('.pm-skills .sk-filters')) && await nothing(), 'the page is the mock-up\'s: the whole width, the catalogue of tiles, the filters, no mode, no condition, no computer');
  check(await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot .n kbd').length === 6), 'the six places show their key');
  check(await page.evaluate(() => /launch each skill yourself|vous lancez vous-même chaque compétence/.test(document.querySelector('.pm-skills .sk-modeline')?.textContent ?? '')), 'the hand\'s line says that each skill is launched by its key');
  check(!('mode' in (await kit())) && !('tactic' in (await kit())) && !('plans' in (await kit())), 'a new game\'s kit holds no mode, no tactic, no plan');
  await page.screenshot({ path: path.join(outDir, '1-skills-hand.png') });
  // Space on a place takes its skill out of the kit (the techniques close up); a technique brought into a free place; a fifth asks which place it replaces (KT-1)
  await page.focus('[data-fk="slot:0"]');
  const k0 = (await kit()).loadout.length;
  await key(page, ' ');
  const s1 = await slots();
  check((await kit()).loadout.length === k0 - 1 && filled(s1) === 3, `Space on a place takes its skill out of the kit (${s1.join(', ')}): the game now holds ${(await kit()).loadout.length}`);
  await page.evaluate(() => document.querySelector('[data-fk="tile:k_cry"]')?.focus()); await key(page, ' ');
  await page.evaluate(() => document.querySelector('[data-fk="tile:k_iron"]')?.focus()); await key(page, ' ');
  const s2 = await slots();
  check(filled(s2) === 5 && s2[3] !== '·', `two techniques fill the free places up to four (and the Thrust): ${s2.join(', ')}`);
  await page.evaluate(() => document.querySelector('[data-fk="tile:k_feint"]')?.focus()); await key(page, ' ');
  check(await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot.armed').length === 4), 'a fifth technique asks which place it replaces (the four techniques armed)');
  await key(page, 'Escape');
  check(await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot.armed').length === 0 && !!document.querySelector('.pm-skills')), 'Esc cancels the choice, the page stays open');
  await page.evaluate(() => document.querySelector('[data-fk="tile:k_feint"]')?.focus()); await key(page, ' '); await page.focus('[data-fk="slot:1"]'); await key(page, ' ');
  check(await page.evaluate(() => !!document.querySelector('.pm-skills [data-skill="k_feint"]')) && (await kit()).loadout.length === 5, 'a place chosen, the fifth technique takes its place; the kit holds four techniques and the Thrust');
  // the super and the ultimate have their own place: a second ultimate takes the Thrust's place, never a technique's
  await page.evaluate(() => document.querySelector('[data-fk="tile:m_ironfall"]')?.focus()); await key(page, ' ');
  const s3 = await slots();
  check(filled(s3) === 5 && s3[5] !== '·' && (await kit()).loadout.includes('m_ironfall') && !(await kit()).loadout.includes('t4'), `the ultimate's own place takes the new ultimate: ${s3.join(', ')}`);
  await page.evaluate(() => document.querySelector('[data-fk="tile:t3"]')?.focus()); await key(page, ' ');
  const s4 = await slots();
  check(filled(s4) === 6 && s4[4] !== '·', `a super lands in the fifth place: ${s4.join(', ')}`);
  await page.screenshot({ path: path.join(outDir, '1b-skills-six.png') });
  await page.close();

  // ---- a bout of the tournament, whatever an older save holds (an auto mode, a tactic, a plan kept for the rival): by hand, the same duel
  for (const old of [false, true]) {
    const tag = `tournament${old ? ', an older save\'s mode and plans' : ''}`;
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    await page.evaluate((o) => { if (o) Object.assign(window.__game.state().v2.kit, { mode: 'auto', tactic: { t1: 'never' }, plans: { marek: { tactic: { t4: 'open' } } } }); window.__ui.openMatchSheet(); }, old);
    await sleep(800);
    check(await nothing(), `${tag}: the match sheet offers nothing of the computer, no condition`);
    const sheet = await page.evaluate(() => ({ caps: document.querySelectorAll('.pm-skills .sk-slot .n kbd').length, text: document.querySelector('.pm-skills')?.textContent ?? '', crit: [...document.querySelectorAll('.pm-skills tr, .pm-skills .pm-row')].some((r) => /Critical hit chance|Chance de coup critique/.test(r.textContent)) }));
    check(sheet.caps === 6, `${tag}: the six places show their key`);
    check(sheet.crit || /Critical hit chance|Chance de coup critique/.test(sheet.text), `${tag}: the sheet's table says each fighter's chance of a critical hit`);
    check(!/heavy blow|coup puissant/i.test(sheet.text), `${tag}: no heavy blow on the sheet`);
    await page.screenshot({ path: path.join(outDir, `2-sheet-tournament${old ? '-old' : ''}.png`) });
    await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    check(/scene=arena/.test(to ?? ''), `${tag}: Enter on the sheet enters the arena: ${to}`);
    await page.goto(new URL(to, `${BASE}`).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const gate = await page.evaluate(() => document.querySelector('.pm-overlay')?.textContent ?? '');
    check(/defeat|défaite/.test(gate) && !/computer|ordinateur|Manual|Manuel/.test(gate), `${tag}: the gate says nothing of the computer, and that leaving the bout is a defeat`);
    await key(page, 'Enter');
    await sleep(600);
    await fightChecks(page, tag, outDir);
    await page.close();
  }

  // ---- a challenge in town: by hand as well (the sheet before the sand has no box for the computer)
  {
    const tag = 'challenge';
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-training-morning&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    const ran = await page.evaluate(async () => {
      const t = await window.__ui.run({ type: 'talk', who: 'orla' }), c = await window.__ui.run({ type: 'challenge', who: 'orla', stake: 'coins' });
      return { t: t.ok, c: c.ok, reason: c.reason };
    });
    check(ran.t && ran.c, `${tag}: Orla's challenge put (${ran.reason ?? 'ok'})`);
    await page.evaluate(() => { window.__ui.openHere(); const b = [...document.querySelectorAll('.pm-talk .pm-btn.primary')].find((x) => /sand|sable/.test(x.textContent)); b?.click(); });
    await sleep(800);
    check(await nothing(), `${tag}: the sheet offers no box « Let the computer fight this one », no condition`);
    check(await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot .n kbd').length === 6), `${tag}: the places show their key`);
    await page.screenshot({ path: path.join(outDir, '3-sheet-challenge.png') });
    await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    check(/scene=arena/.test(to ?? '') && /challenge=1/.test(to ?? ''), `${tag}: Enter on the sheet enters the sand: ${to}`);
    await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const gate = await page.evaluate(() => document.querySelector('.pm-overlay')?.textContent ?? '');
    check(/defeat|défaite/.test(gate) && !/computer fights|ordinateur/.test(gate), `${tag}: the gate says nothing of the computer, and that leaving the bout is a defeat`);
    await key(page, 'Enter');
    await sleep(600);
    await fightChecks(page, tag, outDir);
    await page.close();
  }

  // ---- a bout left before its end is lost (CM-13): the page reloaded to the town
  {
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    await page.evaluate(() => window.__ui.openMatchSheet());
    await sleep(500); await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await key(page, 'Enter'); await sleep(3000);
    await page.goto(`${BASE}?play=1&noreload=1&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const st = await page.evaluate(() => window.__game.state());
    const m = st.tournament.matches.find((x) => x.day === 2 && (x.a === 'player' || x.b === 'player'));
    check(!!m && m.winner && m.winner !== 'player' && !st.v2.$pending, `the bout left is lost (${m?.winner}), nothing pending`);
    check(!JSON.stringify(st.player).includes('wound'), 'a left bout never wounds');
    await page.close();
  }
} finally { await b.close(); }
console.log(fails ? `${fails} check(s) failed` : 'all checks passed');
process.exit(fails ? 1 : 0);

/** a fight in the arena, from its first instant: Ren is a hand fighter, the bar with four keys and their prices, the key 1, the press, the pause, giving up, the result the game applies */
async function fightChecks(page, tag, outDir) {
  const a = await page.evaluate(() => ({ hand: !!window.__arena.auto.fighters.ren.hand, hudHand: document.querySelector('#arena-hud')?.classList.contains('hand') ?? false, caps: document.querySelectorAll('#ah-bar .ah-b.slot .ord kbd').length, prices: document.querySelectorAll('#ah-bar .ah-b.slot .price').length, conds: document.querySelectorAll('#ah-bar .ah-b.slot .cond').length, skip: !!document.querySelector('#ah-bar .ah-b.ctl[data-act="skip"]'), badge: !!document.querySelector('#ah-bar .ah-mode'), pending: window.__game.state().v2.$pending?.outcome?.winner ?? null, tactic: window.__arena.auto.fighters.ren.tactic ?? null }));
  check(a.hand && a.hudHand, `${tag}: Ren is a hand fighter, the bar in its hand form`);
  check(a.caps === 4 && a.prices === 4 && a.conds === 0 && a.tactic === null, `${tag}: the bar shows the four keys with their prices, no condition, no plan`);
  check(!a.skip && !a.badge, `${tag}: no « Skip » control and no badge of a mode on the bar`);
  check(a.pending === 'opponent', `${tag}: the result written when the fight starts is a defeat (CM-13)`);
  const ranks = await page.evaluate(() => [...document.querySelectorAll('#ah-bar .ah-b.slot')].map((b) => ({ id: b.dataset.slot, cls: [...b.classList].filter((c) => c.startsWith('rk-')).join(), tab: b.querySelector('.rk')?.textContent ?? '' })));
  check(ranks.every((r) => (r.cls === '') === (r.tab === '')) && ranks.some((r) => r.cls !== ''), `${tag}: a skill of rank stands out (${ranks.filter((r) => r.cls).map((r) => `${r.id} ${r.cls} « ${r.tab} »`).join(', ') || 'none brought'})`);
  await sleep(4000);
  const n0 = await page.evaluate(() => window.__arena.presses.length);
  await key(page, '1');
  const n1 = await page.evaluate(() => window.__arena.presses.length);
  check(n1 === n0 + 1, `${tag}: the key 1 is a press`);
  const first = await page.evaluate(() => window.__arena.auto.fighters.ren.skills[0].id);
  await sleep(5000);
  const launched = await page.evaluate((id) => window.__arena.auto.result.log.some((e) => e.who === 'ren' && e.ev === 'charge' && e.act === id), first);
  check(launched, `${tag}: the skill pressed leaves`);
  // a press while the bout is paused is taken too (CM-10); the second skill has its price: the bout runs until the points can pay it, then the pause
  const second = await page.evaluate(() => window.__arena.auto.fighters.ren.skills[1].id);
  for (let i = 0; i < 60 && await page.evaluate((id) => window.__arena.auto.cannotPay(id), second); i++) await sleep(1000);
  await page.evaluate(() => { window.__arena.paused = true; });
  await key(page, '2');
  check(await page.evaluate(() => window.__arena.presses.length === 2), `${tag}: a press in the pause is taken (the tactical pause)`);
  await page.evaluate(() => { window.__arena.paused = false; });
  await page.screenshot({ path: path.join(outDir, `4-arena-${tag.replace(/\W+/g, '-')}.png`) });
  // no key skips: the dodge's key leaves the bout running
  await key(page, 'l');
  check(await page.evaluate(() => !window.__outcome && !window.__arena.skipFade && !window.__arena.paused), `${tag}: the dodge's key skips nothing`);
  // the pause's menu: resume, the settings, give up; no « Skip the bout »; the bar's controls never offer it (a call of the arena to it is refused for a hand fighter)
  await page.evaluate(() => { window.__arena.action('pause', true); });
  await sleep(500);
  const menu = await page.evaluate(() => [...document.querySelectorAll('#ah-pause [data-p]')].map((x) => x.dataset.p));
  check(menu.includes('resume') && menu.includes('giveup') && menu.includes('settings') && !menu.includes('skip'), `${tag}: the pause offers Resume, the settings and Give up, no Skip: ${menu.join(', ')}`);
  await page.evaluate(() => { window.__arena.action('skip', true, 'hud'); window.__arena.action('confirmSkip', true, 'hud'); });
  check(await page.evaluate(() => !window.__outcome && !window.__arena.skipFade), `${tag}: a call to skip changes nothing in a fight by hand`);
  await page.click('#ah-pause [data-p="giveup"]');
  await sleep(500);
  check(await page.evaluate(() => document.activeElement?.dataset?.p === 'no'), `${tag}: giving up asks first, « No » in focus`);
  await page.click('#ah-pause [data-p="yes"]');
  await page.waitForFunction(() => window.__outcome, { timeout: 120000 }).catch(() => null);
  await sleep(800);
  const done = await page.evaluate(() => ({ outcome: window.__outcome ?? null, pending: window.__game.state().v2.$pending ?? null }));
  check(!!done.outcome && done.outcome.winner === 'opponent' && done.pending === null, `${tag}: giving up is a defeat (${done.outcome?.winner}), the game applies it, the pending defeat is gone`);
}
