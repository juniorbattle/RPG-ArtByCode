/** The rule of the duel's cinematics (journal Passe CI2), data alone: the guide reads its numbers (src/ui/tutorial.ts) without loading the arena's replay (src/arena/cine.ts). */

/** a cinematic's tier (the operator's note on CI-2, word for word « comme dans street fighter, utiliser nos cinematiques pour les super et les ultra [...] l'ecran
 *  noir ne serait pas integre lors du super mais l'animation plus simple serait tout de meme bien orchester ! »): `ultra` in the black void, `super` in the arena */
export type CineTier = 'ultra' | 'super';
/** when an action lands « totalement »: `hit` every blow of the action lands (neither guarded, dodged, parried, interrupted nor lost in a clash); `open` and in an
 *  opening or a break (CI-3 « Et seulement dans une faille ou une rupture ») */
export type CineLand = 'hit' | 'open';
/** `free`: this tier plays every time it lands, outside `max` and `gap` (the workshop of journal Passe SK1: the operator's « si c'est la competences ultime alors la
 *  cinematique doit se jouer en tout temps, des lors que'elle reussit »); its cinematics still count for the `gap` of the others */
export interface CineTierRule { tier: CineTier; roles: readonly string[]; land: CineLand; free?: boolean }
export interface CineRule {
  tiers: readonly CineTierRule[];
  /** whose skills: Ren's alone, or both fighters' */
  side: 'ren' | 'both';
  /** at most this many a bout (the first ones), and at least `gap` seconds of the duel between two */
  max?: number; gap?: number;
  /** the blow that ends the bout always plays one when it is a skill of a tier, landing in full, whatever `land`, `max` and `gap` */
  ko?: boolean;
}

/** The rule the operator decided on the sheet https://claude.ai/artifact/2Ut19phdR8vySTVzAU1a98 (journal Passe CI2), then on the skills' structure's
 *  https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX (journal Passe SK2): his answer of 15/11/2026, word for word « si c'est la competences ultime alors la
 *  cinematique doit se jouer en tout temps, des lors que'elle reussit », and SK-5 « Sans plafond pour les ultimes ; les supers 3 au plus, 20 s entre deux »: an
 *  ultimate (an exploit) plays every time it lands in full, outside the cap (CI-3's « Et seulement dans une faille ou une rupture » left); before that, word for word: CI-2 « Les ultimes seules (les
 *  exploitations) » with its note (the supers for the strong skills, without the black screen), CI-3 « Et seulement dans une faille ou une rupture » for the
 *  ultras and, for the supers, his answer « Super : chaque coup touche (Recommended) » (a breaker never lands in an opening: measured 0 a bout), CI-4 « Les deux
 *  combattants », CI-5 « Au plus 3, 20 s entre deux, le K.O. toujours »; since the sheet of new skills (the sheet https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV, journal Passe SK4) the Finishing Blow, an ultimate of the role « finir »
 *  (NC-9 « Garder la règle »: « finir » donne une ultime), plays as the exploits (NC-3: « Sa cinématique se joue à chaque réussite, comme toute ultime (SK-5) »); so does the Last Stand
 *  (the sheet https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, journal Passe SK5, NK-12 « Une ultime, la cinématique de l’Estoc »: an ultimate of the role « dernier sursaut », the Thrust's recipe) */
export const CINE_RULE: CineRule = {
  tiers: [{ tier: 'ultra', roles: ['exploit', 'finisher', 'laststand'], land: 'hit', free: true }, { tier: 'super', roles: ['breaker', 'rend', 'winded', 'hobble', 'crack', 'daze'], land: 'hit' }],
  side: 'both', max: 3, gap: 20, ko: true,
};

/** How much later than a moment's last blow the replay may date that blow (journal Passe VX31). A moment's times come from the duel's log, rounded to the hundredth;
 *  the replay stamps an event with its own clock, the step (1/120 s) at which it reaches the line, so the same blow arrives up to half a hundredth plus a step after
 *  the moment's `end`. With a margin of 1e-6 it arrived about 0.003 s late in most cinematics and was told twice: once by the cinematic, once by the arena's catch-up
 *  that plays the duel on under it. */
export const CINE_TOLD_SLACK = 0.015;

/** an event the cinematic of `q` has already told, so the arena's catch-up stays silent on it: the blows of its action and the release that sent it (`until` the
 *  moment's `end`). Pure, so the tests hold it against the replay's own events. */
export function toldByCine(e: { type: string; from?: unknown; who?: unknown; action?: unknown; t?: number }, q: { who: string; action: string; until: number } | null): boolean {
  if (!q) return false;
  const late = (e.t ?? 0) <= q.until + CINE_TOLD_SLACK;
  return late && ((e.type === 'impact' && e.from === q.who && e.action === q.action) || (e.type === 'chargeRelease' && e.who === q.who));
}
