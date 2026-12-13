/** « L'éclat » as the game draws it (journal Passe VX11): one square of light facing the camera on the one a blow lands on, a program per shape, nothing loaded.
 *  The shapes and their style are eclatShapes.ts, which the bench draws too; here only the few tools of the bench's base (art-lab/vfx/lib.mjs) they draw with, under
 *  the same names, and the material. Light added over the scene, holding a little of what is behind it so that it keeps its colour by day, without touching the
 *  scene's mask. */
import * as THREE from 'three';
import { maskSafeBlending } from '../../atmosphere/SceneUniforms';
import { ECLAT_SHAPES, ECLAT_STYLE, type EclatColours, type EclatShape } from './eclatShapes';
import { FX_PALETTES, type FxElement } from './fxPalettes';

export const VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** the side of the noise's lattice: past it the noise repeats, far beyond what one square shows */
const LATTICE = 256;

/** the bench's lattice values, in an image built here once: the strands' noise is written into every stroke of a program, and computed there it doubled the time the
 *  arena takes to compile them (Passe VX11) */
function noiseTexture(): THREE.DataTexture {
  const data = new Uint8Array(LATTICE * LATTICE), fract = (x: number) => x - Math.floor(x);
  for (let y = 0; y < LATTICE; y++) for (let x = 0; x < LATTICE; x++) {
    let qx = fract(x * 0.1031), qy = fract(y * 0.1031), qz = qx;
    const d = qx * (qy + 33.33) + qy * (qz + 33.33) + qz * (qx + 33.33);
    qx += d; qy += d; qz += d;
    data[y * LATTICE + x] = Math.round(255 * fract((qx + qy) * qz));
  }
  const texture = new THREE.DataTexture(data, LATTICE, LATTICE, THREE.RedFormat, THREE.UnsignedByteType);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
let NOISE: THREE.DataTexture | null = null;
/** the one noise image, for the spells too (spells.ts) */
export const strandNoise = (): THREE.DataTexture => (NOISE ??= noiseTexture());

/** the base of a square that draws « L'éclat's » style: the attacks here, the protections in guards.ts */
export const HEAD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uFlip, uExposure, uGround;
uniform vec3 uHot, uVif, uVif2, uDeep;
uniform sampler2D uNoise;
const float uGray = 0.0;
#define TAU 6.28318530718
float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float vnoise(vec2 p) {                       // the texture's own filtering between four lattice values, eased as the bench's
  vec2 i = floor(p), f = fract(p);
  return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${LATTICE}.0, 0.0).r;
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = R * p * 2.07 + vec2(7.3, 2.9); a *= 0.5; }
  return v / 0.875;
}
float sat(float x) { return clamp(x, 0.0, 1.0); }
float easeOut(float x, float k) { return 1.0 - pow(1.0 - sat(x), k); }
float angleOf(vec2 d) { return dot(d, d) < 1e-10 ? 0.0 : atan(d.y, d.x); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float taper(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - mix(wa, wb, h);
}
float needle(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
}
vec3 gCol = vec3(0.0);
float gA = 0.0;
`;

export const MAIN = /* glsl */ `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uFlip;
  drawFx(p, uTime, 8, max(fwidth(vUv.x) * 2.0, 1e-4));
  if (gA < 0.004 && dot(gCol, gCol) < 1e-6) discard;
  gl_FragColor = vec4(gCol, gA);
}`;

const hexOf = (css: string): number => parseInt(css.slice(1), 16);
/** an attack's colours: its own; a rival's plain blows (the recipe's fire) keep their forge red; a shape of the shared effects takes its element's palette (white-hot core,
 *  saturated edge, bright body, dark rim) */
export function eclatColours(shape: EclatShape, element: string): EclatColours {
  const S = ECLAT_SHAPES[shape];
  if (S.palette === 'element') { const P = FX_PALETTES[element as FxElement]; if (P) return { hot: hexOf(P.core), vif: hexOf(P.edge), vif2: hexOf(P.body), deep: hexOf(P.dark) }; }
  return element === 'fire' && S.foe ? S.foe : S.colours;
}

/** a square's material: the whole effect, over whatever stands there (no depth test; `uPass` 0, the two planes of the shapes drawn as one) */
export function eclatMaterial(shape: EclatShape, element: string, mirror: boolean, exposure: { value: number }, few: boolean, kind = 0): THREE.ShaderMaterial {
  const S = ECLAT_SHAPES[shape], P = eclatColours(shape, element);
  const colour = (hex: number) => ({ value: new THREE.Color(hex) });
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: HEAD + ECLAT_STYLE + S.glsl + MAIN,
    uniforms: {
      uTime: { value: 0 }, uFlip: { value: mirror ? -1 : 1 }, uExposure: exposure, uFew: { value: few ? 1 : 0 }, uPass: { value: 0 }, uKind: { value: kind },
      uGround: { value: (-2 * S.y) / S.size },
      uHot: colour(P.hot), uVif: colour(P.vif), uVif2: colour(P.vif2), uDeep: colour(P.deep),
      uNoise: { value: strandNoise() },
    },
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
  });
}

/** the target lit by the blow: what its tint is multiplied by while the effect says so (the study's numbers); milder, and once, under the reduced motion */
export function eclatTint(shape: EclatShape, element: string, t: number, few: boolean): [number, number, number] | null {
  const spans = few ? ECLAT_SHAPES[shape].flash.slice(0, 1) : ECLAT_SHAPES[shape].flash;
  if (!spans.some(([a, b]) => t >= a && t < b)) return null;
  const c = new THREE.Color(eclatColours(shape, element).vif), base = few ? 0.9 : 0.75, k = few ? 1.2 : 2.8;
  return [base + k * c.r, base + k * c.g, base + k * c.b];
}
