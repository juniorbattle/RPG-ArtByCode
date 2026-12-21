// The reward of Master Corvin's treatise (the quest Q-04) measured, option by option, on whole games of the TournamentLab (journal Passes CC19 / CC20; Node alone, `src/tournament/lab.ts` loaded
// through Vite as `tools/tournament-lab.mjs` does; nothing in `src/` reads it). With three levels and one cap (the operator's NV-1) the former reward, « a skill one level up, past the training's
// cap, to level 4 », had no meaning: this tool measured what each candidate gives the laboratory's players before the operator chose (his answer, « A : niveau 3 d'un coup », is the game's reward since
// journal Passe CC20: `none` below is now that reward).
//   node tools/treatise-options.mjs [--seeds=101..200] [--policies=planner,reference,curious] [--options=none,level,cap,atk,viv,coins:40] [--json=f]
// `none` the quest as it stands now (the operator's A: the skill taken straight to level 3); `cap` the same, written out; `level` one level up (a drilling session's worth, the former provisional reward); `atk|def|end|viv` a lasting point of
// that stat (a card's, `V2State.cards.stats`); `coins:N` N coins at once (what a form bought from Master Corvin is worth: his skills cost 30 to 70). The quest's other steps are untouched (the
// 15 coins to Pip, the slot of the study, the deadline of day 7); a policy studies the skill it holds at the highest level under the cap (`src/tournament/lab.ts`), so the cap is lifted to
// let it study even with every skill at the top, and the option's own effect replaces the study's.
import path from 'node:path';
import fs from 'node:fs';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
try {
  const L = await server.ssrLoadModule('/src/tournament/lab.ts');
  const Q = await server.ssrLoadModule('/src/simulation/v2quests.ts');
  const QD = await server.ssrLoadModule('/src/simulation/v2questData.ts');
  const K = await server.ssrLoadModule('/src/combat/skills.ts');
  const spec = arg('seeds', '101..200'), m = spec.match(/^(\d+)\.\.(\d+)$/);
  const seeds = m ? Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i) : spec.split(',').map(Number);
  const policies = arg('policies', 'planner,reference,curious').split(','), options = arg('options', 'none,level,cap,atk,viv,coins:40').split(',');
  const action = Q.V2_QUEST_ACTIONS.studyTreatise, original = action.apply, cap0 = QD.QUEST.treatiseTo;
  const rows = [];
  for (const opt of options) {
    const [kind, n] = opt.split(':');
    if (kind === 'none') { QD.QUEST.treatiseTo = cap0; action.apply = original; }
    else {
      QD.QUEST.treatiseTo = 99; // the policy studies even when every skill of its four is at the cap
      action.apply = (s, a, r, emit) => {
        s.quests.treatise = 'done'; s.town.corvin = Math.min(100, (s.town.corvin ?? 0) + QD.QUEST.doneGoodwill);
        if (kind === 'level') { const k = s.v2.kit.levels; k[a.skill] = Math.min(K.MAX_LEVEL, (k[a.skill] ?? 0) + 1); }
        else if (kind === 'cap') s.v2.kit.levels[a.skill] = K.MAX_LEVEL;
        else if (['atk', 'def', 'end', 'viv'].includes(kind)) { const cs = (s.v2.cards ??= { offers: [], taken: [], stats: {} }); cs.stats[kind] = (cs.stats[kind] ?? 0) + 1; }
        else if (kind === 'coins') s.player.coins += +(n ?? 40);
        else throw new Error(`no option "${opt}"`);
        emit({ kind: 'action', id: 'quest:treatise:done', cause: 'quest:treatise', visible: true, text: `(measure: ${opt})` });
      };
    }
    for (const pn of policies) {
      const policy = L.POLICIES[pn]; if (!policy) throw new Error(`no policy "${pn}"`);
      const r = L.labReport(seeds, policy, 'v2');
      rows.push({ option: opt, policy: pn, games: r.seeds, titles: r.v2.champion, finalist: r.v2.finalist, cut: r.v2.madeCut, wins: r.rates.playerWins, studied: r.v2.quests?.treatise ?? null });
      const x = rows.at(-1);
      console.log(`${opt.padEnd(9)} ${pn.padEnd(10)} titles ${(100 * x.titles).toFixed(1).padStart(5)} %  final ${(100 * x.finalist).toFixed(1).padStart(5)} %  cut ${(100 * x.cut).toFixed(1).padStart(5)} %  bouts won ${(100 * x.wins).toFixed(1)} %`);
    }
  }
  action.apply = original; QD.QUEST.treatiseTo = cap0;
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(rows, null, 1));
} finally { await server.close(); }
