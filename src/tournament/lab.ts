import { advance, actions, newGame, hash } from '../simulation/advance';
import type { Action } from '../simulation/actions';
import type { GameEvent, GameState } from '../simulation/state';
import { runBotDuel, runDynamicBotDuel } from '../combat/bot';
import { challengeSheetFor, dynSheetData, matchSheetFor, sheetData } from '../combat/match';
import { RIVALS, PLAYER_ID } from '../narrative/roster';
import type { DuelOutcome } from './pool';
import { dynamicRules, standings } from './pool';
import { autoOutcome } from '../combat/autoMatch';
import { AUTO_RULES, type AutoReactPolicy } from '../combat/auto';
import { isV2, makeV2, v2KitOf } from '../simulation/v2';
import { v2Ranking } from './v2calendar';
import { SKILL_BOOK } from '../combat/skillbook';
import { kitRankFault, skillRank } from '../combat/autoData';
import { marksOf, wanted } from '../simulation/v2law';
import { argChance, PASSERS } from '../simulation/v2barter';
import { pocketChance, stealChance, stealables } from '../simulation/v2town';
import { ADVANCE, GEAR, SHOPS, soldAt, type ShopId } from '../simulation/gear';
import { itemName, shopPrice, trainRoom } from '../simulation/v2gear';
import type { TrainedStat } from '../combat/stats';
import { scoutable } from '../simulation/roles';
import { boutTomorrow, nextOpponent, RUMOUR } from '../simulation/v2intel';
import { opponentOf } from './pool';
import { PEOPLE, placeOf } from '../narrative/people';
import type { PlaceId } from '../simulation/state';
import { FEST } from '../simulation/v2festival';
import { jobAt } from '../simulation/v2work';
import { QUEST, QUESTS, QUEST_IDS, questOffered } from '../simulation/v2quests';
import { levelOf } from '../simulation/v2skills';
import { cardId, cardLive, pendingOffer, type CardKind, type V2Card } from '../simulation/v2cards';
import { runRehearsal } from '../simulation/v2prep';
import { rngFor } from '../simulation/advance';

/** The TournamentLab's library (TOURNAMENT_MASTER_CONTRACT § 13, journal Passe L2; the CLI is tools/tournament-lab.mjs): play whole games
 *  headless with a player policy, the player's duels fought by the bot in the arena's full simulation; find the forgotten participants;
 *  measure eliminations, injuries, upsets and events over many seeds. Pure and deterministic: the same seeds give the same report. A game
 *  can be played under the rules of the « tour par tour dynamique » (`rules: 'dynamic'`, journal Passe C1): its duels in DynamicSim, its
 *  off-screen matches in the same rules' race (pool.ts). */

/** 'v2': a version 2 game (src/simulation/v2.ts: its flag, journal Passe V0), its bouts, challenges and off-screen bouts in the duel played by the computer
 *  (briefs/combat-auto.md, src/combat/auto.ts, since lot 2, journal Passe LC3); 'auto': the same (lot 1's name, when a laboratory's flag set it) */
export type CombatRules = 'classic' | 'dynamic' | 'v2' | 'auto';

/** The player's reactions in the laboratory's games (the operator's PQ-1 to PQ-3, journal Passe CC12; the bench's hands, briefs/combat-atb-pa.md § 16.4): the laboratory's players press nothing by
 *  default (the race of journal Passe CC11 stands); `tournament-lab.mjs --hand=perfect|ontime|late` gives Ren a modelled hand that answers the skills it sees being charged: `see` the share it
 *  sees, `lead` how long before the blow it presses (a draw, in seconds: under 0.4 a guard is a parry). The hand only answers a blow that would take at least 2 % of its health */
export type LabHand = 'none' | 'perfect' | 'ontime' | 'late';
export const LAB_REACT: { hand: LabHand } = { hand: 'none' };
const HAND_MODEL: Record<Exclude<LabHand, 'none'>, { see: number; lead: (u: number) => number }> = {
  perfect: { see: 1, lead: () => 0.2 },
  ontime: { see: 0.85, lead: (u) => 0.05 + 0.7 * u },
  late: { see: 0.7, lead: (u) => 0.3 + 0.9 * u },
};
export function labReactPolicy(hand: LabHand): AutoReactPolicy | undefined {
  if (hand === 'none') return undefined;
  const M = HAND_MODEL[hand], R = AUTO_RULES.reaction;
  return (c) => {
    const a = c.act, atk = c.foe.x.atk, def = c.me.x.def;
    const est = ((a.power ?? 0) * (a.hits ? a.hits.reduce((x, y) => x + y, 0) : 1) * ((2 * atk) / (atk + def)) * c.foe.form) / c.me.maxHp;
    if (est < 0.02 || c.draw(1) >= M.see) return null;
    const lead = M.lead(c.draw(2));
    let how: 'guard' | 'dodge' | null = null;
    if (!a.pierce && c.me.pa >= R.guard) how = 'guard';
    if (a.unparry && !a.undodge && c.me.pa >= R.dodge) how = 'dodge';
    if (!how && !a.undodge && c.me.pa >= R.dodge) how = 'dodge';
    return how ? { how, lead } : null;
  };
}

/** a duel of the duel played by the computer, as the game takes it (the duel's own record left out) */
function autoGameOutcome(st: GameState, kind: 'bout' | 'challenge'): DuelOutcome {
  const rp = labReactPolicy(LAB_REACT.hand);
  const o = autoOutcome(st, kind, { log: true, ...(rp ? { reactPolicy: rp } : {}) });
  return { winner: o.winner, playerHp: o.playerHp, playerMaxHp: o.playerMaxHp, opponentHp: o.opponentHp, opponentMaxHp: o.opponentMaxHp, finisher: o.finisher, ...(o.note ? { note: o.note } : {}) };
}

/** the player's duel today: a version 2 game's played by the computer (its preparation decides it, `skill` reads nothing there), today's game's fought by
 *  the bot at this skill in the arena's simulation (the match sheet's data), or in the rules of the « tour par tour dynamique » */
export function botOutcome(st: GameState, skill: number): DuelOutcome {
  const sh = matchSheetFor(st);
  if (!sh) throw new Error('no duel today');
  if (isV2(st)) return autoGameOutcome(st, 'bout');
  const seed = sh.seed ^ 0x5bd1e995;
  const r = dynamicRules(st) ? runDynamicBotDuel(dynSheetData(sh), { skill, seed }) : runBotDuel(sheetData(sh), { skill, seed });
  if (!r.winner) throw new Error(`match ${sh.id}: no K.O. after ${r.t} s`);
  return { winner: r.winner === 'player' ? 'player' : 'opponent', playerHp: r.playerHp, playerMaxHp: r.playerMaxHp, opponentHp: r.opponentHp, opponentMaxHp: r.opponentMaxHp, finisher: r.finisher };
}

/** a challenge in town (lot L2a: the curious player's challenges), played by the computer as every version 2 bout (lot 2) */
export function challengeOutcome(st: GameState, _skill: number): DuelOutcome {
  if (!challengeSheetFor(st)) throw new Error('no challenge waiting');
  return autoGameOutcome(st, 'challenge');
}

export interface Policy { name: string; skill: number; choose(st: GameState): Action }

/** How the laboratory's players take the winner's card (the operator's CL-2, journal Passe CV1; a measuring switch, never the game's): `best` the card that raises the
 *  chances of Master Corvin's rehearsal against the next opponent the most (a player who tries each card), the purse when none does; `rank` a fixed taste (a skill, then
 *  Attack, Defence, Endurance, Speed, then the purse); `random` one drawn by a stream of its own (the default: no taste assumed, the player the race is fitted on, PB-3); `stat`, `skill`, `purse` always that kind when offered (else the rank);
 *  `none` takes nothing (the card waits, as for a player who never reads it). Only the planner, the reference and the curious player take cards: the idle and the diligent
 *  players stay what they were. */
export const LAB_CARDS: { pick: 'best' | 'rank' | 'random' | 'stat' | 'skill' | 'purse' | 'none' } = { pick: 'random' };
const CARD_KIND_RANK: CardKind[] = ['skill', 'stat', 'purse'], CARD_STAT_RANK = ['atk', 'def', 'end', 'viv'];
const cardTaste = (c: V2Card): number => (c.k === 'stat' ? 10 + CARD_STAT_RANK.indexOf(c.stat) : c.k === 'skill' ? 0 : 20);
/** the card a policy takes now, or null (no offer waiting, or the policy takes none) */
export function labCard(st: GameState): Action | null {
  if (!isV2(st) || LAB_CARDS.pick === 'none') return null;
  const o = pendingOffer(st);
  if (!o) return null;
  const live = o.cards.filter((c) => cardLive(st, c)), take = (c: V2Card): Action => ({ type: 'takeCard', card: cardId(c) });
  const byRank = (kinds: CardKind[]): V2Card => [...live].sort((a, b) => kinds.indexOf(a.k) - kinds.indexOf(b.k) || cardTaste(a) - cardTaste(b))[0];
  let c: V2Card;
  switch (LAB_CARDS.pick) {
    case 'random': c = live[rngFor(st, 'labcard').int(0, live.length - 1)]; break;
    case 'stat': c = byRank(['stat', 'skill', 'purse']); break;
    case 'skill': c = byRank(['skill', 'stat', 'purse']); break;
    case 'purse': c = byRank(['purse', 'skill', 'stat']); break;
    case 'rank': c = byRank(CARD_KIND_RANK); break;
    default: {
      // best: each card tried on a copy, the rehearsal's wins against the next opponent compared on the same thirty seeds
      const base = runRehearsal(st)?.wins ?? 0;
      let best: V2Card | null = null, gain = 0;
      for (const x of [...live].sort((a, b) => cardTaste(a) - cardTaste(b))) {
        if (x.k === 'purse') continue;
        const r = advance(st, take(x));
        if (!r.ok) continue;
        const g = (runRehearsal(r.state)?.wins ?? 0) - base;
        if (!best || g > gain) { best = x; gain = g; }
      }
      const purse = live.find((x) => x.k === 'purse');
      c = best && (gain > 0 || !purse) ? best : purse ?? best ?? live[0];
    }
  }
  const a = take(c);
  return has(st, a) ? a : null;
}

const has = (st: GameState, a: Action) => actions(st).some((o) => o.ok && JSON.stringify(o.action) === JSON.stringify(a));
/** a policy's fallback for a slot: fight on a match afternoon, else let the time pass */
const fallback = (st: GameState, skill: number): Action => (st.slot === 'afternoon' && matchSheetFor(st) && !st.tournament.matches.find((m) => m.day === st.day && (m.a === PLAYER_ID || m.b === PLAYER_ID))?.winner ? { type: 'fight', outcome: botOutcome(st, skill) } : { type: 'wait' });

export const POLICIES: Record<string, Policy> = {
  /** does nothing but fight */
  idle: { name: 'idle', skill: 0.3, choose: (st) => fallback(st, 0.3) },
  /** trains by day, pays the watch at night when it can */
  diligent: {
    name: 'diligent', skill: 0.6,
    choose: (st) => {
      if (isV2(st)) return diligentV2(st);
      for (const a of [{ type: 'payWatch' }, { type: 'rest' }] as Action[]) if (has(st, a)) return a;
      if (st.slot === 'evening' && st.place !== 'district') return { type: 'move', to: 'district' };
      if (st.slot !== 'evening' && !(st.slot === 'afternoon' && matchSheetFor(st))) {
        if (st.place !== 'forecourt') return { type: 'move', to: 'forecourt' };
        if (has(st, { type: 'train' })) return { type: 'train' };
      }
      return fallback(st, 0.6);
    },
  },
  /** the curious player (lot L2a, the operator's EV-16 « Ajouter le joueur curieux au laboratoire », journal Passe EVL2): the diligent's care, and the
   *  town's actions a person tries: bargains when buying, steals while Hale's ledger is clean, challenges and brings what it learns, pays the watch only
   *  after a sign, settles with Sergeant Hale when the watch wants it; a version 2 game only (today's game plays the diligent). Lot L3 (EV-10, EV-11, journal
   *  Passe EVL5): the watch after a sign at the forge only, Clerk Odo's strongroom on the eve of a bout after a sign at the lockers, a rumour of tomorrow's opponent
   *  from Lio's room, its next opponent watched wherever they train, Lady Edda asked whose servant cut a strap it fought on, the culprit reported to Hale. Lot L4 (EV-9,
 *  journal Passe EVL7): a friend's warning taken as a sign of its chain, Rhosk's plan told to Hale as soon as it is known. Lot L6 (FE-9, journal Passe EVL11): the
 *  festival's good turns on day 9 */
  curious: { name: 'curious', skill: 0.6, choose: (st) => (isV2(st) ? labCard(st) ?? curiousV2(st) : POLICIES.diligent.choose(st)) },
  /** the planner (the operator's ECO-8 « Un joueur « planificateur » de plus, les trois autres inchangés », journal Passe ECO2): the player the DB7 curve
   *  supposes, who works and buys its gear (the blade, the forge, the mail, the wrap, the forge, the ring, the forge, then a whetstone before each bout),
   *  repairs a cold forge, trains twice and drills the Thrust and the heavy attack, and takes the town's jobs (src/simulation/v2work.ts) when nothing else
   *  holds; a version 2 game only (today's game plays the diligent) */
  planner: { name: 'planner', skill: 0.6, choose: (st) => (isV2(st) ? labCard(st) ?? plannerV2(st) : POLICIES.diligent.choose(st)) },
  /** the reference player of the duel played by the computer (AC-14): see referenceV2 */
  reference: { name: 'reference', skill: 0.6, choose: (st) => (isV2(st) ? labCard(st) ?? referenceV2(st) : POLICIES.diligent.choose(st)) },
};

/** the reference player of the duel played by the computer (the operator's AC-14 « Le planificateur, avec la vérification de Hilde et l’exercice de son kit »,
 *  journal Passe AC4; the workshop's `reference`, tools/auto-duel-lab.mjs): the planner, who also has Hilde look at his gear on the morning of a bout of
 *  the bracket or once a sign was seen (5 coins), and drills the skills he brings (the planner drills the heavy attack, which he does not bring) */
function referenceV2(st: GameState): Action {
  const bout = st.tournament.matches.some((m) => m.day === st.day && !m.winner && (m.a === PLAYER_ID || m.b === PLAYER_ID));
  const signs = ['armour-asked', 'locker-open', 'friend-warned-gear'].some((f) => st.facts.includes(f));
  if (st.slot === 'morning' && bout && (st.day >= 6 || signs) && !st.flags[`checked:${st.day}`]) {
    const there: GameState = st.place === 'forecourt' ? st : { ...st, place: 'forecourt' };
    if (has(there, { type: 'checkGear' })) { if (st.place === 'forecourt') return { type: 'checkGear' }; if (has(st, { type: 'move', to: 'forecourt' })) return { type: 'move', to: 'forecourt' }; }
  }
  const a = plannerV2(st);
  if (a.type === 'drillSkill' && !(v2KitOf(st).loadout as string[]).includes(a.skill)) for (const k of ['t4', 't1']) { const d = { type: 'drillSkill', skill: k } as Action; if (has(st, d)) return d; }
  return a;
}

/** the town's quests as a policy learns them (the operator's GP-09, journal Passe GP2: « le joueur curieux et le planner doivent apprendre à les faire »): each quest
 *  taken when its giver is met on its days, then its steps walked as soon as they are open (the watch rather than the coins for the card sharps while Hale's ledger is
 *  clean; the treatise's form on the skill the kit brings at the highest level under the cap), a purse kept for the healer. `at` is the policy's own walk */
/** the laboratory's quests (a measuring switch, never the game's: the quests a policy takes, all by default) */
/** the curious player's spare purse (a measuring switch of the laboratory, never the game's) */
export const CURIOUS_SPARE = { coins: 45 };
/** the curious player takes the last challenges of the rivals out of the title and brings the super one teaches, in place of its support (journal Passe SU4: the operator's SR-3 « A · Un dernier
 *  défi à part », SR-6 « Reçu : la course reste, remesurée à la construction »); `tournament-lab.mjs --last=0` turns it off, the control of before */
export const LAB_LAST = { on: true };
export const LAB_QUESTS: { only: readonly string[] | null } = { only: null };
/** `spare`: the purse the quests that only cost (the treatise, the sharps paid off) leave untouched: 8 for the planner, who earns by its jobs; the curious player, living on its
 *  winnings that buy its gear, keeps its next piece's price (journal Passe QE2: with the treatise bought from the 8 coins kept, its titles fell from 17.5 to 8.75 % on 400 games) */
function questStep(st: GameState, at: (place: PlaceId, a: Action) => Action | null, urgent = false, spare = 8): Action | null {
  for (const id of QUEST_IDS) {
    if (LAB_QUESTS.only && !LAB_QUESTS.only.includes(id)) continue;
    const giver = QUESTS[id].giver;
    if (questOffered(st, giver)) { const a = at(placeOf(PEOPLE[giver], true), { type: 'talk', who: giver }); if (a) return a; }
  }
  const q = st.quests, purse = st.player.coins, keep = 8;
  // `urgent`: only the quests whose deadline is today or tomorrow (taken before the gear and the training)
  const due = (id: keyof typeof QUESTS): boolean => (!LAB_QUESTS.only || LAB_QUESTS.only.includes(id)) && (!urgent || (QUESTS[id].deadline.before.includes(q[id] ?? '') && QUESTS[id].deadline.day - st.day <= 1));
  const steps: Array<() => Action | null> = [
    () => (!due('cargo') ? null : q.cargo === 'asked' ? at('district', { type: 'askPapers' }) : q.cargo === 'papers' ? at('district', { type: 'haul' }) : q.cargo === 'delivered' && purse >= 10 + keep ? at('district', { type: 'temper' }) : null),
    () => (!due('herbs') ? null : q.herbs === 'asked' && purse >= QUEST.herbsPrice + keep ? at('district', { type: 'buyHerbs' }) : q.herbs === 'herbs' ? at('forecourt', { type: 'brewDraught' }) : null),
    () => {
      if (!due('treatise')) return null;
      if (q.treatise === 'asked') return purse >= QUEST.treatisePrice + spare ? at('lanterns', { type: 'buyTreatise' }) : null;
      if (q.treatise !== 'bought') return null;
      const four = v2KitOf(st).loadout as string[], best = [...four].filter((k) => levelOf(st, k) > 0 && levelOf(st, k) < QUEST.treatiseTo).sort((a, b) => levelOf(st, b) - levelOf(st, a))[0];
      return best ? at('training', { type: 'studyTreatise', skill: best }) : null;
    },
    () => (!due('sharps') ? null : q.sharps === 'asked' ? (marksOf(st) === 0 ? at('district', { type: 'askWatch' }) : purse >= QUEST.sharpsPrice + spare ? at('lanterns', { type: 'faceSharps', how: 'pay' }) : null) : q.sharps === 'watch' ? at('lanterns', { type: 'faceSharps', how: 'watch' }) : null),
  ];
  for (const f of steps) { const a = f(); if (a) return a; }
  return null;
}

/** the planner's purchases, in the order of the DB7 curve's gear (journal Passes DB9, ECO1) */
const PLAN: ReadonlyArray<readonly [PlaceId, Action]> = [
  ['district', { type: 'shopBuy', shop: 'mara', item: 'imported-blade' }],
  ['district', { type: 'upgradeWeapon' }],
  ['forecourt', { type: 'shopBuy', shop: 'armourer', item: 'mail-shirt' }],
  ['district', { type: 'shopBuy', shop: 'mara', item: 'docker-wrap' }],
  ['district', { type: 'upgradeWeapon' }],
  ['forecourt', { type: 'shopBuy', shop: 'armourer', item: 'iron-ring' }],
  ['district', { type: 'upgradeWeapon' }],
];
/** how far the planner's purchases went: each one is read in the state (the weapon, its tier, the armour, the accessories); `anyAcc` (the curious player, journal
 *  Passe GP4): an accessory place already holding a piece, a passer-by's included, counts as bought */
function planStep(st: GameState, anyAcc = false): number {
  // (a piece of the end of the tournament, EQ-5, stands for its step once worn: a blade other than the training sword, an armour of the mail's price or more, accessories on the
  // places; the forge's tiers follow the hand since EQ-11. `anyAcc` kept for its callers: the planner wears only what it bought, so the places counted are its own pieces)
  const g = st.v2?.gear, tier = g?.tier ?? 0, blade = !!g && g.weapon !== 'training-sword', acc: Array<string | null> = g?.acc ?? [], worn = acc.filter(Boolean).length;
  void anyAcc;
  const done = [blade, blade && tier >= 1, !!g?.armour && (GEAR[g.armour]?.price ?? 0) >= 40, worn >= 1, blade && tier >= 2, worn >= 2, blade && tier >= 3];
  const i = done.indexOf(false);
  return i < 0 ? PLAN.length : i;
}
/** the pieces of the end of the tournament, in the order of what each is worth a coin in the final (tools/auto-gear.mjs, journal Passe GP5-1: the laurel, the plate, the sash, the
 *  caravan's blade by gain over their price) */
const END_PIECES: ReadonlyArray<{ item: string; shop: ShopId; place: PlaceId }> = [
  { item: 'champion-laurel', shop: 'trinkets', place: 'lanterns' },
  { item: 'tournament-plate', shop: 'armourer', place: 'forecourt' },
  { item: 'masters-sash', shop: 'master', place: 'training' },
  { item: 'caravan-greatblade', shop: 'mara', place: 'district' },
];
/** what a policy does with its winnings once the planner's gear is all worn (the operator's EQ-12 « Le planificateur, la référence et le curieux ; recaler la course (PB-3
 *  appliquée) », journal Passe GP5-2): an accessory of the end waiting in its bag takes the place of the cheapest one it wears; what lies in its bag is sold to Mara (half price,
 *  the replaced piece included); Clerk Odo's advance when the next piece is a purse and an advance away; the next piece of the end from day 6, bargained for first by the
 *  curious player. `at` is the policy's own walk */
function endGear(st: GameState, at: (place: PlaceId, a: Action) => Action | null, bargain: boolean, spare = 8): Action | null {
  const g = st.v2?.gear;
  if (!g) return null;
  const held = (id: string): boolean => g.weapon === id || g.armour === id || g.acc.includes(id) || g.bag.includes(id), end = (id: string): boolean => END_PIECES.some((p) => p.item === id);
  const wait = g.bag.find((id) => end(id) && GEAR[id].slot === 'accessory');
  if (wait) { const cost = (id: string | null): number => (id ? GEAR[id].price : -1); return { type: 'equip', item: wait, slot: cost(g.acc[0]) <= cost(g.acc[1]) ? 0 : 1 }; }
  for (const id of [...new Set(g.bag)]) if (!end(id)) { const a = at('district', { type: 'sell', item: id }); if (a) return a; }
  // the first piece (in the order of their worth) the purse reaches and the policy can walk to now, a stall shut at this hour waiting for its hour
  const sold = END_PIECES.filter((p) => !held(p.item) && soldAt(GEAR[p.item], p.shop, st.day));
  for (const next of sold) {
    if (st.player.coins < shopPrice(st, next.shop, next.item) + spare) continue;
    if (bargain) {
      const keeper = SHOPS[next.shop].keeper, args = (['name', 'friend', 'pair'] as const).slice().sort((x, y) => argChance(st, y, keeper) - argChance(st, x, keeper));
      for (const arg of args) { const b = at(next.place, { type: 'bargain', shop: next.shop, item: next.item, arg }); if (b) return b; }
    }
    const a = at(next.place, { type: 'shopBuy', shop: next.shop, item: next.item });
    if (a) return a;
  }
  // the advance, when it brings a piece within reach that its stall sells at this hour (an advance taken for a stall shut now is spent on something else meanwhile)
  const rich: GameState = { ...st, player: { ...st.player, coins: st.player.coins + ADVANCE.coins } };
  if (st.day >= ADVANCE.from && sold.some((p) => { const need = shopPrice(st, p.shop, p.item) + spare; return st.player.coins < need && rich.player.coins >= need && has({ ...rich, place: p.place }, { type: 'shopBuy', shop: p.shop, item: p.item }); })) return at('forecourt', { type: 'purseAdvance' });
  return null;
}

function plannerV2(st: GameState): Action {
  const bout = st.slot === 'afternoon' && !!matchSheetFor(st), hurt = st.player.injury > 0;
  const there = (place: PlaceId): GameState => (st.place === place ? st : { ...st, place });
  // (a way the parade fills is no way: the move must hold too)
  const at = (place: PlaceId, a: Action): Action | null => (!has(there(place), a) ? null : st.place === place ? a : has(st, { type: 'move', to: place }) ? { type: 'move', to: place } as Action : null);
  const first = (...xs: Array<() => Action | null>): Action | null => { for (const f of xs) { const a = f(); if (a) return a; } return null; };
  const job = (): Action | null => { for (const p of ['district', 'training', 'forecourt', 'lanterns'] as PlaceId[]) { const j = jobAt(p); if (j) { const a = at(p, { type: 'work', job: j }); if (a) return a; } } return null; };
  const quest = (): Action | null => questStep(st, at), urgent = (): Action | null => questStep(st, at, true);
  if (st.slot === 'evening') return first(quest, job, () => (hurt && has(st, { type: 'rest' }) ? { type: 'rest' } : null)) ?? fallback(st, 0.6);
  if (bout) return fallback(st, 0.6);
  if (hurt) { const h = at('forecourt', { type: 'heal' }); if (h) return h; if (has(st, { type: 'rest' })) return { type: 'rest' }; }
  const step = planStep(st), boutToday = st.tournament.matches.some((m) => m.day === st.day && (m.a === PLAYER_ID || m.b === PLAYER_ID));
  const buy = (): Action | null => {
    if (step >= PLAN.length) return boutToday && st.slot === 'morning' ? at('district', { type: 'shopBuy', shop: 'mara', item: 'whetstone' }) : null;
    const [place, a] = PLAN[step];
    if (a.type === 'upgradeWeapon' && st.services.forge === 'sabotaged') return at('district', { type: 'repair' });
    return at(place, a);
  };
  const train = (): Action | null => (st.player.training < 2 ? at('training', labSession(st)) : null);
  const drill = (): Action | null => first(() => at('training', { type: 'drillSkill', skill: 't1' }), () => at('training', { type: 'drillSkill', skill: 'heavy' }));
  const endG = (): Action | null => (step >= PLAN.length ? endGear(st, at, false) : null);
  return first(urgent, endG, buy, quest, train, drill, job) ?? fallback(st, 0.6);
}

/** the same diligence in a version 2 game (journal Passe VP1: today's policy only waited there, its practice sand moved to the training
 *  ground): the healer when hurt (the forecourt, else rest), the watch paid at dusk, Hilde's look at the gear on the morning of a bout once a
 *  sign was seen, the armourer's padded jack then mail shirt when the purse allows (worn at once), and the training ground's sand by day */
function diligentV2(st: GameState): Action {
  const bout = st.slot === 'afternoon' && !!matchSheetFor(st), hurt = st.player.injury > 0;
  // an action that holds at a place (moves take no time: the policy walks there only for what it can do there)
  const at = (place: string, a: Action): Action | null => (has(st.place === place ? st : { ...st, place: place as GameState['place'] }, a) ? (st.place === place ? a : { type: 'move', to: place } as Action) : null);
  if (st.slot === 'evening') return at('district', { type: 'payWatch' }) ?? (hurt && has(st, { type: 'rest' }) ? { type: 'rest' } : fallback(st, 0.6));
  if (bout) return fallback(st, 0.6);
  if (hurt) { const h = at('forecourt', { type: 'heal' }); if (h) return h; if (has(st, { type: 'rest' })) return { type: 'rest' }; }
  const boutToday = st.tournament.matches.some((m) => m.day === st.day && (m.a === PLAYER_ID || m.b === PLAYER_ID));
  if (st.slot === 'morning' && boutToday && st.facts.includes('armour-asked')) { const c = at('forecourt', { type: 'checkGear' }); if (c) return c; }
  const armour = st.v2?.gear?.armour, want = !armour ? 'padded-jack' : armour === 'padded-jack' ? 'mail-shirt' : null;
  if (want && st.player.coins >= (want === 'padded-jack' ? 25 : 50)) { const b = at('forecourt', { type: 'shopBuy', shop: 'armourer', item: want }); if (b) return b; }
  return at('training', labSession(st)) ?? fallback(st, 0.6);
}

/** the lab's training session in a version 2 game (the operator's DB7-3, journal Passe DB8): Attack first, then Defence; since the operator's QT-3 (journal Passe CC21) training stays,
 *  so a stat that training can raise no further gives way to the next one with room (Speed, Endurance, health) */
const labSession = (st: GameState): Action => {
  const order: TrainedStat[] = st.player.training === 0 ? ['atk', 'def', 'viv', 'end', 'hp'] : ['def', 'atk', 'viv', 'end', 'hp'];
  return { type: 'train', stat: order.find((k) => trainRoom(st, k) > 0) ?? order[0] };
};

/** the curious player's version 2 day (« proposé », a policy, not a person): see POLICIES.curious */
function curiousV2(st: GameState): Action {
  const bout = st.slot === 'afternoon' && !!matchSheetFor(st), hurt = st.player.injury > 0, marks = marksOf(st);
  const there = (place: string): GameState => (st.place === place ? st : { ...st, place: place as PlaceId });
  // (the move there must be open: the parade's evening shuts the way from the festival square to the forecourt, journal Passe PN1's rebase)
  const at = (place: string, a: Action): Action | null => (!has(there(place), a) ? null : st.place === place ? a : has(st, { type: 'move', to: place as PlaceId }) ? { type: 'move', to: place } as Action : null);
  const first = (...xs: Array<() => Action | null>): Action | null => { for (const f of xs) { const a = f(); if (a) return a; } return null; };
  // caught (journal Passe PN1, GP-03): fights whoever caught it when whole and its bout is not today, else pays the fine
  if (st.v2?.caught) return hurt || (st.slot === 'afternoon' && !!matchSheetFor(st)) ? { type: 'payFine' } : { type: 'fightCatch' };
  // a challenge accepted is fought at once (its bout takes the slot; a thief's fight and a seizure too)
  if (st.v2?.challenge) return { type: 'challengeResult', outcome: challengeOutcome(st, 0.6) };
  // brings what it learnt: a skill won by a challenge takes the place of the start skill of its family and its rank (journal Passe SK4, NC-12: before it, a technique
  // learnt once the Flash cut was gone took the Thrust's place, the kit left without its ultimate, journal Passe SK3); an ultimate, a rival's signature or the
  // Finishing Blow, the place of the start ultimate (the Thrust: one at most, the operator's SK-2, journal Passe SK2; kept so after the operator's answer « Porter
  // l'ultime apprise (Recommended) », journal Passe GP4: 19 % of titles against 13 % with the Thrust kept); never four that break the kit's rule
  const kit = v2KitOf(st), learnt = Object.values(SKILL_BOOK).filter((k) => k.source === 'challenge' && (kit.levels[k.id] ?? 0) > 0 && !(kit.loadout as string[]).includes(k.id));
  for (const k of learnt) {
    const ult = skillRank(k.id) === 'ultimate', i = (kit.loadout as string[]).findIndex((id) => SKILL_BOOK[id]?.source === 'start' && (ult ? skillRank(id) === 'ultimate' : SKILL_BOOK[id]?.family === k.family && skillRank(id) === skillRank(k.id)));
    if (i < 0) continue;
    const four = [...kit.loadout] as string[]; four[i] = k.id;
    if (!kitRankFault(four)) return { type: 'setLoadout', skills: four };
  }
  // a super won in a last challenge takes the place of the support (journal Passe SU4): the start kit holds no super, so NC-12's same-rank rule above never carries one
  if (LAB_LAST.on) {
    const sup = Object.values(SKILL_BOOK).find((k) => k.lastBy && (kit.levels[k.id] ?? 0) > 0 && !(kit.loadout as string[]).includes(k.id)), i = (kit.loadout as string[]).findIndex((id) => SKILL_BOOK[id]?.family === 'support');
    if (sup && i >= 0 && !(kit.loadout as string[]).some((id) => skillRank(id) === 'super')) { const four = [...kit.loadout] as string[]; four[i] = sup.id; if (!kitRankFault(four)) return { type: 'setLoadout', skills: four }; }
  }
  // a blade received by a bargain's pair waits in the bag since GP-20 (journal Passe PN1): taken in hand from the gear page, as a player does (found at PN1's rebase on GP4)
  if (st.v2?.gear?.weapon !== 'imported-blade' && st.v2?.gear?.bag.includes('imported-blade')) return { type: 'equip', item: 'imported-blade' };
  // the watch wants a word: settle with Sergeant Hale
  if (wanted(st)) { const r = at('district', { type: 'restitute' }) ?? at('district', { type: 'workDebt' }); if (r) return r; }
  // lot L3 (EV-10 « Une réponse par lieu »): the forge's signs send it to Hale's watch on the quay, the gear's to Clerk Odo's strongroom on the eve of a bout
  // lot L4 (EV-9): a friend's warning reads as a sign of its chain
  const forgeSigns = ['lamp-oil', 'loiterer', 'friend-warned-forge'].some((f) => st.facts.includes(f)) && st.services.forge === 'open' && !st.facts.includes('saboteur-caught');
  const gearSigns = ['armour-asked', 'locker-open', 'friend-warned-gear'].some((f) => st.facts.includes(f)) && !st.flags['tamper-done'];
  // lot L4 (EV-9): Rhosk's plan to take the training sand, told to Sergeant Hale as soon as it is known
  const sand = (): Action | null => (st.facts.includes('rhosk-offer') && !st.flags['sand-cleared'] ? at('district', { type: 'reportRhosk' }) : null);
  const strongroom = (): Action | null => (gearSigns && boutTomorrow(st) ? at('forecourt', { type: 'lockGear' }) : null);
  // the investigation and its compensation (EV-10): a strap cut and fought on, Lady Edda names the colours; a culprit known, reported to Sergeant Hale
  const investigate = (): Action | null => (st.facts.includes('tamper-suffered') && !st.flags['culprit-known'] ? at('forecourt', { type: 'talk', who: 'edda' }) : null)
    ?? (st.flags['culprit-known'] && !st.flags.reported && !st.facts.includes('saboteur-caught') ? at('district', { type: 'report' }) : null);
  // a rumour of tomorrow's opponent from Lio's room (EV-11), a purse kept for the healer
  const rumour = (): Action | null => (boutTomorrow(st) && nextOpponent(st) && st.player.coins >= RUMOUR.lio.coins + 8 ? at('lanterns', { type: 'rumour', src: 'lio' }) : null);
  // a passer-by's piece, the best argument first, then its price (a purse kept for the healer)
  // (only while its next planned piece is an accessory, which a passer-by's piece stands for, or once its gear is worn: the twelve passers-by of journal Passe PN1 had it
  // spend its winnings on their pieces before the blade, found at PN1's rebase on GP4)
  const barter = (): Action | null => {
    const step = planStep(st, true);
    if (step < PLAN.length && PLAN[step][1].type === 'shopBuy' && !['docker-wrap', 'iron-ring'].includes((PLAN[step][1] as { item: string }).item)) return null;
    if (step < PLAN.length && PLAN[step][1].type !== 'shopBuy') return null;
    for (const who of Object.keys(PASSERS)) {
      const place = PEOPLE[who].place, p = PASSERS[who];
      if (st.player.coins < p.price * 0.7 + 8) continue;
      const args = (['soft', 'name'] as const).slice().sort((a, b) => argChance(st, b, who) - argChance(st, a, who));
      for (const arg of args) { const a = at(place, { type: 'barter', who, arg }); if (a) return a; }
      if (st.player.coins >= p.price + 8) { const a = at(place, { type: 'barter', who }); if (a) return a; }
    }
    return null;
  };
  // a theft while Hale's ledger is clean and the chance is good: a stall (the dearest piece it still has 45 % to take, GP-07), or a passer-by's pocket
  const steal = (): Action | null => {
    if (marks > 0) return null;
    for (const shop of Object.keys(SHOPS) as ShopId[]) {
      const pl = SHOPS[shop].place, here = there(pl), item = [...stealables(here, shop)].reverse().find((i) => stealChance(here, shop, i) >= 0.45);
      if (item) { const a = at(pl, { type: 'steal', shop, item }); if (a) return a; }
    }
    for (const who of Object.keys(PASSERS)) { const pl = PEOPLE[who].place; if (pocketChance(there(pl)) >= 0.45) { const a = at(pl, { type: 'pickpocket', who }); if (a) return a; } }
    return null;
  };
  // a passer-by's piece taken by force (journal Passe PN1, GP-01 / GP-02) when the purse cannot bargain for it, the ledger clean and the player whole, from day 3 (a theft
  // first: the mark of a piece taken by force ends the player's thefts, as any mark does)
  const seize = (): Action | null => {
    if (marks > 0 || hurt || st.day < 3) return null;
    for (const who of Object.keys(PASSERS)) { const p = PASSERS[who]; if (st.player.coins >= p.price * 0.7 + 8) continue; const a = at(PEOPLE[who].place, { type: 'seize', who }); if (a) return a; }
    return null;
  };
  // the muscle a robbed owner paid waits on the quay at night (lot L2b): faced when the player is whole, else paid off when the purse allows
  const reprisal = (): Action | null => (!st.v2?.reprisal ? null : (hurt && st.player.coins >= 30 ? at('district', { type: 'payMuscle' }) : null) ?? at('district', { type: 'faceMuscle' }) ?? at('district', { type: 'payMuscle' }));
  const quest = (): Action | null => questStep(st, at as (place: PlaceId, a: Action) => Action | null, false, CURIOUS_SPARE.coins);
  const urgent = (): Action | null => questStep(st, at as (place: PlaceId, a: Action) => Action | null, true, CURIOUS_SPARE.coins);
  if (st.slot === 'evening') return first(reprisal, sand, () => (forgeSigns ? at('district', { type: 'payWatch' }) : null), investigate, quest, barter, steal, seize, () => (hurt && has(st, { type: 'rest' }) ? { type: 'rest' } : null)) ?? fallback(st, 0.6);
  if (bout) return fallback(st, 0.6);
  if (hurt) { const h = at('forecourt', { type: 'heal' }); if (h) return h; if (has(st, { type: 'rest' })) return { type: 'rest' }; }
  const boutToday = st.tournament.matches.some((m) => m.day === st.day && (m.a === PLAYER_ID || m.b === PLAYER_ID));
  if (st.slot === 'morning' && boutToday && st.facts.includes('armour-asked')) { const c = at('forecourt', { type: 'checkGear' }); if (c) return c; }
  // its gear with its winnings (GP3-9, journal Passe GP4; before it, the diligent's padded jack then mail shirt and never a blade, journal Passe EVL2): the planner's
  // pieces in the DB7 curve's order (PLAN: the blade, a forge tier, the mail shirt, the wrap, the forge, the ring, the forge), a piece of a shop bargained first (the
  // best chance), then at its price; a cold forge repaired; once all is worn, a whetstone on the morning of a bout
  const buy = (): Action | null => {
    const step = planStep(st, true);
    if (step >= PLAN.length) return boutToday && st.slot === 'morning' ? at('district', { type: 'shopBuy', shop: 'mara', item: 'whetstone' }) : null;
    const [place, a] = PLAN[step];
    if (a.type === 'upgradeWeapon') return at('district', st.services.forge === 'sabotaged' ? { type: 'repair' } : a);
    if (a.type !== 'shopBuy') return at(place, a);
    const keeper = SHOPS[a.shop].keeper, args = (['name', 'friend', 'pair'] as const).slice().sort((x, y) => argChance(st, y, keeper) - argChance(st, x, keeper));
    for (const arg of args) { const b = at(place, { type: 'bargain', shop: a.shop, item: a.item, arg }); if (b) return b; }
    return at(place, a);
  };
  // a challenge (lot L2b: a stake, once per phase): the three who teach first, then from day 6 a rival out of the title, then the generic fighters; coins staked
  // when the purse allows, else the name
  const challenge = (): Action | null => {
    const stake = st.player.coins >= 30 ? 'coins' as const : st.player.reputation >= 15 ? 'name' as const : null;
    if (!stake) return null;
    const put = (who: string, last?: true): Action | null => at(PEOPLE[who].v2at?.place ?? PEOPLE[who].place, last ? { type: 'challenge', who, stake, last } : { type: 'challenge', who, stake });
    for (const who of ['orla', 'ilse', 'vessa', 'marek', 'cassius', 'rhosk', 'tobin']) { const a = put(who); if (a) return a; }
    // then the last challenge of a rival out of the title it has fought since the cut, before the town's fighters (journal Passe SU4)
    if (LAB_LAST.on) for (const who of ['marek', 'tobin', 'vessa', 'rhosk', 'orla']) { const a = put(who, true); if (a) return a; }
    for (const who of ['aldric', 'ambrose', 'lucan', 'piers', 'kell']) { const a = put(who); if (a) return a; }
    return null;
  };
  // watches its next opponent at practice when it can: wherever they train since lot L3 (EV-11 « Observer tout adversaire »)
  const scout = (): Action | null => { const m = st.tournament.matches.find((x) => x.day > st.day && !x.winner && (x.a === PLAYER_ID || x.b === PLAYER_ID)), o = m ? opponentOf(m) : null; return o && scoutable(st).includes(o) ? at(placeOf(PEOPLE[o], true), { type: 'scout', who: o }) : null; };
  // the festival of day 9 (lot L6, FE-9): the good turns on the festival square, the hall's lanterns in the morning, Brother Ambrose's flame in the afternoon, a round at
  // Lio's when the purse keeps the healer's price (the diligent does none of it)
  const festival = (): Action | null => first(() => at('lanterns', { type: 'festDeed', deed: st.slot === 'morning' ? 'hang' : 'flame' }), () => (st.player.coins >= FEST.round + 8 ? at('lanterns', { type: 'festDeed', deed: 'round' }) : null));
  const endG = (): Action | null => (planStep(st, true) >= PLAN.length ? endGear(st, at as (place: PlaceId, a: Action) => Action | null, true) : null);
  return first(sand, strongroom, investigate, festival, urgent, endG, buy, quest, barter, steal, seize, rumour, challenge, scout, () => at('training', labSession(st))) ?? fallback(st, 0.6);
}

/** a scripted game (journal Passe L5): per slot, the actions to try in order (each once, when the state allows it), then the slot's end
 *  (the bout on a match afternoon, fought by the bot at `skill`; otherwise the time let pass) */
export function scripted(name: string, skill: number, plan: Record<string, Action[]>): Policy {
  let key = '', i = 0;
  return {
    name, skill,
    choose: (st) => {
      const k = `${st.day}:${st.slot}:${st.flags[`night:${st.day}`] ? 'n' : ''}`;
      if (k !== key) { key = k; i = 0; }
      const list = plan[`${st.day}:${st.slot}`] ?? [];
      while (i < list.length) { const a = list[i++]; if (has(st, a)) return a; }
      return fallback(st, skill);
    },
  };
}

const T = (who: string): Action => ({ type: 'talk', who });
/** the three games of the slice's proof (journal Passe L5): the careful one (the cargo quest, the scouting, the watch paid), the careless one
 *  (nothing prepared: the forge burns, the merchant's blade at the shortage's price, the culprit found after), the losing one (a weak hand,
 *  wounded, healed, losing again) */
export const SCRIPTS: Record<string, () => Policy> = {
  careful: () => scripted('careful', 0.6, {
    '1:morning': [T('tam'), T('hale'), { type: 'askPapers' }, { type: 'haul' }],
    '1:afternoon': [{ type: 'move', to: 'forecourt' }, T('odo'), { type: 'register' }, T('orla'), { type: 'spar' }],
    '1:evening': [{ type: 'move', to: 'district' }, T('stranger'), { type: 'buyInfo' }, { type: 'move', to: 'lanterns' }, T('lio'), { type: 'listen' }],
    '2:morning': [{ type: 'move', to: 'district' }, T('bram'), { type: 'temper' }],
    '2:evening': [{ type: 'nightfall' }, T('hale'), { type: 'payWatch' }],
    '3:morning': [{ type: 'move', to: 'forecourt' }, T('marek'), { type: 'scout', who: 'marek' }],
    '3:evening': [{ type: 'nightfall' }, { type: 'move', to: 'district' }, T('folk')],
  }),
  careless: () => scripted('careless', 0.45, {
    '1:morning': [T('mara'), { type: 'restock' }],
    '2:evening': [{ type: 'nightfall' }, T('folk')],
    '3:morning': [T('mara'), { type: 'buy', item: 'imported-blade' }],
    '3:evening': [{ type: 'nightfall' }, T('stranger'), { type: 'buyInfo' }, T('hale'), { type: 'report' }],
  }),
  losing: () => scripted('losing', -1, {
    '1:morning': [T('folk')],
    '2:evening': [{ type: 'nightfall' }, { type: 'move', to: 'forecourt' }, T('anwen'), { type: 'heal' }],
    '3:morning': [T('anwen'), { type: 'heal' }, { type: 'move', to: 'district' }, T('mara'), { type: 'buy', item: 'salve' }],
    '3:evening': [{ type: 'nightfall' }, T('folk')],
  }),
};

export interface GameRun { seed: number; state: GameState; events: GameEvent[]; hash: string }
export function autoplay(seed: number, policy: Policy, name = 'Ren', maxActions = 200, rules: CombatRules = 'classic'): GameRun {
  let st = newGame(seed, name);
  if (rules === 'dynamic') st.flags.combat = 'dynamic';
  if (rules === 'v2' || rules === 'auto') makeV2(st);
  const events: GameEvent[] = [];
  for (let i = 0; i < maxActions && !st.over; i++) {
    const r = advance(st, policy.choose(st));
    if (!r.ok) throw new Error(`policy ${policy.name} chose a refused action on day ${st.day} ${st.slot}: ${r.reason}`);
    st = r.state; events.push(...r.events);
  }
  if (!st.over) throw new Error(`policy ${policy.name} did not finish the slice in ${maxActions} actions`);
  return { seed, state: st, events, hash: hash(st) };
}

/** the rivals with a day of the slice in which nothing about them was logged (TOURNAMENT § 13: « repérer les participants oubliés ») */
export function forgotten(st: GameState): Array<{ id: string; day: number }> {
  const out: Array<{ id: string; day: number }> = [];
  for (const id of Object.keys(RIVALS)) for (let d = 1; d <= st.day; d++) {
    const seen = st.log.some((e) => e.day === d && (e.cause === `offscreen:${id}` || (e.kind === 'match' && e.cause.includes(id))));
    if (!seen) out.push({ id, day: d });
  }
  return out;
}

export interface LabReport {
  policy: string; rules: CombatRules; seeds: number; games: Array<{ seed: number; hash: string; points: number; rank: number; wins: number; injuries: number; forge: string; events: string[] }>;
  rates: { playerWins: number; playerInjured: number; rivalInjured: number; eliminations: number; upsets: number; sabotaged: number; foiled: number };
  eventCounts: Record<string, number>;
  forgotten: number;
  /** TOURNAMENT § 13 « vérifier la transition vers les formats d'équipe »: outside the slice (phase I only) */
  teamTransition: string;
  /** a version 2 game's ten days (lot V6): the player's bouts, the cut, the final and the crown, the final order's histogram; the town's actions
   *  per game (lot L2a): thefts, caught, found at dawn, searched, settled at Hale's, bargains put and won, passers-by's pieces, challenges and wins, the
   *  marks left in Hale's ledger at the end, the pool's points lost to the registrar; the Lanterns' parade of day 9 (lot L6): who opened it (games), the player's good
   *  turns and lanterns per game, the games where the player walked behind a rival */
  v2?: { bouts: number; madeCut: number; finalist: number; champion: number; ranks: number[]; town: Record<string, number>; fest: { leaders: Record<string, number>; deeds: number; lanterns: number; behind: number }; money: Record<string, number>; quests: Record<string, number> };
}

export function labReport(seeds: number[], policy: Policy, rules: CombatRules = 'classic'): LabReport {
  const games: LabReport['games'] = [], eventCounts: Record<string, number> = {};
  let bouts = 0, cutIn = 0, finals = 0, crowns = 0;
  const ranks = [0, 0, 0, 0, 0, 0, 0, 0];
  const town: Record<string, number> = { thefts: 0, caught: 0, found: 0, searched: 0, settled: 0, bargains: 0, bargainsWon: 0, barters: 0, challenges: 0, challengesWon: 0, marks: 0, pointsLost: 0, caughtFought: 0, caughtWon: 0, seizes: 0, seizesWon: 0 };
  const count = (st: GameState, ...ids: string[]) => st.log.filter((e) => ids.includes(e.id)).length;
  const fest = { leaders: {} as Record<string, number>, deeds: 0, lanterns: 0, behind: 0 };
  // the money of a version 2 game (journal Passe ECO2): the purse at the end, the jobs and sales, the gear bought (a piece or a forge tier) by the morning of day 6 and of day 10
  // (the end of the tournament's pieces bought and Clerk Odo's advances taken, the operator's EQ-12, journal Passe GP5-2)
  const money = { coins: 0, jobs: 0, sold: 0, gearD6: 0, gearD10: 0, endPieces: 0, advances: 0 };
  // the town's quests (GP-09): the games where each was done, failed or left open
  const quests: Record<string, number> = {};
  const gearBought = (e: GameEvent) => (e.id.startsWith('shop:') && e.id !== 'shop:whetstone' && e.id !== 'shop:salve') || e.id === 'upgrade' || e.id === 'bargain:won' || e.id === 'barter:won';
  let wins = 0, inj = 0, rivalInj = 0, elim = 0, upsets = 0, sab = 0, foil = 0, forg = 0;
  for (const seed of seeds) {
    const g = autoplay(seed, policy, undefined, undefined, rules), st = g.state;
    const fired = st.log.filter((e) => e.kind === 'event' || e.kind === 'sign' || e.kind === 'consequence').map((e) => e.id);
    for (const id of fired) eventCounts[id] = (eventCounts[id] ?? 0) + 1;
    const w = st.tournament.matches.filter((m) => m.winner === PLAYER_ID).length;
    bouts += st.tournament.matches.filter((m) => m.a === PLAYER_ID || m.b === PLAYER_ID).length;
    if (rules === 'v2' || rules === 'auto') {
      const r = v2Ranking(st).indexOf(PLAYER_ID); ranks[r]++;
      if (st.tournament.matches.some((m) => m.stage === 'semi' && (m.a === PLAYER_ID || m.b === PLAYER_ID))) cutIn++;
      if (st.tournament.matches.some((m) => m.stage === 'final' && (m.a === PLAYER_ID || m.b === PLAYER_ID))) finals++;
      if (st.flags.champion === PLAYER_ID) crowns++;
      town.thefts += (st.v2?.thefts ?? []).length; town.caught += count(st, 'steal:caught', 'pocket:caught'); town.found += count(st, 'theft:found');
      town.searched += count(st, 'theft:search'); town.settled += count(st, 'theft:settled'); town.bargains += count(st, 'bargain:won', 'bargain:lost', 'barter:won', 'barter:lost');
      town.bargainsWon += count(st, 'bargain:won', 'barter:won'); town.barters += Object.keys(st.v2?.passed ?? {}).length; town.challenges += count(st, 'challenge:won', 'challenge:lost');
      town.challengesWon += count(st, 'challenge:won'); town.marks += marksOf(st); town.pointsLost += count(st, 'registrar:point');
      // the town duels of journal Passe PN1: a thief's fights and their wins, the seizures and theirs
      town.caughtFought += count(st, 'caught:won', 'caught:lost'); town.caughtWon += count(st, 'caught:won'); town.seizes += count(st, 'seize:won', 'seize:lost'); town.seizesWon += count(st, 'seize:won');
      const f = st.v2?.festival;
      if (f?.leader) fest.leaders[f.leader] = (fest.leaders[f.leader] ?? 0) + 1;
      fest.deeds += f?.deeds?.length ?? 0; fest.lanterns += f?.lanterns?.[PLAYER_ID] ?? 0; fest.behind += f?.behind ? 1 : 0;
      money.coins += st.player.coins; money.jobs += st.log.filter((e) => e.id.startsWith('work:')).length; money.sold += st.log.filter((e) => e.id.startsWith('sell:')).length;
      money.endPieces += st.log.filter((e) => END_PIECES.some((p) => e.id === `shop:${p.item}` || (e.id === 'bargain:won' && e.text.includes(itemName(p.item))))).length; money.advances += st.log.filter((e) => e.id === 'purseAdvance').length;
      for (const id of QUEST_IDS) { const q = st.quests[id]; if (q) quests[`${id}:${q === 'done' || q === 'failed' ? q : 'open'}`] = (quests[`${id}:${q === 'done' || q === 'failed' ? q : 'open'}`] ?? 0) + 1; }
      money.gearD6 += st.log.filter((e) => e.day < 6 && gearBought(e)).length; money.gearD10 += st.log.filter((e) => e.day < 10 && gearBought(e)).length;
    }
    wins += w; inj += st.log.filter((e) => e.id === 'player-injured').length;
    rivalInj += Object.values(st.competitors).filter((c) => c.healthState !== 'fit').length;
    elim += Object.values(st.competitors).filter((c) => c.phaseStatus === 'eliminated').length;
    upsets += (st.flags.upsets as number) ?? 0;
    if (st.facts.includes('forge-burned')) sab++;
    if (st.facts.includes('saboteur-caught')) foil++;
    forg += forgotten(st).length;
    const rank = rules === 'v2' || rules === 'auto' ? v2Ranking(st).indexOf(PLAYER_ID) + 1 : standings(st).findIndex((r) => r.id === PLAYER_ID) + 1;
    games.push({ seed, hash: g.hash, points: st.tournament.points[PLAYER_ID], rank, wins: w, injuries: st.player.injury, forge: st.services.forge, events: fired });
  }
  const n = seeds.length;
  return {
    policy: policy.name, rules, seeds: n, games, eventCounts, forgotten: forg,
    rates: { playerWins: wins / bouts, playerInjured: inj / n, rivalInjured: rivalInj / n, eliminations: elim / n, upsets: upsets / n, sabotaged: sab / n, foiled: foil / n },
    teamTransition: 'outside the slice: phase I (a points pool, 1v1) only; teams are typed (TeamState), never formed',
    ...(rules === 'v2' || rules === 'auto' ? { v2: { bouts: bouts / n, madeCut: cutIn / n, finalist: finals / n, champion: crowns / n, ranks, town: Object.fromEntries(Object.entries(town).map(([k, v]) => [k, v / n])), fest: { leaders: fest.leaders, deeds: fest.deeds / n, lanterns: fest.lanterns / n, behind: fest.behind }, money: Object.fromEntries(Object.entries(money).map(([k, v]) => [k, v / n])), quests } } : {}),
  };
}
