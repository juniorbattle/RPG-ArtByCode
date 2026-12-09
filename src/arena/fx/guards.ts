/** The protections as the duel draws them (journal Passe VX16): the drawings of guardShapes.ts on two squares round the one who raises its guard, one before the
 *  body and one behind it that the body hides (what a fighter lays on itself goes round it, journal Passe VX15), following on the effects' clock the body of that
 *  fighter, which a frame may hold well behind the actor's place (an axe held out in front). As that pose leaves, what stays while the ward holds
 *  (holdShapes.ts, journal Passe VX18), each ward on its own rectangle of the same square, every frame read from the duel's state: since when it holds, until
 *  when, its last blow, its end. So ×2, the pause, « Skip » and a moment sought show what the duel is. A light of the arena's own rig for each fighter and Iron
 *  Skin's tint, no THREE light, no sheet. Light over the scene without touching its mask. */
import * as THREE from 'three';
import { maskSafeBlending } from '../../atmosphere/SceneUniforms';
import { LAYER_NOREFLECT } from '../../atmosphere/ShadowAndReflection';
import type { LightRig } from '../../atmosphere/LightRig';
import type { Actor } from '../../characters/SpriteRenderer';
import { looksOf } from '../../combat/skillbook';
import type { FighterId } from '../CombatSim';
import { HEAD, MAIN, VERTEX, strandNoise } from './eclat';
import { ECLAT_STYLE } from './eclatShapes';
import { GUARDS, GUARD_BODY, GUARD_FRAME, GUARD_OF, GUARD_SECONDS, type GuardColours, type GuardShape } from './guardShapes';
import { HOLD, HOLDS, HOLD_BASE, HOLD_LIVE, holdTint } from './holdShapes';

/** a protection a fighter holds or has just lost, as the duel knows it (the replay's `wards`, src/arena/autoView.ts): the skill, since when, until when its time
 *  runs, when it last took a blow, when it ended (null while it holds) */
export interface HeldWard { id: string; since: number; until: number; hit: number; end: number | null }
/** the duel's time and what each fighter holds */
export interface WardView { t: number; wards?: Record<FighterId, HeldWard | null> }

export interface Guards {
  /** a fighter raises its guard: the one it held before gives way */
  cast(shape: GuardShape, who: FighterId): void;
  /** `veiled`: nothing shows (a cinematic's void, the duel over), a pose's time runs on; `duel`: what each fighter holds (null: a page without a script) */
  update(dt: number, fighters: Record<FighterId, Actor>, camera: THREE.Camera, few: boolean, veiled: boolean, duel?: WardView | null): void;
  /** a fighter's guard is still being drawn */
  rising(who: FighterId): boolean;
  /** what a fighter's colours are multiplied by (null: nothing) */
  tint(who: FighterId): [number, number, number] | null;
  clear(): void;
}

/** what the guards' drawings use beside the base of « L'éclat »: the ink under a stroke, a number per cell (the supports' too, supports.ts) */
export const MORE = /* glsl */ `
uniform vec3 uInk;
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
`;
/** a hold's square is a rectangle of the guard's (from `uMin` to `uMax`, in its frame); what reaches a side dies before it */
const HOLD_MAIN = /* glsl */ `
uniform vec2 uMin, uMax;
void main() {
  vec2 p = mix(uMin, uMax, vUv);
  drawFx(p, uTime, 8, max(abs(fwidth(p.y)), 1e-4));
  vec2 inside = min(vUv, 1.0 - vUv) * abs(uMax - uMin);
  float edge = smoothstep(0.0, 0.03, min(inside.x, inside.y));
  gCol *= edge; gA *= edge;
  if (gA < 0.004 && dot(gCol, gCol) < 1e-6) discard;
  gl_FragColor = vec4(gCol, gA);
}`;
const INK = 0x0d0c22;
/** before the body and behind it */
export const FRONT_Z = 0.4, BACK_Z = -0.35;
export const SEATS: readonly FighterId[] = ['ren', 'marek'];
/** for how long (s) a guard is being drawn: what would wash it out waits (combatFx.ts) */
const RISING = 1;
/** how fast a guard catches up with the body when the fighter changes frame (per second) */
export const FOLLOW = 14;
/** a hold's faint glow on its fighter, and what a blow taken adds to it */
const GLOW = 0.7, FLASH = 4.5;

/** a square of light on a fighter, in the guard's frame: its colours, the pass it draws (`back`: the one the bodies hide); the supports' squares are made the same way */
export function squareMaterial(fragment: string, def: { colours: GuardColours }, back: boolean, exposure: { value: number }, extra: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  const colour = (hex: number) => ({ value: new THREE.Color(hex) });
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 }, uFlip: { value: 1 }, uExposure: exposure, uFew: { value: 0 }, uPass: { value: back ? -1 : 1 },
      uGround: { value: (-2 * GUARD_FRAME.y) / GUARD_FRAME.size },
      uHot: colour(def.colours.hot), uVif: colour(def.colours.vif), uVif2: colour(def.colours.vif2), uDeep: colour(def.colours.deep), uInk: colour(INK),
      uNoise: { value: strandNoise() }, ...extra,
    },
    transparent: true, depthWrite: false, depthTest: back, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
  });
}

/** one of a guard's two squares: `back` is the one the bodies hide */
export function guardMaterial(shape: GuardShape, back: boolean, exposure: { value: number }): THREE.ShaderMaterial {
  return squareMaterial(HEAD + MORE + ECLAT_STYLE + GUARD_BODY + GUARDS[shape].glsl + MAIN, GUARDS[shape], back, exposure, {});
}

/** a square of what stays while a ward holds */
export function holdMaterial(shape: GuardShape, back: boolean, exposure: { value: number }): THREE.ShaderMaterial {
  return squareMaterial(HEAD + MORE + ECLAT_STYLE + GUARD_BODY + HOLD_BASE + HOLD_LIVE + HOLDS[shape].glsl + HOLD_MAIN, GUARDS[shape], back, exposure, {
    uCome: { value: 0 }, uAge: { value: 0 }, uLeft: { value: 9 }, uHit: { value: 9 }, uEnd: { value: -1 }, uWarn: { value: HOLD.warn },
    uMin: { value: new THREE.Vector2(-1, -1) }, uMax: { value: new THREE.Vector2(1, 1) },
  });
}

interface Square { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }

/** `brought`: the skills the duel's fighters bring; the protections among them are made ready under the loading screen. `behind`: how far behind its place a
 *  fighter's body stands now (m, away from the opponent) */
export function createGuards(scene: THREE.Scene, lights: LightRig, exposure: { value: number }, brought: readonly string[], behind: (who: FighterId) => number): Guards {
  const group = (name: string): THREE.Group => { const g = new THREE.Group(); g.name = name; scene.add(g); return g; };
  const poses = group('Guards'), holds = group('Holds');
  const plane = new THREE.PlaneGeometry(GUARD_FRAME.size, GUARD_FRAME.size), unit = new THREE.PlaneGeometry(1, 1);
  const square = (root: THREE.Group, geometry: THREE.PlaneGeometry, mat: THREE.ShaderMaterial, order: number): Square => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.layers.set(LAYER_NOREFLECT);
    root.add(mesh);
    return { mesh, mat };
  };
  // a pose's squares and a hold's, by who wears them
  const squares = new Map<string, Square[]>(), held = new Map<string, Square[]>();
  const kept = (map: Map<string, Square[]>, key: string, make: () => Square[]): Square[] => {
    let list = map.get(key);
    if (!list) { list = make(); map.set(key, list); }
    return list;
  };
  const squaresOf = (shape: GuardShape, who: FighterId): Square[] =>
    kept(squares, `${shape}:${who}`, () => [false, true].map((back) => square(poses, plane, guardMaterial(shape, back, exposure), back ? 75 : 77)));
  const holdOf = (shape: GuardShape, who: FighterId): Square[] =>
    kept(held, `${shape}:${who}`, () => (HOLDS[shape].back ? [false, true] : [false]).map((back) => square(holds, unit, holdMaterial(shape, back, exposure), back ? 74 : 76)));
  const lamp = () => {
    const src = lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0);
    src.scale = src.targetScale = 0;
    return src;
  };
  const lamps = { ren: lamp(), marek: lamp() };
  // the guard being raised; where a fighter's guard stands from its actor's place, on its way to the body
  const posing: Record<FighterId, { shape: GuardShape; t: number } | null> = { ren: null, marek: null };
  const off: Record<FighterId, number | null> = { ren: null, marek: null };
  const tints: Record<FighterId, [number, number, number] | null> = { ren: null, marek: null };
  const right = new THREE.Vector3(), up = new THREE.Vector3();
  const out = () => {
    for (const map of [squares, held]) for (const list of map.values()) for (const q of list) q.mesh.visible = false;
    for (const who of SEATS) { lamps[who].scale = lamps[who].targetScale = 0; tints[who] = null; }
  };

  // drawn once under the loading screen (the boot's frame renders before the first step): ANGLE finishes a program at its first draw
  for (const id of brought) {
    const shape = GUARD_OF[looksOf(id)];
    if (shape) for (const q of [...squaresOf(shape, 'ren'), ...holdOf(shape, 'ren')]) q.mesh.position.set(0, -3, 0);
  }

  return {
    cast(shape, who) { posing[who] = { shape, t: 0 }; off[who] = null; },
    update(dt, fighters, camera, few, veiled, duel = null) {
      out();
      for (const who of SEATS) {
        const g = posing[who];
        if (g) { g.t += dt; if (g.t >= GUARD_SECONDS) posing[who] = null; }
        const pose = posing[who], ward = duel?.wards?.[who] ?? null, shape = ward ? GUARD_OF[looksOf(ward.id)] : undefined;
        // the hold comes in as its pose leaves: under ×2 the duel runs ahead of the pose, which keeps its own clock
        const age = ward ? duel!.t - ward.since : 0;
        const k = shape ? Math.min(1, Math.max(0, ((pose ? Math.min(pose.t, age) : age) - HOLD.from) / HOLD.rise)) : 0, come = k * k * (3 - 2 * k);
        if (!pose && !(come > 0)) { off[who] = null; continue; }
        if (veiled) continue;
        const at = fighters[who].pos, flip = fighters[who === 'ren' ? 'marek' : 'ren'].pos.x < at.x ? 1 : -1;   // the drawings face left
        const body = behind(who);
        off[who] = off[who] === null ? body : off[who]! + (body - off[who]!) * Math.min(1, dt * FOLLOW);
        const x0 = at.x + flip * off[who]!;
        // one light a fighter: the stronger of its pose's and its hold's
        let light: { x: number; y: number; r: number; g: number; b: number; intensity: number; radius: number } | null = null;
        let tint: [number, number, number] | null = null;
        if (pose) {
          const t = pose.t / GUARD_SECONDS;
          for (const { mesh, mat } of squaresOf(pose.shape, who)) {
            mesh.position.set(x0, at.y + GUARD_FRAME.y, at.z + (mat.depthTest ? BACK_Z : FRONT_Z));
            mesh.quaternion.copy(camera.quaternion);
            mat.uniforms.uTime.value = t; mat.uniforms.uFlip.value = flip; mat.uniforms.uFew.value = few ? 1 : 0;
            mesh.visible = true;
          }
          const react = GUARDS[pose.shape].react(t, few), [x, y, r, gr, b, intensity, radius] = react.light;
          light = { x, y, r, g: gr, b, intensity: few ? intensity * 0.6 : intensity, radius };
          tint = react.tint;
        }
        if (ward && shape && come > 0) {
          const end = ward.end === null ? -1 : duel!.t - ward.end, fall = end < 0 ? 1 : Math.max(0, 1 - end / HOLD.fall);
          const hit = Math.min(9, duel!.t - ward.hit), flare = hit >= 0 && hit < HOLD.flare ? Math.exp(-hit * 7.5) * (few ? 0.55 : 1) : 0;
          const [l, r, b, t] = HOLDS[shape].box, half = GUARD_FRAME.size / 2;
          right.set(1, 0, 0).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
          for (const { mesh, mat } of holdOf(shape, who)) {
            // the rectangle where it lies in the guard's square, mirrored with it
            mesh.position.set(x0, at.y + GUARD_FRAME.y, at.z + (mat.depthTest ? BACK_Z : FRONT_Z))
              .addScaledVector(right, flip * ((l + r) / 2) * half).addScaledVector(up, ((b + t) / 2) * half);
            mesh.scale.set((r - l) * half, (t - b) * half, 1);
            mesh.quaternion.copy(camera.quaternion);
            const U = mat.uniforms;
            (U.uMin.value as THREE.Vector2).set(flip > 0 ? l : r, b);
            (U.uMax.value as THREE.Vector2).set(flip > 0 ? r : l, t);
            U.uTime.value = age / GUARD_SECONDS; U.uFew.value = few ? 1 : 0;
            U.uCome.value = come; U.uAge.value = age; U.uLeft.value = ward.until - duel!.t; U.uHit.value = hit; U.uEnd.value = end;
            U.uWarn.value = Math.min(HOLD.warn, (ward.until - ward.since) * HOLD.share);
            mesh.visible = true;
          }
          const intensity = GLOW * come * fall + FLASH * flare * fall;
          if (!light || intensity > light.intensity) {
            const [x, y, red, green, blue] = GUARDS[shape].react(0.4, false).light;
            light = { x, y, r: red, g: green, b: blue, intensity, radius: 5 };
          }
          const c = holdTint(shape, come * fall, flare * fall);
          if (c) tint = tint ? [tint[0] * c[0], tint[1] * c[1], tint[2] * c[2]] : c;
        }
        if (light) {
          const L = lamps[who];
          L.pos.set(x0 + (flip * light.x * GUARD_FRAME.size) / 2, at.y + GUARD_FRAME.y + (light.y * GUARD_FRAME.size) / 2, 0.7);
          L.color.setRGB(light.r, light.g, light.b); L.intensity = light.intensity; L.radius = light.radius; L.scale = L.targetScale = 1;
        }
        tints[who] = tint;
      }
    },
    rising: (who) => !!posing[who] && posing[who]!.t < RISING,
    tint: (who) => tints[who],
    clear() { posing.ren = posing.marek = null; off.ren = off.marek = null; out(); },
  };
}
