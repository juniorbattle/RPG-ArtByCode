/** The supports as the duel draws them (journal Passe VX23): the nine drawings of supportShapes.ts on the squares of the guards (guards.ts), one before the body and one
 *  behind it that the body hides, only for the supports that draw on that side. A support is cast, not held: its square lives 1.2 s on the effects' clock, following the
 *  body of the one who casts it (which a frame may hold well behind the actor's place), with one light of its own and the tint that goes with it. No THREE light, no
 *  sheet, nothing drawn by chance. Light over the scene without touching its mask. */
import * as THREE from 'three';
import { LAYER_NOREFLECT } from '../../atmosphere/ShadowAndReflection';
import type { LightRig } from '../../atmosphere/LightRig';
import type { Actor } from '../../characters/SpriteRenderer';
import { looksOf } from '../../combat/skillbook';
import type { FighterId } from '../CombatSim';
import { HEAD, MAIN } from './eclat';
import { ECLAT_STYLE } from './eclatShapes';
import { BACK_Z, FOLLOW, FRONT_Z, MORE, SEATS, squareMaterial } from './guards';
import { GUARD_BODY, GUARD_FRAME } from './guardShapes';
import { SUPPORTS, SUPPORT_BODY, SUPPORT_OF, SUPPORT_SECONDS, type SupportShape } from './supportShapes';

export interface Supports {
  /** a fighter supports itself: the one it was drawing gives way */
  cast(shape: SupportShape, who: FighterId): void;
  /** `veiled`: nothing shows (a cinematic's void, the duel over), the cast's time runs on */
  update(dt: number, fighters: Record<FighterId, Actor>, camera: THREE.Camera, few: boolean, veiled: boolean): void;
  /** a fighter's support is still being drawn */
  casting(who: FighterId): boolean;
  /** what a fighter's colours are multiplied by (null: nothing) */
  tint(who: FighterId): [number, number, number] | null;
  clear(): void;
}

interface Square { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }

/** one of a support's squares: `back` is the one the bodies hide */
export function supportMaterial(shape: SupportShape, back: boolean, exposure: { value: number }): THREE.ShaderMaterial {
  const def = SUPPORTS[shape];
  return squareMaterial(HEAD + MORE + ECLAT_STYLE + GUARD_BODY + SUPPORT_BODY + def.glsl + MAIN, def, back, exposure, {});
}

/** `brought`: the skills the duel's fighters bring; the supports among them (and those that borrow one's look) are made ready under the loading screen. `behind`: how far
 *  behind its place a fighter's body stands now (m, away from the opponent) */
export function createSupports(scene: THREE.Scene, lights: LightRig, exposure: { value: number }, brought: readonly string[], behind: (who: FighterId) => number): Supports {
  const root = new THREE.Group();
  root.name = 'Supports';
  scene.add(root);
  const plane = new THREE.PlaneGeometry(GUARD_FRAME.size, GUARD_FRAME.size);
  const squares = new Map<string, Square[]>();
  const squaresOf = (shape: SupportShape, who: FighterId): Square[] => {
    const key = `${shape}:${who}`;
    let list = squares.get(key);
    if (!list) {
      const def = SUPPORTS[shape];
      list = ([false, true] as const).filter((back) => (back ? def.back : def.front)).map((back) => {
        const mesh = new THREE.Mesh(plane, supportMaterial(shape, back, exposure));
        mesh.frustumCulled = false;
        mesh.renderOrder = back ? 75 : 77;
        mesh.layers.set(LAYER_NOREFLECT);
        root.add(mesh);
        return { mesh, mat: mesh.material as THREE.ShaderMaterial };
      });
      squares.set(key, list);
    }
    return list;
  };
  const lamps = { ren: lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0), marek: lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0) };
  for (const who of SEATS) lamps[who].scale = lamps[who].targetScale = 0;
  const casting: Record<FighterId, { shape: SupportShape; t: number } | null> = { ren: null, marek: null };
  const off: Record<FighterId, number | null> = { ren: null, marek: null };
  const tints: Record<FighterId, [number, number, number] | null> = { ren: null, marek: null };
  const out = () => {
    for (const list of squares.values()) for (const q of list) q.mesh.visible = false;
    for (const who of SEATS) { lamps[who].scale = lamps[who].targetScale = 0; tints[who] = null; }
  };

  // drawn once under the loading screen (the boot's frame renders before the first step): ANGLE finishes a program at its first draw
  for (const id of brought) {
    const shape = SUPPORT_OF[looksOf(id)];
    if (shape) for (const q of squaresOf(shape, 'ren')) q.mesh.position.set(0, -3, 0);
  }

  return {
    cast(shape, who) { casting[who] = { shape, t: 0 }; off[who] = null; },
    update(dt, fighters, camera, few, veiled) {
      out();
      for (const who of SEATS) {
        const c = casting[who];
        if (c) { c.t += dt; if (c.t >= SUPPORT_SECONDS) casting[who] = null; }
        const now = casting[who];
        if (!now) { off[who] = null; continue; }
        if (veiled) continue;
        const at = fighters[who].pos, flip = fighters[who === 'ren' ? 'marek' : 'ren'].pos.x < at.x ? 1 : -1;   // the drawings face left
        const body = behind(who);
        off[who] = off[who] === null ? body : off[who]! + (body - off[who]!) * Math.min(1, dt * FOLLOW);
        const x0 = at.x + flip * off[who]!, t = now.t / SUPPORT_SECONDS;
        for (const { mesh, mat } of squaresOf(now.shape, who)) {
          mesh.position.set(x0, at.y + GUARD_FRAME.y, at.z + (mat.depthTest ? BACK_Z : FRONT_Z));
          mesh.quaternion.copy(camera.quaternion);
          mat.uniforms.uTime.value = t; mat.uniforms.uFlip.value = flip; mat.uniforms.uFew.value = few ? 1 : 0;
          mesh.visible = true;
        }
        const react = SUPPORTS[now.shape].react(t, few), [x, y, r, g, b, intensity, radius] = react.light, L = lamps[who];
        L.pos.set(x0 + (flip * x * GUARD_FRAME.size) / 2, at.y + GUARD_FRAME.y + (y * GUARD_FRAME.size) / 2, 0.7);
        L.color.setRGB(r, g, b); L.intensity = few ? intensity * 0.6 : intensity; L.radius = radius; L.scale = L.targetScale = 1;
        tints[who] = react.tint;
      }
    },
    casting: (who) => !!casting[who],
    tint: (who) => tints[who],
    clear() { casting.ren = casting.marek = null; off.ren = off.marek = null; out(); },
  };
}
