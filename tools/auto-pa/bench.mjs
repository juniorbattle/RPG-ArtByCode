// The bench of the consolidated combat (briefs/combat-atb-pa.md § 14.5, lot L0; journal Passe CC8). Node only, tools/auto-lab.mjs as a library, the game's own duel
// (src/combat/auto.ts) with the PA, the reactions and the critical hit laid over it by a laboratory transform (tools/auto-pa/pa-plugin.mjs); nothing in src/ reads it.
//   node tools/auto-pa/bench.mjs identity [--seeds=1..60]     the transform with __PA unset: the game's own duel, event for event (against a loader without the transform)
//   node tools/auto-pa/bench.mjs check [--seeds=1..40]        the invariants of the PA, the reactions and the crit, on whole duels (exit 1 on a failure)
//   node tools/auto-pa/bench.mjs t4 | t14 | t1 | ...          the essays of § 14.5 (see the header of each function)
// every command: --cfg=key=value,... changes the bench's settings (DEF below)
import fs from 'node:fs';
import { createServer } from 'vite';
import path from 'node:path';
import { paPlugin } from './pa-plugin.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const argv = process.argv.slice(2), CMD = argv[0] ?? 'help';
const arg = (k, d) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
globalThis.__labPlugins = [paPlugin];
process.argv = [process.argv[0], process.argv[1], 'lib', ...argv.filter((x) => x.startsWith('--set=') || x.startsWith('--race=') || x === '--equal')];
const LAB = await import('../auto-lab.mjs');
const { AU, AD, ST, range, med, q } = LAB;

// ------------------------------------------------------------------------------------------------------------------------------------ the settings
/** the bench's settings: the PA (§ 4), the reactions (§ 5), the crit (§ 4.4), the simple attack (§ 4.2 ter); `hand`: what Ren's hand does on a blow it sees coming ('plan': nothing, the
 *  plan alone); `rivals`: 'table' the rivals' reaction rates (§ 9), 'none' none; `bg`: the background's variant V0 to V3 (§ 5.5) */
export const DEF = {
  start: 1, cap: 4, guardPrice: 1, dodgePrice: 2, parryWin: 0.4, riposteK: 0.5, sapK: 1.5,
  lightSec: null, hitsN: null, neutral: true, chain: null, crit: null, critRef: 0.15, bg: 'V0',
  hand: 'plan', rivals: 'none', reactMin: 0.02, forceMin: 0.12, keep: 0, patient: true, rivalGreedy: 'style',
  price: { technique: 1, longTechnique: 2, super: 2, ultimate: 3 },
};
const HANDS = {
  plan: null,
  perfect: { see: 1, lead: () => 0.2 },
  ontime: { see: 0.85, lead: (u) => 0.05 + 0.7 * u },
  late: { see: 0.7, lead: (u) => 0.3 + 0.9 * u },
};
/** § 9: each rival's reaction and its starting rate (calibrated at T8); a parrier presses in the last 0.4 s, a guard or a dodge earlier */
const RIVAL_REACT = {
  vessa: { how: 'dodge', rate: 0.45 }, cassius: { how: 'guard', parry: true, rate: 0.3 }, ilse: { how: 'guard', rate: 0.5 }, marek: { how: 'guard', rate: 0.35 },
  orla: { how: 'guard', parry: true, rate: 0.3 }, rhosk: { how: 'guard', rate: 0.2 }, tobin: { how: 'dodge', rate: 0.15 },
};
const BG = { V0: () => 1, V1: (a) => (a.kind === 'light' ? 1 : 0), V2: () => 0.5, V3: () => 0 };

/** install `globalThis.__PA` for a settings object; null: the game's own duel */
export function setPA(cfg) {
  if (!cfg) { globalThis.__PA = null; return null; }
  const C = { ...DEF, ...cfg };
  if (C.chainPerViv != null && !C.chain) C.chain = { perViv: C.chainPerViv, max: C.chainMax ?? 3 };
  const RLC = AU.AUTO_RULES.lightCharge, priceCache = new Map();
  const hand = HANDS[C.hand], critRefP = C.critRef;
  const price = (a) => {
    if (!a || a.kind === 'light' || a.kind === 'heavy') return 0;
    let p = priceCache.get(a.id);
    if (p === undefined) {
      let rank = 'technique'; try { rank = AD.skillRank(a.id) ?? 'technique'; } catch { /* a skill the table does not know */ }
      p = C.priceId?.[a.id] ?? (rank === 'ultimate' ? C.price.ultimate : rank === 'super' ? C.price.super : AD.AUTO_ROLES[a.id]?.gap === 'L' ? C.price.longTechnique : C.price.technique);
      priceCache.set(a.id, p);
    }
    return p;
  };
  const P = {
    ...C, price,
    priceOfId: (f, id) => price(f.x.skills.find((s) => s.id === id) ?? { id, kind: 'skill' }),
    bg: (a, rx) => (rx ? 0 : BG[C.bg](a)),
    critP: (f) => (!C.crit ? 0 : C.crit.fixed ?? Math.min(0.9, C.crit.perViv * f.x.viv)),
    critM: C.crit?.m ?? 1,
    /** § 17.3: the chance of one more hit at each step of the chain, from the fighter's Speed; the number of hits of one attack (the first is certain) */
    chainP: (x) => Math.min(C.chain?.pmax ?? 0.9, (C.chain?.perViv ?? 0) * x[C.chainStat ?? 'viv']),
    chainN(f, draw) { const p = this.chainP(f.x), max = C.chain?.max ?? 3; let n = 1; while (n < max && draw(n - 1) < p) n++; return n; },
    chainE(x) { const p = this.chainP(x), max = C.chain?.max ?? 3; let e = 1, q = 1; for (let n = 1; n < max; n++) { q *= p; e += q; } return e; },
    /** the fighter as the bench plays it: its simple attack's charge in seconds at Speed 10, its hits, its weight (§ 4.2 ter, § 4.4: the value of a second kept) */
    prepare(x) {
      if (x.brain === 'player') { const sp = x.skills.find((s) => s.id === 'k_parry'); if (sp) globalThis.__postureSeen = { dur: sp.ward?.dur, charge: sp.charge }; }
      const L = x.light, n0 = L.hits.length, sum0 = L.hits.reduce((a, b) => a + b, 0);
      const hitsN = C.chain ? this.chainE(x) : (C.hitsN ?? n0), hits = Array.from({ length: C.chain ? (C.chain.max ?? 3) : hitsN }, () => sum0 / hitsN);
      const ch0 = L.charge, ch1 = (C.lightSec != null ? C.lightSec / RLC : ch0) * (x.brain === 'player' ? 1 : C.foeSlow ?? 1);
      const cyc0 = ch0 * RLC + (n0 - 1) * L.gap, cyc1 = ch1 * RLC + (hitsN - 1) * L.gap;
      let W = C.neutral ? cyc1 / cyc0 : 1;
      if (C.neutral && C.crit) W /= 1 + (C.crit.fixed ?? C.crit.perViv * 10) * (C.crit.m - 1);
      return { ...x, light: { ...L, charge: ch1, hits, power: L.power * W, gauge: (L.gauge ?? 1) * W * (n0 / hitsN) } };
    },
    decide(c) {
      const d = c.def, a = c.a;
      if (d.x.brain === 'player') {
        if (!hand || c.est < C.reactMin || c.draw(1) >= hand.see) return null;
        const lead = hand.lead(c.draw(2));
        let how = null;
        if (!a.pierce && c.pa >= C.guardPrice + C.keep) how = 'guard';
        if (a.unparry && !a.undodge && c.pa >= C.dodgePrice + C.keep) how = 'dodge';
        if (!how && !a.undodge && c.pa >= C.dodgePrice + C.keep) how = 'dodge';
        return how ? { how, lead, force: c.est >= C.forceMin } : null;
      }
      const R = C.rivals === 'table' ? RIVAL_REACT[d.x.id] : null;
      if (!R || c.draw(3) >= R.rate) return null;
      return { how: R.how, lead: R.parry ? 0.2 : R.how === 'dodge' ? 0.5 : 0.8, force: false };
    },
  };
  globalThis.__PA = P;
  // who spends how: the patient plan keeps three PA for an ultimate it carries (U-29); a brawler is greedy
  const base = AU.autoDecider;
  const patient = (v, x) => {
    if (!x.skills.some((s) => price(s) >= 3)) return base(v, x);
    const v2 = { ...v, usable: (a) => v.usable(a) && (price(a) >= 3 || v.me.pa - price(a) >= 3 || v.me.pa >= C.cap) };
    return AU.planChoice(v2, x, x.tactic) ?? x.light;
  };
  AU.DECIDERS.player = C.patient ? patient : base;
  AU.DECIDERS.rival = C.rivalGreedy === 'all' ? base : C.rivalGreedy === 'none' ? patient : (v, x) => (x.style?.heavy === 'ready' ? base(v, x) : patient(v, x));
  return P;
}
export const unsetPA = () => { globalThis.__PA = null; AU.DECIDERS.player = AU.autoDecider; AU.DECIDERS.rival = AU.autoDecider; };

// ------------------------------------------------------------------------------------------------------------------------------------ the measures
const isUlt = (id) => { try { return AD.skillRank(id) === 'ultimate'; } catch { return false; } };
/** one duel's figures for Ren (side 0) from its result: per minute, the PA, the reactions, the crit */
export function figures(r) {
  const min = r.t / 60, pa = r.pa?.[0], n = r.n[0], foe = r.n[1], pb = r.pa?.[1];
  const ren = r.log?.filter((e) => e.who === 'ren' && e.ev === 'charge') ?? [];
  const lightDmg = [0, 0], skillTaken = [0, 0]; let maxHit = 0; const names = [...new Set(r.log.map((e) => e.who))], me = 'ren', other = names.find((x) => x !== me) ?? 'x';
  for (const e of r.log) if ((e.ev === 'hit' || e.ev === 'guarded') && e.dmg != null) {
    const i = e.who === me ? 0 : 1, tgtMax = r.maxHp[1 - i]; maxHit = Math.max(maxHit, e.dmg / tgtMax);
    if (/light/.test(e.act)) lightDmg[i] += e.dmg; else skillTaken[1 - i] += e.dmg;
  }
  // what ended the duel in Ren's defeat: the last blow's kind (a crit, an ultimate, a super, a technique, a light attack)
  let koBy = null;
  if (AU.autoWinner(r) === 1) { const last = [...r.log].reverse().find((e) => (e.ev === 'hit' || e.ev === 'guarded') && e.who !== 'ren' && e.hp === 0); if (last) { let rank = 'technique'; try { rank = AD.skillRank(last.act) ?? 'technique'; } catch { /* */ } koBy = last.crit ? 'crit' : /light/.test(last.act) ? 'light' : /^heavy|^m_heavy/.test(last.act) || r.finisher === 'heavy' ? 'heavy' : rank; } }
  return {
    koBy, lightDpm: lightDmg[0] / min, foeLightDpm: lightDmg[1] / min, renSkillTaken: skillTaken[0], foeSkillTaken: skillTaken[1], maxHit, renLoss: AU.autoWinner(r) === 1 ? 1 : 0,
    t: r.t, win: AU.autoWinner(r) === 0 ? 1 : 0, skills: n.skills / min, ults: ren.filter((e) => isUlt(e.act)).length / min, lights: n.lights / min,
    earned: pa ? pa.earned / min : 0, lost: pa ? pa.lost / min : 0, lostShare: pa && pa.earned ? pa.lost / pa.earned : 0, tcap: pa ? pa.tcap / r.t : 0, tzero: pa ? pa.tzero / r.t : 0,
    react: pa ? (pa.rx.guard + pa.rx.dodge + pa.rx.parry) / min : 0, parry: pa ? pa.rx.parry / min : 0, cancel: pa ? pa.rx.cancel / min : 0, refused: pa ? pa.rx.refused / min : 0,
    crit: pa ? pa.crit / min : 0, critShare: pa && pa.lightHit ? pa.crit / pa.lightHit : 0, lightHit: pa ? pa.lightHit / min : 0, hits: (n.hits + foe.hits) / min, renDmg: n.dmg, foeDmg: foe.dmg,
    foeSkills: foe.skills / min, foeBig: (foe.skills + foe.heavies) / min, foeReact: pb ? (pb.rx.guard + pb.rx.dodge + pb.rx.parry) / min : 0, foeEarned: pb ? pb.earned / min : 0, foeLostShare: pb && pb.earned ? pb.lost / pb.earned : 0,
    renBreaks: n.breaks, foeBreaks: foe.breaks, ko: r.winner !== null ? 1 : 0, heavyKo: r.finisher === 'heavy' && AU.autoWinner(r) === 1 ? 1 : 0, under: (pa?.under ?? 0) + (pb?.under ?? 0), critKo: pa?.critKo ?? 0,
    parried: n.parried, opened: n.opened, foeLights: foe.lights, casts: r.log.filter((e) => e.who === 'ren' && e.ev === 'ward' && e.act === 'k_parry').length,
  };
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
/** isolated duels of the reference Ren of a day against every rival under settings `cfg` (null: the game's own duel); the means of `figures` and the medians of the length */
export function runDuels(cfg, { days = [4], seeds = range('1..30'), foes, loadout, weapon } = {}) {
  const rows = [];
  for (const day of days) {
    setPA(cfg);
    const F = [];
    LAB.duelsOf({ day, seeds, foes, loadout, weapon, log: true, each: (r, id) => F.push({ ...figures(r), foe: id }) });
    rows.push({ day, n: F.length, F });
  }
  unsetPA();
  return rows;
}
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '—'), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '—'), pc = (x) => (Number.isFinite(x) ? Math.round(100 * x) + '' : '—');
const sum = (F, k) => mean(F.map((x) => x[k]));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// ------------------------------------------------------------------------------------------------------------------------------------ the commands
const parseCfg = (s) => {
  const o = {};
  for (const kv of (s || '').split(',').filter(Boolean)) { const i = kv.indexOf('='), k = kv.slice(0, i), v = kv.slice(i + 1); o[k] = v === 'null' ? null : v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v; }
  return o;
};
const CFG = parseCfg(arg('cfg', ''));
if (arg('prices')) CFG.price = JSON.parse(arg('prices'));
if (arg('priceid')) CFG.priceId = JSON.parse(arg('priceid'));
const SEEDS = range(arg('seeds', '1..30'));
const DAYS = arg('days', '4').split(',').map(Number);

async function identity() {
  const plain = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', cacheDir: 'node_modules/.vite-test', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  const AU0 = await plain.ssrLoadModule('/src/combat/auto.ts');
  unsetPA();
  let n = 0, bad = 0; const stripKeys = (r) => JSON.stringify({ ...r, pa: undefined });
  for (const day of [2, 4, 6, 10]) LAB.duelsOf({ day, seeds: SEEDS, log: true, each: (r, id, s) => { /* the plugin's duel */ } });
  // the same fighters through both loaders
  for (const day of [2, 4, 6, 10]) {
    const R = LAB.REF[day], st = day >= 10 ? 2 : day >= 6 ? 1 : 0, rd = st === 0 ? AD.autoRound(day) : 0;
    for (const id of Object.keys(ST.RIVAL_SHEETS)) for (const s of SEEDS) {
      const A = AD.autoRen(R, { loadout: ['t1', 't4', 'd1', 's1'], levels: { t1: R.t1, t4: R.t4, d1: 1, s1: 1, heavy: 1 } }, { weapon: R.weapon, gear: [R.weapon] });
      const B = AD.autoFoe(id, AD.autoRaceSheet(id, st, rd, { preparation: R.prep }), { stage: st });
      const seed = 7000 + s * 131 + st * 7 + rd;
      const a = AU.autoDuel(A, B, seed, { log: true, trace: true }), b = AU0.autoDuel(A, B, seed, { log: true, trace: true });
      n++; if (stripKeys(a) !== stripKeys(b)) { bad++; if (bad < 4) console.log('DIFF day', day, id, 'seed', s, a.t, b.t); }
    }
  }
  await plain.close();
  console.log(`identité (PA coupés) : ${n} duels, ${bad} différents`);
  return bad === 0;
}

function check() {
  const cfgs = [
    { name: 'PA seuls', c: { ...CFG } },
    { name: 'PA + simple 1,25 s + critique', c: { lightSec: 1.25, crit: { perViv: 0.015, m: 2.5 }, ...CFG } },
    { name: 'PA + mains + rivaux + critique', c: { lightSec: 1.25, crit: { perViv: 0.015, m: 2.5 }, hand: 'ontime', rivals: 'table', ...CFG } },
    { name: 'sabre à trois coups, plafond 5', c: { hitsN: 3, cap: 5, hand: 'perfect', rivals: 'table', ...CFG } },
    { name: 'chaîne de coups 6 %, prix 2/3/4', c: { chainPerViv: 0.06, lightSec: 1.25, crit: { perViv: 0.015, m: 2.5 }, hand: 'ontime', rivals: 'table', price: { technique: 2, longTechnique: 3, super: 3, ultimate: 4 }, ...CFG } },
  ];
  let fails = 0;
  for (const { name, c } of cfgs) {
    for (const day of [2, 6, 10]) {
      setPA(c);
      const stat = { duels: 0, under: 0, over: 0, neg: 0, gainMismatch: 0, parries: 0, reacts: 0, crits: 0, cancels: 0 };
      LAB.duelsOf({ day, seeds: SEEDS, log: true, each: (r) => {
        stat.duels++;
        for (const i of [0, 1]) {
          const p = r.pa[i], w = i === 0 ? 'ren' : null;
          if (p.under) stat.under++;
          // the PA never above the cap nor below 0: replayed from the script
        }
        // earned = the light hits that landed (per fighter), counted from the script
        const hitsOf = (who) => r.log.filter((e) => e.who === who && e.ev === 'hit' && /light/.test(e.act)).length;
        const ids = [...new Set(r.log.map((e) => e.who))];
        const sides = ids.filter((x) => x === 'ren' || x !== ids.find((y) => y !== 'ren'));
        // 'hit' events carry the striker in `who`: per side
        const w0 = 'ren', w1 = ids.find((x) => x !== 'ren');
        if (hitsOf(w0) !== r.pa[0].lightHit || hitsOf(w1) !== r.pa[1].lightHit) stat.gainMismatch++;
        for (const e of r.log) { if (e.ev === 'parry') stat.parries++; if (e.ev === 'react') stat.reacts++; if (e.crit) stat.crits++; }
        stat.cancels += r.pa[0].rx.cancel + r.pa[1].rx.cancel;
        for (const i of [0, 1]) { if (r.pa[i].lost > r.pa[i].earned) stat.over++; if (r.pa[i].spent < 0) stat.neg++; }
      } });
      const bad = stat.under || stat.gainMismatch || stat.over || stat.neg;
      if (bad) fails++;
      console.log(`${bad ? 'KO' : 'ok'}  ${name.padEnd(34)} jour ${String(day).padStart(2)}  ${stat.duels} duels  PA sous le prix ${stat.under}  gains ≠ coups ${stat.gainMismatch}  perdus > gagnés ${stat.over}  | pressions ${stat.reacts}, parades ${stat.parries}, annulations ${stat.cancels}, critiques ${stat.crits}`);
    }
  }
  unsetPA();
  return fails === 0;
}

const commands_extra = {};
/** a table of settings: each row the figures of Ren's duels of the days against the seven rivals (the means; the length the median) */
function table(title, rows, { days = DAYS, seeds = SEEDS, cols = 'rhythm' } = {}) {
  console.log('\n== ' + title + '  (jours ' + days.join(', ') + ' ; ' + seeds.length + ' graines × 7 rivaux)');
  const H = { rhythm: ['comp/min', 'ult/min', 'coups/min', 'PA gagnés/min', 'perdus %', '% plafond', '% à 0', 'durée', 'victoires %'],
    react: ['réact/min', 'parades/min', 'annul./min', 'refusées/min', 'rival réact/min', 'comp/min', 'durée', 'victoires %', 'dégâts ch. subis'],
    crit: ['crit % des coups', 'crit/min', 'coups/min', 'durée', 'victoires %', 'K.O. par crit (Ren)', 'blessures %', 'K.O. %'] }[cols];
  console.log('configuration'.padEnd(58) + H.map((h) => h.padStart(14)).join(''));
  for (const [label, cfg, o = {}] of rows) {
    const R = runDuels(cfg, { days, seeds, ...o });
    for (const { day, F } of R) {
      const v = {
        rhythm: [f1(sum(F, 'skills')), f2(sum(F, 'ults')), f1(sum(F, 'hits')), f1(sum(F, 'earned')), pc(sum(F, 'lostShare')), pc(sum(F, 'tcap')), pc(sum(F, 'tzero')), mmss(med(F.map((x) => x.t))), pc(sum(F, 'win'))],
        react: [f2(sum(F, 'react')), f2(sum(F, 'parry')), f2(sum(F, 'cancel')), f2(sum(F, 'refused')), f2(sum(F, 'foeReact')), f1(sum(F, 'skills')), mmss(med(F.map((x) => x.t))), pc(sum(F, 'win')), f1(sum(F, 'foeDmg'))],
        crit: [pc(sum(F, 'critShare')), f2(sum(F, 'crit')), f1(sum(F, 'hits')), mmss(med(F.map((x) => x.t))), pc(sum(F, 'win')), f2(sum(F, 'critKo')), pc(sum(F, 'heavyKo')), pc(sum(F, 'ko'))],
      }[cols];
      console.log(((days.length > 1 ? `[j${day}] ` : '') + label).padEnd(58) + v.map((x) => String(x).padStart(14)).join(''));
    }
  }
}
const SW = (sec, extra = {}) => ({ lightSec: sec, ...extra });
/** how Ren's defeats end (the share of the defeats by the kind of the last blow): the wound's rule (U-50) and what it would wound */
function koTable(title, rows, { days = DAYS, seeds = SEEDS } = {}) {
  console.log('\n== ' + title + '  (jours ' + days.join(', ') + ' ; ' + seeds.length + ' graines × 7 rivaux)');
  const K = ['heavy', 'crit', 'ultimate', 'super', 'technique', 'light'];
  console.log('configuration'.padEnd(46) + 'défaites'.padStart(10) + K.map((h) => ('par ' + h).padStart(14)).join(''));
  for (const [label, cfg, o = {}] of rows) {
    for (const { day, F } of runDuels(cfg, { days, seeds, ...o })) {
      const L = F.filter((x) => x.renLoss);
      console.log(((days.length > 1 ? `[j${day}] ` : '') + label).padEnd(46) + String(L.length).padStart(10) + K.map((k) => (L.length ? pc(L.filter((x) => x.koBy === k).length / L.length) + ' %' : '—').padStart(14)).join(''));
    }
  }
}
/** the reactions' table: the hand, the background, what Ren takes of the rivals' skills, the reactions, the parries, the win */
function t1table(title, rows, { days = DAYS, seeds = SEEDS } = {}) {
  console.log('\n== ' + title + '  (jours ' + days.join(', ') + ' ; ' + seeds.length + ' graines × 7 rivaux)');
  const H = ['réact/min', 'parades %', 'refusées/min', 'dégâts ch. subis', 'dégâts ch. infligés', 'comp/min', 'durée', 'victoires %'];
  console.log('configuration'.padEnd(48) + H.map((h) => h.padStart(19)).join(''));
  for (const [label, cfg, o = {}] of rows) {
    for (const { day, F } of runDuels(cfg, { days, seeds, ...o })) {
      const reacts = sum(F, 'react'), v = [f2(reacts), reacts > 0 ? pc(sum(F, 'parry') / reacts) : '—', f2(sum(F, 'refused')), f1(sum(F, 'renSkillTaken')), f1(sum(F, 'foeSkillTaken')), f1(sum(F, 'skills')), mmss(med(F.map((x) => x.t))), pc(sum(F, 'win'))];
      console.log(((days.length > 1 ? `[j${day}] ` : '') + label).padEnd(48) + v.map((x) => String(x).padStart(19)).join(''));
    }
  }
}
/** whole games of a policy under settings (the titles, the stages): the one measure that says what a reaction is worth in the race */
export function gamesUnder(cfg, pn, seeds) {
  setPA(cfg);
  try { return LAB.gamesOf(pn, seeds); } finally { unsetPA(); }
}
/** T1 (§ 14.5): the background (V0 to V3, § 5.5) against the hands (the plan alone, perfect, on time, late); Ren's reactions, the rivals' rates (§ 9), the crit, the simple attack at 1.25 s */
function t1() {
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  const hands = ['plan', 'perfect', 'ontime', 'late'];
  for (const bg of arg('bgs', 'V0,V1,V2,V3').split(',')) t1table(`T1 — le fond ${bg}`, hands.map((h) => [`main ${h}`, { ...base, hand: h, bg }]), { days: [4, 6, 10] });
}
commands_extra.t1 = t1;
function t1games() {
  const pols = arg('policies', 'planner,reference').split(','), seeds = range(arg('gseeds', '101..200'));
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  console.log('\n== T1 — les parties entières (' + seeds.length + ' graines) : titres, demi-finales et finales gagnées');
  const rows = arg('today', '1') === '1' ? [['LE JEU D’AUJOURD’HUI', null]] : [];
  for (const bg of (arg('bgs', 'V0,V1,V2,V3').split(','))) for (const h of (arg('hands', 'plan,ontime,late').split(','))) rows.push([`${bg} main ${h}`, { ...base, hand: h, bg }]);
  for (const [label, cfg] of rows) for (const pn of pols) { const G = gamesUnder(cfg, pn, seeds); console.log(label.padEnd(28) + LAB.gamesLine(G)); }
}
commands_extra.t1games = t1games;
// ---- T2: the real cycle of an action, and the skills' floor on it
const VERB = {
  breaker: 'Ouvrir', opener: 'Ouvrir', interrupt: 'Ouvrir', strip: 'Ouvrir', sap: 'Ouvrir', topple: 'Ouvrir', rend: 'Ouvrir', winded: 'Ouvrir', hobble: 'Ouvrir', crack: 'Ouvrir', daze: 'Ouvrir',
  punish: 'Punir', pierce: 'Punir', exploit: 'Punir', finisher: 'Punir', laststand: 'Punir', counter: 'Punir', allin: 'Punir', burst: 'Punir', chain: 'Punir', bash: 'Punir', first: 'Punir',
};
const MULT = { punish: 1.7, exploit: 2, finisher: 2.5, laststand: 3, counter: 4, topple: 5, allin: 4, burst: 4.5, chain: 6, bash: 3.5, first: 6 };
/** T2 (§ 14.5): the cycle of an action measured on the game's own duels (the start of the next action minus its own start, against its planned charge), then the floor of § 7.3 recomputed on it */
function t2() {
  setPA(null);
  const by = {};
  for (const day of [4, 6, 10]) LAB.duelsOf({ day, seeds: range('1..40'), log: true, each: (r) => {
    for (const who of new Set(r.log.map((e) => e.who))) {
      const C = r.log.filter((e) => e.who === who && e.ev === 'charge');
      for (let i = 0; i + 1 < C.length; i++) { const cy = C[i + 1].t - C[i].t, ch = C[i].at - C[i].t, o = cy - ch; if (o >= -0.01 && o < 6) (by[C[i].act] ??= []).push(o); }
    }
  } });
  console.log('\n== T2 — le surcoût réel d’une action (cycle − charge), médiane des duels du jeu d’aujourd’hui, jours 4, 6, 10 : (le catalogue supposait 1,34 s pour toutes)');
  const kit = ['light', 'm_light', 't1', 't4', 'd1', 's1', 'm_ironfall', 'm_wild', 'm_smite', 'm_cleave'];
  for (const id of Object.keys(by).filter((k) => by[k].length >= 20).sort((a, b) => by[b].length - by[a].length).slice(0, 14)) console.log(id.padEnd(14), String(by[id].length).padStart(5), 'actions   surcoût médian', f2(med(by[id])), 's   p90', f2(q(by[id], 0.9)));
  const RLC = AU.AUTO_RULES.lightCharge, L = AD.autoLight('imported-blade'), Lval = L.power * L.hits.reduce((a, b) => a + b, 0) / (L.charge * RLC + (L.hits.length - 1) * L.gap);
  const rows = [];
  for (const id of Object.keys(AD.AUTO_SKILLS)) {
    if (id === 'heavy') continue;
    const role = AD.AUTO_ROLES[id]?.role, verb = VERB[role]; if (!verb) continue;
    const a = AD.autoSkill(id, 1), dmg = a.power * (a.hits ? a.hits.reduce((x, y) => x + y, 0) : 1), occReal = a.charge + ((a.hits?.length ?? 1) - 1) * (a.gap ?? 0.3), occCat = a.charge + 1.34;
    const mult = MULT[role] ?? 1, need = verb === 'Ouvrir' ? 1.2 : 1.6;
    const lightCat = L.power * L.hits.reduce((x, y) => x + y, 0) / (2.16 + 1.34);
    rows.push({ id, role, verb, need, cat: (dmg / occCat / lightCat) * mult, real: (dmg / occReal / Lval) * mult });
  }
  for (const [name, k] of [['le catalogue (surcoût 1,34 s, simple 2,16 s)', 'cat'], ['la structure réelle du duel (surcoût = écarts entre les coups, simple 2,92 s + 0,96)', 'real']]) {
    const ok = rows.filter((r) => r[k] >= r.need - 1e-9), O = rows.filter((r) => r.verb === 'Ouvrir'), P = rows.filter((r) => r.verb === 'Punir');
    console.log(`\n${name} : Ouvrir ${O.filter((r) => r[k] >= r.need).length} / ${O.length}, Punir ${P.filter((r) => r[k] >= r.need).length} / ${P.length} ; sous le contrat : ${rows.filter((r) => r[k] < r.need - 1e-9).map((r) => r.id + ' ' + f2(r[k])).join(', ') || 'aucune'}`);
  }
  unsetPA();
}
commands_extra.t2 = t2;
/** T6 (§ 14.5): the window of the parry, 0.3 / 0.4 / 0.5 s, against three hands */
function t6() {
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  for (const w of [0.3, 0.4, 0.5]) t1table(`T6 — la fenêtre de la parade ${w} s`, ['perfect', 'ontime', 'late'].map((h) => [`main ${h}`, { ...base, hand: h, parryWin: w }]), { days: [6, 10] });
}
commands_extra.t6 = t6;
/** T3 (§ 14.5): AC-12 per PA: each skill takes the place of the start kit's skill of its family (an attack: the Thrust's... no: the punish technique t1; an ultimate: t4; a defence: d1; a support: s1), the others kept;
 *  its gain in win points over the start kit, the seven rivals, a day, divided by its price in PA; flagged when over twice or under half the median of its price tier */
function t3() {
  const day = +arg('day', '6'), base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, hand: 'plan', ...CFG };
  const START = ['t1', 't4', 'd1', 's1'], slot = (id) => { const s = AD.AUTO_SKILLS[id], r = AD.skillRank(id); return r === 'ultimate' ? 1 : s.family === 'defensive' ? 2 : s.family === 'support' ? 3 : 0; };
  const win = (loadout) => { const [{ F }] = runDuels(base, { days: [day], seeds: SEEDS, loadout }); return { w: sum(F, 'win'), len: med(F.map((x) => x.t)), skills: sum(F, 'skills') }; };
  const ref = win(START), P = (id) => { setPA(base); const p = globalThis.__PA.priceOfId({ x: { skills: [] } }, id); unsetPA(); return p; };
  const rows = [];
  for (const id of Object.keys(AD.AUTO_SKILLS)) {
    if (id === 'heavy' || id.startsWith('m_')) continue;
    const L = START.slice(); L[slot(id)] = id;
    const r = id === START[slot(id)] ? ref : win(L);
    rows.push({ id, rank: AD.skillRank(id), fam: AD.AUTO_SKILLS[id].family, price: P(id), d: (r.w - ref.w) * 100, len: r.len, skills: r.skills });
  }
  console.log(`\n== T3 — AC-12 par PA (jour ${day}, ${SEEDS.length} graines × 7 rivaux ; le kit de départ gagne ${pc(ref.w)} %, durée ${mmss(ref.len)})`);
  for (const price of [1, 2, 3]) {
    const T = rows.filter((r) => r.price === price).sort((a, b) => b.d - a.d), m = med(T.map((r) => r.d / price));
    console.log(`-- prix ${price} PA (${T.length} compétences), gain médian par PA ${f1(m)} points`);
    for (const r of T) { const g = r.d / price, flag = m > 0.5 ? (g > 2 * m ? ' ▲ plus du double' : g < m / 2 ? ' ▼ moins de la moitié' : '') : ''; console.log('  ' + r.id.padEnd(12) + (r.rank + '/' + r.fam).padEnd(24) + ('Δ ' + f1(r.d)).padEnd(10) + ('par PA ' + f1(g)).padEnd(14) + ('comp/min ' + f1(r.skills)).padEnd(14) + 'durée ' + mmss(r.len) + flag); }
  }
}
commands_extra.t3 = t3;
commands_extra.t6 = t6;
/** T5 (§ 14.5): the rivals' cadence x1 / x0.8 (their simple attack's charge 1.25 times longer, its weight kept per second), three hands */
function t5() {
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  for (const slow of [1, 1.25]) t1table(`T5 — cadence des rivaux ×${(1 / slow).toFixed(1)}`, ['plan', 'ontime', 'late'].map((h) => [`main ${h}`, { ...base, hand: h, foeSlow: slow }]), { days: [4, 6, 10] });
}
commands_extra.t5 = t5;
/** T7 (§ 14.5): the kits of ultimates (the limit of one ultimate is removed, C3): a kit of four ultimates against the start kit, Ren's hand on time */
function t7() {
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, hand: 'ontime', ...CFG };
  const K = { 'kit de départ (1 ultime)': ['t1', 't4', 'd1', 's1'], '4 ultimes': ['t4', 'm_ironfall', 'm_smite', 'q_last'], '3 ultimes + une défense': ['t4', 'n_grace', 'q_last', 'd1'], '2 ultimes + 2 techniques': ['t1', 't4', 'n_grace', 'd1'] };
  for (const [name, loadout] of Object.entries(K)) {
    for (const { day, F } of runDuels({ ...base }, { days: [6, 10], seeds: SEEDS, loadout })) console.log(`[j${day}] ${name.padEnd(30)} ult/min ${f2(sum(F, 'ults'))}  comp/min ${f1(sum(F, 'skills'))}  victoires ${pc(sum(F, 'win'))} %  durée ${mmss(med(F.map((x) => x.t)))}  PA perdus ${pc(sum(F, 'lostShare'))} %`);
  }
}
commands_extra.t7 = t7;
/** T9 (§ 14.5): the race (PB-3) fitted again on the planner under the settings (the bracket's and the final's factors at 50 %, the pool's norms at 95 % on day 2), then every
 *  policy's whole games on held-out seeds; the factors are printed (and written with --out), never written into src/ */
function t9() {
  const cfg = { rivals: 'table', hand: 'ontime', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  const keep = JSON.stringify({ norm: AD.AUTO_RACE.norm, stage: AD.AUTO_RACE.stage, pool: AD.AUTO_RACE.pool });
  console.log('\n== T9 — la course refaite sous', JSON.stringify(cfg));
  setPA(cfg);
  const calSeeds = arg('cal', '1..100,301..400').split(',').flatMap((p) => range(p));
  let race;
  if (arg('race')) { race = JSON.parse(fs.readFileSync(arg('race'), 'utf8')); Object.assign(AD.AUTO_RACE.norm, race.norm); AD.AUTO_RACE.pool = race.pool; Object.assign(AD.AUTO_RACE.stage, race.stage); console.log('la course lue : ' + JSON.stringify(race)); }
  else { race = LAB.fitRace({ calSeeds, pn: 'planner', targets: [0.5, 0.5], steps: +arg('steps', '8') }); console.log('la course : ' + JSON.stringify(race)); }
  if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(race, null, 1));
  const held = arg('held', '101..300').split(',').flatMap((p) => range(p));
  console.log('graines tenues à part ' + arg('held', '101..300') + ' :');
  for (const pn of arg('policies', 'planner,reference,curious').split(',')) console.log('  ' + LAB.gamesLine(LAB.gamesOf(pn, held)));
  unsetPA();
  const o = JSON.parse(keep); Object.assign(AD.AUTO_RACE.norm, o.norm); Object.assign(AD.AUTO_RACE.stage, o.stage); AD.AUTO_RACE.pool = o.pool;
}
commands_extra.t9 = t9;
/** T8 (§ 14.5): the rivals' parity: each rival's skills a minute under the PA, its patient or greedy spending and its reaction rate, against the game's own */
function t8() {
  const base = { rivals: 'table', hand: 'ontime', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG };
  const A = runDuels(null, { days: [6], seeds: SEEDS })[0].F, B = runDuels(base, { days: [6], seeds: SEEDS })[0].F;
  console.log('\n== T8 — les grosses actions par minute de chaque rival (compétences + attaques puissantes d’aujourd’hui ; jour 6, ' + SEEDS.length + ' graines), le jeu d’aujourd’hui et le banc');
  console.log('rival'.padEnd(10) + 'aujourd’hui'.padStart(14) + 'banc'.padStart(10) + 'écart'.padStart(9) + '   réactions/min'.padStart(18) + '   PA perdus %'.padStart(16));
  for (const id of Object.keys(RIVAL_REACT)) {
    const a = mean(A.filter((x) => x.foe === id).map((x) => x.foeBig)), b = mean(B.filter((x) => x.foe === id).map((x) => x.foeBig)), re = mean(B.filter((x) => x.foe === id).map((x) => x.foeReact)), lo = mean(B.filter((x) => x.foe === id).map((x) => x.foeLostShare));
    console.log(id.padEnd(10) + f1(a).padStart(14) + f1(b).padStart(10) + (pc((b - a) / a) + ' %').padStart(9) + f2(re).padStart(18) + pc(lo).padStart(16));
  }
  console.log('moyenne'.padEnd(10) + f1(mean(A.map((x) => x.foeBig))).padStart(14) + f1(mean(B.map((x) => x.foeBig))).padStart(10));
}
commands_extra.t8 = t8;
/** T13 (§ 14.5): the fights the hand plays in a whole game: the tournament's bouts and the challenges the laboratory's policies take (the thefts caught, the pieces taken by force,
 *  the reprisals and the events' fights are not duels of the laboratory: the town's actions settle them without the duel, so their count stays to be taken in a browser) */
function t13() {
  const cfg = { rivals: 'table', hand: 'ontime', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, ...CFG }, seeds = range(arg('gseeds', '101..160'));
  console.log('\n== T13 — les combats à la main par partie (' + seeds.length + ' parties par joueur)');
  console.log('joueur'.padEnd(12) + 'combats du tournoi'.padStart(20) + 'défis'.padStart(8) + 'minutes à la main'.padStart(20) + 'défis gagnés %'.padStart(16));
  for (const pn of ['planner', 'reference', 'curious']) {
    const G = gamesUnder(cfg, pn, seeds), B = G.bouts.filter((b) => b.kind === 'bout'), C = G.bouts.filter((b) => b.kind === 'challenge');
    console.log(pn.padEnd(12) + f1(B.length / G.n).padStart(20) + f1(C.length / G.n).padStart(8) + f1(G.bouts.reduce((a, b) => a + b.t, 0) / G.n / 60).padStart(20) + (C.length ? pc(C.filter((b) => b.won).length / C.length) : '—').padStart(16));
  }
}
commands_extra.t13 = t13;
commands_extra.ko = () => {
  const base = { hand: 'plan', rivals: 'none', ...SW(1.25), ...CFG };
  koTable('la fin des défaites de Ren', [['le jeu d’aujourd’hui', null], ['bench, sans critique', { ...base }], ['bench, critique 15 % × 2,5', { ...base, crit: { perViv: 0.015, m: 2.5 } }]], { days: [2, 4, 6, 10], seeds: range('1..60') });
};
/** the table of T14's own columns */
function t14table(title, rows, { days = DAYS, seeds = SEEDS } = {}) {
  console.log('\n== ' + title + '  (jours ' + days.join(', ') + ' ; ' + seeds.length + ' graines × 7 rivaux)');
  const H = ['crit % coups', 'crit/min', 'dégâts simple/min', 'durée', 'victoires %', 'Ren battu %', 'dont par crit %', 'plus gros coup %'];
  console.log('configuration'.padEnd(46) + H.map((h) => h.padStart(16)).join(''));
  for (const [label, cfg, o = {}] of rows) {
    for (const { day, F } of runDuels(cfg, { days, seeds, ...o })) {
      const lost = F.filter((x) => x.renLoss);
      const v = [pc(sum(F, 'critShare')), f2(sum(F, 'crit')), f1(sum(F, 'lightDpm')), mmss(med(F.map((x) => x.t))), pc(sum(F, 'win')), pc(sum(F, 'renLoss')), lost.length ? pc(lost.filter((x) => x.heavyKo).length / lost.length) : '—', f1(100 * Math.max(...F.map((x) => x.maxHit)))];
      console.log(((days.length > 1 ? `[j${day}] ` : '') + label).padEnd(46) + v.map((x) => String(x).padStart(16)).join(''));
    }
  }
}
/** T14 (§ 14.5): the critical hit. Chance 10 / 15 / 20 % × multiplier 2 / 2.5 / 3 (the chance fixed, or 1.5 % a point of Speed), the simple attack's weight made neutral (÷ 1 + p (m − 1)); isolated duels,
 *  Ren by the plan (no reaction): the value of the simple attack, the duels' length, the share of Ren's defeats by a crit (the wound's rule, U-50), the cap of 40 % */
function t14() {
  const base = { hand: 'plan', rivals: 'none', ...SW(1.25), ...CFG };
  t14table('T14 — le critique : chance × multiplicateur, poids neutre, à 1,25 s', [
    ['sans critique (témoin)', { ...base }],
    ...[0.10, 0.15, 0.20].flatMap((p) => [2, 2.5, 3].map((m) => [`chance fixe ${pc(p)} % × ${m}`, { ...base, crit: { fixed: p, m } }])),
    ['1,5 % par point de Vivacité × 2,5 (la fiche)', { ...base, crit: { perViv: 0.015, m: 2.5 } }],
    ['1,5 % par point × 2,5, poids NON compensé (contrôle négatif)', { ...base, neutral: false, crit: { perViv: 0.015, m: 2.5 } }],
  ]);
  t14table('T14 — le jeu d’aujourd’hui : l’attaque puissante des rivaux (témoin de la blessure)', [['le jeu d’aujourd’hui (attaque puissante, usages)', null]]);
}
commands_extra.t14 = t14;
/** T4 (§ 14.5): the rhythm. The simple attack's charge (seconds at Speed 10; today 2.92), the cap, the weapon's hits, the way of spending; Ren by the plan, no reaction, no crit */
function t4() {
  const base = { hand: 'plan', rivals: 'none', ...CFG };
  table('T4 — la charge de l’attaque simple (poids neutre), plafond 4, prix 1/2/3, lame à 2 coups', [
    ['LE JEU D’AUJOURD’HUI (usages, sans PA)', null],
    ['aujourd’hui (2,92 s), PA seuls', { ...base }],
    ['2,0 s', { ...base, ...SW(2.0) }], ['1,5 s', { ...base, ...SW(1.5) }], ['1,25 s', { ...base, ...SW(1.25) }], ['1,0 s', { ...base, ...SW(1.0) }],
  ]);
  table('T4 — le plafond, à 1,25 s', [
    ['plafond 4', { ...base, ...SW(1.25), cap: 4 }], ['plafond 5', { ...base, ...SW(1.25), cap: 5 }], ['plafond 6, prix 2/3/4', { ...base, ...SW(1.25), cap: 6, price: { technique: 2, longTechnique: 3, super: 3, ultimate: 4 } }],
    ['plafond 4, prix 2/3/4', { ...base, ...SW(1.25), price: { technique: 2, longTechnique: 3, super: 3, ultimate: 4 } }],
  ]);
  table('T4 — le nombre de coups de l’arme, à 1,25 s, plafond 4', [
    ['1 coup (lame, un coup lourd)', { ...base, ...SW(1.25), hitsN: 1 }], ['2 coups (lame importée)', { ...base, ...SW(1.25) }], ['3 coups (le sabre du duelliste)', { ...base, ...SW(1.25) }, { weapon: 'duelist-sabre' }],
  ]);
  table('T4 — la dépense, à 1,25 s, plafond 4', [
    ['patient (garde 3 PA pour l’ultime)', { ...base, ...SW(1.25) }], ['gourmand (lance dès que le prix est payé)', { ...base, ...SW(1.25), patient: false }],
  ]);
}
/** E1 (§ 17.4, his note on BN-3): the number of hits of a simple attack drawn from the Speed (one more hit with a chance of perViv × Speed, up to three), the same for every weapon and every fighter, one PA a hit that lands;
 *  against the weapon's own hits (the blade 2, the sabre 3) at his settings (1,25 s, cap 4, prices 2 / 3 / 4); Ren by the plan, no reaction, no crit */
function chain() {
  const PR = { technique: 2, longTechnique: 3, super: 3, ultimate: 4 };
  const base = { hand: 'plan', rivals: 'none', ...SW(1.25), price: PR, ...CFG };
  const rows = [
    ['LE JEU D’AUJOURD’HUI (usages, sans PA)', null],
    ['lame importée, 2 coups (E1 de l’arme)', { ...base }],
    ['1 coup', { ...base, hitsN: 1 }],
    ['chaîne 4 % par point de Vivacité (1,56 coup à 10)', { ...base, chainPerViv: 0.04 }],
    ['chaîne 5 % par point (1,75 coup à 10)', { ...base, chainPerViv: 0.05 }],
    ['chaîne 6 % par point (1,96 coup à 10, comme la lame)', { ...base, chainPerViv: 0.06 }],
    ['chaîne 7 % par point (2,2 coups à 10)', { ...base, chainPerViv: 0.07 }],
    ['chaîne 6 %, sabre du duelliste (même chaîne, arme différente)', { ...base, chainPerViv: 0.06 }, { weapon: 'duelist-sabre' }],
    ['chaîne 6 % de l’ATTAQUE, lame', { ...base, chainPerViv: 0.06, chainStat: 'atk' }],
    ['chaîne 6 % de l’ATTAQUE, sabre', { ...base, chainPerViv: 0.06, chainStat: 'atk' }, { weapon: 'duelist-sabre' }],
    ['chaîne 6 % de l’ENDURANCE, lame', { ...base, chainPerViv: 0.06, chainStat: 'end' }],
    ['chaîne 6 % de l’ENDURANCE, sabre', { ...base, chainPerViv: 0.06, chainStat: 'end' }, { weapon: 'duelist-sabre' }],
    ['chaîne 6 %, épée d’entraînement', { ...base, chainPerViv: 0.06 }, { weapon: 'training-sword' }],
  ];
  table('E1 — la chaîne de coups tirée de la Vivacité, charge 1,25 s, plafond 4, prix 2/3/4', rows);
  console.log('\n   (côté rival, les mêmes chiffres :)');
  for (const [label, cfg, o = {}] of rows.slice(1)) for (const { day, F } of runDuels(cfg, { days: DAYS, seeds: SEEDS, ...o })) console.log(((DAYS.length > 1 ? `[j${day}] ` : '') + label).padEnd(70) + ('PA du rival/min ' + f1(sum(F, 'foeEarned'))).padStart(24) + ('  PA perdus rival ' + pc(sum(F, 'foeLostShare')) + ' %').padStart(26) + ('  PA de Ren/coup lancé ' + f2(sum(F, 'earned') / Math.max(1e-9, sum(F, 'lights')))).padStart(34));
}
commands_extra.chain = chain;
/** E2 (§ 17.4, his note on BN-5): the kits of ultimates at his settings (1,25 s, cap 4, prices 2 / 3 / 4, the chain at 6 %, the three skills a notch dearer), the limit of one ultimate removed (C3); then what an ultimate
 *  thrown outside an opening is worth if it is made weaker there (R.exploit.lo, SK-6 « ×1 ailleurs » ; 0,6 before SK-6): a CANDIDATE, SK-6 being his decision */
function kits() {
  const PR = { technique: 2, longTechnique: 3, super: 3, ultimate: 4 }, PRID = { n_wrist: 3, k_feint: 3, b_daze: 4 };
  const K = { 'kit de départ (1 ultime)': ['t1', 't4', 'd1', 's1'], '4 ultimes': ['t4', 'm_ironfall', 'm_smite', 'q_last'], '3 ultimes + une défense': ['t4', 'n_grace', 'q_last', 'd1'], '2 ultimes + 2 techniques': ['t1', 't4', 'n_grace', 'd1'] };
  const lo0 = AU.AUTO_RULES.exploit.lo, rc0 = { ...AD.AUTO_BRUTE.roleCharge };
  const los = arg('lo', '1,0.6').split(',').map(Number), chs = arg('charge', '0.6').split(',').map(Number), hands = arg('hand', 'ontime').split(',');
  try {
    for (const hand of hands) for (const ch of chs) for (const lo of los) {
      AU.AUTO_RULES.exploit.lo = lo; AD.AUTO_BRUTE.roleCharge.exploit = ch; AD.AUTO_BRUTE.roleCharge.finisher = ch;
      const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, hand, chainPerViv: 0.06, price: PR, priceId: PRID, ...CFG };
      console.log('\n== E2 — kits d’ultimes ; main « ' + hand + ' » ; charge des exploits et du coup de grâce × ' + ch + (ch === rc0.exploit ? ' (aujourd’hui)' : ' (candidat)') + ' ; l’exploit hors faille × ' + lo + (lo === lo0 ? ' (SK-6 : aujourd’hui)' : ' (candidat)') + '  (' + SEEDS.length + ' graines × 7 rivaux)');
      for (const [name, loadout] of Object.entries(K)) {
        for (const { day, F } of runDuels({ ...base }, { days: [6, 10], seeds: SEEDS, loadout })) console.log(`[j${day}] ${name.padEnd(30)} ult/min ${f2(sum(F, 'ults'))}  comp/min ${f1(sum(F, 'skills'))}  victoires ${pc(sum(F, 'win'))} %  durée ${mmss(med(F.map((x) => x.t)))}  PA perdus ${pc(sum(F, 'lostShare'))} %  PA à 0 ${pc(sum(F, 'tzero'))} %`);
      }
    }
  } finally { AU.AUTO_RULES.exploit.lo = lo0; Object.assign(AD.AUTO_BRUTE.roleCharge, rc0); }
}
commands_extra.kits = kits;
/** E3 (§ 17.4, his note on BN-4): how Ren's defeats end and what each rule of the wound would wound, at his settings (the blow that finishes, by its kind; defeats and duels counted) */
commands_extra.ko2 = () => {
  const PR = { technique: 2, longTechnique: 3, super: 3, ultimate: 4 }, PRID = { n_wrist: 3, k_feint: 3, b_daze: 4 };
  const base = { rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, chainPerViv: 0.06, price: PR, priceId: PRID, ...CFG };
  for (const hand of ['plan', 'ontime']) {
    const days = [2, 4, 6, 10], seeds = range(arg('seeds', '1..60'));
    console.log('\n== E3 — la fin des défaites de Ren, main « ' + hand + ' » (' + seeds.length + ' graines × 7 rivaux = ' + seeds.length * 7 + ' duels par jour)');
    console.log('jour'.padEnd(8) + 'duels'.padStart(7) + 'défaites'.padStart(10) + 'blessent si : tout'.padStart(20) + 'ultime'.padStart(10) + 'critique'.padStart(10) + 'ultime ou critique'.padStart(20) + 'puissante d’aujourd’hui'.padStart(26));
    for (const { day, F } of runDuels({ ...base, hand }, { days, seeds })) {
      const L = F.filter((x) => x.renLoss), by = (k) => L.filter((x) => x.koBy === k).length;
      console.log(('j' + day).padEnd(8) + String(F.length).padStart(7) + String(L.length).padStart(10) + String(L.length).padStart(20) + String(by('ultimate')).padStart(10) + String(by('crit')).padStart(10) + String(by('ultimate') + by('crit')).padStart(20));
    }
  }
  const T = runDuels(null, { days: [2, 4, 6, 10], seeds: range(arg('seeds', '1..60')) });
  console.log('\n== E3 — le jeu d’aujourd’hui (usages, l’attaque puissante)');
  for (const { day, F } of T) { const L = F.filter((x) => x.renLoss), h = L.filter((x) => x.heavyKo).length; console.log(('j' + day).padEnd(8) + String(F.length).padStart(7) + String(L.length).padStart(10) + '   blessent (puissante) : ' + h + ' (' + pc(h / F.length) + ' % des duels)'); }
};

/** E7 (§ 17.11, his note on PQ-4): the Riposte stance longer, and parrying the simple attacks too: Ren's start kit with the stance in the place of the Rampart, the stance's length, its cover and its price
 *  in what it opens; wins at the days 6 and 10 against the seven rivals, the parries a duel, the share of the rival's simple attacks parried, the length of a duel. */
commands_extra.posture = () => {
  const PR = { technique: 2, longTechnique: 3, super: 3, ultimate: 4 }, PRID = { n_wrist: 3, k_feint: 3, b_daze: 4 };
  const start = ['t1', 't4', 'd1', 's1'], withP = ['t1', 't4', 'k_parry', 's1'];
  const V = [
    ['kit de départ (le Rempart)', start, {}],
    ['la Riposte telle qu’elle est (gros coups, lancée à l’approche d’un gros coup)', withP, {}],
    ['… lancée dès qu’elle est prête', withP, { postureAlways: true }],
    ['… et elle pare aussi les attaques simples, durée d’aujourd’hui', withP, { postureAlways: true, postureLight: true }],
    ['… 3 s', withP, { postureAlways: true, postureLight: true, postureDur: 3 }],
    ['… 5 s', withP, { postureAlways: true, postureLight: true, postureDur: 5 }],
    ['… 8 s', withP, { postureAlways: true, postureLight: true, postureDur: 8 }],
    ['… 8 s, deux parades au plus', withP, { postureAlways: true, postureLight: true, postureDur: 8, postureMax: 2 }],
    ['… 8 s, la parade d’une simple ouvre 3 s', withP, { postureAlways: true, postureLight: true, postureDur: 8, postureOpenLight: 3 }],
    ['… 8 s, deux parades au plus, la simple ouvre 3 s', withP, { postureAlways: true, postureLight: true, postureDur: 8, postureMax: 2, postureOpenLight: 3 }],
  ];
  if (arg('list', '1') === '2') {
    const P3 = { ...PRID, k_parry: 3 }, P4 = { ...PRID, k_parry: 4 }, L = { postureAlways: true, postureLight: true };
    V.length = 0;
    V.push(['kit de départ (le Rempart)', start, {}], ['la Riposte telle qu’elle est (3 s, gros coups)', withP, {}],
      ['simples comprises, 4 s, 2 PA', withP, { ...L, postureDur: 4 }], ['simples comprises, 4,5 s, 2 PA', withP, { ...L, postureDur: 4.5 }], ['simples comprises, 5 s, 2 PA', withP, { ...L, postureDur: 5 }],
      ['simples comprises, 5 s, 3 PA', withP, { ...L, postureDur: 5, priceId: P3 }], ['simples comprises, 6 s, 3 PA', withP, { ...L, postureDur: 6, priceId: P3 }], ['simples comprises, 8 s, 3 PA', withP, { ...L, postureDur: 8, priceId: P3 }],
      ['simples comprises, 8 s, 4 PA', withP, { ...L, postureDur: 8, priceId: P4 }], ['simples comprises, 5 s, deux parades au plus, 2 PA', withP, { ...L, postureDur: 5, postureMax: 2 }],
      ['simples comprises, 8 s, deux parades au plus, 3 PA', withP, { ...L, postureDur: 8, postureMax: 2, priceId: P3 }]);
  }
  const hands = arg('hand', 'ontime').split(',');
  for (const hand of hands) {
    console.log('\n== E7 — la Garde de riposte ; main « ' + hand + ' » ; ' + SEEDS.length + ' graines × 7 rivaux ; prix 2 / 3 / 4 ; la Riposte coûte ' + PR.technique + ' PA');
    for (const [name, loadout, extra] of V) {
      const out = [];
      for (const { day, F } of runDuels({ rivals: 'table', ...SW(1.25), crit: { perViv: 0.015, m: 2.5 }, hand, chainPerViv: 0.06, price: PR, priceId: PRID, ...extra, ...CFG }, { days: [6, 10], seeds: SEEDS, loadout })) {
        const atk = sum(F, 'foeLights');
        out.push(`j${day} ${pc(sum(F, 'win')).padStart(3)} %  ${f2(sum(F, 'casts')).padStart(5)} lancers  ${f2(sum(F, 'parried')).padStart(5)} parades  ${pc(atk ? sum(F, 'parried') / atk : 0).padStart(3)} % des simples  ${mmss(med(F.map((x) => x.t)))}`);
      }
      console.log(name.padEnd(76) + ' | ' + out.join('  |  '));
    }
    if (globalThis.__postureSeen) console.log('  (la Riposte de Ren : durée de la posture ' + globalThis.__postureSeen.dur + ' s sur la barre, charge ' + (globalThis.__postureSeen.charge ?? 0).toFixed?.(2) + ')');
  }
};
const commands = { identity, check, t4, ...commands_extra };
export { commands, CFG, SEEDS, DAYS, f1, f2, pc, sum, mean, mmss };
if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('bench.mjs')) {
  try {
    const fn = commands[CMD];
    if (!fn) console.log('commands:', Object.keys(commands).join(' | '));
    else { const ok = await fn(); if (ok === false) process.exitCode = 1; }
  } finally { await LAB.server.close(); }
}
