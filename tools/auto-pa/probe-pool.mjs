// a probe of T9: the planner's day-2 bouts, the share won by the bank's own duels (what the pool's fit counts) against the share won in whole games, under the race a fit wrote
//   RACE=<file.json> node tools/auto-pa/probe-pool.mjs
import fs from 'node:fs';
const { setPA, unsetPA } = await import('./bench.mjs');
const LAB = await import('../auto-lab.mjs');
const { AD, AU, range } = LAB;
const race = JSON.parse(fs.readFileSync(process.env.RACE, 'utf8'));
Object.assign(AD.AUTO_RACE.norm, race.norm); AD.AUTO_RACE.pool = race.pool; Object.assign(AD.AUTO_RACE.stage, race.stage);
const seeds = range(process.env.SEEDS ?? '101..160');
setPA({ rivals: 'table', hand: 'ontime', lightSec: 1.25, crit: { perViv: 0.015, m: 2.5 } });
const bank = LAB.captureBank(seeds).filter((e) => e.day === 2);
let w = 0; for (const e of bank) { const r = AU.autoDuel(e.ren, AD.autoFoe(e.foeId, AD.autoRaceSheet(e.foeId, 0, 0, { preparation: e.prep, hp: e.foeHp }), { stage: 0, plan: e.plan }), e.seed); if (AU.autoWinner(r) === 0) w++; }
console.log('banque jour 2 :', bank.length, 'combats, gagnés par le duel direct', (100 * w / bank.length).toFixed(1), '%');
const G = LAB.gamesOf('planner', seeds), d2 = G.bouts.filter((b) => b.kind === 'bout' && b.day === 2);
console.log('parties entières, jour 2 :', d2.length, 'combats, gagnés', (100 * d2.filter((b) => b.won).length / d2.length).toFixed(1), '%', Object.keys(G.bouts[0] ?? {}).join(','));
unsetPA(); await LAB.server.close();
