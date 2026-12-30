import { MOVES } from './data';
import type { Refusal } from './rules';
/** The mock-up's words, in French only (it is not the game: src/narrative/text/ is untouched). They speak to the player without a gender. */
export const clock = (s: number): string => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
export const moveName = (id: string): string => MOVES[id]?.name ?? '';
/** « de Rhosk », « d’Orla » */
export const of = (name: string): string => (/^[AEIOUYÉÈH]/i.test(name) ? `d’${name}` : `de ${name}`);

/** why an action cannot be given, whole then on a command's narrow second line */
export const WHY: Record<Refusal, string> = { arret: 'Pas maintenant', pa: 'Pas assez de PA', rien: 'Aucun coup ne suit cette action', attente: 'L’équipe vient d’agir : un échange d’attente', ko: 'Hors de combat', cible: 'Cible déjà à terre', seul: 'Déjà devant', rupture: 'En rupture : seule une alliée peut agir', deja: 'Déjà dans l’enchaînement' };
export const WHY_SHORT: Record<Refusal, string> = { arret: 'impossible', pa: '', rien: 'rien ne suit', attente: 'au prochain', ko: 'hors de combat', cible: 'à terre', seul: 'déjà devant', rupture: 'en rupture', deja: 'déjà choisi' };
/** what a called ally's blow is for, in one word; how a switch comes in */
export const CALL_WORD: Record<string, string> = { k_feint: 'efface', m_shoulder: 'ouvre', m_smite: 'achève' };
export const ENTRY = { frappe: 'en frappant', garde: 'en garde', place: 'prend la place' } as const;

/** the hints: each once a fight, at the first moment it is true (hud.ts) */
export const HINTS = {
  start: 'Remplis tes places dans l’ordre : la dernière action lance tout, d’un trait.',
  second: 'Rien n’est encore joué : tu peux reprendre une action. Après la dernière, plus de retour.',
  bonus: 'Cette action te donne une place de plus : profites-en, l’adversaire est mal en point.',
  link: 'Chaque coup qui en suit un autre frappe plus fort, tant que rien ne te touche.',
  heavy: 'Gros coup : une garde juste avant le pare et te donne une riposte. Encaissé, il coûte une action.',
  order: 'L’ordre change à chaque échange : regarde où tombent ses coups avant de choisir.',
  foeGuard: 'L’adversaire se garde : tes coups portent peu. Feinte et Tourbillon passent mieux.',
  foeDodge: 'L’adversaire esquivera ton 1er coup : commence par une simple attaque, ou couvre-toi.',
  charge: 'Il prépare un très gros coup pour le prochain échange. Brise-le ou efface-le avant.',
  team: 'Une alliée qui entre après un coup qui touche frappe aussitôt ; sinon, elle se garde.',
  open: 'Adversaire à découvert : tes prochains coups sont critiques.',
} as const;
export type HintId = keyof typeof HINTS;
