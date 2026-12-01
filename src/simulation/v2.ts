import type { GameState } from './state';
import { V2_START_KIT, type V2Kit } from '../combat/v2duel';
import { v2Matches } from '../tournament/v2calendar';

/** The « version 2 » of the game (the operator's decision AV-2, « Un drapeau « version 2 » pour tout, défaut inchangé », journal Passes AV1 /
 *  V0): every system of the cloud session « Version 2 » (the three-button command and its charged attack, the skills, the equipment and the
 *  shops, haggling / challenging / stealing, the districts, the ten days' story, the events, the sound, the screens) switches on together by
 *  one game flag, `flags.v2`, kept in the save. Since the operator's decision of 2026-11-09 (journal Passe VD1) it is the default game: every
 *  new game takes it (`?play=1&new=1`, the title screen's « New game »; `&v2=0` = today's game), a named state by its own definition or by
 *  `&v2=1`. The flag implies the rules of the « tour par tour dynamique » (`flags.combat = 'dynamic'`, brief § 2). Without it the game is
 *  today's, unchanged. Pure. */

export function isV2(s: Pick<GameState, 'flags'>): boolean { return s.flags.v2 === true; }

/** whether the player has done the training bout against Master Corvin (the operator's EN-1 to EN-9, journal Passe EN1): the mark `V2State.$trained`, a « $ » key kept with the save and outside its fingerprint */
export const trained = (s: Pick<GameState, 'flags' | 'v2'>): boolean => isV2(s) && !!s.v2?.$trained;

/** marks a state as a version 2 game (a new game, or a named state for reviews and proofs): the flag and the dynamic rules it implies */
export function makeV2(s: GameState): GameState {
  s.flags.v2 = true;
  s.flags.combat = 'dynamic';
  // the version 2's own state: today's four skills at level 1 (lot V2), the training sword and nothing else (lot V3), the shops untouched
  // the ten days' tournament (lot V6): the pool's three rounds; a bout already fought keeps its result (a named state made a version 2 game)
  const fought = new Map(s.tournament.matches.filter((m) => m.winner).map((m) => [`${m.day}:${m.a}:${m.b}`, m]));
  s.tournament.matches = v2Matches().map((m) => fought.get(`${m.day}:${m.a}:${m.b}`) ?? m);
  // a version 2 game starts in the MANUAL mode (the operator's MS-1 « A · Manuel pour toute partie neuve ; une partie déjà commencée garde son mode (décision A3 : change CM-08) », journal Passe SO2):
  // the player launches his skills; a save from before has no `mode` and stays in auto
  s.v2 = { kit: { loadout: [...V2_START_KIT.loadout], levels: { ...V2_START_KIT.levels }, mode: 'manual' }, gear: { weapon: 'training-sword', tier: 0, armour: null, acc: [null, null], bag: [] }, shops: {} };
  return s;
}

/** the address asks for the version 2: `v2` or `v2=1` (anything else, `v2=0` included, is today's game); a named state (DEV) keeps its own
 *  version unless the address asks for the version 2 */
export function wantsV2(get: (k: string) => string | null): boolean {
  const v = get('v2');
  return v === '' || v === '1';
}

/** a new game's version: the version 2 is the default game (the operator's decision of 2026-11-09, word for word « non je veux que toutes mes
 *  implementations soient dans la version par default afin de lancer direct le jeu via http://127.0.0.1:5173/ », journal Passe VD1, replacing
 *  V2-17 « Pas encore »): every new game is a version 2 game unless the address says `v2=0` (today's game, kept for comparison until the
 *  operator's sheet of journal Passe VD1 decides) */
export function newGameV2(get: (k: string) => string | null): boolean {
  return get('v2') !== '0';
}

/** the plans kept for a rival (lot 2 of « La Brute »), copied */
const plansCopy = (p: NonNullable<V2Kit['plans']>): NonNullable<V2Kit['plans']> => Object.fromEntries(Object.entries(p).map(([foe, x]) => [foe, { ...(x.order ? { order: [...x.order] } : {}), ...(x.tactic ? { tactic: { ...x.tactic } } : {}) }]));

/** the player's duel kit in a version 2 game: the four skills brought and every skill's level (lot V2 makes it the player's own; until then
 *  today's four skills at level 1, V2_START_KIT) */
export function v2KitOf(s: Pick<GameState, 'flags' | 'v2'>): V2Kit {
  const k = s.v2?.kit;
  return k ? { loadout: [...k.loadout] as V2Kit['loadout'], levels: { ...k.levels }, ...(k.order ? { order: [...k.order] } : {}), ...(k.tactic ? { tactic: { ...k.tactic } } : {}), ...(k.mode ? { mode: k.mode } : {}), ...(k.plans ? { plans: plansCopy(k.plans) } : {}) } : { loadout: [...V2_START_KIT.loadout], levels: { ...V2_START_KIT.levels } };
}
