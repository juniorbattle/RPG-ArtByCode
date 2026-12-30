/** The mock-up's data (briefs/combat-tactique.md, journal Passes TM7 to TM25): its words, its heroes, its opponents' health and its three trials. The moves, the habits and the rules are the game's
 *  own since lot E1 (src/combat/tactique/), shared with this page. Every skill bears its French name of the game (tests/tactical-mockup.test.mjs checks the names and the prices against
 *  src/combat/autoData.ts and the French table); « Coup fort » is the mock-up's own. The healths are the mock-up's, tuned by tools/combat-tactique/maquette.mjs. */
import { HABITS, ITEMS, MOVES as BASE, S, type FighterDef, type FoeDef as Foe, type HeroDef as Hero, type MoveDef as Move, type Setup } from '../../src/combat/tactique/data';
export type { Care, FighterDef, MoveDef as Move, Rank, Scout, Step, Weight } from '../../src/combat/tactique/data';

/** a move under its name, with what it does in a few words */
export interface MoveDef extends Move { name: string; what: string; short?: string }
const WORDS: Record<string, { name: string; what: string; short?: string }> = {
  attaque: { name: 'Attaque', what: 'Rapporte 1 PA si elle touche.' },
  // Ren
  k_sunder: { name: 'Brèche', what: 'Ouvre : les 2 coups suivants sont critiques.' },
  k_feint: { name: 'Feinte', what: 'Traverse la garde et efface les coups qu’il prépare.' },
  t3: { name: 'Tourbillon', what: 'Touche tous les adversaires et remplit leur jauge.' },
  t4: { name: 'Estoc', what: 'Terrible sur un adversaire ouvert ou en rupture.' },
  // Orla
  m_shoulder: { name: 'Coup d’épaule des docks', what: 'Ouvre : les 2 coups suivants sont critiques.' },
  c_topple: { name: 'Bascule', what: 'Trois fois plus fort si sa jauge est à moitié pleine.' },
  b_daze: { name: 'Assommoir', what: 'Efface ses coups et l’immobilise un échange.' },
  // Ilse
  m_aegis: { name: 'Égide', what: 'Protège toute l’équipe, trois échanges : un gros coup n’y coûte plus d’action.' },
  c_bash: { name: 'Choc du rempart', what: 'Bien plus fort sous une protection.' },
  m_smite: { name: 'Frappe du Temple', what: 'Terrible sur un adversaire ouvert ou en rupture.' },
  k_cry: { name: 'Cri de guerre', short: 'équipe, +25 %', what: 'Les coups de l’équipe frappent un quart plus fort, deux échanges.' },
  // the four cares, open to every hero but in nobody's first kit (in the game they would be bought: the operator, journal Passe TM23): one wound, one's own last chance, everyone's wear, the gauge
  q_remedy: { name: 'Remède', short: '+25 % de vie', what: 'Rend tout de suite un quart de sa vie à un héros.' },
  c_brink: { name: 'Sursis', short: '12 ou 40 %', what: 'Pour soi seul : un peu de vie, beaucoup sous un tiers de la vie.' },
  m_prayer: { name: 'Veillée d’armes', short: 'équipe, 3 × 6 %', what: 'Rend un peu de vie à toute l’équipe à la fin de trois échanges.' },
  n_wind: { name: 'Second souffle', short: 'vide la jauge', what: 'Vide presque toute la jauge d’un héros, et rend un peu de vie.' },
  // the items of the bag, everyone's: no point to pay, a place to give, one of each for the whole fight, so each turns a moment around
  baume: { name: 'Baume', short: 'moitié de la vie', what: 'Rend d’un coup la moitié de sa vie à un héros.' },
  fiole: { name: 'Fiole d’élan', short: 'tous les PA', what: 'Rend tous ses PA à un héros.' },
  sels: { name: 'Sels', short: 'relève, jauge à 0', what: 'Relève un héros d’une rupture, vide sa jauge et rend un cinquième de sa vie.' },
  huile: { name: 'Huile de lame', short: 'coups × 2', what: 'Les coups d’un héros font deux fois plus de dégâts, deux échanges.' },
  // the opponents'
  elan: { name: 'Coup fort', what: 'Un gros coup sans détour.' },
  m_cleave: { name: 'Taille du Nord', what: 'Enlève 70 % de la vie. Pas d’esquive.' },
  b_crack: { name: 'Brise-garde', what: 'Traverse la garde.' },
  m_hide: { name: 'Peau d’ours', what: 'Le protège deux échanges.' },
  t2: { name: 'Fente', what: 'Traverse la garde.' },
  m_ironfall: { name: 'Chute de Fer', what: 'Enlève 70 % de la vie.' },
  m_bulwark: { name: 'Porte de Fer', what: 'Le protège deux échanges.' },
  b_rend: { name: 'Fend-armure', what: 'Traverse la garde.' },
  t1: { name: 'Taille éclair', what: 'Un coup vif, bien plus fort que l’attaque.' },
  d1: { name: 'Rempart', what: 'Te protège trois échanges.' },
  s1: { name: 'Ferveur', short: 'pour soi, +40 %', what: 'Tes coups frappent plus fort, deux échanges.' },
};
/** the same objects as the rules', so that a number laid over one (maquette.mjs --set) is the other's too */
for (const [id, w] of Object.entries(WORDS)) Object.assign(BASE[id], w);
export const MOVES = BASE as Record<string, MoveDef>;

/** the places a hero fills before a fight: four skills at most, one's own or cares; the items are in the bag the whole team shares */
export const PLACES_KIT = 4;
export const SOINS: readonly string[] = ['q_remedy', 'c_brink', 'm_prayer', 'n_wind'];
export const OBJETS = ITEMS;
export interface Gear { kit: readonly string[] }
export type Load = Readonly<Record<string, Gear>>;
export interface HeroDef extends Hero {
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

/** an opponent of the page: whose sheet it wears, how much taller */
export interface FoeDef extends Foe { body?: string; big?: number }
export const FOES: Record<string, FoeDef> = {
  rhosk: { id: 'rhosk', name: 'Rhosk', hp: 1200, atk: 1, brk: 1, cut: 0.55, ...HABITS.rhosk },
  vessa: { id: 'vessa', name: 'Vessa', hp: 760, atk: 0.85, brk: 0.8, cut: 0.5, ...HABITS.vessa },
  marek: { id: 'marek', name: 'Marek', hp: 1000, atk: 1, brk: 1.1, cut: 0.7, ...HABITS.marek },
  // alone against three (journal Passe TM25): longer exchanges, two blows in most of them, each on whoever it likes; under half its health it stops covering itself and strikes more. A stand-in
  // for the trial: Marek's approved sheet, taller
  boss: { id: 'boss', name: 'Colosse', body: 'marek', big: 1.5, hp: 2300, atk: 1, brk: 1, cut: 0.7, stray: 0.15, aim: 'hasard', veil: 'm_bulwark', due: 'P attaque P *',
    habit: [S('P attaque/elan P P b_rend/elan'), S('P elan/b_crack P attaque P'), S('P P b_crack/attaque P elan', { stance: 'garde' }), S('P P P', { charge: 'm_ironfall' }), S('P b_rend/elan P attaque/elan P'), S('P attaque/b_crack P', { stance: 'ward' })],
    rage: [S('P attaque/elan P elan/b_crack P attaque'), S('P attaque P P', { charge: 'm_ironfall' }), S('attaque P b_rend/elan P P elan/b_crack'), S('P elan/b_crack P attaque/elan P'), S('P attaque P P', { charge: 'm_cleave' })] },
};

export interface Trial extends Setup { id: 'duel' | 'equipe' | 'boss'; name: string; heroes: readonly string[]; foes: readonly string[]; /** the opponents' health */ hp: number }
export const TRIALS: Record<Trial['id'], Trial> = {
  duel: { id: 'duel', name: 'Duel', heroes: ['ren'], foes: ['rhosk'], dmg: 7.5, brk: 0.9, hp: 1, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
  equipe: { id: 'equipe', name: '3 contre 3', heroes: ['ren', 'orla', 'ilse'], foes: ['vessa', 'rhosk', 'marek'], dmg: 9, brk: 0.6, hp: 0.98, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
  boss: { id: 'boss', name: '3 contre 1', heroes: ['ren', 'orla', 'ilse'], foes: ['boss'], dmg: 9, brk: 0.35, hp: 1, bag: { baume: 1, fiole: 1, sels: 1, huile: 1 } },
};

/** what the player knows of the opponents (the scouting, § 2 point 10) */
export const SCOUTS: ReadonlyArray<{ name: string; what: string }> = [
  { name: 'Inconnus', what: 'Rien n’est annoncé, sauf quand un coup va tomber. Après 5 échanges, tu commences à les lire.' },
  { name: 'Observés', what: 'Les deux coups possibles, leurs dégâts et ce qui les arrête.' },
  { name: 'Bien connus', what: 'Leur coup exact à chaque fois : plus aucun doute.' },
];
