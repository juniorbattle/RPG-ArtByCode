import * as THREE from 'three';
import type { CamPose } from '../app/CameraRig';
import type { GameState } from '../simulation/state';
import type { PlaceId } from '../simulation/state';
import type { PlazaKind } from '../simulation/v2places';
import { isV2 } from '../simulation/v2';

/** The opening of the game (the operator's request of 2026-11-30, word for word « nous allons aussi prevoir une cinematique runtime d'ouverture du jeu afin d'avoir
 *  une introduction concrete avant de mettre le focus sur notre scene de depart par la suie », his answer of 2026-12-01 « j'aimerai plutot un plan sur la ville festif vu de
 *  dessus avec l'apercu de la populace dynamaque avec un jeu de camera qui navigue et des transitions vers les divers districts. une inspiration comme final fantasy 9 avec la
 *  ville d'alexandrie et son cote festif avant de rencentrer sur le protagoniste vivi », then « moins haut » and « camera moins haut encore »; his sheet OV-1 to OV-7 read back
 *  seven of seven at the recommendation, journal Passe OV2; `src/ui/playOpening.ts` plays it): a survey of the festive Cité at midday in three shots, one a district (the Arena
 *  Forecourt, the Training Ground, the Festival Square), the camera gliding over each from 14° down to 8° (OV-2), the shots joined by cross-fades (OV-1), the game's title at the
 *  start and each district's name on a card (OV-4), no dialogue, « titre » playing throughout (OV-5), then the quay, whose arrival view comes down on Ren by itself (OV-3).
 *  Passable anywhere, once a new game, replayed from the menu and the guide (OV-6); under the game's reduced motion the calm version, the camera fixed at 14° in each shot, the
 *  fades kept (OV-7). Only what the game itself shows: the crowd at its ceiling (`PLAZA_CROWD_MAX`, the operator's « il faut que ce soit coherent et adaptes avec ce que nous
 *  allons jouer »), the bunting at its highest tier, the people who stand at each place at that hour. This module is the pure half: the plan, the camera, the conditions. */

/** the camera's pitch over a shot: it starts at the first and comes down to the second (the operator's « moins haut encore »: never above 14°; the game's own cameras on the squares stand between 4.5° and 12°) */
export const PITCH = { from: 14, to: 8 } as const;

/** the look of the survey: midday (OV-3), the festival's colours; its crowd and its bunting the game's highest */
export const SURVEY_LOOK = 'midday' as const;
export const SURVEY_BUNTING = 3 as const;

export interface SurveyShot {
  kind: PlazaKind; place: PlaceId;
  /** the camera at the shot's start and its end (its pitch is `PITCH`'s, the pivot and the yaw glide, the distance closes) */
  from: Pick<CamPose, 'yaw' | 'dist' | 'tx' | 'ty' | 'tz'>; to: Pick<CamPose, 'yaw' | 'dist' | 'tx' | 'ty' | 'tz'>;
  /** the shot's own length (s): the cross-fade into the next shot lies inside the end of it */
  secs: number;
}

const DEG = Math.PI / 180;
const FOV = 36;

/** the three shots (OV-1: the parvis, the lists, the hall's square), the order the Cité's ways run: the lists open on the forecourt, the forecourt on the festival's street.
 *  Each glides over its place: the pivot travels a few metres, the distance closes from 30 to 24 m with the pitch's descent (OV-2). Poses in the squares' own coordinates
 *  (src/world/PlazaCamera.ts: the near edge at +z, the monument at -z) */
export const SURVEY: readonly SurveyShot[] = [
  { kind: 'forecourt', place: 'forecourt', secs: 14.5, from: { yaw: 14 * DEG, dist: 30, tx: -3.2, ty: 2.0, tz: -5.2 }, to: { yaw: 5 * DEG, dist: 23.5, tx: 2.2, ty: 2.3, tz: -7.4 } },
  { kind: 'training', place: 'training', secs: 14.5, from: { yaw: 50 * DEG, dist: 30, tx: -4.2, ty: 2.0, tz: -2.0 }, to: { yaw: 58 * DEG, dist: 23.5, tx: 3.4, ty: 2.3, tz: -2.6 } },
  { kind: 'festival', place: 'lanterns', secs: 14.5, from: { yaw: -38 * DEG, dist: 30, tx: 1.6, ty: 2.0, tz: -3.2 }, to: { yaw: -28 * DEG, dist: 23.5, tx: -2.4, ty: 2.3, tz: -6.6 } },
];

/** the timeline's constants (s) */
export const TIMES = {
  /** from black to the first shot */ fadeIn: 1.2,
  /** the dissolve from a shot into the next (OV-1 « fondus enchaînés ») */ cross: 1.6,
  /** the last shot to black, under the curtain's own fade */ fadeOut: 1.4,
  /** the game's title: when it comes, how long it stays */ titleAt: 1.1, titleFor: 3.8,
  /** a district's card: after its shot is fully on screen, how long it stays */ cardAfter: 0.5, cardFor: 3.2,
} as const;

export interface Slot { index: number; shot: SurveyShot; start: number; end: number }
/** each shot's slot on the timeline: the next starts as the last one's cross-fade does */
export function timeline(shots: readonly SurveyShot[] = SURVEY, cross: number = TIMES.cross): { slots: Slot[]; total: number } {
  const slots: Slot[] = [];
  let at = 0;
  shots.forEach((shot, index) => { slots.push({ index, shot, start: at, end: at + shot.secs }); at += shot.secs - cross; });
  return { slots, total: slots.length ? slots[slots.length - 1].end : 0 };
}

const smoother = (u: number): number => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;

/** the camera of a shot at `u` in 0..1 of its length; the glide eases in and out (rule 6 bis, « camera moves that ease in and out »). `calm` (OV-7, the game's reduced
 *  motion): the first pose held at the first pitch, nothing glides */
export function cameraAt(shot: SurveyShot, u: number, calm = false): CamPose {
  const e = calm ? 0 : smoother(u), f = shot.from, t = shot.to;
  return { yaw: lerp(f.yaw, t.yaw, e), pitch: lerp(PITCH.from, PITCH.to, e) * DEG, dist: lerp(f.dist, t.dist, e), fov: FOV, shift: 0, tx: lerp(f.tx, t.tx, e), ty: lerp(f.ty, t.ty, e), tz: lerp(f.tz, t.tz, e) };
}

/** the opacity of the shot at slot `i` at time `t`: 0 before it, a rise over `cross` as it begins (the first fades in from black instead: see `blackAt`), 1 until the next
 *  shot has taken over, then 0 (the one on top is the later shot, so the earlier needs no fall of its own: it is disposed once the next is whole) */
export function shotOpacity(slots: readonly Slot[], i: number, t: number, cross: number = TIMES.cross): number {
  const s = slots[i];
  if (!s || t < s.start) return 0;
  if (i === 0) return 1;
  return smoother((t - s.start) / cross);
}

/** the black over the picture at `t`: opening from black, closing to black at the end */
export function blackAt(t: number, total: number): number {
  const up = 1 - smoother(t / TIMES.fadeIn), down = smoother((t - (total - TIMES.fadeOut)) / TIMES.fadeOut);
  return Math.max(up, down);
}

/** which shot is the later of the two on screen at `t` (the one whose district the camera is in), and the card due: the game's title first, then each district's name */
export function cardsAt(slots: readonly Slot[], t: number): { title: boolean; district: number | null } {
  const title = t >= TIMES.titleAt && t < TIMES.titleAt + TIMES.titleFor;
  let district: number | null = null;
  for (const s of slots) {
    // the first district waits for the title to go; the others come once their shot is whole
    const at = s.index === 0 ? TIMES.titleAt + TIMES.titleFor + 0.4 : s.start + TIMES.cross + TIMES.cardAfter;
    if (t >= at && t < at + TIMES.cardFor) district = s.index;
  }
  return { title, district };
}

/** the state the survey reads its people from: the place, at the afternoon slot (the midday look), the day of the game's first morning; read only (the people who stand there then) */
export function surveyState(st: GameState, place: PlaceId): GameState { return { ...st, place, slot: 'afternoon' }; }

// ---------------------------------------------------------------------------------------------------------------- when it plays

/** the opening asks for itself in a browser a person uses, never in one a tool drives (as the title screen and the cutscenes: `navigator.webdriver`) unless the address says
 *  `opening=1`; `opening=0` turns it off */
export function openingOn(params: URLSearchParams, webdriver: boolean): boolean {
  const o = params.get('opening');
  return o === '1' || (o !== '0' && !webdriver);
}

/** which opening a page plays: `replay` (the menu, the guide: `scene=opening`, over the game as it stands), `first` (a new game's first page, once: the mark `$opening` not yet
 *  written), or none. Only a version 2 game has one (today's game, `v2=0`, keeps its flow). */
export function openingPlan(params: URLSearchParams, st: Pick<GameState, 'flags' | 'v2'>, firstPage: boolean, webdriver: boolean): 'first' | 'replay' | null {
  if (!isV2(st)) return null;
  if (params.get('scene') === 'opening') return openingOn(params, webdriver) ? 'replay' : null;
  // the page the opening itself sends the player to (`welcome`) never plays it again
  if (firstPage && !params.has('welcome') && !st.v2?.$opening && openingOn(params, webdriver)) return 'first';
  return null;
}

/** the address of the page the opening leaves for: a new game's quay with the tour to come (`welcome`), or the page the game stands on after a replay */
export function afterOpening(plan: 'first' | 'replay'): Record<string, string> { return plan === 'first' ? { welcome: '1' } : {}; }

/** the camera's target as a vector (the lens shift of a window narrower than the frame keeps it in view) */
export const targetOf = (p: CamPose): THREE.Vector3 => new THREE.Vector3(p.tx, p.ty, p.tz);
