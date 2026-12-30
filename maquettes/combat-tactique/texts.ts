import { MOVES, type Rank } from './data';
import type { Refusal } from './rules';
/** The mock-up's words, in French only (it is not the game: src/narrative/text/ is untouched). They speak to the player without a gender. */
export const num = (x: number, d = 1): string => x.toFixed(d).replace('.', ',');
export const secs = (x: number): string => `${num(Math.max(0, x))} s`;
export const clock = (s: number): string => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
export const moveName = (id: string): string => MOVES[id]?.name ?? '';
export const rankName: Record<Rank, string> = { base: '', technique: 'technique', super: 'super', ultime: 'ultime' };
/** « de Rhosk », « d’Orla » */
export const of = (name: string): string => (/^[AEIOUYÉÈH]/i.test(name) ? `d’${name}` : `de ${name}`);

export const WHY: Record<Refusal, string> = {
  arret: 'Pas à ce moment-là', pa: 'Pas assez de PA', rien: 'Aucun coup annoncé', attente: 'Relais pas encore prêt', ko: 'Hors de combat', occupe: 'Déjà en action', cible: 'Cible déjà à terre', annonce: 'Un coup est déjà annoncé', seul: 'Personne à appeler',
};
/** the same on a command's narrow second line */
export const WHY_SHORT: Partial<Record<Refusal, string>> = { rien: 'rien ne vient', ko: 'hors de combat', occupe: 'en action', annonce: 'impossible', seul: 'personne' };
/** what a called ally's blow is for, in one word */
export const CALL_WORD: Record<string, string> = { k_feint: 'efface', m_shoulder: 'ouvre', m_smite: 'achève' };
export const HOW_SHORT = { frappe: 'en frappant', garde: 'en garde', place: 'prend la place' } as const;
export const HOW = { frappe: 'Entre en frappant', garde: 'Entre en garde', place: 'Prend la place' } as const;
export const HOW_LONG = {
  frappe: 'Ton coup vient de toucher : son premier coup part 40 % plus vite.',
  garde: 'Entre en garde et reçoit le coup annoncé à ta place.',
  place: 'Prend simplement la place ; l’autre va souffler en réserve.',
} as const;

/** the hints: each once, at the first moment it is true (hud.ts); `[..]` a key's cap */
export const HINTS = {
  start: 'Le temps est arrêté. Choisis une action : sa marque se pose sur ta ligne, à l’instant où le coup tombera.',
  before: 'Ce qui est à gauche de ta marque tombe avant ton coup. Le reste attend.',
  heavy: 'Gros coup annoncé. Finis tes actions juste avant : une garde prise dans la zone dorée devient une parade.',
  menace: 'Ce coup tombera avant le tien. Continue et encaisse, ou renonce pour te défendre.',
  reaction: 'Il a vu venir ton coup. Continue quand même, ou change d’action pour 1 PA.',
  points: 'Tu as assez de PA pour une compétence. Elles servent à ouvrir, à briser ou à achever.',
  open: 'Adversaire à découvert : tes coups sont critiques et rapportent 1 PA de plus.',
  gauge: 'Ta jauge de rupture monte, surtout quand tu gardes. Pleine, elle te met hors jeu 6 s.',
  relay: 'Ton coup a touché : fais entrer une alliée, son premier coup partira plus vite.',
  relayGuard: 'Un coup arrive : une alliée peut entrer en garde et le recevoir à ta place.',
  call: 'Une alliée a assez de PA : appelle-la, elle frappe une fois pendant que tu continues.',
} as const;
export type HintId = keyof typeof HINTS;

/** the second rules, « les enchaînements » (chain.ts, journal Passe TM8) */
export const CHAIN_WHY = { arret: 'Pas maintenant', pa: 'Pas assez de PA', rien: 'Aucun coup ne suit cette action', attente: 'L’équipe vient d’agir : un échange d’attente', ko: 'Hors de combat', occupe: 'Déjà en action', cible: 'Cible déjà à terre', seul: 'Personne à appeler', rupture: 'En rupture : seule une alliée peut agir', deja: 'Déjà dans l’enchaînement' } as const;
export const CHAIN_SHORT = { arret: 'impossible', pa: '', rien: 'rien ne suit', attente: 'au prochain tour', ko: 'hors de combat', occupe: 'en action', cible: 'à terre', seul: 'personne', rupture: 'en rupture', deja: 'déjà choisi' } as const;
export const CHAIN_HINTS = {
  start: 'Choisis deux actions : elles partent d’un trait. La suite se lit de gauche à droite.',
  second: 'La 2e action complète l’enchaînement et le lance. Après, plus de retour en arrière.',
  link: 'Deux coups qui touchent sans être interrompus : le second frappe 25 % plus fort.',
  heavy: 'Gros coup : une garde juste avant devient une parade, et l’ouvre pour 2 coups.',
  foeGuard: 'L’adversaire se garde : tes coups portent peu. Feinte et Tourbillon passent mieux.',
  foeDodge: 'L’adversaire esquivera ton 1er coup : commence par une simple attaque, ou couvre-toi.',
  charge: 'Il prépare un très gros coup pour le prochain échange. Brise-le ou efface-le avant.',
  team: 'Une alliée qui entre après un coup qui touche frappe aussitôt ; sinon, elle se garde.',
  open: 'Adversaire à découvert : tes prochains coups sont critiques.',
} as const;
export type ChainHint = keyof typeof CHAIN_HINTS;
