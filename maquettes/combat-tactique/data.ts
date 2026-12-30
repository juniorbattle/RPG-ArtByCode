/** The tactical fight's data (the mock-up of briefs/combat-tactique.md, journal Passe TM7): the moves, the fighters, the two trials. Pure, no import: the rules (rules.ts),
 *  the page and the simulated players read it. Every skill is one of the game's, under its French name and its price in action points (tests/tactical-mockup.test.mjs checks
 *  both against src/combat/autoData.ts and the French table); « Attaque » is the game's simple attack, « Élan » is the specification's own word (§ 2, point 3): the game has no
 *  such action. The times, damages and gauges are the mock-up's, tuned by tools/combat-tactique/maquette.mjs; they are not the game's. */

/** how a blow weighs: a quick one is stopped by a guard, a heavy one goes half through it and can be parried */
export type Weight = 'vif' | 'lourd';
export type Rank = 'base' | 'technique' | 'super' | 'ultime';

export interface MoveDef {
  id: string; name: string; rank: Rank;
  /** seconds on the line before it lands, price and gain in action points */
  prep: number; cost: number; gain?: number;
  dmg: number; gauge: number; weight: Weight;
  /** goes through a guard; cannot be dodged; its weight on a guard's own gauge */
  pierce?: boolean; undodge?: boolean; breaker?: boolean;
  /** leaves the target open (s); cuts a heavy blow being prepared; holds the target still (s: its blow comes that much later, and it stands open) */
  open?: number; cut?: boolean; daze?: number;
  /** more on an open or broken target; more on a gauge at half or more; more under one's own ward */
  exploit?: number; topple?: number; bash?: number;
  /** strikes every opponent */
  all?: boolean;
  /** no blow: a protection held that long (s) */
  ward?: number;
  /** what it does, in a few words */
  what: string;
}

const M = (d: MoveDef): MoveDef => d;
export const MOVES: Record<string, MoveDef> = Object.fromEntries([
  M({ id: 'attaque', name: 'Attaque', rank: 'base', prep: 1.9, cost: 0, gain: 1, dmg: 13, gauge: 8, weight: 'vif', what: 'Courte et sûre.' }),
  M({ id: 'elan', name: 'Élan', rank: 'base', prep: 3.4, cost: 0, gain: 2, dmg: 29, gauge: 18, weight: 'lourd', what: 'Plus long, plus fort : tu restes à découvert.' }),
  // Ren
  M({ id: 't1', name: 'Taille éclair', rank: 'technique', prep: 1.1, cost: 2, dmg: 30, gauge: 10, weight: 'vif', what: 'La plus rapide.' }),
  M({ id: 'k_sunder', name: 'Brèche', rank: 'technique', prep: 2.3, cost: 2, dmg: 20, gauge: 16, weight: 'lourd', open: 6, what: 'Ouvre l’adversaire 6 s.' }),
  M({ id: 'k_feint', name: 'Feinte', rank: 'technique', prep: 1.6, cost: 3, dmg: 26, gauge: 12, weight: 'vif', pierce: true, cut: true, open: 4, what: 'Traverse la garde et efface le gros coup en préparation.' }),
  M({ id: 't3', name: 'Tourbillon', rank: 'super', prep: 3.6, cost: 3, dmg: 48, gauge: 52, weight: 'lourd', undodge: true, breaker: true, all: true, what: 'Frappe tous les adversaires, remplit leur jauge, ne s’esquive pas.' }),
  M({ id: 't4', name: 'Estoc', rank: 'ultime', prep: 3.9, cost: 4, dmg: 84, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  // Orla
  M({ id: 'm_shoulder', name: 'Coup d’épaule des docks', rank: 'technique', prep: 2.2, cost: 2, dmg: 16, gauge: 24, weight: 'lourd', open: 4, what: 'Ouvre l’adversaire 4 s.' }),
  M({ id: 'c_topple', name: 'Bascule', rank: 'technique', prep: 2.0, cost: 2, dmg: 18, gauge: 14, weight: 'lourd', topple: 3, what: 'Trois fois plus sur une jauge déjà à moitié.' }),
  M({ id: 'b_daze', name: 'Assommoir', rank: 'super', prep: 2.6, cost: 4, dmg: 34, gauge: 30, weight: 'lourd', breaker: true, daze: 4, what: 'Immobilise 4 s : son coup attend, et tout coup est critique.' }),
  // Ilse
  M({ id: 'm_aegis', name: 'Égide', rank: 'technique', prep: 0.8, cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: 7, what: 'Protège 7 s, même pendant une préparation.' }),
  M({ id: 'c_bash', name: 'Choc du rempart', rank: 'technique', prep: 1.8, cost: 2, dmg: 18, gauge: 16, weight: 'vif', bash: 2.4, what: 'Bien plus fort sous une protection.' }),
  M({ id: 'm_smite', name: 'Frappe du Temple', rank: 'ultime', prep: 3.8, cost: 4, dmg: 78, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  // the opponents'
  M({ id: 'm_cleave', name: 'Taille du Nord', rank: 'super', prep: 5.0, cost: 3, dmg: 74, gauge: 44, weight: 'lourd', undodge: true, breaker: true, what: 'Ne s’esquive pas.' }),
  M({ id: 'b_crack', name: 'Brise-garde', rank: 'super', prep: 4.3, cost: 3, dmg: 62, gauge: 30, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_hide', name: 'Peau d’ours', rank: 'technique', prep: 1.2, cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: 6, what: 'Le protège 6 s.' }),
  M({ id: 't2', name: 'Fente', rank: 'technique', prep: 2.7, cost: 2, dmg: 42, gauge: 14, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_ironfall', name: 'Chute de Fer', rank: 'ultime', prep: 5.4, cost: 4, dmg: 96, gauge: 40, weight: 'lourd', exploit: 1.3, breaker: true, what: 'Le plus lourd de tous.' }),
  M({ id: 'm_bulwark', name: 'Porte de Fer', rank: 'technique', prep: 1.2, cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: 6, what: 'Le protège 6 s.' }),
].map((m) => [m.id, m]));

export interface FighterDef {
  id: string; name: string;
  hp: number;
  /** damage dealt, weight on a gauge, share of a blow its guard stops */
  atk: number; brk: number; cut: number;
  /** what it brings beside Attaque and Élan */
  kit: readonly string[];
  /** what it does when it is called from the reserve */
  call?: string;
  /** who it is, in three words */
  role: string;
}
export const HEROES: Record<string, FighterDef> = {
  ren: { id: 'ren', name: 'Ren', hp: 300, atk: 1, brk: 1, cut: 0.6, kit: ['t1', 'k_sunder', 'k_feint', 't3', 't4'], call: 'k_feint', role: 'va vite, coupe' },
  orla: { id: 'orla', name: 'Orla', hp: 280, atk: 0.9, brk: 1.5, cut: 0.55, kit: ['m_shoulder', 'c_topple', 'b_daze'], call: 'm_shoulder', role: 'ouvre, brise' },
  ilse: { id: 'ilse', name: 'Ilse', hp: 330, atk: 0.85, brk: 0.9, cut: 0.8, kit: ['m_aegis', 'c_bash', 'm_smite'], call: 'm_smite', role: 'garde, achève' },
};

/** an opponent: its habit (the moves it means to play, in this order, round and round), how often it strays from it, how it protects itself from a heavy blow it sees coming */
export interface FoeDef extends FighterDef { habit: readonly string[]; stray: number; guard: number; dodge: number }
export const FOES: Record<string, FoeDef> = {
  rhosk: { id: 'rhosk', name: 'Rhosk', hp: 640, atk: 1, brk: 1, cut: 0.55, kit: ['m_cleave', 'b_crack', 'm_hide'], habit: ['attaque', 'elan', 'm_cleave', 'attaque', 'attaque', 'b_crack', 'elan', 'm_hide'], stray: 0.2, guard: 0.35, dodge: 0, role: 'frappe lourd' },
  vessa: { id: 'vessa', name: 'Vessa', hp: 420, atk: 0.85, brk: 0.8, cut: 0.5, kit: ['t2'], habit: ['attaque', 'attaque', 't2', 'attaque', 't2', 'elan'], stray: 0.25, guard: 0, dodge: 0.45, role: 'vive, esquive' },
  marek: { id: 'marek', name: 'Marek', hp: 520, atk: 1, brk: 1.1, cut: 0.7, kit: ['m_ironfall', 'm_bulwark'], habit: ['elan', 'attaque', 'm_bulwark', 'elan', 'elan', 'm_ironfall'], stray: 0.15, guard: 0.55, dodge: 0, role: 'se garde' },
};

export interface Trial { id: 'duel' | 'equipe'; name: string; heroes: readonly string[]; foes: readonly string[]; /** the opponents' health, damage and preparation against the sheet above */ hp: number; dmg: number; slow: number }
export const TRIALS: Record<Trial['id'], Trial> = {
  duel: { id: 'duel', name: 'Duel', heroes: ['ren'], foes: ['rhosk'], hp: 1.25, dmg: 1.6, slow: 1 },
  equipe: { id: 'equipe', name: '3 contre 3', heroes: ['ren', 'orla', 'ilse'], foes: ['vessa', 'rhosk', 'marek'], hp: 0.85, dmg: 1.8, slow: 1.7 },
};

/** what the player knows of the opponents (the scouting, § 2 point 10) */
export type Scout = 0 | 1 | 2;
export const SCOUTS: ReadonlyArray<{ name: string; what: string }> = [
  { name: 'Inconnus', what: 'Un gros coup s’annonce avec son instant, sans son nom.' },
  { name: 'Observés', what: 'Le nom du coup, et si la garde ou l’esquive y répond.' },
  { name: 'Bien connus', what: 'Ses dégâts, et ce que l’adversaire fait d’habitude ensuite.' },
];
