// The laboratory of the rivals' reactions and of the race by the player it is fitted on (the combat's catch-up lot, the operator's PQ-12 and BN-7, journal Passe CC26; Node alone, tools/auto-lab.mjs as a
// library, nothing in src/ reads it). Whole games are shared between processes (`--jobs`, 10 by default): each seed is one game, the sums are the same whatever their number.
//   node tools/auto-rivals.mjs t8 [--days=6] [--seeds=1..60] [--hand=ontime] [--set=STYLES.rhosk.react.guard=0.3,...] [--base=<f.json>] [--json=f]
//       each rival's skills a minute (its heavy blow with them on a game that still had one), its reactions a minute, what its reactions cost Ren, Ren's wins and the lengths; with --base the gap to
//       another run's figures (T8 of briefs/combat-atb-pa.md § 14.5: the game before the action points, ±15 %)
//   node tools/auto-rivals.mjs games [--hands=none,late,ontime] [--policies=planner,reference,curious] [--seeds=101..200] [--set=...] [--race=f.json]
//       the titles, the stages won and the lengths of the policies' whole games, a table per hand
//   node tools/auto-rivals.mjs blow [--list=0.8,1,1.2] [--gap=3] [--hand=late] [--cal=1..100,301..600]
//       the health gap's ceiling (journal Passe JR5): the planner's semi-final and final for each exponent of the blows given back, the race's factors kept
//   node tools/auto-rivals.mjs fit --hands=<none|late|ontime|a+b+c> [--cal=1..100,301..400] [--set=...] [--out=f.json]
//       the race fitted as PB-3 asks (day 2 at 95 %, the planner's semi-final and final at 50 %) for a player with this hand (several: their games shared out evenly)
import fs from 'node:fs';
import os from 'node:os';
import { fork } from 'node:child_process';
const cmd = process.argv[2], argv = process.argv.slice(3);
const arg = (k, d) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const seedsOf = (s) => String(s).split(',').flatMap((p) => { const m = p.match(/^(\d+)\.\.(\d+)$/); return m ? Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i) : [+p]; });
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };

if (cmd === 'worker') {
  process.argv = [process.argv[0], process.argv[1], 'lib', ...argv];
  const L = await import('./auto-lab.mjs'), { AU, AD, LAB } = L;
  const ADV = await L.server.ssrLoadModule('/src/simulation/advance.ts').catch(() => null), V2 = await L.server.ssrLoadModule('/src/simulation/v2.ts').catch(() => null);
  const RIVALS = Object.keys(AD.AUTO_RACE.norm);
  const setRace = (r) => { if (!r) return; Object.assign(AD.AUTO_RACE.norm, r.norm); if (r.pool) AD.AUTO_RACE.pool = r.pool; Object.assign(AD.AUTO_RACE.stage, r.stage ?? {}); for (const k of ['gap', 'blow']) if (r[k] !== undefined) AD.AUTO_RACE[k] = r[k]; };
  const JOBS = {
    games: ({ pn, seeds, hand, race }) => { LAB.LAB_REACT.hand = hand; setRace(race); const G = L.gamesOf(pn, seeds); return { n: G.n, crowns: G.crowns, finals: G.finals, stageWins: G.stageWins, bouts: G.bouts.map((b) => ({ k: b.kind, day: b.day, s: b.stage, f: b.foe, w: b.won, t: b.t })) }; },
    // a stretch of a policy's games for the fit's steps: from a seed or a state kept, to the morning of `day` (its state given back) or to the end of the player's match `key` (won, lost or never reached:
    // null). The bracket's factor is only read from day 6 and the final's from day 10, so the days before are played once, not at every step (checked against whole games: `fit --check`)
    stretch: ({ pn, from, day, key, hand, race }) => {
      LAB.LAB_REACT.hand = hand; setRace(race);
      const P = LAB.POLICIES[pn], nowound = process.argv.includes('--nowound'), mine = (st) => st.tournament.matches.find((m) => m.stage === key && (m.a === 'player' || m.b === 'player'));
      return from.map((x) => {
        let st = x; if (typeof x === 'number') { st = ADV.newGame(x, 'Ren'); V2.makeV2(st); }
        for (let i = 0; i < 260 && !st.over; i++) {
          if (day !== undefined && st.day >= day) return st;
          if (key && mine(st)?.winner) return mine(st).winner === 'player';
          let a = P.choose(st); if (nowound && a.outcome) a = { ...a, outcome: { ...a.outcome, finisher: 'light' } };
          const r = ADV.advance(st, a); if (!r.ok) return null; st = r.state;
        }
        return key && mine(st)?.winner ? mine(st).winner === 'player' : null;
      });
    },
    bank: ({ seeds, hand, race }) => { LAB.LAB_REACT.hand = hand; setRace(race); return L.captureBank(seeds).filter((e) => e.day === 2).map((e) => ({ ...e, hand })); },
    // one rival's pool factor against the bank (each duel with its own player's hand)
    pool: ({ id, bank, t0 }) => {
      let lo = 0.3, hi = 8;
      for (let i = 0; i < 13; i++) {
        const m = (lo + hi) / 2; AD.AUTO_RACE.norm[id] = m; let w = 0;
        for (const e of bank) { LAB.LAB_REACT.hand = e.hand; const r = AU.autoDuel(e.ren, L.bankFoe(e, id, 0, 0, id === e.foeId ? e.plan : 0), e.seed, L.handOpt?.() ?? {}); if (AU.autoWinner(r) === 0) w++; }
        if (w / bank.length > t0) lo = m; else hi = m;
      }
      return +((lo + hi) / 2).toFixed(3);
    },
    t8: ({ id, days, seeds, hand }) => {
      if (LAB.LAB_REACT) LAB.LAB_REACT.hand = hand;
      const rp = hand !== 'none' && LAB.labReactPolicy ? { reactPolicy: LAB.labReactPolicy(hand) } : {};
      const o = { n: 0, w: 0, T: 0, ts: [], skills: 0, big: 0, rx: 0, parried: 0, cancel: 0, renSkills: 0, renRx: 0, earned: 0, lost: 0, crits: 0 };
      for (const day of days) {
        const R = L.REF[day], st = day >= 10 ? 2 : day >= 6 ? 1 : 0, rd = st === 0 ? AD.autoRound(day) : 0, lv = { t1: R.t1, t4: R.t4, d1: 1, s1: 1, heavy: 1 };
        for (const s of seeds) {
          const A = AD.autoRen(R, { loadout: ['t1', 't4', 'd1', 's1'], levels: lv }, { weapon: R.weapon, gear: [R.weapon] }), B = AD.autoFoe(id, AD.autoRaceSheet(id, st, rd, { preparation: R.prep }), { stage: st });
          const r = AU.autoDuel(A, B, 7000 + s * 131 + st * 7 + rd, { log: true, ...rp }), b = r.n[1];
          o.n++; if (AU.autoWinner(r) === 0) o.w++; o.T += r.t; o.ts.push(r.t); o.skills += b.skills; o.big += b.skills + (b.heavies ?? 0); o.rx += b.reacts ?? 0; o.renRx += r.n[0].reacts ?? 0; o.renSkills += r.n[0].skills; o.parried += r.log.filter((e) => e.ev === 'parry' && e.who !== 'ren').length;
          o.cancel += r.log.filter((e) => e.ev === 'react' && e.who !== 'ren' && e.cancel).length; o.crits += b.crits ?? 0; o.earned += b.paGained ?? 0; o.lost += b.paLost ?? 0;
        }
      }
      return o;
    },
  };
  process.on('message', (m) => { let r, err; try { r = JOBS[m.job](m.a); } catch (e) { err = String(e?.stack ?? e); } process.send({ id: m.id, r, err }); });
  process.send({ ready: true, RIVALS });
} else {
  const jobs = +arg('jobs', Math.min(10, Math.max(1, os.availableParallelism() - 4))), pass = argv.filter((a) => /^--(set|race)=/.test(a) || a === '--nowound');
  let RIVALS = []; const idle = [], wait = [], cb = new Map(); let nid = 0;
  const procs = Array.from({ length: jobs }, () => fork(new URL(import.meta.url), ['worker', ...pass], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'], serialization: 'advanced' }));
  const pump = () => { while (idle.length && wait.length) { const p = idle.pop(), w = wait.shift(); cb.set(w.id, w); p.send({ id: w.id, job: w.job, a: w.a }); } };
  // (a worker that dies, a wrong --set for one, ends the run instead of leaving it waiting)
  let done = false; for (const p of procs) p.on('exit', (c) => { if (!done) { console.error(`a worker stopped (${c})`); process.exit(1); } });
  for (const p of procs) p.on('message', (m) => { if (m.ready) RIVALS = m.RIVALS; else { const w = cb.get(m.id); cb.delete(m.id); if (m.err) { console.error(m.err); process.exitCode = 1; w.no(new Error(m.err)); } else w.ok(m.r); } idle.push(p); pump(); });
  const run = (job, a) => new Promise((ok, no) => { wait.push({ id: nid++, job, a, ok, no }); pump(); });
  const chunk = (a, k) => { const n = Math.max(1, Math.ceil(a.length / k)), o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
  /** a policy's whole games with a hand (or several, their seeds shared out evenly) under a race */
  const games = async (pn, seeds, hands, race) => {
    const parts = (await Promise.all(hands.map((h, i) => Promise.all(chunk(seeds.filter((_, j) => j % hands.length === i), Math.ceil((2 * jobs) / hands.length)).map((s) => run('games', { pn, seeds: s, hand: h, race })))))).flat();
    const G = { n: 0, crowns: 0, finals: 0, stageWins: {}, bouts: [] };
    for (const p of parts) { G.n += p.n; G.crowns += p.crowns; G.finals += p.finals; G.bouts.push(...p.bouts); for (const [k, v] of Object.entries(p.stageWins)) { const o = (G.stageWins[k] ??= { w: 0, n: 0 }); o.w += v.w; o.n += v.n; } }
    return G;
  };
  const rt = (G, k) => (G.stageWins[k]?.n ? G.stageWins[k].w / G.stageWins[k].n : NaN), pc = (x) => (Number.isFinite(x) ? String(Math.round(100 * x)) : '—');
  const show = (name, G) => { const B = G.bouts.filter((b) => b.k === 'bout'); console.log(`${name.padEnd(20)} titres ${pc(G.crowns / G.n).padStart(3)} %  j2 ${pc(rt(G, 'pool-j2'))} j4 ${pc(rt(G, 'pool-j4'))} j5 ${pc(rt(G, 'pool-j5'))}  demi ${pc(rt(G, 'semi'))}  finale ${pc(rt(G, 'final'))} (${G.stageWins.final?.n ?? 0})  durées ${[0, 1, 2].map((s) => Math.round(med(B.filter((b) => b.s === s).map((b) => b.t)))).join(' / ')} s`); };
  try {
    if (cmd === 't8') {
      const days = arg('days', '6').split(',').map(Number), seeds = seedsOf(arg('seeds', '1..60')), hand = arg('hand', 'ontime');
      while (!RIVALS.length) await new Promise((r) => setTimeout(r, 50));
      const base = arg('base') ? JSON.parse(fs.readFileSync(arg('base'), 'utf8')) : null, out = {};
      const R = await Promise.all(RIVALS.map((id) => run('t8', { id, days, seeds, hand })));
      RIVALS.forEach((id, i) => { const o = R[i], m = o.T / 60, x = (out[id] = { big: o.big / m, rx: o.rx / m }); console.log(`${id.padEnd(8)} compétences/min ${x.big.toFixed(2)}${base ? ` (avant ${base[id].big.toFixed(2)}, ${(100 * (x.big / base[id].big - 1)).toFixed(0).padStart(4)} %)` : ''}  réactions/duel ${(o.rx / o.n).toFixed(2)} (parades ${(o.parried / o.n).toFixed(2)}, charge à soi coupée ${(o.cancel / o.n).toFixed(2)}) sur ${(o.renSkills / o.n).toFixed(1)} compétences de Ren  PA perdus ${pc(o.lost / Math.max(1, o.earned + o.lost))} %  (sans la puissante ${(o.skills / m).toFixed(2)}, critiques ${(o.crits / m).toFixed(2)})  Ren gagne ${pc(o.w / o.n)} %  ${Math.round(med(o.ts))} s`); });
      if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out));
    } else if (cmd === 'games') {
      const seeds = seedsOf(arg('seeds', '101..200')), race = arg('race') ? JSON.parse(fs.readFileSync(arg('race'), 'utf8')) : null;
      for (const h of arg('hands', 'none,late,ontime').split(',')) for (const pn of arg('policies', 'planner,reference,curious').split(',')) show(`${h} ${pn}`, await games(pn, seeds, h.split('+'), race));
    } else if (cmd === 'blow') {
      // the gap's ceiling (journal Passe JR5): the semi-final and the final the planner wins for each exponent of the blows given back, the race's factors kept; the days before day 6 played once
      const cal = seedsOf(arg('cal', '1..100,301..600')), hand = arg('hand', 'late'), k = (l) => Math.ceil(l.length / (2 * jobs));
      const on = async (G, race, o) => (await Promise.all(chunk(G, Math.ceil(G.length / k(G))).map((from) => run('stretch', { pn: 'planner', from, hand, race, ...o })))).flat().filter((x) => x !== null);
      const base = await on(cal, null, { day: 6 }), rate = (R) => `${pc(R.filter((x) => x).length / R.length)} % (${R.length})`;
      await Promise.all(arg('list', '1,1.5,2,2.5').split(',').map(async (x) => {
        const race = { blow: +x, ...(arg('gap') ? { gap: +arg('gap') } : {}) }, [S, D] = await Promise.all([on(base, race, { key: 'semi' }), on(base, race, { day: 9 })]), F = await on(D, race, { key: 'final' });
        console.log(`coups rendus ^${x} : demi ${rate(S)}, finale ${rate(F)}`);
      }));
    } else if (cmd === 'fit') {
      const cal = seedsOf(arg('cal', '1..100,301..400')), hands = arg('hands', 'none').split('+'), t = arg('targets', '50,50').split(',').map((x) => +x / 100);
      const first = cal.slice(0, 120), bank = (await Promise.all(chunk(first, jobs).map((s) => Promise.all(hands.map((h) => run('bank', { seeds: s.filter((x) => first.indexOf(x) % hands.length === hands.indexOf(h)), hand: h })))))).flat(2);
      const norm = {}; await Promise.all(RIVALS.map(async (id) => { norm[id] = await run('pool', { id, bank, t0: 0.95 }); }));
      const race = { norm, pool: [1, 1.075, 1.15], stage: { 1: 1.4, 2: 1.8 } };
      /** the games of a hand each, taken on from `G` (a list of [hand, seed or state]) */
      const on = async (G, o) => (await Promise.all(chunk(G.map((g, i) => ({ g, i })).sort((x, y) => hands.indexOf(x.g[0]) - hands.indexOf(y.g[0])), 1).flat().reduce((acc, x) => { const l = acc.at(-1); if (l && l[0].g[0] === x.g[0] && l.length < Math.ceil(G.length / (2 * jobs))) l.push(x); else acc.push([x]); return acc; }, []).map(async (l) => { const r = await run('stretch', { pn: 'planner', from: l.map((x) => x.g[1]), hand: l[0].g[0], race, ...o }); return r.map((v) => [l[0].g[0], v]); }))).flat().filter((x) => x[1] !== null);
      let G = cal.map((x, i) => [hands[i % hands.length], x]);
      for (const [s, key, day, lo0, hi0, target] of [[1, 'semi', 6, 0.7, 3.2, t[0]], [2, 'final', 9, 0.7, 4.5, t[1]]]) {
        G = await on(G, { day }); let lo = lo0, hi = hi0;
        for (let i = 0; i < 9; i++) { race.stage[s] = (lo + hi) / 2; const R = await on(G, { key }), w = R.filter((x) => x[1]).length / R.length; if (process.env.TRACE) console.error(key, race.stage[s].toFixed(3), w.toFixed(3), R.length); if (w > target) lo = race.stage[s]; else hi = race.stage[s]; }
        race.stage[s] = +((lo + hi) / 2).toFixed(3);
      }
      if (argv.includes('--check')) show('contrôle ' + hands.join('+'), await games('planner', cal, hands, race));
      console.log(`course (${hands.join('+')}) : ${JSON.stringify(race)}`);
      if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(race, null, 1));
    } else console.log('commands: t8 | games | blow | fit (see the header)');
  } finally { done = true; for (const p of procs) p.disconnect(), p.kill(); }
}
