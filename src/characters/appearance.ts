import type { HeroMaterial } from './HeroLook';

/** The player's choice of Ren's colours (the operator's sheet of journal Passe PR6: R1 « Elles tiennent telles quelles », V1 « Oui, purement visuel », O1 « Pas en V1 : préparer
 *  seulement le code d’apparence »; built in journal Passe PR7): the skin, the hair and the cloak, chosen on the page after the name (src/ui/lookPage.ts), fixed for the game, kept in its
 *  save as a short code under a version number (`1.tan.steel.ivory`) and read by no rule of the game. Pure and light: the ramps themselves are art-lab/characters/variants/hero.json's,
 *  read by HeroLookCast.ts, which wears the page's look. `own` keeps the sheet's own colours (for the cloak, its indigo). */
export type Appearance = Record<HeroMaterial, string>;

export const OWN = 'own';
/** what the page offers, in its order, seven a line; more than R1's list at the operator's word of 28/12/2026: « On devrait avoir des couleurs supplementaire comme plus fonce ou autres » */
export const CHOICES: Readonly<Record<HeroMaterial, readonly string[]>> = {
  skin: [OWN, 'light', 'medium', 'tan', 'brown', 'dark', 'ebony'],
  hair: [OWN, 'chestnut', 'auburn', 'copper', 'ash', 'blond', 'silver', 'steel', 'grey', 'dark', 'blue', 'crimson', 'violet', 'green'],
  cloak: ['ivory', OWN, 'black', 'crimson', 'forest', 'brown', 'ochre'],
};
/** the look of the game since journal Passe PR4 (tan skin, steel hair, ivory cloak): the starting choice, and what a game that says nothing wears */
export const DEFAULT_LOOK: Readonly<Appearance> = { skin: 'tan', hair: 'steel', cloak: 'ivory' };

/** the code's version: a later one may add a part (a haircut, a face), and this one still reads as it does today */
export const LOOK_VERSION = 1;
const PARTS: readonly HeroMaterial[] = ['skin', 'hair', 'cloak'];

export const lookCode = (a: Appearance): string => [LOOK_VERSION, ...PARTS.map((m) => a[m])].join('.');

/** a code read back, or null when it is not one of this version with choices the page offers */
export function readLook(code: string | null | undefined): Appearance | null {
  const [v, ...rest] = (code ?? '').split('.');
  if (v !== String(LOOK_VERSION) || rest.length !== PARTS.length || !PARTS.every((m, i) => CHOICES[m].includes(rest[i]))) return null;
  return Object.fromEntries(PARTS.map((m, i) => [m, rest[i]])) as Appearance;
}

/** the ramps a look asks for: nothing for a material kept in the sheet's own colours */
export const rampsOf = (a: Appearance): Partial<Record<HeroMaterial, string>> => Object.fromEntries(PARTS.filter((m) => a[m] !== OWN).map((m) => [m, a[m]]));

/** the look this page wears: the game's, set once before anything is drawn (src/ui/play.ts); the title screen's town and « Explore the district » keep the starting one */
let worn: Appearance = { ...DEFAULT_LOOK };
export const wearLook = (code: string | null | undefined): void => { worn = readLook(code) ?? { ...DEFAULT_LOOK }; };
export const wornLook = (): Appearance => worn;
