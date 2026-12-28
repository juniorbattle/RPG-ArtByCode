/** A new game's seed (the operator's AU-06 « Corriger les deux (graine tirée et montrée ; la version 2 gardée, le défaut dit) », journal Passe AU2): drawn here, in the
 *  interface, never in the simulation, which stays deterministic. An address's own `seed=` wins (the tools' 1842 and every proof); the journal shows the game's seed and
 *  the save keeps it. Six digits at most, so that a player can read it out. */

export const SEED_MAX = 999999;

/** a seed from 1 to SEED_MAX; `rand` a source of 32-bit numbers (the browser's by default, a test's its own) */
export function drawSeed(rand: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0]): number {
  return 1 + ((rand() >>> 0) % SEED_MAX);
}

/** the address « New game » opens: the player's name, the seed drawn for this game and Ren's look (its code, src/characters/appearance.ts) */
export function newGameUrl(name: string, seed: number, look?: string): string {
  return `?play=1&new=1&name=${encodeURIComponent(name)}&seed=${seed}${look ? `&look=${look}` : ''}`;
}
