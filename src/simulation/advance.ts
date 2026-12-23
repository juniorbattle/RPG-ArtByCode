import { Rng, mix32, hashString } from '../core/rng';
import { DAYS, SLOTS, SCHEMA_VERSION, clone, slotIndex, slotName, type GameEvent, type GameState } from './state';
import { canonical, fnv64 } from './canonical';
import { ACTIONS, type Action, type ActionDef } from './actions';
import { endSlot } from './slot';
import { initialState, CONTENT_ID } from './content';
import { PLANS_PER_RIVAL, playerMatch } from '../tournament/pool';
import { capSavedLevels } from '../combat/skills';
import { PLAYER_ID, RIVALS } from '../narrative/roster';
import { computePulse } from '../tournament/pulse';
import { inEnglish, refOf, tx, type TextRef } from '../narrative/text';
import { daysOf, v2AfterSlot } from '../tournament/v2calendar';
import { festivalDusk } from './v2festival';
import { v2Dawn } from './v2law';
import { vessaTalks } from './v2rivals';
import { PEOPLE } from '../narrative/people';
import { questsAfterSlot } from './v2quests';
import { expireEncounter } from './v2encounter';

/** The simulation's entry points (PROJECT_MASTER_CONTRACT § 10.2, journal Passe L1):
 *  - `newGame(seed, name)`: the slice's first morning;
 *  - `actions(state)`: what the player can do now, each with its cost in slots (0 = minor: talking, consulting, moving between places,
 *    GAMEPLAY § 4.2) and why an unavailable one is refused;
 *  - `advance(state, action, rng)` -> `{ state, events }`: never mutates its input; a refused action returns the same state and no event;
 *    a major action (cost 1) ends the slot: the competitors act off screen, the pulse and the events are computed (`endSlot`), and the
 *    clock moves to the next slot (after day 3's evening the slice is over);
 *  - `serialize` / `deserialize`: the save, canonical JSON with its schema version; `hash`: the state's fingerprint.
 *  Randomness: `rngFor(state, label)`, a stream derived from (seed, step, label) only, so a reloaded save draws what the continued game
 *  draws (tests/game-core.test.mjs). */

/** `$reason`: what a refusal says, for a page in another language than the simulation's English (journal Passe RG4) */
export interface Advance { state: GameState; events: GameEvent[]; ok: boolean; reason?: string; $reason?: TextRef }
/** cost: the slots it takes (0 or 1); coins: what it takes from the purse (0 = nothing) */
/** `later`: a slot booked now and spent later (`ActionDef.later`), present only on the actions that book one */
/** `gain`: the coins it puts in the purse, present only on the actions that pay (a version 2 game's jobs and resale, journal Passe ECO2) */
export interface ActionOption { action: Action; label: string; cost: number; coins: number; later?: number; gain?: number; ok: boolean; reason?: string }

export function newGame(seed: number, name = 'Ren'): GameState {
  return initialState(seed >>> 0, cleanName(name));
}

/** the player's name as typed (choice K2): trimmed, at most 20 characters, letters, digits, spaces, apostrophes and dashes */
export function cleanName(s: string): string {
  const n = s.replace(/[^\p{L}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();
  return n || 'Ren';
}

/** a random stream of this state (seed, actions applied so far) and a label (the system or actor drawing) */
export function rngFor(st: Pick<GameState, 'seed' | 'step'>, label: string): Rng {
  return new Rng(mix32(mix32(st.seed, st.step), hashString(label)));
}

export function actions(st: GameState): ActionOption[] {
  const out: ActionOption[] = [];
  if (st.over) return out;
  for (const def of Object.values(ACTIONS) as ActionDef[]) for (const a of def.list(st)) out.push(option(st, def, a));
  return out;
}

/** a thief caught answers first (journal Passe PN1, the operator's GP-03): the fine paid or fought, nothing else in between (an action refused for its own reason says that reason) */
const CAUGHT_ANSWERS = new Set(['payFine', 'fightCatch']);
function caughtRule(st: GameState, a: Action): string | null {
  const c = st.v2?.caught;
  return c && !CAUGHT_ANSWERS.has(a.type) ? tx('v2.caught.first', { name: PEOPLE[c.by]?.name ?? c.by }) : null;
}

/** refusals that hold for every significant action: on a match afternoon, the bout comes first */
function slotRule(st: GameState, def: ActionDef, a: Action): string | null {
  if (a.type === 'fight' || def.cost(st, a) === 0) return null;
  const m = playerMatch(st);
  return m && st.slot === 'afternoon' && !m.winner ? tx('refuse.boutFirst') : null;
}

function option(st: GameState, def: ActionDef, a: Action): ActionOption {
  const reason = def.check(st, a) ?? caughtRule(st, a) ?? slotRule(st, def, a);
  return { action: a, label: def.label(st, a), cost: def.cost(st, a), coins: def.coins?.(st, a) ?? 0, ...(def.later ? { later: def.later(st, a) } : {}), ...(def.gain ? { gain: def.gain(st, a) } : {}), ok: reason === null, ...(reason !== null ? { reason } : {}) };
}

/** an action played (journal Passe RG4: always in English, the state's language; each log line keeps what it says, `$t` / `$c`, and a refusal its
 *  `$reason`, for the page's language) */
export function advance(st: GameState, action: Action, rng?: Rng): Advance {
  return inEnglish(() => { const r = advanceEn(st, action, rng); if (!r.ok && r.reason) { const ref = refOf(r.reason); if (ref) r.$reason = ref; } return r; });
}

function advanceEn(st: GameState, action: Action, rng?: Rng): Advance {
  if (st.over) return { state: st, events: [], ok: false, reason: st.flags.v2 === true ? tx('v2.over') : tx('refuse.over') };
  const def = ACTIONS[action.type] as ActionDef | undefined;
  if (!def) return { state: st, events: [], ok: false, reason: tx('refuse.unknown', { type: action.type }) };
  const reason = def.check(st, action) ?? caughtRule(st, action) ?? slotRule(st, def, action);
  if (reason !== null) return { state: st, events: [], ok: false, reason };
  const s = clone(st), events: GameEvent[] = [];
  const r = rng ?? rngFor(st, `action:${action.type}`);
  const emit = (e: Omit<GameEvent, 'seq' | 'day' | 'slot'> & Partial<Pick<GameEvent, 'day' | 'slot'>>): GameEvent => {
    const ev: GameEvent = { seq: s.log.length, day: e.day ?? s.day, slot: e.slot ?? s.slot, kind: e.kind, id: e.id, cause: e.cause, text: e.text, visible: e.visible };
    // what the line and its cause say, for the journal in the language chosen (journal Passe RG4, RG-13); left out of the fingerprint (« $ » keys)
    const t = refOf(e.text), c = refOf(e.cause);
    if (t) ev.$t = t; if (c) ev.$c = c;
    s.log.push(ev); events.push(ev);
    return ev;
  };
  const cost = def.cost(st, action);
  def.apply(s, action, r, emit);
  s.step++;
  if (cost > 0) passSlot(s, emit, `action:${action.type}`);
  return { state: s, events, ok: true };
}

export type Emit = (e: Omit<GameEvent, 'seq' | 'day' | 'slot'> & Partial<Pick<GameEvent, 'day' | 'slot'>>) => GameEvent;

/** the slot ends: the world moves (off screen, pulse, events), then the clock */
function passSlot(s: GameState, emit: Emit, cause: string): void {
  // an encounter not answered by the end of the slot that followed it is over: its cost stands (GP-10, src/simulation/v2encounter.ts)
  expireEncounter(s);
  endSlot(s, emit, rngFor(s, 'slot'));
  // the version 2's bracket (lot V6): the cut, the major match, the final, the champion, once the day's bouts are fought
  v2AfterSlot(s, s.slot, emit);
  // the festival of day 9 (lot L6): the parade's order set at dusk, the end of its afternoon
  if (s.slot === 'afternoon') festivalDusk(s, emit);
  // the town's quests (GP-09): a deadline come fails its quest; Lio's word on the eve of a bout
  questsAfterSlot(s, emit);
  // a version 2 game's dawn (lot L2a): the owners count what was stolen in the day, the watch searches a player it wants
  if (s.slot === 'evening' && s.day < daysOf(s) && s.flags.v2 === true) { v2Dawn(s, emit, rngFor(s, 'law')); vessaTalks(s, emit); }
  const i = slotIndex(s.slot);
  if (i < SLOTS.length - 1) s.slot = SLOTS[i + 1];
  else if (s.day < daysOf(s)) { s.day++; s.slot = 'morning'; }
  else { s.over = true; emit({ kind: 'slot', id: 'slice-over', cause, text: s.flags.v2 === true ? tx('v2.over') : tx('clock.sliceOver'), visible: true }); return; }
  s.pulse = computePulse(s);
  emit({ kind: 'slot', id: `slot:${s.day}:${s.slot}`, cause, text: tx('clock.slot', { day: s.day, slot: slotName(s.slot) }), visible: false });
}


// ---------------------------------------------------------------------------------------------------------------- saves

export interface SaveFile { kind: 'cite-du-tournoi-save'; schemaVersion: number; content: string; state: GameState }

export function serialize(st: GameState): string {
  const f: SaveFile = { kind: 'cite-du-tournoi-save', schemaVersion: SCHEMA_VERSION, content: st.content, state: st };
  // the save keeps what each log line says (« $ » keys, journal Passe RG4); the fingerprint (hash) leaves it out
  return canonical(f, true);
}

/** migrations by source version (PROJECT § 10.3: « migrations de sauvegarde prévues »): none yet, version 1 is the first */
const MIGRATIONS: Record<number, (s: GameState) => GameState> = {};

/** a save back to a state; throws an Error with a readable reason for anything else (another file, a newer version, a broken state) */
export function deserialize(text: string): GameState {
  let f: SaveFile;
  try { f = JSON.parse(text) as SaveFile; } catch { throw new Error('This file is not a save: it is not JSON.'); }
  if (!f || f.kind !== 'cite-du-tournoi-save' || typeof f.schemaVersion !== 'number' || !f.state) throw new Error('This file is not a Cité du Tournoi save.');
  let st = f.state, v = f.schemaVersion;
  if (v > SCHEMA_VERSION) throw new Error(`This save comes from a newer version of the game (save format ${v}, this game reads ${SCHEMA_VERSION}).`);
  while (v < SCHEMA_VERSION) {
    const m = MIGRATIONS[v];
    if (!m) throw new Error(`This save's format (${v}) can no longer be read.`);
    st = m(st); v++;
  }
  if (st.schemaVersion !== v || st.content !== CONTENT_ID || !SLOTS.includes(st.slot) || !(st.day >= 1 && st.day <= (st.flags ? daysOf(st) : DAYS)) || !st.player) {
    throw new Error('This save is damaged or was made with other content.');
  }
  // a version 2 game saved before the heavy attack became a skill (journal Passe CH1): it owns it at level 1, as a new game does; the default
  // game has no such kit and is read as it was
  if (st.v2?.kit && !(st.v2.kit.levels.heavy > 0)) st.v2.kit.levels.heavy = 1;
  if (st.v2?.kit) heavyOutOfFour(st.v2.kit);
  // a version 2 game saved with a wound (BL-1 « plus aucune blessure du joueur », journal Passe CC26): the wound is gone; a game without one is untouched
  if (st.v2 && st.player.injury > 0) st.player.injury = 0;
  // a version 2 game saved with five levels of skill (the operator's NV-1 « Trois niveaux… un seul plafond », journal Passe CC19): every level above the one cap taken down to it, a skill that stood at
  // the former fifth level (bought by a lesson of 60 coins) given that price back; a game with no skill past the cap is untouched, its fingerprint the same
  if (st.v2?.kit) { const back = capSavedLevels(st.v2.kit.levels); if (back > 0) st.player.coins += back; }
  // a version 2 game saved while a challenge won counted for the vigour: counted again on the tournament's bouts won alone (the operator's GP-14 « La vigueur pour
  // les combats du tournoi seulement (décision A3 : précise DB7-4) », journal Passe GP2); the health a challenge gave is the rule's to take back
  // (written only when it differs: a game without a win keeps no field, its fingerprint the same before and after a reload)
  if (st.v2 && (st.v2.wins ?? 0) !== tournamentWins(st)) st.v2.wins = tournamentWins(st);
  // a version 2 game saved before the rivals changed their plans (GP-15 « Les rivaux s’adaptent, la rumeur le dit », journal Passe GP2): the changes its tournament
  // already made, the cut and each bout the player won (a challenge's are not in a save of before)
  if (st.v2 && st.flags?.v2 === true && !Object.values(st.competitors).some((c) => c.plan !== undefined)) restorePlans(st);
  return st;
}

/** the plans a game saved before GP-15 would have reached: the cut once the semi-finals are drawn, and a change for each bout the player won against the rival */
function restorePlans(st: GameState): void {
  const cut = st.tournament.matches.some((m) => m.stage === 'semi');
  for (const [id, c] of Object.entries(st.competitors)) {
    if (!RIVALS[id]) continue;
    const beaten = st.tournament.matches.filter((m) => m.winner === PLAYER_ID && (m.a === id || m.b === id)).map((m) => m.day), n = (cut ? 1 : 0) + beaten.length;
    if (!n) continue;
    const last = Math.max(cut ? 5 : 0, ...beaten);
    c.plan = n % PLANS_PER_RIVAL; c.planFrom = { day: last, why: beaten.includes(last) ? 'beaten' : 'cut' };
  }
}

/** the tournament's bouts the player won (the vigour's count since GP-14) */
export const tournamentWins = (st: GameState): number => st.tournament.matches.filter((m) => m.winner === PLAYER_ID).length;

/** a version 2 game saved while the heavy attack could be one of the four (journal Passe CH1, before lot 1 of the second redesign made it a base attack of every
 *  fighter, SY-02): the next skill owned, in the skills page's order after the heavy attack, takes its place in the four and in their order (the operator's SL1-7
 *  « La suivante possédée prend la place (au lot 2) », journal Passe SL2) */
export function heavyOutOfFour(kit: { loadout: string[]; levels: Record<string, number>; order?: string[] }): void {
  const at = kit.loadout.indexOf('heavy');
  if (at < 0) return;
  const owned = Object.keys(kit.levels).filter((k) => kit.levels[k] > 0), h = owned.indexOf('heavy');
  const next = [...owned.slice(h + 1), ...owned.slice(0, Math.max(0, h))].find((id) => id !== 'heavy' && !kit.loadout.includes(id));
  if (next) kit.loadout[at] = next; else kit.loadout.splice(at, 1);
  if (kit.order) { const o = kit.order.indexOf('heavy'); if (o >= 0) { if (next && !kit.order.includes(next)) kit.order[o] = next; else kit.order.splice(o, 1); } }
}

/** a bout left before its end (SY-10, the operator's « Le résultat de la tactique écrit à l’ouverture », journal Passe SY2): the result its tactic gave, written when
 *  the fight started (src/ui/playArena.ts), is the bout's; a result the game refuses (the bout already settled) is dropped */
export function settlePending(s: GameState): GameState {
  const p = s.v2?.$pending;
  if (!p) return s;
  delete s.v2!.$pending;
  const r = advance(s, p.kind === 'challenge' ? { type: 'challengeResult', outcome: p.outcome } : { type: 'fight', outcome: p.outcome });
  return r.ok ? r.state : s;
}


export function hash(st: GameState): string { return fnv64(canonical(st)); }
