// The tactical fight fed by the game's own states (lot E1, journal Passe TM26; src/combat/tactique/), Node alone: Ren as whole games of the laboratory make him, against the opponents whose habits are written.
//   node tools/combat-tactique/jeu.mjs capture [--bank=<file>] [--policies=planner,reference,curious] [--seeds=1..60]   the state before each of the player's bouts (their games decided by the game's duel)
//   node tools/combat-tactique/jeu.mjs fit     [--bank=<file>] [--steps=8] [--games=96] [--length=20] [--targets=0.85,0.65,0.5]   each opponent's race: the simulated player `flou`, opponents watched once, wins that share in so many exchanges
//   node tools/combat-tactique/jeu.mjs fights  [--bank=<file>] [--policies=planner,reference] [--stages=0,1,2] [--foes=vessa,rhosk,marek] [--players=martele,garde,flou,reflechi] [--games=60]
//     [--scout=0|1|2|jeu] [--kit=jeu|a+b+c] [--level=<n>] [--more=atk:3] [--bag=full|none] [--set=RULES.swift.per=0.05,TACTIQUE.life.rhosk=1.4,MOVES.t1.dmg=40] [--jobs=8]
// per stage, opponent and player: won, the exchanges (median, and the middle half), the health kept, the actions the Speed gave, the opponent's health against Ren's.
import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createServer } from 'vite';
const ROOT = path.resolve(import.meta.dirname, '../..'), mode = process.argv[2];
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; }, list = (k, d) => arg(k, d).split(',').filter(Boolean);
const range = (t) => { const m = /^(\d+)\.\.(\d+)$/.exec(t); return m ? Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i) : t.split(',').map(Number); };
const bank = arg('bank', path.join(os.tmpdir(), 'cite-tactique-bank.json')), N = +arg('jobs', Math.max(2, os.cpus().length - 4));
const serve = () => createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
/** jobs shared between processes; `done` takes each answer */
async function share(jobs, done) {
  let left = jobs.length; const queue = [...jobs]; if (!left) return;
  await new Promise((ok, fail) => { for (let i = 0; i < Math.min(N, jobs.length); i++) {
    const w = fork(fileURLToPath(import.meta.url), process.argv.slice(2), { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }), next = () => { const j = queue.shift(); if (j) w.send(j); else w.kill(); };
    w.on('message', (m) => { done(m); if (!--left) ok(); next(); }); w.on('exit', (c) => { if (c) fail(new Error(`a worker stopped (${c})`)); }); next();
  } });
}
if (process.send) {
  const srv = await serve(), l = (f) => srv.ssrLoadModule(f); let bankRows = null;
  if (mode === 'capture') {
    const L = await l('/src/tournament/lab.ts'), V = await l('/src/simulation/v2.ts'), A = await l('/src/simulation/advance.ts'), M = await l('/src/combat/autoMatch.ts'); (await l('/src/combat/hands.ts')).LAB_REACT.hand = 'late';
    process.on('message', ({ policy, seed }) => {
      const rows = []; let st = A.newGame(seed, 'Ren'); V.makeV2(st);
      for (let i = 0; i < 300 && !st.over; i++) { const a = L.POLICIES[policy].choose(st); if (a.type === 'fight') { const b = M.autoBoutOf(st); rows.push({ policy, seed, day: st.day, foe: b.foeId, stage: b.stage, round: b.round, st }); } const r = A.advance(st, a); if (!r.ok) throw new Error(r.reason); st = r.state; }
      process.send({ rows });
    });
  } else {
    const T = await l('/src/combat/tactique/match.ts'), R = await l('/src/combat/tactique/rules.ts'), P = await l('/src/combat/tactique/players.ts'), D = await l('/src/combat/tactique/data.ts');
    for (const one of list('set', '')) { const [p, v] = one.split('='), k = p.split('.'), last = k.pop(), o = k.reduce((u, x) => u[x], { RULES: R.RULES, MOVES: D.MOVES, HABITS: D.HABITS, TACTIQUE: T.TACTIQUE }); if (!o || !(last in o)) throw new Error(`--set: no ${p}`); o[last] = v === 'undefined' ? undefined : isNaN(+v) ? v : +v; }
    const deep = P.thinker({ n: 3, deep: 3, wide: 5 });
    process.on('message', ({ k, foe, stage, player, race }) => {
      if (race) T.TACTIQUE.race = race;
      bankRows ??= JSON.parse(fs.readFileSync(bank, 'utf8')); const row = bankRows[k], b = T.tactiqueFightersFor(row.st, foe, stage), hero = { ...b.hero, stats: { ...b.hero.stats } };
      if (arg('kit', 'jeu') !== 'jeu') hero.kit = arg('kit').split('+'); if (arg('level')) hero.power = Object.fromEntries(hero.kit.map((m) => [m, [1, 1.15, 1.3][+arg('level') - 1]]));
      for (const m of list('more', '')) { const [s, n] = m.split(':'); if (s === 'hp') hero.hp += +n; else hero.stats[s] += +n; }
      const sc = arg('scout', '1'), s = R.begin({ ...b.setup, ...(arg('bag') === 'none' ? { bag: { baume: 0, fiole: 0, sels: 0, huile: 0 } } : {}) }, [hero], [b.foe], row.seed * 7919 + row.day * 31 + k, sc === 'jeu' ? b.scout : +sc);
      let swift = 0; const r = P.playOut(s, player === 'reflechi' ? deep : P.BOTS[player], (x) => { if (!x.cur && x.seq[0]?.swift) swift++; });
      process.send({ foe, stage, player, win: r.win, n: r.n, hp: r.hp, swift, breaks: r.breaks, broken: r.broken, ratio: b.foe.hp / hero.hp, tally: r.tally, missing: b.missing, light: R.weigh(s, s.E[0], D.MOVES.attaque, { ...s.P[0], hold: null, ward: 0, broken: 0, open: 0 }).dmg / hero.hp, mine: R.weigh(s, { ...s.P[0], boost: null }, D.MOVES.attaque, { ...s.E[0], hold: null, ward: 0, broken: 0, open: 0 }).dmg / b.foe.hp });
    });
  }
} else if (mode === 'capture') {
  const rows = []; await share(list('policies', 'planner,reference,curious').flatMap((policy) => range(arg('seeds', '1..60')).map((seed) => ({ policy, seed }))), (m) => rows.push(...m.rows));
  rows.sort((a, b) => a.policy.localeCompare(b.policy) || a.seed - b.seed || a.day - b.day); fs.writeFileSync(bank, JSON.stringify(rows)); console.log(`${rows.length} bouts in ${bank}`);
} else if (mode === 'fit') {
  const rows = JSON.parse(fs.readFileSync(bank, 'utf8')), games = +arg('games', 96), aim = list('targets', '0.85,0.65,0.5').map(Number), len = +arg('length', 20), foes = list('foes', 'vessa,rhosk,marek'), pol = list('policies', 'planner,reference');
  let race = arg('from', '') ? JSON.parse(fs.readFileSync(arg('from', ''), 'utf8')) : Object.fromEntries(foes.map((f) => [f, { hit: [0.8, 0.8, 0.8], take: [1, 1, 1] }]));
  for (let step = 0; step < +arg('steps', 8); step++) {
    const jobs = [], got = {}; for (const stage of [0, 1, 2]) { const K = rows.flatMap((r, k) => (r.stage === stage && pol.includes(r.policy) ? [k] : [])); for (const foe of foes) for (let i = 0; i < games; i++) jobs.push({ k: K[Math.floor(((i + step / 8) * K.length) / games)], foe, stage, player: 'flou', race }); }
    await share(jobs, (m) => { (got[`${m.foe} ${m.stage}`] ??= []).push(m); });
    const next = structuredClone(race), damp = step < 4 ? 1 : 0.5;
    for (const [id, L] of Object.entries(got)) { const [foe, g] = id.split(' '), w = L.filter((x) => x.win), win = w.length / L.length, n = [...L].map((x) => x.n).sort((a, b) => a - b)[L.length >> 1]; next[foe].take[g] = +(race[foe].take[g] * Math.max(0.6, Math.min(1.6, n / len)) ** (0.7 * damp)).toFixed(3); next[foe].hit[g] = +(race[foe].hit[g] * Math.exp(0.35 * damp * (win - aim[g]))  * Math.max(0.6, Math.min(1.6, n / len)) ** (0.7 * damp)).toFixed(3); console.log(step, id, `gagne ${Math.round(100 * win)} %`, n, 'hit', race[foe].hit[g], 'take', race[foe].take[g]); }
    race = next;
  }
  console.log(JSON.stringify(race)); if (arg('out', '')) fs.writeFileSync(arg('out', ''), JSON.stringify(race));
} else if (mode === 'fights') {
  const rows = JSON.parse(fs.readFileSync(bank, 'utf8')), games = +arg('games', 60), pol = list('policies', 'planner,reference'), jobs = [], out = new Map();
  for (const stage of list('stages', '0,1,2').map(Number)) { const K = rows.flatMap((r, k) => (r.stage === stage && pol.includes(r.policy) ? [k] : [])); for (const foe of list('foes', 'vessa,rhosk,marek')) for (const player of list('players', 'martele,garde,flou')) for (let i = 0; i < games; i++) jobs.push({ k: K[Math.floor((i * K.length) / games)], foe, stage, player }); }
  await share(jobs.sort((a, b) => (a.k * 7919) % 101 - (b.k * 7919) % 101), (m) => { const id = `${m.stage} ${m.foe.padEnd(6)} ${m.player}`; if (!out.has(id)) out.set(id, []); out.get(id).push(m); });
  const q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))], mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1), pc = (x) => `${Math.round(100 * x)} %`;
  for (const [id, L] of [...out].sort((a, b) => a[0].localeCompare(b[0]))) { const n = L.map((x) => x.n), W = L.filter((x) => x.win); console.log(`${id.padEnd(20)} gagne ${pc(W.length / L.length).padStart(5)} · échanges ${q(n, 0.5)} (${q(n, 0.25)} à ${q(n, 0.75)}) · gagnés en ${W.length ? q(W.map((x) => x.n), 0.5) : '-'} · vie gardée ${pc(mean(W.map((x) => x.hp)))} · ruptures ${mean(L.map((x) => x.breaks)).toFixed(1)} et ${mean(L.map((x) => x.broken)).toFixed(1)} · vivacité ${mean(L.map((x) => x.swift)).toFixed(1)} · vie ×${mean(L.map((x) => x.ratio)).toFixed(2)} · une attaque prend ${(100 * mean(L.map((x) => x.mine))).toFixed(1)} % de la sienne, ${(100 * mean(L.map((x) => x.light))).toFixed(0)} % de la tienne`); }
  if (process.argv.includes('--tally')) { const T = {}; for (const L of out.values()) for (const x of L) for (const [k, v] of Object.entries(x.tally)) T[k] = (T[k] ?? 0) + v; const all = Object.values(T).reduce((a, b) => a + b, 0); console.log(Object.entries(T).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v / all)}`).join(' · ')); }
  if (process.argv.includes('--missing')) { const M = {}; for (const L of out.values()) for (const x of L) for (const k of x.missing) M[k] = (M[k] ?? 0) + 1; console.log('not written yet:', JSON.stringify(M)); }
}
