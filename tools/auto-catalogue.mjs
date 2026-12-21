// The catalogue of skills measured on the game's own duel, price by price (T3 of briefs/combat-atb-pa.md § 14.2 / § 16.5, journal Passe CC13; Node alone, tools/auto-lab.mjs as a library,
// nothing in src/ reads it). AC-12's test per skill: each skill of Ren's catalogue in place of the start kit's skill of its slot (a technique that strikes the Flash cut's, an ultimate the Thrust's,
// a ward the Iron skin's, a super or a support Fervour's), each rival at the level where the start kit wins 85 / 65 / 50 % against it (the stage's target), the duel played by the computer
// (no reaction: « la main plan » of T3), every offensive skill at its slot's level (`--equal`). The gain is the skill's mean win rate over the seven rivals minus the start kit's, in points.
// A skill is judged against the median gain of its price: more than double or under half of it moves it up or down a tier (§ 7.4) when the median is positive, else the sign speaks.
//   node tools/auto-catalogue.mjs [--stage=0,1,2] [--seeds=1..40] [--only=id,id] [--set=RULES.parry.dur=5,SKILLS.k_sunder.powerK=1.6,SKST.q_hex.mul=4,PRICE.k_feint=4,...] [--json=f]
//   node tools/auto-catalogue.mjs ultimates [--stage=1,2] [--seeds=1..60]     the kits of ultimates (U-66, journal Passe CC9 § 17.9): three ultimates and a defence, four, against the start kit
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const mode = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'skills';
process.argv.splice(2, 0, 'lib');
if (!process.argv.includes('--equal')) process.argv.push('--equal');
const LAB = await import('./auto-lab.mjs');
const { AD, AU, server } = LAB;
for (const kv of arg('set', '').split(',').filter(Boolean)) {
  const [p, v] = kv.split('='), [table, ...path] = p.split('.');
  const T = { RULES: AU.AUTO_RULES, SKILLS: AD.AUTO_SKILLS, PRICE: AD.AUTO_PRICE, SKST: AD.AUTO_SKILL_STATES }[table];
  if (!T) throw new Error(`no table ${table}`);
  let o = T; for (const k of path.slice(0, -1)) o = o[k];
  if (o[path.at(-1)] === undefined) throw new Error(`no number ${p}`);
  o[path.at(-1)] = +v;
}
const RIVALS = Object.keys(LAB.ST.RIVAL_SHEETS);
const seeds = LAB.range(arg('seeds', '1..40'));
const START = ['t1', 't4', 'd1', 's1'];
/** the slots of the start kit a skill is tried in: a ward the Iron skin's, a support Fervour's, an ultimate the Thrust's; a technique that strikes or a super in the Flash cut's AND in
 *  Fervour's (an opener or a super has no counterpart in the start kit: the slot it is measured in decides how weak it looks, so both are told, the better one judges) */
function slotsOf(id) {
  const d = AD.AUTO_SKILLS[id], rank = AD.skillRank(id);
  if (d.family === 'defensive') return [2];
  if (d.family === 'support') return [3];
  return rank === 'ultimate' ? [1] : [0, 3];
}
const only = arg('only') ? arg('only').split(',') : null;
const ids = Object.keys(AD.AUTO_SKILLS).filter((id) => id !== 'heavy' && !START.includes(id) && (!only || only.includes(id)));
const stages = arg('stage', mode === 'ultimates' ? '1,2' : '0,1,2').split(',').map(Number);
const mean = (T, k) => RIVALS.reduce((n, r) => n + T[k][r], 0) / RIVALS.length;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
const out = {};

for (const stage of stages) {
  const levels = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds);
  if (mode === 'ultimates') {
    const K = {
      'départ': START, 'trois ultimes + Rempart': ['t4', 'm_ironfall', 'q_last', 'd1'], 'quatre ultimes': ['t4', 'm_ironfall', 'm_smite', 'q_last'],
      'deux ultimes + 2 techniques': ['t1', 't4', 'q_last', 'k_sunder'], 'trois ultimes + Riposte': ['t4', 'm_ironfall', 'q_last', 'k_parry'], 'une ultime + Rempart + Riposte': ['t1', 't4', 'd1', 'k_parry'],
    };
    for (const [n, l] of Object.entries(K)) LAB.KITS[n] = { loadout: l };
    const T = LAB.kitsTableByRival(stage, seeds, Object.keys(K), levels);
    console.log(`étape ${stage}, ${seeds.length} graines : ${RIVALS.join(' / ')}`);
    for (const k of Object.keys(K)) console.log(`  ${k.padEnd(32)} ${RIVALS.map((r) => String(Math.round(100 * T[k][r])).padStart(3)).join(' ')}   moy. ${String(Math.round(100 * mean(T, k))).padStart(2)}  (${(100 * (mean(T, k) - mean(T, 'départ'))).toFixed(1)} points)`);
    out[stage] = Object.fromEntries(Object.keys(K).map((k) => [k, { mean: mean(T, k), by: T[k] }]));
    continue;
  }
  const names = ['départ'];
  LAB.KITS['départ'] = { loadout: START };
  // the controls: each slot of the start kit left to a skill that never leaves there (a technique whose moment never comes in the first, a blow in a slot that casts none), so that a skill's gain is read against
  // its own slot's: the plan's start kit is no neutral ground (taking Fervour out of it gives +8 / +17 / +22 points, the Flash cut +1 / −5 / −18)
  const CTL = ['c_burst', 'm_lunge', 'm_lunge', 'm_lunge'];
  for (let sl = 0; sl < 4; sl++) { const l = [...START]; l[sl] = CTL[sl]; LAB.KITS['vide@' + sl] = { loadout: l }; names.push('vide@' + sl); }
  for (const id of ids) for (const sl of slotsOf(id)) { const l = [...START]; l[sl] = id; LAB.KITS[id + '@' + sl] = { loadout: l }; names.push(id + '@' + sl); }
  const T = LAB.kitsTableByRival(stage, seeds, names, levels), base = mean(T, 'départ');
  const ctl = [0, 1, 2, 3].map((sl) => 100 * (mean(T, 'vide@' + sl) - base));
  const rows = names.slice(5).map((n) => { const [id, sl] = n.split('@'); const raw = 100 * (mean(T, n) - base); return { id, price: AD.AUTO_PRICE[id], rank: AD.skillRank(id), slot: +sl, raw, gain: raw - ctl[+sl], by: T[n] }; });
  const tier = {};
  for (const r of rows) (tier[r.price] ??= []).push(r.gain);
  const M = Object.fromEntries(Object.entries(tier).map(([p, g]) => [p, med(g)]));
  console.log(`témoins (rien dans l'emplacement 0 / 1 / 2 / 3) : ${ctl.map((c) => (c >= 0 ? '+' : '') + c.toFixed(1)).join(' / ')} points`);
  console.log(`étape ${stage} (${seeds.length} graines, chaque rival à son niveau : le kit de départ à ${Math.round(100 * LAB.STAGE_TARGET[stage])} % contre lui) ; départ ${Math.round(100 * base)} % en moyenne ; médiane par prix : ${Object.entries(M).map(([p, m]) => `${p} PA ${m.toFixed(1)}`).join(', ')}`);
  console.log(`  ${'compétence'.padEnd(11)} PA rang       empl.  ${RIVALS.map((r) => r.slice(0, 3)).join(' ')}   net   × médiane du prix   (net = le gain moins celui de l'emplacement laissé vide)`);
  for (const r of rows.sort((a, b) => a.price - b.price || b.gain - a.gain)) {
    const m = M[r.price], k = m > 0.5 ? r.gain / m : NaN;
    const flag = r.gain < -3 ? ' << faible' : m > 0.5 && k > 2 ? ' >> fort' : m > 0.5 && k < 0.5 ? ' < faible' : r.gain > 15 ? ' >> fort' : '';
    console.log(`  ${r.id.padEnd(11)} ${r.price}  ${r.rank.padEnd(9)} ${String(r.slot).padStart(2)}    ${RIVALS.map((x) => String(Math.round(100 * r.by[x])).padStart(3)).join(' ')}  ${(r.gain >= 0 ? '+' : '') + r.gain.toFixed(1).padStart(5)}  ${Number.isNaN(k) ? '   -' : k.toFixed(2).padStart(5)}${flag}`);
  }
  out[stage] = { base, ctl, medians: M, rows: rows.map(({ id, price, gain, raw, slot, by }) => ({ id, price, gain, raw, slot, by })) };
}
if (mode === 'skills') {
  // a skill's best slot at each stage, one line: the weak and the strong read at a glance
  console.log('\nmeilleur emplacement, gain en points aux étapes ' + stages.join(' / ') + ' :');
  const best = {};
  for (const st of stages) for (const r of out[st].rows) { const b = (best[r.id] ??= { price: r.price, g: {} }); b.g[st] = Math.max(b.g[st] ?? -1e9, r.gain); }
  for (const [id, b] of Object.entries(best).sort((x, y) => x[1].price - y[1].price || Math.max(...Object.values(y[1].g)) - Math.max(...Object.values(x[1].g)))) console.log('  ' + id.padEnd(11) + b.price + ' PA   ' + stages.map((st) => ((b.g[st] >= 0 ? '+' : '') + b.g[st].toFixed(1)).padStart(7)).join(' '));
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
await server.close();
