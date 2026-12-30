/** Simulated players on the mock-up's own rules (tools/combat-tactique/maquette.mjs, tests/tactical-mockup.test.mjs): the ones that must lose, and the one who thinks. */
import { MOVES, type FoeDef } from './data';
import { RULES, advance, alive, apply, choices, fork, front, gaugeOf, movesOf, preview, threats, type Choice, type State } from './rules';

export type Bot = (s: State, L: Choice[]) => Choice;
const weakest = (s: State): number => alive(s.E).sort((a, b) => a.hp - b.hp)[0].i;
const pick = (s: State, L: Choice[], k: string, tgt = weakest(s)): Choice | undefined =>
  L.find((c) => (c.k === 'coup' ? c.move === k && (c.tgt === tgt || !!MOVES[k].all || !!MOVES[k].ward) : c.k === k));
const dear = (s: State, L: Choice[], tgt?: number): Choice | undefined => movesOf(front(s)).filter((m) => MOVES[m].cost > 0 && MOVES[m].dmg > 0).sort((a, b) => MOVES[b].cost - MOVES[a].cost).map((m) => pick(s, L, m, tgt)).find(Boolean);

/** reads the announced blow and answers it, one step ahead only: the one who thinks plays its futures with it */
const reader: Bot = (s, L) => {
  const go = pick(s, L, 'continuer'), p = front(s), T = threats(s)[0];
  if (s.stop!.kind === 'reaction') return go!;
  if (T) {
    const left = T.act!.land - s.t, m = MOVES[T.act!.move], heavy = m.weight === 'lourd';
    if (s.stop!.kind === 'main') {
      const big = dear(s, L), at = big && big.k === 'coup' ? MOVES[big.move].prep : 9;
      if (big && left >= at && (s.E[weakest(s)].open > s.t + at || s.E[weakest(s)].broken > s.t + at || p.pa >= 4)) return big;
      if (left >= MOVES.elan.prep) return pick(s, L, 'elan')!;
      if (left >= MOVES.attaque.prep) return pick(s, L, 'attaque')!;
    } else if (!heavy && p.hp > 60) return go!;
    if (heavy || p.hp <= 60) return (m.pierce ? pick(s, L, 'esquive') : pick(s, L, 'garde')) ?? (m.undodge ? pick(s, L, 'garde') : pick(s, L, 'esquive')) ?? go ?? pick(s, L, 't1') ?? pick(s, L, 'attaque')!;
    return go ?? pick(s, L, 'attaque')!;
  }
  if (go) return go;
  const e = s.E[weakest(s)], big = dear(s, L);
  if (big && (p.pa >= 4 || e.broken > s.t || e.open > s.t)) return big;
  return pick(s, L, 'elan')!;
};
/** weighs every choice by hand, one step ahead: what it deals, what it opens, its price, its time, and the heavy blow it lets through or leaves time to answer */
const PA = 9, SECOND = 14, OPENS = 7;
const sharp: Bot = (s, L) => {
  const p = front(s), T = threats(s), big = T.find((e) => MOVES[e.act!.move].weight === 'lourd'), bm = big && MOVES[big.act!.move];
  const hurt = big ? bm!.dmg * big.def.atk * s.trial.dmg * (p.open > big.act!.land || p.broken > big.act!.land ? 1.5 : 1) * (p.ward > big.act!.land ? 0.5 : 1) : 0;
  const need = bm?.pierce ? RULES.dodgeCost : RULES.guardCost;
  let best = L[0], top = -Infinity;
  for (const c of L) {
    const v = preview(s, c), dt = Math.max(0, v.at - s.t);
    let u = -v.cost * PA - dt * SECOND + v.gain * PA, left = p.pa - v.cost + v.gain;
    for (const h of v.hits) {
      const e = s.E[h.tgt];
      u += Math.min(h.dmg, e.hp) * (e.i === big?.i && h.kills ? 1.6 : 1) + (h.breaks ? 50 + (e.act ? 25 : 0) : h.gauge * 0.35) + (h.kills ? 40 : 0);
      const m = c.k === 'coup' ? MOVES[c.move] : c.k === 'appel' ? MOVES[s.P[c.to].def.call!] : null;
      if (m && h.res === 'touche') { u += (Math.max(m.open ?? 0, m.daze ?? 0)) * OPENS; if ((m.cut || m.daze) && e === big && e.act!.land > v.at) u += hurt * 0.8; }
    }
    if (c.k === 'coup' && MOVES[c.move].ward) u += T.filter((e) => e.act!.land > v.at && e.act!.land < v.at + 7).length * 22 + (p.def.kit.includes('c_bash') ? 14 : 0);
    if (c.k === 'attendre') u -= 30;
    if (c.k === 'relais') { left = s.P[c.to].pa; const n = s.P[c.to]; u += 60 * (n.hp / n.max - p.hp / p.max) + (n.pa - p.pa) * 4 + gaugeOf(s, p) * 0.15 - gaugeOf(s, n) * 0.15 + (v.how === 'frappe' ? 12 : v.how === 'garde' ? 8 : -6); }
    if (big) {
      const at = big.act!.land;
      if (v.meets) { u -= Math.max(0, v.meets.blow.at - s.t) * SECOND; if (v.meets.blow.foe === big.i) u -= v.meets.parry ? -30 : c.k === 'garde' || v.how === 'garde' ? (bm!.pierce ? hurt : hurt * 0.65) : bm!.undodge ? hurt : -15; else u -= hurt * 0.3; }
      else if (c.k !== 'appel') { if (v.at > at) u -= hurt; else if (left < need && c.k !== 'relais') u -= hurt * 0.6; else if (v.parryNext && need === 1) u += 24; }
    } else if (v.meets) u -= 20;
    if (u > top) { top = u; best = c; }
  }
  return best;
};
export const BOTS: Record<string, Bot> = {
  hasard: (s, L) => L[(Math.imul(s.r ^ (s.count * 7919 + 17), 2654435761) >>> 5) % L.length],
  martele: (s, L) => pick(s, L, 'continuer') ?? pick(s, L, 'attaque')!,
  tortue: (s, L) => pick(s, L, 'garde') ?? pick(s, L, 'continuer') ?? pick(s, L, 'attaque')!,
  attente: (s, L) => pick(s, L, 'attendre') ?? reader(s, L),
  competences: (s, L) => pick(s, L, 'continuer') ?? dear(s, L) ?? pick(s, L, 'attaque')!,
  repond: reader,
  lecteur: sharp,
};

const value = (s: State): number => {
  if (s.over) return s.over > 0 ? 1.4 + 0.2 * front(s).hp / front(s).max : -1.4;
  const share = (l: State['P']): number => l.reduce((u, f) => u + f.hp, 0) / l.reduce((u, f) => u + f.max, 0);
  const p = front(s);
  return share(s.P) - 1.1 * share(s.E) + 0.25 * s.E.filter((e) => e.hp <= 0).length / s.E.length - 0.15 * s.P.filter((f) => f.hp <= 0).length / s.P.length
    + 0.02 * s.P.reduce((u, f) => u + f.pa, 0) / s.P.length + 0.0008 * s.E.reduce((u, e) => u + (e.hp > 0 ? gaugeOf(s, e) : 0), 0) / s.E.length - 0.0008 * gaugeOf(s, p)
    + s.E.reduce((u, e) => u + (e.hp > 0 && (e.broken > s.t || e.open > s.t) ? 0.01 : 0), 0);
};
/** a heavy blow whose name the player does not know: neither a guard nor a dodge is ruled out */
const UNKNOWN = '?';
MOVES[UNKNOWN] ??= { id: UNKNOWN, name: 'Gros coup', rank: 'super', prep: 4.2, cost: 3, dmg: 55, gauge: 28, weight: 'lourd', what: '' };
/** a future as the player imagines it: with no scouting a heavy blow has no name; before the second tier the opponents' habits are not known (they play anything) */
function imagine(f: State): void {
  if (f.scout >= 2) return;
  const veil = (m: string): string => (f.scout === 0 && MOVES[m].weight === 'lourd' && m !== 'elan' ? UNKNOWN : m);
  for (const e of f.E) { const d = e.def as FoeDef; e.def = { ...d, stray: 1, kit: d.kit.map(veil), habit: d.habit.map(veil), ...(f.scout === 0 ? { guard: 0.3, dodge: 0.1 } : {}) } as FoeDef; if (e.act) e.act = { ...e.act, move: veil(e.act.move) }; }
}
/** the one who thinks: each choice tried against `n` possible futures of `horizon` seconds; `care` how well it tells two close choices apart (0 perfect, else a blur on its judgement) */
export const thinker = ({ n = 8, horizon = 10, blur = 0 }: { n?: number; horizon?: number; blur?: number } = {}): Bot => (s, L) => {
  if (L.length === 1) return L[0];
  let best = L[0], top = -Infinity;
  const w = weakest(s), T = threats(s)[0]?.i;
  const list = L.length > 14 ? L.filter((c) => !('tgt' in c) || c.tgt === w || c.tgt === T || s.E[c.tgt].open > s.t || s.E[c.tgt].broken > s.t || gaugeOf(s, s.E[c.tgt]) > 55) : L;
  list.forEach((c, j) => {
    let u = 0;
    for (let i = 0; i < n; i++) {
      const f = fork(s, (Math.imul(s.r ^ (i * 7919 + 13), 2654435761) >>> 0) || 1), end = s.t + horizon;
      imagine(f); apply(f, c); advance(f);
      while (!f.over && f.t < end) { apply(f, sharp(f, choices(f))); advance(f); }
      u += value(f);
    }
    u = u / n + blur * (((Math.imul(s.r ^ (j * 104729 + 7), 2246822519) >>> 0) / 4294967296) - 0.5);
    if (u > top) { top = u; best = c; }
  });
  return best;
};

export interface Played { win: boolean; t: number; n: number; tally: Record<string, number>; parries: number; breaks: number; hp: number; stops: Record<string, number> }
export function playOut(s: State, bot: Bot, watch?: (s: State, c: Choice) => void): Played {
  const stops: Record<string, number> = {};
  s.log = null; advance(s);
  while (!s.over && s.count < 600) {
    stops[s.stop!.kind] = (stops[s.stop!.kind] ?? 0) + 1;
    const c = bot(s, choices(s)); watch?.(s, c); apply(s, c); advance(s);
  }
  return { win: s.over > 0, t: s.t, n: s.count, tally: s.tally, parries: s.parries, breaks: s.breaks, hp: s.P.reduce((u, f) => u + f.hp, 0) / s.P.reduce((u, f) => u + f.max, 0), stops };
}
export { preview, RULES };
