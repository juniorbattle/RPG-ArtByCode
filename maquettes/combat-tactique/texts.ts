import { MOVES } from './data';
import type { Refusal } from './rules';
/** The mock-up's words, in French only (it is not the game: src/narrative/text/ is untouched). They speak to the player without a gender. */
export const clock = (s: number): string => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
export const moveName = (id: string): string => MOVES[id]?.name ?? '';
/** « de Rhosk », « d’Orla » */
export const of = (name: string): string => (/^[AEIOUYÉÈH]/i.test(name) ? `d’${name}` : `de ${name}`);

/** why an action cannot be given, whole then on a command's narrow second line */
export const WHY: Record<Refusal, string> = { arret: 'Pas maintenant', pa: 'Pas assez de PA', rien: 'Aucun coup ne suit cette action', vise: 'Le coup qui suit vise quelqu’un d’autre : une garde peut le couvrir', ko: 'Hors de combat', cible: 'Cible déjà à terre', rupture: 'En rupture : quelqu’un d’autre doit agir', deja: 'Déjà dans l’enchaînement', vide: 'Il n’en reste plus', inutile: 'Rien à soigner pour le moment' };
export const WHY_SHORT: Record<Refusal, string> = { arret: 'impossible', pa: '', rien: 'rien ne suit', vise: 'pas visé', ko: 'hors de combat', cible: 'à terre', rupture: 'en rupture', deja: 'déjà choisi', vide: 'épuisé', inutile: 'inutile' };

/** the hints: each once a fight, at the first moment it is true (hud.ts) */
export const HINTS = {
  start: 'Remplis tes places dans l’ordre : la dernière action lance tout, d’un trait.',
  low: 'Vie basse : un soin peut aider, mais seulement si aucun gros coup ne suit.',
  second: 'Rien n’est encore joué : tu peux reprendre une action. Après la dernière, plus de retour.',
  bonus: 'Cette action te donne une place de plus : profites-en, l’adversaire est mal en point.',
  link: 'Chaque coup qui en suit un autre frappe plus fort, tant que rien ne te touche.',
  doubt: 'Son coup reste incertain : l’un des deux. Une garde pare le gros, mais certains la traversent.',
  dark: 'Rien ne dit quel coup va tomber : regarde son corps, retiens ses habitudes, garde-toi à temps.',
  read: 'Son jeu se dévoile : deux coups possibles à chaque fois, et ce qui les arrête.',
  learn: 'Il observe : après une garde, il cherche à la percer ; si rien ne te couvre, il frappe plus fort.',
  stop: 'Bien vu : une action de plus. Choisis-la, puis la suite de l’échange.',
  heavy: 'Gros coup : une garde juste avant le pare et te donne une riposte. Encaissé, il coûte une action.',
  guard: 'La garde est gratuite : si elle arrête le coup, elle rapporte 1 PA, comme une attaque qui touche.',
  worn: 'La garde use : chaque coup gardé remplit bien plus ta jauge. Pleine, c’est la rupture.',
  order: 'L’ordre change à chaque échange : regarde où tombent ses coups avant de choisir.',
  foeGuard: 'L’adversaire se garde : tes coups portent peu. Feinte et Tourbillon passent mieux.',
  foeDodge: 'L’adversaire esquivera ton 1er coup : commence par une simple attaque, ou couvre-toi.',
  charge: 'Son prochain gros coup enlève 70 % de la vie : garde-toi à temps, brise-le ou efface-le.',
  team: 'Chaque action revient à qui tu veux : change de héros avant de la choisir.',
  cover: 'Une garde couvre toute l’équipe : qui se garde s’interpose et prend le coup.',
  open: 'Adversaire à découvert : tes prochains coups sont critiques.',
} as const;
export type HintId = keyof typeof HINTS;
