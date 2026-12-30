/** The tactical fight's rules (the mock-up of briefs/combat-tactique.md; journal Passes TM8 and TM9): one stop an exchange. An exchange is a SEQUENCE of places, the player's actions and the
 *  opponents' blows, in an order the opponents set and that is known beforehand; the player fills the places one after the other, then it is played in one go and nothing is changed.
 *  What happens in it makes it longer or shorter: a parry, a break, a K.O. give a place at once, a great blow taken costs the next one. Pure and deterministic: a state, a seed, no DOM,
 *  no clock, no Math.random; for any number of fighters on each side. */
import { FOES, HEROES, MOVES, TRIALS, UNKNOWN, type FighterDef, type FoeDef, type HeroDef, type MoveDef, type Scout, type Step, type Trial } from './data';

export const RULES = {
  paMax: 4, paStart: 2, guardCost: 1, dodgeCost: 2,
  /** each blow that lands after another, with none taken between, is this much stronger, up to so many */
  link: 0.25, linkMax: 3,
  /** a critical hit: on an open fighter (counted in blows) or a broken one; the point it gives */
  crit: 1.5, critGain: 1,
  /** how many blows find it open after a parry, a dodge */
  parryOpen: 2, dodgeOpen: 1,
  /** the places an exchange can earn */
  bonus: 2,
  /** an opponent on guard, before a breaker; a ward's cut, how many exchanges it lasts */
  foeGuard: 0.4, foeBreaker: 0.75, ward: 0.55, wardFor: 2,
  /** what a guarded blow adds to the guard's own gauge, the player's and an opponent's */
  guardGauge: 1.6, foeGauge: 1.2,
  /** a gauge: full it breaks; it empties with the seconds, faster in the reserve */
  gauge: 100, decay: 1.2, benchDecay: 5,
  /** one act of the team (a switch or a call), then an exchange without */
  teamWait: 2,
  /** the points an exchange starts with at least: a guard can always be paid; what those in the reserve earn an exchange */
  floor: 1, bench: 1,
  /** seconds between two beats: a blow after another side's, one after its own side's, the breath at the end */
  beat: 0.85, quick: 0.5, breath: 0.35,
};

export type Side = 'P' | 'E';
export interface Act { readonly move: string; readonly start: number; readonly land: number; readonly tgt: number }
export interface Hold { readonly k: 'garde' | 'esquive'; readonly since: number }
export interface Fighter {
  def: FighterDef; readonly side: Side; readonly i: number;
  max: number; hp: number; pa: number; gauge: number; gaugeAt: number;
  act: Act | null; hold: Hold | null;
  /** blows that will still find it open; exchanges left broken, protected */
  open: number; broken: number; ward: number;
  /** an opponent's place in its habit */
  habit: number;
}
export type HitResult = 'touche' | 'garde' | 'parade' | 'esquive';
export type Bonus = 'parade' | 'rupture' | 'ko';
export type Ev = { t: number } & (
  /** a place of the sequence is reached */
  | { type: 'beat'; n: number; side: Side }
  | { type: 'prepare'; side: Side; i: number; move: string; land: number; tgt: number; call?: boolean }
  | { type: 'hold'; side: Side; i: number; k: Hold['k']; free?: boolean }
  | { type: 'blow'; side: Side; i: number; tgt: number; move: string; res: HitResult; dmg: number; crit: boolean; gain: number; warded: boolean; gauge: number; link: number }
  | { type: 'state'; side: Side; i: number; what: 'open' | 'cut' | 'break' | 'ward'; move?: string }
  | { type: 'switch'; from: number; to: number; how: 'frappe' | 'garde' | 'place' | 'ko' }
  /** a place earned, a place lost */
  | { type: 'bonus'; why: Bonus } | { type: 'lost'; side: Side; i: number }
  | { type: 'ko'; side: Side; i: number }
  | { type: 'end'; win: boolean }
);
/** what the page plays: the events, and the fight as it stood after each */
export type Told = Ev | { t: number; type: 'snap'; s: State };
/** a place of the sequence to come */
export type Place = { side: 'P'; bonus?: Bonus } | { side: 'E'; i: number; move: string; gone?: boolean };
/** what an opponent does during the exchange beside its blows */
export interface Plan { stance: Step['stance'] | null; charge: string | null }
export interface State {
  t: number; r: number;
  readonly trial: Trial; readonly scout: Scout; readonly seed: number;
  P: Fighter[]; E: Fighter[]; front: number;
  round: number; seq: Place[]; plans: Plan[];
  /** a great blow charged, by opponent; opponents held still for the next exchange; an action lost carried over to the next exchange */
  charged: Array<string | null>; still: number[]; dazed: boolean;
  /** the exchange from which the team can act again */
  teamRound: number;
  /** 0 while it lasts, 1 won, -1 lost */
  over: 0 | 1 | -1;
  log: Ev[] | null; trace: Told[] | null;
  /** the exchanges played, the actions given, by name */
  count: number; tally: Record<string, number>; parries: number; breaks: number; longest: number;
}
export type Action = { k: 'coup'; move: string; tgt: number } | { k: 'garde' } | { k: 'esquive' } | { k: 'relais'; to: number } | { k: 'appel'; to: number; tgt: number };
/** a place as it was played or foreseen */
export type Cell = { side: 'P'; bonus?: Bonus; a: Action | null; lost: boolean; ev: Ev[] } | { side: 'E'; i: number; move: string; erased: boolean; ev: Ev[] };
interface Run {
  q: Place[]; cells: Cell[];
  /** the player's blows landed in a row, their total; the last one's target; places lost to come, earned so far */
  link: number; hits: number; dmg: number; tgt: number; lost: number; bonus: number;
  used: string[]; last: Side | null;
}
/** an exchange under way: `done` when no place is left to fill */
export interface Look { s: State; run: Run; done: boolean }

const rnd = (s: State): number => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; let x = s.r; x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const make = (def: FighterDef, side: Side, i: number, hp: number): Fighter => ({ def, side, i, max: hp, hp, pa: side === 'P' ? RULES.paStart : 0, gauge: 0, gaugeAt: 0, act: null, hold: null, open: 0, broken: 0, ward: 0, habit: 0 });
/** a copy to try a future on: nothing done to it touches the fight (acts, holds, places and plans are never written in place) */
export const fork = (s: State, r = s.r): State => ({ ...s, r, log: null, trace: null, tally: {}, P: s.P.map((f) => ({ ...f })), E: s.E.map((f) => ({ ...f })), seq: [...s.seq], plans: [...s.plans], charged: [...s.charged], still: [...s.still] });
export const front = (s: State): Fighter => s.P[s.front];
export const alive = (l: Fighter[]): Fighter[] => l.filter((f) => f.hp > 0);
export const isBlow = (m: MoveDef): boolean => !m.ward;
export const heavy = (id: string): boolean => MOVES[id].weight === 'lourd';
export const kitOf = (f: Fighter): string[] => ['attaque', ...(f.def as HeroDef).kit];
export const callOf = (f: Fighter): string => (f.def as HeroDef).call;
export const gaugeOf = (s: State, f: Fighter, t = s.t): number => Math.max(0, f.gauge - (t - f.gaugeAt) * (f.side === 'P' && f.i !== s.front ? RULES.benchDecay : RULES.decay));
const snap = (s: State): void => { s.trace?.push({ t: s.t, type: 'snap', s: fork(s) }); };

export function start(trial: Trial | Trial['id'], seed: number, scout: Scout = 1): State {
  const T = typeof trial === 'string' ? TRIALS[trial] : trial;
  const s: State = {
    t: 0, r: (Math.imul(seed, 2654435761) >>> 0) || 1, trial: T, scout, seed,
    P: T.heroes.map((h, i) => make(HEROES[h], 'P', i, HEROES[h].hp)), E: T.foes.map((f, i) => make(FOES[f], 'E', i, Math.round(FOES[f].hp * T.hp))),
    front: 0, round: 0, seq: [], plans: [], charged: T.foes.map(() => null), still: [], dazed: false, teamRound: 0, over: 0, log: [], trace: null, count: 0, tally: {}, parries: 0, breaks: 0, longest: 0,
  };
  plan(s); return s;
}

/** the opponents' next exchange. One of them leads it, each in turn: its habit gives the order. Two blows at most one of them heavy at most; with
 *  several opponents the second blow is another's. A great blow charged before lands at its end. */
function plan(s: State): void {
  const say = (e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as Ev; s.log?.push(ev); s.trace?.push(ev); };
  s.plans = s.E.map(() => ({ stance: null, charge: null }));
  const up = s.E.filter((e) => e.hp > 0 && e.broken <= 0 && !s.still.includes(e.i)), due = up.find((e) => s.charged[e.i]);
  const turn = up.length ? [...up].sort((a, b) => ((a.i - s.round + 99 * s.E.length) % s.E.length) - ((b.i - s.round + 99 * s.E.length) % s.E.length)) : [];
  let seq: Place[] = [{ side: 'P' }, { side: 'P' }, { side: 'P' }];
  if (due) {
    const other = turn.find((e) => e !== due);
    seq = other ? [{ side: 'P' }, { side: 'E', i: other.i, move: 'attaque' }, { side: 'P' }, { side: 'E', i: due.i, move: s.charged[due.i]! }] : [{ side: 'P' }, { side: 'P' }, { side: 'E', i: due.i, move: s.charged[due.i]! }];
    s.charged[due.i] = null;
  } else if (turn.length) {
    const e = turn[0], d = e.def as FoeDef; let st = d.habit[e.habit % d.habit.length];
    if (rnd(s) < d.stray) st = d.habit[Math.floor(rnd(s) * d.habit.length)]; else e.habit++;
    let n = 0; seq = st.seq.map((x): Place => { if (x === 'P') return { side: 'P' }; const by = n++ && turn[1] && !heavy(x) ? turn[1] : e; return { side: 'E', i: by.i, move: x }; });
    s.plans[e.i] = { stance: st.stance ?? null, charge: st.charge ?? null }; s.charged[e.i] = st.charge ?? null;
  }
  // the others watch, or protect themselves
  for (const e of turn) if (e !== due && s.plans[e.i].stance === null && !s.plans[e.i].charge && !seq.some((c) => c.side === 'E' && c.i === e.i) && rnd(s) < 0.4) s.plans[e.i] = { stance: (e.def as FoeDef).habit.some((h) => h.stance === 'esquive') ? 'esquive' : 'garde', charge: null };
  s.seq = seq;
  for (const e of s.E) {
    const P = s.plans[e.i], own = seq.find((c) => c.side === 'E' && c.i === e.i) as { move: string } | undefined, mv = own?.move ?? P.charge;
    if (P.stance === 'ward') { e.ward = RULES.wardFor; say({ type: 'state', side: 'E', i: e.i, what: 'ward', move: (e.def as FoeDef).veil }); }
    e.hold = P.stance === 'garde' || P.stance === 'esquive' ? { k: P.stance, since: s.t } : null;
    e.act = mv && !e.hold ? { move: mv, start: s.t, land: s.t + 60, tgt: s.front } : null;
  }
}

/** what a blow does as things stand (the blow itself and what the page foresees share it) */
export function weigh(s: State, f: Fighter, m: MoveDef, g: Fighter, link = 0): { res: HitResult; dmg: number; gauge: number; crit: boolean; warded: boolean } {
  const down = g.broken > 0, h = down ? null : g.hold;
  if (h?.k === 'esquive' && !m.undodge) return { res: 'esquive', dmg: 0, gauge: 0, crit: false, warded: false };
  if (h?.k === 'garde' && g.side === 'P' && !m.pierce && m.weight === 'lourd') return { res: 'parade', dmg: 0, gauge: 0, crit: false, warded: false };
  let x = 1, res: HitResult = 'touche', y = 1;
  if (m.topple && !down && gaugeOf(s, g) >= RULES.gauge / 2) x *= m.topple;
  if (m.bash && f.ward > 0) x *= m.bash;
  if (h?.k === 'garde' && !m.pierce) { res = 'garde'; y = g.side === 'P' ? RULES.guardGauge : RULES.foeGauge; }
  const warded = g.ward > 0 && !m.pierce; if (warded) x *= 1 - RULES.ward;
  x *= 1 + RULES.link * Math.min(RULES.linkMax, link);
  const crit = (down || g.open > 0) && res === 'touche'; if (crit) x *= RULES.crit;
  const cut = res !== 'garde' ? 1 : g.side === 'P' ? 1 - g.def.cut : m.breaker ? RULES.foeBreaker : RULES.foeGuard;
  return { res, dmg: Math.round(m.dmg * f.def.atk * (f.side === 'E' ? s.trial.dmg : 1) * x * cut * (crit ? m.exploit ?? 1 : 1)), gauge: down ? 0 : m.gauge * f.def.brk * x * y, crit, warded };
}

// ---------------------------------------------------------------- an exchange under way
const say = (L: Look, e: Record<string, unknown>): void => { const ev = { t: L.s.t, ...e } as Ev; L.s.log?.push(ev); L.s.trace?.push(ev); if (ev.type !== 'beat') L.run.cells.at(-1)?.ev.push(ev); };
/** the blow that comes before the player's next place, `from` places on */
const nextBlow = (L: Look, from = 0): (Place & { side: 'E' }) | null => { for (const c of L.run.q.slice(from)) { if (c.side === 'P') return null; if (live(L.s, c)) return c; } return null; };
/** its author still means it and can give it */
const live = (s: State, c: Place & { side: 'E' }): boolean => !c.gone && s.E[c.i].hp > 0 && s.E[c.i].broken <= 0;

/** the exchange to come, up to the first place to fill; a great blow the player does not know keeps its secret: neither a guard nor a dodge is ruled out */
export function look(s: State): Look {
  const f = fork(s); if (s.scout < 1) f.seq = f.seq.map((c) => (c.side === 'E' && heavy(c.move) ? { ...c, move: UNKNOWN } : c));
  return open(f);
}
function open(s: State): Look { const L: Look = { s, done: false, run: { q: [...s.seq], cells: [], link: 0, hits: 0, dmg: 0, tgt: 0, lost: s.dazed ? 1 : 0, bonus: 0, used: [], last: null } }; s.dazed = false; return flow(L); }
/** the same exchange with one more action given */
export function give(L: Look, a: Action): Look { const r = L.run, N: Look = { s: fork(L.s), done: false, run: { ...r, q: [...r.q], cells: [...r.cells], used: [...r.used] } }; return act(N, a); }

/** plays on to the next place to fill */
function flow(L: Look): Look {
  const { s, run } = L;
  for (;;) {
    if (!run.q.length || !alive(s.E).length || front(s).hp <= 0) { L.done = true; return L; }
    const c = run.q[0];
    if (c.side === 'P') {
      const down = front(s).broken > 0 && !s.P.some((x) => canEnter(L, x));
      if (run.lost <= 0 && !down) return L;
      if (run.lost > 0) run.lost--;
      run.q.shift(); run.cells.push({ side: 'P', bonus: c.bonus, a: null, lost: true, ev: [] }); s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'P' }); say(L, { type: 'lost', side: 'P', i: s.front }); continue;
    }
    run.q.shift(); const ok = live(s, c); run.cells.push({ side: 'E', i: c.i, move: c.move, erased: !ok, ev: [] }); if (ok) answer(L, c);
  }
}
const canEnter = (L: Look, x: Fighter): boolean => x.i !== L.s.front && x.hp > 0 && L.s.round >= L.s.teamRound;
function earn(L: Look, why: Bonus): void { const r = L.run; if (r.bonus >= RULES.bonus || !alive(L.s.E).length) return; r.bonus++; r.q.unshift({ side: 'P', bonus: why }); say(L, { type: 'bonus', why }); }
function ready(L: Look, f: Fighter, move: string, wait: number, tgt: number, call = false): void { const s = L.s; f.act = { move, start: s.t, land: s.t + wait, tgt }; say(L, { type: 'prepare', side: f.side, i: f.i, move, land: s.t + wait, tgt, call }); snap(s); s.t += wait; }

function strike(L: Look, f: Fighter, move: string, g: Fighter, link: number): HitResult {
  const { s, run } = L, m = MOVES[move], w = weigh(s, f, m, g, link), other = f.side === 'P';
  g.gauge = gaugeOf(s, g); g.gaugeAt = s.t;
  const gain = w.res === 'touche' && other ? Math.min(RULES.paMax - f.pa, (m.gain ?? 0) + (w.crit ? RULES.critGain : 0)) : 0;
  f.pa += gain; g.hp = Math.max(0, g.hp - w.dmg); if (w.crit && g.broken <= 0) g.open--;
  if (other) run.dmg += w.dmg;
  say(L, { type: 'blow', side: f.side, i: f.i, tgt: g.i, move, res: w.res, dmg: w.dmg, crit: w.crit, gain, warded: w.warded, gauge: Math.min(RULES.gauge, g.gauge + w.gauge), link });
  const opens = (who: Fighter, n: number): void => { if (who.open < n) { who.open = n; say(L, { type: 'state', side: who.side, i: who.i, what: 'open' }); } };
  if (w.res === 'esquive') { g.hold = null; if (g.side === 'P') opens(f, RULES.dodgeOpen); return w.res; }
  if (w.res === 'parade') { g.hold = null; s.parries++; opens(f, RULES.parryOpen); earn(L, 'parade'); return w.res; }
  if (g.side === 'P' && w.res === 'touche') { g.hold = null; run.link = 0; if (m.weight === 'lourd') run.lost++; }
  if (g.hp <= 0) { g.act = null; g.hold = null; say(L, { type: 'ko', side: g.side, i: g.i }); if (g.side === 'E') { s.charged[g.i] = null; s.plans[g.i] = { stance: null, charge: null }; } return w.res; }
  if (g.broken > 0) return w.res;
  g.gauge += w.gauge;
  if (g.gauge >= RULES.gauge - 1e-9) {
    // the break itself takes what is left of this exchange and the whole of the next: the great blow's own cost is in it
    g.gauge = 0; g.broken = 2; g.open = 0; g.hold = null; g.act = null; if (g.side === 'P') run.lost = 0; else { s.breaks++; erase(L, g); }
    say(L, { type: 'state', side: g.side, i: g.i, what: 'break' }); return w.res;
  }
  if (w.res !== 'touche') return w.res;
  if (m.erase) erase(L, g);
  if (m.stun) { s.still.push(g.i); s.plans[g.i] = { stance: null, charge: null }; g.hold = null; }
  if (m.open) opens(g, m.open);
  return w.res;
}
/** the blows an opponent still means to give in this exchange, and the great one it charges */
function erase(L: Look, g: Fighter): void {
  const { s, run } = L; if (g.side !== 'E') return; let any = !!s.charged[g.i];
  run.q.forEach((c) => { if (c.side === 'E' && c.i === g.i && !c.gone) any = true; });
  if (!any) return;
  run.q = run.q.map((c) => (c.side === 'E' && c.i === g.i ? { ...c, gone: true } : c)); s.charged[g.i] = null; s.plans[g.i] = { ...s.plans[g.i], charge: null }; g.act = null;
  say(L, { type: 'state', side: 'E', i: g.i, what: 'cut' });
}
function enter(L: Look, to: number, how: 'frappe' | 'garde' | 'place' | 'ko'): void {
  const s = L.s, from = s.front, p = s.P[from], n = s.P[to];
  p.gauge = gaugeOf(s, p); p.gaugeAt = s.t; p.act = null; p.hold = null; n.gauge = gaugeOf(s, n); n.gaugeAt = s.t; n.act = null; n.hold = null; s.front = to; say(L, { type: 'switch', from, to, how });
}

/** the place to fill, filled */
function act(L: Look, a: Action): Look {
  const { s, run } = L, c = run.q.shift() as Place & { side: 'P' }, p = front(s), wait = run.last === 'P' ? RULES.quick : RULES.beat; run.cells.push({ side: 'P', bonus: c.bonus, a, lost: false, ev: [] });
  s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'P' }); p.hold = null; run.last = 'P';
  const was = { broken: s.E.map((e) => e.broken > 0), hp: s.E.map((e) => e.hp > 0) };
  if (a.k === 'garde' || a.k === 'esquive') { p.pa -= a.k === 'garde' ? RULES.guardCost : RULES.dodgeCost; p.hold = { k: a.k, since: s.t }; say(L, { type: 'hold', side: 'P', i: p.i, k: a.k }); s.t += 0.15; }
  else if (a.k === 'relais') {
    s.teamRound = s.round + RULES.teamWait; const hits = run.link > 0, blow = nextBlow(L); s.t += 0.15;
    enter(L, a.to, hits ? 'frappe' : blow ? 'garde' : 'place'); const n = front(s);
    if (hits) hit(L, n, 'attaque', run.tgt); else if (blow) { n.hold = { k: 'garde', since: s.t }; say(L, { type: 'hold', side: 'P', i: n.i, k: 'garde', free: true }); }
  } else {
    const f = a.k === 'appel' ? s.P[a.to] : p, move = a.k === 'appel' ? callOf(f) : a.move, m = MOVES[move]; if (a.k === 'appel') s.teamRound = s.round + RULES.teamWait;
    if (m.rank !== 'base') run.used.push(`${f.i}${move}`);
    ready(L, f, move, wait, a.tgt, a.k === 'appel'); f.act = null; f.pa -= m.cost;
    if (m.ward) { f.ward = RULES.wardFor; say(L, { type: 'state', side: 'P', i: f.i, what: 'ward', move }); } else hit(L, f, move, a.tgt);
  }
  snap(s);
  // what it has just brought down gives a place at once
  if (s.E.some((e, i) => was.hp[i] && e.hp <= 0)) earn(L, 'ko'); else if (s.E.some((e, i) => !was.broken[i] && e.broken > 0)) earn(L, 'rupture');
  snap(s); return flow(L);
}
function hit(L: Look, f: Fighter, move: string, tgt: number): void {
  const { s, run } = L, m = MOVES[move], T = m.all ? alive(s.E) : [s.E[tgt]?.hp > 0 ? s.E[tgt] : alive(s.E)[0]].filter(Boolean), link = run.link; run.tgt = T[0]?.i ?? 0;
  let ok = false; for (const g of T) ok = strike(L, f, move, g, link) === 'touche' || ok;
  if (ok) { run.link = link + 1; run.hits++; } else run.link = 0;
}
/** an opponent's blow */
function answer(L: Look, c: Place & { side: 'E' }): void {
  const { s, run } = L, e = s.E[c.i];
  s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'E' });
  e.hold = null; ready(L, e, c.move, run.last === 'E' ? RULES.quick + 0.15 : RULES.beat, s.front); run.last = 'E'; e.act = null; strike(L, e, c.move, front(s), 0); snap(s);
  const p = front(s); if (p.hold && !nextBlow(L)) p.hold = null;
  if (p.hp <= 0) { const n = alive(s.P).sort((x, y) => y.hp - x.hp)[0]; if (n) { s.t += 0.2; enter(L, n.i, 'ko'); run.lost = run.q.some((x) => x.side === 'P') ? 1 : 0; } }
  snap(s);
}

export type Refusal = 'arret' | 'pa' | 'rien' | 'attente' | 'ko' | 'cible' | 'seul' | 'rupture' | 'deja';
/** why this action cannot fill the place at hand */
export function refusal(L: Look, a: Action): Refusal | null {
  const { s, run } = L; if (L.done || s.over) return 'arret';
  const p = front(s);
  if (a.k === 'relais' || a.k === 'appel') {
    const m = s.P[a.to]; if (!m || a.to === s.front) return 'seul'; if (m.hp <= 0) return 'ko'; if (s.round < s.teamRound) return 'attente';
    if (a.k === 'relais') return null; if (p.broken > 0) return 'rupture';
    return MOVES[callOf(m)].cost > m.pa ? 'pa' : s.E[a.tgt]?.hp > 0 ? null : 'cible';
  }
  if (p.broken > 0) return 'rupture';
  if (a.k === 'coup') {
    const m = MOVES[a.move]; if (!kitOf(p).includes(a.move)) return 'arret'; if (run.used.includes(`${p.i}${a.move}`)) return 'deja';
    if (isBlow(m) && !m.all && !(s.E[a.tgt]?.hp > 0)) return 'cible';
    return m.cost > p.pa ? 'pa' : null;
  }
  // a guard or a dodge is for the blow that comes right after
  if (!nextBlow(L, 1)) return 'rien';
  return (a.k === 'garde' ? RULES.guardCost : RULES.dodgeCost) > p.pa ? 'pa' : null;
}
/** how an ally who comes in at this place comes in */
export const entry = (L: Look): 'frappe' | 'garde' | 'place' => (L.run.link > 0 ? 'frappe' : nextBlow(L, 1) ? 'garde' : 'place');
/** every action open for the place at hand */
export function actions(L: Look): Action[] {
  const s = L.s, out: Action[] = [], foes = alive(s.E).map((e) => e.i), add = (a: Action): void => { if (!refusal(L, a)) out.push(a); };
  for (const move of kitOf(front(s))) { const m = MOVES[move]; for (const tgt of !isBlow(m) || m.all ? foes.slice(0, 1) : foes) add({ k: 'coup', move, tgt }); }
  add({ k: 'garde' }); add({ k: 'esquive' });
  for (const x of s.P) if (x.i !== s.front) { add({ k: 'relais', to: x.i }); for (const tgt of foes) add({ k: 'appel', to: x.i, tgt }); }
  return out;
}
/** the exchange these actions make, as the player can foresee it */
export const foresee = (s: State, given: readonly Action[]): Look => given.reduce((L, a) => { const no = refusal(L, a); if (no) throw new Error(`rules: ${JSON.stringify(a)} refused (${no})`); return give(L, a); }, look(s));

/** plays an exchange, every place filled; the next one's plan is known, or the fight is over. What an unknown blow turns otherwise than foreseen costs the actions it leaves without a place */
export function play(s: State, given: readonly Action[]): Look {
  if (s.over) throw new Error('rules: the fight is over'); if (!foresee(s, given).done) throw new Error('rules: a place is left to fill');
  s.count++; for (const a of given) { const k = a.k === 'coup' ? a.move : a.k; s.tally[k] = (s.tally[k] ?? 0) + 1; }
  let L = open(s); for (const a of given) { if (L.done) break; if (refusal(L, a)) L.run.lost = 1, L = flow(L); else L = act(L, a); }
  while (!L.done) { L.run.lost = 1; L = flow(L); }
  s.longest = Math.max(s.longest, L.run.hits); finish(s, L); return L;
}
function finish(s: State, L: Look): void {
  const tell = (e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as Ev; s.log?.push(ev); s.trace?.push(ev); };
  s.t += RULES.breath; s.round++; s.dazed = L.run.lost > 0 && front(s).hp > 0;
  if (!alive(s.E).length || !alive(s.P).length) { s.over = alive(s.P).length ? 1 : -1; tell({ type: 'end', win: s.over > 0 }); snap(s); return; }
  for (const f of [...s.P, ...s.E]) { if (f.side === 'P') { f.hold = null; if (f.hp > 0) f.pa = f.i === s.front ? Math.max(RULES.floor, f.pa) : Math.min(RULES.paMax, f.pa + RULES.bench); } f.act = null; if (f.broken > 0) f.broken--; if (f.ward > 0) f.ward--; }
  plan(s); s.still = []; snap(s);
  // broken, with nobody to take the place: the opponents play this one alone
  if (look(s).done) finish(s, open(s));
}

/** what the player knows of a blow to come: its name from « observés », its damage once well known */
export interface Seen { move: string | null; heavy: boolean; guard: boolean | null; dodge: boolean | null; dmg: number | null }
export function seen(s: State, i: number, move: string): Seen {
  const m = MOVES[move], big = m.weight === 'lourd', k = s.scout >= 1 || !big;
  return { move: k && move !== UNKNOWN ? move : null, heavy: big, guard: k ? !m.pierce : null, dodge: k ? !m.undodge : null, dmg: s.scout >= 2 || !big ? weigh(s, s.E[i], m, { ...front(s), hold: null }).dmg : null };
}
