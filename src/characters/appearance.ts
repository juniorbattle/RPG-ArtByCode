import type { LookPart } from './HeroLook';

/** The player's choice of Ren's colours (the operator's sheet of journal Passe PR6: R1 « Elles tiennent telles quelles », V1 « Oui, purement visuel », O1 « Pas en V1 : préparer
 *  seulement le code d’apparence »; built in journal Passe PR7): the skin, the hair, the eyes and the cloak, chosen on the page after the name (src/ui/lookPage.ts), fixed for the game, kept in its
 *  save as a short code under a version number (`3.tan.steel.ivory.own.ren`, the silhouette last: journal Passe PR17) and read by no rule of the game. Pure and light: the ramps themselves are art-lab/characters/variants/hero.json's,
 *  read by HeroLookCast.ts, which wears the page's look. `own` keeps the sheet's own colours (for the cloak, its indigo). */
export type Appearance = Record<LookPart, string> & { silhouette: Silhouette };
/** which of Ren's two silhouettes (the operator's sheet of journal Passe PR11: « B · L’aventurière », S5 « Une étape avant les couleurs »; built in journal Passe PR17): `ren` the
 *  first, `adventurer` the second. Purely visual: it changes no rule */
export type Silhouette = 'ren' | 'adventurer';
export const SILHOUETTES: readonly Silhouette[] = ['ren', 'adventurer'];

export const OWN = 'own';
/** what the page offers, in its order, seven a line; more than R1's list at the operator's word of 28/12/2026: « On devrait avoir des couleurs supplementaire comme plus fonce ou autres » */
export const CHOICES: Readonly<Record<LookPart, readonly string[]>> = {
  skin: [OWN, 'light', 'medium', 'tan', 'brown', 'dark', 'ebony'],
  hair: [OWN, 'chestnut', 'auburn', 'copper', 'ash', 'blond', 'silver', 'steel', 'grey', 'dark', 'blue', 'crimson', 'violet', 'green'],
  // journal Passe PR9, the operator's « il faudra aussi gerer la couleur des yeux qui n'y est pas »; `own` = the sheets' brown
  eyes: [OWN, 'amber', 'green', 'blue', 'grey', 'violet', 'red'],
  cloak: ['ivory', OWN, 'black', 'crimson', 'forest', 'brown', 'ochre'],
};
/** the look of the game since journal Passe PR4 (tan skin, steel hair, ivory cloak, the sheets' own eyes): the starting choice, and what a game that says nothing wears */
export const DEFAULT_LOOK: Readonly<Appearance> = { skin: 'tan', hair: 'steel', eyes: OWN, cloak: 'ivory', silhouette: 'ren' };

/** the code's version: a later one may add a part (a haircut), and the former ones still read as they did. 1: the skin, the hair and the cloak (his eyes the sheets' own, the first
 *  silhouette); 2: the eyes after them; 3: the silhouette last */
export const LOOK_VERSION = 3;
const PARTS: readonly LookPart[] = ['skin', 'hair', 'cloak', 'eyes'];
const READ: Readonly<Record<string, readonly LookPart[]>> = { 1: PARTS.slice(0, 3), 2: PARTS, 3: PARTS };

export const lookCode = (a: Appearance): string => [LOOK_VERSION, ...PARTS.map((m) => a[m]), a.silhouette].join('.');

/** a code read back, or null when it is not one of a known version with choices the page offers */
export function readLook(code: string | null | undefined): Appearance | null {
  const [v, ...rest] = (code ?? '').split('.'), parts = Object.hasOwn(READ, v) ? READ[v] : null;
  if (!parts) return null;
  // (version 3 says the silhouette after the colours; the former ones wear the first)
  const silhouette = v === '3' ? rest.pop() as Silhouette : DEFAULT_LOOK.silhouette;
  if (!SILHOUETTES.includes(silhouette) || rest.length !== parts.length || !parts.every((m, i) => CHOICES[m].includes(rest[i]))) return null;
  return { ...DEFAULT_LOOK, ...Object.fromEntries(parts.map((m, i) => [m, rest[i]])), silhouette };
}

/** the ramps a look asks for: nothing for a material kept in the sheet's own colours */
export const rampsOf = (a: Readonly<Record<LookPart, string>>): Partial<Record<LookPart, string>> => Object.fromEntries(PARTS.filter((m) => a[m] !== OWN).map((m) => [m, a[m]]));

/** the look this page wears: the game's, set once before anything is drawn (src/ui/play.ts); the title screen's town and « Explore the district » keep the starting one */
let worn: Appearance = { ...DEFAULT_LOOK };
export const wearLook = (code: string | null | undefined): void => { worn = readLook(code) ?? { ...DEFAULT_LOOK }; };
export const wornLook = (): Appearance => worn;
