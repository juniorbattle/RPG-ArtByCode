/** The training the player keeps (the operator's QT-3 « Permanent, avec un plafond par statistique (de l’ordre de +3, la vie +60) », journal Passes CC17 / CC21), the pure bookkeeping of
 *  a version 2 game's sessions, kept apart from the gear (src/simulation/v2gear.ts re-exports it) so the actions that record a session need no import of the shops: a session counts at
 *  once for the next bout (V2State.prep) and, that bout fought, stays (V2State.trained), each stat up to TRAIN_STAT_CAP (src/combat/stats.ts). Pure. */
import type { GameState } from './state';
import { TRAINED_STATS, TRAIN_STAT_CAP, trainGain, trainSessionsMax, type TrainedStat } from '../combat/stats';
import { tx, type TextKey } from '../narrative/text';

/** the sessions a player may take before a bout (read by the guide too, journal Passe TU3) */
export const TRAIN_MAX = 2;

/** the training sessions' stats since the last bout, still waiting (DB7-3): the stat chosen at each, a session recorded before DB7 as Attack (its +5 % damage of before).
 *  The bout fought, they join the training the player keeps (`foldTraining`) */
export function trainedStats(s: GameState): TrainedStat[] {
  const n = Math.min(TRAIN_MAX, s.player.training), chosen = (s.v2?.prep ?? []).filter((k): k is TrainedStat => (TRAINED_STATS as readonly string[]).includes(k)).slice(0, n);
  return [...chosen, ...Array<TrainedStat>(n - chosen.length).fill('atk')];
}

/** the sessions of a stat the player keeps for good (V2State.trained) */
export const trainedKept = (s: GameState, k: TrainedStat): number => Math.max(0, Math.floor(s.v2?.trained?.[k] ?? 0));
/** the sessions each stat has, the kept ones and those waiting for the next bout, never past what the stat takes (TRAIN_STAT_CAP) */
export function trainedCounts(s: GameState): Record<TrainedStat, number> {
  const out = {} as Record<TrainedStat, number>;
  for (const k of TRAINED_STATS) out[k] = trainedKept(s, k);
  for (const k of trainedStats(s)) out[k] += 1;
  for (const k of TRAINED_STATS) out[k] = Math.min(out[k], trainSessionsMax(k));
  return out;
}
/** the sessions a stat still takes (0 = training can raise it no further: the session is refused and says why) */
export const trainRoom = (s: GameState, k: TrainedStat): number => Math.max(0, trainSessionsMax(k) - trainedCounts(s)[k]);
/** what training has given a stat so far, kept and waiting (a session's gain times the sessions) */
export const trainedGain = (s: GameState, k: TrainedStat): number => trainedCounts(s)[k] * trainGain(k);
/** why a session on this stat is refused: training can raise it no further (the operator's QT-3, journal Passe CC21); null while it takes more */
export const trainCapRefusal = (s: GameState, k: TrainedStat): string | null => (trainRoom(s, k) > 0 ? null : tx('v2.train.cap', { stat: tx(TRAIN_STAT_NAME[k]), max: TRAIN_STAT_CAP[k] }));
/** the figures a session's label and log say: what it gives, what training has given the stat so far (this session included once recorded) and the most it gives */
export const trainFigures = (s: GameState, k: TrainedStat): { n: number; have: number; max: number } => ({ n: trainGain(k), have: trainedGain(s, k), max: TRAIN_STAT_CAP[k] });
/** the stats' names, by stat */
export const TRAIN_STAT_NAME: Record<TrainedStat, TextKey> = { atk: 'stat.atk', def: 'stat.def', end: 'stat.end', viv: 'stat.viv', hp: 'ui.stat.hp' };
/** what training has given each stat that it raised, kept and waiting: the stat, the points it has and the most training gives it (the match sheet says it, the operator's QT-3) */
export function trainSummary(s: GameState): Array<{ stat: TrainedStat; have: number; max: number }> {
  return TRAINED_STATS.filter((k) => trainedGain(s, k) > 0).map((k) => ({ stat: k, have: trainedGain(s, k), max: TRAIN_STAT_CAP[k] }));
}
/** the sessions since the last bout join the training the player keeps, as the bout is fought (src/tournament/pool.ts): the operator's QT-3, journal Passe CC21; nothing is written when none waits */
export function foldTraining(s: GameState): void {
  if (!s.v2 || !trainedStats(s).length) return;
  const c = trainedCounts(s), kept = (s.v2.trained ??= {});
  for (const k of TRAINED_STATS) if (c[k] > trainedKept(s, k)) kept[k] = c[k];
  // the sessions are kept: none waits any more (a bout fought counts them again from none)
  s.player.training = 0; if (s.v2.prep) s.v2.prep = [];
}
