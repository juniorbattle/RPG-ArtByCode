// L'éclat, « Tourbillon » : trois lames tournent AUTOUR de la cible, l'une après l'autre, sur des ellipses étagées (le côté de derrière
// plus pâle) ; elles lâchent ensuite leurs morceaux vers l'extérieur. Le seul effet rond, et le seul qui enveloppe. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Tourbillon';
export const DURATION = 0.62;
export { LAYERS };
export const PALETTE = palette('tourbillon');
export const STAGE = { on: 'foe', y: 1.25, z: 0.4, size: 4.8, key: 0.34, focus: [0, 0], moments: [0.15, 0.35, 0.65], flash: [[0.04, 0.1], [0.14, 0.2], [0.24, 0.32]], light: ['wind', 0.05, 14, 0.55], depth: true };

export const GLSL = STYLE + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.62;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    if (L < 2 && i != 1) continue;
    float s = L >= 2 ? sec - 0.095 * fi : 0.15;
    if (s <= 0.0) continue;
    float dir = i == 1 ? -1.0 : 1.0;
    vec2 c = vec2(0.0, -0.32 + 0.29 * fi);                       // de bas en haut
    vec2 r = vec2(0.72 - 0.05 * abs(fi - 1.0), 0.22);
    float tilt = (fi - 1.0) * 0.20;
    vec2 q = c + rot(p - c, -tilt);
    float start = (i == 1 ? -0.6 : 3.4) + 0.4 * fi;
    float head = start + dir * 6.0 * easeOut(s / 0.22, 2.0);
    float tail = start + dir * 6.0 * pow(sat((s - 0.06) / 0.28), 1.1);
    float w = 0.082 * (1.0 - 0.5 * sat((s - 0.16) / 0.18));
    float back = smoothstep(-0.03, 0.12, q.y - c.y);             // derrière le corps
    // derrière le corps : sur le plan de derrière, que la cible cache pour de vrai
    float side = uPass > 0.5 ? 1.0 - back : uPass < -0.5 ? back * 0.9 : 1.0 - 0.5 * back;
    if (abs(head - tail) > 0.06 && s < 0.34) shine(arcBlade(q, c, r, tail, head, w), w, side);
  }
  // les morceaux lâchés : de petits arcs qui s'éloignent
  if (L >= 4 && inFront()) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = (sec - 0.28 - hash11(fi + 4.0) * 0.07) / 0.24;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = fi * 1.047 + 0.5;
      float spread = 1.0 + 0.45 * easeOut(life, 2.0);
      vec2 c = vec2(0.0, -0.05 + 0.22 * (hash11(fi + 9.0) - 0.5) * 2.0);
      vec2 r = vec2(0.64, 0.30) * spread;
      float w = 0.026 * (1.0 - life);
      shine(arcBlade(p, c, r, a, a + 0.55 * (1.0 - 0.4 * life), w), w, 1.0 - life * life);
    }
  }
  // un éclat à chaque passage, devant la cible, jamais au même endroit
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float life = (sec - 0.055 - 0.095 * fi) / 0.09;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = i == 0 ? vec2(-0.14, -0.20) : i == 1 ? vec2(0.17, 0.05) : vec2(-0.05, 0.27);
      float k = 1.0 - life;
      shine(glint(p, at, 0.26 * (0.4 + 0.6 * k), 0.024 * k, -0.5 + 0.6 * fi), 0.024 * k, k);
    }
  }
}
`;
