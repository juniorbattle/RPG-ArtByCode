// The laboratory of the skills' combinations (the operator's note on CS-8 of the sheet of the conditional skills, word for word « Cela peut etre une bonne combinaison de
// competences a avoir dans son set-up, c'est une direction qui peut etre tres interessante de maniere generale, on va s'y concentrer... »). Node only, tools/auto-lab.mjs
// as a library; nothing in src/ reads this file, and it changes no rule of the game.
//   node tools/auto-synergy.mjs [--stage=0,1,2] [--seeds=1..120] [--only=<group>,...] [--json=f]   the pairs of the catalogue
//   node tools/auto-synergy.mjs --stacks [--stage=1] [--seeds=..]        how big a blow gets when the amplifiers pile up
//   node tools/auto-synergy.mjs --candidates [--seeds=1..80]             what the decision sheet proposes, each candidate put into the duel by a transform of
//                                                                       src/combat/auto.ts as it is loaded (it stops with the name of a line it did not find)
// A pair is a piece that sets something up (a skill, or a weapon) and a skill that reads it. Four kits on AC-12's test (each rival at the level where the start kit wins
// 85 / 65 / 50 % against it, every offensive skill at its reference level): the start kit, with the first alone, with the second alone, with both, each in a place of its
// own. The combination's worth over its parts = both − first − second + start (in points of bouts won): above 0 the two feed each other, about 0 they only add up, under
// 0 they get in each other's way. Beside it, the mean damage of one landed blow of the second skill without the first and with it (stage 1, half the seeds): how often its
// moment is there; and the biggest one with it, as a share of the opponent's life.
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const MODE = process.argv.includes('--candidates') ? 'candidates' : process.argv.includes('--stacks') ? 'stacks' : 'pairs';

/** [what sets up, what reads it]; `w:<weapon>` a weapon worn */
export const PAIRS = {
  états: [['q_dust', 'c_burst'], ['q_hex', 'c_burst'], ['q_palsy', 'c_burst'], ['w:viper-blade', 'c_burst'], ['w:ember-sword', 'c_burst'], ['w:mirror-blade', 'c_burst'],
    ['w:serrated-cutlass', 'c_burst'], ['w:hex-falchion', 'c_burst'], ['w:torpor-rapier', 'c_burst'], ['m_riposte', 'c_burst'], ['m_cleave', 'c_burst']],
  protection: [['d1', 'c_bash'], ['k_iron', 'c_bash'], ['q_thorns', 'c_bash'], ['k_parry', 'c_bash'], ['n_sidestep', 'c_bash']],
  défense: [['d1', 'c_counter'], ['k_iron', 'c_counter'], ['k_parry', 'c_counter'], ['n_sidestep', 'c_counter']],
  jauge: [['t3', 'c_topple'], ['m_wild', 'c_topple'], ['k_focus', 'c_topple'], ['c_topple', 't4']],
  faille: [['k_sunder', 't4'], ['m_shoulder', 't4'], ['k_feint', 't4'], ['k_parry', 't4']],
  enchaînement: [['t1', 'c_chain'], ['t4', 'c_chain'], ['c_first', 'c_chain'], ['t3', 'c_chain']],
  'à sec': [['t4', 'c_allin'], ['s1', 'c_allin'], ['c_first', 'c_allin'], ['q_rally', 'c_allin']],
  'santé basse': [['q_fury', 'q_last'], ['q_fury', 'c_brink'], ['c_brink', 'q_last']],
  amplificateurs: [['k_focus', 't4'], ['k_focus', 'c_chain'], ['q_fury', 't4'], ['q_fury', 'c_first'], ['q_rally', 't4'], ['q_flurry', 'w:viper-blade']],
};
/** kits whose amplifiers pile up: a conditional or ultimate blow, with the load, the frenzy, a state or an opener */
const STACKS = [
  ['t1', 't4', 'd1', 's1'], ['c_chain', 't1', 'q_fury', 'k_focus'], ['c_first', 'c_chain', 'q_fury', 'k_focus'], ['c_burst', 'q_dust', 'q_fury', 'k_focus'],
  ['c_topple', 't3', 'q_fury', 'k_focus'], ['t4', 'k_sunder', 'q_fury', 'k_focus'], ['c_allin', 't4', 'q_fury', 'k_focus'], ['c_chain', 'q_last', 'q_fury', 'k_focus'],
];
const BASE = ['t1', 't4', 'd1', 's1'];
/** what holds a place whose start skill is one of the pair's own (so that « without it » really is without it) */
const FILL = [['t2'], ['m_lunge', 't2'], ['k_iron'], ['k_cry']];

// the candidates of the sheet, off until a global says otherwise: __bigOnly (Follow-through counts after an ultimate or a super only), __dryN (All In wants this many
// skills dry), __wide ('slow' the Detonation also on a slowed or disarmed opponent, 'sap' on a sapped one too), __cap (a blow takes at most this share of a life)
if (MODE === 'candidates') {
  globalThis.__labPlugins = [{ name: 'synergy-candidates', enforce: 'pre', transform(code, id) {
    if (!id.split(String.fromCharCode(92)).join('/').endsWith('/src/combat/auto.ts')) return null;
    let out = code.split('\r\n').join('\n');
    const swap = (a, b) => { if (out.split(a).length !== 2) throw new Error(`auto-synergy: line not found once in src/combat/auto.ts: ${a}`); out = out.replace(a, () => b); };
    swap('x.skillId !== x.id;\n', 'x.skillId !== x.id && (!globalThis.__bigOnly || globalThis.__bigOnly.has(x.skillId));\n');
    swap('const dry = f.x.skills.some(', 'const dry = f.x.skills.filter(');
    swap('>= (s.uses ?? Infinity));\n  let statesUntil', '>= (s.uses ?? Infinity)).length >= (globalThis.__dryN ?? 1);\n  let statesUntil');
    swap('return { at, id, defAt: f.defAt,', 'if (globalThis.__wide) statesUntil = Math.max(statesUntil, g.slowUntil, g.strippedUntil ?? 0, globalThis.__wide === \'sap\' ? g.sappedUntil ?? 0 : 0);\n  return { at, id, defAt: f.defAt,');
    swap('g.cd[s.id] = Math.max(g.cd[s.id] ?? 0, t + R.sap.delay);\n', 'g.cd[s.id] = Math.max(g.cd[s.id] ?? 0, t + R.sap.delay);\n      g.sappedUntil = t + R.sap.delay;\n');
    swap('{ g.ward = null; g.hasteUntil', '{ g.strippedUntil = t + 12; g.ward = null; g.hasteUntil');
    swap('const dmg = Math.max(1, Math.round((a.power ?? 0) * share * k));', 'const dmg = Math.min(Math.ceil((globalThis.__cap ?? 9) * g.maxHp), Math.max(1, Math.round((a.power ?? 0) * share * k)));');
    return { code: out, map: null };
  } }];
}

process.argv.splice(2, 0, 'lib');
const LAB = await import('./auto-lab.mjs');
const { AD, AU, server } = LAB;
if (MODE !== 'candidates' && !process.argv.includes('--equal')) process.argv.push('--equal');
const RIVALS = Object.keys(LAB.ST.RIVAL_SHEETS);

/** `fn` with `rival` at the level where the start kit wins the stage's target against it */
const atLevel = (rival, levels, fn) => { const keep = AD.AUTO_RACE.norm[rival]; AD.AUTO_RACE.norm[rival] = keep * levels[rival]; try { return fn(); } finally { AD.AUTO_RACE.norm[rival] = keep; } };

/** the blows of `id` (null: every blow of Ren's) that land (guarded or not) on the duels of a kit, at stage `stage` against each rival at its level: their mean damage,
 *  the biggest as a share of the opponent's whole life, the bouts won and the bouts where one blow takes more than a quarter of a life */
function blowsOf(kit, id, stage, levels, some) {
  const day = LAB.STAGE_DAY[stage], R = LAB.weaponSwap(LAB.REF[day], kit.weapon), round = stage === 0 ? AD.autoRound(day) : 0;
  let sum = 0, n = 0, top = 0, topAct = '', duels = 0, wins = 0, heavy = 0;
  const lv = Object.fromEntries([...kit.loadout, 'heavy'].map((x) => [x, AD.AUTO_SKILLS[x]?.family === 'offensive' && x !== 'heavy' ? (AD.skillRank(x) === 'ultimate' ? R.t4 : AD.skillRank(x) === 'technique' ? R.t1 : 1) : 1]));
  for (const rival of RIVALS) atLevel(rival, levels, () => {
    for (const s of some) {
      const A = AD.autoRen(R, { loadout: kit.loadout, levels: lv }, { weapon: R.weapon, gear: [R.weapon], pieceViv: LAB.GE.GEAR[R.weapon]?.fx?.viv ?? 0 });
      const B = AD.autoFoe(rival, AD.autoRaceSheet(rival, stage, round, { preparation: R.prep }), { stage });
      const r = AU.autoDuel(A, B, 7000 + s * 131 + stage * 7 + round, { log: true });
      // the opponent's whole life: what it had before the first blow Ren lands
      let full = 0, most = 0;
      for (const e of r.log) {
        if (e.who !== A.id || (e.ev !== 'hit' && e.ev !== 'guarded')) continue;
        full ||= e.hp + e.dmg;
        if (id !== null && e.act !== id) continue;
        sum += e.dmg; n++; most = Math.max(most, e.dmg / full);
        if (e.dmg / full > top) { top = e.dmg / full; topAct = e.act; }
      }
      duels++; if (AU.autoWinner(r) === 0) wins++; if (most > 0.25) heavy++;
    }
  });
  return { mean: n ? sum / n : 0, top, topAct, wins: wins / duels, heavy: heavy / duels };
}

const pts = (v) => String(Math.round(100 * v)).padStart(4);

if (MODE === 'stacks') {
  const stage = +arg('stage', '1'), seeds = LAB.range(arg('seeds', '1..120')), levels = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds);
  console.log(`étape ${stage}, ${seeds.length} graines, sept rivaux : le kit, les combats gagnés, le plus gros coup de Ren en part de la vie de l'adversaire, et les combats où un coup en ôte plus du quart`);
  for (const loadout of STACKS) {
    const r = blowsOf({ loadout }, null, stage, levels, seeds);
    console.log(`  ${loadout.join(', ').padEnd(36)} gagnés ${pts(r.wins)} %   plus gros coup ${Math.round(100 * r.top)} % (${r.topAct})   un coup de plus du quart : ${Math.round(100 * r.heavy)} % des combats`);
  }
} else if (MODE === 'candidates') {
  const seeds = LAB.range(arg('seeds', '1..80')), when = JSON.stringify(AU.AUTO_RULES.when);
  const big = new Set(Object.keys(AD.AUTO_ROLES).filter((i) => AD.skillRank(i) !== 'technique'));
  const set = (o = {}) => {
    Object.assign(AU.AUTO_RULES.when, JSON.parse(when));
    for (const [role, p] of Object.entries(o.when ?? {})) Object.assign(AU.AUTO_RULES.when[role], p);
    globalThis.__bigOnly = o.bigOnly ? big : null; globalThis.__dryN = o.dryN; globalThis.__wide = o.wide; globalThis.__cap = o.cap;
  };
  const LV = {}, levelsOf = (stage) => { set(); return (LV[stage] ??= LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds)); };
  /** the bouts won by a kit over the stages and the seven rivals; `level`: every skill at it (null: the reference's levels) */
  const won = (loadout, level, stages = [0, 1, 2]) => {
    let sum = 0;
    for (const stage of stages) for (const rival of RIVALS) {
      const levels = LV[stage];
      sum += atLevel(rival, levels, () => LAB.duelsOf({ day: LAB.STAGE_DAY[stage], loadout, seeds, stage, foes: [rival], ...(level ? { levels: Object.fromEntries([...loadout, 'heavy'].map((x) => [x, x === 'heavy' ? 1 : level])) } : {}) })[0].w);
    }
    return sum / (seeds.length * stages.length * RIVALS.length);
  };
  for (const stage of [0, 1, 2]) levelsOf(stage);

  console.log(`\n1. La place d'une compétence, les quatre au même niveau (${seeds.length} graines, trois étapes, sept rivaux)`);
  console.log('   X'.padEnd(38), 'X, Estoc, Peau de fer, Ferveur N1 N3 | Taille éclair, Estoc, Peau de fer, X  N1 N3');
  for (const [name, first, fourth, o] of [
    ['kit de départ', 't1', 's1'], ['Lame vive', 'm_lunge', 'm_lunge'], ['Frappe au poignet', 'n_wrist', 'n_wrist'],
    ['Dans la foulée, aujourd’hui (×6)', 'c_chain', 'c_chain'], ['Dans la foulée à ×4', 'c_chain', 'c_chain', { when: { chain: { mul: 4 } } }],
    ['Dans la foulée après ultime ou super', 'c_chain', 'c_chain', { bigOnly: true }],
    ['Tout pour le tout, aujourd’hui (×5,5)', 'c_allin', 'c_allin'], ['Tout pour le tout à ×4', 'c_allin', 'c_allin', { when: { allin: { mul: 4 } } }],
    ['Tout pour le tout, deux autres à sec', 'c_allin', 'c_allin', { dryN: 2 }],
  ]) {
    set(o);
    console.log(`   ${name.padEnd(38)}${pts(won([first, 't4', 'd1', 's1'], 1))}${pts(won([first, 't4', 'd1', 's1'], 3))}          |          ${pts(won(['t1', 't4', 'd1', fourth], 1))}${pts(won(['t1', 't4', 'd1', fourth], 3))}`);
  }

  console.log('\n2. La Détonation et les affaiblissements (N1 N3) : aujourd’hui | aussi ralenti ou désarmé | aussi sapé');
  for (const loadout of [['c_burst', 't4', 'd1', 'k_cry'], ['c_burst', 't4', 'd1', 'n_disarm'], ['c_burst', 't4', 'd1', 'n_wrist'], ['c_burst', 't4', 'd1', 'q_hex']]) {
    const row = [undefined, 'slow', 'sap'].map((wide) => { set({ wide }); return `${pts(won(loadout, 1))}${pts(won(loadout, 3))}`; });
    console.log(`   ${loadout.join(', ').padEnd(36)}${row.join('  |')}`);
  }

  console.log('\n3. Un plafond au coup (part de la vie), niveaux de la référence, tableau et finale : sans | 50 % | 40 %');
  for (const loadout of [...STACKS, ['t1', 't4', 'd1', 'c_chain'], ['c_burst', 'q_hex', 't4', 'd1']]) {
    const row = [undefined, 0.5, 0.4].map((cap) => { set({ cap }); return pts(won(loadout, null, [1, 2])); });
    console.log(`   ${loadout.join(', ').padEnd(36)}${row.join('  |')}`);
  }
  set();
} else {
  const slotOf = (id) => { const f = AD.AUTO_SKILLS[id]?.family; return AD.skillRank(id) === 'ultimate' ? 1 : f === 'offensive' ? 0 : f === 'defensive' ? 2 : 3; };
  /** the four kits of a pair: {none, first, second, both}. Each skill of the pair has its own place; without it that place holds the start skill, or a filler when the
   *  start skill there is one of the pair's */
  const kitsOf = (pair) => {
    const used = [], put = pair.map((x) => {
      if (x.startsWith('w:')) return { weapon: x.slice(2) };
      if (!AD.AUTO_ROLES[x]) throw new Error(`no skill ${x}`);
      const slot = [slotOf(x), 0, 3, 2, 1].find((s) => !used.includes(s));
      used.push(slot);
      return { slot, id: x };
    });
    const none = [...BASE];
    none.forEach((id, s) => { if (pair.includes(id)) none[s] = FILL[s].find((f) => !pair.includes(f) && !none.includes(f)); });
    const make = (list) => {
      const loadout = [...none]; let weapon;
      for (const p of list) if (p.weapon) weapon = p.weapon; else loadout[p.slot] = p.id;
      if (new Set(loadout).size !== 4 || loadout.includes(undefined)) throw new Error(`no kit for ${pair.join(' + ')}: ${loadout.join(', ')}`);
      return { loadout, weapon };
    };
    return { none: make([]), first: make([put[0]]), second: make([put[1]]), both: make(put) };
  };
  const only = arg('only') ? arg('only').split(',') : Object.keys(PAIRS);
  const key = (k) => `${k.loadout.join('.')}${k.weapon ? `+${k.weapon}` : ''}`;
  const jobs = only.flatMap((g) => { if (!PAIRS[g]) throw new Error(`no group ${g}`); return PAIRS[g].map((p) => ({ g, p, K: kitsOf(p) })); });
  const refused = jobs.filter((j) => AD.kitRankFault(j.K.both.loadout));
  for (const j of refused) console.log(`refusée (une ultime et une super au plus) : ${j.p.join(' + ')}`);
  const kept = jobs.filter((j) => !refused.includes(j));
  for (const j of kept) for (const k of Object.values(j.K)) LAB.KITS[key(k)] = k;
  const names = [...new Set(kept.flatMap((j) => Object.values(j.K).map(key)))];

  const seeds = LAB.range(arg('seeds', '1..120')), stages = arg('stage', '0,1,2').split(',').map(Number);
  const W = Object.fromEntries(names.map((n) => [n, []])), LEVELS = {};
  for (const stage of stages) {
    const levels = (LEVELS[stage] = LAB.rivalLevels(stage, LAB.STAGE_TARGET[stage], seeds));
    const T = LAB.kitsTableByRival(stage, seeds, names, levels);
    for (const n of names) for (const r of RIVALS) W[n].push({ stage, rival: r, w: T[n][r] });
    console.log(`étape ${stage} mesurée (${names.length} kits)`);
  }
  const mean = (n, f = () => true) => { const x = W[n].filter(f); return x.reduce((s, y) => s + y.w, 0) / x.length; };
  const out = [];
  console.log(`\n${stages.length} étapes, ${RIVALS.length} rivaux, ${seeds.length} graines : combats gagnés en %`);
  console.log(`${'paire'.padEnd(36)} départ  1re  2de  les deux   combinaison (par étape)      un coup de la 2de, sans → avec`);
  for (const j of kept) {
    const v = Object.fromEntries(Object.entries(j.K).map(([k, kit]) => [k, mean(key(kit))]));
    const syn = v.both - v.first - v.second + v.none;
    const byStage = stages.map((s) => { const f = (y) => y.stage === s; return mean(key(j.K.both), f) - mean(key(j.K.first), f) - mean(key(j.K.second), f) + mean(key(j.K.none), f); });
    const id = j.p[1], stage = stages.includes(1) ? 1 : stages[0], some = seeds.slice(0, Math.ceil(seeds.length / 2));
    const blows = !id.startsWith('w:') && AD.AUTO_SKILLS[id]?.family === 'offensive' ? [blowsOf(j.K.second, id, stage, LEVELS[stage], some), blowsOf(j.K.both, id, stage, LEVELS[stage], some)] : null;
    console.log(`${`[${j.g}] ${j.p.join(' + ')}`.padEnd(36)} ${pts(v.none)} ${pts(v.first)} ${pts(v.second)} ${pts(v.both)}        ${syn >= 0 ? '+' : ''}${(100 * syn).toFixed(1)}  (${byStage.map((x) => (100 * x).toFixed(0)).join(' / ')})${blows ? `      ${Math.round(blows[0].mean)} → ${Math.round(blows[1].mean)}, le plus gros ${Math.round(100 * blows[1].top)} % de sa vie` : ''}`);
    out.push({ group: j.g, pair: j.p, ...v, synergy: syn, byStage, blows, kits: Object.fromEntries(Object.entries(j.K).map(([k, kit]) => [k, key(kit)])) });
  }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
}
await server.close();
