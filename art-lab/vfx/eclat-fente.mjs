// L'éclat, « Fente » : une lance horizontale traverse la cible de part en part ; deux ondes en parenthèse restent sur sa route et
// grandissent ; à la sortie deux pointes s'ouvrent comme un fer de flèche. Tout est tendu vers l'avant, rien ne touche le sol. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Fente';
export const DURATION = 0.36;
export { LAYERS };
export const PALETTE = palette('fente');
export const STAGE = { on: 'foe', y: 1.4, z: 0.4, size: 5.0, key: 0.24, focus: [0.05, 0], moments: [0.1, 0.3, 0.65], flash: [[0.03, 0.11]], light: ['sky', 0.03, 15, 0.3] };

export const GLSL = STYLE + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.36;
  // les ondes : elles naissent au passage de la pointe, s'ouvrent et s'amincissent ; creuses au milieu, la lance les traverse
  if (L >= 4) {
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float born = 0.014 + 0.026 * fi, life = (sec - born) / 0.26;
      if (life <= 0.0 || life >= 1.0) continue;
      float grow = easeOut(life, 2.2);
      vec2 c = vec2(-0.42 + 0.40 * fi + 0.08 * grow, 0.0);
      vec2 r = vec2(0.11 + 0.04 * grow, (0.30 + 0.12 * fi) * (0.55 + 0.75 * grow));
      float w = 0.046 * (1.0 - life);
      shine(bow(p, c, r, 0.0, 1.45, w), w, 1.0 - life * life);
    }
  }
  // la lance
  float head = L >= 2 ? mix(-0.55, 0.88, easeOut(sec / 0.045, 2.6)) : 0.88;
  float tail = L >= 2 ? mix(-0.90, 0.74, pow(sat((sec - 0.07) / 0.27), 1.4)) : -0.90;
  float w = 0.072 * (1.0 - 0.55 * sat((sec - 0.13) / 0.22));
  if (head - tail > 0.03) shine(blade(p, vec2(tail, 0.0), vec2(head, 0.0), w), w, 1.0);
  // le fer de flèche, à la sortie
  if (L >= 3 && sec > 0.035 && sec < 0.22) {
    float k = 1.0 - sat((sec - 0.09) / 0.13);
    float out_ = easeOut((sec - 0.035) / 0.06, 2.2);
    vec2 tip = vec2(0.60 + 0.10 * out_, 0.0);
    float wf = 0.040 * k;
    vec3 sd = join(blade(p, tip + vec2(-0.40, 0.30) * out_, tip, wf), blade(p, tip + vec2(-0.40, -0.30) * out_, tip, wf));
    if (out_ > 0.15) shine(sd, wf, k);
  }
  // un filet, derrière seulement : la vitesse
  if (L >= 5) {
    float h2 = mix(-0.9, -0.05, easeOut(sec / 0.06, 2.0)), t2 = mix(-0.95, -0.08, sat((sec - 0.05) / 0.2));
    if (h2 - t2 > 0.04) {
      shine(blade(p, vec2(t2, 0.17), vec2(h2, 0.17), 0.013), 0.013, 0.9);
      shine(blade(p, vec2(t2 + 0.05, -0.19), vec2(h2 - 0.16, -0.19), 0.010), 0.010, 0.9);
    }
  }
}
`;
