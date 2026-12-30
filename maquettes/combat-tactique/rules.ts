/** The tactical fight's rules (the mock-up of briefs/combat-tactique.md, journal Passe TM7): one shared line of time, the clock held at three moments and never elsewhere, nothing
 *  that leaves by itself on the player's side. Pure and deterministic: a state, a seed, no DOM, no clock, no Math.random; written for any number of fighters on each side.
 *
 *  A stop is `main` (« à toi » : the one in front is free), `menace` (« il annonce » : a new blow would land before the front's own) or `reaction` (« il réagit » : the opponent
 *  aimed at protects itself). `advance` plays on to the next stop, `choices` lists what can be done there, `apply` does one, `preview` says what it would do with what the
 *  player knows (the scouting: nothing it does not know leaks through it). */
import { FOES, HEROES, MOVES, TRIALS, type FighterDef, type FoeDef, type MoveDef, type Scout, type Trial, type Weight } from './data';

export const RULES = {
  paMax: 4, paStart: 1, guardCost: 1, dodgeCost: 2,
  /** a change of mind once the opponent protects itself */
  changeCost: 1,
  /** a guard taken at most this long (s) before a heavy blow lands is a parry: nothing lands, the striker stands open and late */
  parry: 0.7, parryOpen: 4, parryStun: 1.6,
  /** a blow dodged leaves its striker open */
  dodgeOpen: 2,
  gauge: 100, decay: 1.2, broken: 6,
  /** a blow on an open or broken fighter is a critical hit: the only one there is */
  crit: 1.5,
  /** a critical hit gives one point more, so that an opening is worth making (the mock-up's own: without it attack and wind-up were more than half of the choices) */
  critGain: 1,
  /** a heavy blow goes this much through a guard; what a guarded blow adds to the guard's own gauge */
  guardHeavy: 0.65, guardGauge: { vif: 0.8, lourd: 1.25 } as Record<Weight, number>,
  ward: 0.55,
  /** an opponent's breath after its blow */
  breath: 0.3,
  /** the switch: how long the newcomer takes to have the hand, the wait before switching again, its first blow's preparation after a hit, how near a blow makes it enter on guard */
  relay: 0.6, relayWait: 3, relayHaste: 0.6, relayGuard: 2.2,
  /** the call: the ally runs in; the reserve: one point every so many seconds, a gauge that empties faster */
  callRun: 0.5, bench: 6, benchDecay: 5,
  /** two opponents' blows never land closer than this, two heavy ones than that */
  apart: 0.8, apartHeavy: 1.5,
  /** an opponent looks at a blow coming within this long */
  sight: 3.6,
};

export type Side = 'P' | 'E';
export interface Act { readonly move: string; readonly start: number; readonly land: number; readonly tgt: number }
export interface Hold { readonly k: 'garde' | 'esquive'; readonly since: number }
export interface Fighter {
  def: FighterDef | FoeDef; readonly side: Side; readonly i: number;
  max: number; hp: number; pa: number;
  gauge: number; gaugeAt: number;
  act: Act | null; hold: Hold | null;
  /** when the hand is back (its own next choice) */
  free: number;
  open: number; broken: number; ward: number;
  /** the front one waiting for the next announcement; the first blow of a newcomer after a hit */
  waits: boolean; haste: boolean;
  /** when it last gained a point in the reserve; an opponent's place in its habit */
  bench: number; habit: number;
}
export type StopKind = 'main' | 'menace' | 'reaction';
export interface Stop { readonly kind: StopKind; readonly foe: number }
export type HitResult = 'touche' | 'garde' | 'parade' | 'esquive';
export type Ev = { t: number } & (
  | { type: 'prepare'; side: Side; i: number; move: string; land: number; tgt: number; call?: boolean; haste?: boolean }
  | { type: 'drop'; side: Side; i: number; move: string }
  | { type: 'hold'; side: Side; i: number; k: Hold['k']; free?: boolean }
  | { type: 'blow'; side: Side; i: number; tgt: number; move: string; res: HitResult; dmg: number; crit: boolean; gain: number; warded: boolean; gauge: number }
  | { type: 'state'; side: Side; i: number; what: 'open' | 'daze' | 'cut' | 'break' | 'ward'; until: number }
  | { type: 'switch'; from: number; to: number; how: 'frappe' | 'garde' | 'place' | 'ko' }
  | { type: 'ko'; side: Side; i: number }
  | { type: 'end'; win: boolean }
);
/** what the page plays between two stops: the events, and the fight as it stood after each */
export type Told = Ev | { t: number; type: 'snap'; s: State };
export interface State {
  t: number; r: number;
  readonly trial: Trial; readonly scout: Scout; readonly seed: number;
  P: Fighter[]; E: Fighter[];
  front: number;
  /** when the player may switch again; when the front's own blow last landed in full (the switch's first effect) */
  relayAt: number; hitAt: number;
  stop: Stop | null;
  /** 0 while it lasts, 1 won, -1 lost */
  over: 0 | 1 | -1;
  /** what happened, for the page (null in a simulated future) */
  log: Ev[] | null; trace: Told[] | null;
  count: number; tally: Record<string, number>;
  parries: number; breaks: number;
}
export type Choice =
  | { k: 'coup'; move: string; tgt: number }
  | { k: 'garde' } | { k: 'esquive' } | { k: 'continuer' } | { k: 'attendre' }
  | { k: 'relais'; to: number }
  | { k: 'appel'; to: number; tgt: number };

const rnd = (s: State): number => {
  s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0;
  let x = s.r; x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
};
const make = (def: FighterDef | FoeDef, side: Side, i: number, hp: number): Fighter => ({ def, side, i, max: hp, hp, pa: RULES.paStart, gauge: 0, gaugeAt: 0, act: null, hold: null, free: 0, open: 0, broken: 0, ward: 0, waits: false, haste: false, bench: 0, habit: 0 });

export function start(trial: Trial | Trial['id'], seed: number, scout: Scout = 1): State {
  const T = typeof trial === 'string' ? TRIALS[trial] : trial;
  const s: State = {
    t: 0, r: (Math.imul(seed, 2654435761) >>> 0) || 1, trial: T, scout, seed,
    P: T.heroes.map((h, i) => make(HEROES[h], 'P', i, HEROES[h].hp)),
    E: T.foes.map((f, i) => make(FOES[f], 'E', i, Math.round(FOES[f].hp * T.hp))),
    front: 0, relayAt: 0, hitAt: -9, stop: null, over: 0, log: [], trace: null, count: 0, tally: {}, parries: 0, breaks: 0,
  };
  s.E.forEach((e, i) => { e.free = 0.4 + 1.2 * i; });
  return s;
}
/** a copy to try a future on: nothing done to it touches the fight (acts and holds are never written in place) */
export const fork = (s: State, r?: number): State => ({ ...s, r: r ?? s.r, log: null, trace: null, tally: {}, P: s.P.map((f) => ({ ...f })), E: s.E.map((f) => ({ ...f })) });

export const front = (s: State): Fighter => s.P[s.front];
export const alive = (l: Fighter[]): Fighter[] => l.filter((f) => f.hp > 0);
export const isBlow = (m: MoveDef): boolean => !m.ward;
/** the blows announced, the soonest first (they reach whoever stands in front then) */
export const threats = (s: State): Fighter[] => s.E.filter((e) => e.hp > 0 && e.act && isBlow(MOVES[e.act.move])).sort((a, b) => a.act!.land - b.act!.land);
/** a gauge now: it empties with time, faster in the reserve */
export function gaugeOf(s: State, f: Fighter, t = s.t): number {
  const rest = f.side === 'P' && f.i !== s.front ? RULES.benchDecay : RULES.decay;
  return Math.max(0, f.gauge - (t - f.gaugeAt) * rest);
}
const cool = (s: State, f: Fighter): void => { f.gauge = gaugeOf(s, f); f.gaugeAt = s.t; };
const say = (s: State, e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as unknown as Ev; s.log?.push(ev); s.trace?.push(ev); };
const snap = (s: State): void => { s.trace?.push({ t: s.t, type: 'snap', s: fork(s) }); };
const slow = (s: State, f: Fighter): number => (f.side === 'E' ? s.trial.slow : 1);
const power = (s: State, f: Fighter): number => f.def.atk * (f.side === 'E' ? s.trial.dmg : 1);
const costOf = (s: State, c: Choice): number => {
  const more = s.stop?.kind === 'reaction' && c.k !== 'continuer' && c.k !== 'appel' ? RULES.changeCost : 0;
  if (c.k === 'coup') return MOVES[c.move].cost + more;
  return (c.k === 'garde' ? RULES.guardCost : c.k === 'esquive' ? RULES.dodgeCost : 0) + more;
};

/** an opponent's landing moved until it stands apart from the others' (the announced line stays readable) */
function spaced(s: State, e: Fighter, land: number, weight: Weight): number {
  for (let again = true, n = 0; again && n < 12; n++) {
    again = false;
    for (const o of s.E) {
      if (o === e || o.hp <= 0 || !o.act || !isBlow(MOVES[o.act.move])) continue;
      const gap = weight === 'lourd' && MOVES[o.act.move].weight === 'lourd' ? RULES.apartHeavy : RULES.apart;
      if (Math.abs(o.act.land - land) < gap - 1e-9) { land = o.act.land + gap; again = true; }
    }
  }
  return land;
}

/** what a blow does to its target as things stand at `at`: the numbers shared by the blow itself and by its preview */
function weigh(s: State, f: Fighter, m: MoveDef, g: Fighter, at: number, hold: Hold | null): { res: HitResult; dmg: number; gauge: number; crit: boolean; warded: boolean } {
  const down = g.broken > at + 1e-9, open = g.open > at + 1e-9, h = down ? null : hold;
  if (h?.k === 'esquive' && !m.undodge) return { res: 'esquive', dmg: 0, gauge: 0, crit: false, warded: false };
  if (h?.k === 'garde' && !m.pierce && g.side === 'P' && m.weight === 'lourd' && at - h.since <= RULES.parry + 1e-9) return { res: 'parade', dmg: 0, gauge: 0, crit: false, warded: false };
  let dmg = m.dmg * power(s, f), gauge = m.gauge * f.def.brk, res: HitResult = 'touche';
  if (m.topple && !down && gaugeOf(s, g, at) >= RULES.gauge / 2) { dmg *= m.topple; gauge *= m.topple; }
  if (m.bash && f.ward > at) { dmg *= m.bash; gauge *= m.bash; }
  if (h?.k === 'garde' && !m.pierce) { res = 'garde'; dmg *= 1 - g.def.cut * (m.weight === 'lourd' ? RULES.guardHeavy : 1); gauge *= RULES.guardGauge[m.weight]; }
  const warded = g.ward > at + 1e-9 && !m.pierce;
  if (warded) { dmg *= 1 - RULES.ward; gauge *= 1 - RULES.ward; }
  const crit = (down || open) && res === 'touche';
  if (crit) { dmg *= RULES.crit * (m.exploit ?? 1); gauge *= RULES.crit; }
  return { res, dmg: Math.round(dmg), gauge: down ? 0 : gauge, crit, warded };
}

function strike(s: State, f: Fighter, act: Act, g: Fighter): void {
  const m = MOVES[act.move], w = weigh(s, f, m, g, s.t, g.hold), t = s.t;
  cool(s, g);
  const gain = w.res === 'touche' ? Math.min(RULES.paMax - f.pa, (m.gain ?? 0) + (w.crit ? RULES.critGain : 0)) : 0;
  f.pa += gain;
  g.hp = Math.max(0, g.hp - w.dmg);
  if (f.side === 'P' && f.i === s.front && w.res === 'touche') s.hitAt = t;
  const after = g.gauge + w.gauge;
  say(s, { type: 'blow', side: f.side, i: f.i, tgt: g.i, move: act.move, res: w.res, dmg: w.dmg, crit: w.crit, gain, warded: w.warded, gauge: Math.min(RULES.gauge, after) });
  // the guard or the dodge has met its blow: the hand is back at once
  if (g.hold) { g.hold = null; if (g.broken <= t) g.free = t; }
  if (w.res === 'esquive') { f.open = Math.max(f.open, t + RULES.dodgeOpen); say(s, { type: 'state', side: f.side, i: f.i, what: 'open', until: f.open }); return; }
  if (w.res === 'parade') { s.parries++; f.open = Math.max(f.open, t + RULES.parryOpen); f.free = Math.max(f.free, t + RULES.parryStun); say(s, { type: 'state', side: f.side, i: f.i, what: 'open', until: f.open }); return; }
  if (g.hp <= 0) { g.act = null; g.waits = false; say(s, { type: 'ko', side: g.side, i: g.i }); return; }
  if (g.broken > t) return;
  g.gauge = after;
  if (after >= RULES.gauge - 1e-9) {
    s.breaks += g.side === 'E' ? 1 : 0;
    g.gauge = 0; g.broken = t + RULES.broken; g.act = null; g.hold = null; g.waits = false; g.haste = false; g.free = g.broken;
    say(s, { type: 'state', side: g.side, i: g.i, what: 'break', until: g.broken });
    return;
  }
  if (w.res !== 'touche') return;
  if (m.open) { g.open = Math.max(g.open, t + m.open); say(s, { type: 'state', side: g.side, i: g.i, what: 'open', until: g.open }); }
  if (m.cut && g.act && MOVES[g.act.move].weight === 'lourd') { say(s, { type: 'state', side: g.side, i: g.i, what: 'cut', until: t }); g.act = null; g.free = Math.max(g.free, t + 2 * RULES.breath); }
  if (m.daze) {
    g.open = Math.max(g.open, t + m.daze);
    if (g.act) { const a = g.act; g.act = null; g.act = { ...a, land: g.side === 'E' ? spaced(s, g, a.land + m.daze, MOVES[a.move].weight) : a.land + m.daze }; } else g.free = Math.max(g.free, t + m.daze);
    say(s, { type: 'state', side: g.side, i: g.i, what: 'daze', until: t + m.daze });
  }
}

/** an action lands: its price is paid now (one cut or let go costs nothing), a ward rises, a blow strikes */
function land(s: State, f: Fighter): void {
  const act = f.act!, m = MOVES[act.move];
  f.act = null; f.pa = Math.max(0, f.pa - m.cost);
  if (f.side === 'E') f.free = s.t + RULES.breath; else if (f.i === s.front) f.free = s.t; else f.bench = s.t;
  if (m.ward) { f.ward = s.t + m.ward; say(s, { type: 'state', side: f.side, i: f.i, what: 'ward', until: f.ward }); return; }
  if (f.side === 'E') { strike(s, f, act, front(s)); return; }
  if (m.all) { for (const e of alive(s.E)) strike(s, f, act, e); return; }
  const g = s.E[act.tgt]?.hp > 0 ? s.E[act.tgt] : alive(s.E)[0];
  if (g) strike(s, f, act, g);
}

/** the move an opponent means to play next: its habit's, as soon as it has the points */
export const intends = (e: Fighter): string => { const h = (e.def as FoeDef).habit; return h[e.habit % h.length]; };
/** an opponent's hand: protect itself from a heavy or dear blow it sees coming, by its style; else its habit, or a stray move */
function foeTurn(s: State, e: Fighter): void {
  const d = e.def as FoeDef, p = front(s), a = p.act, m = a && MOVES[a.move];
  e.hold = null;
  if (a && m && isBlow(m) && (m.all || a.tgt === e.i) && (m.weight === 'lourd' || m.cost > 0) && a.land - s.t <= RULES.sight && !(m.pierce && d.dodge === 0)) {
    const x = rnd(s), k: Hold['k'] | null = x < d.dodge && e.pa >= RULES.dodgeCost && !m.undodge ? 'esquive' : x >= d.dodge && x < d.dodge + d.guard && e.pa >= RULES.guardCost ? 'garde' : null;
    if (k) {
      e.pa -= k === 'garde' ? RULES.guardCost : RULES.dodgeCost;
      e.hold = { k, since: s.t }; e.free = a.land + 0.1;
      say(s, { type: 'hold', side: 'E', i: e.i, k });
      s.stop = { kind: 'reaction', foe: e.i };
      return;
    }
  }
  let k = intends(e);
  if (MOVES[k].cost > e.pa) k = 'attaque'; else e.habit++;
  if (rnd(s) < d.stray) { const L = ['attaque', 'elan', ...d.kit].filter((x) => MOVES[x].cost <= e.pa); k = L[Math.floor(rnd(s) * L.length)]; }
  const mv = MOVES[k], at = s.t + mv.prep * slow(s, e);
  e.act = { move: k, start: s.t, land: isBlow(mv) ? spaced(s, e, at, mv.weight) : at, tgt: s.front };
  say(s, { type: 'prepare', side: 'E', i: e.i, move: k, land: e.act.land, tgt: s.front });
  if (p.waits) { p.waits = false; p.free = s.t; return; }
  if (isBlow(mv) && p.act && p.broken <= s.t && e.act.land < p.act.land - 1e-9) s.stop = { kind: 'menace', foe: e.i };
}

function enter(s: State, to: number, how: 'frappe' | 'garde' | 'place' | 'ko'): void {
  const from = s.front, p = s.P[from], n = s.P[to];
  cool(s, p); cool(s, n);
  if (p.act) { say(s, { type: 'drop', side: 'P', i: from, move: p.act.move }); p.act = null; }
  p.hold = null; p.waits = false; p.haste = false; p.bench = s.t;
  s.front = to; n.hold = null; n.waits = false; n.haste = how === 'frappe';
  if (how !== 'ko' || !n.act) n.free = how === 'frappe' ? s.t : s.t + RULES.relay;
  say(s, { type: 'switch', from, to, how });
  if (how === 'garde') { n.hold = { k: 'garde', since: s.t }; say(s, { type: 'hold', side: 'P', i: to, k: 'garde', free: true }); }
}

/** play on to the player's next choice or to the end */
export function advance(s: State): State {
  for (let n = 0; n < 5000; n++) {
    snap(s);
    if (s.stop || s.over) return s;
    if (!s.E.some((e) => e.hp > 0)) { s.over = 1; say(s, { type: 'end', win: true }); return s; }
    if (front(s).hp <= 0) {
      const next = alive(s.P).sort((a, b) => Number(!!a.act) - Number(!!b.act) || b.hp - a.hp)[0];
      if (!next) { s.over = -1; say(s, { type: 'end', win: false }); return s; }
      enter(s, next.i, 'ko'); continue;
    }
    const p = front(s);
    // nothing left to guard against: the hand comes back
    if (p.hold && !threats(s).length) { p.hold = null; p.free = s.t; }
    let at = Infinity, who: Fighter | null = null;
    const see = (f: Fighter, T: number): void => { if (T < at - 1e-9) { at = T; who = f; } };
    see(p, p.act ? p.act.land : p.hold || p.waits ? Infinity : p.free);
    for (const a of s.P) if (a !== p && a.hp > 0 && a.act) see(a, a.act.land);
    for (const e of s.E) if (e.hp > 0) see(e, e.act ? e.act.land : e.free);
    const f = who as Fighter | null;
    if (!f) { p.waits = false; p.free = s.t; continue; }
    s.t = Math.max(s.t, at);
    for (const a of s.P) if (a !== p && a.hp > 0 && !a.act) while (s.t - a.bench >= RULES.bench) { a.bench += RULES.bench; a.pa = Math.min(RULES.paMax, a.pa + 1); }
    if (f.act) land(s, f);
    else if (f.side === 'P') s.stop = { kind: 'main', foe: -1 };
    else foeTurn(s, f);
  }
  throw new Error('tactical fight: no end in sight');
}

/** the switch's effect at this moment (the button says it): it enters striking after a blow that landed, on guard when a blow is near, else it takes the place */
export function relayEffect(s: State): 'frappe' | 'garde' | 'place' {
  if (s.stop?.kind === 'main' && s.t - s.hitAt < 1e-6) return 'frappe';
  const T = threats(s)[0];
  return T && T.act!.land - s.t <= RULES.relayGuard + 1e-9 ? 'garde' : 'place';
}

/** why a choice cannot be made now, or null */
export type Refusal = 'arret' | 'pa' | 'rien' | 'attente' | 'ko' | 'occupe' | 'cible' | 'annonce' | 'seul';
export function refusal(s: State, c: Choice): Refusal | null {
  const p = front(s), kind = s.stop?.kind;
  if (!kind || s.over) return 'arret';
  if (c.k === 'continuer') return kind === 'main' ? 'arret' : null;
  if (c.k === 'attendre') return kind !== 'main' ? 'arret' : threats(s).length ? 'annonce' : null;
  if (c.k === 'relais' || c.k === 'appel') {
    const a = s.P[c.to];
    if (!a || c.to === s.front) return 'seul';
    if (a.hp <= 0) return 'ko';
    if (a.act) return 'occupe';
    if (c.k === 'relais') return s.t < s.relayAt - 1e-9 ? 'attente' : costOf(s, c) > p.pa ? 'pa' : null;
    if (kind === 'reaction') return 'arret';
    const mv = a.def.call; if (!mv) return 'seul';
    if (MOVES[mv].cost > a.pa) return 'pa';
    return s.E[c.tgt]?.hp > 0 ? null : 'cible';
  }
  if (c.k === 'coup') {
    if (kind === 'menace') return 'arret';
    const m = MOVES[c.move];
    if (!m || !(m.rank === 'base' || p.def.kit.includes(c.move))) return 'arret';
    if (!m.ward && !m.all && !(s.E[c.tgt]?.hp > 0)) return 'cible';
    return costOf(s, c) > p.pa ? 'pa' : null;
  }
  if (!threats(s).length) return 'rien';
  return costOf(s, c) > p.pa ? 'pa' : null;
}

/** what the front one can play: the two attacks and its kit */
export const movesOf = (f: Fighter): string[] => ['attaque', 'elan', ...f.def.kit];
/** every choice open now */
export function choices(s: State): Choice[] {
  const out: Choice[] = [], p = front(s), foes = alive(s.E).map((e) => e.i);
  const add = (c: Choice): void => { if (!refusal(s, c)) out.push(c); };
  if (!s.stop) return out;
  add({ k: 'continuer' });
  for (const move of movesOf(p)) { const m = MOVES[move]; if (m.ward || m.all) add({ k: 'coup', move, tgt: foes[0] }); else for (const tgt of foes) add({ k: 'coup', move, tgt }); }
  add({ k: 'garde' }); add({ k: 'esquive' }); add({ k: 'attendre' });
  for (const a of s.P) if (a.i !== s.front) { add({ k: 'relais', to: a.i }); if (a.def.call) for (const tgt of MOVES[a.def.call].all ? foes.slice(0, 1) : foes) add({ k: 'appel', to: a.i, tgt }); }
  return out;
}

/** do one choice; the stop is over, except after a call (the front's hand is still free) or a switch that enters striking (the newcomer has the hand at once) */
export function apply(s: State, c: Choice): State {
  const no = refusal(s, c);
  if (no) throw new Error(`tactical fight: ${JSON.stringify(c)} refused (${no})`);
  const p = front(s), kind = s.stop!.kind, stop = s.stop, key = c.k === 'coup' ? c.move : c.k;
  s.count++; s.tally[key] = (s.tally[key] ?? 0) + 1;
  s.stop = null;
  if (c.k === 'continuer') return s;
  if (c.k === 'appel') {
    const a = s.P[c.to], move = a.def.call!;
    a.act = { move, start: s.t, land: s.t + RULES.callRun + MOVES[move].prep, tgt: c.tgt }; a.bench = s.t;
    say(s, { type: 'prepare', side: 'P', i: a.i, move, land: a.act.land, tgt: c.tgt, call: true });
    s.stop = stop;
    return s;
  }
  if (kind === 'reaction') p.pa -= RULES.changeCost;
  if (c.k === 'relais') {
    const how = kind === 'main' && s.t - s.hitAt < 1e-6 ? 'frappe' : (() => { const T = threats(s)[0]; return T && T.act!.land - s.t <= RULES.relayGuard + 1e-9 ? 'garde' as const : 'place' as const; })();
    enter(s, c.to, how); s.relayAt = s.t + RULES.relayWait; s.hitAt = -9;
    return s;
  }
  if (p.act) { say(s, { type: 'drop', side: 'P', i: p.i, move: p.act.move }); p.act = null; }
  if (c.k === 'attendre') { p.waits = true; p.haste = false; return s; }
  if (c.k === 'coup') {
    const m = MOVES[c.move], haste = p.haste && isBlow(m);
    p.act = { move: c.move, start: s.t, land: s.t + m.prep * (haste ? RULES.relayHaste : 1), tgt: c.tgt }; p.haste = false;
    say(s, { type: 'prepare', side: 'P', i: p.i, move: c.move, land: p.act.land, tgt: c.tgt, haste });
    return s;
  }
  p.pa -= c.k === 'garde' ? RULES.guardCost : RULES.dodgeCost; p.haste = false;
  p.hold = { k: c.k, since: s.t };
  say(s, { type: 'hold', side: 'P', i: p.i, k: c.k });
  return s;
}

/** what the player knows of an opponent's announced blow, by the scouting: its instant and its weight; its name and what answers it; its damage and what usually follows */
export interface Known { foe: number; at: number; start: number; weight: Weight; blow: boolean; move: string | null; guard: boolean | null; dodge: boolean | null; dmg: number | null; next: string | null }
export function known(s: State, e: Fighter): Known | null {
  if (!e.act) return null;
  const m = MOVES[e.act.move], p = front(s);
  return {
    foe: e.i, at: e.act.land, start: e.act.start, weight: m.weight, blow: isBlow(m), move: s.scout >= 1 ? m.id : null,
    guard: s.scout >= 1 ? !m.pierce : null, dodge: s.scout >= 1 ? !m.undodge : null,
    dmg: s.scout >= 2 && isBlow(m) ? weigh(s, e, m, p, e.act.land, null).dmg : null, next: s.scout >= 2 ? intends(e) : null,
  };
}

export interface PreviewHit { tgt: number; dmg: number; gauge: number; crit: boolean; res: HitResult; warded: boolean; breaks: boolean; kills: boolean }
export interface Preview {
  cost: number; gain: number;
  /** when it lands (a guard or a dodge: when it is taken) */
  at: number;
  hits: PreviewHit[];
  /** the opponents' blows that land before it */
  before: Known[];
  /** a guard or a dodge, a newcomer on guard: the blow it meets, whether it is a parry, what gets through (null: not known) */
  meets: { blow: Known; parry: boolean; through: number | null; works: boolean | null } | null;
  /** once this has landed, a guard taken at once would parry this heavy blow */
  parryNext: Known | null;
  how?: 'frappe' | 'garde' | 'place';
}
/** what a choice would do, with what the player knows: how it lands, what it costs, what it lets through first */
export function preview(s: State, c: Choice): Preview {
  const p = front(s), T = threats(s), out: Preview = { cost: costOf(s, c), gain: 0, at: s.t, hits: [], before: [], meets: null, parryNext: null };
  const meet = (who: Fighter, hold: Hold): void => {
    const e = T[0]; if (!e) return;
    const k = known(s, e)!, m = MOVES[e.act!.move], w = weigh(s, e, m, who, e.act!.land, hold);
    const works = hold.k === 'garde' ? k.guard : k.dodge;
    out.meets = { blow: k, parry: works !== false && hold.k === 'garde' && k.weight === 'lourd' && k.at - hold.since <= RULES.parry + 1e-9, through: s.scout >= 2 ? w.dmg : null, works };
  };
  const blow = (f: Fighter, m: MoveDef, at: number, tgt: number): void => {
    for (const g of m.all ? alive(s.E) : [s.E[tgt]]) {
      if (!g || g.hp <= 0) continue;
      const w = weigh(s, f, m, g, at, g.hold && at <= g.free + 1e-9 ? g.hold : null);
      out.hits.push({ tgt: g.i, dmg: w.dmg, gauge: w.gauge, crit: w.crit, res: w.res, warded: w.warded, breaks: g.broken <= at && gaugeOf(s, g, at) + w.gauge >= RULES.gauge - 1e-9, kills: w.dmg >= g.hp });
    }
  };
  if (c.k === 'garde' || c.k === 'esquive') { meet(p, { k: c.k, since: s.t }); return out; }
  if (c.k === 'relais') { out.how = relayEffect(s); out.at = out.how === 'frappe' ? s.t : s.t + RULES.relay; if (out.how === 'garde') meet(s.P[c.to], { k: 'garde', since: s.t }); return out; }
  if (c.k === 'appel') { const a = s.P[c.to], m = MOVES[a.def.call!]; out.cost = m.cost; out.at = s.t + RULES.callRun + m.prep; blow(a, m, out.at, c.tgt); return out; }
  const act = c.k === 'continuer' ? p.act : null, move = c.k === 'coup' ? c.move : act?.move;
  if (!move) return out;
  const m = MOVES[move];
  out.at = act ? act.land : s.t + m.prep * (p.haste && isBlow(m) ? RULES.relayHaste : 1);
  if (act) out.cost = m.cost;
  if (isBlow(m)) blow(p, m, out.at, act ? act.tgt : (c as { tgt: number }).tgt);
  out.gain = out.hits.some((h) => h.res === 'touche') ? Math.min((m.gain ?? 0) + (out.hits.some((h) => h.crit) ? RULES.critGain : 0), RULES.paMax - p.pa + (m.gain ? 0 : m.cost)) : 0;
  out.before = T.filter((e) => e.act!.land < out.at - 1e-9).map((e) => known(s, e)!);
  const next = T.find((e) => e.act!.land >= out.at - 1e-9);
  if (next && MOVES[next.act!.move].weight === 'lourd' && next.act!.land - out.at <= RULES.parry + 1e-9 && known(s, next)!.guard !== false) out.parryNext = known(s, next);
  return out;
}
