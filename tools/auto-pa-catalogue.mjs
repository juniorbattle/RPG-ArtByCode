// Le catalogue des compétences lu avec les PA (l'atelier du combat consolidé, journal Passe CC1, `briefs/combat-atb-pa.md`). Node seul, rien dans `src/` ne le lit.
//   node tools/auto-pa-catalogue.mjs [--md=<fichier>] [--json=<fichier>] [--overhead=1.34] [--ouvrir=1.2] [--punir=1.6] [--lightF=1] [--lightW=1] [--critp=0] [--critm=1]
// Pour chaque compétence du jeu : sa famille, son verbe (Ouvrir, Punir, Tenir, Renforcer, Soigner, Entraver), son prix en PA, sa charge, ses dégâts, et le plancher :
// la valeur d'une compétence se mesure par seconde OCCUPÉE (sa charge plus le temps mort d'une attaque simple), jamais en comptant le temps de gagner ses PA
// (les attaques simples qui les rapportent frappent pendant ce temps : le compter deux fois ferait échouer presque tout le catalogue).
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const OUVRIR = +arg('ouvrir', 1.2), PUNIR = +arg('punir', 1.6); // les contrats des verbes : ses mots « Ouvrir > x1,2 plutôt et punir > x1,6 », à valider par T2 / T3 (fiche 2, C2)
const LF = +arg('lightF', 1), CRITP = +arg('critp', 0), CRITM = +arg('critm', 1), LW = arg('lightW', '1'); // LW : le poids de chaque coup de l'attaque simple (un nombre, ou « auto » = le facteur du cycle (charge×LF + surcoût) / (charge + surcoût), passe CC7)
 // la charge de l'attaque simple × LF (A2) ; le critique (passe CC3) : chance par coup, multiplicateur
const OVERHEAD = +arg('overhead', 1.34); // le cycle d'une attaque simple (3,5 s mesurées) moins sa charge (2,16 s)

// le verbe de chaque rôle : trois familles, six verbes
export const VERB = {
  breaker: 'Ouvrir', opener: 'Ouvrir', interrupt: 'Ouvrir', strip: 'Ouvrir', sap: 'Ouvrir', topple: 'Ouvrir', rend: 'Ouvrir', winded: 'Ouvrir', hobble: 'Ouvrir', crack: 'Ouvrir', daze: 'Ouvrir',
  punish: 'Punir', pierce: 'Punir', exploit: 'Punir', finisher: 'Punir', laststand: 'Punir', counter: 'Punir', allin: 'Punir', burst: 'Punir', chain: 'Punir', bash: 'Punir', first: 'Punir',
  ward: 'Tenir', parry: 'Tenir', evade: 'Tenir', thorns: 'Tenir',
  haste: 'Renforcer', load: 'Renforcer', frenzy: 'Renforcer', rally: 'Renforcer', flurry: 'Renforcer',
  recover: 'Soigner', mend: 'Soigner', reprieve: 'Soigner',
  slow: 'Entraver', hex: 'Entraver',
};
const FAMILY = { Ouvrir: 'Attaque', Punir: 'Attaque', Tenir: 'Défense', Renforcer: 'Soutien', Soigner: 'Soutien', Entraver: 'Soutien' };
const DOES = {
  punish: 'frappe rapide, ×1,7 sur un adversaire qui charge une grosse action', pierce: 'frappe qui traverse la protection de la cible',
  breaker: 'gros poids sur la jauge de rupture (×1,5), ne s’esquive pas', opener: 'ouvre l’adversaire 4 s (ni garde ni esquive)',
  exploit: '×2 en faille, en rupture ou sur une cible qui charge ; ×1 sinon', finisher: '×2,5 sur une cible sous la moitié de sa vie',
  laststand: '×3 quand on est sous 45 % de sa propre vie', interrupt: 'coupe la charge adverse et l’ouvre 6 s', strip: 'retire protection, charge et élan de la cible ; ne se pare pas',
  sap: 'les compétences adverses attendent 15 s', ward: 'protection : moins de dégâts sur les coups pendant sa durée', parry: 'fenêtre de parade 3 s ; la parade ouvre le lanceur 6 s',
  evade: 'pose d’esquive 6 s : tout ce qui s’esquive est esquivé, même en chargeant', thorns: 'protection 15 s qui renvoie autant à l’attaquant',
  haste: 'charges raccourcies un temps', load: 'renforce la prochaine action offensive', frenzy: '×1,75 infligés, ×1,25 subis pendant 15 s', rally: 'ses autres compétences sont prêtes, 6 s de hâte',
  flurry: 'l’attaque simple se charge en 30 % du temps pendant 15 s', recover: 'vide 35 % de sa jauge de rupture', mend: '5 % de vie rendus, états guéris', reprieve: '2 % de vie rendus, 6 % sous 35 %',
  slow: 'ralentit les charges de l’adversaire', hex: 'pose un état néfaste (aveuglement, malédiction, paralysie)',
  counter: '×4 dans les 7 s après un coup esquivé, gardé ou paré', topple: '×5 (dégâts et jauge) quand la jauge adverse est à moitié ou plus', allin: '×4 quand une autre de ses compétences n’a plus d’usage',
  burst: '×4,5 sur une cible empoisonnée, ralentie ou récemment désarmée', chain: '×6 juste après son ultime ou son super', bash: '×3,5 (jauge ×1,5) sous sa propre protection', first: '×6 tant que la cible a plus de 70 % de vie',
  rend: 'Défense adverse −50 % pendant 12 s', winded: 'Endurance adverse −40 % pendant 12 s', hobble: 'plus d’esquive pendant 14 s', crack: 'plus de garde pendant 14 s', daze: 'figé 5,5 s, sans garde ni esquive',
};
const MULT = { punish: 1.7, exploit: 2, finisher: 2.5, laststand: 3, counter: 4, topple: 5, allin: 4, burst: 4.5, chain: 6, bash: 3.5, first: 6 }; // le multiplicateur dans son moment
/** le prix en PA : l'ultime 3, le super 2, une technique 1 (2 si sa pause est longue : son effet pèse) */
export const priceOf = (rank, gap) => rank === 'ultimate' ? 3 : rank === 'super' ? 2 : gap === 'L' ? 2 : 1;

const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const D = await server.ssrLoadModule('/src/combat/autoData.ts');
  const B = await server.ssrLoadModule('/src/combat/skillbook.ts');
  const E = await server.ssrLoadModule('/src/narrative/text/en.ts');
  const F = await server.ssrLoadModule('/src/narrative/text/fr-texts.ts');
  const L = D.autoLight('imported-blade'); const lwF = LW === 'auto' ? (L.charge * LF + OVERHEAD) / (L.charge + OVERHEAD) : +LW; const lightDmg = L.power * lwF * L.hits.reduce((a, b) => a + b, 0) * (1 + CRITP * (CRITM - 1)); // l'espérance, critique compris
  const lightCycle = L.charge * LF + OVERHEAD, lightRate = lightDmg / lightCycle;
  const rows = [];
  for (const [id, s] of Object.entries(D.AUTO_SKILLS)) {
    if (id === 'heavy') continue;
    const r = D.AUTO_ROLES[id], role = r?.role, rank = D.skillRank(id), a = D.autoSkill(id, 1), info = B.SKILL_BOOK[id] ?? {};
    const verb = VERB[role] ?? '??', pa = priceOf(rank, r?.gap);
    const dmg = a.power != null ? a.power * (a.hits ? a.hits.reduce((x, y) => x + y, 0) : 1) : null;
    const occupied = a.charge + OVERHEAD, ratio = dmg == null ? null : dmg / occupied / lightRate;
    const mratio = ratio == null ? null : ratio * (MULT[role] ?? 1);
    // le contrat du verbe : Ouvrir ≥ ×1,0 la valeur d'une attaque simple par seconde occupée (avant son effet) ; Punir ≥ ×1,5 dans son moment
    const need = verb === 'Ouvrir' ? OUVRIR : verb === 'Punir' ? PUNIR : null;
    const got = MULT[role] ? mratio : ratio; // un rôle qui a son moment est jugé dans son moment
    rows.push({ id, name: F.FR_TEXTS?.['skill.' + id] ?? E.EN['skill.' + id] ?? id, nameEn: E.EN['skill.' + id] ?? id, family: FAMILY[verb], verb, role, rank, gap: r?.gap, pa,
      charge: a.charge, dmg, ratio, mratio, need, got, ok: need == null ? null : got >= need - 1e-9, perPa: got == null ? null : got / pa, source: info.source, coins: info.price ?? null, does: DOES[role] ?? '' });
  }
  const ord = { Ouvrir: 0, Punir: 1, Tenir: 2, Renforcer: 3, Soigner: 4, Entraver: 5 };
  rows.sort((x, y) => ord[x.verb] - ord[y.verb] || x.pa - y.pa || x.charge - y.charge);
  const f1 = (x) => x == null ? '—' : x.toFixed(1), f2 = (x) => x == null ? '—' : x.toFixed(2), f0 = (x) => x == null ? '—' : String(Math.round(x));
  let md = '| Compétence | Famille | Verbe | PA | Charge (s) | Dégâts | Valeur / s (simple = 1) | Dans son moment | Contrat du verbe | Source | Ce qu’elle fait |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
  for (const r of rows) md += `| ${r.name} (\`${r.id}\`) | ${r.family} | ${r.verb} | ${r.pa} | ${f1(r.charge)} | ${f0(r.dmg)} | ${f2(r.ratio)} | ${MULT[r.role] ? f2(r.mratio) : '—'} | ${r.need == null ? '—' : (r.ok ? 'tenu' : '**sous ×' + r.need.toFixed(1) + '**')} | ${r.source ?? '—'}${r.coins ? ' ' + r.coins + ' p' : ''} | ${r.does} |\n`;
  if (arg('md', '')) fs.writeFileSync(arg('md', ''), md);
  if (arg('json', '')) fs.writeFileSync(arg('json', ''), JSON.stringify({ lightDmg, lightCycle, lightRate, overhead: OVERHEAD, rows }, null, 1));
  const by = {}; for (const r of rows) by[r.verb] = (by[r.verb] || 0) + 1;
  const pr = {}; for (const r of rows) pr[r.pa] = (pr[r.pa] || 0) + 1;
  console.log(rows.length, 'compétences', JSON.stringify(by), '| prix', JSON.stringify(pr), '| moyen', (rows.reduce((a, r) => a + r.pa, 0) / rows.length).toFixed(2));
  console.log('attaque simple :', lightDmg.toFixed(1), 'en', lightCycle.toFixed(2), 's =', lightRate.toFixed(2), '/ s');
  for (const v of ['Ouvrir', 'Punir']) { const g = rows.filter((r) => r.verb === v && r.ok != null); console.log(v, ': contrat tenu', g.filter((r) => r.ok).length, '/', g.length, '; sous le contrat :', g.filter((r) => !r.ok).map((r) => `${r.nameEn} ${f2(r.got)}`).join(', ') || 'aucune'); }
  const t = (p) => rows.filter((r) => r.pa === p && r.perPa != null); for (const p of [1, 2, 3]) { const g = t(p).map((r) => r.perPa).sort((a, b) => a - b); if (g.length) console.log('prix', p, ': valeur par PA, min', f2(g[0]), 'médiane', f2(g[g.length >> 1]), 'max', f2(g[g.length - 1])); }
} finally { await server.close(); }
