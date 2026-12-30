import { MOVES } from './data';
import type { Cover, Refusal } from './rules';
/** The mock-up's words, in French only (it is not the game: src/narrative/text/ is untouched). They speak to the player without a gender. */
export const clock = (s: number): string => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
export const moveName = (id: string): string => MOVES[id]?.name ?? '';
/** « de Rhosk », « d’Orla » */
export const of = (name: string): string => (/^[AEIOUYÉÈH]/i.test(name) ? `d’${name}` : `de ${name}`);

/** the three ways to meet a blow: their names, what each does, in full */
export const COVERS: Record<Cover, { name: string; what: string }> = {
  garde: { name: 'Garde', what: 'Gratuite : retient une bonne part du coup, +1 PA, mais remplit ta jauge.' },
  parade: { name: 'Parade', what: 'Un pari : annule un gros coup et te donne une riposte. Contre tout autre coup, tu prends tout.' },
  esquive: { name: 'Esquive', what: 'Évite le coup et laisse l’adversaire à découvert pour 1 coup.' },
};

/** why an action cannot be given, whole then on a command's narrow second line */
export const WHY: Record<Refusal, string> = { arret: 'Pas maintenant', pa: 'Pas assez de PA', rien: 'Aucun coup ne suit cette action', vise: 'Le coup qui suit vise quelqu’un d’autre : une garde ou une parade peut le couvrir', ko: 'Hors de combat', cible: 'Cible déjà à terre', rupture: 'En rupture : quelqu’un d’autre doit agir', deja: 'Déjà dans l’enchaînement', vide: 'Il n’en reste plus', inutile: 'Rien à soigner pour le moment' };
export const WHY_SHORT: Record<Refusal, string> = { arret: 'impossible', pa: '', rien: 'rien ne suit', vise: 'pas visé', ko: 'hors de combat', cible: 'à terre', rupture: 'en rupture', deja: 'déjà choisi', vide: 'épuisé', inutile: 'inutile' };

/** the hints: each once a fight, at the first moment it is true (hud.ts) */
export const HINTS = {
  start: 'Remplis tes places dans l’ordre : la dernière action lance tout, d’un trait.',
  low: 'Vie basse : un soin peut aider, mais seulement si aucun gros coup ne suit.',
  second: 'Rien n’est encore joué : tu peux reprendre une action. Après la dernière, plus de retour.',
  bonus: 'Cette action te donne une place de plus : profites-en, l’adversaire est mal en point.',
  link: 'Chaque coup qui en suit un autre frappe plus fort, tant que rien ne te touche.',
  doubt: 'Coup incertain, l’un des deux. Garde sûre ou parade risquée : les icônes disent ce qui l’arrête.',
  dark: 'Rien ne dit quel coup va tomber : regarde son corps, retiens ses habitudes, garde-toi à temps.',
  read: 'Son jeu se dévoile : deux coups possibles à chaque fois, et ce qui les arrête.',
  learn: 'Il observe : après une garde, il la traverse ; après une parade, il frappe vite ; sinon, fort.',
  stop: 'Bien vu : une action de plus. Choisis-la, puis la suite de l’échange.',
  heavy: 'Gros coup : c’est le moment d’une parade, elle te donne une riposte. Encaissé, il coûte une action.',
  guard: 'La garde est gratuite et rapporte 1 PA, mais une partie du coup passe et ta jauge monte.',
  worn: 'La garde use : chaque coup gardé remplit bien plus ta jauge. Pleine, c’est la rupture.',
  order: 'L’ordre change à chaque échange : regarde où tombent ses coups avant de choisir.',
  foeGuard: 'L’adversaire se garde : tes coups portent peu. Feinte et Tourbillon passent mieux.',
  foeDodge: 'L’adversaire esquivera ton 1er coup : commence par une simple attaque, ou couvre-toi.',
  charge: 'Tu as cet échange pour l’empêcher : efface son coup ou brise-le. Sinon, garde-toi au prochain.',
  great: 'Trop lourd pour une parade : garde-toi juste avant qu’il tombe, ou empêche-le.',
  team: 'Chaque action revient à qui tu veux : change de héros avant de la choisir.',
  cover: 'Une garde ou une parade couvre toute l’équipe : qui la fait s’interpose.',
  open: 'Adversaire à découvert : tes prochains coups sont critiques.',
} as const;
export type HintId = keyof typeof HINTS;
