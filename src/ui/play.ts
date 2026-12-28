import type { TimeOfDay } from '../atmosphere/DayState';
import { actions, advance, hash, isV2, lookOf, makeV2, namedState, newGame, newGameV2, settlePending, wantsV2, type Action, type GameState } from '../simulation';
import { loadingError, toneLoading } from './loading';
import { readSave, writeSave } from './save';
import { lang, useLanguage } from '../narrative/text';
import { pageInEnglish } from '../settings/language';
import { leaveCarried, leavePage } from './curtain';
import { openingPlan } from './opening';
import { drawSeed } from './seed';
import { tx } from '../narrative/text';
import { readLook, wearLook } from '../characters/appearance';

/** The play mode's entry (journal Passe L3; `?play=1`, the tools' way in, and later the title screen's « New game » / « Continue »): the game
 *  state comes from the save (or a new game), and the page shows the scene of the state's place: the district (the town, App), or the
 *  arena for the day's bout (`&scene=arena`). Moving to another scene, or to another slot (whose day state changes the town's look), is a save
 *  then a reload: no scene ever changes its day state while it runs (choice G2).
 *  `window.__game` drives it for the proofs: `state()`, `actions()`, `act(action)` (the state saved; `reload` says whether the page would
 *  reload), `hash()`, `subscribe(f)`. */

/** `opening`: the page is a new game's first (its tour, the title's music taken up): the address said `new`, or the page was reloaded after it did (IA-01) */
export interface Boot { canvas: HTMLCanvasElement; params: URLSearchParams; label: HTMLElement; bar: HTMLElement; loading: HTMLElement; opening?: boolean }

/** A new game is made ONCE (the operator's IA-01 « Corriger les deux (la partie jamais recréée, une confirmation devant une sauvegarde) », journal Passe IA2; A-01 of
 *  journal Passe IA1: a language change or F5 on a new game's first page reloaded `?new=1` and made the game anew, 37 coins back to 60, the blade bought lost): once the
 *  game is created and saved, the address loses `new`, and the page's history entry remembers that it was the opening, so a reload reads the save and still plays the
 *  tour. Another page's address never carried `new` (`playUrl`). */
export function withoutNew(search: string): string {
  const q = new URLSearchParams(search); q.delete('new'); q.delete('welcome');
  const s = q.toString();
  return s ? `?${s}` : '';
}
const OPENING = 'cdtOpening';
const openingKept = (): boolean => { try { return (history.state as Record<string, unknown> | null)?.[OPENING] === true; } catch { return false; } };
function keepOpening(): void {
  try { history.replaceState({ ...((history.state as Record<string, unknown> | null) ?? {}), [OPENING]: true }, '', `${location.pathname}${withoutNew(location.search)}${location.hash}`); } catch { /* the address stays: a reload makes the game anew, as before */ }
}

/** the tools' parameters carried from the address into every play-mode page (measurements, captures, culling checks); and the new game's seed, name and look, so that a
 *  page without a readable save (AU-06) is the same game again, not another */
const CARRY = ['fps', 'vis', 'viscache', 'painters', 'res', 'msaa', 'refl', 'camera', 'player', 'static', 'occ', 'freeze', 'gpuprof', 'noreload', 'spriteedge', 'npcfacing', 'dyn', 'input', 'cutscene', 'tutorial', 'opening', 'lang', 'fx', 'seed', 'name', 'look'];

/** the address of a play-mode page, the carried parameters kept */
export function playUrl(params: URLSearchParams, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams({ play: '1' });
  for (const k of CARRY) if (params.has(k)) q.set(k, params.get(k)!);
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return `?${q.toString()}`;
}

/** goes to another play-mode page (after the state is saved); `?noreload=1` keeps the page, for harnesses that read the save. `carried`: the next page carries this one's
 *  last picture and fades from it (src/ui/openingCarry.ts, TR-1): no curtain */
export function go(params: URLSearchParams, extra: Record<string, string> = {}, carried = false): void {
  (window as any).__go = playUrl(params, extra);
  if (params.has('noreload')) return;
  if (carried) { leaveCarried(playUrl(params, extra)); return; }
  // the black curtain first (AU-07, journal Passe LC4: src/ui/curtain.ts), the version 2's sound going down with the page meanwhile (SA-15, journal Passe SN3)
  leavePage(playUrl(params, extra));
}

/** `&combat=dynamic` on a new game (or a named state): the game is played under the rules of the « tour par tour dynamique »
 *  (`flags.combat`, src/tournament/pool.ts `dynamicRules`; journal Passes C1 / C2), its duels in the arena's DynamicSim and its off-screen
 *  matches in their race; the flag lives in the save. Behind this parameter until the operator's trial (CB-10); absent = the game of today */
export function withRules(s: GameState, params: URLSearchParams, fresh = false): GameState {
  if (params.get('combat') === 'dynamic') s.flags.combat = 'dynamic';
  // the version 2 (src/simulation/v2.ts, the operator's decision AV-2), the dynamic rules with it: a new game takes it by default (the operator's
  // decision of 2026-11-09, journal Passe VD1; `&v2=0` = the game of today); a named state keeps its own version unless `&v2=1` asks for it
  const get = (k: string) => params.get(k);
  if (!isV2(s) && (fresh ? newGameV2(get) : wantsV2(get))) makeV2(s);
  // the look the address says (the page after the name, src/ui/lookPage.ts, journal Passe PR7): a game being made only, a code this version cannot read left out; a saved game keeps its own
  if (s.v2 && readLook(get('look'))) s.v2.$look = get('look')!;
  return s;
}

/** `unread`: why the save could not be read, when it could not (a page without a readable save starts the version 2 anew, AU-06) */
export function startingState(params: URLSearchParams): { state: GameState; unread?: string } {
  // DEV only: a named state (PROJECT § 10.3) for reviews and proofs
  // (a state of its own seed, lot L4, takes it unless the address gives one)
  if (import.meta.env.DEV && params.has('state')) return { state: withRules(namedState(params.get('state')!, params.has('seed') ? Number(params.get('seed')) >>> 0 : undefined, params.get('name') ?? 'Ren'), params) };
  if (params.has('new')) return { state: withRules(newGame(Number(params.get('seed') ?? 1842) >>> 0, params.get('name') ?? 'Ren'), params, true) };
  const r = readSave();
  if (r.state) return { state: settlePending(r.state) };
  // no readable save (blocked storage, a broken file, none): the version 2 stays the game (AU-06; it was today's game, in English, without a word), with the address's
  // seed when it has one, else one drawn
  const seed = params.has('seed') ? Number(params.get('seed')) >>> 0 : drawSeed();
  return { state: withRules(newGame(seed, params.get('name') ?? 'Ren'), params, true), unread: r.error };
}

/** what the page says of its save (AU-06): the game could not be kept, or the saved game could not be read and a new one took its place */
export function saveNote(saved: boolean, unread: string | undefined): string | undefined {
  if (!saved) return tx('ui.save.notKept');
  return unread ? tx('ui.save.unread', { why: unread }) : undefined;
}

/** the game API of a page: the current state, its actions, applying one (saved at once) */
export function installGameApi(get: () => GameState, set: (s: GameState) => void, after: (prev: GameState, next: GameState, a: Action) => boolean): void {
  const subs: Array<() => void> = [];
  (window as any).__game = {
    /** the page's interface redraws after any action, its own or a harness's */
    subscribe: (f: () => void) => { subs.push(f); },
    state: () => get(),
    hash: () => hash(get()),
    actions: () => actions(get()),
    act: (a: Action) => {
      const prev = get(), r = advance(prev, a);
      if (!r.ok) return { ok: false, reason: r.reason, $reason: r.$reason };
      set(r.state); writeSave(r.state);
      for (const f of subs) f();
      return { ok: true, events: r.events, reload: after(prev, r.state, a) };
    },
  };
}

/** the interface's tone of the page a state opens (each page installs the same): the slot's look (the arena's bout, the forecourt, the
 *  town), Lantern Row the night's */
export function pageTone(params: URLSearchParams, s: GameState): TimeOfDay {
  // the version 2's festival square follows the slot (lot V5)
  return params.get('scene') !== 'arena' && s.place === 'lanterns' && !isV2(s) ? 'night' : lookOf(s);
}

export async function startPlay(b: Boot): Promise<void> {
  try {
    const { state, unread } = startingState(b.params);
    // today's game (v2=0), kept to compare, speaks English (the operator's RG-14, journal Passe RG4)
    if (!isV2(state) && lang() !== 'en') { useLanguage('en'); pageInEnglish(); }
    // Ren's colours, the game's (journal Passe PR7), before anything draws him
    wearLook(state.v2?.$look);
    // the loading screen takes the tone of the page it opens (journal Passe UI4), before its first frame
    toneLoading(b.label, pageTone(b.params, state));
    const saved = writeSave(state), note = saveNote(saved, unread);
    // a new game's address is consumed once it is saved (IA-01): never when the save failed (a reload would then have nothing to read)
    // (`welcome`: the page the opening of the game sends a new game to, journal Passe OV2: its tour is still to come, and a reload of it still plays the tour; a replay's
    // quay shot, `scene=opening`, is no new game: a reload of it plays it again)
    const fresh = b.params.has('new') || (b.params.has('welcome') && b.params.get('scene') !== 'opening');
    b.opening = fresh || openingKept();
    if (fresh && saved) keepOpening();
    // the opening of the game (the operator's OV-1 to OV-7 and OR-1 to OR-5, src/ui/opening.ts): a new game's first page plays it once, the menu and the guide replay it
    // (`scene=opening`); a replay's last shot (`film`) is the quay of a first morning, never saved
    const open = openingPlan(b.params, state, b.opening, !!navigator.webdriver);
    if (open === 'film') await (await import('./playTown')).startPlayTown(b, withRules(newGame(state.seed, state.player.name), b.params, true), undefined, { replayOf: state });
    else if (open) await (await import('./playOpening')).startPlayOpening(b, state, open);
    else if (b.params.get('scene') === 'arena') await (await import('./playArena')).startPlayArena(b, state);
    // the version 2's open places (lot V5): the forecourt, the training ground, the festival square
    else if (isV2(state) && state.place !== 'district') await (await import('./playPlaza')).startPlayPlaza(b, state);
    else if (state.place === 'forecourt') await (await import('./playForecourt')).startPlayForecourt(b, state);
    else if (state.place === 'lanterns') await (await import('./playLanterns')).startPlayLanterns(b, state);
    else await (await import('./playTown')).startPlayTown(b, state, note);
  } catch (e: any) { loadingError(b.label, e); }
}
