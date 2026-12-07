// The laboratory of the conditional skills (the operator's note on NK-1 of the sheet of the new skills, word for word « si tu en as d'autres en tete continue a proposer
// surtout les competences sous conditions ... », journal Passes SC1 / SC2): the eight skills whose strength depends on a moment of the duel (seven blows, AUTO_RULES.when,
// and the reprieve, AUTO_RULES.reprieve). Node only, tools/auto-lab.mjs as a library; nothing in src/ reads this file. It measured them as candidates before the sheet
// (SC1, by a transform of the duel); since they are built (SC2) it measures the game's own.
//   node tools/auto-cond.mjs [--stage=0,1,2] [--seeds=1..60] [--only=c_burst,...] [--careless] [--when=burst.mul=3,...] [--json=f]
// `--damage`: the damage of each skill out of and in its moment at level 1, beside the Flash cut's and the Thrust's, and nothing else.
// For each skill, AC-12's test (each rival at the level where the start kit wins 85 / 65 / 50 % against it, `--equal` levels): the skill in place of the start skill
// of its family, the mean over the seven rivals, the rivals against whom it is within 10 points of the best kit measured. `--careless`: the same with the skill pressed
// as soon as it is ready (a plan's « ready »), whatever its moment (how much the moment weighs). `--when` changes a number of AUTO_RULES.when for a trial.
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const careless = process.argv.includes('--careless');

/** the kits each skill is measured in: the start kit with it in place of the skill of its family; a skill that needs another one gets it */
export const KIT_OF = {
  c_burst: [{ name: 'poudre+dét.', loadout: ['c_burst', 't4', 'd1', 'q_dust'] }, { name: 'vipère+dét.', loadout: ['c_burst', 't4', 'd1', 's1'], weapon: 'viper-blade' }, { name: 'dét. seule', loadout: ['c_burst', 't4', 'd1', 's1'] }],
  c_counter: [{ name: 'contre', loadout: ['c_counter', 't4', 'd1', 's1'] }],
  c_bash: [{ name: 'choc', loadout: ['c_bash', 't4', 'd1', 's1'] }],
  c_chain: [{ name: 'foulée', loadout: ['c_chain', 't4', 'd1', 's1'] }],
  c_topple: [{ name: 'bascule', loadout: ['c_topple', 't4', 'd1', 's1'] }],
  c_first: [{ name: 'premier', loadout: ['c_first', 't4', 'd1', 's1'] }],
  c_allin: [{ name: 'toutpour', loadout: ['c_allin', 't4', 'd1', 's1'] }],
  c_brink: [{ name: 'sursis', loadout: ['t1', 't4', 'd1', 'c_brink'] }],
};
/** the kits the skills are read against: the start kit, the two it adds a skill to, and the strongest techniques and supports of the catalogue */
const REF_KITS = ['départ', 'poudre', 'poignet', 'lame-vive', 'désarme', 'rafale', 'remède'];

process.argv.splice(2, 0, 'lib');
const LAB = await import('./auto-lab.mjs');
const { AD, AU, server } = LAB;
for (const kv of (arg('when', '')).split(',').filter(Boolean)) {
  const [p, v] = kv.split('='), [role, k] = p.split('.');
  if (!AU.AUTO_RULES.when[role] || AU.AUTO_RULES.when[role][k] === undefined) throw new Error(`no number ${p} in AUTO_RULES.when`);
  AU.AUTO_RULES.when[role][k] = +v;
}
const only = arg('only') ? arg('only').split(',') : Object.keys(KIT_OF);
for (const id of only) if (!KIT_OF[id] || !AD.AUTO_ROLES[id]) throw new Error(`no conditional skill ${id}`);
if (process.argv.includes('--damage')) {
  const p = (id) => AD.autoSkill(id, 1).power, ex = AU.AUTO_RULES.exploit, R = AU.AUTO_RULES;
  console.log(`Taille éclair ${Math.round(p('t1'))} (×${R.punish} sur une charge) ; Estoc ${Math.round(p('t4') * ex.lo)}, ${Math.round(p('t4') * ex.hi)} dans sa condition`);
  for (const id of only) {
    const a = AD.autoSkill(id, 1), w = R.when[a.role];
    if (w) console.log(`${id} : ${Math.round(a.power)} hors condition, ${Math.round(a.power * w.mul)} dedans ; charge ${a.charge.toFixed(1)} s, ${a.uses} usages, l'un revient en ${Math.round(a.regen)} s`);
    else console.log(`${id} : ${Math.round(100 * R.reprieve.lo)} % de la santé, ${Math.round(100 * R.reprieve.hi)} % sous ${Math.round(100 * R.reprieve.below)} % ; ${a.uses} usages, l'un revient en ${Math.round(a.regen)} s`);
  }
  await server.close(); process.exit(0);
}
for (const id of only) for (const k of KIT_OF[id]) LAB.KITS[k.name] = { loadout: k.loadout, weapon: k.weapon, ...(careless ? { tactic: { [id]: 'ready' } } : {}) };
LAB.KITS['vipère'] = { loadout: ['t1', 't4', 'd1', 's1'], weapon: 'viper-blade' };

const RIVALS = Object.keys(LAB.ST.RIVAL_SHEETS);
const seeds = LAB.range(arg('seeds', '1..60')), out = {};
if (!process.argv.includes('--equal')) process.argv.push('--equal');
for (const stage of arg('stage', '0,1,2').split(',').map(Number)) {
  const levels = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds);
  const names = [...REF_KITS, 'vipère', ...only.flatMap((id) => KIT_OF[id].map((k) => k.name))];
  const T = LAB.kitsTableByRival(stage, seeds, names, levels);
  const mean = (k) => Math.round(100 * RIVALS.reduce((n, r) => n + T[k][r], 0) / RIVALS.length);
  const best = Object.fromEntries(RIVALS.map((r) => [r, Math.max(...names.map((k) => T[k][r]))]));
  console.log(`étape ${stage}, ${seeds.length} graines${careless ? ', appuyée dès que prête' : ''} : ${RIVALS.join(' / ')}`);
  for (const k of names) {
    const good = RIVALS.filter((r) => T[k][r] >= best[r] - 0.1);
    console.log(`  ${k.padEnd(13)} ${RIVALS.map((r) => String(Math.round(100 * T[k][r])).padStart(3)).join(' ')}   moy. ${String(mean(k)).padStart(2)}   bonne réponse : ${good.join('+') || '-'}`);
    (out[stage] ??= {})[k] = { mean: mean(k), by: T[k], good };
  }
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
await server.close();
