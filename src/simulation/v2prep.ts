import type { GameState, SlotId } from './state';
import type { ActionDef } from './actions';
import type { Emit } from './advance';
import { isV2 } from './v2';
import { available } from './roles';
import { sandRefusal } from './v2rivals';
import { canonical, fnv64 } from './canonical';
import { hashString, mix32 } from '../core/rng';
import { PLAYER_ID, RIVALS } from '../narrative/roster';
import { tx } from '../narrative/text';
import { autoDuel, autoWinner, type AutoCond, type AutoFighter, type AutoResult } from '../combat/auto';
import { autoFightersFor } from '../combat/autoMatch';
import { RACE_HAND, labReactPolicy } from '../combat/hands';
import { AUTO_FOES, autoPlanOf, autoRound } from '../combat/autoData';
import { boutNote, sumNotes, type BoutNote, type NoteSum } from '../combat/autoNotes';
import { knownPlan, nextBoutOf, scoutTier, watchWhere, type ScoutTier } from './v2scout';
import type { Stage } from '../combat/stats';
import { foeBlunted } from './v2sabotage';

/** The preparation of a bout (lot 3 of « La Brute », the operator's PB-4 « Toutes », briefs/combat-auto.md § 33.5):
 *  - the rehearsal (the proposition's « Au terrain d'entraînement, un créneau : trente combats contre l'ombre du rival repéré, avec ton kit et ton plan. Tu lis tes
 *    chances et tu revois deux combats »): Master Corvin plays the next opponent's shadow, the duel itself thirty times on seeds of its own, with the player's kit, gear
 *    and the plan kept for that rival; the shadow plays the rival's skills by their roles once its style is known (tier 1), its own plan once that is (tier 2,
 *    src/simulation/v2scout.ts); in Ren's place the computer also guards and dodges as the player the race is fitted on (journal Passe CC26); the chances, a win and a loss to watch again, and the notebook's reading of the thirty;
 *  - Master Corvin's notebook: a note after each bout and challenge (src/combat/autoNotes.ts), kept with the game outside its fingerprint.
 *  Pure. */

/** the rehearsal's bouts (the proposition's thirty) */
export const REHEARSAL = { n: 30 };

export interface Rehearsal {
  foe: string; day: number; slot: SlotId; n: number; wins: number; tier: ScoutTier;
  /** the player's side of the set-up when it was rehearsed (Ren as the duel took him, and how the shadow played: by its roles or its plan): the rehearsal holds
   *  « with this plan » while it is the same (the rival's own training goes on meanwhile, slot after slot) */
  key: string;
  /** a won and a lost bout of the thirty, by their seed, to watch again */
  seeds: { win?: number; loss?: number };
  /** both fighters as the thirty duels took them: a bout watched again is the very one rehearsed */
  ren: AutoFighter; shadow: AutoFighter;
  sum: NoteSum;
}

/** the shadow bout of the player's next bout: Ren as he would fight it now (the plan kept for that rival, set on its match sheet: GP-12), the rival at its stage, its plan
 *  by what the player knows of it (tier 1: each skill by its role's automatic; a plan seen: its conditions, `tier` 2, the plan the player saw even when the rival has
 *  changed it since, GP-15: Master Corvin plays what the player knows); null without a next bout */
export function shadowBout(s: GameState): { ren: AutoFighter; foe: AutoFighter; foeId: string; stage: Stage; round: number; tier: ScoutTier; blunted?: boolean } | null {
  const n = nextBoutOf(s);
  if (!n) return null;
  const seen = knownPlan(s, n.foe), tier: ScoutTier = seen !== null ? 2 : scoutTier(s, n.foe), round = n.stage === 0 ? autoRound(n.day) : 0, f = autoFightersFor(s, n.foe, n.stage, round, { day: n.day });
  const plan = seen !== null ? autoPlanOf(AUTO_FOES[n.foe] ? n.foe : 'marek', seen) : null;
  const foe: AutoFighter = { ...f.foe, tactic: f.foe.skills.map((k): AutoCond => (plan ? plan[k.id] ?? 'auto' : 'auto')) };
  return { ren: f.ren, foe, foeId: n.foe, stage: n.stage, round, tier, ...(foeBlunted(s, n.day, n.foe) ? { blunted: true } : {}) };
}
/** the player's side of a set-up (Ren, and the shadow's plan), canonical */
export const shadowKey = (b: { ren: AutoFighter; foe: AutoFighter; blunted?: boolean }): string => fnv64(canonical({ ren: b.ren, plan: b.foe.tactic ?? null, ...(b.foe.taken && b.foe.taken !== 1 ? { cut: b.foe.taken } : {}), ...(b.blunted ? { blunt: true } : {}) }));

/** the rehearsal's seeds: its own, by the game, the rival, the day and the slot (never the real bout's: src/combat/match.ts mixes the match's id) */
export function rehearsalSeeds(s: GameState, foe: string): number[] {
  const base = mix32(s.seed, hashString(`rehearse:${foe}:${s.day}:${s.slot}`));
  return Array.from({ length: REHEARSAL.n }, (_, i) => mix32(base, i + 1) >>> 0 || 1);
}

/** the rehearsal now: the thirty bouts and what they say */
export function runRehearsal(s: GameState): Rehearsal | null {
  const b = shadowBout(s);
  if (!b) return null;
  const notes: BoutNote[] = [], seeds: Rehearsal['seeds'] = {};
  for (const seed of rehearsalSeeds(s, b.foeId)) {
    const r = autoDuel(b.ren, b.foe, seed, { log: true, reactPolicy: labReactPolicy(RACE_HAND) }), won = autoWinner(r) === 0;
    if (won && seeds.win === undefined) seeds.win = seed;
    if (!won && seeds.loss === undefined) seeds.loss = seed;
    notes.push(boutNote(r, b.ren, b.foe, { day: s.day, foe: b.foeId, kind: 'rehearsal' }));
  }
  const sum = sumNotes(notes);
  return { foe: b.foeId, day: s.day, slot: s.slot, n: notes.length, wins: sum.wins, tier: b.tier, key: shadowKey(b), seeds, ren: b.ren, shadow: b.foe, sum };
}

/** a rehearsed bout to watch again (`win` or `loss`) of the last rehearsal against the next opponent, as the arena plays it: the very bout rehearsed (its two fighters
 *  kept with it), whatever changed since */
export function reviewOf(s: GameState, which: 'win' | 'loss'): { result: AutoResult; ren: AutoFighter; foe: AutoFighter; foeId: string; seed: number } | null {
  const n = nextBoutOf(s), r = n ? rehearsalOf(s, n.foe) : null, seed = r?.seeds[which];
  if (!r || seed === undefined || !r.ren || !r.shadow) return null;
  return { result: autoDuel(r.ren, r.shadow, seed, { log: true, trace: true, reactPolicy: labReactPolicy(RACE_HAND) }), ren: r.ren, foe: r.shadow, foeId: r.foe, seed };
}

/** the last rehearsal against a rival, while it still is the bout to come (null after that bout, or never rehearsed) */
export function rehearsalOf(s: GameState, foe: string): Rehearsal | null {
  const r = s.v2?.$rehearsals?.[foe];
  if (!r) return null;
  const fought = s.tournament.matches.some((m) => !!m.winner && m.day >= r.day && ((m.a === PLAYER_ID && m.b === foe) || (m.b === PLAYER_ID && m.a === foe)));
  return fought ? null : r;
}
/** the rehearsal still holds « with this plan »: the player's side of the bout as it would be fought now is the one rehearsed */
export const rehearsalFresh = (s: GameState, r: Rehearsal): boolean => { const b = shadowBout(s); return !!b && b.foeId === r.foe && shadowKey(b) === r.key; };

/** the rehearsal still to do against the next opponent: their style known (it is open), and no rehearsal of that bout yet with what is known of them now (none, or
 *  one played by their style before their plan was seen); the opponent and the tier, or null. What the list's summary and Master Corvin's mark read (the operator's
 *  GP-16 « Les corriger », journal Passe GP2); whether Corvin can take it now (his hours, the sand) is the action's own check */
export function rehearsalDue(s: GameState): { foe: string; tier: ScoutTier } | null {
  const n = isV2(s) ? nextBoutOf(s) : null;
  if (!n) return null;
  const tier = scoutTier(s, n.foe), r = rehearsalOf(s, n.foe);
  return tier >= 1 && (!r || r.tier < tier) ? { foe: n.foe, tier } : null;
}

export type V2PrepAction = { type: 'rehearse' };

export const V2_PREP_ACTIONS: { [K in V2PrepAction['type']]: ActionDef<Extract<V2PrepAction, { type: K }>> & { by: string | null } } = {
  rehearse: {
    by: 'corvin',
    list: (s) => (isV2(s) && s.place === 'training' ? [{ type: 'rehearse' }] : []),
    label: (s) => { const n = nextBoutOf(s); return n ? tx('prep.rehearse.label', { name: RIVALS[n.foe]?.name ?? n.foe, n: REHEARSAL.n }) : tx('prep.rehearse.labelNone'); },
    cost: () => 1,
    check: (s) => {
      if (!isV2(s)) return tx('v2.only');
      const away = available(s, 'corvin'); if (away) return away;
      if (s.slot === 'evening') return tx('train.closed');
      const sand = sandRefusal(s); if (sand) return sand;
      const n = nextBoutOf(s);
      if (!n) return tx('prep.rehearse.none');
      if (s.slot === 'afternoon' && n.day === s.day) return tx('refuse.boutFirst');
      return scoutTier(s, n.foe) < 1 ? tx('prep.rehearse.unseen', { name: RIVALS[n.foe]?.name ?? n.foe, where: watchWhere(n.foe) }) : null;
    },
    apply: (s, _a, _r, emit: Emit) => {
      const r = runRehearsal(s)!;
      (s.v2!.$rehearsals ??= {})[r.foe] = r;
      emit({ kind: 'action', id: 'rehearse', cause: 'action:rehearse', visible: true, text: tx(r.tier >= 2 ? 'prep.rehearse.logPlan' : 'prep.rehearse.log', { name: RIVALS[r.foe]?.name ?? r.foe, wins: r.wins, n: r.n }) });
    },
  },
};
