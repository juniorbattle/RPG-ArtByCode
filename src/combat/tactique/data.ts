/** The tactical fight's data (the operator's « Ok je trouve cela plutot captivant et prometteur », his entry sheet read back nine of nine, journal Passe TM25; briefs/combat-tactique.md §§ 9 and 10,
 *  briefs/combat-tactique-entree.md, lot E1): the moves and the opponents' habits. Pure, no import. Every skill is one of the game's, under its id and at its price in action points (AUTO_PRICE,
 *  src/combat/autoData.ts); `attaque` is the simple attack, `elan` an opponent's strong plain blow, the four items are the bag's. The damages and the gauges are written at equal statistics
 *  (src/combat/tactique/match.ts brings the fighters' own). The ids of the covers, the weights and the ranks are the mock-up's, in French, which the operator tried: the mock-up
 *  (maquettes/combat-tactique/) plays these same rules and adds its words, its heroes and its trials. */

/** how a blow weighs: a guard and a parry answer both, and a heavy one costs an action to whoever takes it */
export type Weight = 'vif' | 'lourd';
export type Rank = 'base' | 'technique' | 'super' | 'ultime' | 'objet';
/** what a care or an item does, to oneself, to one of the heroes, or to all of them: health given back (a share of the whole, `low` under a third of it), a little at the end of each of
 *  the next exchanges, the gauge emptied by so much, a broken hero on their feet again, points, stronger blows for two exchanges */
export interface Care { who: 'soi' | 'allie' | 'equipe'; hp?: number; low?: number; regen?: number; gauge?: number; raise?: boolean; pa?: number; boost?: number }

export interface MoveDef {
  id: string; rank: Rank;
  /** price and gain in action points */
  cost: number; gain?: number;
  dmg: number; gauge: number; weight: Weight;
  /** goes through a guard; cannot be dodged; an opponent's guard hardly holds it */
  pierce?: boolean; undodge?: boolean; breaker?: boolean;
  /** leaves the target open, for so many blows; erases the blows it means to give; holds it still for the next exchange */
  open?: number; erase?: boolean; stun?: boolean;
  /** more on an open or broken target; more on a gauge at half or more; more under one's own ward */
  exploit?: number; topple?: number; bash?: number;
  /** strikes every opponent */
  all?: boolean;
  /** no blow: a protection, for the whole line or its owner alone (`own`) */
  ward?: boolean; own?: boolean;
  /** no blow either: a care, a boost, an item of the bag */
  care?: Care;
  /** takes this share of its target's whole health, whoever they are: the great blow announced an exchange before */
  crush?: number;
}

/** a move, or a blow of an opponent's */
const M = (d: MoveDef): MoveDef => d;
export const MOVES: Record<string, MoveDef> = Object.fromEntries([
  M({ id: 'attaque', rank: 'base', cost: 0, gain: 1, dmg: 20, gauge: 8, weight: 'vif' }),
  // Ren
  M({ id: 'k_sunder', rank: 'technique', cost: 2, dmg: 24, gauge: 16, weight: 'lourd', open: 2 }),
  M({ id: 'k_feint', rank: 'technique', cost: 3, dmg: 28, gauge: 12, weight: 'vif', pierce: true, erase: true }),
  M({ id: 't3', rank: 'super', cost: 3, dmg: 36, gauge: 30, weight: 'lourd', undodge: true, breaker: true, all: true }),
  M({ id: 't4', rank: 'ultime', cost: 4, dmg: 76, gauge: 20, weight: 'lourd', exploit: 1.45 }),
  // Orla
  M({ id: 'm_shoulder', rank: 'technique', cost: 2, dmg: 16, gauge: 24, weight: 'lourd', open: 2 }),
  M({ id: 'c_topple', rank: 'technique', cost: 2, dmg: 18, gauge: 14, weight: 'lourd', topple: 3 }),
  M({ id: 'b_daze', rank: 'super', cost: 4, dmg: 34, gauge: 30, weight: 'lourd', breaker: true, erase: true, stun: true, open: 2 }),
  // Ilse
  M({ id: 'm_aegis', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true }),
  M({ id: 'c_bash', rank: 'technique', cost: 2, dmg: 18, gauge: 16, weight: 'vif', bash: 2.4 }),
  M({ id: 'm_smite', rank: 'ultime', cost: 4, dmg: 72, gauge: 20, weight: 'lourd', exploit: 1.45 }),
  M({ id: 'k_cry', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'equipe', boost: 0.25 } }),
  // the four cares, open to every hero but in nobody's first kit (in the game they would be bought: the operator, journal Passe TM23): one wound, one's own last chance, everyone's wear, the gauge
  M({ id: 'q_remedy', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.25 } }),
  M({ id: 'c_brink', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'soi', hp: 0.12, low: 0.4 } }),
  M({ id: 'm_prayer', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'equipe', regen: 0.06 } }),
  M({ id: 'n_wind', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.08, gauge: 70 } }),
  // the items of the bag, everyone's: no point to pay, a place to give, one of each for the whole fight, so each turns a moment around
  M({ id: 'baume', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.5 } }),
  M({ id: 'fiole', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', pa: 4 } }),
  M({ id: 'sels', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.2, gauge: 100, raise: true } }),
  M({ id: 'huile', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', boost: 1 } }),
  // the opponents'
  M({ id: 'elan', rank: 'base', cost: 0, dmg: 29, gauge: 18, weight: 'lourd' }),
  M({ id: 'm_cleave', rank: 'super', cost: 3, dmg: 0, crush: 0.7, gauge: 60, weight: 'lourd', undodge: true, breaker: true }),
  M({ id: 'b_crack', rank: 'super', cost: 3, dmg: 40, gauge: 30, weight: 'lourd', pierce: true }),
  M({ id: 'm_hide', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true }),
  M({ id: 't2', rank: 'technique', cost: 2, dmg: 30, gauge: 14, weight: 'lourd', pierce: true }),
  M({ id: 'm_ironfall', rank: 'ultime', cost: 4, dmg: 0, crush: 0.7, gauge: 60, weight: 'lourd', breaker: true }),
  M({ id: 'm_bulwark', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true }),
  M({ id: 'b_rend', rank: 'super', cost: 3, dmg: 36, gauge: 26, weight: 'lourd', pierce: true }),
  // Ren's start kit in the game (lot E1): the Flash cut a plain quick cut, Rampart his own ward, Fervour a boost for himself
  M({ id: 't1', rank: 'technique', cost: 2, dmg: 42, gauge: 12, weight: 'vif' }),
  M({ id: 'd1', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, own: true }),
  M({ id: 's1', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'soi', boost: 0.4 } }),
].map((m) => [m.id, m]));

/** the game's skills written for a hero so far; the others wait for lot E3 (some of them exist above as an opponent's blow only, at an opponent's numbers: never a hero's) */
export const WRITTEN: readonly string[] = ['t1', 't3', 't4', 'd1', 's1', 'k_sunder', 'k_feint', 'k_cry', 'm_shoulder', 'm_aegis', 'm_smite', 'm_prayer', 'c_topple', 'c_bash', 'c_brink', 'q_remedy', 'n_wind', 'b_daze'];

/** a fighter's statistics as the game gives them; a fighter without any (the mock-up's) fights as at equal ones */
export interface Stats { atk: number; def: number; end: number; viv: number }
export interface FighterDef {
  id: string; name: string;
  hp: number;
  /** damage dealt, weight on a gauge, share of a blow its guard stops */
  atk: number; brk: number; cut: number;
  stats?: Stats;
  /** a skill's own strength (its level); the damage it takes (a strap cut) */
  power?: Readonly<Record<string, number>>; taken?: number;
}
export interface HeroDef extends FighterDef { /** what it brings beside the attack */ kit: readonly string[] }

/** an exchange an opponent leads: the order of the places (« P » one of the player's, else its own blow, « a/b » one of the two), what it does meanwhile, a great blow it charges, which
 *  lands in its next one */
export interface Step { seq: readonly string[]; stance?: 'garde' | 'esquive' | 'ward'; charge?: string }
/** an opponent's way of fighting: the exchanges it leads, in this order, round and round; how often it strays from it; whom it goes for; its protection's name; a boss: what it does once half
 *  its health is gone, the exchange its great blow (*) comes in */
export interface Habit { habit: readonly Step[]; /** what it does instead when it fights alone: beside others an exchange holds two blows whoever they are, alone all of them are its own */ solo?: readonly Step[]; stray: number; aim: 'faible' | 'fort' | 'hasard'; veil: string; rage?: readonly Step[]; due?: string }
export interface FoeDef extends FighterDef, Habit {}
export const S = (seq: string, more: Omit<Step, 'seq'> = {}): Step => ({ seq: seq.split(' '), ...more });
/** the habits written so far; the four other rivals, the town's fighters and the events' come with lot E3 */
export const HABITS: Record<string, Habit> = {
  // heavy and slow: two actions before its blow, three while it charges; it breaks a guard it has seen
  rhosk: { stray: 0.2, aim: 'fort', veil: 'm_hide', habit: [S('P P attaque/elan'), S('P P elan/b_crack'), S('P attaque P attaque/b_crack'), S('P P P', { charge: 'm_cleave' }), S('P elan/b_crack P'), S('P P attaque/b_crack', { stance: 'garde' }), S('P attaque/elan attaque P', { stance: 'ward' }), S('P P elan/attaque P')] },
  // quick: her blows come between the player's, often two in a row, on the one who weakens
  vessa: { stray: 0.25, aim: 'faible', veil: 'm_hide', habit: [S('P attaque P P', { stance: 'esquive' }), S('P attaque/elan attaque P'), S('P t2/elan P'), S('P attaque P attaque/t2'), S('P P t2/attaque', { stance: 'esquive' }), S('P elan/t2 attaque'), S('P attaque P elan/attaque')],
    solo: [S('P attaque P P', { stance: 'esquive' }), S('P P attaque/elan attaque'), S('P t2/elan P'), S('P attaque P attaque/t2'), S('P P t2/attaque', { stance: 'esquive' }), S('P elan/t2 attaque P'), S('P attaque P P elan/attaque')] },
  // closed: on guard, then the heaviest blow of all
  marek: { stray: 0.15, aim: 'hasard', veil: 'm_bulwark', habit: [S('P P elan/attaque'), S('P P attaque/b_rend', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P elan/b_rend P'), S('P P', { stance: 'ward' }), S('P attaque/elan P', { stance: 'garde' })],
    solo: [S('P attaque P elan/attaque'), S('P P attaque/b_rend', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P elan/b_rend P attaque'), S('P attaque P', { stance: 'ward' }), S('P attaque/elan attaque P', { stance: 'garde' })] },
};

/** who fights, and what the bag holds (how many of each); `dmg` on the opponents' damage, `brk` on what the heroes' blows weigh on their gauges */
export interface Setup { id: string; dmg: number; brk: number; bag: Readonly<Record<string, number>>; /** health in so many parts of a point (whole points without it) */ grain?: number }
export const ITEMS: readonly string[] = ['baume', 'fiole', 'sels', 'huile'];

/** what the player knows of the opponents: nothing, the two blows each may be, the exact one (the three tiers of src/simulation/v2scout.ts) */
export type Scout = 0 | 1 | 2;
