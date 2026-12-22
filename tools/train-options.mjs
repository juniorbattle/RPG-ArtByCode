// The training's cap per stat measured before it is fixed (the operator's QT-3 « Permanent, avec un plafond par statistique (de l'ordre de +3, la vie +60) », journal Passe CC21;
// Node alone, `src/tournament/lab.ts` loaded through Vite as `tools/tournament-lab.mjs` does; nothing in `src/` reads it). The training is permanent now: each session the laboratory's
// players take stays after the bout, a stat taking at most `TRAIN_STAT_CAP` (`src/combat/stats.ts`). This lays another number over that object for a run and measures whole games.
//   node tools/train-options.mjs [--seeds=101..200] [--policies=planner,reference,curious] [--caps=2:40,3:60,4:80,99:990] [--trainer=atk|def|end|viv|hp] [--json=f]
// `--trainer=<stat>` wraps each policy in a player who puts every session he may take (two before a bout) into that one stat, where the laboratory's own players spread theirs: the case
// the cap exists for (a policy then reads `planner+atk`).
// `a:b` the cap of Attack, Defence, Endurance and Speed (a points) and of health (b points). The control of before the change (the training for the next bout only) is the game
// of the commit before it: run `tools/tournament-lab.mjs` there (journal Passe CC21 gives its numbers). The race is not refitted (lot L4's): this reads what the cap does to it.
import path from 'node:path';
import fs from 'node:fs';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
try {
  const L = await server.ssrLoadModule('/src/tournament/lab.ts');
  const S = await server.ssrLoadModule('/src/combat/stats.ts');
  const A = await server.ssrLoadModule('/src/simulation/advance.ts');
  const trainer = arg('trainer', '');
  const wrap = (base, stat) => ({ ...base, choose: (st, ...rest) => {
    if (st.slot !== 'evening' && st.player.training < 2) {
      const ok = (x) => A.actions(x).some((o) => o.action.type === 'train' && o.action.stat === stat && !o.reason);
      const t = A.actions(st).find((o) => o.action.type === 'train' && o.action.stat === stat && !o.reason);
      if (t) return t.action;
      if (st.place !== 'training' && ok({ ...st, place: 'training' })) return { type: 'move', to: 'training' };
    }
    return base.choose(st, ...rest);
  } });
  const spec = arg('seeds', '101..200'), m = spec.match(/^(\d+)\.\.(\d+)$/);
  const seeds = m ? Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i) : spec.split(',').map(Number);
  const policies = arg('policies', 'planner,reference,curious').split(','), caps = arg('caps', '2:40,3:60,4:80,99:990').split(',');
  const was = { ...S.TRAIN_STAT_CAP }, rows = [];
  for (const c of caps) {
    const [a, b] = c.split(':').map(Number);
    Object.assign(S.TRAIN_STAT_CAP, { atk: a, def: a, end: a, viv: a, hp: b });
    for (const pn of policies) {
      let policy = L.POLICIES[pn]; if (!policy) throw new Error(`no policy "${pn}"`);
      if (trainer) policy = wrap(policy, trainer);
      const r = L.labReport(seeds, policy, 'v2');
      const x = { cap: c, policy: trainer ? `${pn}+${trainer}` : pn, games: r.seeds, titles: r.v2.champion, finalist: r.v2.finalist, cut: r.v2.madeCut, wins: r.rates.playerWins, injured: r.rates.playerInjured };
      rows.push(x);
      console.log(`cap ${c.padEnd(7)} ${x.policy.padEnd(14)} titles ${(100 * x.titles).toFixed(1).padStart(5)} %  final ${(100 * x.finalist).toFixed(1).padStart(5)} %  cut ${(100 * x.cut).toFixed(1).padStart(5)} %  bouts won ${(100 * x.wins).toFixed(1).padStart(5)} %  wounds ${x.injured.toFixed(2)}`);
    }
  }
  Object.assign(S.TRAIN_STAT_CAP, was);
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(rows, null, 1));
} finally { await server.close(); }
