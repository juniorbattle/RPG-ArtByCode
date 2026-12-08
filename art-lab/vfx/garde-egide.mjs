// La garde « Égide » (m_aegis, Ilse). Étude, rien dans le jeu.
// LA COMMANDE : un bouclier de soleil descend DERRIÈRE lui : une roue de crocs de lumière, tous de longueurs différentes, autour de deux cercles
// ouverts, qui tourne lentement ; une couronne se pose au-dessus de la tête ; à la fin le tout remonte. Rien devant le corps.
// Un premier dessin (des rais verticaux) se confondait avec la herse de la « Porte de Fer » : écarté.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Égide (soleil derrière)';
export const PALETTE = palette({ hot: 0xffffff, vif: 0xfff2c4, vif2: 0xffd873, deep: 0x9a7a30 });
export const STAGE = { on: 'foe', y: 1.05, z: 0.4, size: 4.6, depth: true, key: 0.4, focus: [0, 0.12], moments: [0.14, 0.34, 0.74] };
export const react = reactOf(0xffe6a0, 8, [0.05, 0.2]);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float come = L >= 2 ? rise(t, 0.0, 0.18) : 1.0;
  float leave = smoothstep(0.76, 1.0, t);
  float keep = held(t);
  vec2 c = vec2(0.045, gG + 0.63 * gH + 0.26 * (1.0 - come) + 0.14 * leave);
  if (behind()) {
    // le champ : une lueur pleine, tenue, qui détache sa silhouette
    float d = length((p - c) * vec2(1.0, 1.04));
    if (L >= 3) glow(mix(uDeep, gBody, 0.40), (1.0 - smoothstep(0.24, 0.405, d)) * (0.40 + 0.30 * smoothstep(0.22, 0.40, d)) * come * keep * gEdge, 0.55);
    float turn = t * 0.55;
    shine(bow(p, c, vec2(0.405), 1.70 + turn, 1.45, 0.022), 0.022, come * keep);
    shine(bow(p, c, vec2(0.405), 4.85 + turn, 1.25, 0.022), 0.022, come * keep);
    if (L >= 4) {
      shine(bow(p, c, vec2(0.325), 0.20 - turn, 1.05, 0.012), 0.012, rise(t, 0.12, 0.24) * keep * 0.85);
      shine(bow(p, c, vec2(0.325), 3.35 - turn, 1.20, 0.012), 0.012, rise(t, 0.16, 0.28) * keep * 0.85);
    }
    for (int i = 0; i < 13; i++) {
      float f = float(i);
      float a = f * TAU / 13.0 + 0.22 * (hash11(f + 9.0) - 0.5) + turn;
      float t0 = 0.07 + 0.012 * mod(f * 5.0, 13.0);
      float grow = L >= 2 ? rise(t, t0, t0 + 0.11) : 1.0;
      if (grow <= 0.0) continue;
      float len = mod(f, 3.0) < 0.5 ? 0.22 : 0.09 + 0.08 * hash11(f * 3.0);
      vec2 dir = vec2(cos(a), sin(a));
      vec2 base = c + dir * 0.425;
      float w = len > 0.18 ? 0.026 : 0.017;
      shine(blade(p, base + dir * len * grow, base, w), w, keep);
    }
  }
  if (inFront()) {
    vec2 crown = vec2(0.0, gG + 1.04 * gH + 0.24 * (1.0 - come) + 0.14 * leave);
    shine(bow(p, crown, vec2(0.17, 0.045), -1.5707963, 1.75, 0.011), 0.011, rise(t, 0.10, 0.22) * keep);
    if (L >= 5) {
      float a = exp(-(t - 0.20) * (t - 0.20) / 0.0016), b = exp(-(t - 0.55) * (t - 0.55) / 0.0014);
      shine(glint(p, crown + vec2(0.0, 0.03), 0.18 * a, 0.010, 0.0), 0.010, a);
      shine(glint(p, c + vec2(-0.35, 0.20), 0.12 * b, 0.008, 0.0), 0.008, b);
    }
    if (L >= 6) {
      for (int i = 0; i < 6; i++) {
        float f = float(i);
        float age = sat((t - 0.22 - 0.07 * f) / 0.42);
        if (age <= 0.0 || age >= 1.0) continue;
        vec2 at = vec2(-0.24 + 0.50 * hash11(f * 7.0 + 1.0) + 0.03 * sin(age * 6.0 + f), crown.y - 0.06 - 0.50 * age);
        shine(lens(p, at - vec2(0.012, 0.022), at + vec2(0.012, 0.022), 0.006), 0.006, 0.9 * sin(age * 3.14159265));
      }
    }
  }
  if (L >= 7) {
    float ring = rise(t, 0.24, 0.40) * keep;
    if (inFront()) shine(bow(p, vec2(0.0, gG + 0.015), vec2(0.31, 0.06), -1.5707963, 1.15, 0.007), 0.007, ring * 0.7);
    if (behind()) shine(bow(p, vec2(0.0, gG + 0.015), vec2(0.31, 0.06), 1.5707963, 1.15, 0.006), 0.006, ring * 0.5);
  }
}
`;
