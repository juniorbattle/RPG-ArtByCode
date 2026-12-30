import * as THREE from 'three';
import { MaterialLibrary } from '../../src/materials/MaterialLibrary';
import { setTournamentHeraldry } from '../../src/materials/CanvasArt';
import { defaultPainters } from '../../src/materials/PainterPool';
import { PostFX } from '../../src/atmosphere/PostFX';
import { MoonShadow, PlanarReflection } from '../../src/atmosphere/ShadowAndReflection';
import { LightRig, type LightSource } from '../../src/atmosphere/LightRig';
import { ParticleSystem } from '../../src/atmosphere/Particles';
import { U } from '../../src/atmosphere/SceneUniforms';
import { buildSky } from '../../src/atmosphere/Sky';
import { applyPose, type CamPose } from '../../src/app/CameraRig';
import { FrameCap } from '../../src/app/FrameCap';
import { PIXEL_WORLD, SpriteRenderer, type Actor } from '../../src/characters/SpriteRenderer';
import type { Anim } from '../../src/characters/SpriteGenerator';
import { decodePng, sha256 } from '../../src/characters/BakedDecode';
import { namedFrames } from '../../src/characters/FighterSkins';
import { sheetSkin } from '../../src/characters/FighterSkinCast';
import { heroSheetLook } from '../../src/characters/HeroLookCast';
import { buildArena, type ArenaBuild } from '../../src/arena/ArenaScene';
import { buildArenaAtlas, type ArenaSpriteSet } from '../../src/arena/FighterArt';
import { bakedFaces, edgeFor, installSheets, shadeFor, type InstalledSheets, type Seat, type SheetSource } from '../../src/arena/CombatSheets';
import { installStands, type Stands } from '../../src/arena/StandsCast';
import { CineBackdrop, CineRun, type CineHost } from '../../src/arena/cineDirector';
import type { CineMoment } from '../../src/arena/cine';
import { FX_EXPOSURE, FxEngine, type FxHooks } from '../../src/arena/fx/FxEngine';
import { FxDirector } from '../../src/arena/fx/FxDirector';
import { FX_PALETTES } from '../../src/arena/fx/fxPalettes';
import { eclatTint } from '../../src/arena/fx/eclat';
import type { EclatShape } from '../../src/arena/fx/eclatShapes';
import { createGuards, type Guards, type HeldWard } from '../../src/arena/fx/guards';
import { createSupports, type Supports } from '../../src/arena/fx/supports';
import { SUPPORT_OF } from '../../src/arena/fx/supportShapes';
import { GUARD_OF } from '../../src/arena/fx/guardShapes';
import { RECIPES, blowRecipe, cineRecipe, eclatsOf, recipeOf, type FxRecipe } from '../../src/arena/fx/fxRecipes';
import { FOES, MOVES } from './data';
import { smoothDamp } from '../../src/characters/motion';
import type { Side } from './rules';

/** The mock-up's stage (journal Passe TM7): the game's arena, its approved combat sheets and its effects, read as they are, for any number of fighters. Nothing of src/ is
 *  changed; what the arena's own page does for two seats is done here for each fighter: a place on the floor, a pose, a lunge toward its target, a blow taken. The sheets go
 *  two by two on the game's own pages of sprites (a hero on the seat `ren`, an opponent on the seat `marek`). It knows nothing of the rules: the page tells it what to show. */

const png = import.meta.glob('../../art-lab/characters/exports/{hero,orla,ilse,vessa,rhosk,marek}-x3-combat.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const json = import.meta.glob('../../art-lab/characters/exports/{hero,orla,ilse,vessa,rhosk,marek}-x3-combat.json', { import: 'default' }) as Record<string, () => Promise<unknown>>;
const man = import.meta.glob('../../art-lab/characters/manifests/{hero,orla,ilse,vessa,rhosk,marek}-x3-combat.manifest.json', { import: 'default' }) as Record<string, () => Promise<{ approved: boolean; runtimeUse: string }>>;
const pack = import.meta.glob('../../art-lab/characters/provenance/{hero,orla,ilse,vessa,rhosk,marek}-x3-combat/PROVENANCE.json', { import: 'default' }) as Record<string, () => Promise<{ files: Record<string, string> }>>;
const pick = <T>(t: Record<string, T>, id: string): T => { const k = Object.keys(t).find((p) => p.includes(`/${id}.`) || p.includes(`/${id}/`)); if (!k) throw new Error(`${id}: not found`); return t[k]; };
const sheetId = (who: string): string => (who === 'ren' ? 'hero-x3-combat' : `${who}-x3-combat`);

/** a fighter's approved combat sheet, checked against its provenance pack as the game does */
async function source(seat: Seat, who: string): Promise<SheetSource> {
  const id = sheetId(who), manifest = await pick(man, id)();
  if (!manifest.approved || manifest.runtimeUse !== 'production') throw new Error(`${id}: not approved for production`);
  const bytes = new Uint8Array(await (await fetch(pick(png, id))).arrayBuffer()), meta = await pick(json, id)(), want = (await pick(pack, id)()).files[`art-lab/characters/exports/${id}.png`];
  const { fw, fh, frames } = namedFrames(await decodePng(bytes), meta, true), skin = who === 'ren' ? heroSheetLook(id, frames, fw, fh) : sheetSkin(id, frames, fw, fh);
  const at = new Map(frames.map((f, n) => [f.name, n]));
  return { seat, id, png: bytes, json: meta, sha256: want, runtimeUse: manifest.runtimeUse, ...(skin ? { recolor: (frame: string, rgba: Uint8Array) => { const n = at.get(frame); return n === undefined ? rgba : skin(n, rgba); } } : {}) };
}

/** a care or an item is drawn, and heard, as the game's own support nearest to it */
const LOOK: Record<string, string> = { baume: 'q_remedy', fiole: 'k_focus', sels: 'n_wind', huile: 's1' };
const CHAR = 1.42, FIGURE = 2.75;
const NIGHT_MOON = new THREE.Color(0.27, 0.37, 0.58), rad = THREE.MathUtils.degToRad;
const MOON_DIR = new THREE.Vector3(Math.sin(rad(4)) * Math.cos(rad(6.5)), Math.sin(rad(6.5)), -Math.cos(rad(4)) * Math.cos(rad(6.5))).normalize();
const smooth = (x: number): number => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** where each stands: the heroes on the left, the opponents on the right, all of them within reach */
export const PLACES = {
  duel: { heroes: [[-2.2, 0]], foes: [[2.2, 0]] },
  equipe: { heroes: [[-2.0, 0.55], [-4.1, -1.25], [-6.6, 0.3]], foes: [[2.0, 0.55], [4.1, -1.25], [6.6, 0.3]] },
  boss: { heroes: [[-1.7, 0.55], [-3.8, -1.25], [-6.1, 0.3]], foes: [[3.3, 0.2]] },
};
export type PlaceId = keyof typeof PLACES;
/** the exchange as one passage of arms (journal Passe TM24): the two who trade blows stand this far from the middle of their fight (m), a blow moves that middle toward the one struck,
 *  the camera comes closer, and each leaps back to its place at the end */
const MELEE = { half: 1.28, push: { light: 0.26, heavy: 0.5, guard: 0.14, parry: -0.34 }, most: { duel: 1.15, equipe: 0.7, boss: 0.9 }, aside: 1.0, near: { duel: 0.75, equipe: 0.7, boss: 0.86 }, lift: 0.17, yaw: 4, leap: 0.34 };

/** what the page asks a fighter to show now (the rules' state, read by view.ts) */
export interface Pose {
  /** at rest: standing, preparing a move (its first frame held), on guard, about to dodge, broken, down, winner */
  k: 'stand' | 'prepare' | 'guard' | 'dodge' | 'broken' | 'down' | 'win';
  move?: string;
  /** an attack about to land: how far its run-up has gone (0 to 1), toward whom */
  run?: number; tgt?: string;
}
export interface Unit {
  key: string; who: string; side: Side; i: number; actor: Actor; seat: Seat; set: Cast;
  x: number; z: number; homeX: number; homeZ: number;
  off: number; knock: number; flash: number; pose: Pose; after: { clip: string; t: number; hold: number } | null; downAt: number; dim: number; dimTo: number; lit: { shape: EclatShape; element: string; t: number } | null;
  ward: HeldWard | null; hop: number; /** how much taller than the others */ big: number; /** its blows of this exchange (each its own gesture) */ nth: number; /** the leap back to its place, the time left */ leap: number; path: Array<{ t: number; x: number; z: number; anim: Anim }>; ghosts: Actor[];
}
interface Cast { set: ArenaSpriteSet; sheets: InstalledSheets; sprites: SpriteRenderer }
interface Slot { src: LightSource; t: number; dur: number }
export interface Blow { from: string; to: string; move: string; res: 'touche' | 'garde' | 'parade' | 'esquive'; crit: boolean; ko: boolean; /** the blow that ends the fight */ last?: boolean }

function overlay(css: string): HTMLDivElement {
  const el = document.createElement('div'); el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;${css}`; document.body.append(el); return el;
}

export class Stage {
  readonly renderer: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 900);
  readonly post: PostFX; readonly cap = new FrameCap();
  private shadow = new MoonShadow(2048); private reflection = new PlanarReflection(); private lights = new LightRig();
  private lib!: MaterialLibrary; private arena!: ArenaBuild; private sky!: THREE.Object3D; private particles!: ParticleSystem; private stands: Stands | null = null;
  private casts = new Map<string, Cast>(); private portraits = new Map<string, HTMLCanvasElement>();
  units = new Map<string, Unit>(); place: PlaceId = 'duel';
  time = 0; reduced = false; private lite = false;
  private engine!: FxEngine; private director!: FxDirector; private guards!: Guards; private supports!: Supports; private cared: Partial<Record<Seat, string>> = {}; private slots: Slot[] = [];
  private seatOf: Record<Seat, string> = { ren: '', marek: '' };
  private flashEl = overlay(''); private flash = { t: 0, dur: 0, peak: 0 };
  private shake = 0; private punch = { t: 0, dur: 0, x: 0, amount: 0 }; private slowLeft = 0; private fxScale = 1; private lean = 0; leanTo = 0; private closer = 0; closerTo = 0;
  /** the pair that trades blows now, where the middle of their fight has moved to, how far the camera has come (0 to 1) */
  private pair2: [string, string] | null = null; private middle = 0; private act = [0, 0]; private follow = [0, 0]; private turn = [0, 0]; private side = 0;
  private cine: CineRun | null = null; private backdrop!: CineBackdrop; private cineWho: Record<Seat, string> = { ren: '', marek: '' };
  /** the band's sounds, when the page has them */
  onSound: (e: Record<string, unknown>) => void = () => {};

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, alpha: false });
    this.renderer.autoClear = false; this.renderer.info.autoReset = false;
    this.post = new PostFX(this.renderer);
    this.scene.add(this.camera); this.camera.layers.enable(2);
    window.addEventListener('resize', () => this.resize());
  }

  async load(progress: (what: string, k: number) => void): Promise<void> {
    this.cap.probe();
    setTournamentHeraldry(true);
    this.lib = await MaterialLibrary.build(this.renderer, (l, f) => progress(l, f * 0.8), defaultPainters());
    this.cap.endProbe();
    this.sky = buildSky(null); this.scene.add(this.sky);
    this.reflection.clipY = 0; U.uMoonDir.value.copy(MOON_DIR); U.uMoonCol.value.copy(NIGHT_MOON);
    this.arena = buildArena(this.lib, 1842, {}); this.scene.add(this.arena.group);
    for (const l of this.arena.lights) this.lights.add(l, 'static', Math.abs(Math.sin(l.pos[0] * 12.9 + l.pos[2] * 78.2)));
    progress('fighters', 0.86);
    this.stands = await installStands({ charScale: CHAR, edgeGain: 1, shade: shadeFor(null) }); this.scene.add(this.stands.group);
    this.particles = new ParticleSystem(this.lib); this.particles.setEmitters(this.arena.emitters); this.scene.add(this.particles.group);
    this.effects(); this.backdrop = new CineBackdrop(this.scene);
    this.resize(); this.lights.update(0, 0, this.camera);
    this.shadow.update(this.renderer, this.scene, new THREE.Vector3(0, 3.5, -6), MOON_DIR, 24, 9);
  }

  private effects(): void {
    FX_EXPOSURE.value = 0.5;
    this.slots = [0, 1, 2].map(() => { const src = this.lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 2, radius: 8, kind: 'steady', priority: 11 }, 'fx', 0); src.scale = src.targetScale = 0; return { src, t: 0, dur: 0 }; });
    const hooks: FxHooks = {
      shake: (m) => { this.shake = Math.max(this.shake, m); },
      flash: (color, opacity, duration = 0.18) => { this.flashEl.style.background = color; this.flash = { t: 0, dur: duration, peak: opacity }; },
      light: (position, color, intensity, duration, distance) => {
        const s = this.slots.reduce((a, b) => (a.dur <= 0 ? a : b.dur <= 0 ? b : a.t / a.dur > b.t / b.dur ? a : b));
        s.src.pos.copy(position); s.src.color.set(color); s.src.intensity = Math.min(2.8, intensity / 7); s.src.radius = distance * 0.8; s.t = 0; s.dur = duration;
      },
      slowmo: (scale, duration) => { this.fxScale = scale; this.slowLeft = duration; },
      speedLines: () => {},
      punch: (point, duration, hold) => { this.punch = { t: 0, dur: duration, x: point.x, amount: hold ? 1.5 : 1 }; },
    };
    this.engine = new FxEngine(this.scene, this.camera, hooks); this.director = new FxDirector(this.engine);
    this.guards = createGuards(this.scene, this.lights, FX_EXPOSURE, ['m_aegis', 'm_hide', 'm_bulwark'], (seat) => { const u = this.units.get(this.seatOf[seat]); return u ? u.set.sheets.behind(u.seat, u.actor.anim as string) * PIXEL_WORLD * CHAR : 0; });
    this.supports = createSupports(this.scene, this.lights, FX_EXPOSURE, ['k_cry', 'q_remedy', 'c_brink', 'm_prayer', 'n_wind', 'k_focus', 's1'], (seat) => { const u = this.units.get(this.cared[seat] ?? ''); return u ? u.set.sheets.behind(u.seat, u.actor.anim as string) * PIXEL_WORLD * CHAR : 0; });
    this.engine.warm(new THREE.Vector3(0, -3, 0), eclatsOf(Object.keys(MOVES).filter((m) => recipeOf(m))));
  }

  /** the two sheets a pair of fighters shares, once */
  private async pair(hero: string, foe: string): Promise<Cast> {
    const id = `${hero}/${foe}`, done = this.casts.get(id);
    if (done) return done;
    const set = buildArenaAtlas(1842, 1, foe, false);
    const [a, b] = await Promise.all([source('ren', hero), source('marek', foe)]);
    const sheets = await installSheets(set, [a, b], edgeFor(null), { pose: () => null, shade: shadeFor(null) });
    const sprites = new SpriteRenderer(set.atlas, 12, sheets.frame); sprites.charScale = CHAR; sheets.attach(sprites);
    this.scene.add(sprites.group);
    for (const who of [hero, foe]) if (!this.portraits.has(who)) {
      const box = { portraits: {} } as unknown as ArenaSpriteSet; await bakedFaces(box, who === 'ren' ? foe : who);
      for (const [w, c] of [[who === 'ren' ? foe : who, box.portraits.marek], ['ren', box.portraits.ren]] as const) if (c && !this.portraits.has(w)) this.portraits.set(w, c);
    }
    const cast = { set, sheets, sprites }; this.casts.set(id, cast); return cast;
  }
  /** the faces of fighters not on the floor yet */
  async faces(who: readonly string[]): Promise<void> { await Promise.all(who.filter((w) => !this.portraits.has(w)).map(async (w) => { const box = { portraits: {} } as unknown as ArenaSpriteSet; await bakedFaces(box, w); if (box.portraits.marek) this.portraits.set(w, box.portraits.marek); })); }
  face(who: string): HTMLCanvasElement | null { return this.portraits.get(FOES[who]?.body ?? who) ?? null; }

  /** the fighters of a trial on their places */
  async cast(place: PlaceId, heroes: readonly string[], who: readonly string[]): Promise<void> {
    const foes = who.map((f) => FOES[f].body ?? f), pairs: Array<[string, string]> = heroes.length === 1 ? [[heroes[0], foes[0]]] : heroes.map((h, i) => [h, ['rhosk', 'vessa', 'marek'][i]]);
    const casts = await Promise.all(pairs.map(([h, f]) => this.pair(h, f)));
    for (const c of this.casts.values()) c.sprites.update([], this.lights, this.camera, MOON_DIR, null, null as never);
    this.place = place; this.units.clear(); this.clear();
    const who_ = new Map(who.map((f, i) => [`E${i}`, f]));
    const add = (who: string, side: Side, i: number): void => {
      const n = pairs.findIndex((p) => p[side === 'P' ? 0 : 1] === who), seat: Seat = side === 'P' ? 'ren' : 'marek', key = `${side}${i}`;
      const [x, z] = PLACES[place][side === 'E' ? 'foes' : 'heroes'][i];
      const big = (side === 'E' && FOES[(who_.get(key) ?? who)]?.big) || 1, actor: Actor = { id: (side === 'P' ? 10 : 20) + i, spec: seat, role: 'fighter', detail: 'hero', pos: new THREE.Vector3(x, 0, z), facing: 'side', dir: 'side', flip: side === 'P', anim: 'idle.0' as Anim, t: 0, speed: 0, tint: [1, 1, 1], scale: big, height: 1.95 * big, radius: 0.4 };
      this.units.set(key, { key, who, side, i, actor, seat, set: casts[n], x, z, homeX: x, homeZ: z, off: 0, knock: 0, flash: 0, pose: { k: 'stand' }, after: null, downAt: -1, dim: 1, dimTo: 1, lit: null, ward: null, hop: 0, big, nth: 0, leap: 0, path: [], ghosts: [] });
    };
    heroes.forEach((h, i) => add(h, 'P', i)); foes.forEach((f, i) => add(f, 'E', i));
    const prev = this.renderer.getRenderTarget(); this.renderer.setRenderTarget(this.post.sceneRT); this.update(0); const linked = this.renderer.compileAsync(this.scene, this.camera); this.renderer.setRenderTarget(prev); await linked;
    this.render(); this.engine.settle();
  }
  clear(): void {
    this.cine?.dispose(); this.cine = null; this.engine.clear(); this.guards.clear(); this.supports.clear(); this.cared = {}; this.flash.dur = 0; this.flashEl.style.opacity = '0'; this.shake = 0; this.punch.dur = 0; this.slowLeft = 0; this.fxScale = 1; this.leanTo = this.closerTo = 0; this.pair2 = null; this.middle = 0; this.act = [0, 0]; this.follow = [0, 0]; this.turn = [0, 0];
    for (const s of this.slots) { s.dur = 0; s.src.scale = s.src.targetScale = 0; }
  }

  /** the next blow is between these two: they meet, the others make room; the same two again stay where the fight has taken them */
  engage(from: string, to: string): void {
    const f = this.units.get(from), g = this.units.get(to); if (!f || !g || this.cine) return;
    this.pair2 = [from, to]; this.side = f.side === 'P' ? 1 : -1; const P = PLACES[this.place], z = this.place === 'duel' ? 0 : 0.5;
    for (const u of this.units.values()) {
      const s = u.side === 'P' ? -1 : 1, [x, z0] = P[u.side === 'E' ? 'foes' : 'heroes'][u.i];
      if (u === f || u === g) { u.homeX = this.middle + s * MELEE.half * (u.big > 1 ? 1.6 : 1); u.homeZ = z; } else { u.homeX = x + (this.place === 'duel' ? 0 : s * MELEE.aside); u.homeZ = Math.min(z0, -0.5); }
    }
  }
  /** the exchange is over: everybody back to its place, in one leap for those who fought */
  part(): void {
    if (!this.pair2) return; this.pair2 = null; this.middle = 0; const P = PLACES[this.place];
    for (const u of this.units.values()) { [u.homeX, u.homeZ] = P[u.side === 'E' ? 'foes' : 'heroes'][u.i]; u.nth = 0; if (Math.abs(u.x - u.homeX) > 0.7 && u.pose.k !== 'down' && !this.reduced) u.leap = MELEE.leap; }
  }

  /** a hero steps before the one it covers; without one, everybody goes back to its own place */
  cover(key: string | null, who = ''): void {
    const P = PLACES[this.place]; if (this.pair2) return;
    for (const u of this.units.values()) { const [x, z] = P[u.side === 'E' ? 'foes' : 'heroes'][u.i]; if (u.key === key) { const g = this.units.get(who)!; u.homeX = g.homeX + (u.side === 'P' ? 1.05 : -1.05); u.homeZ = g.homeZ + 0.25; } else { u.homeX = x; u.homeZ = z; } }
  }

  /** how far a body has to go so that its frame's blade reaches its target (m) */
  private reach(u: Unit, clip: string): number { return (u.set.set.reach[`${u.seat}/${clip}`] ?? 20) * PIXEL_WORLD * CHAR * u.big; }
  private clipOf(move: string, nth = 0): 'strike' | 'heavy' | 'skillOff' | 'skillDef' { const m = MOVES[move]; return m?.ward || m?.care ? 'skillDef' : move === 'attaque' ? (['strike', 'skillOff', 'heavy'] as const)[nth % 3] : move === 'elan' ? 'heavy' : 'skillOff'; }
  private hitFrame(clip: string): number { return clip === 'strike' ? 1 : 2; }

  /** a blow lands: its drawing, the light, the one struck thrown back; the striker follows through (`drawn`: its drawing already started, ahead of it) */
  blow(b: Blow, drawn = false): void {
    const f = this.units.get(b.from)!, g = this.units.get(b.to)!, clip = this.clipOf(b.move, f.nth++), M = MELEE.push, most = MELEE.most[this.place];
    this.middle = Math.max(-most, Math.min(most, this.middle + (f.side === 'P' ? 1 : -1) * (b.res === 'touche' ? (b.crit || MOVES[b.move]?.cost > 0 || MOVES[b.move]?.weight === 'lourd' ? M.heavy : M.light) : b.res === 'garde' ? M.guard : b.res === 'parade' ? M.parry : 0)));
    f.after = { clip, t: 0, hold: 0.34 };
    const heavy = MOVES[b.move]?.weight === 'lourd' || MOVES[b.move]?.cost > 0, who = f.seat;
    const snd = (e: Record<string, unknown>): void => this.onSound(e);
    if (b.res === 'touche') {
      g.after = { clip: 'hit', t: 0, hold: b.crit || heavy ? 0.42 : 0.3 }; g.knock = -(b.crit ? 0.7 : heavy ? 0.5 : 0.26); g.flash = 1;
      if (!drawn) { const own = MOVES[b.move]?.cost > 0 ? recipeOf(b.move) : undefined, r = own ?? blowRecipe(who === 'ren' ? 'heavy' : 'm_heavy', b.move === 'elan' || b.crit ? 'heavy' : 'light', who); this.play(own ? r : b.move === 'elan' || b.crit ? r : blowRecipe('', 'light', who), f, g); }
      this.shake = Math.max(this.shake, b.crit ? 1.15 : heavy ? 0.8 : 0.4);
      snd({ type: 'impact', from: f.seat, to: g.seat, action: MOVES[b.move]?.cost > 0 ? b.move : b.move === 'elan' ? 'heavy' : 'light', kind: b.move === 'attaque' ? 'light' : b.move === 'elan' ? 'heavy' : 'skill', result: 'hit', damage: 20, crit: b.crit, hp: 1, total: 0 });
    } else if (b.res === 'garde') {
      g.after = { clip: 'block', t: 0, hold: 0.3 }; g.knock = heavy ? -0.36 : -0.14; this.play(RECIPES[heavy ? 'guardHeavy' : 'guard'], f, g); this.shake = Math.max(this.shake, heavy ? 0.5 : 0.25);
      snd({ type: 'impact', from: f.seat, to: g.seat, action: '', kind: heavy ? 'heavy' : 'light', result: 'guarded', damage: 1 });
    } else if (b.res === 'parade') {
      g.after = { clip: 'block', t: 0, hold: 0.5 }; g.flash = 0.8; f.knock = -0.75; f.after = { clip: 'hit', t: 0, hold: 0.6 }; this.play(RECIPES.guardHeavy, f, g); this.engine.after(0.06, () => this.play(cineRecipe('glint', 'gold'), g, g)); this.shake = Math.max(this.shake, 0.9);
      snd({ type: 'parry', who: g.seat });
    } else {
      g.after = { clip: 'dodge', t: 0, hold: 0.42 }; g.hop = 1; snd({ type: 'impact', from: f.seat, to: g.seat, action: '', kind: 'light', result: 'dodged', damage: 0 });
    }
    if (b.ko) { g.downAt = this.time; this.engine.after(0.05, () => this.play(RECIPES.ko, f, g)); snd(b.last ? { type: 'ko', who: g.seat } : { type: 'break', who: g.seat }); }
  }
  /** a move whose drawing starts before its blow (its recipe's lead, s) */
  leadOf(move: string): number { return MOVES[move]?.cost > 0 ? recipeOf(move)?.lead ?? 0 : 0; }
  ahead(from: string, to: string, move: string): void { const r = recipeOf(move); if (r) this.play(r, this.units.get(from)!, this.units.get(to)!); }
  /** what a fighter does on itself, or a state that takes hold of it */
  sign(key: string, what: 'break' | 'ward' | 'rage' | 'care' | 'open' | 'cut' | 'daze' | 'prepare' | 'enter', move?: string, until = 0, t = 0): void {
    const u = this.units.get(key)!;
    if (what === 'break') { this.play(RECIPES.break, u, u); u.after = { clip: 'hit', t: 0, hold: 0.5 }; this.shake = Math.max(this.shake, 1.2); this.onSound({ type: 'break', who: u.seat }); }
    else if (what === 'ward' && move) { this.seatOf[u.seat] = key; const shape = GUARD_OF[move]; if (shape) this.guards.cast(shape, u.seat); const r = recipeOf(move); if (r) this.play(r, u, u); u.ward = { id: move, since: t, until, hit: -9, end: null }; u.after = { clip: 'skillDef', t: 0, hold: 0.6 }; this.onSound({ type: 'effect', who: u.seat, action: move, family: 'defensive' }); }
    else if (what === 'care' && move) { const look = LOOK[move] ?? move, shape = SUPPORT_OF[look]; this.cared[u.seat] = key; if (shape) this.supports.cast(shape, u.seat); if (MOVES[move].rank === 'objet') { this.play(cineRecipe('glint', 'gold'), u, u); this.punch = { t: 0, dur: 0.9, x: u.actor.pos.x, amount: 1 }; } this.onSound({ type: 'effect', who: u.seat, action: look, family: 'support' }); }
    else if (what === 'cut' || what === 'daze') { this.play(cineRecipe('glint', 'ice'), u, u); u.after = { clip: 'hit', t: 0, hold: 0.45 }; this.onSound({ type: 'stun', who: u.seat }); }
    else if (what === 'rage') { this.play(RECIPES.charge3, u, this.units.get('P0') ?? u); this.play(cineRecipe('dust', 'fire'), u, u); this.shake = Math.max(this.shake, 1.3); u.after = { clip: 'skillDef', t: 0, hold: 0.9 }; this.onSound({ type: 'break', who: u.seat }); }
    else if (what === 'enter') this.play(cineRecipe('dust', 'gold'), u, u);
    else if (what === 'prepare' && move && MOVES[move].cost > 0) { this.play(RECIPES[MOVES[move].rank === 'ultime' ? 'charge3' : MOVES[move].rank === 'super' ? 'charge2' : 'charge1'], u, this.units.get(u.side === 'P' ? 'E0' : 'P0') ?? u); }
  }
  private play(r: FxRecipe, f: Unit, g: Unit): void {
    const contact = g !== f ? this.reach(g, 'block.0') || 0.8 : undefined, mark = r.steps.find((s) => s.kind === 'eclat');
    if (g !== f && mark) g.lit = { shape: mark.p!.shape as EclatShape, element: r.element, t: 0 };
    this.director.play(r, { source: { position: f.actor.pos, height: FIGURE * f.big }, target: { position: g.actor.pos, height: FIGURE * g.big }, contact });
  }

  /** the game's own cinematic of an ultimate or a super that lands in full, between two fighters; `done` when the arena is back, its blow told */
  cinematic(from: string, to: string, move: string, dmg: number, o: { name: string; fighter: string; place: string; crit: boolean; ko: boolean; skip: string }, told: () => void): void {
    const f = this.units.get(from)!, g = this.units.get(to)!, who = f.seat, other = g.seat;
    this.cineWho = { [who]: from, [other]: to } as Record<Seat, string>;
    const m: CineMoment = { tier: MOVES[move].rank === 'ultime' ? 'ultra' : 'super', who, to: other, action: move, role: '', t: 0, end: 0, hits: 1, damage: dmg, inBreak: o.crit, inOpen: o.crit, ko: o.ko, blows: [{ t: 0, damage: dmg, hp: o.ko ? 0 : 1 }] };
    const at = (s: Seat): Unit => this.units.get(this.cineWho[s])!;
    const fighters = { [who]: f.actor, [other]: g.actor } as Record<Seat, Actor>;
    const host: CineHost = {
      scene: this.scene, camera: this.camera, fighters,
      show: (a, seat, frame) => { a.tint = [...a.tint] as [number, number, number]; at(seat).set.sheets.show(a, at(seat).seat, frame); },
      world: (v) => { this.arena.group.visible = v; this.sky.visible = v; this.particles.group.visible = v; if (this.stands) this.stands.group.visible = v; this.alone = !v; if (!v) f.actor.pos.z = g.actor.pos.z = 0.1; },
      shadeLift: (k) => { for (const c of this.casts.values()) c.sprites.liftShade(k); },
      play: (id, on, by) => {
        const r = RECIPES[id] ?? recipeOf(id); if (!r) return;
        if (on !== by) this.play(r, at(by), at(on)); else this.play(r, at(on), at(on));
      },
      cue: (kind, on, by, action, n) => { const r = cineRecipe(kind, recipeOf(action)?.element ?? 'gold', n); if (kind === 'cut') this.play(r, at(by), at(on)); else this.play(r, at(on), at(on)); },
      lead: (a) => recipeOf(a)?.lead ?? 0,
      palette: (a, w) => { const P = FX_PALETTES[recipeOf(a)?.element ?? (w === 'ren' ? 'gold' : 'fire')]; return { edge: P.edge, light: P.light }; },
      sound: (e) => this.onSound(e), portrait: (seat) => this.face(at(seat).who),
      skillName: () => o.name, fighterName: () => o.fighter, place: () => o.place, skipLine: () => o.skip,
      basePose: () => this.framed(), home: (seat) => (seat === 'ren' ? -2.1 : 2.1), lunge: (seat) => Math.max(0, 4.2 - this.reach(at(seat), 'skillOff.2') - 0.12), floor: (seat) => at(seat).actor.pos.x,
      settle: (s, off, struck, knock) => { at(s).off = off; at(struck).knock = -knock; },
      catchUp: () => { if (m.tier === 'ultra') for (const u of [f, g]) { u.off = 0; u.x = u.homeX; u.z = u.actor.pos.z = u.homeZ; } told(); f.after = null; g.after = null; },
      tier: () => (MOVES[move].rank === 'ultime' ? 4 : 3),
    };
    this.cine = new CineRun(m, host, this.reduced, this.backdrop);
  }
  /** a cinematic plays: the page waits; « Passer » cuts it */
  playing(): boolean { return !!this.cine; }
  skip(): void { this.cine?.cut(); }
  private alone = false;

  private base(): CamPose {
    const team = this.place !== 'duel', a = window.innerWidth / Math.max(1, window.innerHeight);
    return { yaw: 0, pitch: rad(3.5), dist: (team ? 16.4 : 12.6) * Math.max(1, 1.62 / Math.max(team ? 0.7 : 1, a)), fov: 34, shift: 0, tx: team ? 0.1 : 0, ty: team ? 1.45 : 1.5, tz: -0.6 };
  }
  /** the frame the exchange is seen in: closer, on the fight's own middle, a slight turn toward the one who strikes */
  private framed(): CamPose {
    const P = this.base(), k = this.act[0]; P.dist *= 1 + (MELEE.near[this.place] - 1) * k; P.tx += this.follow[0] * k; P.ty += (this.place === 'duel' ? 0.05 : 0.12) * k; P.yaw += rad(MELEE.yaw) * this.turn[0] * k; const low = window.innerWidth < window.innerHeight ? 0.02 : MELEE.lift; P.shift = -(this.lift + (low - this.lift) * k); return P;
  }
  private cameraNow(dt: number): void {
    const on = this.pair2 && !this.reduced ? 1 : 0;
    this.act = smoothDamp(this.act[0], on, this.act[1], 0.2, dt); this.follow = smoothDamp(this.follow[0], this.middle * 0.75, this.follow[1], 0.22, dt); this.turn = smoothDamp(this.turn[0], on * -this.side, this.turn[1], 0.42, dt);
    const P = this.framed();
    this.lean += (this.leanTo - this.lean) * Math.min(1, dt * 3); this.closer += (this.closerTo - this.closer) * Math.min(1, dt * 3.5);
    P.tx += this.lean; P.dist -= this.closer;
    this.shake = Math.max(0, this.shake - dt * 4.5);
    if (this.shake > 0 && !this.reduced) { const a = this.shake * this.shake * 0.07, t = this.time * 53; P.tx += Math.sin(t * 1.7) * a; P.ty += Math.sin(t * 2.3 + 1.1) * a * 0.7; }
    if (this.punch.dur > 0) { this.punch.t += dt; const k = this.punch.t / this.punch.dur; if (k >= 1) this.punch.dur = 0; else if (!this.reduced) { const e = (k < 0.14 ? k / 0.14 : 1 - (k - 0.14) / 0.86) * this.punch.amount; P.dist -= 1.2 * e; P.tx += this.punch.x * 0.12 * e; P.ty -= 0.08 * e; } }
    applyPose(this.camera, P, window.innerWidth / Math.max(1, window.innerHeight));
  }
  /** the interface keeps the foot of the screen: the picture is shifted up by the lens (the perspective unchanged), so that the fighters stand whole above it (in half screens; less while the exchange plays, the commands gone) */
  lift = 0.35;

  /** a fighter's frame and place now */
  private present(u: Unit, dt: number): void {
    const a = u.actor, p = u.pose, face = u.side === 'P' ? 1 : -1, before = u.x;
    // toward its place on the floor (a switch, a call): quick, eased in and out by the distance left
    const k = 1 - Math.exp(-dt * (this.pair2 || u.leap > 0 ? 12 : 7.5)); u.x += (u.homeX - u.x) * k; u.z += (u.homeZ - u.z) * k;
    const walking = Math.abs(u.x - before) > 0.012;
    let frame: string;
    const t = this.time + u.i * 0.37 + (u.side === 'E' ? 0.2 : 0), beat = (rate: number): number => Math.floor(t * rate) % 2;
    const tgt = p.tgt ? this.units.get(p.tgt) : undefined, clip = p.move ? this.clipOf(p.move, u.nth) : 'strike', run = p.run ?? 0;
    if (u.after) { u.after.t += dt; if (u.after.t > u.after.hold) u.after = null; }
    if (p.k === 'down') { const e = this.time - (u.downAt < 0 ? this.time - 2 : u.downAt); frame = `ko.${e < 0.25 ? 0 : e < 0.6 ? 1 : 2}`; u.after = null; }
    else if (u.after) {
      const s = u.after.t;
      frame = u.after.clip === 'strike' ? (s < 0.14 ? 'strike.1' : 'strike.2') : u.after.clip === 'heavy' ? (s < 0.16 ? 'heavy.2' : 'heavy.3') : u.after.clip === 'skillOff' ? (s < 0.16 ? 'skillOff.2' : 'skillOff.3')
        : u.after.clip === 'skillDef' ? (s < 0.4 ? 'skillDef.1' : 'skillDef.2') : u.after.clip === 'block' ? (s < 0.14 ? 'block.1' : 'block.0') : u.after.clip === 'dodge' ? (s < 0.2 ? 'dodge.0' : 'dodge.1') : s < 0.15 ? 'hit.0' : 'hit.1';
    } else if (p.k === 'prepare') {
      if (clip === 'skillDef') frame = 'skillDef.0';
      else if (run > 0.35) frame = clip === 'strike' ? 'strike.0' : clip === 'heavy' ? 'heavy.1' : 'skillOff.1';
      else frame = u.who === 'ren' && MOVES[p.move!].cost > 0 ? `chargeHi.${beat(3.3)}` : u.who === 'ren' && p.move === 'attaque' ? `charge.${beat(2.5)}` : clip === 'strike' ? 'strike.0' : `${clip}.0`;
    } else if (p.k === 'guard') frame = 'block.0';
    else if (p.k === 'dodge') frame = u.who === 'ren' ? 'dodge.0' : 'ready.1';
    else if (p.k === 'broken') frame = beat(1.2) ? 'recover.0' : 'hit.1';
    else if (p.k === 'win') frame = `victory.${beat(1.6)}`;
    else frame = u.dimTo < 1 ? `idle.${beat(1.3)}` : `ready.${beat(1.5)}`;
    if (walking && !u.after && p.k === 'stand') frame = 'ready.1';
    u.leap = Math.max(0, u.leap - dt); if (u.leap > 0 && p.k !== 'down' && p.k !== 'broken') { frame = u.leap > MELEE.leap * 0.45 ? 'dodge.0' : 'dodge.1'; u.after = null; }
    const up = u.leap > 0 ? Math.sin((1 - u.leap / MELEE.leap) * Math.PI) * 0.42 : 0;
    // the lunge: from its place to its target's, the blade on it at the blow; then it comes back
    if (p.k === 'prepare' && tgt && run > 0) {
      const gap = Math.abs(tgt.x - u.x), A = Math.max(0, gap - this.reach(u, `${clip}.${this.hitFrame(clip)}`) - 0.12);
      u.off = Math.max(u.off * Math.exp(-dt * 5), A * smooth(run));
      a.pos.z = u.z + (tgt.z - u.z) * smooth(run) * 0.9 + 0.1;
    } else { if (!(u.after && u.after.t < 0.16 && /strike|heavy|skillOff/.test(u.after.clip))) u.off *= Math.exp(-dt * 5.5); a.pos.z += (u.z - a.pos.z) * Math.min(1, dt * 6); if (dt === 0) a.pos.z = u.z; }
    u.hop = Math.max(0, u.hop - dt / 0.45); const hop = u.hop > 0 ? Math.sin(Math.min(1, (1 - u.hop) * 1.25) * Math.PI) * 1.05 : 0;
    u.knock *= Math.exp(-dt * 6.5); u.flash = Math.max(0, u.flash - dt / 0.16);
    a.pos.x = u.x + face * (u.off + u.knock - hop); a.pos.y = up; a.ground = up > 0.01 ? 0 : undefined; a.flip = u.side === 'P'; a.hidden = false;
    u.dim += (u.dimTo - u.dim) * Math.min(1, dt * 5); if (dt === 0) u.dim = u.dimTo;
    let g: [number, number, number] = [1, 1, 1];
    if (u.lit) { u.lit.t += dt * this.fxScale; g = eclatTint(u.lit.shape, u.lit.element, u.lit.t, this.reduced) ?? g; if (u.lit.t > 1.5) u.lit = null; }
    for (const seat of ['ren', 'marek'] as Seat[]) if (this.seatOf[seat] === u.key) { const w = this.guards.tint(seat); if (w) g = [g[0] * w[0], g[1] * w[1], g[2] * w[2]]; }
    if (this.cared[u.seat] === u.key) { const w = this.supports.tint(u.seat); if (w) g = [g[0] * w[0], g[1] * w[1], g[2] * w[2]]; }
    const f = u.flash, back = Math.abs(a.pos.x) > 2.6 ? 1 + 0.5 * Math.min(1, (Math.abs(a.pos.x) - 2.6) / 1.2) : 1; a.tint = [(1 + 0.35 * f) * g[0] * u.dim * back, (1 + 0.3 * f) * g[1] * u.dim * back, (1 + 0.22 * f) * g[2] * u.dim * back];
    if (p.k === 'broken' && !u.after) a.tint = [a.tint[0] * 0.8, a.tint[1] * 0.78, a.tint[2] * 0.95];
    u.set.sheets.show(a, u.seat, frame); this.trail(u);
  }
  /** what a dash leaves behind it: three copies of the body on its path, darker and darker (none under the reduced motion) */
  private trail(u: Unit): void {
    const a = u.actor, t = this.time; u.path.push({ t, x: a.pos.x, z: a.pos.z, anim: a.anim }); while (u.path.length && t - u.path[0].t > 0.2) u.path.shift();
    while (u.ghosts.length < 3) u.ghosts.push({ ...a, id: 900 + u.actor.id * 4 + u.ghosts.length, pos: a.pos.clone(), noShadow: true, hidden: true });
    const back = u.path.find((p) => t - p.t <= 0.1) ?? u.path[0], fast = !this.reduced && u.pose.k !== 'down' && Math.abs(a.pos.x - back.x) > 0.55, c = u.side === 'P' ? [0.5, 0.62, 1.05] : [1.05, 0.42, 0.34];
    u.ghosts.forEach((g, n) => { const p = [...u.path].reverse().find((q) => t - q.t >= (n + 1) * 0.035); g.hidden = !fast || !p; if (g.hidden) return; const f = 0.6 - n * 0.17; g.pos.set(p!.x, a.pos.y, p!.z - 0.05 - 0.03 * n); g.anim = p!.anim; g.flip = a.flip; g.scale = a.scale; g.tint = [c[0] * f, c[1] * f, c[2] * f]; });
  }

  /** `clock`: the fight's own clock (the wards held are drawn on it) */
  update(dt: number, clock = 0): void {
    this.time += dt; U.uTime.value = this.time; U.uMoonDir.value.copy(MOON_DIR);
    const cine = this.cine; if (cine) { cine.update(dt * cine.scale()); if (cine.done) this.cine = null; }
    const on = !!this.cine?.stages(), acting = on ? new Set(Object.values(this.cineWho)) : new Set<string>();
    for (const u of this.units.values()) if (!acting.has(u.key)) this.present(u, dt);
    if (this.slowLeft > 0) { this.slowLeft -= dt; if (this.slowLeft <= 0) this.fxScale = 1; }
    this.engine.reduced = this.reduced; this.engine.pointScale = this.post.height * 0.83; this.engine.update(dt * this.fxScale);
    const seat = (s: Seat): Unit => this.units.get(this.seatOf[s]) ?? [...this.units.values()].find((u) => u.seat === s)!;
    const near = (s: Seat): Actor => (this.units.get(this.cared[s] ?? '') ?? seat(s)).actor;
    if (this.units.size) this.supports.update(dt * this.fxScale, { ren: near('ren'), marek: near('marek') }, this.camera, this.reduced, this.alone);
    if (this.units.size) this.guards.update(dt * this.fxScale, { ren: seat('ren').actor, marek: seat('marek').actor }, this.camera, this.reduced, this.alone, { t: clock, wards: { ren: seat('ren').ward, marek: seat('marek').ward } });
    for (const s of this.slots) { if (s.dur <= 0) continue; s.t += dt * this.fxScale; const k = s.t / s.dur, v = k >= 1 ? 0 : k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 1.6); s.src.scale = s.src.targetScale = v; if (k >= 1) s.dur = 0; }
    if (this.flash.dur > 0) { this.flash.t += dt; const k = this.flash.t / this.flash.dur; this.flashEl.style.opacity = String(k >= 1 || this.reduced ? 0 : this.flash.peak * (1 - k)); if (k >= 1) this.flash.dur = 0; }
    if (!on) this.cameraNow(this.cine ? 0 : dt);
    const v = (this.alone && this.units.get(this.cineWho.ren)?.actor.pos.clone().setY(1.6) || new THREE.Vector3(0, 1.2, 0)).applyMatrix4(this.camera.matrixWorldInverse);
    this.post.params.dofFocus = THREE.MathUtils.clamp(-v.z, 6, 40);
    this.lights.update(this.time, dt, this.camera);
    for (const c of this.casts.values()) {
      const list = [...this.units.values()].filter((u) => u.set === c && (!this.alone || acting.has(u.key))).flatMap((u) => (acting.has(u.key) ? [u.actor] : [u.actor, ...u.ghosts.filter((g) => !g.hidden)]));
      if (this.cine) { const by = this.units.get(this.cineWho[this.cine.m.who]); if (by?.set === c) list.push(...this.cine.ghosts); }
      c.sprites.update(list, this.lights, this.camera, MOON_DIR, null, list[0] as never);
    }
    this.stands?.update(this.time, this.lights, this.camera, MOON_DIR);
    this.particles.update(dt, this.time, this.camera, this.post.height, this.lights, null);
  }
  render(): void { this.renderer.info.reset(); this.reflection.update(this.renderer, this.scene, this.camera); this.post.render(this.scene, this.camera, this.time, undefined as never); }
  resize(): void {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), pr = Math.min(dpr, Math.sqrt((1440 * 1440 * 16 / 9) / Math.max(1, w * h)));
    this.post.setSize(w, h, this.lite ? Math.min(pr, 1) : pr); this.reflection.setSize(w * pr, h * pr); U.uResolution.value.set(this.post.width, this.post.height); this.cameraNow(0);
  }
  /** a point over a fighter's head, in CSS px */
  head(key: string, up = 1.98 * CHAR): { x: number; y: number } {
    const u = this.units.get(key)!, a = u.actor, v = new THREE.Vector3(a.pos.x, a.pos.y + up * u.big, a.pos.z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }
}
