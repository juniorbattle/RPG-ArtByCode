// La garde « Peau d'ours » (m_hide, Rhosk). Étude, rien dans le jeu.
// LA COMMANDE : un pelage qui se HÉRISSE sur les épaules et le dos, en une vague de l'arrière vers l'avant ; il frémit, puis se couche.
// La rangée longue passe derrière le corps (il en cache les racines), la courte devant, sur l'échine. Un fond sombre sous chaque mèche :
// sans lui, le premier essai disparaissait sur l'armure claire.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Peau d’ours (pelage hérissé)';
export const PALETTE = palette({ hot: 0xffe6bc, vif: 0xd8944c, vif2: 0xa86020, deep: 0x4a2608 });
export const STAGE = { on: 'foe', y: 1.05, z: 0.4, size: 4.6, depth: true, key: 0.4, focus: [0.05, 0.15], moments: [0.12, 0.34, 0.74] };
export const react = reactOf(0xe8c08a, 5, [0.05, 0.15]);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
// une mèche : s sur le contour (0 le bas du dos, 1 le devant de l'épaule), les rayons du contour, la longueur, la largeur, son départ
void tuft(vec2 p, float s, vec2 r, float len, float w, float t0, float t, int L, float seed, float k) {
  float grow = L >= 2 ? rise(t, t0, t0 + 0.09) : 1.0;
  if (grow <= 0.0) return;
  float th = mix(-0.55, 3.30, s);
  vec2 m = vec2(0.050, gG + 0.62 * gH);
  vec2 base = m + r * vec2(cos(th), sin(th));
  if (length(p - base) > len * 1.5 + 0.08) return;
  vec2 dir = vec2(cos(th), sin(th)) + vec2(0.55, -0.30);          // couché vers l'arrière
  dir /= max(length(dir), 0.001);
  float lie = smoothstep(0.76, 0.98, t);
  dir = rot(dir, 0.08 * sin(t * 46.0 + seed * 9.0) * (1.0 - lie) - 0.75 * lie * (th < 1.57 ? 1.0 : -1.0));
  float l = len * grow * (1.0 + 0.30 * exp(-max(t - t0 - 0.08, 0.0) * 12.0) * step(t0 + 0.08, t));
  vec2 tip = base + dir * l;
  float under = needle(p, tip, base, w * 1.25);
  paint(mix(uDeep, uInk, 0.25), (1.0 - smoothstep(-0.004, 0.009, under)) * 0.58 * held(t));
  shine(blade(p, tip, base, w), w, k * held(t));
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (behind()) {
    for (int i = 0; i < 15; i++) {
      float f = float(i), s = f / 14.0;
      tuft(p, s + 0.02 * (hash11(f) - 0.5), vec2(0.200, 0.245), 0.180 + 0.130 * hash11(f * 3.0 + 1.0), 0.029, 0.02 + 0.15 * s, t, L, f, 0.95);
    }
  }
  if (inFront() && L >= 3) {
    for (int i = 0; i < 9; i++) {
      float f = float(i), s = (f + 0.5) / 9.0 * 0.92;
      tuft(p, s, vec2(0.165, 0.190), 0.105 + 0.070 * hash11(f * 5.0 + 2.0), 0.019, 0.09 + 0.15 * s, t, L, f + 20.0, 0.80);
    }
  }
  if (L >= 4 && inFront()) {
    float wipe = rise(t, 0.06, 0.22);
    if (wipe > 0.0) shine(arcBlade(p, vec2(0.045, gG + 0.60 * gH), vec2(0.225, 0.235), 0.05, mix(0.1, 2.95, wipe), 0.032), 0.032, 0.70 * held(t));
  }
  if (L >= 5 && inFront()) {
    float a = exp(-(t - 0.23) * (t - 0.23) / 0.0012);
    shine(glint(p, vec2(-0.13, gG + 0.78 * gH), 0.12 * a, 0.009, 0.6), 0.009, a);
  }
  if (L >= 6) {
    float stamp = rise(t, 0.10, 0.28), fade = (1.0 - smoothstep(0.30, 0.55, t)) * step(0.10, t);
    vec2 r = vec2(0.18 + 0.24 * stamp, 0.040 + 0.040 * stamp);
    if (inFront()) shine(bow(p, vec2(0.02, gG + 0.012), r, -1.5707963, 1.25, 0.011), 0.011, fade);
    if (behind()) shine(bow(p, vec2(0.02, gG + 0.012), r, 1.5707963, 1.25, 0.008), 0.008, fade * 0.7);
  }
  if (L >= 7 && inFront()) {
    for (int i = 0; i < 5; i++) {
      float f = float(i);
      float age = sat((t - 0.2 - 0.06 * f) / 0.36);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(0.10 + 0.26 * hash11(f * 2.0) + 0.09 * age, gG + (0.45 + 0.40 * hash11(f * 4.0)) * gH - 0.10 * age);
      shine(blade(p, at + vec2(0.034, -0.020), at, 0.0055), 0.0055, 0.85 * sin(age * 3.14159265));
    }
  }
}
`;
