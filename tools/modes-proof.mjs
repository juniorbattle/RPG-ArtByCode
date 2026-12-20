// The two combat modes in a browser (journal Passes CM1, CM2; the operator's CM-07 to CM-14, the sheet https://claude.ai/artifact/KKxYTXc7z2Tvm1rhwYwC6J), as the hand by default of journal Passe SO2 made them (MS-1: a new game starts in MANUAL; MS-2:
// a bout of the tournament is always by hand) and the operator's AU-1 « B · Caché tant qu’il n’est pas utile » of journal Passe RT2 hid the computer: a version 2 game's bout of the first afternoon in either kit mode, and Orla's challenge in each, through the page's interface:
//   - the skills page (K): four places in a row, no mode switch (a game left to the computer offers « Take back the hand »), the catalogue; a place taken out stays free on the screen
//     (the game keeps its skill) and Esc keeps it; a skill that replaces another takes its place; Space works on a square (the training ground: the squares' talk key no longer eats it, CM-01);
//   - the sheets and the arena's gate: nothing of the computer on a bout of the tournament; on a challenge's sheet the box « Let the computer fight this one », its gate saying who
//     fights only when it is the computer; « leaving the bout counts as a defeat » said (CM-13);
//   - by the computer: the keys 1 to 4 do nothing, the bar shows each skill's condition and no key; by hand: the keys launch the skill (a press while paused too, CM-10), the ready one
//     is ringed, « Skip » finishes the fight; the duel's result is the page's own and the game applies it;
//   - a bout left before its end (the page reloaded) is LOST in both modes, never wounding (CM-13).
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
const ready = async (page) => { await page.waitForFunction('window.__ready === true || window.__error', { timeout: 600000 }); await sleep(1500); };
const key = async (page, k, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await sleep(130); } };
try {
  // ---- the skills page on the training ground (a square) and on the match sheet
  let page = await newPage();
  await page.goto(`${BASE}?play=1&noreload=1&state=v2-training-morning&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
  await ready(page);
  await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
  await page.evaluate(() => { Object.assign(window.__game.state().v2.kit.levels, { k_cry: 1, k_iron: 1, k_feint: 1, m_ironfall: 1, t3: 1 }); window.__ui.openSkills(false); });
  await sleep(800);
  const slots = () => page.evaluate(() => [...document.querySelectorAll('.pm-skills .sk-slot')].map((x) => (x.classList.contains('free') ? '·' : x.querySelector('.sk-main b')?.textContent)));
  const kit = () => page.evaluate(() => window.__game.state().v2.kit);
  const s0 = await slots();
  check(s0.length === 4 && s0.every((x) => x !== '·'), `K opens four places in a row of cards: ${s0.join(', ')}`);
  const noSwitch = () => page.evaluate(() => !document.querySelector('.pm-skills .sk-modebox, .pm-skills .sk-mode, .pm-skills [data-fk="mode"]'));
  check(await page.evaluate(() => !!document.querySelector('.pm-skills.pm-solo') && document.querySelectorAll('.pm-skills .sk-tile').length >= 5 && !!document.querySelector('.pm-skills .sk-filters')) && await noSwitch(), 'the page is the mock-up\'s: the whole width, the catalogue of tiles, the filters, no mode switch (AU-1)');
  await page.screenshot({ path: path.join(outDir, '1-skills-manual.png') });
  // Space on a place (on a square: CM-01): the place is free on the screen, the game keeps its skill; Esc keeps it, the page stays open
  await page.focus('[data-fk="slot:0"]');
  const k0 = (await kit()).loadout.join();
  await key(page, ' ');
  const s1 = await slots();
  check(s1[0] === '·' && (await kit()).loadout.join() === k0, `Space on a square takes a place out: free on the screen (${s1.join(', ')}), the game keeps its skill`);
  await key(page, 'Escape');
  check((await slots())[0] !== '·' && (await page.evaluate(() => !!document.querySelector('.pm-skills'))), 'Esc keeps the skill and the page stays open');
  // a skill that replaces another: a place freed, a tile placed in it (the order kept: the newcomer in the leaver's place)
  await page.focus('[data-fk="slot:1"]'); await key(page, ' ');
  const before = (await slots())[1];
  await page.evaluate(() => document.querySelector('[data-fk="tile:k_cry"]')?.focus());
  await key(page, ' ');
  const s2 = await slots();
  check(s2[1] !== before && s2.includes(await page.evaluate(() => document.querySelector('.pm-skills .sk-slot:nth-child(2) .sk-main b')?.textContent)) && (await kit()).loadout.length === 4, `a skill replaces another in its place: ${s2.join(', ')}`);
  // one ultimate at most, said short on the tile (journal Passe PV5: a long line made its row taller and one row only held), in full in that tile's detail, and refused with its reason
  const ult = await page.evaluate(() => [...document.querySelectorAll('.pm-skills .sk-tile.warn')].map((x) => { x.focus(); return [x.querySelector('.st').textContent, document.querySelector('.pm-skills .pm-detail .sk-why')?.textContent ?? '']; }));
  check(ult.length >= 1 && ult[0][0].length < 24 && /\d/.test(ult[0][1]), `a skill that cannot come says why before any click: « ${ult[0]?.[0]} » on the tile, « ${ult[0]?.[1]} » in its detail`);
  // ---- a game left to the computer (the box of a challenge's sheet, or a save from before): its conditions shown, and the way back to the hand
  // (the page opened again: no message of what was just done takes the mode's line's place)
  check((await kit()).mode === 'manual' && await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot .n kbd').length === 4), 'a new game starts in manual: the four places show their key');
  await page.evaluate(() => window.__ui.openSkills(false)); await sleep(400);
  await page.evaluate(() => { window.__game.act({ type: 'setMode', mode: 'auto' }); window.__ui.openSkills(false); }); await sleep(800);
  check((await kit()).mode === undefined && await page.evaluate(() => document.querySelectorAll('.pm-skills .sk-slot .chip').length === 4 && document.querySelectorAll('.pm-skills .sk-slot .n kbd').length === 0 && !!document.querySelector('.pm-skills .sk-hand[data-fk="mode"]')), 'left to the computer: the four places show their condition, « Take back the hand » is there');
  check(await page.evaluate(() => /outside the tournament|hors tournoi/.test(document.querySelector('.pm-skills .sk-modeline')?.textContent ?? '')), 'the line says that the computer fights the fights outside the tournament');
  await page.screenshot({ path: path.join(outDir, '2-skills-auto.png') });
  await page.evaluate(() => document.querySelector('.pm-skills [data-fk="mode"]')?.focus());
  await key(page, ' ');
  check((await kit()).mode === 'manual' && await noSwitch(), 'Space takes the hand back, and the line leaves');
  await page.close();

  // ---- a bout of the tournament: always by hand, whatever the kit's mode (MS-2 « B · L’auto permis seulement hors tournoi (défis, vols, événements) ; les combats du tournoi à la main »)
  for (const kitMode of ['auto', 'manual']) {
    const mode = 'manual', tag = `tournament, kit ${kitMode}`;
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    await page.evaluate((m) => { window.__game.act({ type: 'setMode', mode: m }); window.__ui.openMatchSheet(); }, kitMode);
    await sleep(800);
    check(await page.evaluate(() => !document.querySelector('.pm-skills .sk-modebox, .pm-skills [data-fk="mode"]')), `${tag}: the match sheet offers nothing of the computer`);
    const sheet = await page.evaluate(() => ({ caps: document.querySelectorAll('.pm-skills .sk-slot .n kbd').length, chips: document.querySelectorAll('.pm-skills .sk-slot .chip').length, text: document.querySelector('.pm-skills')?.textContent ?? '' }));
    check(sheet.caps === 4 && sheet.chips === 0, `${tag}: the places show their key and no condition`);
    check(/always fought by hand|toujours à la main/.test(sheet.text), `${tag}: the sheet says that a bout of the tournament is always fought by hand`);
    check(/rehearsal plays your plan, not your hand|répétition joue votre plan, pas votre main/.test(sheet.text) || !/rehearsal|répétition/i.test(sheet.text), `${tag}: the sheet says the rehearsal plays the plan (when a rehearsal is on it)`);
    await page.screenshot({ path: path.join(outDir, `3-sheet-tournament-${kitMode}.png`) });
    await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    check(/scene=arena/.test(to ?? ''), `${tag}: Enter on the sheet enters the arena: ${to}`);
    await page.goto(new URL(to, `${BASE}`).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const gate = await page.evaluate(() => document.querySelector('.pm-overlay')?.textContent ?? '');
    check(/defeat|défaite/.test(gate) && !/computer|ordinateur|Manual|Manuel/.test(gate), `${tag}: the gate says nothing of the computer, and that leaving the bout is a defeat`);
    await key(page, 'Enter');
    await sleep(600);
    await fightChecks(page, mode, tag, outDir);
    await page.close();
  }

  // ---- a challenge in town: the mode applies (auto: the plan launches the skills, the keys do nothing; manual: the hand), the kit's mode set on the page
  for (const mode of ['auto', 'manual']) {
    const tag = `challenge, ${mode}`;
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-training-morning&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    const ran = await page.evaluate(async (m) => {
      const a = await window.__ui.run({ type: 'setMode', mode: m }), t = await window.__ui.run({ type: 'talk', who: 'orla' }), c = await window.__ui.run({ type: 'challenge', who: 'orla', stake: 'coins' });
      return { a: a.ok, t: t.ok, c: c.ok, reason: c.reason };
    }, mode);
    check(ran.a && ran.t && ran.c, `${tag}: Orla's challenge put (${ran.reason ?? 'ok'})`);
    await page.evaluate(() => { window.__ui.openHere(); const b = [...document.querySelectorAll('.pm-talk .pm-btn.primary')].find((x) => /sand|sable/.test(x.textContent)); b?.click(); });
    await sleep(800);
    const box = () => page.evaluate(() => { const b = document.querySelector('.pm-skills .sk-hand[role="checkbox"][data-fk="mode"]'); return b ? { on: b.getAttribute('aria-checked'), off: b.disabled, text: b.textContent } : null; });
    const read = () => page.evaluate(() => ({ caps: document.querySelectorAll('.pm-skills .sk-slot .n kbd').length, chips: document.querySelectorAll('.pm-skills .sk-slot .chip').length }));
    const sheet = await read(), b0 = await box();
    check(!!b0 && b0.on === String(mode === 'auto') && !b0.off && /computer|ordinateur/.test(b0.text), `${tag}: the sheet's box « Let the computer fight this one » says the choice and can be moved`);
    // the box moves and moves back
    await page.evaluate(() => document.querySelector('.pm-skills [data-fk="mode"]')?.focus());
    await key(page, ' ');
    const flipped = await read(), b1 = await box();
    check(b1?.on === String(mode !== 'auto') && (mode === 'auto' ? flipped.caps === 4 : flipped.chips === 4), `${tag}: Space on the box changes who fights and the places`);
    await key(page, ' ');
    check((await box())?.on === String(mode === 'auto') && (await kit()).mode === (mode === 'manual' ? 'manual' : undefined), `${tag}: and back`);
    check(mode === 'manual' ? sheet.caps === 4 && sheet.chips === 0 : sheet.caps === 0 && sheet.chips === 4, `${tag}: the places show ${mode === 'manual' ? 'their key and no condition' : 'their condition and no key'}`);
    await page.screenshot({ path: path.join(outDir, `5-sheet-${tag.replace(/\W+/g, '-')}.png`) });
    await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    check(/scene=arena/.test(to ?? '') && /challenge=1/.test(to ?? ''), `${tag}: Enter on the sheet enters the sand: ${to}`);
    await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const gate = await page.evaluate(() => document.querySelector('.pm-overlay')?.textContent ?? '');
    check(/defeat|défaite/.test(gate) && /computer fights|ordinateur/.test(gate) === (mode === 'auto'), `${tag}: the gate says who fights only when it is the computer, and that leaving the bout is a defeat`);
    await key(page, 'Enter');
    await sleep(600);
    await fightChecks(page, mode, tag, outDir);
    await page.close();
  }

  // ---- a bout left before its end is lost, in both modes (CM-13): the tournament's bout (by hand, the kit in either mode)
  for (const mode of ['auto', 'manual']) {
    page = await newPage();
    await page.goto(`${BASE}?play=1&noreload=1&state=v2-day2-afternoon&name=Ren&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await page.evaluate(() => document.querySelector('.pm-overlay .pm-btn')?.click());
    await page.evaluate((m) => { window.__game.act({ type: 'setMode', mode: m }); window.__ui.openMatchSheet(); }, mode);
    await sleep(500); await key(page, 'Enter');
    const to = await page.evaluate(() => window.__go);
    await page.goto(new URL(to, BASE).href, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    await key(page, 'Enter'); await sleep(3000);
    // the page is left (reloaded to the town) before the K.O.
    await page.goto(`${BASE}?play=1&noreload=1&${q}`, { waitUntil: 'load', timeout: 600000 });
    await ready(page);
    const st = await page.evaluate(() => window.__game.state());
    const m = st.tournament.matches.find((x) => x.day === 2 && (x.a === 'player' || x.b === 'player'));
    check(!!m && m.winner && m.winner !== 'player' && !st.v2.$pending, `kit ${mode}: the bout left is lost (${m?.winner}), nothing pending`);
    check(!JSON.stringify(st.player).includes('wound'), `kit ${mode}: a left bout never wounds`);
    await page.close();
  }
} finally { await b.close(); }
console.log(fails ? `${fails} check(s) failed` : 'all checks passed');
process.exit(fails ? 1 : 0);

/** a fight in the arena, from its first instant: Ren is a hand fighter or the plan's (`mode`), the bar in its form, the key 1, the press, the pause, « Skip », the result the game applies */
async function fightChecks(page, mode, tag, outDir) {
  const a = await page.evaluate(() => ({ hand: !!window.__arena.auto.fighters.ren.hand, hudHand: document.querySelector('#arena-hud')?.classList.contains('hand') ?? false, caps: document.querySelectorAll('#ah-bar .ah-b.slot .ord kbd').length, conds: document.querySelectorAll('#ah-bar .ah-b.slot .cond').length, pending: window.__game.state().v2.$pending?.outcome?.winner ?? null }));
  check(a.hand === (mode === 'manual') && a.hudHand === (mode === 'manual'), `${tag}: Ren is ${mode === 'manual' ? 'a hand fighter, the bar in its manual form' : 'the plan\'s, the bar in its auto form'}`);
  check(mode === 'manual' ? a.caps === 4 && a.conds === 0 : a.caps === 0 && a.conds === 4, `${tag}: the bar shows ${mode === 'manual' ? 'the four keys' : 'the four conditions'}`);
  check(a.pending === 'opponent', `${tag}: the result written when the fight starts is a defeat (CM-13)`);
  // an ultimate or a super stands out on the bar (the operator's request of 01/12/2026): the rank's tab and the slot's class, when Ren brings one
  const ranks = await page.evaluate(() => [...document.querySelectorAll('#ah-bar .ah-b.slot')].map((b) => ({ id: b.dataset.slot, cls: [...b.classList].filter((c) => c.startsWith('rk-')).join(), tab: b.querySelector('.rk')?.textContent ?? '' })));
  check(ranks.every((r) => (r.cls === '') === (r.tab === '')) && ranks.some((r) => r.cls !== ''), `${tag}: a skill of rank stands out (${ranks.filter((r) => r.cls).map((r) => `${r.id} ${r.cls} « ${r.tab} »`).join(', ') || 'none brought'})`);
  await sleep(4000);
  const n0 = await page.evaluate(() => window.__arena.presses.length);
  await key(page, '1');
  const n1 = await page.evaluate(() => window.__arena.presses.length);
  check(mode === 'manual' ? n1 === n0 + 1 : n1 === n0, `${tag}: the key 1 ${mode === 'manual' ? 'is a press' : 'does nothing (no semi-automatic)'}`);
  if (mode === 'manual') {
    const first = await page.evaluate(() => window.__arena.auto.fighters.ren.skills[0].id);
    await sleep(5000);
    const launched = await page.evaluate((id) => window.__arena.auto.result.log.some((e) => e.who === 'ren' && e.ev === 'charge' && e.act === id), first);
    check(launched, `${tag}: the skill pressed leaves`);
    // a press while the bout is paused is taken too (CM-10); the second skill has its price (journal Passe CC10): the bout runs until the points can pay it, then the pause
    const second = await page.evaluate(() => window.__arena.auto.fighters.ren.skills[1].id);
    for (let i = 0; i < 60 && await page.evaluate((id) => window.__arena.auto.cannotPay(id), second); i++) await sleep(1000);
    await page.evaluate(() => { window.__arena.paused = true; });
    await key(page, '2');
    check(await page.evaluate(() => window.__arena.presses.length === 2), `${tag}: a press in the pause is taken (the tactical pause)`);
    await page.evaluate(() => { window.__arena.paused = false; });
    check(await page.evaluate(() => /finish the fight|finir le combat/.test(document.querySelector('#ah-bar .ah-b.ctl[data-act="skip"] em')?.textContent ?? '')), `${tag}: « Skip » says that it finishes the fight`);
    check(await page.evaluate(() => !document.querySelector('#ah-bar .ah-mode')), `${tag}: no badge of the mode on the bar by hand`);
  }
  await page.screenshot({ path: path.join(outDir, `4-arena-${tag.replace(/\W+/g, '-')}.png`) });
  // no key skips (journal Passe MA1): the dodge's key leaves the bout running; the bar's « Skip » asks, « No » in focus, « Yes » plays it to the result
  await key(page, 'l');
  check(await page.evaluate(() => !window.__outcome && !window.__arena.skipFade && !window.__arena.paused), `${tag}: the dodge's key skips nothing`);
  await page.click('#ah-bar .ah-b.ctl[data-act="skip"]');
  await sleep(500);
  check(await page.evaluate(() => window.__arena.paused && !window.__arena.skipFade && document.activeElement?.dataset?.p === 'no'), `${tag}: « Skip » asks first, « No » in focus`);
  await page.click('#ah-pause [data-p="yes"]');
  // « Yes »: the result, then the game applies it and the pending result goes
  await page.waitForFunction(() => window.__outcome, { timeout: 120000 }).catch(() => null);
  await sleep(800);
  const done = await page.evaluate(() => ({ outcome: window.__outcome ?? null, pending: window.__game.state().v2.$pending ?? null }));
  check(!!done.outcome && done.pending === null, `${tag}: « Skip » reaches the result (${done.outcome?.winner}), the game applies it, the pending defeat is gone`);
}
