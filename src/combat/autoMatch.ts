import type { GameState, MatchRecord } from '../simulation/state';
import { nextBoutOf } from '../simulation/v2scout';
import { PLAYER_ID } from '../narrative/roster';
import type { DuelOutcome } from '../tournament/pool';
import { rivalMods } from '../tournament/pool';
import { piecesViv, v2Mods, v2Stats, wornPieces } from '../simulation/v2gear';
import { v2KitOf } from '../simulation/v2';
import { GENERICS } from '../narrative/generics';
import { NPC_BASE, NPC_FIGHTERS } from '../narrative/npcFighters';
import { allyCd } from '../narrative/v2story';
import { SAB, foeBlunted, foeCut, foeGrudge } from '../simulation/v2sabotage';
import { AUTO_RULES, autoDuel, autoFormsOf, autoWinner, type AutoFighter, type AutoResult } from './auto';
import { autoFoe, autoGenericSheet, autoKitFor, autoPrepPoints, autoRaceSheet, autoRen, autoRound } from './autoData';
import { challengeSheetFor, matchSheetFor, type MatchSheet } from './match';
import { boutNote } from './autoNotes';
import type { FighterStats, Stage } from './stats';

/** A game's bouts in the duel played by the computer (briefs/combat-auto.md § 17.3): Ren and his opponent from a version 2 game's state, the player's bout
 *  of the day or the challenge waiting. Every version 2 game plays it since lot 2 (journal Passe LC3: the arena shows its script, the match sheet says what
 *  decides it); today's game (`v2=0`) keeps its own duel. Pure. */

/** Ren's stats in a bout of this duel: the game's (v2Stats: his start, his vigour, his gear, the whetstone, his training); the gear's points are the
 *  doubled ones of the operator's AC-11 « Doubler les points de l’équipement (décision A3 : change DB7-2) » (journal Passe AC4), in the gear's own table
 *  since lot 2 (src/simulation/gear.ts; lot 1 doubled them here) */
export function autoRenStats(st: GameState): FighterStats {
  return v2Stats(st);
}

export interface AutoBout { ren: AutoFighter; foe: AutoFighter; foeId: string; seed: number; stage: Stage; round: number; prep: number }

/** the sheet of the player's bout of the day (`bout`) or of the challenge waiting (`challenge`) */
export const autoSheetOf = (st: GameState, kind: 'bout' | 'challenge' = 'bout'): MatchSheet | null => (kind === 'challenge' ? challengeSheetFor(st) : matchSheetFor(st));

/** Ren is a hand fighter in this fight (the manual mode: his skills leave by the player's presses): a bout of the tournament always (the operator's MS-2 « B · L’auto permis seulement hors
 *  tournoi (défis, vols, événements) ; les combats du tournoi à la main », journal Passe SO2), a fight outside it (a challenge, a thief caught, a piece taken by force, a reprisal, an
 *  event's) when the kit's mode is manual, which a new game's is (MS-1, A3: changes CM-08) */
export const handIn = (st: GameState, kind: 'bout' | 'challenge'): boolean => kind === 'bout' || v2KitOf(st).mode === 'manual';

/** the player's bout of the day (`bout`) or the challenge waiting (`challenge`) as the duel's two fighters and its seed; null when there is none. `prep` the
 *  opponent's preparation as the visible Attack points of AC-17 (0 for a generic fighter); Ren a hand fighter where `handIn` says so */
export function autoBoutOf(st: GameState, kind: 'bout' | 'challenge' = 'bout'): AutoBout | null {
  const sh = autoSheetOf(st, kind);
  if (!sh) return null;
  const o = sh.sides[1].fighters[0], stage = sh.stage ?? 0, round = stage === 0 ? autoRound(st.day) : 0;
  return { ...autoFightersFor(st, o.id, stage, round, { hand: handIn(st, kind), ...(kind === 'bout' ? { day: st.day } : {}) }), foeId: o.id, seed: (sh.seed ^ 0x5bd1e995) >>> 0, stage, round };
}

/** Ren and an opponent as the duel builds them for a bout against `foeId` at this stage and round, from the state now: the day's bout and challenge (autoBoutOf), and the
 *  rehearsal's shadow of a coming bout (lot 3 of « La Brute », src/simulation/v2prep.ts) */
/** `day`: the day of the tournament's bout these fighters are for (the player's bout of the day, the next one, the rehearsal's shadow of it): a sabotage of the eve before it is read there
 *  (src/simulation/v2sabotage.ts: the rival's strap cut, ×1.15 the damage it takes; a sabotage seen, its grudge, +50 preparation); a challenge and the other callers set none */
export function autoFightersFor(st: GameState, foeId: string, stage: Stage, round: number, o2: { hand?: boolean; day?: number } = {}): Pick<AutoBout, 'ren' | 'foe' | 'prep'> {
  const o = { id: foeId }, mods = v2Mods(st), g = GENERICS[o.id];
  // the plan kept for this rival, else the general one (lot 2 of « La Brute »: « un plan par rival », set on its match sheet)
  const ren = autoRen(autoRenStats(st), autoKitFor(v2KitOf(st), o.id), { weapon: st.v2?.gear?.weapon, hpShare: mods.hp, taken: mods.taken, effect: mods.effect, gear: wornPieces(st), pieceViv: piecesViv(st) });
  // Orla's advice from the gate (BL1-6): the gaps and the cooldown × 0.9, on top of the gear's
  // the manual mode (CM-07): in the player's own fight, where `handIn` says so (`hand`), Ren's skills leave by his presses; the rehearsal, the previews and the lab play the plan
  if (o2.hand) ren.hand = true;
  const ally = allyCd(st);
  if (ally !== 1) ren.gfx = { ...ren.gfx, cd: (ren.gfx?.cd ?? 1) * ally };
  const c = st.competitors[o.id], grudge = o2.day !== undefined ? foeGrudge(st, o2.day, o.id) : 0;
    // a townsperson who fights themselves (journal Passe PN1, src/narrative/npcFighters.ts): NPC_BASE's sheet at the stage, their shares, their weapon's kit
    const npc = NPC_FIGHTERS[o.id];
    const foe = npc ? autoFoe(o.id, autoGenericSheet(NPC_BASE, npc, stage, round), { kitOf: npc.look.weapon, stage })
      : g ? autoFoe(o.id, autoGenericSheet(g.profile, g, stage, round), { kitOf: g.profile, stage })
      : autoFoe(o.id, autoRaceSheet(o.id, stage, round, { preparation: c ? c.preparation + grudge : undefined, hp: c ? rivalMods(c).hp : 1 }), { stage, plan: c?.plan });
    // the strap cut on the eve (the operator's SF-1 « A · ×1,15, comme la sangle de Cassius »): the rival takes more damage, as the player does when Cassius cuts his
    if (o2.day !== undefined && foeCut(st, o2.day, o.id)) foe.taken = (foe.taken ?? 1) * SAB.force;
    // the blunted blade (the operator's SG-1 « A · L’Attaque du rival −20 %, l’état de son arme retiré »): the rival hits less hard and their weapon poses no state
    if (o2.day !== undefined && foeBlunted(st, o2.day, o.id)) { foe.atk *= 1 - SAB.blade; if (foe.gfx?.inflict) foe.gfx = { ...foe.gfx, inflict: undefined }; }
    return { ren, foe, prep: npc || g || !c ? 0 : autoPrepPoints(c.preparation + grudge) };
}

/** the player's bout or challenge fought in this duel, as the game takes its result (DuelOutcome), and the duel itself (`log`: its script, with each
 *  event's state for the arena, `trace`). By the PLAN, as the laboratory, the off-screen resolution and « Skip » at the first instant play it; `hand` the fight as the arena starts it
 *  (Ren a hand fighter where `handIn` says so: no skill leaves before a press, the arena replays the duel with them) */
export function autoOutcome(st: GameState, kind: 'bout' | 'challenge' = 'bout', o: { log?: boolean; hand?: boolean } = {}): DuelOutcome & { duel: AutoResult; bout: AutoBout } {
  const b0 = autoBoutOf(st, kind);
  if (!b0) throw new Error(kind === 'challenge' ? 'no challenge waiting' : 'no duel today');
  const b: AutoBout = o.hand || !b0.ren.hand ? b0 : { ...b0, ren: { ...b0.ren, hand: false } };
  const r = autoDuel(b.ren, b.foe, b.seed, { log: o.log, trace: o.log }), win = autoWinner(r) === 0;
  // Master Corvin's note (lot 3 of « La Brute »), read from the script when there is one
  const note = o.log ? boutNote(r, b.ren, b.foe, { day: st.day, foe: b.foeId, kind }) : undefined;
  return { winner: win ? 'player' : 'opponent', playerHp: r.hp[0], playerMaxHp: r.maxHp[0], opponentHp: r.hp[1], opponentMaxHp: r.maxHp[1], finisher: r.finisher, ...(note ? { note } : {}), duel: r, bout: b };
}

/** The result of a duel the player leaves before its end (the operator's CM-13 « Un combat manuel quitté est perdu », his note « je pense que un combat quitte doit etre perdu qu'importe le mode »,
 *  journal Passe CM2; it changes SY-10): a defeat, whole (the opponent untouched), with no finisher: it never wounds. Written when the arena opens (`$pending`), replaced by the duel's own result at its end */
export function leftOutcome(b: { playerMaxHp: number; opponentMaxHp: number }): DuelOutcome {
  return { winner: 'opponent', playerHp: 0, playerMaxHp: b.playerMaxHp, opponentHp: b.opponentMaxHp, opponentMaxHp: b.opponentMaxHp, finisher: null };
}

/** the player's next bout of the tournament as its match sheet shows it from the moment the opponent is known (the operator's GP-12 « La fiche dès que l’adversaire
 *  est connu », journal Passe GP2): today's bout as the duel will play it (autoBoutOf), else the next one (src/simulation/v2scout.ts nextBoutOf: a later day, or the final
 *  before it is drawn) with both fighters as the duel would build them now (Ren's plan kept for that rival, the rival's stats, preparation and plan as they stand);
 *  `seed` null while the bout is not today (its form of the day is drawn on the day), `match` its record (null for the final before it is drawn); null once every
 *  bout is fought */
export interface NextBout extends Omit<AutoBout, 'seed'> { day: number; today: boolean; seed: number | null; match: MatchRecord | null }
export function autoNextBout(st: GameState): NextBout | null {
  const n = nextBoutOf(st);
  if (!n) return null;
  const m = st.tournament.matches.find((x) => x.day === n.day && !x.winner && (x.a === PLAYER_ID || x.b === PLAYER_ID)) ?? null;
  if (n.day === st.day && m) { const b = autoBoutOf(st); if (b) return { ...b, day: n.day, today: true, match: m }; }
  const round = n.stage === 0 ? autoRound(n.day) : 0;
  return { ...autoFightersFor(st, n.foe, n.stage, round, { day: n.day }), foeId: n.foe, stage: n.stage, round, day: n.day, today: false, seed: null, match: m };
}

/** the form of the day of a bout's two fighters (AC-08 « Une forme du jour ±15 %, dite sur la fiche de match »): drawn from the bout's seed before it, as the
 *  duel draws it (its own stream) */
export const autoForms = (b: Pick<AutoBout, 'seed'>): [number, number] => autoFormsOf(b.seed);

/** the chances of a reaction for a fighter defending against another (AC-05; briefs/combat-auto.md § 3, « La fiche de match montre les deux chances »): its
 *  dodge, its guard against a light attack and against a big action seen coming (the duel's own formulas: the stats, a rival's style and the gear's effects,
 *  at most 90 %), and the share its guard takes off this attacker's blows (PB-1: 30 to 70 % by its Defence against the Attack) */
export function autoReactions(def: Pick<AutoFighter, 'def' | 'viv'> & Partial<Pick<AutoFighter, 'style' | 'gfx'>>, att: Pick<AutoFighter, 'atk' | 'viv'>): { dodge: number; guard: number; guardSkill: number; reduce: number } {
  const R = AUTO_RULES, ratio = (a: number, b: number) => (2 * a) / Math.max(1e-6, a + b);
  const dodge = Math.min(1, R.react.dodge * ratio(def.viv, att.viv) * (def.gfx?.dodge ?? 1) * (def.style?.dodge ?? 1));
  const g = R.react.guard * ratio(def.def, att.atk) * (def.gfx?.guardChance ?? 1) * (def.style?.guard ?? 1);
  return { dodge, guard: Math.min(R.react.cap, g), guardSkill: Math.min(R.react.cap, g * R.react.skillGuard), reduce: Math.min(R.guard.hi, Math.max(R.guard.lo, R.guard.base * ratio(def.def, att.atk))) };
}

