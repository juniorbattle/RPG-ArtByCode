// La garde « Porte de Fer » (m_bulwark, Marek). Étude, rien dans le jeu.
// LA COMMANDE : une herse tombe devant lui, barreau après barreau, chacun claquant au sol avec ses étincelles ; trois traverses les lient,
// les rivets s'allument ; à la fin la herse se relève.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Porte de Fer (herse)';
export const PALETTE = palette({ hot: 0xfff6cf, vif: 0xffa640, vif2: 0xff5a1f, deep: 0x8a2410 });
export const STAGE = { on: 'foe', y: 1.05, z: 0.4, size: 4.6, depth: true, key: 0.4, focus: [-0.34, 0.0], moments: [0.13, 0.34, 0.8] };
export const react = reactOf(0xff8a3a, 8, [-0.35, -0.2]);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
float barX(float f) { return -0.535 + 0.090 * f; }
float barTop(float f) { return gG + gH * (1.04 + 0.18 * sin((f + 0.5) / 5.0 * 3.14159265)); }   // le linteau en arc
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (!inFront()) return;
  float lift = 0.34 * smoothstep(0.78, 1.0, t);
  float keep = held(t);
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float t0 = 0.02 + 0.030 * f;
    float fall = L >= 2 ? sat((t - t0) / 0.085) : 1.0;
    if (fall <= 0.0) continue;
    float off = 0.55 * (1.0 - fall * fall) + lift * (1.0 - 0.05 * f);
    float x = barX(f);
    vec2 top = vec2(x, barTop(f) + off), foot_ = vec2(x, gG + 0.012 + off);
    paint(mix(uDeep, uInk, 0.3), (1.0 - smoothstep(-0.003, 0.008, taper(p, top, foot_, 0.004, 0.015))) * 0.50 * keep);
    shine(lens(p, top, foot_, 0.0165), 0.0165, 0.85 * keep);
    if (L >= 5 && t > t0 + 0.08) {
      float hit = exp(-(t - t0 - 0.08) * 12.0);
      float go = rise(t, t0 + 0.08, t0 + 0.2);
      vec2 foot = vec2(x, gG + 0.015);
      shine(blade(p, foot + vec2(-0.015, 0.01), foot + vec2(-0.085, 0.075) * go - vec2(0.015, 0.0), 0.0055), 0.0055, hit);
      shine(blade(p, foot + vec2(0.012, 0.008), foot + vec2(0.055, 0.052) * go + vec2(0.012, 0.0), 0.0045), 0.0045, hit);
      shine(glint(p, foot, 0.085, 0.007, 0.0), 0.007, hit);
    }
  }
  if (L >= 3) {
    for (int j = 0; j < 3; j++) {
      float fj = float(j);
      float wipe = rise(t, 0.22 + 0.05 * fj, 0.31 + 0.05 * fj);
      if (wipe <= 0.0) continue;
      float y = gG + gH * (0.24 + 0.36 * fj) + lift;
      vec2 a = vec2(-0.580, y - 0.004), b = vec2(mix(-0.56, -0.130, wipe), y + 0.006);
      shine(lens(p, a, b, 0.012), 0.012, 0.85 * keep);
      if (L >= 4) {
        for (int i = 0; i < 5; i++) {
          float f = float(i);
          float at = 0.31 + 0.05 * fj + 0.018 * f;
          float on = exp(-(t - at) * (t - at) / 0.0008);
          shine(glint(p, vec2(barX(f), y), 0.030 + 0.045 * on, 0.006, 0.785), 0.006, (0.45 * step(at, t) + on) * keep);
        }
      }
    }
  }
  if (L >= 6) shine(bow(p, vec2(-0.355, gG + 0.012), vec2(0.28, 0.045), -1.5707963, 1.3, 0.008), 0.008, rise(t, 0.12, 0.24) * keep * 0.75);
  if (L >= 7) {
    // la chaleur qui monte entre les barreaux
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.2 - 0.07 * f) / 0.38);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(barX(mod(f * 3.0, 5.0)) + 0.044 + 0.012 * sin(age * 7.0 + f), gG + 0.06 + 0.55 * age);
      shine(blade(p, at - vec2(0.004, 0.036), at, 0.0045), 0.0045, 0.85 * sin(age * 3.14159265));
    }
  }
}
`;
