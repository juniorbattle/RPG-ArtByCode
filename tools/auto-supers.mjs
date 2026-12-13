// The laboratory of the five supers of the breakers (the operator's words of 13/12/2026, « je pense qu'il faudra ajouter d'autres super ( avec choregraphie genere ) », journal Passes SU1 / SU2;
// Node only, tools/auto-lab.mjs as a library). Five skills of the game's catalogue (`b_*`), each a blow that breaks something of the opponent for a time (its armour, its wind, its
// legs, its guard, its head), measured as AC-12 does: each rival at the level where the start kit wins 85 / 65 / 50 % against it (`--equal` levels), the candidate in
// place of the start kit's support (as Tourbillon is in the game's own kit 'tourbillon'), the mean over the seven rivals, the rivals against whom it is within 10 points of the
// best kit measured. Nothing in `src/` reads it. `--over=<id>.<powerK|gaugeK|gap|pierce|undodge>=<v>` changes a skill's numbers for the run, `--set=RULES.supers.<role>.<k>=<v>` the rules'.
//   node tools/auto-supers.mjs [--stage=0,1,2] [--seeds=1..60] [--only=b_rend,...] [--over=b_rend.powerK=1.2,...] [--set=RULES.supers.rend.k=0.4,...] [--use] [--json=f]
// `--use`: per kit and rival, how many times the super leaves a duel, how many connect, how many land in full, and the share of the duel its mark covers.
import fs from 'node:fs';
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };

process.argv.splice(2, 0, 'lib');
if (!process.argv.includes('--equal')) process.argv.push('--equal');
const LAB = await import('./auto-lab.mjs');
const { AD, AU, server } = LAB;
const ALL = ['b_rend', 'b_wind', 'b_hobble', 'b_crack', 'b_daze'];
const only = arg('only') ? arg('only').split(',') : ALL;
const over = {};
for (const kv of arg('over', '').split(',').filter(Boolean)) { const [p, v] = kv.split('='), [id, k] = p.split('.'); (over[id] ??= {})[k] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v; }
for (const [id, o] of Object.entries(over)) {
  for (const [k, v] of Object.entries(o)) {
    if (k === 'gap') AD.AUTO_ROLES[id].gap = v;
    else if (k === 'undodge' || k === 'pierce') { AD.AUTO_ROLES[id][k] = v; if (k === 'pierce') AD.AUTO_SKILLS[id].pierce = v; }
    else if (k === 'charge') AD.AUTO_SKILLS[id].charge = [v, +(v * 0.93).toFixed(2), +(v * 0.86).toFixed(2), +(v * 0.8).toFixed(2), +(v * 0.74).toFixed(2)];
    else AD.AUTO_SKILLS[id][k] = v;
  }
}
// a number of AUTO_RULES.supers for a trial (the same `--set` as auto-lab's, applied after the candidates)
LAB.applySets(arg('set'));

const NAME = { b_rend: 'rend', b_wind: 'souffle', b_hobble: 'jarret', b_crack: 'bouclier', b_daze: 'assomme' };
const kitOf = (id) => ({ loadout: ['t1', 't4', 'd1', id] });
const REF = ['départ', 'tourbillon', 'sauvage', 'nord'];
for (const id of only) LAB.KITS[NAME[id]] = kitOf(id);
const names = [...REF, ...only.map((id) => NAME[id])];
const RIVALS = Object.keys(LAB.ST.RIVAL_SHEETS), seeds = LAB.range(arg('seeds', '1..60')), out = {};
const STAGE_DAY = { 0: 4, 1: 6, 2: 10 };
for (const stage of arg('stage', '0,1,2').split(',').map(Number)) {
  const levels = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds);
  const T = LAB.kitsTableByRival(stage, seeds, names, levels);
  const mean = (k) => Math.round(100 * RIVALS.reduce((n, r) => n + T[k][r], 0) / RIVALS.length);
  const best = Object.fromEntries(RIVALS.map((r) => [r, Math.max(...names.map((k) => T[k][r]))]));
  console.log(`étape ${stage}, ${seeds.length} graines : ${RIVALS.join(' / ')}`);
  for (const k of names) {
    const good = RIVALS.filter((r) => T[k][r] >= best[r] - 0.1);
    console.log(`  ${k.padEnd(11)} ${RIVALS.map((r) => String(Math.round(100 * T[k][r])).padStart(3)).join(' ')}   moy. ${String(mean(k)).padStart(2)}   bonne réponse : ${good.join('+') || '-'}`);
    (out[stage] ??= {})[k] = { mean: mean(k), by: T[k], good };
  }
  if (process.argv.includes('--use')) {
    console.log('  usage dans un duel (Ren, mêmes duels) : lancers / touchés (ni esquivés ni parés) / touchés en plein (aucune garde) / part du duel couverte par sa marque');
    for (const id of [...only, 't3', 'm_wild', 'm_cleave']) {
      const role = AD.AUTO_ROLES[id]?.role, S = AU.AUTO_RULES.supers, len = role === 'daze' ? S.daze.freeze : S[role]?.dur ?? 0;
      let uses = 0, conn = 0, full = 0, cover = 0, n = 0;
      for (const r of RIVALS) {
        const keep = AD.AUTO_RACE.norm[r]; AD.AUTO_RACE.norm[r] = keep * levels[r];
        try {
          LAB.duelsOf({ day: STAGE_DAY[stage], loadout: ['t1', 't4', 'd1', id], seeds, stage, foes: [r], log: true, each: (res) => {
            const L = res.log.filter((e) => e.who === 'ren' && e.act === id);
            const u = L.filter((e) => e.ev === 'charge').length, h = L.filter((e) => e.ev === 'hit' && e.hit === 1).length, g = L.filter((e) => e.ev === 'guarded' && e.hit === 1).length;
            uses += u; conn += h + g; full += h; cover += Math.min(1, ((h + g) * len) / res.t); n++;
          } });
        } finally { AD.AUTO_RACE.norm[r] = keep; }
      }
      console.log(`    ${id.padEnd(9)} ${(uses / n).toFixed(2)} / ${(conn / n).toFixed(2)} / ${(full / n).toFixed(2)}   ${Math.round(100 * cover / n)} %`);
    }
  }
}
if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
await server.close();
