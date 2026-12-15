// Le modèle d'économie de PA (l'atelier du combat consolidé, journal Passe CC1, `briefs/combat-atb-pa.md` § 4). Node seul, rien dans `src/` ne le lit.
// Un combattant qui alterne attaques simples et compétences, des attaques chargées du rival qui arrivent au hasard, des failles au hasard ; les durées viennent
// des mesures du duel actuel (84 duels de poule, sept rivaux, Ren au kit de départ). Indicatif : les essais du § 14 le confirment sur le vrai duel.
//   node tools/auto-pa-economy.mjs [--runs=300] [--json=<fichier>]
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const RUNS = +arg('runs', 300), T_END = 600, DT = 0.1;

const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// les mesures du duel actuel
const M = {
  lightCycle: 3.5,      // une attaque simple, de sa charge à la suivante (s) : 7,15 simples en ~25 s... calé sur 7,7 compétences + 7,15 simples par minute
  lightCharge: 2.16,    // sa charge seule (s)
  landP: 0.83,          // part des simples qui touchent au moins une fois (5,95 / 7,15)
  hitsPerLight: 1.48,   // coups qui touchent par simple (10,6 / 7,15)
  incoming: 2.8,        // attaques chargées d'un rival qui atteignent Ren, par minute
  faille: 0.8,          // failles par minute (une rupture par duel + quelques ouvertures)
  failleLen: [2.5, 4, 6, 10, 10],
};

// les kits : [nom, prix selon le rang, charge, seulement en faille]
const KITS = {
  'milieu (technique, super, garde, ultime)': (P) => [
    { n: 'Estoc', p: P.t, c: 3.7 }, { n: 'Tourbillon', p: P.s, c: 5.5 }, { n: 'Rempart', p: P.t, c: 3.2 }, { n: 'Taille', p: P.u, c: 5.0, f: true },
  ],
  'départ (Estoc, Poussée, Rempart, Ferveur)': (P) => [
    { n: 'Estoc', p: P.t, c: 3.7 }, { n: 'Poussée', p: P.u, c: 5.0, f: true }, { n: 'Rempart', p: P.t, c: 3.2 }, { n: 'Ferveur', p: P.t, c: 4.6 },
  ],
};

function run(cfg, seed) {
  const rnd = mulberry(seed), kit = KITS[cfg.kit](cfg.price);
  let t = 0, pa = cfg.pa0 ?? 1, act = null, rot = 0, failleEnd = -1, tipTempo = 0;
  const S = { skills: 0, ults: 0, ultsInFaille: 0, cancels: 0, react: 0, reactSkipped: 0, wasted: 0, income: 0, zero: 0, paSum: 0, lights: 0, steps: 0 };
  const L = (cfg.lightF ?? 1);
  const lightCycle = M.lightCycle - M.lightCharge * (1 - L);
  const gain = (n) => { const g = n; const room = cfg.cap - pa; const take = Math.min(room, g); pa += take; S.wasted += g - take; S.income += take; };
  const choose = () => {
    // faille : l'ultime d'abord
    if (failleEnd > t) { const u = kit.find((k) => k.f); if (u && pa >= u.p + (cfg.reserveUlt ?? 0)) return { type: 'skill', k: u, end: t + u.c }; }
    // une compétence à tour de rôle : gourmand (dès que les PA le permettent) ou patient (on garde de quoi payer l'ultime, on dépense au plafond)
    for (let i = 0; i < kit.length; i++) {
      const k = kit[(rot + i) % kit.length]; if (k.f) continue;
      const ok = cfg.policy === 'patient' ? (pa - k.p >= cfg.hold || pa >= cfg.cap) && pa >= k.p : pa >= k.p + cfg.reserve;
      if (ok) { rot = (rot + i + 1) % kit.length; return { type: 'skill', k, end: t + k.c }; }
    }
    const cyc = tipTempo > 0 ? lightCycle - 1.0 : lightCycle; if (tipTempo > 0) tipTempo--;
    return { type: 'light', end: t + cyc };
  };
  while (t < T_END) {
    // failles
    if (rnd() < (M.faille / 60) * DT && failleEnd < t) failleEnd = t + M.failleLen[Math.floor(rnd() * M.failleLen.length)];
    // fin d'une action
    if (act && t >= act.end) {
      if (act.type === 'light') {
        S.lights++;
        if (cfg.income === 'hit') { const p = M.hitsPerLight / 2; gain((rnd() < p ? 1 : 0) + (rnd() < p ? 1 : 0)); } // deux coups par simple, chacun touche à 74 %
        else if (rnd() < M.landP) gain(1);
      }
      act = null;
    }
    if (!act) act = choose(), act.start = t, (act.type === 'skill' && (pa -= act.k.p, S.skills++, act.k.f && (S.ults++, failleEnd > t && S.ultsInFaille++)));
    // attaque chargée du rival
    if (rnd() < (M.incoming / 60) * DT) {
      const rprice = pa >= 2 && rnd() < cfg.esquiveShare ? 2 : 1;
      if (rnd() < cfg.qReact) {
        if (pa >= rprice) {
          if (act && act.type === 'skill') { if (rnd() < cfg.qCancel) { S.cancels++; S.skills--; act = null; pa -= rprice; S.react++; if (cfg.riposte) tipTempo = 1; } else S.reactSkipped++; }
          else { pa -= rprice; S.react++; if (cfg.riposte) tipTempo = 1; }
        } else S.reactSkipped++;
      } else S.reactSkipped++;
    }
    if (pa <= 0) S.zero++; S.paSum += pa; S.steps++; t += DT;
  }
  const min = T_END / 60;
  return { skills: S.skills / min, ults: S.ults / min, react: S.react / min, cancels: S.cancels / min, skipped: S.reactSkipped / min, wasted: S.wasted / min, income: S.income / min, zero: S.zero / S.steps, meanPa: S.paSum / S.steps, lights: S.lights / min };
}

function avg(cfg) {
  const acc = {}; for (let i = 0; i < RUNS; i++) { const r = run(cfg, 1000 + i); for (const k of Object.keys(r)) acc[k] = (acc[k] || 0) + r[k] / RUNS; }
  return acc;
}

const base = { kit: 'milieu (technique, super, garde, ultime)', cap: 4, income: 'landed', lightF: 1, price: { t: 1, s: 2, u: 3 }, reserve: 1, hold: 3, policy: 'patient', qReact: 0.7, qCancel: 0.4, esquiveShare: 0.5, riposte: false };
const rows = [];
const add = (label, over) => { const cfg = { ...base, ...over, price: { ...base.price, ...(over.price || {}) } }; rows.push({ label, ...avg(cfg) }); };
add('0. gourmand, prix 1/2/3, plafond 4 (le défaut de la fiche)', { policy: 'greedy' });
add('1. patient, prix 1/2/3, plafond 4, revenu par simple qui touche', {});
add('2. idem, plafond 3', { cap: 3 });
add('3. idem, plafond 5', { cap: 5 });
add('4. idem, simple 20 % plus rapide', { lightF: 0.8 });
add('5. idem, simple 30 % plus rapide', { lightF: 0.7 });
add('6. idem, revenu par coup qui touche', { income: 'hit' });
add('7. simple 30 % plus rapide, plafond 3', { lightF: 0.7, cap: 3 });
add('8. simple 30 % plus rapide, plafond 5', { lightF: 0.7, cap: 5 });
add('9. simple 30 % plus rapide, riposte (simple suivante 1 s plus tôt)', { lightF: 0.7, riposte: true });
add('10. prix 1/1/2, simple 30 % plus rapide', { lightF: 0.7, price: { t: 1, s: 1, u: 2 } });
add('11. prix 1/2/3, revenu par coup, simple 20 % plus rapide', { income: 'hit', lightF: 0.8 });
add('12. prix 1/2/3, revenu par coup, simple 20 % plus rapide, plafond 5', { income: 'hit', lightF: 0.8, cap: 5 });
add('13. le joueur réagit à tout (q = 1), simple 30 % plus rapide', { lightF: 0.7, qReact: 1, qCancel: 0.6 });
add('14. le joueur réagit à tout (q = 1), revenu par coup, simple 20 % plus rapide', { income: 'hit', lightF: 0.8, qReact: 1, qCancel: 0.6 });
add('15. kit de départ, patient, simple 30 % plus rapide', { kit: 'départ (Estoc, Poussée, Rempart, Ferveur)', lightF: 0.7 });
const f = (x, d = 1) => x.toFixed(d).padStart(5);
console.log('configuration'.padEnd(66), 'comp/min  ult/min  react/min  annul/min  ratées/min  PA perdus/min  % à 0 PA  PA moyens  simples/min');
for (const r of rows) console.log(r.label.padEnd(66), f(r.skills), '   ', f(r.ults, 2), '   ', f(r.react), '    ', f(r.cancels, 2), '     ', f(r.skipped), '      ', f(r.wasted), '        ', f(100 * r.zero, 0), '     ', f(r.meanPa, 2), '     ', f(r.lights));
if (arg('json', '')) await import('node:fs').then((fs) => fs.writeFileSync(arg('json', ''), JSON.stringify(rows, null, 1)));
