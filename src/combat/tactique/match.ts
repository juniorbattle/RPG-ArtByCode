import type { GameState } from '../../simulation/state';
import { v2KitOf } from '../../simulation/v2';
import { v2Mods, v2Stats } from '../../simulation/v2gear';
import { scoutTier } from '../../simulation/v2scout';
import { SAB, foeBlunted, foeCut, foeGrudge } from '../../simulation/v2sabotage';
import { RIVALS } from '../../narrative/roster';
import { rivalMods } from '../../tournament/pool';
import { autoPrepPoints, autoRound, kitPlaces } from '../autoData';
import { autoSheetOf } from '../autoMatch';
import { LEVEL_POWER, clampLevel } from '../skills';
import { KIT_VIV, RIVAL_SHEETS, type Stage } from '../stats';
import { HABITS, ITEMS, WRITTEN, type FoeDef, type HeroDef, type Scout, type Setup, type Stats } from './data';
import { begin, type State } from './rules';

/** The tactical fight fed by a game (briefs/combat-tactique-entree.md, lot E1, journal Passe TM26): Ren by his statistics, his gear's points, his training, the levels of the skills he brings and
 *  what he knows of his opponent; the opponent by their sheet at the tournament's stage, their preparation, an injury, a sabotage of the eve. No page of the game reads it yet: the game keeps its
 *  present duel (src/combat/autoMatch.ts) until lot E5; the laboratory (tools/combat-tactique/jeu.mjs) and the tests do. Pure.
 *
 *  Not read yet, for lot E3: the gear's effects beside its points, the harmful states, the skills of WRITTEN's gaps (`missing`), the plans a rival changes to, the items one owns (the bag is full). */

/** the numbers of the fight in the game: the operator's EN-2 « ×1,2 à ×1,5, plus pour la finale et les boss (décision A3 : remplace « ×3 au plus ») » and EN-7 « Comme ton duel partout, 20 à 25 »:
 *  the length is set by what the blows take on both sides, never by the opponents' health */
export const TACTIQUE = {
  /** damage at equal statistics for a move of the data, Ren's and the opponents'; what Ren's blows weigh on a gauge */
  ren: 0.34, foe: 2.8, brk: 2.1,
  /** the share of a blow his guard holds: at Defence 10, a point more, its bounds */
  cut: { at10: 0.6, per: 0.005, min: 0.55, max: 0.7 },
  /** an opponent's health against the one Ren is expected to have by then (`ref`: the pool's three rounds, the bracket, the final), then held between the bounds against the one he has */
  life: { vessa: 1.2, rhosk: 1.45, marek: 1.35 } as Record<string, number>,
  ref: { pool: [300, 345, 385], bracket: 420, final: 450 }, bounds: [[1.2, 1.5], [1.2, 1.5], [1.35, 1.7]] as ReadonlyArray<readonly [number, number]>, finalLife: 1.15,
  /** the opponents' Attack, Defence and Endurance against their sheet of the pool, by stage: Ren's gear and training grow as much */
  growth: [1.3, 1.5, 1.8] as number[],
  /** each opponent's race, by stage: what their blows take (`hit`), what they take from Ren's (`take`); fitted together (tools/combat-tactique/jeu.mjs fit) */
  race: { vessa: { hit: [0.51, 0.63, 0.84], take: [0.39, 0.49, 0.58] }, rhosk: { hit: [0.54, 0.73, 1.3], take: [0.79, 0.98, 1.21] }, marek: { hit: [0.46, 0.59, 0.73], take: [0.96, 1.23, 1.39] } } as Record<string, { hit: number[]; take: number[] }>,
};

export interface TactiqueBout { setup: Setup; hero: HeroDef; foe: FoeDef; scout: Scout; /** the skills he brings that the tactical fight does not know yet */ missing: string[] }
/** the opponents whose habits are written */
export const hasHabits = (id: string): boolean => id in HABITS;

const round1 = (x: number): number => Math.round(x * 10) / 10;
/** an opponent's statistics at a stage, their preparation's Attack points in */
export function foeStats(id: string, stage: Stage, preparation: number): Stats {
  const b = RIVAL_SHEETS[id], k = TACTIQUE.growth[stage];
  return { atk: b.atk * k + autoPrepPoints(preparation), def: b.def * k, end: b.end * k, viv: stage === 0 ? b.viv : KIT_VIV[id] };
}
/** an opponent's health in a fight against a Ren of `hp` */
export function foeLife(id: string, stage: Stage, round: number, hp: number): number {
  const T = TACTIQUE, ref = stage === 0 ? T.ref.pool[round] : stage === 1 ? T.ref.bracket : T.ref.final, [low, top] = T.bounds[stage];
  return round1(Math.min(top * hp, Math.max(low * hp, ref * T.life[id] * (stage === 2 ? T.finalLife : 1))));
}

/** Ren and an opponent as the tactical fight takes them, from the state now; `day`: the day of the tournament's bout they are for (a sabotage of its eve) */
export function tactiqueFightersFor(st: GameState, foeId: string, stage: Stage, round = stage === 0 ? autoRound(st.day) : 0, day?: number): TactiqueBout {
  if (!hasHabits(foeId)) throw new Error(`tactique: ${foeId} has no habits written yet`);
  const T = TACTIQUE, a = v2Stats(st), mods = v2Mods(st), kit = v2KitOf(st), places = kitPlaces(kit.loadout).filter((id): id is NonNullable<typeof id> => !!id), known = places.filter((id) => WRITTEN.includes(id));
  const hp = round1(a.hp * (mods.hp ?? 1)), cut = Math.min(T.cut.max, Math.max(T.cut.min, T.cut.at10 + (a.def - 10) * T.cut.per));
  const hero: HeroDef = {
    id: 'ren', name: st.player.name, hp, atk: T.ren, brk: T.brk, cut, stats: { atk: a.atk, def: a.def, end: a.end, viv: a.viv }, taken: mods.taken,
    kit: known, power: Object.fromEntries(known.map((id) => [id, LEVEL_POWER[clampLevel((kit.levels as Record<string, number>)[id] ?? 1) - 1]])),
  };
  const c = st.competitors[foeId], grudge = day !== undefined ? foeGrudge(st, day, foeId) : 0, s = foeStats(foeId, stage, (c?.preparation ?? 0) + grudge);
  if (day !== undefined && foeBlunted(st, day, foeId)) s.atk *= 1 - SAB.blade;
  const foe: FoeDef = {
    ...HABITS[foeId], id: foeId, name: RIVALS[foeId].name, hp: round1(foeLife(foeId, stage, round, hp) * (c ? rivalMods(c).hp ?? 1 : 1)), atk: T.foe * T.race[foeId].hit[stage], brk: 1, cut: 0.5, stats: s,
    taken: T.race[foeId].take[stage] * (day !== undefined && foeCut(st, day, foeId) ? SAB.force : 1),
  };
  return { setup: { id: 'jeu', dmg: 1, brk: 1, bag: Object.fromEntries(ITEMS.map((id) => [id, 1])), grain: 10 }, hero, foe, scout: scoutTier(st, foeId), missing: places.filter((id) => !known.includes(id)) };
}
/** the player's bout of the day, or the challenge waiting, in the tactical fight; null when there is none, or against someone whose habits are not written yet */
export function tactiqueBoutOf(st: GameState, kind: 'bout' | 'challenge' = 'bout'): (TactiqueBout & { foeId: string; seed: number; stage: Stage; round: number }) | null {
  const sh = autoSheetOf(st, kind), id = sh?.sides[1].fighters[0].id; if (!sh || !id || !hasHabits(id)) return null;
  const stage = sh.stage ?? 0, round = stage === 0 ? autoRound(st.day) : 0;
  return { ...tactiqueFightersFor(st, id, stage, round, kind === 'bout' ? st.day : undefined), foeId: id, seed: (sh.seed ^ 0x2545f491) >>> 0, stage, round };
}
/** the fight, ready for its first exchange */
export const tactiqueStart = (b: TactiqueBout, seed: number): State => begin(b.setup, [b.hero], [b.foe], seed, b.scout);
