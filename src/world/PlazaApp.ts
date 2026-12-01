import * as THREE from 'three';
import { MaterialLibrary } from '../materials/MaterialLibrary';
import { setTournamentHeraldry } from '../materials/CanvasArt';
import { defaultPainters } from '../materials/PainterPool';
import { PostFX } from '../atmosphere/PostFX';
import { MoonShadow, PlanarReflection, LAYER_NOREFLECT } from '../atmosphere/ShadowAndReflection';
import { LightRig, type LightSource } from '../atmosphere/LightRig';
import { ParticleSystem } from '../atmosphere/Particles';
import { U } from '../atmosphere/SceneUniforms';
import { buildSky } from '../atmosphere/Sky';
import { LOOKS, skyDefines, type DayLook, type DayTime } from '../atmosphere/DayState';
import { Weather, overcast, parseWeather } from '../atmosphere/Weather';
import { applyFrame, type CamPose } from '../app/CameraRig';
import { FrameCap } from '../app/FrameCap';
import { followGraphics } from '../settings/scene';
import { actHeld, capRatio, type ResCap } from '../settings/settings';
import { keyId } from '../settings/keys';
import { PerfMonitor } from '../debug/PerfMonitor';
import { SpriteAtlas } from '../characters/SpriteAtlas';
import { SpriteRenderer, type Actor } from '../characters/SpriteRenderer';
import { crowdVariants, GUARD_A, GUARD_B, HOODED, PLAYER, PORTER, type CharSpec } from '../characters/SpriteGenerator';
import type { HailWalker } from '../ui/hails';
import { loadProductionCast, type CastMember } from '../characters/BakedCast';
import { plazaCastEntries } from '../characters/PlazaCast';
import { heroEntries } from '../characters/HeroLookCast';
import { variantOf } from '../characters/Variants';
import { fiveViewFacing, heroWalkFacing, npcWalkView } from '../characters/ActorSystem';
import { HERO_CLOCK_MAX, HERO_RUN, heroSpeed, hopPlan, newGait, smoothDamp, stepGait, walkerClock, walkerSpeed } from '../characters/motion';
import type { Anim, Dir } from '../characters/SpriteGenerator';
import type { BuntingTier } from '../simulation/v2react';
import { buildPlaza, plazaGroundDefines, type PlazaPeriod, steer, walkTo, type PlazaBuild, type PlazaExit, type PlazaKind } from './Plazas';
import { bakePlaza, plazaBakePoses } from './PlazaVisibility';
import { framingAt, framingPose, lookPose, tuneFraming, type PlazaFraming } from './PlazaCamera';

/** An open place of the version 2 (lot V5, journal Passe V5): one of the three squares of Plazas.ts, walked across by the hero (arrows or
 *  WASD), its people standing at their spots and the crowd walking between its points, seen by a camera that follows the hero across the
 *  surface and leans toward where it walks (a framing graph for an open space: the pose a smooth function of the hero's place, no cut).
 *  The town's renderer (materials, lights, sky, moon or sun, shadow, puddle reflection, post chain), the day state of the page (`time`).
 *  The people: the production cast's approved baked sheets placed by role (AV-14: the guards, the townsfolk and their V1 variants, the porter,
 *  the hero), the casting's approved sheets for the others (src/characters/PlazaCast.ts). The visibility bake of the
 *  district's rule (journal Passe VP1, src/world/PlazaVisibility.ts; `?vis=0` without it), the town's weather (`rain`, `snow`, `storm`,
 *  `wind`); the GPU measure is a local task. */

export interface PlazaOptions {
  canvas: HTMLCanvasElement; params: URLSearchParams; onProgress: (label: string, f: number) => void; kind: PlazaKind; time: DayTime | null; people: string[]; crowd: number;
  /** the place the hero arrives from (journal Passe VP5): they stand at the way in from it, facing the square; null = the square's mouth */
  arriveFrom?: string | null;
  /** the crowd's walkers can be spoken to as the town's passers-by, « Townsfolk » (lot L5, journal Passe EVL9) */
  folk?: boolean;
  /** the tier of the bunting by the festival (journal Passe FT1, src/simulation/v2react.ts plazaBunting): by day the garlands hung; absent = every one */
  bunting?: BuntingTier;
}

/** the roles a square shows, and the archetype standing for each (a baked sheet replaces the archetype when one is approved) */
// the passers-by (lot L2a, journal Passe EVL2): a citizen of the crowd stopped at a spot, the sheet the square already shows (Lady Edda the noblewoman,
// Sela the wayfarer); while one stands there, that citizen leaves the crowd's turn
// (lot L5, journal Passe EVL9: Wynn of the quay watch at a robbed stall, his sheet the guards')
/** the forecourt's gate guard: the approved guard sheet's second variant (art-lab/characters/variants/variants.json, guard-x2-v1), the original being Hale's and
 *  the first Wynn's, who stand on the quay (the operator's « A single guard », journal Passe CO4) */
const GATE_VARIANT = 2;
const ROLE_ARCHETYPE: Record<string, string> = { guardA: 'guardA', guardB: 'guardB', hooded: 'hooded', porter: 'porter', edda: 'citizen-noble', sela: 'citizen-wayfarer', wynn: 'guardB',
  // the seven more passers-by (GP-06, journal Passe PN1): a citizen of the squares or a townsperson of the crowd, taken out of the walkers while they stand
  yselle: 'citizen-wayfarer', garrick: 'crowd3', maud: 'crowd0', dov: 'crowd1', hettie: 'crowd2' };
/** the people a square shows, generated only under `cast=generated`, the comparison (their sheets: src/characters/PlazaCast.ts, journal Passes V5 / CA5) */
export const SQUARE_PEOPLE = ['odo', 'anwen', 'hilde', 'corvin', 'pip', 'lio', 'orla', 'vessa', 'marek', 'ilse', 'cassius', 'drill', 'bard'];
/** the key light of a square by the look (journal Passe VP1, « proposé »): a square is closed on three sides (the north and the two rows), open
 *  to the south where the camera stands, so a low light can only reach its floor through that open side: the moon and the sun come from the
 *  south, a little to one side (the north facades lit, the shadows falling away from the camera, the floor never swallowed by a row's
 *  shadow); the morning from the south-east, the end of day low and golden from the south-west (its long shadows), midday high. [KO] the
 *  first build's moon, from the north-west at 33 deg: the Colosseum's wall (13 m) shadowed the whole forecourt at night. */
export function plazaKeyLight(look: DayLook | null, t: DayTime | null, kind: PlazaKind = 'festival'): THREE.Vector3 {
  // (midday a little lower and from the side, journal Passe VP6, tenth critique: « flat daylight, no building throws a shadow across the square »)
  // (journal Passe VP7, the plan's « un soleil choisi par place »: at midday the forecourt's sun rakes the arena's front from the east, a row's
  // shadow across its floor; the training ground's comes from the west over its dummy's ring, the ring in the light)
  // (journal Passe VP9: the lists' sun from the south-east, on their rampart and their gallery, the towers' shadows on the wall; the hall's
  // square's from the south-east, on its hall and its west row, and at the end of day low from the south, through its open side: both from the
  // camera's right, their shadows across the floor (the third critique of journal Passe VP9: « flat, hazy day light [...] no strong sun
  // shadows, so it reads overcast »: the sun behind its camera on the south-west, every shadow hidden behind what cast it))
  // (the lists' since the fourth critique from the south-west, raking along their rampart and its blocks, the towers' and the props' shadows on
  // the wall and the sand: from the south-east, behind their camera, « the walls and tower cast no shadow on the ground, so the day lighting
  // is flat », their gallery now in the shade of its own roof)
  const MIDDAY: Record<PlazaKind, [number, number]> = { forecourt: [62, 42], training: [-40, 38], festival: [35, 50] };
  // (the hall's square's end of day a little higher since the fifth critique, its eave's shadow on the floor under it: « The hall's roof and
  // posts cast nothing on the paving, and the floor under the roof is the same value as the open square »)
  const AFTERNOON: Record<PlazaKind, [number, number]> = { forecourt: [-55, 15], training: [-55, 15], festival: [28, 24] };
  const [az, el] = !look || !t ? [-25, 32] : t === 'morning' ? [40, 22] : t === 'midday' ? MIDDAY[kind] : AFTERNOON[kind];
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).normalize();
}
/** the haze of the squares (journal Passe VP6): where it starts (m) and its density against the day state's (DEV `plazafog=start,density`) */
const PLAZA_FOG = { start: 12, density: 1.6 };
/** by day (journal Passe VP8, the audit: « a milky haze washes out the gate, the pavilions and the tower bases only about 20 m away »): from
 *  16 m, a quarter over the day state's density (from 20 m at its own, the fourth critique preferred VP6's air: « hazier, bluer midday »,
 *  « sun haze for depth »); the night keeps the haze above */
const PLAZA_FOG_DAY = { start: 16, density: 1.25 };
/** the squares' depth of field (journal Passe VP6): its range (m) around the hero's depth; the district's 16 m blurs only its far city, and a
 *  square stands whole within 13-40 m of the camera (DEV `plazadof=range,far`) */
// (the near blur at 0.45 since journal Passe VP7, iteration 3: the near edge is the frames' foreground, « smeared by depth of field » at full)
const PLAZA_DOF = { range: 12, far: 0.5, near: 0.45 };
/** the squares' daylight (journal Passe VP6): the sun's gain and the sky's and ground's fill against the day state's */
// (since journal Passe VP8 the sun a little lower and the sky's fill higher: « every cast shadow, opening and window pane flattens to one
// textureless navy at about 21/255 », « canvas near clipping (95th percentile 243) »; before, key 1.18 and fill 0.86; the ground's warm
// bounce raised with the sky's, 1.5, the shadows went « grey and brown », the fourth critique: the sky's alone, the shadows blue again)
const PLAZA_SUN = { key: 1.05, sky: 1.5, ground: 0.95, sat: 1.0 };
/** the moon's or the sun's shadow over each square: its centre and half size (m; journal Passe VP9: the lists' long yard, its towers) */
const SHADOW: Record<PlazaKind, { c: [number, number, number]; half: number }> = { forecourt: { c: [0, 2, -7], half: 28 }, training: { c: [-3, 2, -3], half: 36 }, festival: { c: [-1, 2, -6], half: 30 } };
/** the widest frame the squares' visibility bake covers (src/world/PlazaVisibility.ts) */
export const PLAZA_FRAME = 2.4;
/** the camera of a square for a hero at (x, z) (the framing of the zone they stand in, src/world/PlazaCamera.ts: journal Passe VP7), or for a
 *  focus point at distance `dist` (a dialogue, a cutscene's look): the page eases toward it */
export function plazaCamPose(kind: PlazaKind, px: number, pz: number, dist: number | null): CamPose {
  return dist !== null ? lookPose(kind, px, pz, dist) : framingPose(framingAt(kind, px, pz), px, pz);
}
/** the crowd by the moment of the day (journal Passe VP7, « proposé »): how many walk together, how long they linger at a point (s: a base and
 *  a step, five steps by walker) */
const CROWD: Record<PlazaPeriod, { size: number; linger: [number, number] }> = {
  morning: { size: 1, linger: [0.8, 0.5] }, midday: { size: 3, linger: [7, 1.6] }, afternoon: { size: 2, linger: [2, 0.8] }, night: { size: 2, linger: [6, 1.5] },
};
/** who walks the crowd by the moment, in turn (journal Passes CA6 / CA7, the casting sheet's N1 to N5): the five townsfolk, the stallholder and the traveller at every hour, the
 *  noblewoman from midday to the end of the day, the children by day only, side by side where the crowd walks in groups (CROWD); under cast=generated the citizens lose their turn */
const CROWD_TURN: Record<PlazaPeriod, string[]> = {
  morning: ['crowd0', 'citizen-vendor', 'citizen-wayfarer', 'crowd1', 'citizen-errand-boy', 'crowd2', 'citizen-girl', 'crowd3', 'crowd4'],
  midday: ['crowd0', 'citizen-vendor', 'crowd1', 'citizen-errand-boy', 'citizen-girl', 'crowd2', 'citizen-noble', 'crowd3', 'citizen-wayfarer', 'crowd4'],
  afternoon: ['crowd0', 'citizen-vendor', 'citizen-errand-boy', 'citizen-girl', 'citizen-noble', 'crowd3', 'citizen-wayfarer', 'crowd2', 'crowd4', 'crowd1'],
  night: ['crowd0', 'citizen-wayfarer', 'citizen-vendor', 'crowd1', 'crowd2', 'crowd3', 'crowd4'],
};
/** the characters' scale in the squares: B's (journal Passe VP1) */
const CHAR_SCALE = 1.12;
/** the follow camera's response time (s) */
const POSE_SMOOTH = 1 / 6;
/** the squares' moon: below the first build's (journal Passe VP1, third critique: the moonlit plaster outshone the lamps, the night's
 *  brightest quarter lilac where the district's is amber; 0.8 x warmed it half way); 0.68 x from VP1 to VP7's fourth iteration, 0.8 x since
 *  its fifth, the lamp posts gone from the floor (« the night floors go warm sepia instead of indigo ») */
const NIGHT_MOON = new THREE.Color(0.27, 0.37, 0.58).multiplyScalar(0.8);

export class PlazaApp {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.3, 700);
  readonly post: PostFX;
  readonly shadow = new MoonShadow(2048);
  readonly reflection = new PlanarReflection();
  readonly lights = new LightRig();
  readonly frameCap = new FrameCap();
  /** the player's resolution cap (journal Passe RG2, RG-3): none by default */
  resCap: ResCap | null = null;
  readonly perf = new PerfMonitor();
  readonly look: DayLook | null;
  readonly keyDir: THREE.Vector3;
  lib!: MaterialLibrary;
  place!: PlazaBuild;
  particles!: ParticleSystem;
  atlas!: SpriteAtlas;
  sprites!: SpriteRenderer;
  player!: Actor;
  readonly people: Actor[] = [];
  /** who stands at which spot (actor -> person id) */
  readonly who = new Map<Actor, string>();
  time = 0;
  frozen: number | null = null;
  frameCount = 0;
  /** the weather of the page (journal Passe VP1), null without one */
  weather: Weather | null = null;
  /** the visibility bake's report (journal Passe VP1) */
  vis: Record<string, unknown> = { off: true };
  buildMs = 0;
  keys = new Set<string>();
  /** a version 2 game's gamepad (journal Passe MN2, src/input/PadInput.ts): x to the screen's right, y up the screen, its speed as a share of the
   *  walk and its run; read only while no movement key is held */
  pad: { x: number; y: number; speed: number; run: boolean } | null = null;
  private readonly ndc = new THREE.Vector3();
  private readonly tgt = new THREE.Vector3();
  /** the hero walked this frame (a key held, not locked) */
  moving = false;
  /** a cutscene's camera focus (x, z, distance) and its walkers (lot V6); the hero's keys held off while one plays */
  focus: { x: number; z: number; dist: number } | null = null;
  locked = false;
  private walking = new Map<Actor, { to: [number, number]; done: () => void; speed: number }>();
  private pose: CamPose = lookPose('festival', 0, 0, 20);
  /** the moment of the day: the page's day state, or the night */
  get period(): PlazaPeriod { return this.opts.time ?? 'night'; }
  /** the framing the hero's zone gives (held within the hysteresis), null before the first frame */
  framing: PlazaFraming | null = null;
  /** the yaw the movement keys were pressed under: kept until they are all released (the district's rule, AGENTS.md) */
  private moveYaw: number | null = null;
  /** the hero's gait (MV-3: he eases in and out of a walk) and the camera pose's velocities (the framing's change starts gently, rule 6 bis) */
  private gait = newGait();
  private poseVel: Record<'yaw' | 'pitch' | 'dist' | 'fov' | 'tx' | 'ty' | 'tz', number> = { yaw: 0, pitch: 0, dist: 0, fov: 0, tx: 0, ty: 0, tz: 0 };
  private poseMid: CamPose = { ...lookPose('festival', 0, 0, 20) };
  private midVel: Record<'yaw' | 'pitch' | 'dist' | 'fov' | 'tx' | 'ty' | 'tz', number> = { yaw: 0, pitch: 0, dist: 0, fov: 0, tx: 0, ty: 0, tz: 0 };
  private lastT = performance.now();
  private cast: Map<string, CastMember> | null = null;
  /** the opening's camera (the operator's OV-1 / OV-2, journal Passe OV2, src/ui/playOpening.ts): a pose the director sets each frame, taken as it is (no follow, no spring: its
   *  own path eases); null = the square's framing as always */
  cinema: CamPose | null = null;
  /** the moon's or the sun's shadow matrix of this page, kept: the uniforms of the shadow and of the lights' grid are shared by every scene of the page (SceneUniforms), set when
   *  a scene is built, so two squares alive together (the opening's cross-fade) each give theirs back before drawing (`bindShared`) */
  private shadowVP = new THREE.Matrix4();
  private readonly off: Array<() => void> = [];
  private disposed = false;

  constructor(private opts: PlazaOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: false, powerPreference: 'high-performance', stencil: false, alpha: false });
    this.renderer.autoClear = false;
    this.renderer.info.autoReset = false;
    this.perf.attach(this.renderer.getContext() as WebGL2RenderingContext);
    this.post = new PostFX(this.renderer);
    const q = opts.params;
    if (q.has('gpuprof')) this.perf.gpu.enabled = true;
    // the player's graphics (journal Passe RG2, src/settings/), `fps=` first; nothing stored = today's a60, MSAA 4, the reflection at half
    followGraphics(this, q);
    if (q.has('freeze')) this.frozen = parseFloat(q.get('freeze')!);
    this.scene.add(this.camera);
    this.camera.layers.enable(LAYER_NOREFLECT);
    this.look = opts.time ? LOOKS[opts.time] : null;
    this.keyDir = plazaKeyLight(this.look, opts.time, opts.kind);
    // DEV only: `plazaframe=<id>:yaw,pitch,dist,fov,hx,hy,hz[,gx,gz];...` changes this square's framings while composing (blank = keep)
    if (import.meta.env.DEV && q.has('plazaframe')) tuneFraming(opts.kind, q.get('plazaframe')!);
    if (import.meta.env.DEV && q.has('plazadof')) { const [r, f] = q.get('plazadof')!.split(',').map(Number); if (r > 0) PLAZA_DOF.range = r; if (f >= 0) PLAZA_DOF.far = f; }
    if (import.meta.env.DEV && q.has('plazasun')) { const [a, b, c, d] = q.get('plazasun')!.split(',').map(Number); if (a > 0) PLAZA_SUN.key = a; if (b > 0) PLAZA_SUN.sky = b; if (c > 0) PLAZA_SUN.ground = c; if (d > 0) PLAZA_SUN.sat = d; }
    if (import.meta.env.DEV && q.has('plazafog')) { const [a, b] = q.get('plazafog')!.split(',').map(Number); if (a >= 0) PLAZA_FOG.start = a; if (b > 0) PLAZA_FOG.density = b; }
    // the weather (journal Passe VP1): the town's (src/atmosphere/Weather.ts) from the same parameters, the day's rain from the state
    const wp = parseWeather(q);
    this.scene.add(buildSky(skyDefines(this.look, overcast(wp) > 0)));
    this.reflection.clipY = 0;
    U.uMoonDir.value.copy(this.keyDir);
    // (the lists' a quarter brighter, journal Passe VP9: their sand under the moon « badly underexposed », the second critique)
    U.uMoonCol.value.copy(NIGHT_MOON).multiplyScalar(opts.kind === 'training' ? 1.25 : 1);
    if (this.look) {
      const L = this.look;
      U.uMoonCol.value.copy(L.sunCol);
      U.uSkyAmb.value.copy(L.skyAmb); U.uGroundAmb.value.copy(L.groundAmb); U.uFillCol.value.copy(L.fillCol);
      U.uFogColor.value.copy(L.fogColor); U.uSkyZenith.value.copy(L.skyZenith); U.uCityGlow.value.setRGB(0, 0, 0);
      U.uFogDensity.value = L.fogDensity; U.uMist.value = L.mist; U.uWet.value = L.wet;
      Object.assign(this.post.params, L.post, { shadowTint: L.post.shadowTint!.clone(), highlightTint: L.post.highlightTint!.clone() });
    }
    // the squares' depth (journal Passe VP6, fifth critique: « none of them has a depth vista or fog layering »): their back rows stand 35-40 m
    // from the camera where the district's far houses stand 100 m and more, so the haze starts nearer and thickens (the town's uniforms, this
    // page's own values)
    const fog = this.look ? PLAZA_FOG_DAY : PLAZA_FOG;
    U.uFogStart.value = fog.start; U.uFogDensity.value *= fog.density;
    // (the lists' near blur lighter, journal Passe VP9: their camera low over a long yard, the near third of the frame is sand a few metres off,
    // « a smeared tan field », the third critique)
    this.post.params.dofRange = PLAZA_DOF.range; this.post.params.dofFar = PLAZA_DOF.far; this.post.params.dofNear = opts.kind === 'training' ? 0.22 : PLAZA_DOF.near;
    // the lights' in-scatter grows with the fog's density (PostFX): kept at the day state's own (seventh critique: « a milky warm haze covers
    // the left half and flattens the values »)
    this.post.params.airlight /= fog.density;
    // by day the sun a little stronger against the sky's fill (twelfth critique: « flat noon light, few cast shadows »)
    if (this.look) { U.uMoonCol.value.multiplyScalar(PLAZA_SUN.key); U.uSkyAmb.value.multiplyScalar(PLAZA_SUN.sky); U.uGroundAmb.value.multiplyScalar(PLAZA_SUN.ground); U.uFillCol.value.multiplyScalar(PLAZA_SUN.sky); this.post.params.saturation *= PLAZA_SUN.sat; }
    // after the day state: the weather scales the day's values it finds (as the town's, App.setWeather)
    if (wp && (wp.rain > 0 || wp.snow > 0 || wp.storm > 0 || wp.wind !== 1)) { this.weather = new Weather(wp, { day: !!this.look, post: this.post.params }); this.scene.add(this.weather.group); }
    // (the listeners are kept to be taken off by `dispose`: the opening builds three squares one after another on one page)
    const on = <K extends keyof WindowEventMap>(type: K, f: (e: WindowEventMap[K]) => void): void => { window.addEventListener(type, f); this.off.push(() => window.removeEventListener(type, f)); };
    on('resize', () => this.resize());
    // the game's keys (journal Passe RG2, RG-7): on AZERTY, Z Q S D walk where QWERTY's W A S D do
    on('keydown', (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey && !(e.target instanceof HTMLInputElement)) this.keys.add(keyId(e)); });
    on('keyup', (e) => this.keys.delete(keyId(e)));
    on('blur', () => this.keys.clear());
  }

  /** the opening's squares leave one after another: the listeners off, the context given back (a context lost frees the targets, the textures and the buffers at once) */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const f of this.off) f();
    this.off.length = 0;
    this.weather?.group.removeFromParent();
    try { this.renderer.dispose(); this.renderer.forceContextLoss(); } catch { /* a context already lost */ }
  }

  /** gives the page's shared uniforms this scene's own values before it draws (see `shadowVP`) */
  private bindShared(): void {
    U.uShadowMap.value = this.shadow.rt.depthTexture;
    U.uShadowTexel.value = 1 / this.shadow.size;
    U.uShadowVP.value.copy(this.shadowVP);
    U.uLightGrid.value = this.lights.grid;
    U.uMoonDir.value.copy(this.keyDir);
  }

  async init(): Promise<void> {
    const pq = this.opts.params.get('painters');
    const painters = pq === 'main' ? 0 : pq !== null && /^\d+$/.test(pq) ? +pq : defaultPainters();
    this.frameCap.probe();
    // the squares fly the tournament's heraldry (journal Passe VP3)
    setTournamentHeraldry(true);
    this.lib = await MaterialLibrary.build(this.renderer, this.opts.onProgress, painters);
    // the squares' setts smaller and quieter than the quay's (journal Passe VP6, second critique: « about twice R's size against the characters,
    // a black-and-white mosaic noisier than the figures »); this page's own material, the district's unchanged
    this.lib.ground.defines = { ...this.lib.ground.defines, COBBLE_SCALE: '2.0', COBBLE_CONTRAST: '0.55', ...plazaGroundDefines(this.opts.kind) }; this.lib.ground.needsUpdate = true;
    if (this.look) { this.lib.slot.glow.uniforms.uEmissive.value = this.look.glowEmissive; this.lib.slot.shop.uniforms.uEmissive.value = this.look.shopEmissive; this.lib.slot.roof.uniforms.uBase.value.copy(this.look.roofTint); }
    this.frameCap.endProbe();
    this.opts.onProgress(this.opts.kind, 0.95);
    await new Promise((r) => setTimeout(r, 0));
    const t0 = performance.now();
    // the bunting's tier (journal Passe FT1): the game's, or DEV `plazabunting=1|2|3` (each tier's proofs)
    const pb = import.meta.env.DEV ? Number(this.opts.params.get('plazabunting')) : 0;
    this.place = buildPlaza(this.lib, this.opts.kind, 1842, { day: !!this.look, period: this.period, bunting: pb === 1 || pb === 2 || pb === 3 ? pb : this.opts.bunting });
    this.buildMs = performance.now() - t0;
    this.scene.add(this.place.group);
    // the visibility bake (journal Passe VP1): what no pose of the square shows leaves the frame; ?vis=0 keeps everything; a failure keeps
    // everything and says so (the district's rule)
    if (this.opts.params.get('vis') !== '0') {
      const tb = performance.now();
      try {
        // DEV experiments: ?visstep=<m> (the poses' grid), ?visfine=A:<k> (a k x main-view tile of every pose), ?visscale=<k> (every tile k x)
        const q = this.opts.params, dev = import.meta.env.DEV, step = dev && Number(q.get('visstep')) > 0 ? Number(q.get('visstep')) : undefined;
        const fn = dev ? q.get('visfine')?.split(':') : undefined, sc = dev ? Number(q.get('visscale')) : 0;
        const poses = plazaBakePoses(this.opts.kind, this.place, step);
        // the bake cache (?viscache=0 bakes and stores nothing, ?viscache=verify bakes and compares with the stored entry: the district's)
        const vc = q.get('viscache'), mode = vc === '0' || vc === 'off' ? 'off' : vc === 'verify' ? 'verify' : 'on';
        const v = bakePlaza(this.renderer, this.place, poses, PLAZA_FRAME, { ...(fn && +fn[1] > 0 ? { fine: { sets: ['A'], scale: +fn[1] } } : {}), ...(sc > 0 ? { scale: sc } : {}) }, mode);
        const c = this.place.cull(v.keep);
        this.vis = { poses: v.poses, parts: this.place.nParts, hiddenParts: c.hiddenParts, trisKept: c.kept, trisHidden: c.hidden, ms: Math.round(performance.now() - tb), pages: v.result.pages, cache: v.result.cache };
      } catch (e) {
        this.vis = { error: String((e as Error).message ?? e) };
        console.warn('[plaza] visibility bake failed, every part kept:', e);
      }
    }
    for (const l of this.place.lights) {
      // the square's light plan (journal Passe VP7): every light it declares burns, under the frame's budget (src/world/Plazas.ts), none
      // chosen away; by day only the fires burn (J4): lanterns and windows unlit
      const s: LightSource = this.lights.add(l, 'static', Math.abs(Math.sin(l.pos[0] * 12.9 + l.pos[2] * 78.2)));
      if (this.look && !l.day) s.scale = s.targetScale = 0;
    }
    this.particles = new ParticleSystem(this.lib);
    if (this.weather) this.particles.wind.multiplyScalar(this.weather.p.wind);
    this.particles.setEmitters(this.place.emitters);
    this.scene.add(this.particles.group);
    // the cast: the approved baked sheets (the hero, the guards, the townsfolk and their variants, the porter, the hooded); ?cast=generated
    // keeps every role generated
    this.opts.onProgress('people', 0.97);
    const castMode = this.opts.params.get('cast');
    // Ren under his look (journal Passe PR3, HeroLookCast: the approved look, or DEV's `herolook` review)
    const cast = castMode === 'generated' ? null : await loadProductionCast(false, 'approved', undefined, heroEntries(plazaCastEntries(this.opts.people)));
    this.cast = cast?.cast ?? null;
    const generated = cast ? [] : crowdVariants(7351, SQUARE_PEOPLE.length).map((s, i): CharSpec => ({ ...s, id: `person-${SQUARE_PEOPLE[i]}` }));
    this.atlas = SpriteAtlas.build([PLAYER, GUARD_A, GUARD_B, HOODED, PORTER, ...crowdVariants(1842, 5), ...generated], cast?.sheets ?? [], this.renderer.capabilities.maxTextureSize);
    this.sprites = new SpriteRenderer(this.atlas, 64);
    this.sprites.setEdgeMode('dark');
    this.scene.add(this.sprites.group);
    // ?static=1: the decor alone (no character, no particle), for the reviews and proofs of the squares (journal Passe VP1)
    if (this.opts.params.get('static') === '1') { this.sprites.group.visible = false; this.particles.group.visible = false; }
    this.player = this.actor('player', 'player', 0, 1.5, 1);
    this.player.dir = 'up'; this.player.facing = 'up';
    // arriving by a way in (journal Passe VP5): at its end inside the square, facing in
    const way = this.place.exits.find((e) => e.to === this.opts.arriveFrom);
    if (way) { this.player.pos.set(way.spawn[0], 0, way.spawn[1]); this.player.dir = way.face === 'up' ? 'up' : 'side'; this.player.flip = way.face === 'east'; }
    const standing = new Set<string>();
    for (const id of this.opts.people) {
      const at = this.place.spots[id]; if (!at) continue;
      // a passer-by stands as a citizen's sheet: none under the generated comparison
      if (ROLE_ARCHETYPE[id]?.startsWith('citizen-')) { if (!this.cast?.has(ROLE_ARCHETYPE[id])) continue; standing.add(ROLE_ARCHETYPE[id]); }
      // (a townsperson of the crowd standing as a passer-by walks no more meanwhile)
      if (/^crowd\d$/.test(ROLE_ARCHETYPE[id] ?? '')) standing.add(ROLE_ARCHETYPE[id]);
      const a = this.actor(ROLE_ARCHETYPE[id] ?? `person-${id}`, 'person', at[0], at[1], 100 + this.people.length, id === 'guardA' ? GATE_VARIANT : undefined);
      this.people.push(a); this.who.set(a, id);
    }
    // the crowd (journal Passe VP7): the five townsfolk in turn (their V1 variants by id), gathered by the moment of the day at the square's
    // points (PLAZA_GATHER): one by one in the morning, by threes at midday, two by two at the end of the day and at night, each group in a
    // ring round its point, every member turned to its middle (journal Passe VP6, tenth critique: « figures stand apart like pieces on a board
    // and all face the camera »; VP7, first critique: three abreast read as « queue-like rows », « a police lineup »)
    const G = CROWD[this.period], W = this.place.walk, turn = CROWD_TURN[this.period].filter((c) => (c.startsWith('crowd') || this.cast?.has(c)) && !standing.has(c));
    const clear =(x: number, z: number) => x > W.x0 && x < W.x1 && z > W.z0 && z < W.z1 && this.place.blockers.every((o) => Math.hypot(x - o.x, z - o.z) >= o.r + 0.3);
    for (let i = 0; i < this.opts.crowd; i++) {
      const g = Math.floor(i / G.size), m = i % G.size, p = this.place.wander[g % this.place.wander.length];
      const a0 = 0.6 + g * 1.9 + (m * Math.PI * 2) / G.size, rr = G.size === 1 ? 0 : G.size === 2 ? 0.45 : 0.6;
      let x = p[0] + Math.cos(a0) * rr, z = p[1] + Math.sin(a0) * rr * 0.8;
      if (!clear(x, z)) { x = p[0]; z = p[1]; }
      const a = this.actor(turn[i % turn.length], 'crowd', x, z, 200 + i);
      const dx = p[0] - x, dz = p[1] - z;
      if (G.size === 1 || Math.abs(dx) >= Math.abs(dz) * 0.8) { a.dir = 'side'; a.flip = G.size === 1 ? i % 2 === 0 : dx > 0; } else a.dir = dz > 0 ? 'down' : 'up';
      a.behaviour = { kind: 'wander', seed: 31 * i + 7, idx: (i * 3) % this.place.wander.length, wait: G.linger[0] * (0.4 + (i % 4) * 0.2) };
      this.people.push(a);
    }
    this.resize();
    this.lights.update(this.time, 0, this.camera);
    const sh = SHADOW[this.opts.kind];
    this.shadow.update(this.renderer, this.scene, new THREE.Vector3(...sh.c), this.keyDir, sh.half, sh.half);
    this.shadowVP.copy(U.uShadowVP.value);
    const prev = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.post.sceneRT);
    const linked = this.renderer.compileAsync(this.scene, this.camera);
    this.renderer.setRenderTarget(prev);
    await linked;
    this.update(0);
    this.render();
  }

  /** an actor of an archetype: its baked sheet when one stands for it (scale, height, variant), else the generated sprite */
  private actor(arch: string, role: string, x: number, z: number, id: number, variant?: number): Actor {
    const m = this.cast?.get(arch);
    const a: Actor = { id, spec: m?.id ?? arch, base: arch, role, detail: role === 'player' ? 'hero' : role === 'crowd' ? 'crowd' : 'mid', pos: new THREE.Vector3(x, 0, z), facing: 'down', dir: 'down', flip: false, anim: 'idle' as Anim, t: (id % 7) * 0.31, speed: 0, tint: [1, 1, 1], scale: (m?.scale ?? 1) * CHAR_SCALE, height: m?.height ?? 1.7, radius: 0.3 };
    const cv = m?.variants;
    if (cv) { const v = variant !== undefined && variant <= cv.list.length ? variant : variantOf(id, cv.list.length, cv.fixed?.[arch]); if (v > 0) a.variant = { hair: cv.list[v - 1][0], skin: cv.list[v - 1][1], hairRange: cv.hair, skinRange: cv.skin }; }
    return a;
  }

  resize(): void {
    const w = window.innerWidth, h = window.innerHeight, pr = capRatio(w, h, Math.min(window.devicePixelRatio || 1, 2), this.resCap);
    this.post.setSize(w, h, pr);
    this.reflection.setSize(w * pr, h * pr);
    U.uResolution.value.set(this.post.width, this.post.height);
    this.applyCamera(null);
  }

  /** the square's framing (journal Passe VP7): the one of the zone the hero stands in (src/world/PlazaCamera.ts), its pivot following them by
   *  its gain, or a dialogue's or a cutscene's look; the page eases every field of the pose toward it (a framing's change glides, no cut) */
  private applyCamera(dt: number | null): void {
    // the opening's camera: the director's pose as it is, the lens shift of a narrow window keeping its target in view
    if (this.cinema) {
      const c = this.cinema, P = this.pose, M = this.poseMid;
      for (const key of ['yaw', 'pitch', 'dist', 'fov', 'tx', 'ty', 'tz'] as const) { P[key] = M[key] = c[key]; this.poseVel[key] = this.midVel[key] = 0; }
      applyFrame(this.camera, c, window.innerWidth / Math.max(1, window.innerHeight), PLAZA_FRAME, this.tgt.set(c.tx, c.ty, c.tz));
      return;
    }
    const f = this.focus, p = this.player?.pos ?? new THREE.Vector3(0, 0, 1.5);
    this.framing = framingAt(this.opts.kind, p.x, p.z, this.framing?.id ?? null);
    const want = f ? lookPose(this.opts.kind, f.x, f.z, f.dist) : framingPose(this.framing, p.x, p.z);
    const P = this.pose;
    // the pose follows its target through two critically damped springs of 1/6 s each (the exponential it replaces, 3 / s, trailed as far behind a
    // walk, 1/3 s, but began a framing's change at its fastest: the squares' camera turned at 66 deg / s on its first frame and the hero jumped on
    // screen by 32 px; one spring starts without a velocity and still with its largest acceleration, two start without either); null = at once
    const M = this.poseMid;
    for (const key of ['yaw', 'pitch', 'dist', 'fov', 'tx', 'ty', 'tz'] as const) {
      if (dt === null) { P[key] = M[key] = want[key]; this.poseVel[key] = this.midVel[key] = 0; continue; }
      const [m, mv] = smoothDamp(M[key], want[key], this.midVel[key], POSE_SMOOTH, dt); M[key] = m; this.midVel[key] = mv;
      const [v, vel] = smoothDamp(P[key], m, this.poseVel[key], POSE_SMOOTH, dt); P[key] = v; this.poseVel[key] = vel;
    }
    // a window wider than the frame the visibility bake covered shows a vertical crop of it (never a culled part: AGENTS.md, window formats)
    applyFrame(this.camera, P, window.innerWidth / Math.max(1, window.innerHeight), PLAZA_FRAME, this.player?.pos ?? null);
  }

  /** the hero walks (arrows or WASD, relative to the camera), the crowd walks its points, the people idle at their spots */
  private walk(dt: number): void {
    // the player's keys (the remapping, journal Passe RM2)
    const k = this.keys, kx = (actHeld(k, 'right') ? 1 : 0) - (actHeld(k, 'left') ? 1 : 0), kz = (actHeld(k, 'down') ? 1 : 0) - (actHeld(k, 'up') ? 1 : 0);
    // the gamepad's walk while no movement key asks for one (journal Passe MN2: the stick's tilt sets the speed, B held runs, MN-2)
    const pw = !kx && !kz ? this.pad : null, ix = pw ? pw.x : kx, iz = pw ? -pw.y : kz;
    // MV-1: a baked hero walks the stride his cycle draws x the character scale x HERO_CLOCK, as on the quay (3.73 m/s; the Shift key x1.2); MV-3: he
    // eases in and out of a walk (src/characters/motion.ts); the generated hero (no measured cycle) keeps 3.2 m/s and its old clock
    const P = this.player, ws = this.cast?.get('player')?.walkSpeed ?? null;
    const target = (ws ? heroSpeed(ws) : 3.2) * (actHeld(k, 'run') || pw?.run ? (ws ? HERO_RUN : 1.2) : 1) * (pw ? pw.speed : 1);
    this.moving = !!(ix || iz) && !this.locked;
    if (!ix && !iz) this.moveYaw = null;
    if (this.locked) this.gait.v = 0;
    const want = (ix || iz) && !this.locked;
    let dx = 0, dz = 0, alongF = 1;
    if (want) {
      const yaw = (this.moveYaw ??= this.pose.yaw), c = Math.cos(yaw), s = Math.sin(yaw), n = Math.hypot(ix, iz);
      dx = (ix * c + iz * s) / n; dz = (-ix * s + iz * c) / n;
    }
    const r = ws ? stepGait(this.gait, dx, dz, want ? target : 0, dt) : { dx: dx * (want ? target : 0) * dt, dz: dz * (want ? target : 0) * dt, speed: want ? target : 0 };
    if (r.speed > 0 && !this.locked) {
      const [nx, nz] = walkTo(this.place, P.pos.x, P.pos.z, P.pos.x + r.dx, P.pos.z + r.dz);
      P.pos.x = nx; P.pos.z = nz;
      if (want) {
        // the keys (or the stick) against the camera pick the view, the step on screen turns a three-quarter crossing the screen into a profile
        // (heroWalkFacing, journal Passe MD1); a profile's clock follows its step along the camera's right, where its cycle draws the planted
        // foot's drift: a profile the keys give keeps today's clock, one the step gives runs at its share along the right
        const [sx, sy, along] = this.screenStep(dx, dz), byKeys = fiveViewFacing(P.dir, ix, -iz);
        P.dir = heroWalkFacing(P.dir, ix, -iz, sx, sy); P.flip = ix > 0;
        if (P.dir === 'side' && byKeys !== 'side') alongF = along;
      }
      P.anim = 'walk' as Anim;
      // the frames run at the speed he has over the ground his cycle draws: the planted foot stays put through the ramp and the glide too
      P.t += dt * (ws ? Math.min(HERO_CLOCK_MAX, r.speed / (ws * CHAR_SCALE)) : pw ? pw.speed : 1) * alongF;
    } else if (!this.scripted(P, dt)) { P.anim = 'idle' as Anim; P.t += dt; if (P.dir === 'downSide' || P.dir === 'upSide') P.dir = 'side'; }
    for (const a of this.people) {
      a.t += dt;
      // a cutscene's walker: straight to its point, then idle
      if (this.scripted(a, dt)) continue;
      const b = a.behaviour; if (!b || b.kind !== 'wander') continue;
      if ((b.wait ?? 0) > 0) {
        b.wait! -= dt; a.anim = 'idle' as Anim;
        // a halt that looks aside (MV-5): once, partway through, the resting view turns to the left, the right or the camera
        if (b.look && b.wait! <= b.look.at) { a.dir = (b.look.side === 2 ? 'down' : 'side') as Dir; a.flip = b.look.side === 1; b.look = null; }
        continue;
      }
      const tgt = this.place.wander[b.idx ?? 0], tx = tgt[0] - a.pos.x, tz = tgt[1] - a.pos.z, d = Math.hypot(tx, tz), v = walkerSpeed(/^crowd/.test(a.base ?? ''));
      if (d < 0.3) {
        // at its point: a long stop (MV-5), then the next point, walked in hops (MV-4)
        b.idx = ((b.idx ?? 0) + 1 + (b.seed % 3)) % this.place.wander.length;
        const pl = hopPlan(b.seed, b.n = (b.n ?? 0) + 1); b.wait = pl.linger; b.hopLeft = pl.hop; b.look = null; continue;
      }
      // round what stands on the square (the fountain, the bandstand: journal Passe VP6)
      const [ux, uz] = steer(this.place.blockers, a.pos.x, a.pos.z, tx / d, tz / d);
      a.pos.x += ux * v * dt; a.pos.z += uz * v * dt; a.anim = 'walk' as Anim;
      // its view from its step ON SCREEN, as on the quay (npcWalkView, the operator's npcfacing=34, journal Passes F2 / F3): the ground's axes showed
      // 44-69 % of the squares' steps sideways (journal Passe MV1); its frames at the speed it shows over the ground its cycle draws (MV-6)
      const [sx, sy, along] = this.screenStep(ux, uz, a.pos), cm = this.cast?.get(a.base ?? '');
      const view = npcWalkView({ dir: a.dir, flip: a.flip }, sx, sy, !!cm?.frontLeft);
      a.dir = view.dir; a.flip = view.flip;
      if (cm?.walkSpeed) a.t += dt * (walkerClock(cm.walkSpeed, CHAR_SCALE, view.dir === 'side' ? v * along : v) - 1);
      b.hopLeft = (b.hopLeft ?? hopPlan(b.seed, b.n ?? 0).hop) - v * dt;
      if (b.hopLeft <= 0 && d - v * dt > 0.8) {
        const pl = hopPlan(b.seed, b.n = (b.n ?? 0) + 1);
        b.wait = pl.halt; b.hopLeft = pl.hop; b.look = pl.look === null ? null : { at: pl.halt * (1 - pl.look), side: pl.lookSide };
      }
    }
  }

  /** a cutscene's stage (src/ui/cutscene.ts): the camera's focus eased by the follow's own smoothing, a person walking to a point */
  lookAt(at: [number, number] | null, dist = 14, secs = 1.5): Promise<void> {
    this.focus = at ? { x: at[0], z: at[1], dist } : null;
    return new Promise((r) => setTimeout(r, secs * 1000));
  }
  walkTo(who: string, to: [number, number]): Promise<void> {
    // the hero too (lot L6, FE-8: the one who opens the Lanterns' parade walks to the hall's stage), a little quicker than the people
    const a = who === 'player' ? this.player : [...this.who].find(([, id]) => id === who)?.[0];
    if (!a) return Promise.resolve();
    return new Promise((done) => this.walking.set(a, { to, done, speed: who === 'player' ? 2.2 : 1.5 }));
  }
  /** a unit step (dx, dz) of the hero on screen (x to the right, y up, in units of half the height) and its share along the camera's right */
  private screenStep(dx: number, dz: number, p: THREE.Vector3 = this.player.pos): [number, number, number] {
    const c = this.camera;
    c.updateMatrixWorld();
    this.ndc.set(p.x, p.y, p.z).project(c);
    const x0 = this.ndc.x, y0 = this.ndc.y;
    this.ndc.set(p.x + dx * 0.05, p.y, p.z + dz * 0.05).project(c);
    const m = c.matrixWorldInverse.elements, rl = Math.hypot(m[0], m[8]) || 1;
    return [(this.ndc.x - x0) * c.aspect, this.ndc.y - y0, Math.abs(dx * m[0] + dz * m[8]) / rl / (Math.hypot(dx, dz) || 1)];
  }

  /** a cutscene's walker this frame, straight to its point then idle facing the camera (false: none walking) */
  private scripted(a: Actor, dt: number): boolean {
    const w = this.walking.get(a);
    if (!w) return false;
    const dx = w.to[0] - a.pos.x, dz = w.to[1] - a.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.08) { a.anim = 'idle' as Anim; a.dir = 'down'; this.walking.delete(a); w.done(); return true; }
    const v = Math.min(d, w.speed * dt);
    a.pos.x += (dx / d) * v; a.pos.z += (dz / d) * v; a.anim = 'walk' as Anim; a.t += a === this.player ? dt : 0;
    a.dir = Math.abs(dx) > Math.abs(dz) * 1.2 ? 'side' : dz > 0 ? 'down' : 'up'; a.flip = dx > 0;
    return true;
  }

  /** the way out the hero is walking through: past the end of its lane with a key held (journal Passe VP5) */
  exitTaken(): PlazaExit | null {
    if (!this.moving || this.locked) return null;
    const { x, z } = this.player.pos;
    return this.place.exits.find((e) => x >= e.out.x0 && x <= e.out.x1 && z >= e.out.z0 && z <= e.out.z1 && x >= e.lane.x0 - 0.01 && x <= e.lane.x1 + 0.01 && z >= e.lane.z0 - 0.01 && z <= e.lane.z1 + 0.01) ?? null;
  }

  /** where a person stands now (null: not on the square) */
  spotOf(who: string): [number, number] | null { const a = [...this.who].find(([, id]) => id === who)?.[0]; return a ? [a.pos.x, a.pos.z] : null; }

  /** the person the hero stands next to, if any (the play mode's E) */
  nearby(): string | null {
    let best: string | null = null, bd = 2.2 * 2.2;
    for (const a of this.people) {
      if (a.hidden) continue;
      // (a walker of the crowd is the town's passers-by when the page says so: lot L5)
      const w = this.who.get(a) ?? (this.opts.folk && a.role === 'crowd' && !a.hidden ? 'folk' : null); if (!w) continue;
      const d = (a.pos.x - this.player.pos.x) ** 2 + (a.pos.z - this.player.pos.z) ** 2; if (d < bd) { bd = d; best = w; }
    }
    return best;
  }

  /** the walkers who may greet the hero and the people standing whom `standing` keeps (lot L5, src/ui/hails.ts): a crowd walker by its order on the page, a
   *  person by its id; stopping a walker holds it at its place a while, turning it sets its view */
  hailWalkers(standing: (who: string) => boolean): HailWalker[] {
    const out: HailWalker[] = [];
    const face = (a: Actor) => (dx: number, dz: number) => { if (Math.abs(dx) > Math.abs(dz) * 1.2) { a.dir = 'side'; a.flip = dx > 0; } else { a.dir = dz > 0 ? 'down' : 'up'; a.flip = false; } };
    for (const a of this.people) {
      const who = this.who.get(a);
      if (a.role === 'crowd' && !a.hidden) out.push({ key: a.id - 200, pos: a.pos, height: a.height * a.scale, stop: (secs) => { const b = a.behaviour; if (b) b.wait = Math.max(b.wait ?? 0, secs); }, face: face(a) });
      else if (who && standing(who) && !this.walking.has(a)) out.push({ key: who, pos: a.pos, height: a.height * a.scale, stop: () => {}, face: face(a) });
    }
    return out;
  }

  /** the seconds the square has really stepped (a frozen proof's page never steps: src/ui/hails.ts plays nothing there) */
  stepped = 0;

  update(dt: number): void {
    this.stepped += dt;
    this.time = this.frozen ?? this.time + dt;
    U.uTime.value = this.time;
    U.uMoonDir.value.copy(this.keyDir);
    if (dt > 0) this.walk(dt);
    this.applyCamera(dt > 0 ? dt : null);
    // a walker of the crowd whose feet leave the frame's bottom edge is not drawn (journal Passe VP6: « heads cut at the bottom edge »; the
    // follow camera passes behind the crowd on an open square)
    this.camera.updateMatrixWorld();
    for (const a of this.people) if (a.role === 'crowd') { this.ndc.copy(a.pos).project(this.camera); a.hidden = this.ndc.y < -0.97 || Math.abs(this.ndc.x) > 0.95; }
    const v = this.player.pos.clone().applyMatrix4(this.camera.matrixWorldInverse);
    // (the opening's camera focuses at its own distance: the hero is out of the picture)
    this.post.params.dofFocus = THREE.MathUtils.clamp(this.cinema ? this.cinema.dist : -v.z, 6, 40);
    this.lights.update(this.time, dt, this.camera);
    this.sprites.update([this.player, ...this.people], this.lights, this.camera, this.keyDir, null, this.player);
    this.particles.update(dt, this.time, this.camera, this.post.height, this.lights, null);
    this.weather?.update(this.time, this.camera, this.player.pos);
  }

  render(): void {
    if (this.disposed) return;
    const r = this.renderer, gpu = this.perf.gpu;
    this.bindShared();
    this.perf.beginFrame();
    r.info.reset();
    gpu.begin('reflection');
    this.reflection.update(r, this.scene, this.camera);
    this.post.render(this.scene, this.camera, this.time, gpu);
    gpu.end(); gpu.poll();
    this.perf.endFrame(r);
    this.frameCount++;
  }

  /** the review / proof pose (tools/plaza-shots.mjs): the hero at (x, z), the camera settled on it at once (no easing), one frame drawn */
  posePlayer(x: number, z: number, dir: Dir = 'up'): void {
    this.player.pos.set(x, 0, z); this.player.dir = dir; this.player.anim = 'idle' as Anim;
    this.focus = null; this.framing = null;
    this.update(0); this.render();
  }

  start(): void {
    const loop = (t: number) => {
      if (this.frameCap.shouldRender(t)) { const now = performance.now(), dt = Math.min(0.05, (now - this.lastT) / 1000); this.lastT = now; this.update(dt); this.render(); }
      requestAnimationFrame(loop);
    };
    this.lastT = performance.now();
    requestAnimationFrame(loop);
  }

  snapshot(): Record<string, unknown> {
    const p = this.perf;
    return {
      kind: this.opts.kind, visibility: this.vis, ...(this.weather ? { weather: { ...this.weather.p, drops: this.weather.drops() } } : {}), fps: p.fps, frameMs: p.frameMs, drawCalls: p.drawCalls, triangles: p.triangles, placeTriangles: this.place?.stats.triangles, instances: this.place?.stats.instances, bunting: this.place ? { tier: this.place.stats.bunting, garlands: this.place.stats.garlands } : null,
      buildings: this.place?.stats.buildings, generatorMs: this.buildMs, lights: this.lights.sources.length, lightsActive: this.lights.active, people: this.people.length,
      baked: this.people.filter((a) => this.atlas.baked.has(a.spec)).map((a) => a.spec), generated: this.people.filter((a) => !this.atlas.baked.has(a.spec)).map((a) => a.spec),
      player: { x: +this.player.pos.x.toFixed(2), z: +this.player.pos.z.toFixed(2), spec: this.player.spec }, framing: this.framing?.id ?? null, atlas: `${this.atlas.width}x${this.atlas.height} + baked ${this.atlas.bakedWidth}x${this.atlas.bakedHeight}`,
    };
  }
}
