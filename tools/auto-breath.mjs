// The breath of the skills measured (the operator's question of 06/12/2026, journal Passe SK5: « je veux par ailleurs determiner si on traite toujours l'usage des competences en
// combat par 2 pour tous avant un temps d'attente avant recharge a nouveau pour reutiliser ... ou on re-adapte car certains comme utilisable par 2 avant recharge peuvent aussi
// priver le rythme... il faut revoir cela »). Node only, `tools/auto-lab.mjs` as a library, nothing in `src/` reads this file.
//   node tools/auto-breath.mjs table [--levels=1,3,5] [--horizon=180]
//       the rule as it stands, skill by skill, pressed as soon as ready: its series (uses, gap, breath), its uses a minute, the length of its effect and how much of
//       the duel the effect covers (the union of its uses: a second use while the first still runs adds nothing)
//   node tools/auto-breath.mjs duels [--day=10] [--seeds=1..40] [--kit=t1,t4,d1,s1] [--levels=] [--hand=plan|ready]
//       duels of the game against the seven rivals (the lab's reference of the day): the uses and the effects' cover as played, and the time the four skills are all
//       out of breath (nothing to press)
process.argv.splice(2, 0, 'lib');
const LAB = await import('./auto-lab.mjs');
const { AU, AD, range, server, REF } = LAB;
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const mode = process.argv[3];
const R = AU.AUTO_RULES, B = AD.AUTO_BRUTE;
const f1 = (x) => x.toFixed(1), pc = (x) => `${Math.round(100 * x)}`;

/** the use times of a skill pressed as soon as it is ready: a series of `n` uses `g` s apart, then the breath `b` after the last */
export function schedule(n, g, b, horizon) {
  const t = []; let at = 0, used = 0;
  while (at < horizon) { t.push(at); used++; if (used >= n) { used = 0; at += b; } else at += g; }
  return t;
}
/** the share of [0, horizon] covered by the union of the intervals [t, t + d] */
export function cover(times, d, horizon) {
  let end = 0, sum = 0;
  for (const t of times) { const a = Math.max(t, end), z = Math.min(t + d, horizon); if (z > a) { sum += z - a; end = z; } else end = Math.max(end, z); }
  return sum / horizon;
}
/** what a skill's effect lasts, and on whom: its ward, its boost's length, the state it puts (the state's length times its own), the sap's wait */
export function effectOf(a) {
  if (a.ward) return { d: a.ward.dur, on: 'self', what: a.role === 'thorns' ? 'épines' : a.role === 'evade' ? 'esquive' : a.role === 'parry' ? 'parade' : 'protection' };
  if (a.role === 'slow') return { d: R.slow.dur, on: 'foe', what: 'ralentit' };
  if (a.role === 'haste') return { d: R.haste.dur, on: 'self', what: 'accélère' };
  if (a.role === 'load') return { d: R.load.dur, on: 'self', what: 'charge' };
  if (a.role === 'frenzy') return { d: R.frenzy.dur, on: 'self', what: 'fureur' };
  if (a.role === 'flurry') return { d: R.flurry.dur, on: 'self', what: 'rafale' };
  if (a.role === 'rally') return { d: R.rally.haste, on: 'self', what: 'ralliement' };
  if (a.role === 'sap') return { d: R.sap.delay, on: 'foe', what: 'attente' };
  if (a.inflict) return { d: R.states[a.inflict.state].dur * (a.inflict.dur ?? 1), on: 'foe', what: a.inflict.state };
  return null;
}
const RENS = Object.keys(AD.AUTO_ROLES).filter((id) => !/^m_/.test(id) && id !== 'heavy');

if (mode === 'table') {
  const levels = arg('levels', '1,3,5').split(',').map(Number), horizon = +arg('horizon', '180');
  console.log(`la règle d'aujourd'hui : séries de ${B.uses.join(', ')} usages selon le niveau, écart R ${B.gap.R} / M ${B.gap.M} / L ${B.gap.L} s entre deux usages, souffle de ${B.breath} s après le dernier ; pressé dès qu'il est prêt, sur ${horizon} s`);
  console.log(['compétence'.padEnd(11), 'rôle'.padEnd(10), 'écart', 'effet', 'sur', ...levels.map((l) => `niv.${l}: usages/min, couverture %`)].join('  '));
  const rows = [];
  for (const id of RENS) {
    const a = AD.autoSkill(id, 1), role = AD.AUTO_ROLES[id], e = effectOf(a), cells = [];
    for (const lv of levels) {
      const x = AD.autoSkill(id, lv), t = schedule(x.uses, x.cooldown, x.breath ?? 0, horizon);
      cells.push(`${f1(t.length / horizon * 60)}/min${e ? `, ${pc(cover(t, e.d, horizon))} %` : ''}`);
    }
    rows.push({ id, role: role.role, gap: role.gap, e, cells });
    console.log([id.padEnd(11), role.role.padEnd(10), `${role.gap}${B.gap[role.gap]}`.padEnd(5), e ? `${e.what} ${f1(e.d)} s` : '—', e?.on ?? '', ...cells].join('  '));
  }
}

// ------------------------------------------------------------------------------------------------------------------------------- simulated duels
/** a hand that presses every skill as soon as it is ready (the automatic's own test of « usable », its effect not running) */
const spam = (v, x) => {
  const s = AU.planChoice(v, x, x.skills.map(() => 'ready'));
  return s ?? (AU.heavyWhen(v, x) ? x.heavy : x.light);
};
if (mode === 'duels') {
  const day = +arg('day', '10'), seeds = range(arg('seeds', '1..40')), kit = arg('kit', 't1,t4,d1,s1').split(','), hand = arg('hand', 'plan');
  const st = day >= 10 ? 2 : day >= 6 ? 1 : 0, rd = st === 0 ? AD.autoRound(day) : 0, Rr = REF[day];
  const rivals = Object.keys(LAB.ST.RIVAL_SHEETS);
  const lv = Object.fromEntries([...kit, 'heavy'].map((id) => [id, id === 't1' ? Rr.t1 : id === 't4' ? Rr.t4 : 3]));
  const per = Object.fromEntries(kit.map((id) => [id, { uses: 0, cover: 0, idle: 0, n: 0 }]));
  let idleAll = 0, longestIdle = [], total = 0, duels = 0, wins = 0;
  for (const id of rivals) for (const s of seeds) {
    const A = AD.autoRen(Rr, { loadout: kit, levels: lv }, { weapon: Rr.weapon, gear: [Rr.weapon], pieceViv: 0 }), Bf = AD.autoFoe(id, AD.autoRaceSheet(id, st, rd, { preparation: Rr.prep }), { stage: st });
    const r = AU.autoDuel(A, Bf, 7000 + s * 131 + st * 7 + rd, { log: true, ...(hand === 'ready' ? { deciders: { player: spam } } : {}) });
    const T = r.t; total += T; duels++; if (AU.autoWinner(r) === 0) wins++;
    const uses = Object.fromEntries(kit.map((k) => [k, []]));
    for (const e of r.log) if (e.ev === 'charge' && e.who === A.id && uses[e.act]) uses[e.act].push(e);
    // when each skill is out of breath: from a use (a gap's wait, or the breath after the last of a series) to the next time it is ready
    const out = [];
    for (const x of A.skills) {
      const u = uses[x.id].map((e) => e.t), e = effectOf(x), o = per[x.id];
      o.uses += u.length; o.n++;
      if (e) o.cover += cover(uses[x.id].map((c) => c.at), e.d, T);
      let used = 0, iv = [];
      if (x.regen) {
        // a stock (BRUTE.regen): out of uses until the first spent charge comes back, else only the gap between two uses
        const back = [];
        for (const t of u) { while (back.length && back[0] <= t) back.shift(); back.push(Math.max(t, back.length ? back[back.length - 1] : t) + x.regen); iv.push([t, back.length >= x.uses ? Math.max(back[0], t + x.cooldown) : t + x.cooldown]); }
      } else for (const t of u) { used++; if (used >= x.uses) { used = 0; iv.push([t, t + x.breath]); } else iv.push([t, t + x.cooldown]); }
      out.push(iv);
    }
    // the time all four are out together (the hand has nothing to press), and the longest stretch of it
    const pts = [...new Set([0, T, ...out.flat().flat()])].filter((t) => t >= 0 && t <= T).sort((a, b) => a - b);
    let run = 0, best = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const mid = (pts[i] + pts[i + 1]) / 2, all = out.every((iv) => iv.some(([a, b]) => mid >= a && mid < b));
      if (all) { run += pts[i + 1] - pts[i]; idleAll += pts[i + 1] - pts[i]; best = Math.max(best, run); } else run = 0;
    }
    longestIdle.push(best);
  }
  console.log(`jour ${day}, ${duels} duels (${seeds.length} graines × 7 rivaux), ${hand === 'ready' ? 'main qui appuie dès que prêt' : 'plan automatique'}, kit ${kit.join(' ')} : Ren gagne ${pc(wins / duels)} %, durée moyenne ${f1(total / duels)} s`);
  for (const x of AD.autoRen(Rr, { loadout: kit, levels: lv }, { weapon: Rr.weapon, gear: [Rr.weapon], pieceViv: 0 }).skills) {
    const o = per[x.id], e = effectOf(x);
    console.log(`  ${x.id.padEnd(10)} ${x.role.padEnd(9)} ${f1(o.uses / o.n)} usages par duel (${f1(o.uses / (total / 60))} /min)${e ? `, ${e.what} ${f1(e.d)} s sur ${e.on === 'self' ? 'Ren' : 'l’adversaire'} : couvre ${pc(o.cover / o.n)} % du duel` : ''}`);
  }
  console.log(`  les quatre à bout de souffle ensemble : ${pc(idleAll / total)} % du temps ; le plus long creux ${f1(longestIdle.reduce((a, b) => a + b, 0) / longestIdle.length)} s en moyenne (max ${f1(Math.max(...longestIdle))} s)`);
}
await server.close();
