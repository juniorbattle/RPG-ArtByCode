import { MOVES } from './data';
import type { Cover, Refusal } from './rules';
/** The mock-up's words, in French only (it is not the game: src/narrative/text/ is untouched). They speak to the player without a gender. */
export const clock = (s: number): string => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
export const moveName = (id: string): string => MOVES[id]?.name ?? '';
/** « de Rhosk », « d’Orla » */
export const of = (name: string): string => (/^[AEIOUYÉÈH]/i.test(name) ? `d’${name}` : `de ${name}`);

/** the three ways to meet a blow: their names, what each does, in full */
export const COVERS: Record<Cover, { name: string; what: string }> = {
  garde: { name: 'Garde', what: 'Gratuite, elle rapporte 1 PA : retient une bonne part du coup, mais remplit ta jauge.' },
  parade: { name: 'Parade', what: 'Arrête un coup léger ou fort et te donne une action de plus. Jamais une super ni une ultime.' },
  esquive: { name: 'Esquive', what: 'Évite un coup qui te vise, même une super, et laisse l’adversaire à découvert.' },
};

/** why an action cannot be given, whole then on a command's narrow second line */
export const WHY: Record<Refusal, string> = { arret: 'Pas maintenant', pa: 'Pas assez de PA', rien: 'Aucun coup ne suit cette action', vise: 'Le coup qui suit vise quelqu’un d’autre : une garde ou une parade peut le couvrir', ko: 'Hors de combat', cible: 'Cible déjà à terre', rupture: 'En rupture : quelqu’un d’autre doit agir', deja: 'Déjà dans l’enchaînement', vide: 'Il n’en reste plus', inutile: 'Rien à soigner pour le moment', traverse: 'Ce coup traverse la garde', impare: 'Une super ou une ultime ne se pare pas', inesquive: 'Ce coup ne s’esquive pas' };
export const WHY_SHORT: Record<Refusal, string> = { arret: 'impossible', pa: '', rien: 'rien ne suit', vise: 'pas visé', ko: 'hors de combat', cible: 'à terre', rupture: 'en rupture', deja: 'déjà choisi', vide: 'épuisé', inutile: 'inutile', traverse: 'traversée', impare: 'impossible', inesquive: 'impossible' };

/** the hints: each once a fight, at the first moment it is true (hud.ts) */
export const HINTS = {
  start: 'Remplis tes places dans l’ordre : la dernière action lance tout, d’un trait.',
  low: 'Vie basse : un soin peut aider, mais seulement si aucun gros coup ne suit.',
  second: 'Rien n’est encore joué : tu peux reprendre une action. Après la dernière, plus de retour.',
  bonus: 'Cette action te donne une place de plus : profites-en, l’adversaire est mal en point.',
  link: 'Chaque coup qui en suit un autre frappe plus fort, tant que rien ne te touche.',
  doubt: 'Coup incertain, l’un des deux : les icônes disent ce qui arrête chacun.',
  dark: 'Rien ne dit quel coup va tomber : regarde son corps, retiens ses habitudes, garde-toi à temps.',
  read: 'Son jeu se dévoile : deux coups possibles à chaque fois, et ce qui les arrête.',
  learn: 'Il observe : après une garde, il la traverse ; après une parade, il tente une super ; sinon, fort.',
  stop: 'Bien vu : une action de plus. Choisis-la, puis la suite de l’échange.',
  heavy: 'Coup fort : une parade te donne une action de plus. Encaissé, il t’en coûte une.',
  guard: 'La garde est gratuite et rapporte 1 PA, mais une partie du coup passe et ta jauge monte.',
  worn: 'La garde use : chaque coup gardé remplit bien plus ta jauge. Pleine, c’est la rupture.',
  order: 'L’ordre change à chaque échange : regarde où tombent ses coups avant de choisir.',
  foeGuard: 'L’adversaire se garde : tes coups portent peu. Feinte et Tourbillon passent mieux.',
  foeDodge: 'L’adversaire esquivera ton 1er coup : commence par une simple attaque, ou couvre-toi.',
  charge: 'Tu as cet échange pour l’empêcher : efface son coup ou brise-le. Sinon, garde-toi au prochain.',
  great: 'Une super ou une ultime ne se pare pas : empêche-la, ou regarde si elle se garde ou s’esquive.',
  team: 'Chaque action revient à qui tu veux : change de héros avant de la choisir.',
  cover: 'Une garde ou une parade couvre toute l’équipe : qui la fait s’interpose.',
  open: 'Adversaire à découvert : tes prochains coups sont critiques.',
} as const;
export type HintId = keyof typeof HINTS;
