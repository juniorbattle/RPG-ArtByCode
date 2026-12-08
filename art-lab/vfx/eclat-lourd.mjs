// L'éclat, « Coup lourd » : un grand couperet de lumière tombe du haut jusqu'au sol, et le sol se fend en V ; des éclats jaillissent et
// retombent. Vertical et pesant : le geste finit PAR TERRE, pas sur la poitrine. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Coup lourd';
export const DURATION = 0.52;
export { LAYERS };
export const PALETTE = palette('lourd');
export const STAGE = { on: 'foe', y: 1.55, z: 0.4, size: 5.0, key: 0.2, focus: [-0.1, -0.2], moments: [0.1, 0.25, 0.55], flash: [[0.04, 0.13]], light: ['fire', 0.05, 22, 0.45] };

export const GLSL = STYLE + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.52;
  float floorY = uGround + 0.035;
  vec2 g = vec2(-0.08, floorY);
  // le couperet : de haut en bas, la pointe au sol
  vec2 c = vec2(-0.50, 0.02), r = vec2(0.52, 0.80);
  float A0 = 1.95, A1 = -0.86;
  float head = L >= 2 ? easeOut(sec / 0.055, 2.2) : 1.0;
  float tail = L >= 2 ? pow(sat((sec - 0.085) / 0.30), 1.5) : 0.0;
  float w = 0.135 * (1.0 - 0.6 * sat((sec - 0.14) / 0.3));
  if (head - tail > 0.015) shine(arcBlade(p, c, r, mix(A0, A1, tail), mix(A0, A1, head), w), w, 1.0);
  // le sol se fend : deux longues déchirures presque couchées, brisées une fois, de part et d'autre de la pointe
  if (L >= 3 && sec > 0.045) {
    float s = sec - 0.045;
    float grow = easeOut(s / 0.06, 2.5), fade = 1.0 - sat((s - 0.12) / 0.30);
    float wv = 0.044 * fade;
    vec2 l1 = g + vec2(-0.36, 0.05) * grow, r1 = g + vec2(0.40, 0.12) * grow;
    vec3 sd = join(lens(p, g, l1, wv), lens(p, l1 + vec2(0.07, -0.012) * grow, g + vec2(-0.86, 0.02) * grow, wv * 0.75));
    sd = join(sd, join(lens(p, g, r1, wv * 1.2), lens(p, r1 + vec2(-0.09, -0.02) * grow, g + vec2(0.98, 0.06) * grow, wv * 0.9)));
    if (grow > 0.1) shine(sd, wv, fade);
  }
  // les éclats : ils sautent de part et d'autre, penchent, retombent
  if (L >= 4) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = (sec - 0.075 - hash11(fi + 3.0) * 0.05) / mix(0.28, 0.42, hash11(fi + 5.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float side = i < 3 ? -1.0 : 1.0;
      float rank = mod(fi, 3.0);
      vec2 v = vec2(side * (0.35 + 0.34 * rank), 1.55 - 0.36 * rank);
      vec2 at = g + vec2(side * (0.14 + 0.1 * rank), 0.06) + v * life * 0.58 + vec2(0.0, -0.86) * life * life;
      vec2 dir = normalize(v * 0.58 + vec2(1e-5, -1.72 * life));
      float ws = 0.034 * (1.0 - life * 0.6), len = 0.12 * (1.0 - life * 0.4);
      if (at.y > floorY) shine(blade(p, at - dir * len, at + dir * len, ws), ws, 1.0 - life * life);
    }
  }
}
`;
