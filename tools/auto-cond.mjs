// The laboratory of the conditional skills (the operator's note on NK-1 of the sheet of the new skills, word for word « si tu en as d'autres en tete continue a proposer
// surtout les competences sous conditions ... », journal Passe SC1): candidates whose effect depends on a condition of the duel no skill reads today. Node only,
// tools/auto-lab.mjs as a library; nothing in src/ reads this file and the game does not change: the candidates exist only here, put into the duel by a transform of
// src/combat/auto.ts as it is loaded (it stops with the name of the line it did not find).
//   node tools/auto-cond.mjs [--stage=0,1,2] [--seeds=1..60] [--only=r_burst,...] [--careless] [--when=r_burst.mul=3,...] [--json=f]
// `--damage`: the damage of each candidate in and out of its condition at level 1, beside the Flash cut's and the Thrust's, and nothing else.
// For each candidate, AC-12's test (each rival at the level where the start kit wins 85 / 65 / 50 % against it, `--equal` levels): the candidate in place of the start
// skill of its family, the mean over the seven rivals, the rivals against whom it is within 10 points of the best kit measured, and the share of its uses that left
// with the condition there. `--careless`: the same with the automatic pressing it as soon as it is ready, whatever the condition (how much the condition weighs).
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const careless = process.argv.includes('--careless');

/** the candidates: the numbers measured. `like` the skill whose charge it takes, `k` its power against the rule of its charge (DB5-1), `gap` its class */
export const CANDIDATES = {
  r_burst: { name: 'Détonation', like: 't1', k: 0.6, gap: 'R', cond: 'foeState', mul: 4.5 },
  r_counter: { name: 'Contre-pied', like: 't1', k: 0.6, gap: 'R', cond: 'defended', win: 7, mul: 4 },
  r_bash: { name: 'Choc du rempart', like: 't2', k: 0.6, gap: 'M', cond: 'warded', mul: 3.5, gauge: 1.5 },
  r_chain: { name: 'Dans la foulée', like: 't1', k: 0.6, gap: 'R', cond: 'chain', win: 15, mul: 6 },
  r_topple: { name: 'Bascule', like: 't2', k: 0.6, gap: 'M', cond: 'foeGauge', above: 0.5, mul: 5, gauge: 5 },
  r_first: { name: 'Premier sang', like: 't2', k: 0.6, gap: 'M', cond: 'foeFresh', above: 0.7, mul: 6 },
  r_allin: { name: 'Tout pour le tout', like: 't2', k: 0.6, gap: 'M', cond: 'dry1', mul: 5.5 },
  r_brink: { name: 'Sursis', like: null, gap: 'L', cond: 'brink', below: 0.35, heal: 0.06, else: 0.02 },
};
/** the kits each candidate is measured in: the start kit with it in place of the skill of its family; a candidate that needs another skill gets it */
const KIT_OF = {
  r_burst: [{ name: 'poudre+dét.', loadout: ['r_burst', 't4', 'd1', 'q_dust'] }, { name: 'vipère+dét.', loadout: ['r_burst', 't4', 'd1', 's1'], weapon: 'viper-blade' }, { name: 'dét. seule', loadout: ['r_burst', 't4', 'd1', 's1'] }],
  r_counter: [{ name: 'contre', loadout: ['r_counter', 't4', 'd1', 's1'] }],
  r_bash: [{ name: 'choc', loadout: ['r_bash', 't4', 'd1', 's1'] }],
  r_chain: [{ name: 'foulée', loadout: ['r_chain', 't4', 'd1', 's1'] }],
  r_topple: [{ name: 'bascule', loadout: ['r_topple', 't4', 'd1', 's1'] }],
  r_first: [{ name: 'premier', loadout: ['r_first', 't4', 'd1', 's1'] }],
  r_allin: [{ name: 'toutpour', loadout: ['r_allin', 't4', 'd1', 's1'] }],
  r_brink: [{ name: 'sursis', loadout: ['t1', 't4', 'd1', 'r_brink'] }],
};
/** the kits the candidates are read against: the start kit, the two it adds a skill to, and the strongest techniques and supports of the catalogue */
const REF_KITS = ['départ', 'poudre', 'poignet', 'lame-vive', 'désarme', 'rafale', 'remède'];

for (const kv of (arg('when', '')).split(',').filter(Boolean)) {
  const [p, v] = kv.split('='), [id, k] = p.split('.');
  if (!CANDIDATES[id]) throw new Error(`no candidate ${id}`);
  CANDIDATES[id][k] = isNaN(+v) ? v : +v;
}

// ------------------------------------------------------------------------------------------------------------------------------- the conditions
const stats = {};
const anyState = (s, at) => Object.values(s.sts).some((x) => x && x.until > at);
/** a fighter's other skills whose uses are all spent at `at` (the stock's returns counted) */
const dryCount = (f, id, at) => f.x.skills.filter((s) => s.id !== id && (f.used[s.id] ?? 0) - (f.back?.[s.id]?.filter((r) => r <= at).length ?? 0) >= (s.uses ?? Infinity)).length;
/** whether the condition holds for a blow of `f` on `g` landing at `at` (`dry1`: one of one's other skills with no use left) */
function holds(c, id, f, g, at, gauge, R) {
  switch (c.cond) {
    case 'foeState': return anyState(g, at);
    case 'defended': return f.defAt !== undefined && f.defAt >= at - c.win;
    case 'warded': return !!f.ward && f.ward.until > at;
    case 'chain': return f.skillAt !== undefined && f.skillAt >= at - c.win && f.skillId !== id;
    case 'foeGauge': return !g.broken && gauge >= c.above * R.gauge.max;
    case 'foeFresh': return g.hp / g.maxHp > c.above;
    case 'dry1': return dryCount(f, id, at) >= 1;
    case 'brink': return f.hp / f.maxHp < c.below;
    default: throw new Error(`no condition ${c.cond}`);
  }
}
const count = (id, h) => { const s = (stats[id] ??= { n: 0, held: 0 }); s.n++; if (h) s.held++; };
globalThis.__when = {
  at(a, f, g, t, R, gauge, hit) {
    const c = CANDIDATES[a.id]; if (!c) return null;
    const h = holds(c, a.id, f, g, t, gauge, R);
    if (hit === 0) count(a.id, h);
    return h ? { dmg: c.mul ?? 1, gauge: c.gauge ?? 1 } : { dmg: 1, gauge: 1 };
  },
  heal(a, f) {
    const c = CANDIDATES[a.id]; if (!c) return undefined;
    const h = f.hp / f.maxHp < c.below; count(a.id, h); return h ? c.heal : c.else;
  },
  /** the automatic: it waits for the condition, and lets go nearly down (as an exploit does); `--careless` as soon as it is ready */
  role(s, v) {
    const c = CANDIDATES[s.id]; if (!c) return undefined;
    if (careless) return true;
    const { me, foe, t } = v, land = t + v.chargeOf(me, s);
    if (c.cond === 'brink') return me.hp / me.maxHp < c.below;
    return !!holds(c, s.id, me, foe, land, v.gauge(foe), v.rules) || me.hp / me.maxHp < 0.3;
  },
};

// ------------------------------------------------------------------------------------------------------------------------------- the transform
const EDITS = [
  ['the blow\'s start', '    // the blindness (GE-1): a blinded fighter\'s hit misses by its own keyed draw', (x) => `    const wh = globalThis.__when ? globalThis.__when.at(a, f, g, t, R, gaugeNow(g), c.i - 1) : null;\n${x}`],
  ['a dodge', 'g.n.dodged++; if (a.kind !== \'light\') f.n.wasted++;', (x) => `${x} (g as any).defAt = t;`],
  ['a parry', 'c.i = c.hits.length; g.n.parried++; g.n.opened++;', (x) => `${x} (g as any).defAt = t;`],
  ['a guard or a hit', 'if (res === \'guarded\') g.n.guarded++; else g.n.hit++;', (x) => `${x}\n    if (res === 'guarded') (g as any).defAt = t;\n    if (a.kind === 'skill') { (f as any).skillAt = t; (f as any).skillId = a.id; }`],
  ['the last stand\'s ×', 'if (a.role === \'laststand\') k *= f.hp / f.maxHp < R.laststand.below ? R.laststand.hi : R.laststand.lo;', (x) => `${x}\n    if (wh) k *= wh.dmg;`],
  ['the gauge', '* (wardOn ? g.ward!.gauge : 1) * (f.gfx.gauge ?? 1));', () => '* (wardOn ? g.ward!.gauge : 1) * (f.gfx.gauge ?? 1) * (wh ? wh.gauge : 1));'],
  ['the mend', 'const heal = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * R.mend.share)); f.hp += heal;', () => 'const hs = globalThis.__when?.heal(a, f); const heal = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * (hs ?? R.mend.share))); f.hp += heal;'],
  ['the mend\'s cure', 'for (const k of Object.keys(f.sts) as AutoStateId[]) delete f.sts[k];', (x) => `if (hs === undefined) ${x}`],
  ['the automatic', 'const { me, foe, t } = v, L = v.rules.late, late = foe.hp / foe.maxHp < L || me.hp / me.maxHp < L;', (x) => `${x}\n  const wr = globalThis.__when?.role(s, v); if (wr !== undefined) return wr;`],
];
let applied = false;
globalThis.__labPlugins = [{
  name: 'conditions', enforce: 'pre',
  transform(code, id) {
    if (!id.replace(/\\/g, '/').endsWith('/src/combat/auto.ts')) return null;
    for (const [what, from, to] of EDITS) {
      if (code.split(from).length !== 2) throw new Error(`auto.ts: ${what} was not found once`);
      code = code.replace(from, () => to(from));
    }
    applied = true;
    return code;
  },
}];

process.argv.splice(2, 0, 'lib');
const LAB = await import('./auto-lab.mjs');
const { AD, server } = LAB;
if (!applied) throw new Error('the transform of auto.ts did not run');
const SK = await server.ssrLoadModule('/src/combat/skills.ts');
// the candidates in the duel's tables (the laboratory only)
for (const [id, c] of Object.entries(CANDIDATES)) {
  if (c.like) AD.AUTO_SKILLS[id] = { family: 'offensive', powerK: c.k, charge: SK.SKILLS[c.like].charge };
  else AD.AUTO_SKILLS[id] = { family: 'support', boost: { dur: 1, dmg: 1, gauge: 1 }, charge: SK.SKILLS.q_remedy.charge };
  // (a role with no effect of its own: the condition is the candidate's; the brink's is the mend's, its share the candidate's)
  AD.AUTO_ROLES[id] = { role: c.like ? 'pierce' : 'mend', gap: c.gap };
}
if (process.argv.includes('--damage')) {
  const p = (id) => AD.autoSkill(id, 1).power, ex = LAB.AU.AUTO_RULES.exploit;
  console.log(`Taille éclair ${Math.round(p('t1'))} (×${LAB.AU.AUTO_RULES.punish} sur une charge) ; Estoc ${Math.round(p('t4') * ex.lo)}, ${Math.round(p('t4') * ex.hi)} dans sa condition`);
  for (const [id, c] of Object.entries(CANDIDATES)) if (c.like) console.log(`${c.name} : ${Math.round(p(id))} hors condition, ${Math.round(p(id) * c.mul)} dedans ; charge ${AD.autoSkill(id, 1).charge.toFixed(1)} s, ${AD.autoSkill(id, 1).uses} usages, l'un revient en ${Math.round(AD.autoSkill(id, 1).regen)} s`);
    else console.log(`${c.name} : ${Math.round(100 * c.else)} % de la santé, ${Math.round(100 * c.heal)} % dans sa condition ; ${AD.autoSkill(id, 1).uses} usages, l'un revient en ${Math.round(AD.autoSkill(id, 1).regen)} s`);
  await server.close(); process.exit(0);
}
const only = arg('only') ? arg('only').split(',') : Object.keys(CANDIDATES);
for (const id of only) for (const k of KIT_OF[id]) LAB.KITS[k.name] = { loadout: k.loadout, weapon: k.weapon };
LAB.KITS['vipère'] = { loadout: ['t1', 't4', 'd1', 's1'], weapon: 'viper-blade' };

// ------------------------------------------------------------------------------------------------------------------------------- the measure
const RIVALS = Object.keys(LAB.ST.RIVAL_SHEETS);
const seeds = LAB.range(arg('seeds', '1..60')), out = {};
if (!process.argv.includes('--equal')) process.argv.push('--equal');
for (const stage of arg('stage', '0,1,2').split(',').map(Number)) {
  const levels = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds);
  const names = [...REF_KITS, 'vipère', ...only.flatMap((id) => KIT_OF[id].map((k) => k.name))];
  // one kit at a time, so that each kit's own share of the condition is counted
  const T = {}, share = {};
  for (const k of names) {
    for (const id of Object.keys(stats)) delete stats[id];
    T[k] = LAB.kitsTableByRival(stage, seeds, [k], levels)[k];
    const s = Object.values(stats)[0]; share[k] = s ? s.held / s.n : null;
  }
  const mean = (k) => Math.round(100 * RIVALS.reduce((n, r) => n + T[k][r], 0) / RIVALS.length);
  const best = Object.fromEntries(RIVALS.map((r) => [r, Math.max(...names.map((k) => T[k][r]))]));
  console.log(`étape ${stage}, ${seeds.length} graines${careless ? ', appuyée dès que prête' : ''} : ${RIVALS.join(' / ')}`);
  for (const k of names) {
    const good = RIVALS.filter((r) => T[k][r] >= best[r] - 0.1), h = share[k];
    console.log(`  ${k.padEnd(13)} ${RIVALS.map((r) => String(Math.round(100 * T[k][r])).padStart(3)).join(' ')}   moy. ${String(mean(k)).padStart(2)}   bonne réponse : ${good.join('+') || '-'}${h !== null ? `   condition ${Math.round(100 * h)} %` : ''}`);
    (out[stage] ??= {})[k] = { mean: mean(k), by: T[k], good, held: h };
  }
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
await server.close();
