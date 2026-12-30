/** The tactical fight's rules (briefs/combat-tactique.md §§ 9 and 10, the operator's trials of journal Passes TM8 to TM24; in the game's sources since lot E1, journal Passe TM26: the mock-up and
 *  the game play this one file, and no page of the game reads it before lot E2): one stop an exchange. An exchange is a SEQUENCE of places, the player's actions and the
 *  opponents' blows; the player fills the places one after the other, each with an action of any of the heroes, then it is played in one go. What an opponent is about to do is one of two
 *  blows, most often: what the page foresees is only what is certain, the rest is seen when the blow leaves. What happens makes the exchange longer or shorter: a parry, a break, a K.O. give a
 *  place at once, a great blow taken costs the next one; a place earned that nobody could foresee stops the exchange for its choice (`State.cur`). Pure and deterministic: a state, a seed, no
 *  DOM, no clock, no Math.random; for any number of fighters on each side. */
import { MOVES, type FighterDef, type FoeDef, type HeroDef, type MoveDef, type Scout, type Setup, type Step } from './data';
import { gaugeFactor, hitFactor } from '../stats';

export const RULES = {
  paMax: 4, paStart: 2,
  /** three ways to meet a blow, one reward each (journal Passe TM22). A guard costs nothing, lets a part through, holds every blow until the next action and gives a point; a parry is paid,
   *  stops one blow, light or heavy, never a super nor an ultimate, and gives an action (`earn`); a dodge is paid as much, avoids one blow aimed at oneself and leaves its author open */
  guardCost: 0, guardGain: 1, parryCost: 2, dodgeCost: 2,
  /** the share of the great blow announced long before that goes through a guard, and what it adds to the gauge there: more than a strong blow held */
  guardGreat: 0.25, guardGreatGauge: 0.7,
  /** each blow that lands after another, with none taken between, is this much stronger, up to so many */
  link: 0.25, linkMax: 3,
  /** a critical hit: on an open fighter (counted in blows) or a broken one; the point it gives */
  crit: 1.5, critGain: 1,
  /** how many blows find it open after a dodge */
  dodgeOpen: 1,
  /** the places an exchange can earn */
  bonus: 2,
  /** an opponent on guard, before a breaker; a ward's cut, an opponent's and a hero's, how many exchanges it lasts */
  foeGuard: 0.4, foeBreaker: 0.75, ward: 0.5, shield: 0.6, wardFor: 2, shieldFor: 3,
  /** what a guarded blow adds to the guard's own gauge against the same blow taken, the player's and an opponent's: a guard is free, holding it blow after blow ends in a break */
  guardGauge: 2, foeGauge: 1.2,
  /** a gauge: full it breaks; it empties with the seconds */
  gauge: 100, decay: 1.2,
  /** the points a hero starts an exchange with at least; what one who did nothing in it earns */
  floor: 1, rest: 1,
  /** a last chance: under this share of its health; how many exchanges a slow care, a boost last */
  low: 1 / 3, regenFor: 3, boostFor: 2,
  /** an opponent answers what it has just seen: a blow that goes through after a guard, a quick one after a dodge, a super after a parry, a great one when nobody covered: so many times likelier */
  learn: 2.2, bold: 1.5,
  /** opponents nobody has watched are read in the fight itself: after so many exchanges they are as those one has watched */
  read: 5,
  /** with several opponents: how often another one joins an exchange that holds one blow only; how often one who has nothing to do covers itself */
  join: 0.6, watch: 0.4,
  /** Speed (the operator's EN-3 « Plus vif que l’adversaire : une action de plus, tous les quelques échanges selon l’écart », journal Passe TM25): each exchange a point of gap, the heroes' mean Speed
   *  over the opponents', adds so much to a meter, up to `max` an exchange; full, the exchange opens on one more action, seen before it is filled. No chance in it */
  swift: { per: 0.025, max: 1 / 3 },
  /** seconds between two beats: a blow after another side's, one after its own side's, the breath at the end */
  beat: 0.85, quick: 0.5, breath: 0.35,
};

export type Side = 'P' | 'E';
export interface Act { readonly move: string; readonly start: number; readonly land: number; readonly tgt: number }
/** the three ways to meet a blow */
export type Cover = 'garde' | 'parade' | 'esquive';
export interface Hold { readonly k: Cover; readonly since: number; /** it has given its point */ readonly paid?: boolean }
export interface Fighter {
  def: FighterDef; readonly side: Side; readonly i: number;
  max: number; hp: number; pa: number; gauge: number; gaugeAt: number;
  act: Act | null; hold: Hold | null;
  /** blows that will still find it open; exchanges left broken, protected */
  open: number; broken: number; ward: number;
  /** an opponent's place in its habit; a boss under half its health */
  habit: number; mad: boolean;
  /** exchanges a slow care, a boost still last, what they give */
  regen: { readonly x: number; readonly n: number } | null; boost: { readonly x: number; readonly n: number } | null;
}
/** `doute`: foreseen only, the two blows it may be do not end the same */
export type HitResult = 'touche' | 'garde' | 'parade' | 'esquive' | 'doute';
export type Bonus = 'parade' | 'rupture' | 'ko';
export type Ev = { t: number } & (
  /** a place of the sequence is reached */
  | { type: 'beat'; n: number; side: Side }
  | { type: 'prepare'; side: Side; i: number; move: string; land: number; tgt: number; doubt?: boolean }
  | { type: 'hold'; side: Side; i: number; k: Hold['k'] }
  /** a care or an item has done this to a hero; `tick`: a slow care at the end of an exchange; `first`: the first hero it reaches, the one it is drawn on */
  | { type: 'care'; side: Side; i: number; by: number; move: string; hp: number; gauge: number; pa: number; raised: boolean; first: boolean; tick: boolean }
  /** a hero on guard steps before the one aimed at */
  | { type: 'cover'; i: number; who: number }
  /** a guard that stopped a blow gives a point */
  | { type: 'gain'; side: Side; i: number; n: number }
  | { type: 'blow'; side: Side; i: number; tgt: number; move: string; res: HitResult; dmg: number; top?: number; ways?: HitResult[]; hid?: Cover | 'rien'; /** foreseen only: what may happen, and is not certain */ risk?: 'ko' | 'rupture'; crit: boolean; gain: number; warded: boolean; gauge: number; link: number }
  | { type: 'state'; side: Side; i: number; what: 'open' | 'cut' | 'break' | 'ward' | 'rage'; move?: string }
  /** a place earned, a place lost */
  | { type: 'bonus'; why: Bonus } | { type: 'lost'; side: Side; i: number }
  | { type: 'ko'; side: Side; i: number }
  /** opponents nobody had watched are read from now on */
  | { type: 'read' }
  | { type: 'end'; win: boolean }
);
/** what the page plays: the events, and the fight as it stood after each */
export type Told = Ev | { t: number; type: 'snap'; s: State };
/** a place of the sequence to come. An opponent's blow: whom it aims at, the two it may be (`maybe`, the first one's chance `p`); `move` is what it is, which the player's look never holds */
export type Place = { side: 'P'; n?: number; bonus?: Bonus; /** given by the Speed */ swift?: boolean } | { side: 'E'; i: number; move: string; tgt: number; maybe?: readonly [string, string]; p?: number; gone?: boolean };
/** what an opponent does during the exchange beside its blows */
export interface Plan { stance: Step['stance'] | null; charge: string | null }
export interface State {
  t: number; r: number;
  readonly trial: Setup; /** what is known now: it grows once, in a fight against opponents nobody has watched */ scout: Scout; readonly seed: number;
  P: Fighter[]; E: Fighter[];
  /** the items left in the bag, everyone's */
  bag: Readonly<Record<string, number>>;
  round: number; seq: Place[]; plans: Plan[];
  /** a great blow charged, by opponent; opponents held still for the next exchange; an action lost carried over to the next exchange */
  charged: Array<string | null>; still: number[]; dazed: boolean;
  /** the Speed's meter: full (1), an action more */
  swift: number;
  /** the exchange stopped at a place nobody could foresee */
  cur: Run | null;
  /** what the player did in the last exchange, as the opponents saw it */
  mood: Record<Cover, boolean>;
  /** 0 while it lasts, 1 won, -1 lost */
  over: 0 | 1 | -1;
  log: Ev[] | null; trace: Told[] | null;
  /** the exchanges played, the actions given, by name */
  count: number; tally: Record<string, number>; parries: number; /** the opponents' breaks, the heroes' */ breaks: number; broken: number; longest: number;
}
/** an action: which hero gives it */
export type Action = { k: 'coup'; by: number; move: string; tgt: number } | { k: Cover; by: number };
/** a place as it was played or foreseen; `miss`: the action meant for a place lost */
export type Cell = { side: 'P'; bonus?: Bonus; swift?: boolean; a: Action | null; lost: boolean; miss?: Action; ev: Ev[] } | { side: 'E'; i: number; move: string; tgt: number; maybe?: readonly [string, string]; p?: number; erased: boolean; ev: Ev[] };
interface Want { n?: number; bonus?: Bonus; a: Action }
export interface Run {
  q: Place[]; cells: Cell[];
  /** the player's blows landed in a row, their total; places lost to come, earned so far */
  link: number; hits: number; dmg: number; lost: number; bonus: number;
  used: string[]; last: Side | null;
  /** the opponents who may still strike, as their bodies show it: all that tells whose a blow nobody announces can be; `one`: there was only one from the start */
  may: number[]; one: boolean;
  /** the player's look: what each hero may have taken beside what is certain, health and gauge */
  more: ReadonlyArray<{ readonly dmg: number; readonly gauge: number }>;
  /** the actions to come, while it is really played */
  want: Want[] | null;
}
/** an exchange under way: `done` when no place is left to fill; `blind`: the player's look, which does not know what a doubtful blow is */
export interface Look { s: State; run: Run; done: boolean; blind: boolean }

const rnd = (s: State): number => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; let x = s.r; x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const make = (def: FighterDef, side: Side, i: number, hp: number): Fighter => ({ def, side, i, max: hp, hp, pa: side === 'P' ? RULES.paStart : 0, gauge: 0, gaugeAt: 0, act: null, hold: null, open: 0, broken: 0, ward: 0, habit: 0, mad: false, regen: null, boost: null });
const copy = (r: Run): Run => ({ ...r, q: [...r.q], cells: r.cells.map((c) => ({ ...c, ev: [...c.ev] })), used: [...r.used], may: [...r.may], want: r.want && [...r.want] });
/** a copy to try a future on: nothing done to it touches the fight (acts, holds, places and plans are never written in place) */
export const fork = (s: State, r = s.r): State => ({ ...s, r, log: null, trace: null, tally: {}, P: s.P.map((f) => ({ ...f })), E: s.E.map((f) => ({ ...f })), seq: [...s.seq], plans: [...s.plans], charged: [...s.charged], still: [...s.still], cur: s.cur && copy(s.cur) });
/** a hero who can act */
export const able = (f: Fighter): boolean => f.hp > 0 && f.broken <= 0;
export const alive = (l: Fighter[]): Fighter[] => l.filter((f) => f.hp > 0);
export const isBlow = (m: MoveDef): boolean => !m.ward && !m.care;
export const heavy = (id: string): boolean => MOVES[id].weight === 'lourd';
export const kitOf = (f: Fighter): string[] => ['attaque', ...(f.def as HeroDef).kit];
export const isItem = (id: string): boolean => MOVES[id]?.rank === 'objet';
export const gaugeOf = (s: State, f: Fighter, t = s.t): number => Math.max(0, f.gauge - (t - f.gaugeAt) * RULES.decay);
const snap = (s: State): void => { s.trace?.push({ t: s.t, type: 'snap', s: fork(s) }); };

export function begin(T: Setup, heroes: readonly HeroDef[], foes: readonly FoeDef[], seed: number, scout: Scout = 1): State {
  const s: State = {
    t: 0, r: (Math.imul(seed, 2654435761) >>> 0) || 1, trial: T, scout, seed,
    P: heroes.map((h, i) => make(h, 'P', i, h.hp)), E: foes.map((f, i) => make(f, 'E', i, f.hp)),
    bag: T.bag, round: 0, seq: [], plans: [], charged: foes.map(() => null), still: [], dazed: false, swift: 0, cur: null, mood: { garde: true, parade: true, esquive: true }, over: 0, log: [], trace: null, count: 0, tally: {}, parries: 0, breaks: 0, broken: 0, longest: 0,
  };
  plan(s); return s;
}

/** the exchanges an opponent leads, as it fights alone or beside others */
export const waysOf = (s: State, e: Fighter): readonly Step[] => { const d = e.def as FoeDef; return (s.E.length < 2 && d.solo) || d.habit; };
/** whom an opponent goes for: the weakest, the strongest, or anyone */
function aim(s: State, e: Fighter): number {
  const L = alive(s.P), d = (e.def as FoeDef).aim, r = rnd(s), pick = L[Math.floor(rnd(s) * L.length)]; if (!L.length) return 0; if (r < 0.35 || d === 'hasard') return pick.i;
  return [...L].sort((a, b) => (d === 'faible' ? a.hp / a.max - b.hp / b.max : b.hp - a.hp))[0].i;
}
/** the opponents' next exchange. One of them leads it, each in turn: its habit gives the order and, for a blow, the two it may be; which one depends on what it has just seen. Two blows at
 *  most, one great one at most; well known, it leaves no doubt; with several opponents the second blow is another's. A great blow charged before lands at its end, and leaves no doubt. */
function plan(s: State): void {
  const say = (e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as Ev; s.log?.push(ev); s.trace?.push(ev); };
  s.plans = s.E.map(() => ({ stance: null, charge: null }));
  const up = s.E.filter((e) => e.hp > 0 && e.broken <= 0 && !s.still.includes(e.i)), due = up.find((e) => s.charged[e.i]);
  const turn = up.length ? [...up].sort((a, b) => ((a.i - s.round + 99 * s.E.length) % s.E.length) - ((b.i - s.round + 99 * s.E.length) % s.E.length)) : [];
  const aims = new Map<number, number>(), of = (e: Fighter): number => { if (!aims.has(e.i) || (e.def as FoeDef).rage) aims.set(e.i, aim(s, e)); return aims.get(e.i)!; };
  const lean = (id: string): number => { const m = MOVES[id], M = s.mood; return (M.garde && m.pierce) || (M.esquive && m.undodge) || (M.esquive && m.weight === 'vif') || (M.parade && grand(m)) ? RULES.learn : !M.garde && !M.parade && !M.esquive && m.weight === 'lourd' ? RULES.bold : 1; };
  const blow = (e: Fighter, x: string): Place => { const [a, b] = x.split('/'); if (!b) return { side: 'E', i: e.i, move: a, tgt: of(e) }; const p = lean(a) / (lean(a) + lean(b)); const move = rnd(s) < p ? a : b, tgt = of(e); return s.scout >= 2 ? { side: 'E', i: e.i, move, tgt } : { side: 'E', i: e.i, move, tgt, maybe: [a, b], p }; };
  // a boss, once: half its health gone, it changes its habit
  for (const e of s.E) if ((e.def as FoeDef).rage && !e.mad && e.hp > 0 && e.hp <= e.max / 2) { e.mad = true; e.habit = 0; say({ type: 'state', side: 'E', i: e.i, what: 'rage' }); }
  const alone = (due?.def as FoeDef | undefined)?.due;
  let seq: Place[] = [{ side: 'P' }, { side: 'P' }, { side: 'P' }];
  if (due) {
    const other = turn.find((e) => e !== due), big = s.charged[due.i]!;
    seq = alone ? alone.split(' ').map((x): Place => (x === 'P' ? { side: 'P' } : blow(due, x === '*' ? big : x))) : other ? [{ side: 'P' }, blow(other, 'attaque'), { side: 'P' }, blow(due, big)] : [{ side: 'P' }, { side: 'P' }, blow(due, big)];
    s.charged[due.i] = null;
  } else if (turn.length) {
    const e = turn[0], d = e.def as FoeDef, H = e.mad ? d.rage! : waysOf(s, e); let st = H[e.habit % H.length];
    if (rnd(s) < d.stray) st = H[Math.floor(rnd(s) * H.length)]; else e.habit++;
    let n = 0; seq = st.seq.map((x): Place => (x === 'P' ? { side: 'P' } : blow(n++ && turn[1] && x === 'attaque' ? turn[1] : e, x)));
    s.plans[e.i] = { stance: st.stance ?? null, charge: st.charge ?? null }; s.charged[e.i] = st.charge ?? null;
  }
  // the others join in, protect themselves or watch
  const idle = turn.filter((e) => e !== due && s.plans[e.i].stance === null && !s.plans[e.i].charge && !seq.some((c) => c.side === 'E' && c.i === e.i));
  if (idle.length && seq.length > 1 && seq.filter((c) => c.side === 'E').length < 2 && rnd(s) < RULES.join) seq.splice(1 + Math.floor(rnd(s) * seq.length), 0, blow(idle.shift()!, 'attaque'));
  for (const e of idle) if (rnd(s) < RULES.watch) s.plans[e.i] = { stance: (e.def as FoeDef).habit.some((h) => h.stance === 'esquive') ? 'esquive' : 'garde', charge: null };
  // the livelier side acts once more, first, every few exchanges
  s.swift += swiftRate(s); if (s.swift >= 1 - 1e-9) { s.swift = Math.max(0, s.swift - 1); seq.unshift({ side: 'P', swift: true }); }
  let k = 0; s.seq = seq.map((c) => (c.side === 'P' ? { ...c, n: k++ } : c));
  for (const e of s.E) {
    const P = s.plans[e.i], own = seq.some((c) => c.side === 'E' && c.i === e.i);
    if (P.stance === 'ward') { e.ward = RULES.wardFor; say({ type: 'state', side: 'E', i: e.i, what: 'ward', move: (e.def as FoeDef).veil }); }
    e.hold = P.stance === 'garde' || P.stance === 'esquive' ? { k: P.stance, since: s.t } : null;
    // its stance shows that it is about to strike, never which blow
    e.act = (own || P.charge) && !e.hold ? { move: P.charge ?? 'attaque', start: s.t, land: s.t + 60, tgt: 0 } : null;
  }
}

/** how much of an action more an exchange brings, by the gap of Speed of those who stand; none while one side is broken, none between fighters who have no statistics */
export function swiftRate(s: State): number {
  const mean = (l: Fighter[]): number => { const v = l.filter(able).flatMap((f) => (f.def.stats ? [f.def.stats.viv] : [])); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; }, gap = mean(s.P) - mean(s.E);
  return gap > 0 ? Math.min(RULES.swift.max, gap * RULES.swift.per) : 0;
}

/** too much for a parry (the operator's rule, journal Passes TM19 and TM22) */
export const grand = (m: MoveDef): boolean => m.rank === 'super' || m.rank === 'ultime';
/** a parry stops it */
export const parries = (m: MoveDef): boolean => isBlow(m) && !grand(m);
/** a number of health to the game's grain: whole, or tenths where a fighter's few hundred points would lose a statistic's point in the rounding */
const grain = (s: State, x: number): number => { const g = s.trial.grain ?? 1; return Math.round(x * g) / g; };
/** what the two fighters' statistics make of a blow: its damage, its weight on the gauge */
const pair = (f: Fighter, g: Fighter): { dmg: number; gauge: number } => { const a = f.def.stats, b = g.def.stats; return { dmg: (a && b ? hitFactor(a.atk, b.def) : 1) * (g.def.taken ?? 1), gauge: b ? gaugeFactor(b.end) : 1 }; };
/** what a blow does as things stand (the blow itself and what the page foresees share it) */
export function weigh(s: State, f: Fighter, m: MoveDef, g: Fighter, link = 0): { res: HitResult; dmg: number; gauge: number; crit: boolean; warded: boolean } {
  const down = g.broken > 0, h = down ? null : g.hold;
  if (h?.k === 'esquive' && !m.undodge) return { res: 'esquive', dmg: 0, gauge: 0, crit: false, warded: false };
  if (h?.k === 'parade' && parries(m)) return { res: 'parade', dmg: 0, gauge: 0, crit: false, warded: false };
  let x = 1, res: HitResult = 'touche', y = 1;
  if (m.topple && !down && gaugeOf(s, g) >= RULES.gauge / 2) x *= m.topple;
  if (m.bash && f.ward > 0) x *= m.bash;
  if (h?.k === 'garde' && !m.pierce) { res = 'garde'; y = g.side === 'P' ? RULES.guardGauge : RULES.foeGauge; }
  const warded = g.ward > 0 && (g.side === 'P' || !m.pierce); if (warded) x *= 1 - (g.side === 'P' ? RULES.shield : RULES.ward);
  x *= (1 + RULES.link * Math.min(RULES.linkMax, link)) * (1 + (f.boost?.x ?? 0));
  const crit = (down || g.open > 0) && res === 'touche'; if (crit) x *= RULES.crit;
  const cut = res !== 'garde' ? 1 : g.side === 'P' ? 1 - g.def.cut : m.breaker ? RULES.foeBreaker : RULES.foeGuard;
  const K = pair(f, g);
  if (m.crush) { const z = warded ? 1 - RULES.shield : 1, held = res === 'garde'; return { res, dmg: grain(s, g.max * m.crush * z * (held ? RULES.guardGreat : 1)), gauge: down ? 0 : m.gauge * f.def.brk * K.gauge * z * (held ? RULES.guardGreatGauge : 1), crit, warded }; }
  return { res, dmg: grain(s, m.dmg * f.def.atk * K.dmg * (f.def.power?.[m.id] ?? 1) * (f.side === 'E' ? s.trial.dmg : 1) * x * cut * (crit ? m.exploit ?? 1 : 1)), gauge: down ? 0 : m.gauge * f.def.brk * K.gauge * x * y * (f.side === 'P' ? s.trial.brk : 1), crit, warded };
}

// ---------------------------------------------------------------- an exchange under way
const say = (L: Look, e: Record<string, unknown>): void => { const ev = { t: L.s.t, ...e } as Ev; L.s.log?.push(ev); L.s.trace?.push(ev); if (ev.type !== 'beat') L.run.cells.at(-1)?.ev.push(ev); };
/** the blow that comes before the player's next place, `from` places on */
const nextBlow = (L: Look, from = 0): (Place & { side: 'E' }) | null => { for (const c of L.run.q.slice(from)) { if (c.side === 'P') return null; if (live(L, c)) return c; } return null; };
/** its author still means it and can give it. Of a blow nobody announces, the player's look only knows that it is off once nobody is left to give it: whose it was stays unsaid */
const live = (L: Look, c: Place & { side: 'E' }): boolean => (L.blind && hidden(L.s) ? L.run.may.length > 0 : !c.gone && L.s.E[c.i].hp > 0 && L.s.E[c.i].broken <= 0);

/** the exchange to come, or what is left of the one that stopped, up to the first place to fill, as the player can see it */
export const look = (s: State): Look => flow(open(fork(s), true));
function open(s: State, blind: boolean): Look {
  const may = s.E.filter((e) => able(e) && (e.act || e.hold)).map((e) => e.i);
  const run: Run = s.cur ?? { q: [...s.seq], cells: [], link: 0, hits: 0, dmg: 0, lost: s.dazed ? 1 : 0, bonus: 0, used: [], last: null, may, one: may.length < 2, more: s.P.map(() => ({ dmg: 0, gauge: 0 })), want: null }; if (!s.cur) s.dazed = false; s.cur = null;
  return { s, blind, done: false, run };
}
/** the same exchange with one more action given */
export function give(L: Look, a: Action): Look { return act({ s: fork(L.s), done: false, blind: L.blind, run: copy(L.run) }, a); }

/** plays on to the next place to fill */
function flow(L: Look): Look {
  const { s, run } = L;
  for (;;) {
    if (!run.q.length || !alive(s.E).length || !alive(s.P).length) { L.done = true; return L; }
    const c = run.q[0];
    if (c.side === 'P') {
      if (run.lost <= 0 && s.P.some(able)) return L;
      if (run.lost > 0) run.lost--; const miss = c.n === undefined ? undefined : run.want?.find((w) => w.n === c.n)?.a;
      run.q.shift(); run.cells.push({ side: 'P', bonus: c.bonus, ...(c.swift ? { swift: true } : {}), a: null, lost: true, miss, ev: [] }); s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'P' }); say(L, { type: 'lost', side: 'P', i: miss?.by ?? alive(s.P)[0].i }); continue;
    }
    run.q.shift(); const ok = live(L, c); run.cells.push({ side: 'E', i: c.i, move: c.move, tgt: c.tgt, maybe: c.maybe, p: c.p, erased: !ok, ev: [] }); if (ok) answer(L, c);
  }
}
function earn(L: Look, why: Bonus): void { const r = L.run; if (r.bonus >= RULES.bonus || !alive(L.s.E).length) return; r.bonus++; r.q.unshift({ side: 'P', bonus: why }); say(L, { type: 'bonus', why }); }
function ready(L: Look, f: Fighter, move: string, wait: number, tgt: number, doubt = false): void { const s = L.s; f.act = { move, start: s.t, land: s.t + wait, tgt }; say(L, { type: 'prepare', side: f.side, i: f.i, move, land: s.t + wait, tgt, doubt }); snap(s); s.t += wait; }

/** what a blow is worth to the player's look: the blow itself, or the least of the two it may be */
type Worth = ReturnType<typeof weigh> & { top?: number; ways?: HitResult[]; hid?: Cover | 'rien'; risk?: 'ko' | 'rupture' };
/** the point a guard gives when it stops a blow */
function kept(L: Look, g: Fighter): void { if (g.side !== 'P' || g.hold?.k !== 'garde' || g.hold.paid) return; g.hold = { ...g.hold, paid: true }; const n = Math.min(RULES.paMax - g.pa, RULES.guardGain); if (n > 0) { g.pa += n; say(L, { type: 'gain', side: 'P', i: g.i, n }); } }
function strike(L: Look, f: Fighter, move: string, g: Fighter, link: number, w: Worth = weigh(L.s, f, MOVES[move], g, link), great = heavy(move)): HitResult {
  const { s, run } = L, m = MOVES[move], other = f.side === 'P';
  g.gauge = gaugeOf(s, g); g.gaugeAt = s.t;
  const gain = w.res === 'touche' && other ? Math.min(RULES.paMax - f.pa, (m.gain ?? 0) + (w.crit ? RULES.critGain : 0)) : 0;
  f.pa += gain; g.hp = Math.max(0, grain(s, g.hp - w.dmg)); if (w.crit && g.broken <= 0) g.open--;
  if (other) run.dmg += w.dmg;
  say(L, { type: 'blow', side: f.side, i: f.i, tgt: g.i, move, res: w.res, dmg: w.dmg, top: w.top, ways: w.ways, hid: w.hid, risk: w.risk, crit: w.crit, gain, warded: w.warded, gauge: Math.min(RULES.gauge, g.gauge + w.gauge), link });
  if (w.res === 'garde') kept(L, g);
  if (g.hold?.k === 'parade') g.hold = null;
  const opens = (who: Fighter, n: number): void => { if (who.open < n) { who.open = n; say(L, { type: 'state', side: who.side, i: who.i, what: 'open' }); } };
  if (w.res === 'esquive') { g.hold = null; if (g.side === 'P') opens(f, RULES.dodgeOpen); return w.res; }
  if (w.res === 'parade') { g.hold = null; s.parries++; earn(L, 'parade'); return w.res; }
  if (g.side === 'P' && w.res === 'touche') { g.hold = null; run.link = 0; if (great && g.ward <= 0) run.lost++; }
  if (w.res === 'doute') run.link = 0;
  if (g.hp <= 0) { run.may = run.may.filter((i) => g.side === 'P' || i !== g.i); g.act = null; g.hold = null; say(L, { type: 'ko', side: g.side, i: g.i }); if (g.side === 'E') { s.charged[g.i] = null; s.plans[g.i] = { stance: null, charge: null }; } return w.res; }
  if (g.broken > 0) return w.res;
  g.gauge += w.gauge;
  if (g.gauge >= RULES.gauge - 1e-9) {
    // the break itself takes what is left of this exchange and the whole of the next: the great blow's own cost is in it
    g.gauge = 0; g.broken = 2; g.open = 0; g.hold = null; g.act = null; if (g.side === 'P') { run.lost = 0; s.broken++; } else { s.breaks++; erase(L, g); }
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
  const { s, run } = L; if (g.side !== 'E') return; const was = run.may.length, dark = L.blind && hidden(s), left = run.q.some((c) => c.side === 'E'); run.may = run.may.filter((i) => i !== g.i);
  let any = !!s.charged[g.i]; run.q.forEach((c) => { if (c.side === 'E' && c.i === g.i && !c.gone) any = true; });
  // nobody has watched them: said only when it can be nobody else's, or when a body tenses and no blow is due
  if (dark) any = was > run.may.length && (left ? !run.may.length : !!g.act && !run.cells.some((c) => c.side === 'E'));
  if (!any) return;
  run.q = run.q.map((c) => (c.side === 'E' && c.i === g.i ? { ...c, gone: true } : c)); s.charged[g.i] = null; s.plans[g.i] = { ...s.plans[g.i], charge: null }; g.act = null;
  say(L, { type: 'state', side: 'E', i: g.i, what: 'cut' });
}
/** what each way to meet a blow costs */
export const COVER: Record<Cover, number> = { get garde() { return RULES.guardCost; }, get parade() { return RULES.parryCost; }, get esquive() { return RULES.dodgeCost; } };
/** the place to fill, filled */
function act(L: Look, a: Action): Look {
  const { s, run } = L, c = run.q.shift() as Place & { side: 'P' }, p = s.P[a.by], wait = run.last === 'P' ? RULES.quick : RULES.beat; run.cells.push({ side: 'P', bonus: c.bonus, ...(c.swift ? { swift: true } : {}), a, lost: false, ev: [] });
  s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'P' }); p.hold = null; run.last = 'P';
  const was = { broken: s.E.map((e) => e.broken > 0), hp: s.E.map((e) => e.hp > 0) };
  if (a.k !== 'coup') { p.pa -= COVER[a.k]; p.hold = { k: a.k, since: s.t }; say(L, { type: 'hold', side: 'P', i: p.i, k: a.k }); s.t += 0.15; }
  else {
    const m = MOVES[a.move]; if (m.rank !== 'base') run.used.push(`${p.i}${a.move}`);
    ready(L, p, a.move, wait, a.tgt); p.act = null; p.pa -= m.cost;
    // a hero's ward covers the whole line
    if (m.ward) for (const x of m.own ? [p] : alive(s.P)) { x.ward = RULES.shieldFor; say(L, { type: 'state', side: 'P', i: x.i, what: 'ward', move: x === p ? a.move : undefined }); } else if (m.care) { if (isItem(m.id)) s.bag = { ...s.bag, [m.id]: s.bag[m.id] - 1 }; tend(L, p, m, a.tgt); } else hit(L, p, a.move, a.tgt);
  }
  snap(s);
  // what it has just brought down gives a place at once
  if (s.E.some((e, i) => was.hp[i] && e.hp <= 0)) earn(L, 'ko'); else if (s.E.some((e, i) => !was.broken[i] && e.broken > 0)) earn(L, 'rupture');
  snap(s); return flow(L);
}
/** the heroes a care reaches */
const reached = (s: State, p: Fighter, m: MoveDef, tgt: number): Fighter[] => (m.care!.who === 'equipe' ? alive(s.P) : m.care!.who === 'soi' ? [p] : s.P[tgt]?.hp > 0 ? [s.P[tgt]] : []);
/** a care, a boost or an item */
function tend(L: Look, p: Fighter, m: MoveDef, tgt: number): void {
  const { s } = L, c = m.care!, k = p.def.power?.[m.id] ?? 1; let first = true;
  for (const g of reached(s, p, m, tgt)) {
    const hp = grain(s, Math.min(g.max - g.hp, g.max * k * (c.low && g.hp < g.max * RULES.low ? c.low : c.hp ?? 0))), was = gaugeOf(s, g), left = Math.max(0, was - (c.gauge ?? 0)), pa = Math.min(RULES.paMax - g.pa, c.pa ?? 0), raised = !!c.raise && g.broken > 0;
    g.hp = grain(s, g.hp + hp); if (c.gauge) { g.gauge = left; g.gaugeAt = s.t; } g.pa += pa; if (raised) g.broken = 0;
    if (c.regen) g.regen = { x: c.regen * k, n: RULES.regenFor }; if (c.boost && (g.boost?.x ?? 0) <= c.boost * k) g.boost = { x: c.boost * k, n: RULES.boostFor };
    say(L, { type: 'care', side: 'P', i: g.i, by: p.i, move: m.id, hp, gauge: Math.round(was - left), pa, raised, first, tick: false }); first = false;
  }
}
/** it would change nothing for them now */
const idle = (s: State, g: Fighter, m: MoveDef): boolean => { const c = m.care!; return !((c.hp && g.hp < g.max) || (c.regen && !g.regen) || (c.gauge && gaugeOf(s, g) >= 1) || (c.raise && g.broken > 0) || (c.pa && g.pa < RULES.paMax) || (c.boost && (g.boost?.x ?? 0) < c.boost)); };
function hit(L: Look, f: Fighter, move: string, tgt: number): void {
  const { s, run } = L, m = MOVES[move], T = m.all ? alive(s.E) : [s.E[tgt]?.hp > 0 ? s.E[tgt] : alive(s.E)[0]].filter(Boolean), link = run.link;
  let ok = false; for (const g of T) ok = strike(L, f, move, g, link) === 'touche' || ok;
  if (ok) { run.link = link + 1; run.hits++; } else run.link = 0;
}
/** opponents nobody has watched: a blow will come there, and that is all the player knows, neither whose, nor at whom, nor which */
export const hidden = (s: State): boolean => s.scout === 0;
/** the blows this one may be, as the player sees it */
export const maybe = (s: State, c: { i: number; move: string; maybe?: readonly [string, string] }): readonly string[] => c.maybe ?? [c.move];
/** an opponent's blow */
function answer(L: Look, c: Place & { side: 'E' }): void {
  const { s, run } = L, e = s.E[c.i], can = maybe(s, c), dark = hidden(s), doubt = L.blind && (dark || can.length > 1);
  s.trace?.push({ t: s.t, type: 'beat', n: run.cells.length - 1, side: 'E' });
  let g = s.P[c.tgt]; if (!(g?.hp > 0)) g = alive(s.P).sort((x, y) => y.hp - x.hp)[0];
  if (L.blind && dark) g = s.P.find((x) => x.hold && able(x)) ?? alive(s.P)[0];
  // a hero on guard, or about to parry, takes the blow for the one aimed at
  const by = s.P.find((x) => x.hold && x.hold.k !== 'esquive' && able(x)); if (by && by !== g) { say(L, { type: 'cover', i: by.i, who: g.i }); g = by; }
  // which body has struck is not said either, unless it can be one only
  const veiled = L.blind && dark && !run.one, pose = e.act; if (!veiled) e.hold = null; ready(L, e, doubt ? 'attaque' : c.move, run.last === 'E' ? RULES.quick + 0.15 : RULES.beat, g.i, dark || !!c.maybe); run.last = 'E'; e.act = veiled ? pose : null;
  /** the worst these blows may do on top of what earlier ones may have done */
  const worst = (W: Worth[], low: Worth): Worth => { const m = run.more[g.i], dmg = Math.max(...W.map((w) => w.dmg)), gauge = Math.max(...W.map((w) => w.gauge)); run.more = run.more.map((x, i) => (i === g.i ? { dmg: x.dmg + dmg - low.dmg, gauge: x.gauge + gauge - low.gauge } : x)); return { ...low, risk: low.dmg < g.hp && m.dmg + dmg >= g.hp ? 'ko' : g.broken <= 0 && gaugeOf(s, g) + low.gauge < RULES.gauge && gaugeOf(s, g) + m.gauge + gauge >= RULES.gauge ? 'rupture' : undefined }; };
  if (!doubt) { const w = weigh(s, e, MOVES[c.move], g); strike(L, e, c.move, g, 0, L.blind ? worst([w], w) : w); }
  else if (dark) strike(L, e, 'attaque', g, 0, { res: 'doute', dmg: 0, gauge: 0, crit: false, warded: g.ward > 0, hid: g.hold?.k ?? 'rien' }, false);
  else {
    const W = can.map((m) => weigh(s, e, MOVES[m], g)), one = W.every((w) => w.res === W[0].res), low = (f: (w: Worth) => number): number => Math.min(...W.map(f));
    strike(L, e, can[0], g, 0, worst(W, { res: one ? W[0].res : 'doute', dmg: low((w) => w.dmg), top: Math.max(...W.map((w) => w.dmg)), ways: W.map((w) => w.res), gauge: low((w) => w.gauge), crit: false, warded: W[0].warded }), one && can.every(heavy));
  }
  snap(s);
  if (!nextBlow(L)) for (const x of s.P) x.hold = null;
  if (g.hp <= 0 && alive(s.P).length) run.lost = run.q.some((x) => x.side === 'P') ? 1 : 0;
  snap(s);
}

export type Refusal = 'arret' | 'pa' | 'rien' | 'vise' | 'ko' | 'cible' | 'rupture' | 'deja' | 'vide' | 'inutile' | 'traverse' | 'impare' | 'inesquive';
/** why this action cannot fill the place at hand */
export function refusal(L: Look, a: Action): Refusal | null {
  const { s, run } = L; if (L.done || s.over) return 'arret';
  const p = s.P[a.by]; if (!p) return 'arret'; if (p.hp <= 0) return 'ko'; if (p.broken > 0) return 'rupture';
  if (a.k === 'coup') {
    const m = MOVES[a.move]; if (isItem(a.move) ? !(a.move in s.bag) : !kitOf(p).includes(a.move)) return 'arret'; if (run.used.includes(`${p.i}${a.move}`)) return 'deja';
    if (isItem(a.move) && s.bag[a.move] <= 0) return 'vide';
    if (isBlow(m) && !m.all && !(s.E[a.tgt]?.hp > 0)) return 'cible';
    // a care that would change nothing now; after a blow nobody has announced, nothing is sure
    if (m.care) { const T = reached(s, p, m, a.tgt); if (!T.length) return 'cible'; if (T.every((g) => idle(s, g, m)) && !(hidden(s) && run.cells.some((c) => c.side === 'E'))) return 'inutile'; }
    return m.cost > p.pa ? 'pa' : null;
  }
  // a guard is for the blow that comes right after, whoever it aims at; a dodge for one's own
  const n = nextBlow(L, 1); if (!n) return 'rien'; if (a.k === 'esquive' && !hidden(s) && n.tgt !== p.i) return 'vise';
  // a cover that can do nothing against the blow announced; a guard may still take it for another
  if (!hidden(s)) { const K = maybe(s, n).map((m) => MOVES[m]); if (a.k === 'garde' ? n.tgt === p.i && K.every((m) => m.pierce) : a.k === 'parade' ? !K.some(parries) : K.every((m) => m.undodge)) return a.k === 'garde' ? 'traverse' : a.k === 'parade' ? 'impare' : 'inesquive'; }
  return COVER[a.k] > p.pa ? 'pa' : null;
}
/** the blow that comes right after the place at hand */
export const comes = (L: Look): (Place & { side: 'E' }) | null => nextBlow(L, 1);
/** every action open for the place at hand */
export function actions(L: Look): Action[] {
  const s = L.s, out: Action[] = [], foes = alive(s.E).map((e) => e.i), add = (a: Action): void => { if (!refusal(L, a)) out.push(a); };
  for (const p of s.P) if (able(p)) {
    for (const move of [...kitOf(p), ...Object.keys(s.bag)]) { const m = MOVES[move]; for (const tgt of m.care ? (m.care.who === 'allie' ? alive(s.P).map((x) => x.i) : [p.i]) : !isBlow(m) || m.all ? foes.slice(0, 1) : foes) add({ k: 'coup', by: p.i, move, tgt }); }
    for (const k of ['garde', 'parade', 'esquive'] as const) add({ k, by: p.i });
  }
  return out;
}
/** the exchange these actions make, as the player can foresee it: what is certain */
export const foresee = (s: State, given: readonly Action[]): Look => given.reduce((L, a) => { const no = refusal(L, a); if (no) throw new Error(`rules: ${JSON.stringify(a)} refused (${no})`); return give(L, a); }, look(s));

/** plays an exchange, every place that can be foreseen filled. It ends, or it stops at a place earned that nobody could foresee: `cur` keeps it, the choice is the player's again.
 *  An action whose place is lost is lost with it. */
export function play(s: State, given: readonly Action[]): Look {
  if (s.over) throw new Error('rules: the fight is over'); let F = look(s); const want: Want[] = [];
  for (const a of given) { const no = refusal(F, a), c = F.run.q[0] as Place & { side: 'P' }; if (no) throw new Error(`rules: ${JSON.stringify(a)} refused (${no})`); want.push({ n: c.n, bonus: c.bonus, a }); F = give(F, a); }
  if (!F.done) throw new Error('rules: a place is left to fill');
  if (!s.cur) s.count++; for (const a of given) { const k = a.k === 'coup' ? a.move : a.k; s.tally[k] = (s.tally[k] ?? 0) + 1; }
  let L = open(s, false); L.run.want = want; L = flow(L);
  while (!L.done) {
    const c = L.run.q[0] as Place & { side: 'P' }; let w: Want | undefined;
    if (c.bonus) w = L.run.want![0]?.bonus === c.bonus ? L.run.want!.shift() : undefined;
    else { while (L.run.want!.length && L.run.want![0].n !== c.n) L.run.want!.shift(); w = L.run.want!.shift(); }
    if (!w) { L.run.want = null; s.cur = L.run; snap(s); return L; }
    // a guard or a dodge for a blow that never comes, a care nobody needs any more: given all the same, for nothing
    const no = refusal(L, w.a); if (no && no !== 'rien' && no !== 'inutile') { L.run.want!.unshift(w); L.run.lost = 1; L = flow(L); } else L = act(L, w.a);
  }
  s.longest = Math.max(s.longest, L.run.hits); finish(s, L); return L;
}
function finish(s: State, L: Look): void {
  const tell = (e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as Ev; s.log?.push(ev); s.trace?.push(ev); };
  const done = L.run.cells.flatMap((c) => (c.side === 'P' && c.a ? [c.a] : []));
  s.t += RULES.breath; s.round++; s.dazed = L.run.lost > 0; if (done.length) s.mood = { garde: done.some((a) => a.k === 'garde'), parade: done.some((a) => a.k === 'parade'), esquive: done.some((a) => a.k === 'esquive') };
  if (!alive(s.E).length || !alive(s.P).length) { s.over = alive(s.P).length ? 1 : -1; tell({ type: 'end', win: s.over > 0 }); snap(s); return; }
  for (const f of [...s.P, ...s.E]) { if (f.side === 'P') { f.hold = null;
    if (f.hp > 0 && f.regen) { const hp = grain(s, Math.min(f.max - f.hp, f.max * f.regen.x)); f.hp = grain(s, f.hp + hp); f.regen = f.regen.n > 1 ? { ...f.regen, n: f.regen.n - 1 } : null; if (hp) tell({ type: 'care', side: 'P', i: f.i, by: f.i, move: 'm_prayer', hp, gauge: 0, pa: 0, raised: false, first: false, tick: true }); }
    if (f.boost) f.boost = f.boost.n > 1 ? { ...f.boost, n: f.boost.n - 1 } : null; if (f.hp > 0) f.pa = Math.max(RULES.floor, Math.min(RULES.paMax, f.pa + (s.P.length > 1 && !done.some((a) => a.by === f.i) ? RULES.rest : 0))); } f.act = null; if (f.broken > 0) f.broken--; if (f.ward > 0) f.ward--; }
  if (hidden(s) && s.count >= RULES.read) { s.scout = 1; tell({ type: 'read' }); }
  plan(s); s.still = []; snap(s);
  // all broken: the opponents play this one alone
  if (look(s).done) finish(s, flow(open(s, false)));
}

/** what the player knows of a blow it may be, once the opponents have been watched: its name, what stops it, its damage */
export interface Seen { move: string; heavy: boolean; guard: boolean; parry: boolean; dodge: boolean; dmg: number }
export function seen(s: State, c: { i: number; tgt: number }, move: string): Seen {
  const m = MOVES[move]; return { move, heavy: heavy(move), guard: !m.pierce, parry: parries(m), dodge: !m.undodge, dmg: weigh(s, s.E[c.i], m, { ...s.P[c.tgt], hold: null }).dmg };
}
/** the one it will rather be */
export const lean = (s: State, c: { maybe?: readonly [string, string]; p?: number }): string | null => (hidden(s) || !c.maybe || c.p === undefined || Math.abs(c.p - 0.5) < 0.08 ? null : c.maybe[c.p > 0.5 ? 0 : 1]);
