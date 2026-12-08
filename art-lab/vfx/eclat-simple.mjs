// L'éclat, « Coup simple » : UN croissant fin qui tombe en avant à travers la cible ; au contact un cheveu de lumière dans le sens de la
// coupe et un court en travers ; après, trois échardes jetées vers le bas. Court et léger : c'est le coup qu'on voit le plus. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Coup simple';
export const DURATION = 0.3;
export { LAYERS };
export const PALETTE = palette('simple');
export const STAGE = { on: 'foe', y: 1.35, z: 0.4, size: 3.6, key: 0.2, focus: [0.05, 0], moments: [0.1, 0.3, 0.6], flash: [[0.02, 0.1]], light: ['steel', 0.02, 11, 0.26] };

export const GLSL = STYLE + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.3;
  vec2 c = vec2(-0.52, -0.16), r = vec2(0.66, 0.74);
  float A0 = 1.85, A1 = -0.80;
  float head = L >= 2 ? easeOut(sec / 0.045, 2.4) : 1.0;
  float tail = L >= 2 ? pow(sat((sec - 0.05) / 0.23), 1.25) : 0.0;
  float w = 0.058 * (1.0 - 0.55 * sat((sec - 0.09) / 0.2));
  if (head - tail > 0.015) shine(arcBlade(p, c, r, mix(A0, A1, tail), mix(A0, A1, head), w), w, 1.0);
  // un second fil, plus court, qui court devant le premier
  if (L >= 5) {
    float h2 = easeOut((sec - 0.015) / 0.05, 2.4), t2 = pow(sat((sec - 0.045) / 0.17), 1.2);
    if (h2 - t2 > 0.015) shine(arcBlade(p, c, r * 1.17, mix(1.35, -0.55, t2), mix(1.35, -0.55, h2), w * 0.34), w * 0.34, 0.9);
  }
  // la marque au contact : dans le sens de la coupe, puis en travers
  if (L >= 3 && sec > 0.028 && sec < 0.125) {
    float k = 1.0 - sat((sec - 0.06) / 0.065);
    vec2 at = c + r * vec2(cos(0.22), sin(0.22));
    vec2 along = normalize(vec2(r.x * sin(0.22), -r.y * cos(0.22))), side = vec2(-along.y, along.x);
    shine(lens(p, at - along * 0.52 * k, at + along * 0.52 * k, 0.020 * k), 0.020 * k, 1.0);
    shine(lens(p, at - side * 0.24 * k, at + side * 0.24 * k, 0.017 * k), 0.017 * k, 1.0);
  }
  // les échardes, jetées dans le sens du coup
  if (L >= 4) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float life = (sec - 0.05 - 0.012 * fi) / (0.17 + 0.03 * fi);
      if (life <= 0.0 || life >= 1.0) continue;
      float a = -1.25 + 0.55 * fi;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = vec2(0.10, -0.08) + dir * (0.12 + 0.42 * easeOut(life, 2.0));
      float ws = 0.022 * (1.0 - life);
      shine(lens(p, at - dir * 0.09 * (1.0 - life * 0.5), at + dir * 0.09 * (1.0 - life * 0.5), ws), ws, 1.0 - life * life);
    }
  }
}
`;
