/** The tactical fight's data (the mock-up of briefs/combat-tactique.md, journal Passes TM7 to TM9): the moves, the fighters, the two trials. Pure, no import: the rules (rules.ts), the page
 *  and the simulated players read it. Every skill is one of the game's, under its French name and its price in action points (tests/tactical-mockup.test.mjs checks both against
 *  src/combat/autoData.ts and the French table); « Attaque » is the game's simple attack, « Coup puissant » an opponent's strong plain blow, the mock-up's own. The damages and the
 *  gauges are the mock-up's, tuned by tools/combat-tactique/maquette.mjs; they are not the game's. */

/** how a blow weighs: a quick one is stopped by a guard, a heavy one is parried by it, and costs an action to whoever takes it */
export type Weight = 'vif' | 'lourd';
export type Rank = 'base' | 'technique' | 'super' | 'ultime';

export interface MoveDef {
  id: string; name: string; rank: Rank;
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
  /** no blow: a protection */
  ward?: boolean;
  /** what it does, in a few words */
  what: string;
}

const M = (d: MoveDef): MoveDef => d;
/** a heavy blow of an opponent the player does not know */
export const UNKNOWN = '?';
export const MOVES: Record<string, MoveDef> = Object.fromEntries([
  M({ id: 'attaque', name: 'Attaque', rank: 'base', cost: 0, gain: 1, dmg: 13, gauge: 8, weight: 'vif', what: 'Rapporte 1 PA si elle touche.' }),
  // Ren
  M({ id: 'k_sunder', name: 'Brèche', rank: 'technique', cost: 2, dmg: 20, gauge: 16, weight: 'lourd', open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' }),
  M({ id: 'k_feint', name: 'Feinte', rank: 'technique', cost: 3, dmg: 24, gauge: 12, weight: 'vif', pierce: true, erase: true, what: 'Traverse la garde et efface les coups qu’il prépare.' }),
  M({ id: 't3', name: 'Tourbillon', rank: 'super', cost: 3, dmg: 42, gauge: 40, weight: 'lourd', undodge: true, breaker: true, all: true, what: 'Touche tous les adversaires et remplit leur jauge.' }),
  M({ id: 't4', name: 'Estoc', rank: 'ultime', cost: 4, dmg: 84, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  // Orla
  M({ id: 'm_shoulder', name: 'Coup d’épaule des docks', rank: 'technique', cost: 2, dmg: 16, gauge: 24, weight: 'lourd', open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' }),
  M({ id: 'c_topple', name: 'Bascule', rank: 'technique', cost: 2, dmg: 18, gauge: 14, weight: 'lourd', topple: 3, what: 'Trois fois plus fort si sa jauge est à moitié pleine.' }),
  M({ id: 'b_daze', name: 'Assommoir', rank: 'super', cost: 4, dmg: 34, gauge: 30, weight: 'lourd', breaker: true, erase: true, stun: true, open: 2, what: 'Efface ses coups et l’immobilise un échange.' }),
  // Ilse
  M({ id: 'm_aegis', name: 'Égide', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Protège cet échange et le suivant.' }),
  M({ id: 'c_bash', name: 'Choc du rempart', rank: 'technique', cost: 2, dmg: 18, gauge: 16, weight: 'vif', bash: 2.4, what: 'Bien plus fort sous une protection.' }),
  M({ id: 'm_smite', name: 'Frappe du Temple', rank: 'ultime', cost: 4, dmg: 78, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  // the opponents'
  M({ id: 'elan', name: 'Coup puissant', rank: 'base', cost: 0, dmg: 29, gauge: 18, weight: 'lourd', what: 'Un gros coup sans détour.' }),
  M({ id: 'm_cleave', name: 'Taille du Nord', rank: 'super', cost: 3, dmg: 52, gauge: 44, weight: 'lourd', undodge: true, breaker: true, what: 'Ne s’esquive pas.' }),
  M({ id: 'b_crack', name: 'Brise-garde', rank: 'super', cost: 3, dmg: 40, gauge: 30, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_hide', name: 'Peau d’ours', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Le protège deux échanges.' }),
  M({ id: 't2', name: 'Fente', rank: 'technique', cost: 2, dmg: 30, gauge: 14, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_ironfall', name: 'Chute de Fer', rank: 'ultime', cost: 4, dmg: 58, gauge: 40, weight: 'lourd', breaker: true, what: 'Le plus lourd de tous.' }),
  M({ id: 'm_bulwark', name: 'Porte de Fer', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Le protège deux échanges.' }),
  M({ id: UNKNOWN, name: 'Gros coup', rank: 'super', cost: 3, dmg: 45, gauge: 28, weight: 'lourd', what: '' }),
].map((m) => [m.id, m]));

export interface FighterDef {
  id: string; name: string;
  hp: number;
  /** damage dealt, weight on a gauge, share of a blow its guard stops */
  atk: number; brk: number; cut: number;
}
export interface HeroDef extends FighterDef {
  /** what it brings beside the attack; what it does when it is called from the reserve */
  kit: readonly string[]; call: string;
}
export const HEROES: Record<string, HeroDef> = {
  ren: { id: 'ren', name: 'Ren', hp: 300, atk: 1, brk: 1, cut: 0.6, kit: ['k_sunder', 'k_feint', 't3', 't4'], call: 'k_feint' },
  orla: { id: 'orla', name: 'Orla', hp: 280, atk: 0.9, brk: 1.5, cut: 0.55, kit: ['m_shoulder', 'c_topple', 'b_daze'], call: 'm_shoulder' },
  ilse: { id: 'ilse', name: 'Ilse', hp: 330, atk: 0.85, brk: 0.9, cut: 0.8, kit: ['m_aegis', 'c_bash', 'm_smite'], call: 'm_smite' },
};

/** an exchange an opponent leads: the order of the places (« P » one of the player's, else its own blow), what it does meanwhile, a great blow it charges, which lands in its next one */
export interface Step { seq: readonly string[]; stance?: 'garde' | 'esquive' | 'ward'; charge?: string }
/** an opponent: its habit (the exchanges it leads, in this order, round and round), how often it strays from it, its protection's name */
export interface FoeDef extends FighterDef { habit: readonly Step[]; stray: number; veil: string }
const S = (seq: string, more: Omit<Step, 'seq'> = {}): Step => ({ seq: seq.split(' '), ...more });
export const FOES: Record<string, FoeDef> = {
  // heavy and slow: two actions before its blow, three while it charges
  rhosk: { id: 'rhosk', name: 'Rhosk', hp: 640, atk: 1, brk: 1, cut: 0.55, stray: 0.2, veil: 'm_hide', habit: [S('P P attaque'), S('P P elan'), S('P attaque P attaque'), S('P P P', { charge: 'm_cleave' }), S('P b_crack P'), S('P P attaque', { stance: 'garde' }), S('P attaque attaque P', { stance: 'ward' }), S('P P elan P')] },
  // quick: her blows come between the player's, often two in a row
  vessa: { id: 'vessa', name: 'Vessa', hp: 420, atk: 0.85, brk: 0.8, cut: 0.5, stray: 0.25, veil: 'm_hide', habit: [S('P attaque P P', { stance: 'esquive' }), S('P attaque attaque P'), S('P t2 P'), S('P attaque P attaque'), S('P P t2', { stance: 'esquive' }), S('P elan attaque'), S('P attaque P elan')] },
  // closed: on guard, then the heaviest blow of all
  marek: { id: 'marek', name: 'Marek', hp: 520, atk: 1, brk: 1.1, cut: 0.7, stray: 0.15, veil: 'm_bulwark', habit: [S('P P elan'), S('P P attaque', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P elan P'), S('P P', { stance: 'ward' }), S('P attaque P', { stance: 'garde' })] },
};

export interface Trial { id: 'duel' | 'equipe'; name: string; heroes: readonly string[]; foes: readonly string[]; /** the opponents' health and damage against the sheet above */ hp: number; dmg: number }
export const TRIALS: Record<Trial['id'], Trial> = {
  duel: { id: 'duel', name: 'Duel', heroes: ['ren'], foes: ['rhosk'], hp: 3.6, dmg: 4.4 },
  equipe: { id: 'equipe', name: '3 contre 3', heroes: ['ren', 'orla', 'ilse'], foes: ['vessa', 'rhosk', 'marek'], hp: 2.1, dmg: 7 },
};

/** what the player knows of the opponents (the scouting, § 2 point 10) */
export type Scout = 0 | 1 | 2;
export const SCOUTS: ReadonlyArray<{ name: string; what: string }> = [
  { name: 'Inconnus', what: 'Leurs gros coups restent sans nom ni dégâts.' },
  { name: 'Observés', what: 'Le nom de leurs coups, et ce qui les arrête.' },
  { name: 'Bien connus', what: 'Leurs dégâts aussi.' },
];
