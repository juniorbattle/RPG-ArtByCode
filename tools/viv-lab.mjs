// The Speed (Vivacité) measured before the permanent training is settled (journal Passe CC22, the operator's QT-3 and the finding of journal Passe CC21 « la Vivacité domine »;
// Node alone, tools/auto-lab.mjs as a library, nothing in src/ reads it).
//   node tools/viv-lab.mjs iso   [--seeds=1..100] [--days=4,6,10] [--points=1,3] [variant]
//       the reference Ren of a day with +n points in ONE stat (health +20 n), against the seven rivals: the win rate over the control and the duel's length
//   node tools/viv-lab.mjs parts [--seeds=1..100] [--days=4,6,10] [--points=3]
//       Speed's effects taken apart (the same +n points of Speed with the critical hit off, the chain off, both off, the charge's exponent lowered: the rules for BOTH fighters)
//   node tools/viv-lab.mjs rows  [--seeds=1..100] [--days=4,6,10] [--points=3] --rows="name|vk=..,crit=..,chain=..,tp=.."  (one row per ';')
//       the same table under candidate rules, one line each: the gain of +n in each stat over the control (the gap to close is VIV against the others)
//   node tools/viv-lab.mjs games [--draught=<hp> --perm=1|0]  (the draught of Sister Anwen: its health, for good (1) or for one bout (0); QT-2)
//   node tools/viv-lab.mjs games [--seeds=101..200] [--policies=planner,reference,curious] [--trainers=,atk,def,end,viv,hp] [--caps=3:60] [--vivcap=n] [variant]
//       whole games of the TournamentLab: titles, finals, bouts won; `--trainers` puts every session (two before a bout) of a policy into ONE stat (the case the cap is for)
// A variant (the same keys for every command): `--vk=<k>` Ren's charge time × (10 / Speed)^k (1 today; the rivals keep their own tempo: their sheets are re-expressed, not touched),
// `--crit=<f>` and `--chain=<f>` the per-point chance of the critical hit and of a longer chain × f, `--tp=<f>` a training session's size × f (and the caps with it).
// All switches are laboratory transforms of src/combat/auto.ts and stats.ts (globalThis.__vivK, __trainPoint); the game is untouched.
import fs from 'node:fs';
process.argv.splice(2, 0, 'lib');
globalThis.__draught = null; globalThis.__draughtPerm = false;
globalThis.__vivK = 1; globalThis.__trainPoint = +((process.argv.find((x) => x.startsWith('--tp=')) ?? '--tp=1').slice(5));
globalThis.__labPlugins = [{ name: 'viv-lab', enforce: 'post', transform(code, id) {
  const p = id.replace(/\\/g, '/');
  if (p.endsWith('/src/combat/auto.ts')) {
    const head = 'const speed = (f) => f.x.tempo / Math.max(1, f.x.viv);';
    if (!code.includes(head)) throw new Error('speed() was not found in auto.ts');
    return code.replace(head, "const speed = (f) => (f.x.id === 'ren' ? f.x.tempo / (10 * Math.pow(Math.max(1, f.x.viv) / 10, globalThis.__vivK)) : f.x.tempo / Math.max(1, f.x.viv));");
  }
  if (p.endsWith('/src/combat/stats.ts')) {
    if (!code.includes('export const TRAIN_POINT = 1;') || !code.includes('export const TRAIN_HP = 20;')) throw new Error('TRAIN_POINT was not found in stats.ts');
    return code.replace('export const TRAIN_POINT = 1;', 'export const TRAIN_POINT = globalThis.__trainPoint;').replace('export const TRAIN_HP = 20;', 'export const TRAIN_HP = 20 * globalThis.__trainPoint;');
  }
  if (p.endsWith('/src/simulation/v2questData.ts')) {
    const head = 'export const draughtHp = (s) => s.flags.draught === true ? QUEST.draughtHp : 0;';
    const alt = code.match(/export const draughtHp = [^\n]*\n/);
    if (!alt) throw new Error('draughtHp was not found');
    return code.replace(alt[0], 'export const draughtHp = (s) => (s.flags.draught === true || (globalThis.__draughtPerm && s.flags.draught === \'drunk\')) ? (globalThis.__draught ?? QUEST.draughtHp) : 0;\n');
  }
  return null;
} }];
const LAB = await import('./auto-lab.mjs');
const { AU, AD, ST, range, duelsOf, server, applySets } = LAB;
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const list = (s) => String(s).split(',').filter(Boolean);
const seeds = range(arg('seeds', '1..100')), DAYS = list(arg('days', '4,6,10')).map(Number), POINTS = list(arg('points', '1,3')).map(Number);
const cmd = process.argv[3];
const R0 = JSON.parse(JSON.stringify({ crit: AU.AUTO_RULES.crit, chain: AU.AUTO_RULES.chain }));
/** put a variant's numbers in force (each call starts from today's) */
function setVariant(v = {}) {
  globalThis.__vivK = v.vk ?? 1;
  AU.AUTO_RULES.crit.perViv = R0.crit.perViv * (v.crit ?? 1); AU.AUTO_RULES.chain.perViv = R0.chain.perViv * (v.chain ?? 1);
}
const parseVariant = (s) => Object.fromEntries(String(s || '').split(',').filter(Boolean).map((kv) => { const [k, x] = kv.split('='); return [k, +x]; }));
const cliVariant = () => Object.fromEntries(['vk', 'crit', 'chain'].filter((k) => arg(k)).map((k) => [k, +arg(k)]));

/** win rate and mean length of the reference Ren of a day with a stat raised, over the seven rivals */
function winOf(day, stat, pts) {
  const key = stat, add = stat === 'hp' ? pts * 20 : pts, ref = LAB.REF[day], was = ref[key];
  if (stat !== 'none') ref[key] = was + add;
  let w = 0, n = 0, T = 0;
  try { for (const o of duelsOf({ day, seeds })) { w += o.w; n += o.n; T += o.t.reduce((a, b) => a + b, 0); } } finally { if (stat !== 'none') ref[key] = was; }
  return { win: 100 * w / n, len: T / n };
}
const fmt = (x) => `${x.win.toFixed(1).padStart(5)} % ${x.len.toFixed(0).padStart(4)} s`;
const sgn = (x) => (x >= 0 ? '+' : '') + x.toFixed(1);
function rowOf(name, v, pts) {
  setVariant(v);
  const line = [];
  for (const day of DAYS) {
    const c = winOf(day, 'none', 0), r = {};
    for (const s of ['atk', 'def', 'end', 'viv', 'hp']) r[s] = winOf(day, s, pts).win - c.win;
    line.push(`d${day} ctl ${c.win.toFixed(0)}%: atk ${sgn(r.atk)} def ${sgn(r.def)} end ${sgn(r.end)} VIV ${sgn(r.viv)} hp(+${pts * 20}) ${sgn(r.hp)}`);
  }
  console.log(`${name.padEnd(34)} +${pts}: ${line.join('  |  ')}`);
}
try {
  if (cmd === 'iso') {
    setVariant(cliVariant());
    for (const day of DAYS) {
      const c = winOf(day, 'none', 0);
      console.log(`day ${day}  control ${fmt(c)}`);
      for (const stat of ['atk', 'def', 'end', 'viv', 'hp']) console.log(`  ${stat.padEnd(4)} ${POINTS.map((p) => { const x = winOf(day, stat, p); return `+${p}: ${fmt(x)} (${sgn(x.win - c.win)})`; }).join('   ')}`);
    }
  } else if (cmd === 'parts') {
    for (const [name, set, vk] of [['today', '', 1], ['no crit', 'RULES.crit.perViv=0', 1], ['no chain', 'RULES.chain.perViv=0', 1], ['no crit, no chain', 'RULES.crit.perViv=0,RULES.chain.perViv=0', 1]]) {
      AU.AUTO_RULES.crit.perViv = R0.crit.perViv; AU.AUTO_RULES.chain.perViv = R0.chain.perViv; applySets(set); globalThis.__vivK = vk;
      const pts = POINTS[POINTS.length - 1], line = [];
      for (const day of DAYS) { const c = winOf(day, 'none', 0); line.push(`d${day} ctl ${c.win.toFixed(0)}%: atk ${sgn(winOf(day, 'atk', pts).win - c.win)} VIV ${sgn(winOf(day, 'viv', pts).win - c.win)}`); }
      console.log(`${name.padEnd(22)} +${pts}: ${line.join('  |  ')}`);
    }
  } else if (cmd === 'rows') {
    for (const spec of arg('rows', 'today|').split(';')) { const [name, v] = spec.split('|'); rowOf(name, parseVariant(v), POINTS[POINTS.length - 1]); }
  } else if (cmd === 'games') {
    const v = cliVariant(); setVariant(v);
    if (arg('draught')) { globalThis.__draught = +arg('draught'); globalThis.__draughtPerm = arg('perm', '1') === '1'; }
    const tp = globalThis.__trainPoint;
    const [capA, capH] = arg('caps', '3:60').split(':').map(Number);
    Object.assign(ST.TRAIN_STAT_CAP, { atk: capA * tp, def: capA * tp, end: capA * tp, viv: capA * tp, hp: capH * tp });
    if (arg('vivcap')) ST.TRAIN_STAT_CAP.viv = +arg('vivcap');
    const A = await server.ssrLoadModule('/src/simulation/advance.ts'), L = LAB.LAB;
    const wrap = (base, stat) => ({ ...base, choose: (st, ...rest) => {
      if (st.slot !== 'evening' && st.player.training < 2) {
        const ok = (x) => A.actions(x).some((o) => o.action.type === 'train' && o.action.stat === stat && !o.reason);
        const t = A.actions(st).find((o) => o.action.type === 'train' && o.action.stat === stat && !o.reason);
        if (t) return t.action;
        if (st.place !== 'training' && ok({ ...st, place: 'training' })) return { type: 'move', to: 'training' };
      }
      return base.choose(st, ...rest);
    } });
    for (const pn of list(arg('policies', 'planner,reference,curious'))) for (const tr of String(arg('trainers', ',atk,def,end,viv,hp')).split(',')) {
      let policy = L.POLICIES[pn]; if (tr) policy = wrap(policy, tr);
      const r = L.labReport(range(arg('seeds', '101..200')), policy, 'v2');
      console.log(`${(pn + (tr ? '+' + tr : '')).padEnd(16)} titles ${(100 * r.v2.champion).toFixed(1).padStart(5)} %  final ${(100 * r.v2.finalist).toFixed(1).padStart(5)} %  cut ${(100 * r.v2.madeCut).toFixed(1).padStart(5)} %  bouts won ${(100 * r.rates.playerWins).toFixed(1).padStart(5)} %`);
    }
  } else console.log('commands: iso | parts | rows | games');
} finally { await server.close(); }
void fs; void AD;
