import type { GameState } from '../simulation/state';
import { trained } from '../simulation/v2';
import { autoFightersFor } from '../combat/autoMatch';
import { AUTO_RULES, autoDuel, autoGaugeDecay, isBlow, type AutoCommand, type AutoFighter, type AutoResult } from '../combat/auto';
import { GAUGE_SHARE, SPEED_AT, type LessonId } from './duelTutorial';
import { hashString, mix32 } from '../core/rng';

/** The training bout (the operator's request of 2026-11-29, word for word « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut
 *  du jeu avant de commencer le tournoi ou defi contre quelqu'un », and his sheet EN-1 to EN-9, journal Passe EN1): a bout against Master Corvin on the lists, played by the
 *  player's hand (one bout, the operator's AU-2 « A · Tout à la main, un seul duel », journal Passe RT2, which replaces EN-5's three parts) with nothing at stake (EN-3: no health, wound, vigour, card, coin, slot, line of the tournament, the log or the notebook, and nothing in the game's
 *  fingerprint: the only trace is the mark `V2State.$trained`, a « $ » key kept with the save). Corvin fights on his approved townsfolk template (src/narrative/npcFighters.ts)
 *  at a pupil's strength; the bout is one the game picks (EN-2: a seed of the duel, searched, where every moment the lessons teach comes up, the duel's rules and numbers
 *  untouched). The player's kit, plan and gear are the ones he has. Pure. */

/** the fighter the player trains against (EN-1) */
export const TRAIN_FOE = 'corvin';
/** Master Corvin's strength, whatever the player's own: his numbers are Ren's own × these (his kit and weapon are his), so the bout is the same sort of bout for a game at its start and
 *  for one late, never a mannequin and never a bout the plan cannot lose (tools/training-lab.mjs). The operator's « Oui, les deux » of 26/12/2026, after his first remark of his trial
 *  (« le heros tombe trop facilement en rupture ou le contraire il est plus dur pour le rival/adversaire de tomber en rupture [...] les super et competences offesnsive se font souvent
 *  garder/esquiver »), journal Passes JR1 / JR2: Ren's Endurance and Defence, so that both break as easily and his guard is no better than Ren's; what makes him strong is his health and
 *  his arm. It replaces one factor on the five (1.27 at the last), under which Ren was broken 1.8 times a bout and Corvin once in a hundred, 68 % of Ren's skill blows guarded or dodged. The health and the arm 2 and 2 before the skills broke a fighter two or three
 *  times a bout (journal Passe JR3): Ren by the plan then won 96 % of them; about three in four again */
export const TRAIN_STRENGTH = { hp: 2.7, atk: 2.2, def: 1, end: 1, viv: 1.1 } as const;
/** what he answers of Ren's skills, paid in action points like a rival's (PQ-12's rule, src/combat/auto.ts `AutoStyle.react`), in place of the guard by chance, twice as likely against
 *  a skill, that the townsfolk's templates keep: enough for the lesson of the guard and the dodge, few enough for the player to see what his skills do */
export const TRAIN_REACT = { guard: 0.2, dodge: 0.05 } as const;

/** Ren and Master Corvin as the training builds them from a game's state, now (the kit, the order, the gear and the stats the player has; what is set on the training's sheet is
 *  never kept: the state given is the page's copy). The training is played by hand whatever the kit's mode says; `hand: false` is the plan's duel, the measure of Corvin's
 *  strength (tools/training-lab.mjs) */
export function trainingFighters(s: GameState, o: { hand?: boolean } = {}): { ren: AutoFighter; foe: AutoFighter } {
  const f = autoFightersFor(s, TRAIN_FOE, 0, 0, {});
  // on the lists Master Corvin keeps to his protection: the blow of his weapon is for a fight in town (journal Passe HB2)
  const keep = f.foe.skills.map((a) => !!a.ward);
  const k = TRAIN_STRENGTH, foe: AutoFighter = { ...f.foe, skills: f.foe.skills.filter((_, i) => keep[i]), ...(f.foe.tactic ? { tactic: f.foe.tactic.filter((_, i) => keep[i]) } : {}), hp: f.ren.hp * k.hp, atk: f.ren.atk * k.atk, def: f.ren.def * k.def, end: f.ren.end * k.end, viv: f.ren.viv * k.viv, style: { ...(f.foe.style ?? { dodge: 1, guard: 1 }), react: { ...TRAIN_REACT } } };
  const ren: AutoFighter = { ...f.ren, hand: o.hand ?? true };
  return { ren, foe };
}

/** the first time each lesson opens in a duel, read from its script alone (the tests' oracle of tests/tutorial.test.mjs, journal Passe LC5, as the replay's events open them):
 *  a blow that is not its action's first, a guard or a dodge, a skill or a heavy blow landing, a target's gauge a third full at a blow, a break, Ren charging a skill, an
 *  opening (an opener's first blow landing, a big action's first blow dodged, an interruption, a parry), a clash; the clock's lesson at SPEED_AT; none at the K.O. or after */
export function lessonsInScript(r: AutoResult, ren: AutoFighter, foe: AutoFighter): Partial<Record<LessonId, number>> {
  const log = r.log ?? [], light = new Set([ren.light.id, foe.light.id]), first: Partial<Record<LessonId, number>> = { start: 0 }, fresh: Record<string, boolean> = {};
  const acts = new Map<string | undefined, AutoFighter['light']>([ren.light, ...ren.skills, foe.light, ...foe.skills].map((a) => [a.id, a] as const));
  const G = AUTO_RULES.gauge;
  // a target's gauge just after a blow: the next line's trace (written before its own blow fills anything) with its decay undone
  const after = (i: number, k: 0 | 1): number => {
    const e = log[i], n = log[i + 1];
    const es = e.s ?? [0, 0], ns = n?.s ?? [0, 0];
    if (es[k] >= G.max) return G.max;
    if (!n) return 0;
    if (n.ev === 'break' && ns[k] >= G.max) return G.max;
    return ns[k] > 0 ? ns[k] + autoGaugeDecay((k ? foe : ren).end) * (n.t - e.t) : 0;
  };
  const put = (id: LessonId, t: number): void => { if (!(id in first)) first[id] = t; };
  const koAt = log.find((e) => e.hp !== undefined && e.hp <= 0)?.t ?? Infinity;
  for (const [i, e] of log.entries()) {
    if (e.t >= koAt) break;
    // the points' lines (journal Passe CC10) are no blow: a `pay` between a charge and its blow must not make the blow look like a later one of a chain
    if (e.ev === 'afflict' || e.ev === 'tick' || e.ev === 'pay' || e.ev === 'refuse') continue;
    if (e.ev === 'charge') {
      fresh[e.who] = true; if (e.who === ren.id && e.act !== ren.light.id) put('charge', e.t);
      // the opponent starts a skill that strikes (the parry zone shows on its bar): the lesson of the answers
      const a = e.who === foe.id ? acts.get(e.act) : undefined; if (a && a.kind === 'skill' && isBlow(a)) put('answer', e.t);
      continue;
    }
    if (e.ev === 'break') { put('break', e.t); continue; }
    if (e.ev === 'clash') { if (!e.beat) put('clash', e.t); continue; }
    if (e.ev === 'parry' || e.ev === 'interrupt') { put('open', e.t); continue; }
    if (e.ev === 'ward' || e.ev === 'boost') { fresh[e.who] = false; continue; }
    const follow = !fresh[e.who]; fresh[e.who] = false;
    const act = acts.get(e.act);
    if (!follow && act && ((e.ev !== 'dodged' && act.role === 'opener') || (e.ev === 'dodged' && act.kind !== 'light'))) put('open', e.t);
    if (follow) put('combo', e.t);
    // a light hit of the player's that lands gives a point; a critical hit says itself
    if (e.ev === 'hit' && e.who === ren.id && (light.has(e.act ?? '') || e.crit)) put('points', e.t);
    if (e.ev === 'hit' && e.crit) put('crit', e.t);
    if (e.ev !== 'hit' && !e.miss) put('react', e.t);
    if (e.ev === 'hit' && !light.has(e.act ?? '')) put('form', e.t);
    if (e.ev !== 'dodged' && after(i, e.who === ren.id ? 1 : 0) >= G.max * GAUGE_SHARE) put('gauge', e.t);
  }
  if (SPEED_AT < koAt) put('speed', SPEED_AT);
  return first;
}

/** the lessons the training's duel is searched to reach (every one but the hand's own, said as the bout begins, and the answers': Master Corvin carries one protection and no skill
 *  that strikes, so nothing of his can be answered; that lesson stays for the first bout where an opponent charges one, journal Passe CC25) */
export const TRAIN_LESSONS: readonly LessonId[] = ['start', 'charge', 'points', 'combo', 'react', 'crit', 'form', 'gauge', 'break', 'open', 'clash', 'speed'];
/** the seeds tried, at most (the search keeps the one reaching the most lessons when none reaches them all) */
export const TRAIN_TRIES = 200;

/** the seeds the search tries for a game: its own, by the game (never a real bout's seed) */
export function trainingSeeds(s: GameState): number[] {
  const base = mix32(s.seed, hashString('train:1'));
  return Array.from({ length: TRAIN_TRIES }, (_, i) => mix32(base, i + 1) >>> 0 || 1);
}

/** the presses of a modelled player, the next of the four every `every` seconds from `from`: what the seed is picked by */
export function modelHand(ren: AutoFighter, from: number, every: number): AutoCommand[] {
  return Array.from({ length: Math.ceil(240 / every) }, (_, i) => ({ t: from + i * every, skill: ren.skills[i % ren.skills.length].id }));
}
/** a quick hand and a slow one (from, every), in seconds */
export const TRAIN_HANDS: ReadonlyArray<readonly [number, number]> = [[1, 2], [4, 6]];

/** EN-2 under AU-2 (the operator's « toutes ne sont plus garanties au premier essai »): the bout's seed is the first where a quick hand and a slow one both meet every lesson;
 *  else the one where the lesser of the two meets the most, then their sum. `result`: the duel with no press yet, which the arena plays until the player presses; `reached`: the
 *  lessons both modelled hands meet */
export function pickTrainingSeed(s: GameState, ren: AutoFighter, foe: AutoFighter): { seed: number; reached: LessonId[]; result: AutoResult } {
  const hands = TRAIN_HANDS.map(([from, every]) => modelHand(ren, from, every));
  let best: { seed: number; reached: LessonId[]; key: number } | null = null;
  for (const seed of trainingSeeds(s)) {
    const met = hands.map((commands) => { const got = lessonsInScript(autoDuel(ren, foe, seed, { log: true, trace: true, commands }), ren, foe); return TRAIN_LESSONS.filter((l) => l in got); });
    const key = Math.min(...met.map((m) => m.length)) * 100 + met.reduce((n, m) => n + m.length, 0);
    if (!best || key > best.key) best = { seed, reached: met[0].filter((l) => met.every((m) => m.includes(l))), key };
    if (met.every((m) => m.length === TRAIN_LESSONS.length)) break;
  }
  return { seed: best!.seed, reached: best!.reached, result: autoDuel(ren, foe, best!.seed, { log: true, trace: true }) };
}

export { trained };

/** the training's own set-up, from its match sheet to its arena (the page is reloaded between the two): the kit the player set there (order, skills), kept for the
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
