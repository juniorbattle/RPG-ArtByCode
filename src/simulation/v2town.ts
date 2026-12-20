import { clamp, type GameState } from './state';
import type { ActionDef } from './actions';
import type { Emit } from './advance';
import { drinkDraught } from './v2questData';
import { isV2 } from './v2';
import { learnFromChallenge, sandLesson, challengeSkill, lastSkill } from './v2skills';
import { LAST_SKILL } from '../combat/skillbook';
import { keepOutcomeNote } from './v2notes';
import { offerChallengeCards } from './v2cards';
import { GEAR, SHOPS, soldAt, type ShopId } from './gear';
import { gearOf, itemName } from './v2gear';
import { holds, recordTheft, registrarOnCatch, wanted } from './v2law';
import { PASSERS, passerOpen, passersHere } from './v2barter';
import { applyReprisal } from './v2law';
import { GENERICS, MUSCLE } from '../narrative/generics';
import { NPC_FIGHTERS, npcFighterName } from '../narrative/npcFighters';
import { masterOf, championName } from '../narrative/champions';
import { applyEncounterFight } from './v2encounter';
import { adaptPlan, playerMatch } from '../tournament/pool';
import { PEOPLE, placeOf, presentAt } from '../narrative/people';
import { PLAYER_ID, RIVALS } from '../narrative/roster';
import { tx, skillName } from '../narrative/text';
import { available } from './roles';
import { watchPost } from './v2watch';
import type { DuelOutcome } from '../tournament/pool';
import type { V2Caught } from './state';
import { mark } from './v2law';

/** The town's actions of the version 2 (lot V4; the operator's decision AV-11 « Les trois, le vol avec ses conséquences », journal Passe V4):
 *  haggling, challenging, stealing, « comme Octopath Traveler », kept structured and simple. None is a mini-game apart (GAMEPLAY § 1): each
 *  changes a real state (a price of the day, a skill and its level, the purse, the reputation, a keeper's goodwill, a shop's door).
 *  - haggle: once a day per shop; the chance follows the reputation and the keeper's goodwill; a bargain (15 % off for the day), or a grudge
 *    (a tenth more, the goodwill down);
 *  - challenge: a duel in town against a fighter who teaches a skill (src/combat/skillbook.ts); it takes a slot (GAMEPLAY § 4.1: a structured
 *    activity), fought in the arena's sand at half health (sparring); won: the skill learnt, or raised; lost: a little reputation, no wound;
 *  - steal: a real risk, easier at night and when the watch is thin; taken: the shop's cheapest piece not owned; caught: the reputation falls,
 *    the watch fines the player (what the purse holds, up to 15 coins), the keeper bars the door for the day and marks the prices up the next
 *    day (the other districts' shops stay open: GAMEPLAY § 10's designed alternative); never a dead end (no jail: the escape the project
 *    contract's anti-frustration rule asks for). Every number is « proposé ». Pure. */

/** the three a challenge can be put to from the first day (where and when they stand: src/narrative/people.ts) */
export const CHALLENGERS: Record<string, true> = { orla: true, vessa: true, ilse: true };

/** a challenge's stake (lot L2b, the operator's EV-3 « Pleine vie, une mise, une fois par phase », journal Passe EVL3): coins put on the table at once
 *  and won back twice, or a share of one's name won or lost at the result (« proposé ») */
/** the most a theft caught at a stall is fined, by day and at night (read by the guide too, journal Passe TU3) */
export const STEAL_FINE = { day: 15, night: 25 } as const;
/** the reputation a theft seen costs (a stall by day, a shutter forced at night, a passer-by's pocket): said on the choice itself (the operator's IA-09 « Tout dire là où le joueur décide », journal Passe IA2; C-14 of journal Passe IA1) */
export const STEAL_REP = { day: 8, night: 12, pocket: 8 } as const;
export const STAKE = { coins: 10, name: 5 } as const;
export type Stake = keyof typeof STAKE;
/** a fighter is challenged once per phase: before the cut (days 1 to 5), then after it (days 6 to 10) */
export const phaseOf = (day: number): 1 | 2 => (day <= 5 ? 1 : 2);
/** a rival's bout today (the pool or the bracket) */
const fightsToday = (s: GameState, who: string): boolean => s.tournament.matches.some((m) => m.day === s.day && (m.a === who || m.b === who));
/** the day from which a rival out of the title can be challenged (EV-4); the skills' page says it for the skills only those rivals teach (journal Passe CO1) */
export const RIVALS_CHALLENGE_DAY = 6;
/** can this fighter be challenged now (lot L2b, EV-4 « Les trois, puis les éliminés à partir du jour 6 »): the three from the first day, the generic fighters
 *  (the qualifiers' losers), and from day 6 a rival out of the title (one of the cut's four others) on a day without a bout of theirs; null, or why not */
export function challengeable(s: GameState, who: string): string | null {
  const p = PEOPLE[who];
  if (!p) return tx('v2.challenge.who');
  if (GENERICS[who]) return null;
  if (CHALLENGERS[who]) return s.tournament.matches.some((m) => m.day === s.day && !m.winner && ((m.a === who && m.b === PLAYER_ID) || (m.b === who && m.a === PLAYER_ID))) ? tx('v2.challenge.fights', { name: p.name }) : null;
  const c = s.competitors[who];
  if (!RIVALS[who] || !c || s.day < RIVALS_CHALLENGE_DAY) return tx('v2.challenge.who');
  if (c.phaseStatus !== 'gate' && c.phaseStatus !== 'third') return tx('v2.challenge.crown', { name: p.name });
  return fightsToday(s, who) ? tx('v2.challenge.fights', { name: p.name }) : null;
}
/** is this rival out of the title: the cut's four others (`gate`), then the losers of the semi-finals (`third`) */
const outOfTitle = (s: GameState, who: string): boolean => { const c = s.competitors[who]; return !!c && (c.phaseStatus === 'gate' || c.phaseStatus === 'third'); };
/** a rival's last challenge (the operator's SR-1 to SR-4, the sheet https://claude.ai/artifact/GvRMPoE7x7mpizh4qJYPBT, journal Passe SU4: « A · Un dernier défi à part, une fois par rival sorti du titre :
 *  après le défi ordinaire (qui enseigne toujours la signature), le même rival en propose un dernier qui enseigne la super (un créneau, même lieu et même heure) », the stake of any challenge):
 *  listed with a rival out of the title who has a super (src/combat/skillbook.ts `LAST_SKILL`) and none given yet */
const lastListed = (s: GameState, who: string): boolean => !!LAST_SKILL[who] && s.day >= RIVALS_CHALLENGE_DAY && outOfTitle(s, who) && s.v2?.lastChallenged?.[who] === undefined;
/** why a last challenge cannot be put to this rival now (null: it can): none to give, still in the title, already given, the ordinary one of the second half not fought yet */
export function lastChallengeWhy(s: GameState, who: string): string | null {
  const name = PEOPLE[who]?.name ?? who;
  if (!LAST_SKILL[who]) return tx('v2.last.none', { name });
  if (s.day < RIVALS_CHALLENGE_DAY || !outOfTitle(s, who)) return tx('v2.last.notOut', { name });
  if (s.v2?.lastChallenged?.[who] !== undefined) return tx('v2.last.done', { name });
  const o = s.v2?.challenged?.[who];
  return o === undefined || o < RIVALS_CHALLENGE_DAY ? tx('v2.last.first', { name }) : null;
}
/** the fighters a challenge can be offered to at this place: the three, the generic fighters, and from day 6 the rivals in town */
// (the muscle waiting for a debt offers no sport: lot L2b)
const candidates = (s: GameState): string[] => Object.values(PEOPLE).filter((p) => placeOf(p, true) === s.place && (CHALLENGERS[p.id] || GENERICS[p.id] || (s.day >= RIVALS_CHALLENGE_DAY && RIVALS[p.id])) && !(p.id === MUSCLE && s.v2?.reprisal)).map((p) => p.id);
const fighterName = (who: string): string => PEOPLE[who]?.name ?? npcFighterName(who) ?? GENERICS[who]?.name ?? RIVALS[who]?.name ?? who;
/** who stands on the sand against the player: the champion of a keeper or a passer-by who is no fighter (src/narrative/champions.ts), else the fighter's own name */
const foeName = (who: string): string => (masterOf(who) ? championName(who) : fighterName(who));

/** a stall forced at night (lot L2a, EV-2: « La nuit, les étals fermés se forcent : plus facile, puni plus fort »): a day shop shut at dusk */
export const forced = (s: GameState, shop: ShopId): boolean => s.slot === 'evening' && !SHOPS[shop].open.includes('evening');

/** what a piece's price takes off a theft's chance (the operator's GP-07 « Choisir la pièce, la chance suit son prix », journal Passe GP2): (its price less the whetstone's)
 *  over `per` (« proposé »: the whetstone keeps today's chance, Hilde's mail shirt loses nearly a third) */
export const STEAL_PRICE = { base: 8, per: 110 } as const;
/** a theft's chance at a stall, for this piece (absent: the shop's cheapest the player lacks, the target of before GP-07) */
export function stealChance(s: GameState, shop: ShopId, item?: string | null): number {
  // the watch on alert the day after a theft was caught (lot V7, the event v2-quay-alert): a sixth less; a shuttered stall at night is easier, unless
  // the watch the player paid walks that quay (lot L2a; no hidden eye of the watch since L2-2 « Des marques », journal Passe EVL4)
  const night = forced(s, shop) ? 0.7 - (s.place === 'district' && s.services.forgeWatch ? 0.25 : 0) : s.slot === 'evening' ? 0.6 : 0.3;
  const price = GEAR[item ?? stealTarget(s, shop) ?? '']?.price ?? 0;
  return clamp(night + (60 - s.pulse.security) / 200 - (s.town[SHOPS[shop].keeper] ?? 0) / 400 - (s.flags[`alert:${s.day}`] ? 0.15 : 0) - Math.max(0, price - STEAL_PRICE.base) / STEAL_PRICE.per, 0.05, 0.85);
}
/** the pieces of a stall a thief can reach for (GP-07): its own, the salve aside, the ones the player does not hold (a whetstone only if none held), cheapest first */
export function stealables(s: GameState, shop: ShopId): string[] {
  return Object.values(GEAR).filter((x) => soldAt(x, shop, s.day) && x.id !== 'salve' && !holds(s, x.id)).sort((a, b) => a.price - b.price || (a.id < b.id ? -1 : 1)).map((x) => x.id);
}
/** a passer-by's pocket (lot L2a): harder by day */
export function pocketChance(s: GameState): number {
  return clamp((s.slot === 'evening' ? 0.5 : 0.35) + (60 - s.pulse.security) / 200 - (s.flags[`alert:${s.day}`] ? 0.15 : 0), 0.05, 0.85);
}
/** what a theft takes: the shop's cheapest piece the player does not own (a whetstone only if none held) */
export function stealTarget(s: GameState, shop: ShopId): string | null {
  const g = s.v2?.gear, owned = (id: string) => !!g && (g.weapon === id || g.armour === id || g.acc.includes(id) || g.bag.includes(id));
  const c = Object.values(GEAR).filter((x) => soldAt(x, shop, s.day) && x.id !== 'salve' && !(x.id === 'whetstone' ? s.player.items.includes('whetstone') : owned(x.id))).sort((a, b) => a.price - b.price || (a.id < b.id ? -1 : 1));
  return c[0]?.id ?? null;
}
/** can this stall be robbed now: open (by its keeper's hours), or a day stall shuttered at night; never the day it is barred after a catch */
function stallOpen(s: GameState, shop: ShopId): string | null {
  const sh = SHOPS[shop];
  if (s.place !== sh.place) return tx('v2.shop.notHere');
  if (!sh.open.includes(s.slot) && !forced(s, shop)) return tx('v2.shop.shut');
  if (s.v2?.shops?.[shop]?.closed === s.day) return tx('v2.shop.barred');
  if (wanted(s)) return tx('v2.steal.wanted', { name: PEOPLE[SHOPS[shop].keeper]?.name ?? SHOPS[shop].keeper });
  // lot L5 (EV-12, « un garde se poste à l’étal le jour d’un vol »): Wynn stands by the stall a theft was known at (src/simulation/v2watch.ts)
  return watchPost(s)?.shop === shop ? tx('v2.steal.watched', { name: PEOPLE[SHOPS[shop].keeper]?.name ?? SHOPS[shop].keeper }) : null;
}
const shopDay = (s: GameState, shop: ShopId) => { const v = s.v2!; v.shops ??= {}; return (v.shops[shop] ??= {}); };
const shopsHere = (s: GameState) => (Object.keys(SHOPS) as ShopId[]).filter((k) => SHOPS[k].place === s.place);
const boutToday = (s: GameState) => { const m = playerMatch(s); return !!m && s.slot === 'afternoon' && !m.winner; };

export type V2TownAction =
  | { type: 'steal'; shop: ShopId; item?: string }
  | { type: 'pickpocket'; who: string }
  | { type: 'payFine' }
  | { type: 'fightCatch' }
  | { type: 'seize'; who: string }
  | { type: 'challenge'; who: string; stake: Stake; last?: true }
  | { type: 'challengeResult'; outcome: DuelOutcome }
  | { type: 'cancelChallenge' }
  | { type: 'checkGear' };

export const V2_TOWN_ACTIONS: { [K in V2TownAction['type']]: ActionDef<Extract<V2TownAction, { type: K }>> & { by: string | ((a: Extract<V2TownAction, { type: K }>) => string) | null } } = {
  steal: {
    by: null,
    // the open stalls here, and at night the day stalls shuttered (lot L2a)
    // each piece of the open stalls here, and at night of the day stalls shuttered (lot L2a; the piece chosen since GP-07, in the goods' page)
    list: (s) => (isV2(s) ? shopsHere(s).filter((shop) => SHOPS[shop].open.includes(s.slot) || forced(s, shop)).flatMap((shop) => stealables(s, shop).map((item) => ({ type: 'steal' as const, shop, item }))) : []),
    label: (s, a) => {
      const t = a.item ?? stealTarget(s, a.shop), name = PEOPLE[SHOPS[a.shop].keeper]?.name ?? SHOPS[a.shop].keeper;
      return t ? tx(forced(s, a.shop) ? 'v2.steal.labelNight' : 'v2.steal.label', { item: itemName(t), name, pct: Math.round(stealChance(s, a.shop, t) * 100) }) : tx('v2.steal.labelNone');
    },
    cost: () => 0,
    check: (s, a) => {
      if (!isV2(s)) return tx('v2.only');
      const shut = stallOpen(s, a.shop); if (shut) return shut;
      if (a.item && (!soldAt(GEAR[a.item], a.shop, s.day) || a.item === 'salve')) return tx('v2.shop.notSold');
      if (a.item && holds(s, a.item)) return tx('v2.shop.owned');
      return !(a.item ?? stealTarget(s, a.shop)) ? tx('v2.steal.nothing') : null;
    },
    apply: (s, a, r, emit) => {
      const item = (a.item ?? stealTarget(s, a.shop))!, keeper = SHOPS[a.shop].keeper, name = PEOPLE[keeper]?.name ?? keeper, night = forced(s, a.shop);
      if (r.next() < stealChance(s, a.shop, item)) {
        take(s, item);
        s.flags['pulse:sabotageRisk'] = ((s.flags['pulse:sabotageRisk'] as number) ?? 0) + 2;
        // the theft kept for its owner to find at dawn (lot L2a): a mark then
        recordTheft(s, { day: s.day, from: keeper, item, seen: null, ...(night ? { night: true } : {}) });
        emit({ kind: 'action', id: 'steal:ok', cause: 'action:steal', visible: true, text: tx(night ? 'v2.steal.okNight' : 'v2.steal.ok', { item: itemName(item), name }) });
        return;
      }
      // caught: forcing a shutter is punished harder (lot L2a); the fine waits for the player's answer, paid or fought (GP-03): the keeper by day, Wynn of the watch at night
      const cap = night ? STEAL_FINE.night : STEAL_FINE.day, d = shopDay(s, a.shop), by = night ? CATCH_WATCH : keeper;
      s.player.reputation = clamp(s.player.reputation - (night ? STEAL_REP.night : STEAL_REP.day));
      s.town[keeper] = clamp((s.town[keeper] ?? 0) - (night ? 25 : 20), -100, 100); s.town.hale = clamp((s.town.hale ?? 0) - (night ? 15 : 10), -100, 100);
      if (night) { d.closed = s.day + 1; d.markup = s.day + 2; } else { d.closed = s.day; d.markup = s.day + 1; }
      s.flags[`caught:${s.day}`] = true;
      recordTheft(s, { day: s.day, from: keeper, item, seen: 'caught', ...(night ? { night: true } : {}) });
      s.v2!.caught = { by, from: keeper, item, fine: cap, shop: a.shop, ...(night ? { night: true } : {}) };
      emit({ kind: 'consequence', id: 'steal:caught', cause: 'action:steal', visible: true, text: night ? tx('v2.steal.caughtNightBy', { item: itemName(item), name, by: fighterName(by), fine: cap }) : tx('v2.steal.caughtBy', { item: itemName(item), name, champion: foeName(by), fine: cap }) });
      registrarOnCatch(s, emit);
    },
  },
  // a passer-by's piece, lifted instead of bargained for (lot L2a, the operator's note on EV-6)
  pickpocket: {
    by: null,
    list: (s) => passersHere(s).map((who) => ({ type: 'pickpocket' as const, who })),
    label: (s, a) => tx('v2.pocket.label', { name: PEOPLE[a.who].name, item: itemName(PASSERS[a.who].item), pct: Math.round(pocketChance(s) * 100) }),
    cost: () => 0,
    check: (s, a) => passerOpen(s, a.who) ?? (holds(s, PASSERS[a.who].item) ? tx('v2.shop.owned') : null),
    apply: (s, a, r, emit) => {
      const p = PASSERS[a.who], name = PEOPLE[a.who].name;
      if (r.next() < pocketChance(s)) {
        take(s, p.item); (s.v2!.passed ??= {})[a.who] = s.day;
        recordTheft(s, { day: s.day, from: a.who, item: p.item, seen: null });
        emit({ kind: 'action', id: 'pocket:ok', cause: 'action:steal', visible: true, text: tx('v2.pocket.ok', { name, item: itemName(p.item) }) });
        return;
      }
      s.player.reputation = clamp(s.player.reputation - STEAL_REP.pocket);
      s.town[a.who] = clamp((s.town[a.who] ?? 0) - 30, -100, 100); s.town.hale = clamp((s.town.hale ?? 0) - 10, -100, 100);
      s.flags[`snub:${a.who}`] = true; s.flags[`caught:${s.day}`] = true;
      recordTheft(s, { day: s.day, from: a.who, item: p.item, seen: 'caught' });
      // the passer-by holds the player: the fine paid or fought (GP-03)
      s.v2!.caught = { by: a.who, from: a.who, item: p.item, fine: POCKET_FINE };
      emit({ kind: 'consequence', id: 'pocket:caught', cause: 'action:steal', visible: true, text: tx('v2.pocket.caughtBy', { name, item: itemName(p.item), champion: foeName(a.who), fine: POCKET_FINE }) });
      registrarOnCatch(s, emit);
    },
  },
  // caught (GP-03 « Gagné : on s’échappe sans amende (la pièce reste) »): the fine paid now, or fought on the sand against whoever caught the player (a slot; won, no fine,
  // the piece stays where it was; lost, the fine doubled); nothing else is done in between (caughtRule, src/simulation/advance.ts)
  payFine: {
    by: (_a) => '',
    list: (s) => (isV2(s) && s.v2?.caught ? [{ type: 'payFine' }] : []),
    label: (s) => { const c = s.v2?.caught; return c ? tx('v2.caught.pay', { name: fighterName(c.by), fine: Math.min(c.fine, s.player.coins) }) : ''; },
    cost: () => 0,
    coins: (s) => Math.min(s.v2?.caught?.fine ?? 0, s.player.coins),
    check: (s) => (!isV2(s) ? tx('v2.only') : !s.v2?.caught ? tx('v2.caught.none') : null),
    apply: (s, _a, _r, emit) => { const c = s.v2!.caught!; delete s.v2!.caught; payFine(s, c, 1, emit); },
  },
  fightCatch: {
    by: (_a) => '',
    list: (s) => (isV2(s) && s.v2?.caught ? [{ type: 'fightCatch' }] : []),
    label: (s) => { const c = s.v2?.caught; return c ? tx('v2.caught.fight', { name: foeName(c.by), fine: 2 * c.fine }) : ''; },
    cost: () => 0,
    later: () => 1,
    check: (s) => (!isV2(s) ? tx('v2.only') : !s.v2?.caught ? tx('v2.caught.none') : boutToday(s) ? tx('v2.caught.boutFirst') : null),
    apply: (s, _a, _r, emit) => {
      const c = s.v2!.caught!; delete s.v2!.caught;
      s.v2!.challenge = { who: c.by, day: s.day, kind: 'caught', caught: c };
      emit({ kind: 'action', id: 'caught:fight', cause: 'action:fightCatch', visible: true, text: masterOf(c.by) ? tx('v2.caught.fightLogFor', { name: fighterName(c.by), champion: foeName(c.by) }) : tx('v2.caught.fightLog', { name: fighterName(c.by) }) });
    },
  },
  // a passer-by's piece demanded by force (GP-01, GP-02 « Les passants seulement »): a duel on the sand (a slot), once a passer-by and a phase, never the afternoon of the
  // player's bout; won, the piece, a mark (a public act), the name and the passer-by's goodwill down; lost, coins to the passer-by and a little of the name (« proposé »)
  seize: {
    by: (a) => a.who,
    list: (s) => passersHere(s).map((who) => ({ type: 'seize' as const, who })),
    label: (s, a) => tx('v2.seize.label', { name: PEOPLE[a.who].name, champion: foeName(a.who), item: itemName(PASSERS[a.who].item) }),
    cost: () => 0,
    later: () => 1,
    check: (s, a) => {
      const o = passerOpen(s, a.who); if (o) return o;
      if (holds(s, PASSERS[a.who].item)) return tx('v2.shop.owned');
      if (boutToday(s)) return tx('refuse.boutFirst');
      if (s.v2?.challenge) return tx('v2.challenge.pending');
      const last = s.v2?.seized?.[a.who];
      return last !== undefined && phaseOf(last) === phaseOf(s.day) ? tx(phaseOf(s.day) === 1 ? 'v2.seize.oncePool' : 'v2.seize.onceCup', { name: PEOPLE[a.who].name, champion: foeName(a.who) }) : null;
    },
    apply: (s, a, _r, emit) => {
      (s.v2!.seized ??= {})[a.who] = s.day;
      s.v2!.challenge = { who: a.who, day: s.day, kind: 'seize' };
      emit({ kind: 'action', id: 'seize', cause: 'action:seize', visible: true, text: tx('v2.seize.log', { name: PEOPLE[a.who].name, champion: foeName(a.who), item: itemName(PASSERS[a.who].item) }) });
    },
  },
  challenge: {
    by: (a) => a.who,
    list: (s) => (isV2(s) ? [...candidates(s).flatMap((who) => (['coins', 'name'] as Stake[]).map((stake) => ({ type: 'challenge' as const, who, stake }))),
      // a rival out of the title adds its last challenge (journal Passe SU4)
      ...candidates(s).filter((who) => lastListed(s, who)).flatMap((who) => (['coins', 'name'] as Stake[]).map((stake) => ({ type: 'challenge' as const, who, stake, last: true as const })))] : []),
    // the skill a win teaches, by its name (journal Passe SK2: a signature says who teaches it, SK-4)
    label: (s, a) => {
      const k = a.last ? lastSkill(s, a.who) : teacherOf(s, a.who), coins = a.stake === 'coins';
      const key = a.last ? (coins ? (k ? 'v2.challenge.lastCoins' : 'v2.challenge.lastCoinsPlain') : k ? 'v2.challenge.lastName' : 'v2.challenge.lastNamePlain')
        : coins ? (k ? 'v2.challenge.labelCoins' : 'v2.challenge.labelCoinsPlain') : k ? 'v2.challenge.labelName' : 'v2.challenge.labelNamePlain';
      return tx(key, { name: fighterName(a.who), n: STAKE[a.stake], skill: k ? skillName(k) : '' });
    },
    cost: () => 0,
    // the slot is spent at the result (challengeResult); the tag says it now (rule P2, journal Passe EVL1); the coins staked are put on the table at once
    later: () => 1,
    coins: (_s, a) => (a.stake === 'coins' ? STAKE.coins : 0),
    check: (s, a) => {
      if (!isV2(s)) return tx('v2.only');
      const p = PEOPLE[a.who];
      if (!p || !STAKE[a.stake]) return tx('v2.challenge.who');
      const why = challengeable(s, a.who); if (why) return why;
      if (a.last) { const lw = lastChallengeWhy(s, a.who); if (lw) return lw; }
      if (placeOf(p, true) !== s.place || !presentAt(p, s.place, s.slot, true) || (p.days && (s.day < p.days[0] || s.day > p.days[1]))) return tx('avail.notNow', { name: p.name });
      if (boutToday(s)) return tx('refuse.boutFirst');
      if (s.v2?.challenge) return tx('v2.challenge.pending');
      if (a.who === MUSCLE && s.v2?.reprisal) return tx('v2.reprisal.notSport', { name: p.name });
      const last = s.v2?.challenged?.[a.who];
      if (!a.last && last !== undefined && phaseOf(last) === phaseOf(s.day)) return tx(phaseOf(s.day) === 1 ? 'v2.challenge.oncePool' : 'v2.challenge.onceCup', { name: p.name });
      if (a.stake === 'coins' && s.player.coins < STAKE.coins) return tx('v2.challenge.poor', { n: STAKE.coins });
      return a.stake === 'name' && s.player.reputation < STAKE.name ? tx('v2.challenge.nameless', { n: STAKE.name }) : null;
    },
    apply: (s, a, _r, emit) => {
      if (a.stake === 'coins') s.player.coins -= STAKE.coins;
      s.v2!.challenge = { who: a.who, day: s.day, stake: a.stake, ...(a.last ? { last: true } : {}) };
      emit({ kind: 'action', id: 'challenge', cause: 'action:challenge', visible: true, text: tx(a.last ? (a.stake === 'coins' ? 'v2.challenge.lastLogCoins' : 'v2.challenge.lastLogName') : a.stake === 'coins' ? 'v2.challenge.logCoins' : 'v2.challenge.logName', { name: fighterName(a.who), n: STAKE[a.stake] }) });
    },
  },
  challengeResult: {
    by: null,
    // the arena hands the result in (as `fight`)
    list: () => [],
    label: () => tx('v2.challenge.result'),
    cost: () => 1,
    check: (s, a) => (!isV2(s) ? tx('v2.only') : !s.v2?.challenge ? tx('v2.challenge.none') : !a.outcome || (a.outcome.winner !== 'player' && a.outcome.winner !== 'opponent') ? tx('fight.noResult') : null),
    apply: (s, a, _r, emit) => applyChallenge(s, a.outcome, emit),
  },
  // an answer to the gear's sabotage (lot V7, the event v2-gear-tamper): Hilde looks over every strap for 5 coins, the day it matters
  checkGear: {
    by: 'hilde',
    list: (s) => (isV2(s) && s.place === 'forecourt' ? [{ type: 'checkGear' }] : []),
    label: () => tx('v2.check.label'),
    cost: () => 0,
    coins: () => 5,
    check: (s) => (!isV2(s) ? tx('v2.only') : available(s, 'hilde') ?? (s.flags[`checked:${s.day}`] ? tx('v2.check.done') : s.player.coins < 5 ? tx('v2.check.poor') : null)),
    apply: (s, _a, _r, emit) => {
      s.player.coins -= 5; s.flags[`checked:${s.day}`] = true;
      if (s.flags[`tampered:${s.day}`]) {
        if (!s.facts.includes('tamper-found')) s.facts.push('tamper-found');
        if (s.facts.includes('armour-asked') && !s.flags['culprit-known']) s.flags['culprit-known'] = 'cassius';
        emit({ kind: 'consequence', id: 'check:found', cause: 'action:checkGear', visible: true, text: tx('v2.check.found') });
      } else emit({ kind: 'action', id: 'check:clean', cause: 'action:checkGear', visible: true, text: tx('v2.check.clean') });
    },
  },
  cancelChallenge: {
    by: null,
    list: (s) => (isV2(s) && s.v2?.challenge ? [{ type: 'cancelChallenge' }] : []),
    label: () => tx('v2.challenge.cancel'),
    cost: () => 0,
    check: (s) => (!isV2(s) ? tx('v2.only') : !s.v2?.challenge ? tx('v2.challenge.none') : null),
    apply: (s, _a, _r, emit) => {
      // the coins staked come back; a reprisal called off waits for its night again (lot L2b)
      const c = s.v2!.challenge!; delete s.v2!.challenge;
      if (c.stake === 'coins') s.player.coins += STAKE.coins;
      // a thief's fight called off: the fine waits again (GP-03: paid or fought, nothing else)
      if (c.kind === 'caught' && c.caught) s.v2!.caught = c.caught;
      // an event's fight called off: its answer waits again, on its place and in its slot (the quest's fight waits in the list)
      if (c.kind === 'encounter' && c.encounter && !c.encounter.quest) { const { quest: _q, ...e } = c.encounter; s.v2!.encounter = e; }
      emit({ kind: 'action', id: 'challenge:off', cause: 'action:cancelChallenge', visible: true, text: tx(c.reprisal ? 'v2.reprisal.off' : 'v2.challenge.off', { name: fighterName(c.who) }) });
    },
  },
};

function take(s: GameState, item: string): void {
  if (item === 'whetstone') { s.player.items.push('whetstone'); return; }
  const g = gearOf(s), d = GEAR[item];
  if (d.slot === 'accessory') { const i = g.acc.indexOf(null); if (i >= 0) { g.acc[i] = item; return; } }
  if (d.slot === 'armour' && !g.armour) { g.armour = item; return; }
  g.bag.push(item);
}

/** who catches a thief forcing a shutter at night: Wynn of the quay watch (the keeper is not there; GP-03, journal Passe PN1) */
export const CATCH_WATCH = 'wynn';
/** a pocket's fine (lot L2a: 10 coins) */
export const POCKET_FINE = 10;
/** the town duels of GP-01 (journal Passe PN1): what taking a passer-by's piece by force costs (GP-02's proposed numbers: won, the name -5 and their goodwill -30; lost,
 *  10 coins to them and the name -3), and what a lost thief's fight multiplies the fine by (GP-03 « perdu : l’amende doublée ») */
export const SEIZE = { repWon: 5, goodwillWon: 30, coinsLost: 10, repLost: 3 } as const;
export const CAUGHT_LOST = 2;

/** a fine paid (× `mult`: a thief's fight lost doubles it): what the purse holds, up to it; never a dead end (no jail) */
function payFine(s: GameState, c: V2Caught, mult: number, emit: Emit): void {
  const fine = Math.min(c.fine * mult, s.player.coins);
  s.player.coins -= fine;
  // a purse that cannot pay a stall's whole fine costs more of the name, as before (lot L2a: by day 12 instead of 8, at night 15 instead of 12)
  if (c.shop && fine < c.fine * mult) s.player.reputation = clamp(s.player.reputation - (c.night ? 3 : 4));
  emit({ kind: 'consequence', id: mult > 1 ? 'caught:lost' : 'caught:paid', cause: 'action:steal', visible: true, text: mult > 1 && masterOf(c.by) ? tx('v2.caught.lostFor', { name: fighterName(c.by), champion: foeName(c.by), fine }) : tx(mult > 1 ? 'v2.caught.lost' : 'v2.caught.paid', { name: fighterName(c.by), fine }) });
}
/** a K.O. by an ultimate wounds as in an official bout (the operator's RC-2 « Un K.O. par un ultime blesse », journal Passe CC11, which replaces V2B1-1), the town duels of GP-01 like the reprisal */
function woundOnHeavy(s: GameState, o: DuelOutcome, cause: string, emit: Emit): void {
  if (o.winner === 'player' || o.finisher !== 'ultimate') return;
  s.player.injury = Math.min(2, s.player.injury + 1);
  emit({ kind: 'consequence', id: 'player-injured', cause, visible: true, text: tx('duel.injured') });
}
/** a thief's fight (GP-03): won, away without a fine, the piece left where it was (the mark already written); lost, the fine doubled */
function applyCaught(s: GameState, c: V2Caught, o: DuelOutcome, emit: Emit): void {
  keepOutcomeNote(s, o, 'challenge');
  if (o.winner === 'player') { emit({ kind: 'consequence', id: 'caught:won', cause: 'action:fightCatch', visible: true, text: masterOf(c.by) ? tx('v2.caught.wonFor', { name: fighterName(c.by), champion: foeName(c.by), item: itemName(c.item) }) : tx('v2.caught.won', { name: fighterName(c.by), item: itemName(c.item) }) }); return; }
  payFine(s, c, CAUGHT_LOST, emit);
  woundOnHeavy(s, o, 'action:fightCatch', emit);
}
/** a passer-by's piece demanded by force (GP-01, GP-02): won, the piece (a theft known at once, which a restitution pays back), a mark, the name and the goodwill down (a grudge
 *  that may pay the muscle, src/simulation/v2law.ts); lost, coins to the passer-by and a little of the name */
function applySeize(s: GameState, who: string, o: DuelOutcome, emit: Emit): void {
  const p = PASSERS[who], name = PEOPLE[who]?.name ?? who;
  keepOutcomeNote(s, o, 'challenge');
  if (o.winner === 'player') {
    take(s, p.item); (s.v2!.passed ??= {})[who] = s.day;
    s.player.reputation = clamp(s.player.reputation - SEIZE.repWon); s.town[who] = clamp((s.town[who] ?? 0) - SEIZE.goodwillWon, -100, 100);
    recordTheft(s, { day: s.day, from: who, item: p.item, seen: 'found', seized: true }); mark(s);
    emit({ kind: 'consequence', id: 'seize:won', cause: 'action:seize', visible: true, text: tx('v2.seize.won', { name, champion: foeName(who), item: itemName(p.item) }) });
    return;
  }
  const paid = Math.min(SEIZE.coinsLost, s.player.coins);
  s.player.coins -= paid; s.player.reputation = clamp(s.player.reputation - SEIZE.repLost);
  emit({ kind: 'consequence', id: 'seize:lost', cause: 'action:seize', visible: true, text: tx('v2.seize.lost', { name, champion: foeName(who), n: paid }) });
  woundOnHeavy(s, o, 'action:seize', emit);
}

/** the skill a challenge won against this fighter teaches today (src/simulation/v2skills.ts challengeSkill: the three's support or defence, from day 6 a rival's
 *  signature attack; a generic fighter none) */
const teacherOf = (s: GameState, who: string): string | null => challengeSkill(s, who);

/** a challenge's result (lot L2b, EV-3): won, the stake back twice and the fighter's skill learnt or raised; lost, the stake gone and never a wound (V2B1-1
 *  stays the only rule of wounds); a reprisal's bout has its own ends (v2law.ts) */
export function applyChallenge(s: GameState, o: DuelOutcome, emit: Emit): void {
  const v = s.v2!, ch = v.challenge!, who = ch.who, won = o.winner === 'player', temper = RIVALS[who]?.temper, name = fighterName(who);
  delete v.challenge;
  // Sister Anwen's draught (the town's quests, GP-09) is drunk by the bout it served, a challenge as a bout of the tournament
  drinkDraught(s);
  if (ch.reprisal) { applyReprisal(s, o, emit); return; }
  if (ch.kind === 'caught') { applyCaught(s, ch.caught!, o, emit); return; }
  if (ch.kind === 'seize') { applySeize(s, who, o, emit); return; }
  if (ch.kind === 'encounter') { applyEncounterFight(s, ch, o, emit); return; }
  // a last challenge is counted apart from the ordinary one's once a phase (journal Passe SU4)
  if (ch.last) (v.lastChallenged ??= {})[who] = s.day; else (v.challenged ??= {})[who] = s.day;
  // Master Corvin's note of the challenge (lot 3 of « La Brute »), outside the fingerprint
  keepOutcomeNote(s, o, 'challenge');
  const stake = ch.stake ?? 'name';
  if (won) {
    // lot L4 (EV-7 « Les suites des actions »): the day's win, which makes the town talk (src/events/v2catalog.ts v2-challenge-fame: Master Corvin's lesson the next day)
    s.flags['challenge-won'] = true; s.flags[`won-challenge:${s.day}`] = true;
    // no vigour for a challenge (the operator's GP-14 « La vigueur pour les combats du tournoi seulement (décision A3 : précise DB7-4) », 15/11/2026, journal
    // Passe GP2): the stake, the skill, the sand's lesson and the scouting stay; the +24 health are the tournament's bouts' alone (src/tournament/pool.ts)
    if (stake === 'coins') s.player.coins += 2 * STAKE.coins; else s.player.reputation = clamp(s.player.reputation + STAKE.name);
    const c = s.competitors[who]; if (c) c.relationships.player = clamp((c.relationships.player ?? 0) + (temper === 'proud' ? -6 : 10), -100, 100);
    emit({ kind: 'action', id: 'challenge:won', cause: `challenge:${who}`, visible: true, text: tx(stake === 'coins' ? 'v2.challenge.wonCoins' : 'v2.challenge.wonName', { name, n: stake === 'coins' ? 2 * STAKE.coins : STAKE.name }) });
    // lot L4 (EV-9): Rhosk beaten on the sand leaves it to the player (src/simulation/v2rivals.ts), whatever he meant to do with it
    if (who === 'rhosk' && !s.flags['sand-cleared']) {
      s.flags['sand-cleared'] = true;
      if (s.flags[`sand:${s.day}`] || s.flags[`sand:${s.day + 1}`]) emit({ kind: 'consequence', id: 'rhosk:beaten', cause: `challenge:${who}`, visible: true, text: tx('v2.sand.challengeLog') });
    }
    learnFromChallenge(s, who, emit, !!ch.last);
    // a rival beaten on the sand changes its plan too (GP-15 « Les rivaux s’adaptent, la rumeur le dit »: « après une défaite contre toi »)
    adaptPlan(s, who, 'beaten');
    // the sand's lesson (BL1-4 « Au lot 3 : la ville nourrit le build »): the first blow of the plan under the cap rises a level
    sandLesson(s, who, emit);
    // the winner's card (the operator's CV-3, journal Passe CV3): three cards of stats, one taken
    offerChallengeCards(s, who, emit);
  } else {
    if (stake === 'name') s.player.reputation = clamp(s.player.reputation - STAKE.name);
    const c = s.competitors[who]; if (c) c.relationships.player = clamp((c.relationships.player ?? 0) + 3, -100, 100);
    emit({ kind: 'action', id: 'challenge:lost', cause: `challenge:${who}`, visible: true, text: tx(stake === 'coins' ? 'v2.challenge.lostCoins' : 'v2.challenge.lostName', { name, n: STAKE[stake] }) });
  }
}

