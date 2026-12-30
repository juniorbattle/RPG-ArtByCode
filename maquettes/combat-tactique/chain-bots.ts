/** Simulated players on the « enchaînements » (chain.ts, journal Passe TM8): the simple ways that must lose, the one who answers what it sees, the one who thinks. */
import { MOVES } from './data';
import { CHAIN, alive, foresee, fork, front, gaugeOf, left, pairs, play, type Action, type Chain, type Pair } from './chain';

export type ChainBot = (s: Chain, L: Pair[]) => Pair;
const is = (a: Action | null, k: string): boolean => !!a && (a.k === k || (a.k === 'coup' && a.move === k));
const weakest = (s: Chain): number => alive(s.E).sort((a, b) => a.hp - b.hp)[0]?.i ?? 0;
/** the pairs aimed at one opponent only */
const aimed = (L: Pair[], w: number): Pair[] => { const M = L.filter((p) => p.every((a) => !a || !('tgt' in a) || a.tgt === w)); return M.length ? M : L; };
const best = (s: Chain, L: Pair[], v: (p: Pair) => number): Pair => { let top = -Infinity, b = L[0]; for (const p of L) { const u = v(p); if (u > top) { top = u; b = p; } } return b; };

/** what an exchange is worth as it is foreseen: the damage done and taken by share, the openings, the points kept */
export function worth(s: Chain, p: Pair): number {
  let u = 0; const pa = front(s).pa;
  for (const e of foresee(s, p)) {
    if (e.type === 'blow') { const g = (e.side === 'P' ? s.E : s.P)[e.tgt as number], d = Math.min(e.dmg as number, g.hp) / g.max; u += e.side === 'P' ? d / s.E.length * 1.6 + (e.gain as number) * 0.02 : -d / s.P.length * 1.3; if (e.res === 'parade') u += 0.05; }
    else if (e.type === 'state') { if (e.what === 'break') u += e.side === 'E' ? 0.12 : -0.2; else if (e.what === 'open' && e.side === 'E') u += 0.03; else if (e.what === 'cut') u += 0.04; }
    else if (e.type === 'ko') u += e.side === 'E' ? 0.2 : -0.35; else if (e.type === 'lost') u -= 0.03;
  }
  for (const a of p) if (a?.k === 'coup') u -= MOVES[a.move].cost * 0.012; else if (a?.k === 'garde') u -= 0.012; else if (a?.k === 'esquive') u -= 0.024;
  return u - pa * 0;
}
const two = (x: string, y: string): ChainBot => (s, L) => { const M = aimed(L, weakest(s)); return M.find((p) => is(p[0], x) && is(p[1], y)) ?? M.find((p) => is(p[0], 'attaque') && is(p[1], 'attaque')) ?? M[0]; };
export const CHAIN_BOTS: Record<string, ChainBot> = {
  hasard: (s, L) => L[(Math.imul(s.r ^ (s.count * 7919 + 17), 2654435761) >>> 5) % L.length],
  martele: two('attaque', 'attaque'),
  garde: two('attaque', 'garde'),
  competences: (s, L) => best(s, aimed(L, weakest(s)), (p) => p.reduce((u, a) => u + (a?.k === 'coup' ? MOVES[a.move].cost + 0.1 : a?.k === 'appel' ? 2 : 0), 0)),
  // answers each blow by the guard or the dodge that fits, strikes with what is left, never looks further
  repond: (s, L) => best(s, aimed(L, weakest(s)), (p) => foresee(s, p).reduce((u, e) => u - (e.type === 'blow' && e.side === 'E' ? (e.dmg as number) : 0) + (e.type === 'blow' && e.side === 'P' ? (e.dmg as number) * 0.2 : 0), 0)),
  // the same with an uncertain judgement: nearer to a person who does not weigh every pair
  flou: (s, L) => best(s, L, (p) => worth(s, p) + 0.16 * (((Math.imul(s.r ^ ((L.indexOf(p) + 1) * 104729), 2246822519) >>> 0) / 4294967296) - 0.5)),
  lecteur: (s, L) => best(s, L, (p) => worth(s, p)),
};
const value = (s: Chain): number => {
  if (s.over) return s.over > 0 ? 1.5 + 0.2 * front(s).hp / front(s).max : -1.5;
  const share = (l: Chain['P']): number => l.reduce((u, f) => u + f.hp, 0) / l.reduce((u, f) => u + f.max, 0), p = front(s);
  return share(s.P) - 1.15 * share(s.E) + 0.2 * s.E.filter((e) => e.hp <= 0).length / s.E.length - 0.15 * s.P.filter((f) => f.hp <= 0).length / s.P.length + 0.022 * s.P.reduce((u, f) => u + f.pa, 0) / s.P.length
    - 0.0008 * gaugeOf(s, p) + s.E.reduce((u, e) => u + (e.hp > 0 ? 0.0006 * gaugeOf(s, e) + 0.02 * Math.min(2, left(s, e).open) + (left(s, e).broken > 0 ? 0.08 : 0) : 0), 0) / s.E.length - (left(s, p).broken > 0 ? 0.12 : 0);
};
/** the one who thinks: the most promising pairs of the exchange, each tried against `n` possible futures of `deep` exchanges; `blur` how loosely it tells two close ones apart */
export const thinker = ({ n = 6, deep = 3, wide = 10, blur = 0 }: { n?: number; deep?: number; wide?: number; blur?: number } = {}): ChainBot => (s, L) => {
  const M = L.map((p) => ({ p, u: worth(s, p) })).sort((a, b) => b.u - a.u).slice(0, wide);
  return best(s, M.map((x) => x.p), (p) => {
    let u = 0; const j = L.indexOf(p);
    for (let i = 0; i < n; i++) {
      const f = fork(s, (Math.imul(s.r ^ (i * 7919 + 13), 2654435761) >>> 0) || 1);
      if (s.scout < 2) for (const e of f.E) e.def = { ...e.def, stray: 1 } as typeof e.def;
      play(f, p); for (let d = 1; d < deep && !f.over; d++) play(f, CHAIN_BOTS.lecteur(f, aimed(pairs(f), weakest(f))));
      u += value(f);
    }
    return u / n + blur * (((Math.imul(s.r ^ (j * 104729 + 7), 2246822519) >>> 0) / 4294967296) - 0.5);
  });
};
export interface ChainPlayed { win: boolean; t: number; n: number; tally: Record<string, number>; parries: number; breaks: number; hp: number; stops: Record<string, number> }
export function playOut(s: Chain, bot: ChainBot, watch?: (s: Chain, p: Pair) => void): ChainPlayed {
  s.log = null;
  while (!s.over && s.count < 200) { const p = bot(s, pairs(s)); watch?.(s, p); play(s, p); }
  return { win: s.over > 0, t: s.t, n: s.count, tally: s.tally, parries: s.parries, breaks: s.breaks, hp: s.P.reduce((u, f) => u + f.hp, 0) / s.P.reduce((u, f) => u + f.max, 0), stops: { main: s.count } };
}
export { CHAIN };
