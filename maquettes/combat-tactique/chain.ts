/** The mock-up's second set of rules, « les enchaînements » (journal Passe TM8, the operator's return on the first one: « le rythme est vraiment hache alors que je veux de la dynamique
 *  et des actions qui amenent a du resultat/consequence »): one stop an exchange; the player gives two actions at once, they are played in one go with the opponents' own blows between
 *  them, in an order known beforehand: the 1st action, the blow that answers it, the 2nd action, the blow that ends the exchange. Nothing is changed once it has left.
 *  Pure and deterministic, for any number of fighters. The state is the first rules' (rules.ts), with the exchange's own fields, so that the page plays both the same way. */
import { FOES, HEROES, MOVES, TRIALS, type FoeDef, type MoveDef, type Scout, type Trial } from './data';
import { RULES, alive, fork as fork0, front, gaugeOf, isBlow, start as start0, type Fighter, type HitResult, type State } from './rules';

export const CHAIN = {
  paStart: 2, guardCost: 1, dodgeCost: 2,
  /** an action right after one that landed, with no blow taken between the two */
  link: 1.25,
  /** a critical hit: on an open fighter (counted in blows) or a broken one */
  crit: 1.5, critGain: 1,
  /** how many blows find it open after a parry, a dodge */
  parryOpen: 2, dodgeOpen: 1,
  /** an opponent on guard; a ward's cut, how many exchanges it lasts */
  foeGuard: 0.4, ward: 0.55, wardFor: 2,
  /** what a guarded quick blow adds to the guard's own gauge */
  guardGauge: 1.6,
  /** one act of the team (a switch or a call), then an exchange without: the next is possible this many exchanges later */
  relayWait: 2,
  /** points an exchange: to the one in front, to those in the reserve */
  breathe: 1, bench: 1,
  /** seconds of the line between two beats: a blow, the second action when nothing stands between, the breath at the end */
  beat: 0.85, quick: 0.5, breath: 0.35,
};
export type Slot = 1 | 2;
/** what an opponent does in an exchange: at most a blow a slot, a stance, or a great blow being charged that lands at the end of the next one */
export interface Step { s1?: string; s2?: string; stance?: 'garde' | 'esquive' | 'ward'; charge?: string }
export interface Plan { s1: string | null; s2: string | null; stance: 'garde' | 'esquive' | 'ward' | null; charge: string | null }
/** what each opponent does, in this order, round and round (it strays from it as in the first rules) */
export const HABITS: Record<string, readonly Step[]> = {
  rhosk: [{ s2: 'attaque' }, { s2: 'elan' }, { s1: 'attaque', s2: 'attaque' }, { charge: 'm_cleave' }, { stance: 'garde', s2: 'attaque' }, { s2: 'b_crack' }, { stance: 'ward', s1: 'attaque', s2: 'attaque' }, { s1: 'elan', s2: 'attaque' }],
  vessa: [{ stance: 'esquive', s2: 'attaque' }, { s1: 'attaque', s2: 'attaque' }, { s2: 't2' }, { stance: 'esquive', s1: 'attaque' }, { s1: 't2' }, { s1: 'attaque', s2: 'elan' }],
  marek: [{ s2: 'elan' }, { stance: 'garde', s2: 'attaque' }, { charge: 'm_ironfall' }, { s1: 'elan' }, { stance: 'ward' }, { stance: 'garde', s1: 'attaque' }],
};
/** what each fighter of the player's brings here (no wind-up: the exchange is the time) */
export const KIT: Record<string, readonly string[]> = { ren: ['k_sunder', 'k_feint', 't3', 't4'], orla: ['m_shoulder', 'c_topple', 'b_daze'], ilse: ['m_aegis', 'c_bash', 'm_smite'] };
/** the moves as these rules read them */
export const CMOVES: Record<string, { open?: number; erase?: boolean; stun?: boolean; dmg?: number; gauge?: number; what: string }> = {
  attaque: { what: 'Rapporte 1 PA si elle touche.' },
  k_sunder: { open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' },
  k_feint: { erase: true, open: 0, dmg: 24, what: 'Traverse la garde et efface le coup qu’il prépare.' },
  t3: { gauge: 40, dmg: 42, what: 'Touche tous les adversaires et remplit leur jauge.' },
  t4: { what: 'Terrible sur un adversaire ouvert ou en rupture.' },
  m_shoulder: { open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' },
  c_topple: { what: 'Trois fois plus fort si sa jauge est à moitié pleine.' },
  b_daze: { erase: true, stun: true, open: 2, what: 'Efface son coup et l’immobilise un échange.' },
  m_aegis: { what: 'Protège cet échange et le suivant.' },
  c_bash: { what: 'Bien plus fort sous une protection.' },
  m_smite: { what: 'Terrible sur un adversaire ouvert ou en rupture.' },
  // the opponents' great blows: never the whole of a fresh fighter's life
  m_cleave: { dmg: 52, what: 'Ne s’esquive pas.' }, b_crack: { dmg: 40, what: 'Traverse la garde.' }, t2: { dmg: 30, what: 'Traverse la garde.' }, m_ironfall: { dmg: 58, what: 'Le plus lourd de tous.' },
};
/** a move with these rules' own numbers over the first ones' (its name, its price and its nature stay) */
export const mv = (id: string): MoveDef => { const x = CMOVES[id], m = MOVES[id]; return x && (x.dmg !== undefined || x.gauge !== undefined) ? { ...m, dmg: x.dmg ?? m.dmg, gauge: x.gauge ?? m.gauge } : m; };
const UNKNOWN = '?';
MOVES[UNKNOWN] ??= { id: UNKNOWN, name: 'Gros coup', rank: 'super', prep: 4.2, cost: 3, dmg: 55, gauge: 28, weight: 'lourd', what: '' };
export const TUNE: Record<Trial['id'], { hp: number; dmg: number }> = { duel: { hp: 2.2, dmg: 3.6 }, equipe: { hp: 1.3, dmg: 4.5 } };

export type Action = { k: 'coup'; move: string; tgt: number } | { k: 'garde' } | { k: 'esquive' } | { k: 'relais'; to: number } | { k: 'appel'; to: number; tgt: number };
export type Pair = readonly [Action, Action | null];
export interface Chain extends State {
  round: number;
  plans: Plan[];
  /** a great blow charged, by opponent; blows left on an open fighter; exchanges left broken, warded, by fighter key */
  charged: Array<string | null>;
  left: Record<string, { open: number; broken: number; ward: number }>;
  /** the round from which the team can act again */
  relayRound: number;
  /** opponents held still for the next exchange */
  still: number[];
}
const key = (f: Fighter): string => `${f.side}${f.i}`;
export const left = (s: Chain, f: Fighter): { open: number; broken: number; ward: number } => s.left[key(f)];
const FAR = 1e9;
/** the page reads instants (rules.ts): a count above zero is « until further notice » */
const mark = (s: Chain, f: Fighter): void => { const l = left(s, f); f.open = l.open > 0 ? FAR : 0; f.broken = l.broken > 0 ? FAR : 0; f.ward = l.ward > 0 ? FAR : 0; };

const rnd = (s: State): number => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; let x = s.r; x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const say = (s: State, e: Record<string, unknown>): void => { const ev = { t: s.t, ...e } as never; s.log?.push(ev); s.trace?.push(ev); };
export const fork = (s: Chain, r?: number): Chain => ({ ...(fork0(s, r) as Chain), plans: s.plans.map((p) => ({ ...p })), charged: [...s.charged], still: [...s.still], left: Object.fromEntries(Object.entries(s.left).map(([k, v]) => [k, { ...v }])) });
const snap = (s: Chain): void => { s.trace?.push({ t: s.t, type: 'snap', s: fork(s) }); };

export function start(trial: Trial | Trial['id'], seed: number, scout: Scout = 1): Chain {
  const s = start0(trial, seed, scout) as Chain, T = TUNE[s.trial.id];
  s.round = 0; s.relayRound = 0; s.still = []; s.charged = s.E.map(() => null); s.left = {};
  for (const f of [...s.P, ...s.E]) { f.def = f.side === 'P' ? HEROES[f.def.id] : FOES[f.def.id]; s.left[key(f)] = { open: 0, broken: 0, ward: 0 }; f.pa = f.side === 'P' ? CHAIN.paStart : 0; }
  for (const e of s.E) { e.max = e.hp = Math.round(e.def.hp * T.hp); }
  s.plans = []; plan(s); snap(s); s.stop = { kind: 'main', foe: -1 };
  return s;
}

/** the opponents' next exchange: a blow a slot at most and never two heavy ones, so that it reads at a glance; one whose place is taken keeps its idea and guards or watches */
function plan(s: Chain): void {
  const n = s.E.length, taken: Record<Slot, boolean> = { 1: false, 2: false }; let heavy = false;
  s.plans = s.E.map(() => ({ s1: null, s2: null, stance: null, charge: null }));
  const put = (i: number, at: Slot, move: string): boolean => {
    const big = MOVES[move].weight === 'lourd';
    if (taken[at] || (big && heavy)) return false;
    taken[at] = true; heavy ||= big; s.plans[i][at === 1 ? 's1' : 's2'] = move; return true;
  };
  const up = s.E.filter((e) => e.hp > 0 && left(s, e).broken <= 0);
  for (const e of up) { const c = s.charged[e.i]; if (c) { put(e.i, 2, c); s.charged[e.i] = null; } }
  for (let k = 0; k < n; k++) {
    const e = s.E[(s.round + k) % n], P = s.plans[e.i], d = e.def as FoeDef;
    if (!up.includes(e) || P.s2) continue;
    const H = HABITS[d.id]; let st = H[e.habit % H.length]; if (rnd(s) < d.stray) st = H[Math.floor(rnd(s) * H.length)]; else e.habit++;
    if (st.charge && !heavy && !s.charged.some(Boolean)) { P.charge = st.charge; s.charged[e.i] = st.charge; continue; }
    P.stance = st.stance ?? null;
    let any = false;
    for (const [at, mv] of [[1, st.s1], [2, st.s2]] as Array<[Slot, string | undefined]>) if (mv) any = put(e.i, at, mv) || put(e.i, at === 1 ? 2 : 1, mv) || any;
    if (!any && !P.stance && rnd(s) < 0.5) P.stance = d.dodge > 0 ? 'esquive' : 'garde';
  }
  for (const e of s.E) {
    const P = s.plans[e.i], mv = P.s1 ?? P.s2 ?? P.charge;
    if (P.stance === 'ward') { left(s, e).ward = CHAIN.wardFor; mark(s, e); say(s, { type: 'state', side: 'E', i: e.i, what: 'ward', until: FAR, move: e.def.id === 'marek' ? 'm_bulwark' : 'm_hide' }); }
    e.hold = P.stance === 'garde' || P.stance === 'esquive' ? { k: P.stance, since: s.t } : null;
    e.act = mv && !e.hold ? { move: mv, start: s.t, land: s.t + 60, tgt: s.front } : null;
  }
}

/** what a blow does as things stand (the blow itself and its preview share it) */
function weigh(s: Chain, f: Fighter, m: MoveDef, g: Fighter, linked: boolean): { res: HitResult; dmg: number; gauge: number; crit: boolean; warded: boolean } {
  const L = left(s, g), down = L.broken > 0, h = down ? null : g.hold;
  if (h?.k === 'esquive' && !m.undodge) return { res: 'esquive', dmg: 0, gauge: 0, crit: false, warded: false };
  if (h?.k === 'garde' && g.side === 'P' && !m.pierce && m.weight === 'lourd') return { res: 'parade', dmg: 0, gauge: 0, crit: false, warded: false };
  let dmg = m.dmg * f.def.atk * (f.side === 'E' ? TUNE[s.trial.id].dmg : 1), gauge = m.gauge * f.def.brk, res: HitResult = 'touche';
  if (m.topple && !down && gaugeOf(s, g) >= RULES.gauge / 2) { dmg *= m.topple; gauge *= m.topple; }
  if (m.bash && left(s, f).ward > 0) { dmg *= m.bash; gauge *= m.bash; }
  if (h?.k === 'garde' && !m.pierce) { res = 'garde'; dmg *= g.side === 'P' ? 1 - g.def.cut : m.breaker ? 0.75 : CHAIN.foeGuard; gauge *= g.side === 'P' ? CHAIN.guardGauge : 1.2; }
  const warded = L.ward > 0 && !m.pierce;
  if (warded) { dmg *= 1 - CHAIN.ward; gauge *= 1 - CHAIN.ward; }
  if (linked) { dmg *= CHAIN.link; gauge *= CHAIN.link; }
  const crit = (down || L.open > 0) && res === 'touche';
  if (crit) { dmg *= CHAIN.crit * (m.exploit ?? 1); gauge *= CHAIN.crit; }
  return { res, dmg: Math.round(dmg), gauge: down ? 0 : gauge, crit, warded };
}

/** what an exchange has seen so far: the player's last action landed, on whom; a blow taken since; the rest of the player's exchange lost; an opponent's blow stood between */
interface Run { hit: boolean; struck: boolean; cut: boolean; tgt?: number; gap?: boolean }
const fresh = (): Run => ({ hit: false, struck: false, cut: false });

function erase(s: Chain, g: Fighter): void {
  const P = s.plans[g.i]; if (g.side !== 'E' || !(P.s1 || P.s2 || P.charge)) return;
  P.s1 = P.s2 = P.charge = null; s.charged[g.i] = null; g.act = null; say(s, { type: 'state', side: 'E', i: g.i, what: 'cut', until: s.t });
}
function strike(s: Chain, f: Fighter, move: string, g: Fighter, run: Run, linked: boolean): void {
  const m = mv(move), x = CMOVES[move], w = weigh(s, f, m, g, linked), L = left(s, g);
  g.gauge = gaugeOf(s, g); g.gaugeAt = s.t;
  const gain = w.res === 'touche' && f.side === 'P' ? Math.min(RULES.paMax - f.pa, (m.gain ?? 0) + (w.crit ? CHAIN.critGain : 0)) : 0;
  f.pa += gain; g.hp = Math.max(0, g.hp - w.dmg);
  if (w.crit && L.broken <= 0) { L.open--; mark(s, g); }
  if (f.side === 'P' && w.res === 'touche') run.hit = true;
  say(s, { type: 'blow', side: f.side, i: f.i, tgt: g.i, move, res: w.res, dmg: w.dmg, crit: w.crit, gain, warded: w.warded, gauge: Math.min(RULES.gauge, g.gauge + w.gauge), linked });
  const opens = (who: Fighter, n: number): void => { const l = left(s, who); if (l.open < n) { l.open = n; mark(s, who); say(s, { type: 'state', side: who.side, i: who.i, what: 'open', until: FAR }); } };
  if (w.res === 'esquive') { if (g.side === 'P') { g.hold = null; opens(f, CHAIN.dodgeOpen); } else g.hold = null; return; }
  if (w.res === 'parade') { g.hold = null; s.parries++; opens(f, CHAIN.parryOpen); return; }
  if (g.side === 'P') {
    g.hold = null;
    if (w.res === 'touche') { run.struck = true; if (m.weight === 'lourd') run.cut = true; }
  }
  if (g.hp <= 0) { g.act = null; g.hold = null; if (g.side === 'E') { s.plans[g.i] = { s1: null, s2: null, stance: null, charge: null }; s.charged[g.i] = null; } say(s, { type: 'ko', side: g.side, i: g.i }); return; }
  if (L.broken > 0) return;
  g.gauge += w.gauge;
  if (g.gauge >= RULES.gauge - 1e-9) {
    g.gauge = 0; L.broken = 2; L.open = 0; g.hold = null; if (g.side === 'E') { s.breaks++; erase(s, g); } g.act = null; if (g.side === 'P') run.cut = false; // the break itself forbids what follows, but a relay
    mark(s, g); say(s, { type: 'state', side: g.side, i: g.i, what: 'break', until: FAR }); return;
  }
  if (w.res !== 'touche') return;
  if (x?.erase) erase(s, g);
  if (x?.stun) { s.charged[g.i] = null; L.broken = 0; s.plans[g.i].stance = null; g.hold = null; s.still.push(g.i); }
  if (x?.open) opens(g, x.open);
}

function enter(s: Chain, to: number, how: 'frappe' | 'garde' | 'place' | 'ko'): void {
  const from = s.front, p = s.P[from], n = s.P[to];
  p.gauge = gaugeOf(s, p); p.gaugeAt = s.t; p.act = null; p.hold = null; n.gauge = gaugeOf(s, n); n.gaugeAt = s.t; n.act = null; n.hold = null; s.front = to;
  say(s, { type: 'switch', from, to, how });
}

export type Refusal = 'arret' | 'pa' | 'rien' | 'attente' | 'ko' | 'occupe' | 'cible' | 'seul' | 'rupture' | 'deja';
/** what the points and the place in front are once the first action is given (the plan is known, so is what it will do): a fork played up to there */
export function after(s: Chain, first: Action | null): Chain { if (!first) return s; const f = fork(s); f.trace = null; half(f, first); return f; }
/** why this action cannot be the exchange's first or, once `first` is given, its second (`f` = after(s, first)) */
export function refusal(s: Chain, a: Action, first: Action | null = null, f: Chain = after(s, first)): Refusal | null {
  if (!s.stop || s.over) return 'arret';
  const p = front(f);
  if (a.k === 'relais' || a.k === 'appel') {
    const m = f.P[a.to]; if (!m || a.to === f.front) return 'seul'; if (m.hp <= 0) return 'ko';
    if (s.round < s.relayRound || first?.k === 'relais' || first?.k === 'appel') return 'attente';
    if (a.k === 'relais') return null;
    if (left(f, p).broken > 0) return 'rupture';
    return MOVES[m.def.call!].cost > m.pa ? 'pa' : f.E[a.tgt]?.hp > 0 || !alive(f.E).length ? null : 'cible';
  }
  if (left(f, p).broken > 0) return 'rupture';
  if (a.k === 'coup') {
    const m = MOVES[a.move]; if (!movesOf(p).includes(a.move)) return 'arret';
    if (first?.k === 'coup' && first.move === a.move && m.rank !== 'base') return 'deja';
    if (isBlow(m) && !m.all && !(f.E[a.tgt]?.hp > 0) && alive(f.E).length) return 'cible';
    return m.cost > p.pa ? 'pa' : null;
  }
  // a guard or a dodge with no blow behind it is refused: it would do nothing
  const at: 's1' | 's2' = first ? 's2' : 's1'; if (!f.plans.some((q, i) => q[at] && f.E[i].hp > 0)) return 'rien';
  return (a.k === 'garde' ? CHAIN.guardCost : CHAIN.dodgeCost) > p.pa ? 'pa' : null;
}
export const movesOf = (f: Fighter): string[] => ['attaque', ...KIT[f.def.id]];
/** every action open as the first one, or as the second after `first` */
export function actions(s: Chain, first: Action | null = null): Action[] {
  const f = after(s, first), out: Action[] = [], foes = alive(f.E).map((e) => e.i), add = (a: Action): void => { if (!refusal(s, a, first, f)) out.push(a); };
  const p = front(f);
  for (const move of movesOf(p)) { const m = MOVES[move]; if (!isBlow(m) || m.all) add({ k: 'coup', move, tgt: foes[0] ?? 0 }); else for (const tgt of foes) add({ k: 'coup', move, tgt }); }
  add({ k: 'garde' }); add({ k: 'esquive' });
  for (const a of f.P) if (a.i !== f.front) { add({ k: 'relais', to: a.i }); for (const tgt of foes) add({ k: 'appel', to: a.i, tgt }); }
  return out;
}
/** every pair of actions open now; the first alone when nothing can follow it */
export function pairs(s: Chain): Pair[] { return actions(s).flatMap((a) => { const L = actions(s, a); return L.length ? L.map((b): Pair => [a, b]) : [[a, null] as Pair]; }); }

/** one action of the player's at this instant */
function act(s: Chain, a: Action, at: Slot, run: Run): void {
  const p = front(s), linked = run.hit && !run.struck;
  if (a.k === 'garde' || a.k === 'esquive') { p.pa -= a.k === 'garde' ? CHAIN.guardCost : CHAIN.dodgeCost; p.hold = { k: a.k, since: s.t }; say(s, { type: 'hold', side: 'P', i: p.i, k: a.k }); return; }
  if (a.k === 'relais') {
    const comes = s.plans.some((q, i) => q[at === 1 ? 's1' : 's2'] && s.E[i].hp > 0), hits = linked && alive(s.E).length > 0;
    enter(s, a.to, hits ? 'frappe' : comes ? 'garde' : 'place'); s.relayRound = s.round + CHAIN.relayWait;
    const n = front(s);
    if (hits) { const g = s.E[run.tgt ?? 0]?.hp > 0 ? s.E[run.tgt ?? 0] : alive(s.E)[0]; strike(s, n, 'attaque', g, run, true); }
    else if (comes) { n.hold = { k: 'garde', since: s.t }; say(s, { type: 'hold', side: 'P', i: n.i, k: 'garde', free: true }); }
    return;
  }
  if (a.k === 'appel') s.relayRound = s.round + CHAIN.relayWait;
  const f = a.k === 'appel' ? s.P[a.to] : p, move = a.k === 'appel' ? f.def.call! : a.move, m = MOVES[move];
  f.act = null; f.pa -= m.cost;
  if (m.ward) { left(s, f).ward = CHAIN.wardFor; mark(s, f); say(s, { type: 'state', side: 'P', i: f.i, what: 'ward', until: FAR }); return; }
  const L = m.all ? alive(s.E) : [s.E[a.tgt]?.hp > 0 ? s.E[a.tgt] : alive(s.E)[0]].filter(Boolean);
  run.tgt = L[0]?.i; run.hit = false; run.struck = false;
  for (const g of L) strike(s, f, move, g, run, linked);
}
/** the opponent's blow of a slot */
function answer(s: Chain, at: Slot, run: Run): void {
  const k = at === 1 ? 's1' : 's2', i = s.plans.findIndex((q, j) => q[k] && s.E[j].hp > 0); if (i < 0) return;
  const e = s.E[i], move = s.plans[i][k]!; s.plans[i][k] = null;
  e.act = null; if (e.hold) e.hold = null;
  strike(s, e, move, front(s), run, false);
  const next = s.plans[i].s2; if (next && e.hp > 0) e.act = { move: next, start: s.t, land: s.t + 60, tgt: s.front };
}
const has = (s: Chain, at: Slot): boolean => s.plans.some((q, i) => q[at === 1 ? 's1' : 's2'] && s.E[i].hp > 0);
/** the run-up told before a beat: who prepares what, landing when */
function ready(s: Chain, f: Fighter, move: string, land: number, tgt: number, call = false): void { f.act = { move, start: s.t, land, tgt }; say(s, { type: 'prepare', side: f.side, i: f.i, move, land, tgt, call }); snap(s); }

/** the player's half of a slot, then the opponents' */
function beat(s: Chain, a: Action | null, at: Slot, run: Run): void {
  s.trace?.push({ t: s.t, type: 'beat', at, side: 'P' } as never);
  const gone = run.cut || left(s, front(s)).broken > 0 && a?.k !== 'relais';
  if (a && gone) { say(s, { type: 'lost', side: 'P', i: s.front, at }); }
  else if (a) {
    const T = s.t + (at === 2 && !run.gap ? CHAIN.quick : CHAIN.beat);
    if (a.k === 'coup') ready(s, front(s), a.move, T, a.tgt); else if (a.k === 'appel') ready(s, s.P[a.to], s.P[a.to].def.call!, T, a.tgt, true);
    s.t = a.k === 'coup' || a.k === 'appel' ? T : s.t + 0.15;
    act(s, a, at, run); snap(s);
  }
  if (!alive(s.E).length) return;
  run.gap = has(s, at);
  if (run.gap) {
    s.trace?.push({ t: s.t, type: 'beat', at, side: 'E' } as never);
    const k = at === 1 ? 's1' : 's2', i = s.plans.findIndex((q, j) => q[k] && s.E[j].hp > 0), e = s.E[i];
    ready(s, e, s.plans[i][k]!, s.t + CHAIN.beat, s.front); s.t += CHAIN.beat; answer(s, at, run); snap(s);
    if (front(s).hp <= 0) { const n = alive(s.P).sort((x, y) => y.hp - x.hp)[0]; if (n) { s.t += 0.2; enter(s, n.i, 'ko'); run.cut = true; snap(s); } }
  }
}
/** the first slot alone, for what the second action may be */
function half(s: Chain, a: Action): void { const run = fresh(); beat(s, a, 1, run); }

/** play an exchange: its two actions, the answers, then the next one's plans; the stop is back, or the fight is over */
export function play(s: Chain, pair: Pair): Chain {
  if (!s.stop || s.over) throw new Error('chain: no exchange to play');
  const no = refusal(s, pair[0]) ?? (pair[1] ? refusal(s, pair[1], pair[0]) : null); if (no) throw new Error(`chain: ${JSON.stringify(pair)} refused (${no})`);
  s.count++; for (const a of pair) if (a) { const k = a.k === 'coup' ? a.move : a.k; s.tally[k] = (s.tally[k] ?? 0) + 1; }
  return exchange(s, pair);
}
function exchange(s: Chain, pair: readonly [Action | null, Action | null]): Chain {
  s.stop = null; const run = fresh();
  beat(s, pair[0], 1, run);
  if (alive(s.E).length && front(s).hp > 0) beat(s, pair[1], 2, run);
  s.t += CHAIN.breath; s.round++;
  if (!alive(s.E).length) { s.over = 1; say(s, { type: 'end', win: true }); snap(s); return s; }
  if (!alive(s.P).length) { s.over = -1; say(s, { type: 'end', win: false }); snap(s); return s; }
  for (const f of [...s.P, ...s.E]) { const L = left(s, f); if (f.side === 'P') f.hold = null; f.act = null; if (L.broken > 0) L.broken--; if (L.ward > 0) L.ward--; mark(s, f); if (f.side === 'P' && f.hp > 0) f.pa = Math.min(RULES.paMax, f.pa + (f.i === s.front ? CHAIN.breathe : CHAIN.bench)); }
  const held = s.still.map((i) => s.E[i]).filter((e) => e.hp > 0); s.still = [];
  for (const e of held) left(s, e).broken = Math.max(left(s, e).broken, 1);
  plan(s);
  for (const e of held) { left(s, e).broken = 0; mark(s, e); }
  snap(s);
  // broken, with nobody to take the place: the opponents play an exchange alone
  s.stop = { kind: 'main', foe: -1 };
  if (left(s, front(s)).broken > 0 && !actions(s).length) return exchange(s, [null, null]);
  return s;
}

/** what the player knows of a move being prepared: its name from « observés », its damage once well known */
export interface Seen { move: string | null; heavy: boolean; guard: boolean | null; dodge: boolean | null; dmg: number | null }
export function seen(s: Chain, i: number, move: string): Seen {
  const m = mv(move), big = m.weight === 'lourd', k = s.scout >= 1 || !big;
  return { move: k ? move : null, heavy: big, guard: k ? !m.pierce : null, dodge: k ? !m.undodge : null, dmg: s.scout >= 2 || !big ? weigh(s, s.E[i], m, front(s), false).dmg : null };
}
/** the events an exchange would tell, up to its end (the opponents' next plans left out); with a blow the player does not know, the page says so beside it */
export function foresee(s: Chain, pair: readonly [Action | null, Action | null]): Array<Record<string, unknown> & { type: string; slot: Slot }> {
  const f = fork(s);
  // a great blow the player does not know keeps its secret: neither a guard nor a dodge is ruled out
  if (s.scout < 1) for (const q of f.plans) for (const k of ['s1', 's2'] as const) if (q[k] && MOVES[q[k]!].weight === 'lourd') q[k] = UNKNOWN;
  f.trace = []; f.log = null; const run = fresh();
  beat(f, pair[0], 1, run); if (alive(f.E).length && front(f).hp > 0) beat(f, pair[1], 2, run);
  let slot: Slot = 1; const out: Array<Record<string, unknown> & { type: string; slot: Slot }> = [];
  for (const e of f.trace as unknown as Array<Record<string, unknown> & { type: string }>) { if (e.type === 'beat') slot = e.at as Slot; else if (e.type !== 'snap') out.push({ ...e, slot }); }
  return out;
}
export { alive, front, gaugeOf, TRIALS };
