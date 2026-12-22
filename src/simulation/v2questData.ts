import type { GameState, PlaceId, SlotId } from './state';
import type { TextKey } from '../narrative/text';
import { MAX_LEVEL } from '../combat/skills';

/** The town's quests' data (the operator's GP-09, journal Passe GP2; the rules: src/simulation/v2quests.ts): a leaf module, imported by the gear and the duel
 *  without the action table. Pure. */

export type QuestId = 'cargo' | 'herbs' | 'treatise' | 'sharps';
export const QUEST_IDS: readonly QuestId[] = ['cargo', 'herbs', 'treatise', 'sharps'];

export interface QuestDef {
  id: QuestId;
  /** where it is asked and mostly lived */
  place: PlaceId;
  /** who asks for it (talking to them offers it) */
  giver: string;
  /** the days it can be taken */
  offer: readonly [number, number];
  /** its stages in order, the last one `done` (a failed quest is `failed`) */
  stages: readonly string[];
  /** it fails at the end of this slot when its stage is still one of `before` */
  deadline: { day: number; slot: SlotId; before: readonly string[] };
  /** the rival who gains what the player let go */
  failRival: string;
}

export const QUESTS: Record<QuestId, QuestDef> = {
  cargo: { id: 'cargo', place: 'district', giver: 'tam', offer: [1, 3], stages: ['asked', 'papers', 'delivered', 'done'], deadline: { day: 3, slot: 'afternoon', before: ['asked', 'papers'] }, failRival: 'cassius' },
  herbs: { id: 'herbs', place: 'forecourt', giver: 'anwen', offer: [2, 5], stages: ['asked', 'herbs', 'done'], deadline: { day: 5, slot: 'evening', before: ['asked', 'herbs'] }, failRival: 'ilse' },
  treatise: { id: 'treatise', place: 'training', giver: 'corvin', offer: [3, 7], stages: ['asked', 'bought', 'done'], deadline: { day: 7, slot: 'evening', before: ['asked'] }, failRival: 'vessa' },
  sharps: { id: 'sharps', place: 'lanterns', giver: 'lio', offer: [2, 8], stages: ['asked', 'watch', 'done'], deadline: { day: 8, slot: 'evening', before: ['asked', 'watch'] }, failRival: '' },
};

/** the quests' numbers (« proposé », on the operator's sheet before they are built) */
export const QUEST = {
  /** Fenwick's river herbs, Pip's price for the treatise, the sharps paid off to leave the square */
  herbsPrice: 5, treatisePrice: 15, sharpsPrice: 15,
  /** the draught: maximum health added for good, once (QT2-1: one session of health, `TRAIN_HP`; it was +45 for one bout) */
  draughtHp: 20,
  /** the treatise: the skill studied is taken straight to this level, the one cap (the operator's answer on the treatise's reward, 2026-12-21, word for word « A : niveau 3 d'un coup »,
   *  journal Passe CC20; it replaces « a skill one level up, past the training's cap, to level 4 », which three levels and one cap left without meaning) */
  treatiseTo: MAX_LEVEL,
  /** a failed quest: the rival's preparation (AC-17: +1 visible Attack point per 25) and the giver's goodwill */
  failPrep: 25, failGoodwill: -10,
  /** a quest done: the giver's goodwill */
  doneGoodwill: 10,
  /** the Wyrmsteel (the cargo's reward, src/simulation/v2gear.ts wyrmTier): its Attack, on top of the forge's tiers, even the last, at once (the operator's Q-02
   *  « Attaque +1, en plus des paliers, tout de suite », journal Passe QE2) */
  wyrmAtk: 1,
};

/** the quests' names (keys written whole: tests/texts.test.mjs) */
export const TITLE: Record<QuestId, TextKey> = { cargo: 'v2.quest.cargo.title', herbs: 'v2.quest.herbs.title', treatise: 'v2.quest.treatise.title', sharps: 'v2.quest.sharps.title' };
/** what each quest gives, said on the « In progress » page */
export const REWARD: Record<QuestId, TextKey> = { cargo: 'v2.quest.cargo.reward', herbs: 'v2.quest.herbs.reward', treatise: 'v2.quest.treatise.reward', sharps: 'v2.quest.sharps.reward' };

// ------------------------------------------------------------------------------------------------ the draught (Sister Anwen's herbs)

/** the draught's lasting health once it is brewed (the operator's QT-2, journal Passes CC16 / CC23: « A · Une vie maximale permanente en plus », QT2-1 « +20 (une séance de santé) », QT2-2 « À part, par-dessus le plafond
 *  de l’entraînement (une fois, +N) »): counted in Ren's health from the bout after it is brewed, apart from the training's cap (`TRAIN_STAT_CAP.hp`) and from the vigour; an older save's draught, waiting (`true`) or drunk (`'drunk'`,
 *  the flag the temporary draught left), reads the same (src/simulation/v2gear.ts v2Stats) */
export const draughtHp = (s: Pick<GameState, 'flags'>): number => (s.flags.draught === true || s.flags.draught === 'drunk' ? QUEST.draughtHp : 0);

