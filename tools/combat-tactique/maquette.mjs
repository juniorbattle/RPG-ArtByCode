// Simulated players on the mock-up's OWN rules (maquettes/combat-tactique/rules.ts, journal Passe TM7), Node alone.
//   node tools/combat-tactique/maquette.mjs [--trials=duel,equipe] [--bots=hasard,martele,tortue,attente,competences,lecteur,reflechi] [--games=40] [--from=1] [--scout=2]
//     [--set=RULES.broken=5,FOES.rhosk.hp=640,MOVES.t4.dmg=84,TRIALS.equipe.hp=0.6] [--n=8] [--horizon=10] [--blur=0] [--jobs=8] [--moves] [--json=f]
//   --regles=enchainements the second rules (chain.ts, journal Passe TM8; its bots hasard, martele, garde, competences, repond, lecteur, reflechi; --deep, --wide; CHAIN, TUNE, HABITS, CMOVES in --set)
// per trial and bot: won, choices, seconds on the line, the shares of each action, the stops, parries and breaks; the length at 3, 4 and 6 s a choice.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '../..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : process.argv.includes(`--${k}`) ? '1' : d; };
const opt = {
  trials: arg('trials', 'duel,equipe').split(','), bots: arg('bots', arg('regles', '') ? 'hasard,martele,garde,competences,repond,lecteur,reflechi' : 'hasard,martele,tortue,attente,competences,repond,lecteur,reflechi').split(','),
  games: +arg('games', 40), from: +arg('from', 1), scout: +arg('scout', 2), n: +arg('n', 8), horizon: +arg('horizon', 10), blur: +arg('blur', 0), set: arg('set', ''), chain: arg('regles', '') === 'enchainements', deep: +arg('deep', 3), wide: +arg('wide', 10),
};
/** changes laid over the data in memory */
function lay(mods, set) {
  for (const one of set.split(',').filter(Boolean)) {
    const [p, v] = one.split('='), k = p.split('.'), last = k.pop();
    const o = k.reduce((u, x) => u[x], mods);
    if (!(o && last in o) && !(k[0] === 'MOVES')) throw new Error(`--set: no ${p}`);
    o[last] = Array.isArray(o[last]) ? v.split('+') : v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
  }
}
if (process.send) {
  process.on('message', async ({ job, opt: o }) => {
    globalThis.__srv ??= await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
    if (!globalThis.__m) {
      const d = await globalThis.__srv.ssrLoadModule('/maquettes/combat-tactique/data.ts'), r = await globalThis.__srv.ssrLoadModule('/maquettes/combat-tactique/rules.ts'), b = await globalThis.__srv.ssrLoadModule('/maquettes/combat-tactique/bots.ts');
      const c = await globalThis.__srv.ssrLoadModule('/maquettes/combat-tactique/chain.ts'), cb = await globalThis.__srv.ssrLoadModule('/maquettes/combat-tactique/chain-bots.ts');
      lay({ ...d, RULES: r.RULES, CHAIN: c.CHAIN, TUNE: c.TUNE, HABITS: c.HABITS, CMOVES: c.CMOVES }, o.set); globalThis.__m = { d, r, b, c, cb };
    }
    const { r, b, c, cb } = globalThis.__m, res = [];
    if (o.chain) { const bot = job.bot === 'reflechi' ? cb.thinker({ n: o.n, deep: o.deep, wide: o.wide, blur: o.blur }) : cb.CHAIN_BOTS[job.bot]; for (const seed of job.seeds) res.push(cb.playOut(c.start(job.trial, seed, o.scout), bot)); process.send({ job, res }); return; }
    const bot = job.bot === 'reflechi' ? b.thinker({ n: o.n, horizon: o.horizon, blur: o.blur }) : b.BOTS[job.bot];
    for (const seed of job.seeds) res.push(b.playOut(r.start(job.trial, seed, o.scout), bot));
    process.send({ job, res });
  });
} else {
  const cells = opt.trials.flatMap((trial) => opt.bots.map((bot) => ({ trial, bot, res: [] })));
  const queue = cells.flatMap((c) => { const out = [], step = c.bot === 'reflechi' ? 2 : 40; for (let i = 0; i < opt.games; i += step) out.push({ trial: c.trial, bot: c.bot, seeds: Array.from({ length: Math.min(step, opt.games - i) }, (_, k) => opt.from + i + k) }); return out; });
  const N = Math.min(+arg('jobs', Math.max(2, os.cpus().length - 2)), queue.length);
  await new Promise((done, fail) => {
    let left = queue.length;
    for (let i = 0; i < N; i++) {
      const w = fork(fileURLToPath(import.meta.url), process.argv.slice(2), { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] });
      const next = () => { const job = queue.shift(); if (job) w.send({ job, opt }); else w.kill(); };
      w.on('message', ({ job, res }) => { cells.find((c) => c.trial === job.trial && c.bot === job.bot).res.push(...res); if (!--left) done(); next(); });
      w.on('exit', (c) => { if (c) fail(new Error(`a worker stopped (${c})`)); });
      next();
    }
  });
  const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1), pc = (x) => `${Math.round(100 * x)} %`, mn = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  for (const c of cells) {
    const R = c.res, n = mean(R.map((x) => x.n)), t = mean(R.map((x) => x.t)), tot = {}, st = {};
    for (const x of R) { for (const [k, v] of Object.entries(x.tally)) tot[k] = (tot[k] ?? 0) + v; for (const [k, v] of Object.entries(x.stops)) st[k] = (st[k] ?? 0) + v; }
    const all = Object.values(tot).reduce((a, b) => a + b, 0), base = ((tot.attaque ?? 0) + (tot.elan ?? 0)) / all;
    c.sum = { win: mean(R.map((x) => +x.win)), n, t, base, parries: mean(R.map((x) => x.parries)), breaks: mean(R.map((x) => x.breaks)), hp: mean(R.filter((x) => x.win).map((x) => x.hp)) };
    console.log(`${c.trial.padEnd(7)} ${c.bot.padEnd(12)} gagne ${pc(c.sum.win).padStart(5)} · ${n.toFixed(0).padStart(3)} choix · ${t.toFixed(0).padStart(4)} s de ligne · à 3/4/6 s le choix ${mn(n * 3 + t / 1.6)} / ${mn(n * 4 + t / 1.6)} / ${mn(n * 6 + t / 1.6)} · attaque+élan ${pc(base)} · parades ${c.sum.parries.toFixed(1)} · ruptures ${c.sum.breaks.toFixed(1)} · vie gardée ${pc(c.sum.hp)}`);
    if (arg('moves', '')) console.log('        ', Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v / all)}`).join(' · '), '| arrêts', Object.entries(st).map(([k, v]) => `${k} ${(v / R.length).toFixed(1)}`).join(', '));
  }
  if (arg('json', '')) fs.writeFileSync(arg('json'), JSON.stringify(cells));
}
