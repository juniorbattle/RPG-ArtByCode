/** An essai (the operator's « Oui, un essai » to « J'étends le style aplats et encre aux autres coups ? », journal Passe VX8): every other cut of the
 *  duel drawn like the adopted heavy blow, in flats with an ink line. A plain blow (`light`, `m_slash`) loses its star and its square sparks for a small
 *  drawn spark and two shards of its own; a skill's cuts only change their crescent (their stars, sparks, rings and pillars stay). The place, the angle,
 *  the mirroring and the direction of each cut are today's (FxEngine.slash). DEV server only, `?fxtrial=encre`: combatFx.ts reaches this module only
 *  under `import.meta.env.DEV`, so a production build leaves it out. His answer moves it into the engine or deletes it.
 *  The bench draws the same shader: art-lab/vfx/taillade.mjs. */
import * as THREE from 'three';
import { maskSafeBlending } from '../../atmosphere/SceneUniforms';
import { LAYER_NOREFLECT } from '../../atmosphere/ShadowAndReflection';
import { FX_PALETTES, type FxElement } from './fxPalettes';
import { INK_HEAD, INK_MAIN, INK_PALETTES, INK_VERTEX } from './inkBlow';

/** a cut lives a quarter longer than today's, the time to tear: a plain blow's 0.24 s becomes 0.30 s */
export const INK_CUT_STRETCH = 1.25;
export const INK_CUT_DURATION = 0.3;
/** the side of a cut's square, in its recipe's sizes: room for the arc at any angle */
export const INK_CUT_SPAN = 1.3;

const mix = (a: string, b: string, t: number): number => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

/** the three flats and the ink of an element: Ren's steel and the rivals' forge red are the heavy blow's own, the skills' come from their palettes */
export function inkCutPalette(element: FxElement): { hot: number; vif: number; vif2: number; deep: number; ink: number } {
  if (element === 'steel' || element === 'fire') return INK_PALETTES[element];
  const P = FX_PALETTES[element];
  const hex = (c: string) => new THREE.Color(c).getHex();
  // (the near white takes half of the body's colour: a pure white core, bloomed, washed a broad cut out)
  return { hot: mix(P.core, P.body, 0.6), vif: hex(P.edge), vif2: hex(P.body), deep: mix(P.edge, P.dark, 0.55), ink: mix(P.dark, '#160e24', 0.65) };
}

export const INK_CUT_GLSL = /* glsl */ `
uniform float uSize, uThick, uRoll, uCutFlip, uThrough, uCutOnly, uDur, uFew;   // none set on the bench: Ren's plain blow
uniform float uFloor;                                                             // the anchor's height over the floor, in sizes; 0: no floor
#define PI 3.14159265

// a spike of the contact's spark, from the middle outward
float chip(vec2 p, float a, float len, float wide) {
  vec2 q = rot(p, -a);
  return max(max(-q.x, q.x - len), abs(q.y) - wide * (1.0 - sat(q.x / max(len, 1e-3))));
}
float tongue(float u, float at, float lead, float trail) { return max(0.0, 1.0 - abs(u - at) / (u < at ? lead : trail)); }

void drawFx(vec2 p, float t, int L, float px) {
  float size = uSize > 0.0 ? uSize : 2.6;
  float thick = uThick > 0.0 ? uThick : 0.8;
  float roll = uSize > 0.0 ? uRoll : -0.5;
  float dur = uDur > 0.0 ? uDur : ${INK_CUT_DURATION.toFixed(3)};
  float sec = t * dur;
  vec2 sc = p * ${(INK_CUT_SPAN / 2).toFixed(3)};        // the screen's frame: 1 is the cut's size
  float aa = px * ${(INK_CUT_SPAN / 2).toFixed(3)} * 0.7;
  float OUT = 0.032 / size;                    // the ink line: 3 cm whatever the cut's size
  bool broad = thick > 0.9;                    // a broad cut has the heavy blow's black line

  // ---- the blade: today's arc, its apex on the one it lands on, rolled and mirrored as the recipe says ----
  vec2 q = rot(sc, -roll); q.x *= uCutFlip < 0.0 ? -1.0 : 1.0;
  float Rm = 0.5 - thick * 0.125;
  vec2 d = q + vec2(0.0, Rm);
  float r = length(d);
  float u = (angleOf(d) - 0.08 * PI) / (0.84 * PI);          // 0 at the right end, 1 at the left
  bool plain = uCutOnly < 0.5;                               // a plain blow runs from the one who strikes, like the heavy one; a skill's cut as today's
  float way = plain ? -1.0 : 1.0;
  if (plain) u = 1.0 - u;
  // THE TIME: at the contact it is already across the target, the head whips on, the tail catches it up
  float head = mix(0.60, 1.04, easeOut(t / 0.34, 3.0));
  float tail = mix(-0.02, 1.02, pow(sat((t - 0.10) / 0.90), 1.15));
  float len = max(head - tail, 0.0);
  float age = smoothstep(0.34, 0.95, t);
  float alive = step(0.02, len);
  float s = (head - u) / max(len, 1e-3);                    // 0 at the head, 1 at the tail
  float sc1 = sat(s);
  float arc = Rm * 0.84 * PI;
  // THE SHAPE: point, belly, long tail; the sharp edge outward, the tail coming in
  float W = thick * 0.150;
  float R = Rm + 0.44 * W - 0.040 * pow(max(sc1, 1e-4), 0.85);
  if (L >= 2 && broad) R -= 0.036 * tongue(sc1, 0.62, 0.085, 0.012);
  float w = W * pow(max(sc1, 1e-4), 0.42) * pow(max(1.0 - sc1, 0.0), 0.95) * 2.05 * (1.0 - 0.40 * age);
  // a blade that would sink into the floor ends in a point above it (the floor cut a broad one off flat)
  float stand = uFloor > 0.0 ? sat((sc.y + uFloor - 0.015) / 0.2) : 1.0;
  w *= stand;
  float qin = R - r;
  float sd = max(max(-qin, qin - w), max(-s, s - 1.0) * len * arc);
  if (w < 0.006 || u < -0.2 || u > 1.2 || d.y < -Rm * 0.2) sd = 1.0;

  // THE TEARING: openings along the gesture, then a cut; the shape never fades
  if (L >= 4 && age > 0.0) {
    for (int i = 0; i < 3; i++) {
      vec4 h = i == 0 ? vec4(0.30, 0.64, 0.019, 0.00) : i == 1 ? vec4(0.54, 0.36, 0.017, 0.20) : vec4(0.72, 0.60, 0.021, 0.05);
      float g = easeOut((age - h.w) / 0.75, 2.0);
      if (g <= 0.0) continue;
      sd = max(sd, g * h.z - length(vec2((s - h.x) * len * arc / 7.0, qin - h.y * w)));
    }
    float gap = 0.055 * smoothstep(0.40, 1.0, age);
    if (gap > 0.0) sd = max(sd, gap - abs((s - 0.42) * len * arc + (qin - 0.5 * w) * 1.3));
  }

  float inside = (1.0 - smoothstep(-aa, aa, sd)) * alive;
  float ink = OUT * (1.0 - 0.7 * age);
  float line = (1.0 - smoothstep(ink - aa, ink + aa, sd)) * alive;
  // THE FLATS: a near white with two tongues trailing back, a bright, a deep
  float v = qin / max(w, 1e-3) + max(sc1 - 0.60, 0.0) * 1.6;
  float white = (broad ? 0.24 : 0.36) + 0.34 * tongue(sc1, 0.17, 0.025, 0.17) + 0.24 * tongue(sc1, 0.40, 0.022, 0.13);
  float middle = broad ? 0.68 : 0.86;
  if (L < 5) {
    paint(vec3(L >= 3 ? (v < white ? 0.95 : 0.55) : 0.85), inside);
  } else {
    paint(uInk, line);
    vec3 c = (v < white ? uHot * 1.9 : v < middle ? uVif * 1.45 : uDeep * 1.35) * uExposure;
    if (broad && abs(v - middle) < 0.085 * (1.0 - sc1 * 1.6)) c = uInk;
    paint(c, inside);
  }

  // one sliver of speed under the blade
  if (L >= 3) {
    float x = (sc1 - 0.22) / 0.52;
    if (x > 0.0 && x < 1.0 && s <= 1.0 && s >= 0.0) {
      float wide = 0.0085 * sin(x * PI) * (1.0 - age) * len * stand;
      float ds = abs((R - w - 0.034) - r) - wide;
      if (wide > 0.0012) {
        paint(uInk, (1.0 - smoothstep(OUT * 0.5 - aa, OUT * 0.5 + aa, ds)) * alive);
        paint(uVif2 * 1.4 * uExposure, (1.0 - smoothstep(-aa, aa, ds)) * alive);
      }
    }
  }

  // THE ACCENTS: the razor's thread along the sharp edge, one sharp cross at the head
  if (L >= 6) {
    float on = step(0.0, s) * step(s, 1.0) * step(0.006, w) * step(sd, 0.012) * alive * (1.0 - smoothstep(0.20, 0.62, sc1));
    light(uHot, exp(-abs(qin - 0.004) * 300.0) * on * 1.0 * (1.0 - age));
    float tip = 1.0 - smoothstep(0.04, 0.09, sec);
    if (tip > 0.0) {
      float a = 0.08 * PI + (plain ? 1.0 - head : head) * 0.84 * PI;
      vec2 at = Rm * vec2(cos(a), sin(a)) - vec2(0.0, Rm);
      vec2 along = way * vec2(-sin(a), cos(a));
      float k = 2.6 / size;                                    // the same glint on every cut: one stroke along the gesture (crossed, it read as a mark)
      float g = needle(q, at - along * 0.07 * k, at + along * 0.04 * k, 0.007 * k);
      light(uHot, (1.0 - smoothstep(-aa, aa, g)) * 2.0 * tip);
    }
  }

  // ---- over the blade: a plain blow's spark where it lands, drawn, gone in a tenth of a second ----
  if (L >= 8 && uCutOnly < 0.5 && sec < 0.095) {
    vec2 m = sc; m.x *= uThrough < 0.0 ? -1.0 : 1.0;
    m -= vec2(0.035, 0.0);
    float g = 0.55 + 0.45 * easeOut(sec / 0.032, 3.0) + sec * 0.6;
    float gone = smoothstep(0.045, 0.095, sec);                              // it thins and draws in: a hole opening in so small a shape read as an eye
    float slim = 1.0 - gone;
    vec2 k = m / g;
    float b = length(k) - 0.055 * slim;
    b = min(b, chip(k, 0.30, 0.350 * (1.0 - 0.25 * gone), 0.046 * slim));
    b = min(b, chip(k, 1.75, 0.215 * (1.0 - 0.25 * gone), 0.035 * slim));
    b = min(b, chip(k, 3.45, 0.160 * (1.0 - 0.25 * gone), 0.030 * slim));
    b = min(b, chip(k, 4.70, 0.190 * (1.0 - 0.25 * gone), 0.033 * slim));
    b = min(b, chip(k, 5.65, 0.255 * (1.0 - 0.25 * gone), 0.036 * slim));
    b *= g;
    float rim = OUT * slim;                                                  // the line thins with it: round spikes of no width it drew a black star
    paint(uInk, (1.0 - smoothstep(rim - aa, rim + aa, b)) * step(0.12, slim));
    paint((b < -0.016 * slim ? uHot * 2.1 : uVif * 1.55) * uExposure, 1.0 - smoothstep(-aa, aa, b));
  }

  // ---- a plain blow's shards and needles, along the blow ----
  if (L >= 7 && uCutOnly < 0.5) {
    vec2 m = sc; m.x *= uThrough < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 2; i++) {
      if (uFew > 0.5 && i >= 1) break;
      float fi = float(i);
      float life = sec / (i == 0 ? 0.27 : 0.22);
      if (life >= 1.0) continue;
      float a = i == 0 ? 0.52 : -0.28;
      vec2 c = vec2(cos(a), sin(a)) * (0.07 + (i == 0 ? 0.34 : 0.27) * easeOut(life, 2.4)) + vec2(0.0, -0.13 * life * life);
      vec2 o = rot(m - c, -a + life * (i == 0 ? 3.5 : -4.5));
      vec2 z = vec2(0.052, 0.017) * (1.0 - life * life * 0.75);
      float dm = (abs(o.x) / z.x + abs(o.y) / z.y - 1.0) * z.y * 0.9;
      paint(uInk, 1.0 - smoothstep(OUT * 0.75 - aa, OUT * 0.75 + aa, dm));
      paint((o.y > 0.0 ? uHot * 1.7 : uVif * 1.35) * uExposure, 1.0 - smoothstep(-aa, aa, dm));
    }
    for (int i = 0; i < 3; i++) {
      if (uFew > 0.5 && i >= 1) break;
      float fi = float(i);
      float life = sec / mix(0.12, 0.20, hash11(fi + 31.0));
      if (life >= 1.0) continue;
      float a = i == 0 ? 0.12 : i == 1 ? 0.95 : -0.62;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = dir * (0.10 + mix(0.22, 0.36, hash11(fi + 33.0)) * easeOut(life, 2.2));
      float n = needle(m, at - dir * (0.015 + 0.10 * (1.0 - life)), at, 0.0055 * (1.0 - life * 0.6));
      light(mix(uHot, uVif, sat(life * 1.5)), (1.0 - smoothstep(-aa, aa, n)) * 2.2 * (1.0 - life * life));
    }
  }
}
`;

export interface InkCut {
  size: number;
  thickness: number;
  /** the recipe's roll, already mirrored with the blow */
  angle: number;
  flip: boolean;
  duration: number;
  /** a plain blow's: its own spark and shards, going this way on screen */
  plain: boolean;
  through: number;
}

export interface InkCuts {
  cut(position: THREE.Vector3, element: FxElement, options: InkCut): void;
  update(dt: number): void;
  clear(): void;
  /** one draw under the loading screen, hidden and kept: it holds the program (FxEngine.warm's reason) */
  warm(at: THREE.Vector3): void;
  settle(): void;
}

/** `exposure`: the engine's own (FX_EXPOSURE), shared; `few`: the game's reduced motion */
export function createInkCuts(root: THREE.Group, camera: THREE.Camera, exposure: { value: number }, few: () => boolean): InkCuts {
  type Quad = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  const live: { mesh: Quad; t: number; duration: number }[] = [];
  let held: Quad | null = null;
  const eye = new THREE.Vector3(), quaternion = new THREE.Quaternion();
  const make = (position: THREE.Vector3, element: FxElement, o: InkCut): Quad => {
    const P = inkCutPalette(element), duration = o.duration * INK_CUT_STRETCH;
    const colour = (hex: number) => ({ value: new THREE.Color(hex) });
    const material = new THREE.ShaderMaterial({
      vertexShader: INK_VERTEX, fragmentShader: INK_HEAD + INK_CUT_GLSL + INK_MAIN,
      uniforms: {
        uTime: { value: 0 }, uFlip: { value: 1 }, uExposure: exposure, uFew: { value: few() ? 1 : 0 },
        uSize: { value: o.size }, uThick: { value: o.thickness }, uRoll: { value: o.angle }, uCutFlip: { value: o.flip ? -1 : 1 },
        uThrough: { value: o.through }, uCutOnly: { value: o.plain ? 0 : 1 }, uDur: { value: duration }, uFloor: { value: position.y / o.size },
        uHot: colour(P.hot), uVif: colour(P.vif), uVif2: colour(P.vif2), uDeep: colour(P.deep), uInk: colour(P.ink),
      },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.size * INK_CUT_SPAN, o.size * INK_CUT_SPAN), material);
    camera.getWorldPosition(eye);
    const dx = eye.x - position.x, dz = eye.z - position.z, far = Math.hypot(dx, dz) || 1;
    mesh.position.set(position.x + (dx / far) * 0.4, position.y, position.z + (dz / far) * 0.4); // toward the camera, over the sprite
    camera.getWorldQuaternion(quaternion);
    mesh.quaternion.copy(quaternion);
    mesh.frustumCulled = false;
    mesh.renderOrder = 79; // the engine's slash layer
    mesh.layers.set(LAYER_NOREFLECT);
    root.add(mesh);
    return mesh;
  };
  const drop = (mesh: Quad) => { root.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); };
  return {
    cut(position, element, options) { live.push({ mesh: make(position, element, options), t: 0, duration: options.duration * INK_CUT_STRETCH }); },
    update(dt) {
      for (let i = live.length - 1; i >= 0; i--) {
        const fx = live[i]!;
        fx.t += dt;
        camera.getWorldQuaternion(quaternion);
        fx.mesh.quaternion.copy(quaternion);
        fx.mesh.material.uniforms.uTime!.value = Math.min(1, fx.t / fx.duration);
        if (fx.t >= fx.duration) { drop(fx.mesh); live.splice(i, 1); }
      }
    },
    clear() { for (const fx of live.splice(0)) drop(fx.mesh); },
    warm(at) { held = make(at, 'steel', { size: 2.6, thickness: 0.8, angle: 0, flip: false, duration: 0.24, plain: true, through: 1 }); },
    settle() { if (held) held.visible = false; },
  };
}
