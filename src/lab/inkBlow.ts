/** VX-3, an essai (the operator's « Un essai sur le coup lourd d’abord », journal Passe VX6): the heavy blow drawn in three flats with an ink line and a
 *  toothed white edge, in place of the glowing gradient crescent, its star and its square sparks; the ring, the light, the shake, the flash, the push, the
 *  smoke and the ground mark stay. DEV server only, `?fxtrial=encre` on a duel under the version 2's rules: combatFx.ts reaches this module only under
 *  `import.meta.env.DEV`, so a production build leaves it out. The operator's answer moves it into src/arena/fx/ or deletes it.
 *  The bench draws the same shader: art-lab/vfx/coup-lourd.mjs. */
import * as THREE from 'three';
import { maskSafeBlending } from '../atmosphere/SceneUniforms';
import { LAYER_NOREFLECT } from '../atmosphere/ShadowAndReflection';

export const INK_DURATION = 0.48;
/** the side of the effect's square (m): 1 in the shader's frame is half of it */
export const INK_SIZE = 4.4;
/** the three flats (a near white, a bright, a deep) and the ink, by the blow's element: Ren's steel, a rival's forge red */
export const INK_PALETTES = {
  steel: { hot: 0xfff4d6, vif: 0xffbe45, vif2: 0xffe3a0, deep: 0xb4601e, ink: 0x170f24 },
  fire: { hot: 0xfff0c0, vif: 0xff9022, vif2: 0xffc25a, deep: 0xb52c0e, ink: 0x1d0914 },
};
export const INK_BLOW_GLSL = /* glsl */ `
const float DUR = ${INK_DURATION.toFixed(3)};
const float OUT = 0.017;                    // the ink line: about 3 px on a 720 p screen
const vec2 CENTER = vec2(-0.40, -0.22);     // the arc's centre, low and behind the target: the cut comes over and down onto it
const float RADIUS = 0.62;
const float TH0 = 2.40;                     // where the gesture starts, high and behind
const float WIDTH = 0.27;                   // the crescent's belly

// a spike of the impact, from the contact outward
float spike(vec2 p, float a, float len, float wide) {
  vec2 q = rot(p, -a);
  return max(max(-q.x, q.x - len), abs(q.y) - wide * (1.0 - sat(q.x / max(len, 1e-3))));
}

void drawFx(vec2 p, float t, int L, float px) {
  float sec = t * DUR;
  float aa = px * 0.7;

  // ---- behind the blade: the impact, a hand-drawn burst that opens from the middle ----
  if (L >= 8 && sec < 0.13) {
    float g = 0.45 + 0.55 * easeOut(sec / 0.045, 3.0) + sec * 0.7;
    vec2 q = p / g;
    float b = length(q) - 0.115;
    b = min(b, spike(q, 0.30, 0.54, 0.085));
    b = min(b, spike(q, 1.30, 0.33, 0.060));
    b = min(b, spike(q, 2.35, 0.27, 0.052));
    b = min(b, spike(q, 3.50, 0.24, 0.048));
    b = min(b, spike(q, 4.35, 0.36, 0.065));
    b = min(b, spike(q, 5.20, 0.48, 0.070));
    b = min(b, spike(q, 5.95, 0.27, 0.045));
    b = max(b * g, smoothstep(0.045, 0.125, sec) * 0.66 - length(p));
    paint(uInk, 1.0 - smoothstep(OUT - aa, OUT + aa, b));
    paint((b < -0.030 ? uHot * 2.0 : uVif * 1.55) * uExposure, 1.0 - smoothstep(-aa, aa, b));
  }

  // ---- the blade ----
  // 1. THE TIME: at the contact it is already on the target, whips through in 85 ms, then keeps sliding while it breaks
  float head = mix(2.05, 2.95, easeOut(sec / 0.085, 3.0)) + max(sec - 0.085, 0.0) * 1.30;
  float len = mix(1.60, 2.65, easeOut(sec / 0.085, 2.0)) * (1.0 - 0.60 * smoothstep(0.10, 0.28, sec));
  float age = smoothstep(0.09, 0.28, sec);
  float alive = step(sec, 0.27);
  vec2 C = CENTER + vec2(0.07, -0.05) * age;

  // 2. THE GESTURE'S FRAME: u from the head (0) to the tail (1), q inward from the sharp edge
  vec2 d = p - C;
  float r = length(d);
  float s = mod(TH0 - angleOf(d), TAU);
  if (s > 5.2) s -= TAU;
  float u = (head - s) / max(len, 1e-3);
  float uc = sat(u);
  float arc = len * RADIUS;
  float rBase = RADIUS + 0.050 * sin(uc * 3.14159) - 0.17 * pow(max(uc, 1e-4), 0.85);     // never a circle: the tail comes in
  float rOut = rBase;
  // two notches bitten into the sharp edge near the tail, by hand
  if (L >= 2) rOut -= 0.060 * max(0.0, 1.0 - abs(uc - 0.600) / (uc < 0.600 ? 0.085 : 0.012)) + 0.045 * max(0.0, 1.0 - abs(uc - 0.775) / (uc < 0.775 ? 0.065 : 0.010));
  float w = WIDTH * pow(max(uc, 1e-4), 0.42) * pow(max(1.0 - uc, 0.0), 0.95) * 2.05 * (1.0 - 0.55 * age);
  float q = rOut - r;
  float sd = max(max(-q, q - w), max(-u, u - 1.0) * arc);
  if (w < 0.008) sd = 1.0;

  // 4. THE TEARING: long openings placed by hand along the gesture, then two cuts: the smear comes apart, it never fades
  if (L >= 4 && age > 0.0) {
    for (int i = 0; i < 4; i++) {
      vec4 h = i == 0 ? vec4(0.25, 0.68, 0.042, 0.00) : i == 1 ? vec4(0.46, 0.34, 0.036, 0.16) : i == 2 ? vec4(0.56, 0.74, 0.050, 0.05) : vec4(0.74, 0.46, 0.040, 0.00);
      float g = easeOut((age - h.w) / 0.75, 2.0);
      if (g <= 0.0) continue;
      sd = max(sd, g * h.z - length(vec2((u - h.x) * arc / 5.0, q - h.y * w)));
    }
    for (int i = 0; i < 2; i++) {
      float at = i == 0 ? 0.36 : 0.68;
      float gap = 0.075 * smoothstep(0.30 + 0.25 * float(i), 1.0, age);
      if (gap > 0.0) sd = max(sd, gap - abs((u - at) * arc + (q - 0.5 * w) * 1.3));
    }
  }

  float inside = (1.0 - smoothstep(-aa, aa, sd)) * alive;
  float ink = OUT * (1.0 - 0.7 * age);                                                       // the line thins with the shape: no black shreds
  float line = (1.0 - smoothstep(ink - aa, ink + aa, sd)) * alive;
  // 5. THE FLATS: a near white with three tongues trailing back, a bright, a deep
  float v = q / max(w, 1e-3) + max(uc - 0.62, 0.0) * 1.6;                                   // the tail loses the white, then the bright
  float white = 0.26 + 0.34 * max(0.0, 1.0 - abs(u - 0.17) / (u < 0.17 ? 0.025 : 0.16))
                     + 0.28 * max(0.0, 1.0 - abs(u - 0.34) / (u < 0.34 ? 0.022 : 0.13))
                     + 0.20 * max(0.0, 1.0 - abs(u - 0.49) / (u < 0.49 ? 0.018 : 0.10));
  float mid = 0.68 + 0.20 * max(0.0, 1.0 - abs(u - 0.27) / (u < 0.27 ? 0.025 : 0.20));
  if (L < 5) {
    paint(vec3(L >= 3 ? (v < white ? 0.95 : 0.55) : 0.85), inside);
  } else {
    paint(uInk, line);
    vec3 c = v < white ? uHot * 1.9 : v < mid ? uVif * 1.45 : uDeep * 1.35;
    c *= uExposure;
    // one black line, thinning toward the tail, between the bright and the deep
    if (abs(v - mid) < 0.085 * (1.0 - uc * 1.6)) c = uInk;
    paint(c, inside);
  }

  // 3. THE MATTER, in flats too: three slivers of speed under the blade, along the gesture
  if (L >= 3) {
    for (int i = 0; i < 3; i++) {
      vec4 k = i == 0 ? vec4(0.28, 0.82, 0.060, 0.015) : i == 1 ? vec4(0.50, 1.04, 0.105, 0.012) : vec4(0.12, 0.46, 0.045, 0.008);   // from, to, below the edge, half width
      float x = (u - k.x) / (k.y - k.x);
      if (x <= 0.0 || x >= 1.0) continue;
      float wide = k.w * sin(x * 3.14159) * (1.0 - age) * smoothstep(0.015, 0.06, sec);
      if (wide <= 0.001) continue;
      float ds = abs((rBase - w - k.z) - r) - wide;
      paint(uInk, (1.0 - smoothstep(OUT * 0.6 - aa, OUT * 0.6 + aa, ds)) * alive);
      paint((i == 1 ? uDeep * 1.35 : uVif2 * 1.4) * uExposure, (1.0 - smoothstep(-aa, aa, ds)) * alive);
    }
  }

  // 6. THE ACCENTS: the razor's thread, and one sharp cross where the head is
  if (L >= 6) {
    float on = step(0.0, u) * step(u, 1.0) * step(0.008, w) * alive * (1.0 - smoothstep(0.20, 0.65, uc));
    light(uHot, exp(-abs(q - 0.005) * 220.0) * on * 1.1 * (1.0 - age));
    float tip = 1.0 - smoothstep(0.05, 0.11, sec);
    if (tip > 0.0) {
      float a = TH0 - head;
      vec2 at = C + RADIUS * vec2(cos(a), sin(a));
      vec2 along = vec2(sin(a), -cos(a));
      float g = min(needle(p, at - along * 0.10, at + along * 0.13, 0.013), needle(p, at - vec2(-along.y, along.x) * 0.08, at + vec2(-along.y, along.x) * 0.08, 0.008));
      light(uHot, (1.0 - smoothstep(-aa, aa, g)) * 2.2 * tip);
    }
  }

  // 7. THE SHARDS: two-faced lozenges ringed with ink, and a few thin needles, mostly in the blow's direction
  if (L >= 7 && dot(p, p) < 1.3) {
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float life = sec / mix(0.24, 0.46, hash11(fi + 61.0));
      if (life >= 1.0) continue;
      float a = i < 4 ? mix(-0.80, 1.25, (fi + 0.7 * hash11(fi + 62.0)) / 4.0) : 2.55;
      vec2 c = vec2(cos(a), sin(a)) * (0.10 + mix(0.32, 0.76, hash11(fi + 63.0)) * easeOut(life, 2.4)) + vec2(0.0, -0.36 * life * life);
      vec2 o = rot(p - c, -a + life * mix(-6.0, 6.0, hash11(fi + 64.0)));
      vec2 size = vec2(0.088, 0.028) * mix(0.50, 1.20, hash11(fi + 65.0)) * (1.0 - life * life * 0.75);
      float dm = (abs(o.x) / size.x + abs(o.y) / size.y - 1.0) * size.y * 0.9;
      paint(uInk, 1.0 - smoothstep(OUT * 0.75 - aa, OUT * 0.75 + aa, dm));
      paint((o.y > 0.0 ? uHot * 1.7 : uVif * 1.35) * uExposure, 1.0 - smoothstep(-aa, aa, dm));
    }
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = sec / mix(0.13, 0.28, hash11(fi + 13.0));
      if (life >= 1.0) continue;
      float a = mix(-1.0, 1.2, (fi + hash11(fi + 5.0)) / 6.0);
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = dir * (0.18 + mix(0.30, 0.78, hash11(fi + 7.0)) * easeOut(life, 2.2)) + vec2(0.0, -0.20 * life * life);
      float n = needle(p, at - dir * (0.02 + 0.17 * (1.0 - life)), at, 0.008 * (1.0 - life * 0.6));
      light(mix(uHot, uVif, sat(life * 1.5)), (1.0 - smoothstep(-aa, aa, n)) * 2.3 * (1.0 - life * life));
    }
  }
}
`;

/** the few tools of the bench's base (art-lab/vfx/lib.mjs) the shader draws with, under the same names */
const HEAD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uFlip, uExposure;
uniform vec3 uHot, uVif, uVif2, uDeep, uInk;
#define TAU 6.28318530718
float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float sat(float x) { return clamp(x, 0.0, 1.0); }
float easeOut(float x, float k) { return 1.0 - pow(1.0 - sat(x), k); }
float angleOf(vec2 d) { return dot(d, d) < 1e-10 ? 0.0 : atan(d.y, d.x); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float needle(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
}
vec3 gCol = vec3(0.0);
float gA = 0.0;
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
void light(vec3 c, float k) { gCol += c * max(k, 0.0) * uExposure; }
`;

const MAIN = /* glsl */ `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uFlip;
  drawFx(p, uTime, 8, max(fwidth(vUv.x) * 2.0, 1e-4));
  if (gA < 0.004 && dot(gCol, gCol) < 1e-6) discard;
  gl_FragColor = vec4(gCol, gA);
}`;

const VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export interface InkTrial {
  /** the blow on a fighter: its feet, how high its chest is, the side's element, the blow going toward -x */
  play(feet: THREE.Vector3, chest: number, element: string, mirror: boolean): void;
  update(dt: number): void;
  clear(): void;
  /** one draw under the loading screen, hidden and kept (it holds the program: FxEngine.warm's reason) */
  warm(at: THREE.Vector3): void;
  settle(): void;
}

/** `exposure`: the engine's own (FX_EXPOSURE), shared */
export function createInkTrial(root: THREE.Group, camera: THREE.Camera, exposure: { value: number }): InkTrial {
  const geometry = new THREE.PlaneGeometry(INK_SIZE, INK_SIZE);
  const live: { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; t: number }[] = [];
  let held: THREE.Mesh | null = null;
  const quaternion = new THREE.Quaternion(), eye = new THREE.Vector3();
  const make = (element: string, mirror: boolean) => {
    const P = element === 'fire' ? INK_PALETTES.fire : INK_PALETTES.steel;
    const colour = (hex: number) => ({ value: new THREE.Color(hex) });
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: HEAD + INK_BLOW_GLSL + MAIN,
      uniforms: {
        uTime: { value: 0 }, uFlip: { value: mirror ? -1 : 1 }, uExposure: exposure,
        uHot: colour(P.hot), uVif: colour(P.vif), uVif2: colour(P.vif2), uDeep: colour(P.deep), uInk: colour(P.ink),
      },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 79; // the engine's slash layer
    mesh.layers.set(LAYER_NOREFLECT);
    root.add(mesh);
    return mesh;
  };
  const drop = (mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>) => { root.remove(mesh); mesh.material.dispose(); };
  return {
    play(feet, chest, element, mirror) {
      const mesh = make(element, mirror);
      camera.getWorldPosition(eye);
      const dx = eye.x - feet.x, dz = eye.z - feet.z, far = Math.hypot(dx, dz) || 1;
      mesh.position.set(feet.x + (dx / far) * 0.4, feet.y + chest, feet.z + (dz / far) * 0.4); // toward the camera, over the sprite
      camera.getWorldQuaternion(quaternion);
      mesh.quaternion.copy(quaternion);
      live.push({ mesh, t: 0 });
    },
    update(dt) {
      for (let i = live.length - 1; i >= 0; i--) {
        const fx = live[i]!;
        fx.t += dt;
        camera.getWorldQuaternion(quaternion);
        fx.mesh.quaternion.copy(quaternion);
        fx.mesh.material.uniforms.uTime!.value = Math.min(1, fx.t / INK_DURATION);
        if (fx.t >= INK_DURATION) { drop(fx.mesh); live.splice(i, 1); }
      }
    },
    clear() { for (const fx of live.splice(0)) drop(fx.mesh); },
    warm(at) { const mesh = make('steel', false); mesh.position.copy(at); held = mesh; },
    settle() { if (held) held.visible = false; },
  };
}
