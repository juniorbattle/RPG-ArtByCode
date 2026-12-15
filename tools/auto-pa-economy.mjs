// Le modèle d'économie de PA (l'atelier du combat consolidé, journal Passes CC1 / CC3, `briefs/combat-atb-pa.md` § 4). Node seul, rien dans `src/` ne le lit.
// Un combattant qui alterne attaques simples (à un ou plusieurs coups) et compétences ; des attaques chargées du rival qui arrivent au hasard ; des failles au
// hasard. Les durées viennent des mesures du duel actuel (84 duels de poule, sept rivaux, Ren au kit de départ). INDICATIF : les essais du § 14 le confirment
// sur le vrai duel.
//   node tools/auto-pa-economy.mjs [--runs=300] [--json=<fichier>] [--set=<table>]   (tables : base, revenu, armes, rythme, rivaux)
//
// Les règles modélisées (fiche 2 et ses suites) :
//  - le PA d'une compétence se paie à son EXÉCUTION, pas à sa charge (sa réponse du 15/12 : « la consommation de PA se fait au moment de l'exécution de l'action
//    et non sa charge ») : une charge annulée ou coupée ne coûte aucun PA ; il faut avoir le prix en main pour COMMENCER la charge (rien ne peut en gagner pendant) ;
//  - le revenu : « attack » (+1 par attaque simple qui touche au moins une fois), « hit » (+1 par coup réussi : sa demande « qui donne des PA à chaque coup
//    réussi ») ou « frac » (chaque coup réussi remplit 1 / n d'un PA, n le nombre de coups de l'arme : le même revenu pour toutes les armes) ; chaque coup touche à 74 % (10,6 coups réussis sur 14,3 mesurés), une attaque à plusieurs coups touche au moins une fois dans 83 % des cas (mesuré) ;
//  - l'attaque simple a `hits` coups (1, 2 la lame importée, 3 le sabre) ; son cycle de 3,5 s est celui de la lame (2 coups, 0,96 s entre eux) ;
//  - une réaction coûte 1 PA (la garde, parade au dernier moment) ou 2 PA (l'esquive), sans remboursement ; elle annule la charge en cours, sans perte de PA.
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const RUNS = +arg('runs', 300), T_END = 600, DT = 0.1;
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const M = {
  lightCycle: 3.5, lightCharge: 2.16, // une attaque simple de la lame importée : de sa charge à la suivante, sa charge seule (s)
  landP: 0.83,       // part des attaques simples qui touchent au moins une fois (5,95 / 7,15)
  hitP: 0.74,        // part des coups qui touchent (10,6 coups réussis / 14,3)
  hitGap: 0.96,      // le temps entre deux coups de la lame importée (0,32 × 3)
  incoming: 2.8,     // attaques chargées d'un rival qui atteignent Ren, par minute (avec l'attaque puissante ; sans elle environ 2,0)
  faille: 0.8, failleLen: [2.5, 4, 6, 10, 10],
};
const KIT = (P) => [{ p: P.t, c: 3.7 }, { p: P.s, c: 5.5 }, { p: P.t, c: 3.2 }, { p: P.u, c: 5.0, f: true }]; // une technique, un super, une garde, un ultime

function run(cfg, seed) {
  const rnd = mulberry(seed), kit = KIT(cfg.price), L = cfg.lightF;
  const hits = cfg.hits, gapSum = hits === 1 ? 0 : hits === 2 ? 0.96 : 1.32; // le sabre : 2 × 0,66 s
  const lightCycle = M.lightCycle - M.lightCharge * (1 - L) + (gapSum - M.hitGap);
  let t = 0, pa = cfg.pa0, act = null, rot = 0, failleEnd = -1, tempo = 0;
  const S = { cap: 0, skills: 0, ults: 0, cancels: 0, react: 0, missed: 0, wasted: 0, income: 0, zero: 0, paSum: 0, lights: 0, steps: 0 };
  const gain = (n) => { const take = Math.min(cfg.cap - pa, n); pa += take; S.wasted += n - take; S.income += take; };
  const choose = () => {
    if (failleEnd > t) { const u = kit.find((k) => k.f); if (u && pa >= u.p) return { type: 'skill', k: u, end: t + u.c }; }
    for (let i = 0; i < kit.length; i++) {
      const k = kit[(rot + i) % kit.length]; if (k.f) continue;
      const ok = cfg.policy === 'patient' ? (pa - k.p >= cfg.hold || pa >= cfg.cap) && pa >= k.p : pa >= k.p + cfg.reserve;
      if (ok) { rot = (rot + i + 1) % kit.length; return { type: 'skill', k, end: t + k.c }; }
    }
    const cyc = tempo > 0 ? lightCycle - 1.0 : lightCycle; if (tempo > 0) tempo--;
    return { type: 'light', end: t + cyc };
  };
  while (t < T_END) {
    if (rnd() < (M.faille / 60) * DT && failleEnd < t) failleEnd = t + M.failleLen[Math.floor(rnd() * M.failleLen.length)];
    if (act && t >= act.end) {
      if (act.type === 'light') {
        S.lights++;
        if (cfg.income === 'hit') { let g = 0; for (let h = 0; h < hits; h++) if (rnd() < M.hitP) g++; gain(g); }
        else if (cfg.income === 'first') { let g = 0; for (let h = 0; h < hits; h++) if (rnd() < M.hitP) { g = 1; break; } gain(g); }
        else if (cfg.income === 'frac') { let g = 0; for (let h = 0; h < hits; h++) if (rnd() < M.hitP) g += 1 / hits; gain(g); } // chaque coup réussi remplit 1 / (nombre de coups) d'un PA
        else if (rnd() < M.landP) gain(1);
      } else { pa -= act.k.p; S.skills++; if (act.k.f) S.ults++; } // le PA se paie à l'exécution
      act = null;
    }
    if (!act) act = choose();
    if (rnd() < (cfg.incoming / 60) * DT) {
      const price = rnd() < cfg.esquiveShare ? (cfg.reactPrice?.[1] ?? 2) : (cfg.reactPrice?.[0] ?? 1);
      if (rnd() < cfg.qReact && pa >= price && (!act || act.type === 'light' || rnd() < cfg.qCancel)) {
        if (act && act.type === 'skill') S.cancels++; // la charge annulée ne coûte aucun PA
        if (act) act = null;
        pa -= price; S.react++; if (cfg.riposte) tempo = 1;
      } else S.missed++;
    }
    if (pa >= cfg.cap) S.cap++; if (pa <= 0) S.zero++; S.paSum += pa; S.steps++; t += DT;
  }
  const min = T_END / 60;
  return { skills: S.skills / min, ults: S.ults / min, react: S.react / min, cancels: S.cancels / min, missed: S.missed / min, wasted: S.wasted / min, income: S.income / min, zero: S.zero / S.steps, atCap: S.cap / S.steps, meanPa: S.paSum / S.steps, lights: S.lights / min };
}
const avg = (cfg) => { const a = {}; for (let i = 0; i < RUNS; i++) { const r = run(cfg, 1000 + i); for (const k of Object.keys(r)) a[k] = (a[k] || 0) + r[k] / RUNS; } return a; };

const base = { cap: 4, income: 'attack', lightF: 1, // A2 (simple ×0,8) retirée par sa réponse du 15/12 : la vitesse d'aujourd'hui
   hits: 2, price: { t: 1, s: 2, u: 3 }, pa0: 1, reserve: 1, hold: 3, policy: 'patient', qReact: 0.7, qCancel: 0.4, esquiveShare: 0.5, riposte: true, incoming: 2.8 };
const rows = [];
const add = (label, over = {}) => rows.push({ label, ...avg({ ...base, ...over, price: { ...base.price, ...(over.price || {}) } }) });
const SETS = {
  base: () => { add('A. fiche 2 : +1 par attaque qui touche, plafond 4, simple ×0,8'); },
  revenu: () => {
    add('1. +1 par attaque qui touche, plafond 4, simple ×0,8 (la fiche 2)');
    add('2. +1 par COUP réussi, plafond 4, simple ×0,8', { income: 'hit' });
    add('3. +1 par COUP réussi, plafond 5, simple ×0,8', { income: 'hit', cap: 5 });
    add('4. +1 par COUP réussi, plafond 4, simple ×1,0 (vitesse actuelle)', { income: 'hit', lightF: 1 });
    add('5. +1 par COUP réussi, plafond 4, simple ×1,0, prix 1/2/4 (ultime 4)', { income: 'hit', lightF: 1, price: { u: 4 } });
    add('6. +1 par COUP réussi, plafond 5, simple ×1,0, prix 1/2/3', { income: 'hit', lightF: 1, cap: 5 });
    add('7. +1 par COUP réussi, plafond 4, simple ×1,0, prix 2/2/3 (la technique à 2)', { income: 'hit', lightF: 1, price: { t: 2 } });
    add('8. +1 par COUP réussi, plafond 4, simple ×0,8, prix 2/3/4', { income: 'hit', price: { t: 2, s: 3, u: 4 } });
    add('9. chaque coup remplit 1/n de PA, plafond 4, simple ×0,8 (le revenu de l’arme)', { income: 'frac' });
    add('10. chaque coup remplit 1/n de PA, plafond 4, simple ×0,7', { income: 'frac', lightF: 0.7 });
    add('11. chaque coup remplit 1/n de PA, plafond 4, simple ×1,0', { income: 'frac', lightF: 1 });
  },
  frac: () => {
    add('f1. 1/n par coup, simple ×0,7, plafond 4, prix 1/2/3', { income: 'frac', lightF: 0.7 });
    add('f2. 1/n par coup, simple ×0,6, plafond 4, prix 1/2/3', { income: 'frac', lightF: 0.6 });
    add('f3. 1/n par coup, simple ×0,7, plafond 4, prix 1/1/2 (supers à 1, ultimes à 2)', { income: 'frac', lightF: 0.7, price: { s: 1, u: 2 } });
    add('f4. 1/n par coup, simple ×0,7, plafond 4, prix 1/2/3, départ 2 PA', { income: 'frac', lightF: 0.7, pa0: 2 });
    add('f5. 1/n par coup, simple ×0,7, plafond 3, prix 1/2/3', { income: 'frac', lightF: 0.7, cap: 3 });
    add('f6. 1/n par coup, simple ×0,8, plafond 4, prix 1/2/3, sans riposte', { income: 'frac', riposte: false });
  },
  politique: () => {
    add('gourmand : il lance dès que le prix est payé (+1 par attaque qui touche, simple ×0,8)', { policy: 'greedy' });
    add('patient : il garde de quoi payer l\'ultime (+1 par attaque qui touche, simple ×0,8)', { policy: 'patient' });
    add('gourmand (1/n par coup, simple ×0,7)', { policy: 'greedy', income: 'frac', lightF: 0.7 });
    add('patient (1/n par coup, simple ×0,7)', { policy: 'patient', income: 'frac', lightF: 0.7 });
  },
  nouveau: () => {
    for (const h of [1, 2, 3]) for (const cap of [4, 5]) add(`${h} coup${h > 1 ? 's' : ''}, +1 par coup réussi, plafond ${cap}, simple ×0,8, prix 1/2/3`, { hits: h, income: 'hit', cap });
    for (const h of [1, 2, 3]) add(`${h} coup${h > 1 ? 's' : ''}, +1 par coup réussi, plafond 4, simple ×1,0, prix 1/2/3`, { hits: h, income: 'hit', lightF: 1 });
    add('2 coups, plafond 4, ×0,8, GOURMAND', { hits: 2, income: 'hit', policy: 'greedy' });
    add('2 coups, plafond 5, ×0,8, GOURMAND', { hits: 2, income: 'hit', policy: 'greedy', cap: 5 });
    add('2 coups, plafond 4, ×0,8, départ 0 PA', { hits: 2, income: 'hit', pa0: 0 });
    add('2 coups, plafond 4, ×0,8, le joueur ne réagit jamais', { hits: 2, income: 'hit', qReact: 0 });
  },
  serrer: () => {
    const B = { hits: 2, income: 'hit' };
    add('S0. référence : plafond 4, prix 1/2/3, simple ×0,8', B);
    add('S1. plafond 3, prix 1/2/3', { ...B, cap: 3 });
    add('S2. plafond 4, prix 1/2/4 (l\'ultime plein)', { ...B, price: { u: 4 } });
    add('S3. plafond 5, prix 1/3/4', { ...B, cap: 5, price: { s: 3, u: 4 } });
    add('S4. plafond 4, prix 1/2/3, simple ×1,0', { ...B, lightF: 1 });
    add('S5. plafond 4, prix 2/2/3 (les techniques de pause longue + toutes à 2)', { ...B, price: { t: 2 } });
    add('S6. plafond 4, prix 1/2/3, un coup sur deux seulement rapporte (le premier)', { ...B, income: 'first' });
    add('S7. plafond 6, prix 2/3/4', { ...B, cap: 6, price: { t: 2, s: 3, u: 4 } });
    add('S8. plafond 4, prix 1/2/3, réactions 2 et 3 PA', { ...B, reactPrice: [2, 3] });
  },
  final: () => {
    const B = { hits: 2, income: 'hit' };
    add('Lame à 2 coups, plafond 4, simple ×1,0 (ses règles, A1, A2 retirée)', B);
    add('Une arme à 1 coup', { ...B, hits: 1 });
    add('Le sabre à 3 coups', { ...B, hits: 3 });
    add('Lame, plafond 5', { ...B, cap: 5 });
    add('Sabre, plafond 5', { ...B, hits: 3, cap: 5 });
    add('Lame, plafond 6, prix 2/3/4', { ...B, cap: 6, price: { t: 2, s: 3, u: 4 } });
    add('Lame, plafond 4, ultime à 4 PA', { ...B, price: { u: 4 } });
    add('Lame, réactions à 2 et 3 PA', { ...B, reactPrice: [2, 3] });
    add('Pour mémoire : un PA par attaque dont un coup au moins touche', { ...B, income: 'first' });
    add('Joueur gourmand (il lance dès que le prix est payé)', { ...B, policy: 'greedy' });
    add('Pour mémoire : simple ×0,8 (A2 retirée)', { ...B, lightF: 0.8 });
  },
  vite: () => {
    // sa réponse du 15/12 : « on devrait viser 1-1.5s » pour la charge de l'attaque simple (2,16 s aujourd'hui) ; le coup garde sa valeur par seconde (le poids baisse du facteur du cycle)
    const B = { hits: 2, income: 'hit' };
    for (const c of [2.16, 1.5, 1.25, 1.0]) add(`charge ${c} s, plafond 4, prix 1/2/3`, { ...B, lightF: c / 2.16 });
    for (const c of [1.5, 1.25, 1.0]) add(`charge ${c} s, plafond 5, prix 1/2/3`, { ...B, lightF: c / 2.16, cap: 5 });
    for (const c of [1.5, 1.25, 1.0]) add(`charge ${c} s, plafond 6, prix 2/3/4`, { ...B, lightF: c / 2.16, cap: 6, price: { t: 2, s: 3, u: 4 } });
    for (const c of [1.5, 1.25, 1.0]) add(`charge ${c} s, plafond 4, prix 2/3/4`, { ...B, lightF: c / 2.16, price: { t: 2, s: 3, u: 4 } });
    for (const h of [1, 3]) add(`charge 1.25 s, ${h} coup${h > 1 ? 's' : ''}, plafond 4, prix 1/2/3`, { ...B, hits: h, lightF: 1.25 / 2.16 });
    add('charge 1.25 s, un PA par attaque dont un coup touche (la règle de la fiche 1), plafond 4', { ...B, income: 'first', lightF: 1.25 / 2.16 });
    add('charge 1.25 s, gourmand, plafond 4', { ...B, lightF: 1.25 / 2.16, policy: 'greedy' });
  },
  armes: () => {
    for (const h of [1, 2, 3]) for (const inc of ['attack', 'hit', 'frac']) add(`${h} coup${h > 1 ? 's' : ''}, ${inc === 'hit' ? '+1 par coup réussi' : inc === 'frac' ? 'chaque coup remplit 1/n de PA' : '+1 par attaque qui touche'}, plafond 4, simple ×0,8`, { hits: h, income: inc });
  },
  rythme: () => {
    for (const f of [1, 0.8, 0.7]) add(`+1 par coup, simple ×${f}, plafond 4, 2 coups`, { income: 'hit', lightF: f });
    for (const f of [1, 0.8, 0.7]) add(`+1 par attaque, simple ×${f}, plafond 4, 2 coups`, { lightF: f });
  },
  rivaux: () => {
    for (const inc of [2.0, 2.8, 3.5, 4.5]) add(`attaques chargées qui arrivent : ${inc} par minute (+1 par coup, plafond 4)`, { income: 'hit', incoming: inc });
    for (const q of [0.5, 0.7, 1]) add(`il réagit à ${Math.round(100 * q)} % des attaques (2,0 par minute, +1 par coup)`, { income: 'hit', incoming: 2.0, qReact: q });
  },
};
const which = arg('set', 'base,revenu,armes,rythme,rivaux').split(',');
const f = (x, d = 1) => x.toFixed(d).padStart(5);
for (const w of which) {
  rows.length = 0; SETS[w]();
  console.log(`\n== ${w}`); console.log('configuration'.padEnd(78), 'comp/min  ult/min  réact/min  annul/min  PA gagnés/min  PA perdus/min  % à 0 PA  % au plafond  PA moyens');
  for (const r of rows) console.log(r.label.padEnd(78), f(r.skills), '   ', f(r.ults, 2), '   ', f(r.react), '    ', f(r.cancels, 2), '       ', f(r.income), '         ', f(r.wasted), '        ', f(100 * r.zero, 0), '        ', f(100 * r.atCap, 0), '        ', f(r.meanPa, 2));
}
if (arg('json', '')) await import('node:fs').then((fs) => fs.writeFileSync(arg('json', ''), JSON.stringify(rows, null, 1)));
