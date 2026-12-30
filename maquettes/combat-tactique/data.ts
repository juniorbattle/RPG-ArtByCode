/** The tactical fight's data (the mock-up of briefs/combat-tactique.md, journal Passes TM7 to TM10): the moves, the fighters, the two trials. Pure, no import: the rules (rules.ts), the page
 *  and the simulated players read it. Every skill is one of the game's, under its French name and its price in action points (tests/tactical-mockup.test.mjs checks both against
 *  src/combat/autoData.ts and the French table); « Attaque » is the game's simple attack, « Coup fort » an opponent's strong plain blow, the mock-up's own. The damages and the
 *  gauges are the mock-up's, tuned by tools/combat-tactique/maquette.mjs; they are not the game's. */

/** how a blow weighs: a guard and a parry answer both, and a heavy one costs an action to whoever takes it */
export type Weight = 'vif' | 'lourd';
export type Rank = 'base' | 'technique' | 'super' | 'ultime' | 'objet';
/** what a care or an item does, to oneself, to one of the heroes, or to all of them: health given back (a share of the whole, `low` under a third of it), a little at the end of each of
 *  the next exchanges, the gauge emptied by so much, a broken hero on their feet again, points, stronger blows for two exchanges */
export interface Care { who: 'soi' | 'allie' | 'equipe'; hp?: number; low?: number; regen?: number; gauge?: number; raise?: boolean; pa?: number; boost?: number }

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
  /** no blow either: a care, a boost, an item of the bag */
  care?: Care; short?: string;
  /** takes this share of its target's whole health, whoever they are: the great blow announced an exchange before */
  crush?: number;
  /** what it does, in a few words */
  what: string;
}

const M = (d: MoveDef): MoveDef => d;
export const MOVES: Record<string, MoveDef> = Object.fromEntries([
  M({ id: 'attaque', name: 'Attaque', rank: 'base', cost: 0, gain: 1, dmg: 20, gauge: 8, weight: 'vif', what: 'Rapporte 1 PA si elle touche.' }),
  // Ren
  M({ id: 'k_sunder', name: 'Brèche', rank: 'technique', cost: 2, dmg: 24, gauge: 16, weight: 'lourd', open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' }),
  M({ id: 'k_feint', name: 'Feinte', rank: 'technique', cost: 3, dmg: 28, gauge: 12, weight: 'vif', pierce: true, erase: true, what: 'Traverse la garde et efface les coups qu’il prépare.' }),
  M({ id: 't3', name: 'Tourbillon', rank: 'super', cost: 3, dmg: 36, gauge: 30, weight: 'lourd', undodge: true, breaker: true, all: true, what: 'Touche tous les adversaires et remplit leur jauge.' }),
  M({ id: 't4', name: 'Estoc', rank: 'ultime', cost: 4, dmg: 76, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  // Orla
  M({ id: 'm_shoulder', name: 'Coup d’épaule des docks', rank: 'technique', cost: 2, dmg: 16, gauge: 24, weight: 'lourd', open: 2, what: 'Ouvre : les 2 coups suivants sont critiques.' }),
  M({ id: 'c_topple', name: 'Bascule', rank: 'technique', cost: 2, dmg: 18, gauge: 14, weight: 'lourd', topple: 3, what: 'Trois fois plus fort si sa jauge est à moitié pleine.' }),
  M({ id: 'b_daze', name: 'Assommoir', rank: 'super', cost: 4, dmg: 34, gauge: 30, weight: 'lourd', breaker: true, erase: true, stun: true, open: 2, what: 'Efface ses coups et l’immobilise un échange.' }),
  // Ilse
  M({ id: 'm_aegis', name: 'Égide', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Protège toute l’équipe, trois échanges : un gros coup n’y coûte plus d’action.' }),
  M({ id: 'c_bash', name: 'Choc du rempart', rank: 'technique', cost: 2, dmg: 18, gauge: 16, weight: 'vif', bash: 2.4, what: 'Bien plus fort sous une protection.' }),
  M({ id: 'm_smite', name: 'Frappe du Temple', rank: 'ultime', cost: 4, dmg: 72, gauge: 20, weight: 'lourd', exploit: 1.45, what: 'Terrible sur un adversaire ouvert ou en rupture.' }),
  M({ id: 'k_cry', name: 'Cri de guerre', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'equipe', boost: 0.25 }, short: 'équipe, +25 %', what: 'Les coups de l’équipe frappent un quart plus fort, deux échanges.' }),
  // the four cares, open to every hero but in nobody's first kit (in the game they would be bought: the operator, journal Passe TM23): one wound, one's own last chance, everyone's wear, the gauge
  M({ id: 'q_remedy', name: 'Remède', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.25 }, short: '+25 % de vie', what: 'Rend tout de suite un quart de sa vie à un héros.' }),
  M({ id: 'c_brink', name: 'Sursis', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'soi', hp: 0.12, low: 0.4 }, short: '12 ou 40 %', what: 'Pour soi seul : un peu de vie, beaucoup sous un tiers de la vie.' }),
  M({ id: 'm_prayer', name: 'Veillée d’armes', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'equipe', regen: 0.06 }, short: 'équipe, 3 × 6 %', what: 'Rend un peu de vie à toute l’équipe à la fin de trois échanges.' }),
  M({ id: 'n_wind', name: 'Second souffle', rank: 'technique', cost: 3, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.08, gauge: 70 }, short: 'vide la jauge', what: 'Vide presque toute la jauge d’un héros, et rend un peu de vie.' }),
  // the items of the bag, everyone's: no point to pay, a place to give, one of each for the whole fight, so each turns a moment around
  M({ id: 'baume', name: 'Baume', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.5 }, short: 'moitié de la vie', what: 'Rend d’un coup la moitié de sa vie à un héros.' }),
  M({ id: 'fiole', name: 'Fiole d’élan', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', pa: 4 }, short: 'tous les PA', what: 'Rend tous ses PA à un héros.' }),
  M({ id: 'sels', name: 'Sels', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', hp: 0.2, gauge: 100, raise: true }, short: 'relève, jauge à 0', what: 'Relève un héros d’une rupture, vide sa jauge et rend un cinquième de sa vie.' }),
  M({ id: 'huile', name: 'Huile de lame', rank: 'objet', cost: 0, dmg: 0, gauge: 0, weight: 'vif', care: { who: 'allie', boost: 1 }, short: 'coups × 2', what: 'Les coups d’un héros font deux fois plus de dégâts, deux échanges.' }),
  // the opponents'
  M({ id: 'elan', name: 'Coup fort', rank: 'base', cost: 0, dmg: 29, gauge: 18, weight: 'lourd', what: 'Un gros coup sans détour.' }),
  M({ id: 'm_cleave', name: 'Taille du Nord', rank: 'super', cost: 3, dmg: 0, crush: 0.7, gauge: 60, weight: 'lourd', undodge: true, breaker: true, what: 'Enlève 70 % de la vie. Pas d’esquive.' }),
  M({ id: 'b_crack', name: 'Brise-garde', rank: 'super', cost: 3, dmg: 40, gauge: 30, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_hide', name: 'Peau d’ours', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Le protège deux échanges.' }),
  M({ id: 't2', name: 'Fente', rank: 'technique', cost: 2, dmg: 30, gauge: 14, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
  M({ id: 'm_ironfall', name: 'Chute de Fer', rank: 'ultime', cost: 4, dmg: 0, crush: 0.7, gauge: 60, weight: 'lourd', breaker: true, what: 'Enlève 70 % de la vie.' }),
  M({ id: 'm_bulwark', name: 'Porte de Fer', rank: 'technique', cost: 2, dmg: 0, gauge: 0, weight: 'vif', ward: true, what: 'Le protège deux échanges.' }),
  M({ id: 'b_rend', name: 'Fend-armure', rank: 'super', cost: 3, dmg: 36, gauge: 26, weight: 'lourd', pierce: true, what: 'Traverse la garde.' }),
].map((m) => [m.id, m]));

export interface FighterDef {
  id: string; name: string;
  hp: number;
  /** damage dealt, weight on a gauge, share of a blow its guard stops */
  atk: number; brk: number; cut: number;
}
/** the places a hero fills before a fight: four skills at most, one's own or cares; the items are in the bag the whole team shares */
export const PLACES_KIT = 4;
export const SOINS: readonly string[] = ['q_remedy', 'c_brink', 'm_prayer', 'n_wind'];
export const OBJETS: readonly string[] = ['baume', 'fiole', 'sels', 'huile'];
export interface Gear { kit: readonly string[] }
export type Load = Readonly<Record<string, Gear>>;
export interface HeroDef extends FighterDef, Gear {
  /** its own skills, the ones nobody else can bring; `kit`: what it brings beside the attack */
  own: readonly string[];
}
export const HEROES: Record<string, HeroDef> = {
  ren: { id: 'ren', name: 'Ren', hp: 800, atk: 0.9, brk: 1, cut: 0.6, own: ['k_sunder', 'k_feint', 't3', 't4'], kit: ['k_sunder', 'k_feint', 't3', 't4'] },
  orla: { id: 'orla', name: 'Orla', hp: 750, atk: 0.85, brk: 1.5, cut: 0.55, own: ['m_shoulder', 'c_topple', 'b_daze', 'k_cry'], kit: ['m_shoulder', 'c_topple', 'b_daze', 'k_cry'] },
  ilse: { id: 'ilse', name: 'Ilse', hp: 880, atk: 0.8, brk: 0.9, cut: 0.8, own: ['m_aegis', 'c_bash', 'm_smite'], kit: ['m_aegis', 'c_bash', 'm_smite'] },
};
/** what each brings when nothing has been changed */
export const basic = (): Record<string, Gear> => Object.fromEntries(Object.values(HEROES).map((h) => [h.id, { kit: [...h.kit] }]));
/** what a hero may bring */
export const fits = (id: string, g: Gear): boolean => g.kit.length <= PLACES_KIT && new Set(g.kit).size === g.kit.length && g.kit.every((m) => HEROES[id].own.includes(m) || SOINS.includes(m));

/** an exchange an opponent leads: the order of the places (« P » one of the player's, else its own blow, « a/b » one of the two), what it does meanwhile, a great blow it charges, which
 *  lands in its next one */
export interface Step { seq: readonly string[]; stance?: 'garde' | 'esquive' | 'ward'; charge?: string }
/** an opponent: its habit (the exchanges it leads, in this order, round and round), how often it strays from it, whom it goes for, its protection's name */
export interface FoeDef extends FighterDef { /** a boss: what it does once half its health is gone; the exchange its great blow (*) comes in; whose sheet it wears, how much taller */ rage?: readonly Step[]; due?: string; body?: string; big?: number; habit: readonly Step[]; stray: number; aim: 'faible' | 'fort' | 'hasard'; veil: string }
const S = (seq: string, more: Omit<Step, 'seq'> = {}): Step => ({ seq: seq.split(' '), ...more });
export const FOES: Record<string, FoeDef> = {
  // heavy and slow: two actions before its blow, three while it charges; it breaks a guard it has seen
  rhosk: { id: 'rhosk', name: 'Rhosk', hp: 1200, atk: 1, brk: 1, cut: 0.55, stray: 0.2, aim: 'fort', veil: 'm_hide', habit: [S('P P attaque/elan'), S('P P elan/b_crack'), S('P attaque P attaque/b_crack'), S('P P P', { charge: 'm_cleave' }), S('P elan/b_crack P'), S('P P attaque/b_crack', { stance: 'garde' }), S('P attaque/elan attaque P', { stance: 'ward' }), S('P P elan/attaque P')] },
  // quick: her blows come between the player's, often two in a row, on the one who weakens
  vessa: { id: 'vessa', name: 'Vessa', hp: 760, atk: 0.85, brk: 0.8, cut: 0.5, stray: 0.25, aim: 'faible', veil: 'm_hide', habit: [S('P attaque P P', { stance: 'esquive' }), S('P attaque/elan attaque P'), S('P t2/elan P'), S('P attaque P attaque/t2'), S('P P t2/attaque', { stance: 'esquive' }), S('P elan/t2 attaque'), S('P attaque P elan/attaque')] },
  // closed: on guard, then the heaviest blow of all
  marek: { id: 'marek', name: 'Marek', hp: 1000, atk: 1, brk: 1.1, cut: 0.7, stray: 0.15, aim: 'hasard', veil: 'm_bulwark', habit: [S('P P elan/attaque'), S('P P attaque/b_rend', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P elan/b_rend P'), S('P P', { stance: 'ward' }), S('P attaque/elan P', { stance: 'garde' })] },
  // alone against three (journal Passe TM25): longer exchanges, two blows in most of them, each on whoever it likes; under half its health it stops covering itself and strikes more. A stand-in
  // for the trial: Marek's approved sheet, taller
  boss: { id: 'boss', name: 'Colosse', body: 'marek', big: 1.5, hp: 2300, atk: 1, brk: 1, cut: 0.7, stray: 0.15, aim: 'hasard', veil: 'm_bulwark', due: 'P attaque P *',
    habit: [S('P attaque/elan P P b_rend/elan'), S('P elan/b_crack P attaque P'), S('P P b_crack/attaque P elan', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P b_rend/elan P attaque/elan P'), S('P attaque/b_crack P', { stance: 'ward' })],
    rage: [S('P attaque/elan P elan/b_crack P attaque'), S('P attaque P P', { charge: 'm_ironfall' }), S('attaque P b_rend/elan P P elan/b_crack'), S('P elan/b_crack P attaque/elan P'), S('P attaque P P', { charge: 'm_cleave' })] },
};

export interface Trial { id: 'duel' | 'equipe' | 'boss'; name: string; heroes: readonly string[]; foes: readonly string[]; /** the opponents' damage, and what the heroes' blows weigh on their gauges, against the sheet above */ dmg: number; brk: number; /** the opponents' health */ hp: number; /** what the bag holds, and how many of each */ bag: Readonly<Record<string, number>> }
export const TRIALS: Record<Trial['id'], Trial> = {
  duel: { id: 'duel', name: 'Duel', heroes: ['ren'], foes: ['rhosk'], dmg: 7.5, brk: 0.9, hp: 1, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
  equipe: { id: 'equipe', name: '3 contre 3', heroes: ['ren', 'orla', 'ilse'], foes: ['vessa', 'rhosk', 'marek'], dmg: 9, brk: 0.6, hp: 0.98, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
  boss: { id: 'boss', name: '3 contre 1', heroes: ['ren', 'orla', 'ilse'], foes: ['boss'], dmg: 9, brk: 0.35, hp: 1, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
};

/** what the player knows of the opponents (the scouting, § 2 point 10) */
export type Scout = 0 | 1 | 2;
export const SCOUTS: ReadonlyArray<{ name: string; what: string }> = [
  { name: 'Inconnus', what: 'Rien n’est annoncé, sauf quand un coup va tomber. Après 5 échanges, tu commences à les lire.' },
  { name: 'Observés', what: 'Les deux coups possibles, leurs dégâts et ce qui les arrête.' },
  { name: 'Bien connus', what: 'Leur coup exact à chaque fois : plus aucun doute.' },
];
