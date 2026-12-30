/** Simulated players (journal Passes TM9 and TM10; in the game's sources since lot E1, for the laboratory of lot E5; no page reads them): the simple ways that must lose, the one who answers what it sees, those who weigh the exchange at hand, the one who thinks further. They see what a player sees: a doubtful blow is one of its two to them too, and one of opponents nobody has watched is any blow. */
import { MOVES } from './data';
import { COVER, RULES, able, actions, alive, comes, foresee, fork, gaugeOf, give, hidden, isBlow, isItem, look, maybe, play, waysOf, type Action, type Ev, type Look, type Place, type State } from './rules';

export type Bot = (s: State) => Action[];
const weakest = (s: State): number => [...alive(s.E)].sort((a, b) => a.hp - b.hp)[0]?.i ?? 0;
/** the actions aimed at one opponent only */
const aimed = (L: Action[], w: number): Action[] => L.filter((a) => a.k !== 'coup' || a.tgt === w || MOVES[a.move].all || !isBlow(MOVES[a.move]));
/** what a blow takes, as far as one can tell: halfway between the two it may be */
const about = (s: State, e: Ev & { type: 'blow' }): number => (e.hid ? s.P[e.tgt].max * GUESS[e.hid] : e.top === undefined ? e.dmg : (e.dmg + e.top) / 2);
/** the share of its health a hero may lose to a blow it knows nothing of, by what it does about it */
const GUESS = { rien: 0.26, garde: 0.13, parade: 0.08, esquive: 0.08 };
/** fills the places one by one */
const each = (s: State, choose: (L: Look, A: Action[]) => Action): Action[] => { let L = look(s); const out: Action[] = []; while (!L.done) { const a = choose(L, actions(L)); out.push(a); L = give(L, a); } return out; };
const named = (A: Action[], k: string): Action | undefined => A.find((a) => a.k === k || (a.k === 'coup' && a.move === k));
const dice = (s: State, n: number): number => ((Math.imul(s.r ^ (n * 104729 + 17), 2246822519) >>> 0) ^ (s.count * 7919)) >>> 0;

/** what has happened in an exchange so far is worth: the damage done and taken by share, the openings, the points kept */
export function worth(s: State, L: Look): number {
  let u = 0;
  for (const c of L.run.cells) {
    if (c.side === 'P' && c.lost) u -= 0.03;
    for (const e of c.ev as Ev[]) {
      if (e.type === 'blow') { const g = (e.side === 'P' ? s.E : s.P)[e.tgt], d = Math.min(about(s, e), g.hp) / g.max; u += e.side === 'P' ? (d / s.E.length) * 1.6 + e.gain * 0.02 : (-d / s.P.length) * 1.3; if (e.res === 'parade') u += 0.06; else if (e.ways?.includes('parade')) u += 0.2 * (c.side === 'E' ? (e.ways[0] === 'parade' ? c.p! : 1 - c.p!) : 0); }
      else if (e.type === 'state') { if (e.what === 'break') u += e.side === 'E' ? 0.12 : -0.2; else if (e.what === 'open' && e.side === 'E') u += 0.03; else if (e.what === 'cut') u += 0.04; }
      else if (e.type === 'gain') u += e.n * 0.02;
      else if (e.type === 'care') { const g = L.s.P[e.i]; u += (e.hp / g.max / s.P.length) * 1.3 * (g.hp - e.hp < g.max * 0.45 ? 1.25 : 0.7) + e.pa * 0.02 + (e.gauge / s.P.length) * 0.0015 + (e.raised ? 0.15 : 0) + ((MOVES[e.move].care!.boost ?? 0) * 0.3 + (MOVES[e.move].care!.regen ?? 0) * 2.2) / s.P.length; }
      else if (e.type === 'ko') u += e.side === 'E' ? 0.2 : -0.35;
    }
    if (c.side === 'P' && c.a) u -= (c.a.k === 'coup' ? MOVES[c.a.move].cost : COVER[c.a.k]) * 0.012;
  }
  return u;
}
interface Try { given: Action[]; L: Look; u: number }
/** the most promising exchanges: the places filled one by one, the `wide` best kept at each */
export function beam(s: State, wide: number, value: (L: Look, given: Action[]) => number = (L) => worth(s, L), only = -1): Try[] {
  const first = look(s); if (first.done) return [{ given: [], L: first, u: 0 }];
  let open: Try[] = [{ given: [], L: first, u: 0 }]; const done: Try[] = [];
  while (open.length) {
    const next: Try[] = [];
    for (const t of open) { const by = t.L.s.P.find(able)?.i, A = actions(t.L).filter((a) => a.k !== 'coup' || !isItem(a.move) || a.by === by); for (const a of only >= 0 && t.L.s.E[only].hp > 0 ? aimed(A, only) : A) { const L = give(t.L, a), given = [...t.given, a]; (L.done ? done : next).push({ given, L, u: value(L, given) }); } }
    open = next.sort((a, b) => b.u - a.u).slice(0, wide);
  }
  return done.sort((a, b) => b.u - a.u).slice(0, wide);
}
const taken = (L: Look): number => L.run.cells.reduce((u, c) => u + (c.ev as Ev[]).reduce((v, e) => v - (e.type === 'blow' ? (e.side === 'E' ? about(L.s, e) : -0.2 * e.dmg) : e.type === 'care' ? -0.8 * e.hp : 0), 0), 0);
export const BOTS: Record<string, Bot> = {
  hasard: (s) => { let n = 0; return each(s, (_, A) => A[(dice(s, ++n) >>> 5) % A.length]); },
  martele: (s) => each(s, (_, A) => named(aimed(A, weakest(s)), 'attaque') ?? A[0]),
  // guards whenever it can, attacks else
  garde: (s) => each(s, (L, A) => A.find((a) => a.k === 'garde' && a.by === comes(L)?.tgt) ?? named(A, 'garde') ?? named(aimed(A, weakest(s)), 'attaque') ?? A[0]),
  competences: (s) => each(s, (_, A) => { const M = aimed(A, weakest(s)), v = (a: Action): number => (a.k === 'coup' ? MOVES[a.move].cost + 0.1 : 0); return (M.length ? M : A).reduce((b, a) => (v(a) > v(b) ? a : b)); }),
  // cares as soon as it can, guards else, attacks when nothing else is left
  soigne: (s) => each(s, (L, A) => A.find((a) => a.k === 'coup' && !!MOVES[a.move].care) ?? A.find((a) => a.k === 'garde' && a.by === comes(L)?.tgt) ?? named(A, 'garde') ?? named(aimed(A, weakest(s)), 'attaque') ?? A[0]),
  // answers each blow by the guard or the dodge that fits, strikes with what is left, never looks further
  repond: (s) => beam(s, 3, taken, weakest(s))[0].given,
  // weighs the exchange with an uncertain judgement: nearer to a person
  flou: (s) => beam(s, 4, (L, g) => worth(s, L) + 0.16 * (dice(s, g.length * 31 + JSON.stringify(g).length * 7 + JSON.stringify(g).charCodeAt(6)) / 4294967296 - 0.5))[0].given,
  lecteur: (s) => beam(s, 4)[0].given,
};
const value = (s: State): number => {
  const share = (l: State['P']): number => l.reduce((u, f) => u + f.hp, 0) / l.reduce((u, f) => u + f.max, 0);
  if (s.over) return s.over > 0 ? 1.5 + 0.2 * share(s.P) : -1.5;
  return share(s.P) - 1.15 * share(s.E) + (0.2 * s.E.filter((e) => e.hp <= 0).length) / s.E.length - (0.15 * s.P.filter((f) => f.hp <= 0).length) / s.P.length + (0.022 * s.P.reduce((u, f) => u + f.pa, 0)) / s.P.length
    - s.P.reduce((u, p) => u + (p.hp > 0 ? 0.0008 * gaugeOf(s, p) + (p.broken > 0 ? 0.12 : 0) : 0), 0) / s.P.length + s.E.reduce((u, e) => u + (e.hp > 0 ? 0.0006 * gaugeOf(s, e) + 0.02 * Math.min(2, e.open) + (e.broken > 0 ? 0.08 : 0) : 0), 0) / s.E.length - (s.dazed ? 0.03 : 0);
};
/** a future the player can dream of: each doubtful blow is one of the two, by the chance it is given */
function dream(s: State, r: number): State {
  const f = fork(s, (Math.imul(r, 2654435761) >>> 0) || 1); let k = r; const roll = (): number => { k = (Math.imul(k ^ 0x9e3779b9, 2246822519) + 40503) >>> 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  const guess = <T extends State['seq'][number]>(c: T): T => (c.side === 'E' && c.maybe ? { ...c, move: maybe(s, c)[roll() < c.p! ? 0 : 1] } : c);
  if (hidden(s)) {
    // nothing is known: any blow of its author's, at anyone, from any habit, and no great blow in sight
    const any = <T,>(l: readonly T[]): T => l[Math.floor(roll() * l.length)], blind = (c: Place): Place => { if (c.side !== 'E') return c; const e = f.E[c.i]; return { ...c, tgt: any(alive(f.P)).i, maybe: undefined, move: any(any(waysOf(f, e).flatMap((h) => h.seq.filter((x) => x !== 'P'))).split('/')) }; };
    f.seq = f.seq.map(blind); if (f.cur) f.cur.q = f.cur.q.map(blind); f.charged = f.charged.map(() => null); f.plans = f.plans.map((p) => ({ ...p, charge: null })); for (const e of f.E) e.habit = Math.floor(roll() * 24); return f;
  }
  f.seq = f.seq.map(guess); if (f.cur) f.cur.q = f.cur.q.map(guess); return f;
}
/** the one who thinks: the most promising exchanges, each tried against `n` possible futures of `deep` exchanges */
export const thinker = ({ n = 4, deep = 3, wide = 7 }: { n?: number; deep?: number; wide?: number } = {}): Bot => (s) => {
  let top = -Infinity, best: Action[] = [];
  for (const t of beam(s, wide)) {
    let u = 0;
    for (let i = 0; i < n; i++) {
      const f = dream(s, (s.r ^ (i * 7919 + 13)) >>> 0);
      play(f, t.given); const to = f.count + deep - 1; while (!f.over && (f.cur || f.count < to)) play(f, beam(f, 2, undefined, weakest(f))[0].given);
      u += value(f);
    }
    if (u > top) { top = u; best = t.given; }
  }
  return best;
};
/** `stops`: the choices asked in the middle of an exchange; `by`: the actions each hero gave */
export interface Played { win: boolean; t: number; n: number; acts: number; stops: number; by: number[]; sizes: Record<string, number>; tally: Record<string, number>; parries: number; breaks: number; broken: number; longest: number; hp: number }
export function playOut(s: State, bot: Bot, watch?: (s: State, given: Action[]) => void): Played {
  s.log = null; let acts = 0, stops = 0; const sizes: Record<string, number> = {}, by = s.P.map(() => 0);
  while (!s.over && s.count < 200) { if (s.cur) stops++; const g = bot(s); watch?.(s, g); const L = play(s, g); if (s.cur) continue; const A = L.run.cells.flatMap((c) => (c.side === 'P' && c.a ? [c.a] : [])); acts += A.length; for (const a of A) by[a.by]++; sizes[A.length] = (sizes[A.length] ?? 0) + 1; }
  return { win: s.over > 0, t: s.t, n: s.count, acts, stops, by, sizes, tally: s.tally, parries: s.parries, breaks: s.breaks, broken: s.broken, longest: s.longest, hp: s.P.reduce((u, f) => u + f.hp, 0) / s.P.reduce((u, f) => u + f.max, 0) };
}
export { foresee };
