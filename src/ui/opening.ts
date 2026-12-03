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
 *  seven of seven at the recommendation, journal Passe OV2). Then, 2026-12-02, « CONCERNANT NOTRE CINEMATIQUE JE PREFERAIS un bon texte narrative qui explique la trame
 *  narrative plutot que des titres de lieux ... par ailleurs on ne voit pas la zone marchande  bref la scene d'ouverture est a optimiser », and on the sheet OR-1 to OR-5
 *  « Tout recommandé » (journal Passes OV3 / OV4): a narration of eight lines at the foot of the picture, on a veil, one at a time (OR-1 A, OR-2 A), the districts' name cards
 *  gone, the game's title at the start (OR-4 A), the lines going by themselves (OR-5 A); a fourth shot on the quay itself, along the merchant district's frontage past the forge
 *  to the stalls and Ren (OR-3 A). So: a survey of the festive Cité at midday in three shots (the Arena Forecourt, the Training Ground, the Festival Square), the camera gliding
 *  over each from 14° down to 8° (OV-2), the shots joined by cross-fades (OV-1), « titre » throughout (OV-5), then the quay's own shot, reached by the same cross-fade over a
 *  change of page (the operator's TR-1 « A · Fondu enchaîné, sans écran de chargement », journal Passe RT2: src/ui/openingCarry.ts; the curtain and its loading screen before). Passable anywhere, once a
 *  new game, replayed from the menu and the guide (OV-6); under the game's reduced motion the calm version, each camera still (OV-7). Only what the game itself shows. This module is
 *  the pure half: the plan, the narration, the cameras, the conditions. */

/** the camera's pitch over a shot: it starts at the first and comes down to the second (the operator's « moins haut encore »: never above 14°; the game's own cameras on the squares stand between 4.5° and 12°) */
export const PITCH = { from: 14, to: 8 } as const;

/** the look of the survey: midday (OV-3), the festival's colours; its crowd and its bunting the game's highest */
export const SURVEY_LOOK = 'midday' as const;
export const SURVEY_BUNTING = 3 as const;

/** the narration (OR-1 « A · Le conteur (huit lignes) »), its lines by shot: two over the parvis, two over the lists, one over the hall's square, three over the quay */
export const STORY = {
  forecourt: ['open.story.1', 'open.story.2'],
  training: ['open.story.3', 'open.story.4'],
  festival: ['open.story.5'],
  quay: ['open.story.6', 'open.story.7', 'open.story.8'],
} as const;
export type StoryKey = (typeof STORY)[keyof typeof STORY][number];

/** how long a line stays on screen, by its length: read at about 18 characters a second, its two fades besides */
export const lineSecs = (text: string): number => Math.max(3.6, Math.min(6.5, 1.3 + text.length / 18));

export interface SurveyShot {
  kind: PlazaKind; place: PlaceId;
  /** the camera at the shot's start and its end (its pitch is `PITCH`'s, the pivot and the yaw glide, the distance closes) */
  from: Pick<CamPose, 'yaw' | 'dist' | 'tx' | 'ty' | 'tz'>; to: Pick<CamPose, 'yaw' | 'dist' | 'tx' | 'ty' | 'tz'>;
  /** the shot's shortest length (s): its lines may make it longer; the cross-fade into the next shot lies inside the end of it */
  min: number;
}

const DEG = Math.PI / 180;
const FOV = 36;

/** the three shots (OV-1: the parvis, the lists, the hall's square), the order the Cité's ways run: the lists open on the forecourt, the forecourt on the festival's street.
 *  Each glides over its place: the pivot travels a few metres, the distance closes from 30 to 24 m with the pitch's descent (OV-2). Poses in the squares' own coordinates
 *  (src/world/PlazaCamera.ts: the near edge at +z, the monument at -z) */
export const SURVEY: readonly SurveyShot[] = [
  { kind: 'forecourt', place: 'forecourt', min: 14.5, from: { yaw: 14 * DEG, dist: 30, tx: -3.2, ty: 2.0, tz: -5.2 }, to: { yaw: 5 * DEG, dist: 23.5, tx: 2.2, ty: 2.3, tz: -7.4 } },
  { kind: 'training', place: 'training', min: 12, from: { yaw: 50 * DEG, dist: 30, tx: -4.2, ty: 2.0, tz: -2.0 }, to: { yaw: 58 * DEG, dist: 23.5, tx: 3.4, ty: 2.3, tz: -2.6 } },
  { kind: 'festival', place: 'lanterns', min: 11, from: { yaw: -38 * DEG, dist: 30, tx: 1.6, ty: 2.0, tz: -3.2 }, to: { yaw: -28 * DEG, dist: 23.5, tx: -2.4, ty: 2.3, tz: -6.6 } },
];

/** the timeline's constants (s) */
export const TIMES = {
  /** from black to the first shot */ fadeIn: 1.2,
  /** the dissolve from a shot into the next (OV-1 « fondus enchaînés ») */ cross: 1.6,
  /** the survey's last shot holds on this long after its last line, its glide coming to rest, before its picture is carried to the quay */ tail: 1.4,
  /** the game's title: when it comes, how long it stays */ titleAt: 1.1, titleFor: 3.8,
  /** a line's fade up and down; the breath between two lines */ lineFade: 0.6, lineGap: 0.35,
} as const;

export interface Slot { index: number; shot: SurveyShot; start: number; end: number }
/** a line of the narration on a timeline: when it comes and how long it stays */
export interface Cue { key: StoryKey; at: number; secs: number }

/** each shot's slot and each line's cue: the next shot starts as the last one's cross-fade does; a shot's lines come once it is whole (the first once the title has gone)
 *  and are over before the next begins to show */
export function timeline(secsOf: (key: StoryKey) => number = () => 5.2, shots: readonly SurveyShot[] = SURVEY, cross: number = TIMES.cross): { slots: Slot[]; cues: Cue[]; total: number } {
  const slots: Slot[] = [], cues: Cue[] = [];
  let at = 0;
  shots.forEach((shot, index) => {
    let c = at + (index === 0 ? TIMES.titleAt + TIMES.titleFor : cross) + TIMES.lineGap;
    for (const key of STORY[shot.kind]) { const secs = secsOf(key); cues.push({ key, at: c, secs }); c += secs + TIMES.lineGap; }
    const end = Math.max(at + shot.min, c - TIMES.lineGap + (index === shots.length - 1 ? TIMES.tail : cross));
    slots.push({ index, shot, start: at, end });
    at = end - cross;
  });
  return { slots, cues, total: slots.length ? slots[slots.length - 1].end : 0 };
}

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const smoother = (u: number): number => { const x = clamp01(u); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
/** a fade up and a fade down of `f` s inside `[at, at + dur]` */
export const envelope = (t: number, at: number, dur: number, f: number = TIMES.lineFade): number => clamp01(Math.min((t - at) / f, (at + dur - t) / f));

/** the line due at `t` and its opacity; the veil under the lines stays up from the first of a run to the last (it does not blink between two lines) */
export function storyAt(cues: readonly Cue[], t: number): { cue: Cue | null; opacity: number; veil: number } {
  const cue = cues.find((c) => t >= c.at && t < c.at + c.secs) ?? null;
  let veil = 0;
  for (let i = 0; i < cues.length;) {
    let j = i;
    while (j + 1 < cues.length && cues[j + 1].at - (cues[j].at + cues[j].secs) <= TIMES.lineGap + 1e-6) j++;
    veil = Math.max(veil, envelope(t, cues[i].at, cues[j].at + cues[j].secs - cues[i].at));
    i = j + 1;
  }
  return { cue, opacity: cue ? envelope(t, cue.at, cue.secs) : 0, veil };
}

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

/** the black over the picture at `t`: the survey opens from black; it does not close to black (its last picture fades into the quay, TR-1; a passed opening leaves behind
 *  the page's curtain) */
export function blackAt(t: number): number { return 1 - smoother(t / TIMES.fadeIn); }

/** the game's title at the start (OR-4 « A · Le titre au début ») */
export const titleAt = (t: number): number => envelope(t, TIMES.titleAt, TIMES.titleFor);

// ---------------------------------------------------------------------------------------------------------------- the quay's shot

/** the quay's shot (OR-3 « A · Un quatrième plan, le dernier : la quay, des façades à l’étal, jusqu’à Ren »): a point the camera follows in the player's place, walking the
 *  quay from its bridge end westward, so that the district frames it with its own framings (the frontage D, the forge C, the stalls B) and nothing its renderer culls goes
 *  missing; it ends where Ren stands */
export const QUAY = {
  /** before the first line, while the page's black lifts; after the last, a breath on Ren, whom the walk reaches as the line leaves, before the hand is his */ lead: 1.0, tail: 1.4,
  /** before the first line when the quay fades in from the survey's picture (TR-1): the cross-fade, then the breath between two lines */ leadCarried: TIMES.cross + TIMES.lineGap,
  /** where the walk starts, where it is as the first line ends and as the second does (x along the quay, z across it) */ path: [[22, 1.2], [15, 1.2], [5, 0.8]] as ReadonlyArray<readonly [number, number]>,
  /** the calm version's two still points before Ren's own (under the game's reduced motion nothing glides) */ calm: [[18, 1.2], [9, 0.8]] as ReadonlyArray<readonly [number, number]>,
  /** the dip through the page's ink between two still views (calm), and on a pass */ dip: 0.35,
} as const;

/** `lead`: the first line's time (later when the quay fades in from the survey's picture: once it is whole, as the survey's own lines) */
export function quayPlan(secsOf: (key: StoryKey) => number = () => 5.2, lead: number = QUAY.lead): { cues: Cue[]; total: number } {
  const cues: Cue[] = [];
  let c: number = lead;
  for (const key of STORY.quay) { const secs = secsOf(key); cues.push({ key, at: c, secs }); c += secs + TIMES.lineGap; }
  return { cues, total: c - TIMES.lineGap + QUAY.tail };
}

/** the times of the quay's walk: its start, the first line's end, the second's, the last's */
const quayKnots = (cues: readonly Cue[]): number[] => [0, ...cues.map((c) => c.at + c.secs)];

/** the point the camera follows at `t`: a monotone cubic through the walk's knots (it never turns back), at rest at both ends; `calm`: three still points, one a line */
export function quayFocus(t: number, plan: { cues: readonly Cue[] }, ren: readonly [number, number], calm = false): [number, number] {
  if (calm) {
    const i = quayView(t, plan);
    const p = i < QUAY.calm.length ? QUAY.calm[i] : ren;
    return [p[0], p[1]];
  }
  const ts = quayKnots(plan.cues), pts = [...QUAY.path, ren];
  const last = pts.length - 1;
  if (t <= ts[0]) return [pts[0][0], pts[0][1]];
  if (t >= ts[last]) return [ren[0], ren[1]];
  let k = 0;
  while (t > ts[k + 1]) k++;
  const h = ts[k + 1] - ts[k], u = (t - ts[k]) / h;
  const axis = (a: 0 | 1): number => {
    const slope = (i: number): number => (pts[i + 1][a] - pts[i][a]) / (ts[i + 1] - ts[i]);
    // Fritsch-Carlson: the harmonic mean of the slopes on each side, zero where they disagree and at the ends
    const m = (i: number): number => { if (i === 0 || i === last) return 0; const p = slope(i - 1), q = slope(i); return p * q <= 0 ? 0 : (2 * p * q) / (p + q); };
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * pts[k][a] + (u3 - 2 * u2 + u) * h * m(k) + (-2 * u3 + 3 * u2) * pts[k + 1][a] + (u3 - u2) * h * m(k + 1);
  };
  return [axis(0), axis(1)];
}

/** which still view of the calm version is due at `t` (one a line) */
export function quayView(t: number, plan: { cues: readonly Cue[] }): number {
  let i = 0;
  while (i + 1 < plan.cues.length && t >= plan.cues[i + 1].at - TIMES.lineGap / 2) i++;
  return i;
}

/** the page's ink over the calm version's changes of view: up and down around each */
export function quayDip(t: number, plan: { cues: readonly Cue[] }): number {
  let v = 0;
  for (const c of plan.cues.slice(1)) v = Math.max(v, clamp01(1 - Math.abs(t - (c.at - TIMES.lineGap / 2)) / QUAY.dip));
  return v;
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

export type OpeningPlan = 'first' | 'replay' | 'film';

/** which opening a page plays: `first` (a new game's first page, once: the mark `$opening` not yet written), `replay` (the menu, the guide: `scene=opening`, over the game as
 *  it stands), `film` (the replay's quay shot: `scene=opening&welcome=quay`), or none. Only a version 2 game has one (today's game, `v2=0`, keeps its flow). The quay shot
 *  of a new game is the town page's own (`welcome=quay`, src/ui/playTown.ts). */
export function openingPlan(params: URLSearchParams, st: Pick<GameState, 'flags' | 'v2'>, firstPage: boolean, webdriver: boolean): OpeningPlan | null {
  if (!isV2(st)) return null;
  if (params.get('scene') === 'opening') return openingOn(params, webdriver) ? (params.get('welcome') === 'quay' ? 'film' : 'replay') : null;
  // the page the opening itself sends the player to (`welcome`) never plays it again
  if (firstPage && !params.has('welcome') && !st.v2?.$opening && openingOn(params, webdriver)) return 'first';
  return null;
}

/** the address of the page the survey leaves for: seen to its end, the quay's shot (a new game's own quay, or a replay's film of it); passed, everything is (OR-5 « Échap
 *  passe tout »): a new game's quay on Ren with the tour to come (`welcome`), or the page the game stands on */
export function afterOpening(plan: 'first' | 'replay', passed: boolean): Record<string, string> {
  if (plan === 'first') return { welcome: passed ? '1' : 'quay' };
  return passed ? {} : { scene: 'opening', welcome: 'quay' };
}

/** the camera's target as a vector (the lens shift of a window narrower than the frame keeps it in view) */
export const targetOf = (p: CamPose): THREE.Vector3 => new THREE.Vector3(p.tx, p.ty, p.tz);
