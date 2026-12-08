// La garde « Arc-boutement » (m_brace : Vessa, Cassius, Orla et les gens de la ville). Étude, rien dans le jeu.
// LA COMMANDE : se caler et encaisser. Deux CHEVRONS épais, pointe vers l'adversaire, viennent se loger devant lui l'un dans l'autre ; ses appuis
// fendent le sol ; la poussée les fait reculer deux fois et tenir ; à la fin ils se referment sur leur pointe.
// Un premier dessin (un montant et deux étais) se lisait comme des bâtons posés contre lui, confondus avec son épée : écarté.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Arc-boutement (chevrons)';
export const PALETTE = palette({ hot: 0xfff8e8, vif: 0xffd79a, vif2: 0xe0a35e, deep: 0x6e4a2a });
export const STAGE = { on: 'foe', y: 1.05, z: 0.4, size: 4.6, depth: true, key: 0.4, focus: [-0.25, -0.1], moments: [0.14, 0.34, 0.74] };
export const react = reactOf(0xffd9a0, 5, [-0.35, -0.1]);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
// la poussée encaissée : deux secousses
float shove(float t) {
  float a = t - 0.36, b = t - 0.57;
  return (a > 0.0 ? exp(-a * 22.0) : 0.0) + (b > 0.0 ? exp(-b * 22.0) : 0.0);
}
// un chevron : sa pointe, ses deux bouts, sa largeur, son instant
void wedge(vec2 p, vec2 apex, vec2 up, vec2 low, float w, float t0, float t, int L) {
  float in_ = L >= 2 ? rise(t, t0, t0 + 0.10) : 1.0;
  if (in_ <= 0.0) return;
  float shut = smoothstep(0.78, 0.98, t);
  vec2 off = vec2(-0.26 * (1.0 - in_) + 0.028 * shove(t), 0.0);
  vec2 a = apex + off;
  vec2 u = mix(up + off, a, shut), d = mix(low + off, a, shut);
  float k = held(t) * (1.0 + 0.55 * shove(t));
  float under = min(taper(p, u, a, 0.0, w * 1.5), taper(p, d, a, 0.0, w * 1.5));
  paint(mix(uDeep, uInk, 0.35), (1.0 - smoothstep(-0.004, 0.012, under)) * 0.42 * k);
  shine(blade(p, u, a, w), w, k);
  shine(blade(p, d, a, w), w, k);
}
// une fente au sol, en deux brisures
void crack(vec2 p, vec2 from, vec2 mid, vec2 to, float t0, float t) {
  float go = rise(t, t0, t0 + 0.12);
  if (go <= 0.0) return;
  float k = (0.55 + 0.9 * exp(-max(t - t0, 0.0) * 7.0) + 0.6 * shove(t)) * held(t);
  vec2 m = mix(from, mid, sat(go * 2.0));
  shine(blade(p, m, from, 0.008), 0.008, k);
  if (go > 0.5) shine(blade(p, mix(mid, to, sat(go * 2.0 - 1.0)), mid, 0.006), 0.006, k * 0.85);
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (!inFront()) return;
  float y = gG + 0.48 * gH;
  wedge(p, vec2(-0.455, y), vec2(-0.180, gG + 0.99 * gH), vec2(-0.220, gG + 0.04 * gH), 0.032, 0.02, t, L);
  if (L >= 3) wedge(p, vec2(-0.325, y), vec2(-0.140, gG + 0.80 * gH), vec2(-0.165, gG + 0.19 * gH), 0.019, 0.11, t, L);
  if (L >= 4) {
    float a = shove(t);
    shine(glint(p, vec2(-0.455 + 0.028 * a, y), 0.14 * a + 0.02, 0.009, 0.0), 0.009, a * held(t));
  }
  if (L >= 5) {
    float g = gG + 0.012;
    crack(p, vec2(-0.14, g), vec2(-0.26, g + 0.022), vec2(-0.41, g - 0.030), 0.12, t);
    crack(p, vec2(-0.12, g - 0.01), vec2(-0.20, g - 0.045), vec2(-0.30, g - 0.052), 0.15, t);
    crack(p, vec2(0.12, g), vec2(0.22, g - 0.030), vec2(0.34, g - 0.012), 0.16, t);
  }
  if (L >= 7) {
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.12 - 0.012 * f - (f > 2.5 ? 0.24 : 0.0)) / 0.28);
      if (age <= 0.0 || age >= 1.0) continue;
      float side = mod(f, 3.0) < 1.5 ? -1.0 : 1.0;
      vec2 at = vec2(-0.12 + 0.20 * step(0.0, side) + side * (0.05 + 0.10 * hash11(f)) * age, gG + (0.17 + 0.10 * hash11(f * 3.0)) * age - 0.20 * age * age);
      shine(blade(p, at - vec2(side * 0.016, 0.022), at, 0.0055), 0.0055, 0.9 * (1.0 - age));
    }
  }
}
`;
