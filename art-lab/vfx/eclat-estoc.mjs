// L'éclat, « Estoc » (l'ultime) : en deux temps. D'abord sept pointes frappent vers UN point, une à une, de tous les côtés ; puis le point
// lâche : une grande lance le traverse, une couronne de dents se lève du sol, des filets montent. Il se prépare, puis il éclate. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Estoc';
export const DURATION = 0.82;
export { LAYERS };
export const PALETTE = palette('estoc');
export const STAGE = { on: 'foe', y: 1.45, z: 0.4, size: 5.6, key: 0.34, focus: [0, -0.1], moments: [0.2, 0.34, 0.6], flash: [[0.23, 0.38]], light: ['gold', 0.23, 28, 0.55], depth: true };

export const GLSL = STYLE + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.82;
  float floorY = uGround + 0.03;
  // premier temps : les pointes vers le centre
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float born = 0.028 * fi, s = L >= 2 ? sec - born : 0.05;
    if (s <= 0.0 || s > 0.16 || !inFront()) continue;
    float a = i == 0 ? 3.0 : i == 1 ? 0.7 : i == 2 ? -2.4 : i == 3 ? 1.9 : i == 4 ? -0.35 : i == 5 ? 3.65 : 1.15;
    vec2 d = vec2(cos(a), sin(a));
    float far_ = 0.86 - 0.80 * easeOut(s / 0.055, 2.2);
    float near_ = 0.92 - 0.86 * sat((s - 0.045) / 0.10);
    vec2 head = d * max(far_, 0.05), tail = d * max(near_, 0.05);
    if (d.y < 0.0) { head.y = max(head.y, floorY); tail.y = max(tail.y, floorY); }
    float w = 0.030;
    if (distance(head, tail) > 0.03) shine(blade(p, tail, head, w), w, 1.0);
  }
  // le point retenu, qui grossit
  if (L >= 3 && sec > 0.05 && sec < 0.24 && inFront()) {
    float k = sat((sec - 0.05) / 0.18);
    shine(glint(p, vec2(0.0), 0.05 + 0.13 * k, 0.012 + 0.022 * k, 0.785), 0.012 + 0.022 * k, 1.0);
  }
  // second temps : il lâche
  float s = L >= 2 ? sec - 0.23 : 0.06;
  if (s > 0.0) {
    float grow = easeOut(s / 0.05, 2.6), fade = 1.0 - sat((s - 0.09) / 0.30);
    // la couronne de dents, inégales, la plus haute juste derrière la cible
    if (L >= 4 && behind()) {
      for (int i = 0; i < 7; i++) {
        float fi = float(i) - 3.0;
        float life = (s - 0.016 * abs(fi)) / (0.42 - 0.02 * abs(fi));
        if (life <= 0.0 || life >= 1.0) continue;
        float up = easeOut(life * 3.2, 2.4) * (1.0 - 0.30 * life);
        // toutes partent presque du même pied et s'écartent : un éclatement, pas une palissade
        float tall = i == 0 ? 0.58 : i == 1 ? 1.10 : i == 2 ? 0.84 : i == 3 ? 1.40 : i == 4 ? 0.96 : i == 5 ? 1.22 : 0.52;
        vec2 base = vec2(fi * 0.055 + 0.02 * hash11(fi + 12.0), floorY);
        float w = 0.092 * (1.0 - life) * (0.5 + 0.4 * tall);
        shine(blade(p, base + vec2(fi * 0.215 * up, tall * up), base, w), w, 1.0 - life * life * life);
      }
    }
    // la grande lance, seule : à travers le point
    if (fade > 0.0 && inFront()) {
      float w = 0.095 * fade;
      shine(blade(p, vec2(-0.96 * grow, 0.0), vec2(0.97 * grow, 0.0), w), w, 1.0);
    }
    // les filets qui montent
    if (L >= 5 && behind()) {
      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float life = (s - 0.10 - hash11(fi + 21.0) * 0.12) / 0.32;
        if (life <= 0.0 || life >= 1.0) continue;
        vec2 at = vec2((hash11(fi + 22.0) - 0.5) * 1.15, floorY + 0.18 + hash11(fi + 23.0) * 0.45 + 0.52 * easeOut(life, 1.6));
        float w = 0.011 * (1.0 - life);
        shine(lens(p, at - vec2(0.0, 0.085), at + vec2(0.0, 0.085), w), w, (1.0 - life) * (1.0 - life) + 0.3 * (1.0 - life));
      }
    }
  }
}
`;
