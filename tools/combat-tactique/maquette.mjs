// Simulated players on the mock-up's own rules (maquettes/combat-tactique/rules.ts, journal Passes TM9 and TM10), Node alone.
//   node tools/combat-tactique/maquette.mjs [--trials=duel,equipe] [--bots=hasard,martele,garde,competences,repond,flou,lecteur,reflechi] [--games=40] [--from=1] [--scout=1]
//     [--set=RULES.link=0.25,FOES.rhosk.hp=640,MOVES.t4.dmg=84,TRIALS.equipe.dmg=8] [--load=ren:k_sunder+t4+q_remedy@baume;ilse:m_aegis@] [--n=4] [--deep=3] [--wide=7] [--jobs=8] [--moves] [--json=f]
// per trial and bot: won, exchanges, actions given an exchange and how many had 1, 2, 3 or 4, the length at 4, 6 and 8 s an exchange, the shares of each action, parries, breaks, the longest chain, the stops in the middle of an exchange, each hero's share.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '../..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : process.argv.includes(`--${k}`) ? '1' : d; };
const opt = {
  trials: arg('trials', 'duel,equipe').split(','), bots: arg('bots', 'hasard,martele,garde,competences,repond,flou,lecteur,reflechi').split(','),
  games: +arg('games', 40), from: +arg('from', 1), scout: +arg('scout', 1), n: +arg('n', 4), set: arg('set', ''), load: arg('load', ''), deep: +arg('deep', 3), wide: +arg('wide', 7),
};
/** what the heroes bring: `ren:k_sunder+t4+q_remedy@baume;ilse:m_aegis@`, the others as they are */
const loadOf = (basic, text) => { const L = basic(); for (const one of text.split(';').filter(Boolean)) { const [who, rest] = one.split(':'), [kit, item] = rest.split('@'); L[who] = { kit: kit.split('+').filter(Boolean), item: item || null }; } return L; };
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
      lay({ ...d, RULES: r.RULES }, o.set); globalThis.__m = { r, b, d };
    }
    const { r, b, d } = globalThis.__m, res = [], load = loadOf(d.basic, o.load);
    const bot = job.bot === 'reflechi' ? b.thinker({ n: o.n, deep: o.deep, wide: o.wide }) : b.BOTS[job.bot];
    for (const seed of job.seeds) res.push(b.playOut(r.start(job.trial, seed, o.scout, load), bot));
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
    const R = c.res, n = mean(R.map((x) => x.n)), t = mean(R.map((x) => x.t)), tot = {}, size = {};
    for (const x of R) { for (const [k, v] of Object.entries(x.tally)) tot[k] = (tot[k] ?? 0) + v; for (const [k, v] of Object.entries(x.sizes)) size[k] = (size[k] ?? 0) + v; }
    const all = Object.values(tot).reduce((a, b) => a + b, 0), ex = Object.values(size).reduce((a, b) => a + b, 0);
    c.sum = { win: mean(R.map((x) => +x.win)), n, t, acts: all / ex, parries: mean(R.map((x) => x.parries)), breaks: mean(R.map((x) => x.breaks)), hp: mean(R.filter((x) => x.win).map((x) => x.hp)) };
    console.log(`${c.trial.padEnd(7)} ${c.bot.padEnd(12)} gagne ${pc(c.sum.win).padStart(5)} · ${n.toFixed(0).padStart(3)} échanges · ${(all / ex).toFixed(1)} actions (${[0, 1, 2, 3, 4, 5].map((k) => `${k}: ${pc((size[k] ?? 0) / ex)}`).join(', ')}) · à 4/6/8 s ${mn(n * 4 + t / 1.6)} / ${mn(n * 6 + t / 1.6)} / ${mn(n * 8 + t / 1.6)} · parades ${c.sum.parries.toFixed(1)} · ruptures ${c.sum.breaks.toFixed(1)} · suite ${mean(R.map((x) => x.longest)).toFixed(1)} · vie gardée ${pc(c.sum.hp)} · arrêts ${mean(R.map((x) => x.stops)).toFixed(1)}${R[0].by.length > 1 ? ` · héros ${R[0].by.map((_, i) => pc(mean(R.map((x) => x.by[i] / x.acts)))).join(' ')}` : ''}`);
    if (arg('moves', '')) console.log('        ', Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v / all)}`).join(' · '));
  }
  if (arg('json', '')) fs.writeFileSync(arg('json'), JSON.stringify(cells));
}
