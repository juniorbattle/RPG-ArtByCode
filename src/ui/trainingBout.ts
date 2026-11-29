import type { GameState } from '../simulation/state';
import { trained } from '../simulation/v2';
import { autoFightersFor } from '../combat/autoMatch';
import { AUTO_RULES, autoDuel, type AutoFighter, type AutoResult } from '../combat/auto';
import { GAUGE_SHARE, SPEED_AT, type LessonId } from './duelTutorial';
import { hashString, mix32 } from '../core/rng';

/** The training bout (the operator's request of 2026-11-29, word for word « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut
 *  du jeu avant de commencer le tournoi ou defi contre quelqu'un », and his sheet EN-1 to EN-9, journal Passe EN1): a bout against Master Corvin on the lists, the duel
 *  played by the computer with nothing at stake (EN-3: no health, wound, vigour, card, coin, slot, line of the tournament, the log or the notebook, and nothing in the game's
 *  fingerprint: the only trace is the mark `V2State.$trained`, a « $ » key kept with the save). Corvin fights on his approved townsfolk template (src/narrative/npcFighters.ts)
 *  at a pupil's strength; the bout is one the game picks (EN-2: a seed of the duel, searched, where every moment the lessons teach comes up, the duel's rules and numbers
 *  untouched). The player's kit, plan and gear are the ones he has. Pure. */

/** the fighter the player trains against (EN-1) */
export const TRAIN_FOE = 'corvin';
/** a pupil's strength, whatever the player's own: Master Corvin's five numbers are Ren's own × this (his kit and weapon are his), so the bout is the same sort of bout for a
 *  game at its start and for one late (measured by tools/training-lab.mjs: Ren by the plan wins 56 % of them at the start, 92 % with a 1.5 times stronger sheet; about two
 *  minutes), never a mannequin and never a bout the plan cannot lose */
export const TRAIN_MIRROR = 1.2;

export interface TrainBout { ren: AutoFighter; foe: AutoFighter; seed: number; hand: boolean }

/** Ren and Master Corvin as the training builds them from a game's state, now (the kit, the plan, the gear and the stats the player has; the plan kept for Corvin is the
 *  training's own, set on its sheet and never kept: the state given is the page's copy). `hand`: the second part's manual bout (the hand whatever the kit's mode says) */
export function trainingFighters(s: GameState, o: { hand?: boolean } = {}): { ren: AutoFighter; foe: AutoFighter } {
  const f = autoFightersFor(s, TRAIN_FOE, 0, 0, {});
  const k = TRAIN_MIRROR, foe: AutoFighter = { ...f.foe, hp: f.ren.hp * k, atk: f.ren.atk * k, def: f.ren.def * k, end: f.ren.end * k, viv: f.ren.viv * k };
  const ren: AutoFighter = o.hand ? { ...f.ren, hand: true } : { ...f.ren, hand: false };
  return { ren, foe };
}

/** the first time each lesson opens in a duel, read from its script alone (the tests' oracle of tests/tutorial.test.mjs, journal Passe LC5, as the replay's events open them):
 *  a blow that is not its action's first, a guard or a dodge, a skill or a heavy blow landing, a target's gauge a third full at a blow, a break, Ren charging a skill, an
 *  opening (an opener's first blow landing, a big action's first blow dodged, an interruption, a parry), a clash; the clock's lesson at SPEED_AT; none at the K.O. or after */
export function lessonsInScript(r: AutoResult, ren: AutoFighter, foe: AutoFighter): Partial<Record<LessonId, number>> {
  const log = r.log ?? [], light = new Set([ren.light.id, foe.light.id]), first: Partial<Record<LessonId, number>> = { start: 0 }, fresh: Record<string, boolean> = {};
  const acts = new Map<string | undefined, AutoFighter['light']>([ren.light, ren.heavy, ...ren.skills, foe.light, foe.heavy, ...foe.skills].map((a) => [a.id, a] as const));
  const G = AUTO_RULES.gauge;
  // a target's gauge just after a blow: the next line's trace (written before its own blow fills anything) with its decay undone
  const after = (i: number, k: 0 | 1): number => {
    const e = log[i], n = log[i + 1];
    const es = e.s ?? [0, 0], ns = n?.s ?? [0, 0];
    if (es[k] >= G.max) return G.max;
    if (!n) return 0;
    if (n.ev === 'break' && ns[k] >= G.max) return G.max;
    return ns[k] > 0 ? ns[k] + G.decay * (n.t - e.t) : 0;
  };
  const put = (id: LessonId, t: number): void => { if (!(id in first)) first[id] = t; };
  const koAt = log.find((e) => e.hp !== undefined && e.hp <= 0)?.t ?? Infinity;
  for (const [i, e] of log.entries()) {
    if (e.t >= koAt) break;
    if (e.ev === 'afflict' || e.ev === 'tick') continue;
    if (e.ev === 'charge') { fresh[e.who] = true; if (e.who === ren.id && e.act !== ren.light.id) put('charge', e.t); continue; }
    if (e.ev === 'break') { put('break', e.t); continue; }
    if (e.ev === 'clash') { if (!e.beat) put('clash', e.t); continue; }
    if (e.ev === 'parry' || e.ev === 'interrupt') { put('open', e.t); continue; }
    if (e.ev === 'ward' || e.ev === 'boost') { fresh[e.who] = false; continue; }
    const follow = !fresh[e.who]; fresh[e.who] = false;
    const act = acts.get(e.act);
    if (!follow && act && ((e.ev !== 'dodged' && act.role === 'opener') || (e.ev === 'dodged' && act.kind !== 'light'))) put('open', e.t);
    if (follow) put('combo', e.t);
    if (e.ev !== 'hit' && !e.miss) put('react', e.t);
    if (e.ev === 'hit' && !light.has(e.act ?? '')) put('form', e.t);
    if (e.ev !== 'dodged' && after(i, e.who === ren.id ? 1 : 0) >= G.max * GAUGE_SHARE) put('gauge', e.t);
  }
  if (SPEED_AT < koAt) put('speed', SPEED_AT);
  return first;
}

/** the lessons the training's duel is searched to reach (every one of the auto bout's; the manual lesson is the second part's) */
export const TRAIN_LESSONS: readonly LessonId[] = ['start', 'charge', 'combo', 'react', 'form', 'gauge', 'break', 'open', 'clash', 'speed'];
/** the seeds tried, at most (the search keeps the one reaching the most lessons when none reaches them all) */
export const TRAIN_TRIES = 200;

/** the seeds the search tries for a game: its own, by the game and the fighters' make-up (never a real bout's seed) */
export function trainingSeeds(s: GameState, part: number): number[] {
  const base = mix32(s.seed, hashString(`train:${part}`));
  return Array.from({ length: TRAIN_TRIES }, (_, i) => mix32(base, i + 1) >>> 0 || 1);
}

/** EN-2: the duel the game picks for the first part: the first seed where every lesson comes up; else the one that reaches the most (then the first of them) */
export function pickTrainingSeed(s: GameState, ren: AutoFighter, foe: AutoFighter): { seed: number; reached: LessonId[]; result: AutoResult } {
  let best: { seed: number; reached: LessonId[]; result: AutoResult } | null = null;
  for (const seed of trainingSeeds(s, 1)) {
    const result = autoDuel(ren, foe, seed, { log: true, trace: true });
    const got = lessonsInScript(result, ren, foe), reached = TRAIN_LESSONS.filter((l) => l in got);
    if (!best || reached.length > best.reached.length) best = { seed, reached, result };
    if (reached.length === TRAIN_LESSONS.length) break;
  }
  return best!;
}

/** the second part's seed (a bout played by hand: the presses change the script, so no search) */
export const handSeed = (s: GameState): number => trainingSeeds(s, 2)[0];

export { trained };

/** the training's own set-up, from its match sheet to its arena (the page is reloaded between the two): the kit the player set there (order, plan, skills, mode), kept for the
 *  tab's session only, never in the save (EN-3: nothing the training touches is the game's) */
const KIT_KEY = 'cite-du-tournoi.train-kit';
export function keepTrainKit(s: GameState): void { try { sessionStorage.setItem(KIT_KEY, JSON.stringify(s.v2?.kit ?? null)); } catch { /* a private window forgets: the training plays the game's own kit */ } }
export function readTrainKit(): NonNullable<GameState['v2']>['kit'] | null { try { const k = JSON.parse(sessionStorage.getItem(KIT_KEY) ?? 'null'); return k && Array.isArray(k.loadout) ? k : null; } catch { return null; } }
/** the state the training's arena plays from: the game's, with the kit its sheet set (a copy: nothing of it reaches the save) */
export function trainingState(s: GameState): GameState {
  const c: GameState = structuredClone(s), k = readTrainKit();
  if (k && c.v2) c.v2.kit = k;
  return c;
}
