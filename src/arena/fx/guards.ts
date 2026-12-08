/** The protections as the duel draws them (journal Passe VX16): the drawings of guardShapes.ts on two squares round the one who raises its guard, one before the
 *  body and one behind it that the body hides (what a fighter lays on itself goes round it, journal Passe VX15), following on the effects' clock the body of that
 *  fighter, which a frame may hold well behind the actor's place (an axe held out in front). A
 *  light of the arena's own rig for each fighter and Iron Skin's tint, no THREE light, no sheet. Light over the scene without touching its mask. */
import * as THREE from 'three';
import { maskSafeBlending } from '../../atmosphere/SceneUniforms';
import { LAYER_NOREFLECT } from '../../atmosphere/ShadowAndReflection';
import type { LightRig } from '../../atmosphere/LightRig';
import type { Actor } from '../../characters/SpriteRenderer';
import { looksOf } from '../../combat/skillbook';
import type { FighterId } from '../CombatSim';
import { HEAD, MAIN, VERTEX, strandNoise } from './eclat';
import { ECLAT_STYLE } from './eclatShapes';
import { GUARDS, GUARD_BODY, GUARD_FRAME, GUARD_OF, GUARD_SECONDS, type GuardShape } from './guardShapes';

export interface Guards {
  /** a fighter raises its guard: the one it held before gives way */
  cast(shape: GuardShape, who: FighterId): void;
  /** `veiled`: nothing shows (a cinematic's void, the duel over), the guard's time runs on */
  update(dt: number, fighters: Record<FighterId, Actor>, camera: THREE.Camera, few: boolean, veiled: boolean): void;
  /** a fighter's guard is still being drawn */
  rising(who: FighterId): boolean;
  /** what a fighter's colours are multiplied by (null: nothing) */
  tint(who: FighterId): [number, number, number] | null;
  clear(): void;
}

/** what the guards' drawings use beside the base of « L'éclat »: the ink under a stroke, a number per cell */
const MORE = /* glsl */ `
uniform vec3 uInk;
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
`;
const INK = 0x0d0c22;
/** before the body and behind it */
const FRONT_Z = 0.4, BACK_Z = -0.35;
const SEATS: readonly FighterId[] = ['ren', 'marek'];
/** for how long (s) a guard is being drawn: what would wash it out waits (combatFx.ts) */
const RISING = 1;
/** how fast a guard catches up with the body when the fighter changes frame (per second) */
const FOLLOW = 14;

/** one of a guard's two squares: `back` is the one the bodies hide */
export function guardMaterial(shape: GuardShape, back: boolean, exposure: { value: number }): THREE.ShaderMaterial {
  const def = GUARDS[shape], colour = (hex: number) => ({ value: new THREE.Color(hex) });
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: HEAD + MORE + ECLAT_STYLE + GUARD_BODY + def.glsl + MAIN,
    uniforms: {
      uTime: { value: 0 }, uFlip: { value: 1 }, uExposure: exposure, uFew: { value: 0 }, uPass: { value: back ? -1 : 1 },
      uGround: { value: (-2 * GUARD_FRAME.y) / GUARD_FRAME.size },
      uHot: colour(def.colours.hot), uVif: colour(def.colours.vif), uVif2: colour(def.colours.vif2), uDeep: colour(def.colours.deep), uInk: colour(INK),
      uNoise: { value: strandNoise() },
    },
    transparent: true, depthWrite: false, depthTest: back, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
  });
}

/** `brought`: the skills the duel's fighters bring; the protections among them are made ready under the loading screen. `behind`: how far behind its place a
 *  fighter's body stands now (m, away from the opponent) */
export function createGuards(scene: THREE.Scene, lights: LightRig, exposure: { value: number }, brought: readonly string[], behind: (who: FighterId) => number): Guards {
  const root = new THREE.Group();
  root.name = 'Guards';
  scene.add(root);
  const plane = new THREE.PlaneGeometry(GUARD_FRAME.size, GUARD_FRAME.size);
  const squares = new Map<string, Array<{ mesh: THREE.Mesh; mat: THREE.ShaderMaterial }>>();
  const squaresOf = (shape: GuardShape, who: FighterId) => {
    const key = `${shape}:${who}`;
    let list = squares.get(key);
    if (!list) {
      list = [false, true].map((back) => {
        const mat = guardMaterial(shape, back, exposure), mesh = new THREE.Mesh(plane, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = back ? 75 : 77;
        mesh.layers.set(LAYER_NOREFLECT);
        root.add(mesh);
        return { mesh, mat };
      });
      squares.set(key, list);
    }
    return list;
  };
  const lamp = () => {
    const src = lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0);
    src.scale = src.targetScale = 0;
    return src;
  };
  const lamps = { ren: lamp(), marek: lamp() };
  // `off`: where the guard stands from the actor's place, on its way to the body
  const held: Record<FighterId, { shape: GuardShape; t: number; off: number | null } | null> = { ren: null, marek: null };
  const tints: Record<FighterId, [number, number, number] | null> = { ren: null, marek: null };
  const out = () => {
    for (const list of squares.values()) for (const q of list) q.mesh.visible = false;
    for (const who of SEATS) { lamps[who].scale = lamps[who].targetScale = 0; tints[who] = null; }
  };

  // drawn once under the loading screen (the boot's frame renders before the first step): ANGLE finishes a program at its first draw
  for (const id of brought) { const shape = GUARD_OF[looksOf(id)]; if (shape) for (const q of squaresOf(shape, 'ren')) q.mesh.position.set(0, -3, 0); }

  return {
    cast(shape, who) { held[who] = { shape, t: 0, off: null }; },
    update(dt, fighters, camera, few, veiled) {
      out();
      for (const who of SEATS) {
        const g = held[who];
        if (!g) continue;
        g.t += dt;
        if (g.t >= GUARD_SECONDS) { held[who] = null; continue; }
        if (veiled) continue;
        const at = fighters[who].pos, flip = fighters[who === 'ren' ? 'marek' : 'ren'].pos.x < at.x ? 1 : -1;   // the drawings face left
        const k = g.t / GUARD_SECONDS, body = behind(who);
        g.off = g.off === null ? body : g.off + (body - g.off) * Math.min(1, dt * FOLLOW);
        const x0 = at.x + flip * g.off;
        for (const { mesh, mat } of squaresOf(g.shape, who)) {
          mesh.position.set(x0, at.y + GUARD_FRAME.y, at.z + (mat.depthTest ? BACK_Z : FRONT_Z));
          mesh.quaternion.copy(camera.quaternion);
          mat.uniforms.uTime.value = k; mat.uniforms.uFlip.value = flip; mat.uniforms.uFew.value = few ? 1 : 0;
          mesh.visible = true;
        }
        const react = GUARDS[g.shape].react(k, few), [x, y, red, green, blue, intensity, radius] = react.light, l = lamps[who];
        l.pos.set(x0 + (flip * x * GUARD_FRAME.size) / 2, at.y + GUARD_FRAME.y + (y * GUARD_FRAME.size) / 2, 0.7);
        l.color.setRGB(red, green, blue); l.intensity = few ? intensity * 0.6 : intensity; l.radius = radius; l.scale = l.targetScale = 1;
        tints[who] = react.tint;
      }
    },
    rising: (who) => !!held[who] && held[who]!.t < RISING,
    tint: (who) => tints[who],
    clear() { held.ren = held.marek = null; out(); },
  };
}
