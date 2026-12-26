// The training bout measured (journal Passes EN1 / RT2; Node alone): for a game at the start and later (a stronger Ren), Master Corvin at a pupil's strength against Ren by the plan:
// how often Ren wins over many seeds, how long it lasts, how often each fighter is broken, how many of Ren's skill blows are guarded or dodged (journal Passe JR2) and how many of those seeds the plan's script meets every lesson on; then the pick of the bout played by hand (EN-2 under AU-2:
// a seed where a quick hand and a slow one both meet every lesson).
//   node tools/training-lab.mjs [--seeds=120]
import { createServer } from 'vite';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? Number(a.split('=')[1]) : d; };
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
const G = await server.ssrLoadModule('/src/simulation/index.ts');
const TB = await server.ssrLoadModule('/src/ui/trainingBout.ts');
const AU = await server.ssrLoadModule('/src/combat/auto.ts');
// (TRAIN_STRENGTH and TRAIN_REACT are constants: change them in src/ui/trainingBout.ts and run again)
const N = arg('seeds', 120);
for (const seed of [1842, 7, 9, 21, 33]) {
  const s = G.newGameV2 ? G.newGame(seed, 'Ren') : null; G.makeV2(s);
  const { ren, foe } = TB.trainingFighters(s, { hand: false });
  let wins = 0, len = 0, all = 0, blows = 0, stopped = 0; const reach = {}, brk = [0, 0], big = new Set(ren.skills.filter((a) => a.power).map((a) => a.id));
  for (let i = 1; i <= N; i++) {
    const r = AU.autoDuel(ren, foe, i * 7919 + seed, { log: true, trace: true });
    if (AU.autoWinner(r) === 0) wins++;
    len += r.t ?? r.log.at(-1).t; brk[0] += r.n[0].breaks; brk[1] += r.n[1].breaks;
    for (const e of r.log) if (big.has(e.act)) { if (e.who === ren.id && e.ev === 'hit') blows++; else if (e.who === ren.id ? e.ev === 'guarded' || e.ev === 'dodged' : e.ev === 'parry') { blows++; stopped++; } }
    const got = TB.lessonsInScript(r, ren, foe);
    if (TB.TRAIN_LESSONS.every((l) => l in got)) all++;
    for (const l of TB.TRAIN_LESSONS) if (l in got) reach[l] = (reach[l] ?? 0) + 1;
  }
  const h = TB.trainingFighters(s), pick = TB.pickTrainingSeed(s, h.ren, h.foe);
  console.log(`game ${seed}: Ren wins ${(100 * wins / N).toFixed(0)}%, mean ${(len / N).toFixed(0)} s, breaks a bout Ren ${(brk[0] / N).toFixed(1)} / Corvin ${(brk[1] / N).toFixed(1)}, ${(100 * stopped / Math.max(1, blows)).toFixed(0)}% of Ren's skill blows stopped, all lessons in ${all}/${N}; picked seed ${pick.seed}: ${pick.reached.length}/${TB.TRAIN_LESSONS.length} by both modelled hands`, JSON.stringify(reach));
}
await server.close();
