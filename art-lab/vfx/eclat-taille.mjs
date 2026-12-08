// L'éclat, « Taille éclair » : la coupe est une FOUDRE, une ligne brisée de haut en bas à travers le corps, qui tressaute deux fois et se
// ramifie ; des étincelles s'allument au sol une à une. Anguleux : aucune courbe. Étude.
import { STYLE, palette, LAYERS } from './eclat.mjs';

export const NAME = 'Taille éclair';
export const DURATION = 0.34;
export { LAYERS };
export const PALETTE = palette('taille');
export const STAGE = { on: 'foe', y: 1.35, z: 0.4, size: 4.2, key: 0.18, focus: [0, 0], moments: [0.1, 0.3, 0.65], flash: [[0.01, 0.09]], light: ['lightning', 0.01, 15, 0.3] };

export const GLSL = STYLE + /* glsl */ `
vec2 knee(int i, float shake) {
  vec2 k = i == 0 ? vec2(-0.62, 0.68) : i == 1 ? vec2(-0.20, 0.22) : i == 2 ? vec2(-0.33, 0.09) : i == 3 ? vec2(0.19, -0.08) : i == 4 ? vec2(0.05, -0.22) : vec2(0.50, -0.56);
  float fi = float(i);
  if (i > 0 && i < 5) k += (vec2(hash11(fi * 7.0 + shake), hash11(fi * 11.0 + shake)) - 0.5) * 0.09;
  return k;
}
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.34;
  float floorY = uGround + 0.03;
  float shake = L >= 2 ? floor(sec * 24.0) : 0.0;
  float head = L >= 2 ? easeOut(sec / 0.04, 2.0) * 5.0 : 5.0;          // en segments
  float tail = L >= 2 ? sat((sec - 0.10) / 0.18) * 5.0 : 0.0;
  float fade = 1.0 - sat((sec - 0.12) / 0.2);
  vec3 sd = vec3(10.0, 0.0, 0.0);
  float wmax = 0.062 * (0.45 + 0.55 * fade);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float from = max(tail - fi, 0.0), to = min(head - fi, 1.0);
    if (to - from <= 0.01) continue;
    vec2 a = knee(i, shake), b = knee(i + 1, shake);
    // pointue aux deux bouts de ce qui se voit
    float span = max(head - tail, 0.01);
    float wa = wmax * pow(max(sin(3.14159265 * sat((fi + from - tail) / span)), 0.0), 0.7);
    float wb = wmax * pow(max(sin(3.14159265 * sat((fi + to - tail) / span)), 0.0), 0.7);
    vec2 sa = mix(a, b, from), sb = mix(a, b, to), pa = p - sa, ba = sb - sa;
    float along = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
    sd = join(sd, vec3(taper(p, sa, sb, max(wa, 0.003), max(wb, 0.003)), sat((fi + mix(from, to, along) - tail) / span), (ba.x * pa.y - ba.y * pa.x) / (max(length(ba), 1e-4) * wmax)));
  }
  if (sd.x < 9.0) shine(sd, wmax * 0.8, 1.0);
  // les ramifications
  if (L >= 3 && sec > 0.025 && sec < 0.2) {
    float k = 1.0 - sat((sec - 0.09) / 0.11);
    float wf = 0.019 * k;
    vec2 a = knee(1, shake), b = knee(3, shake);
    shine(join(lens(p, a, a + vec2(0.34, 0.20), wf), lens(p, a + vec2(0.2, 0.1), a + vec2(0.27, 0.34), wf * 0.7)), wf, k);
    shine(join(lens(p, b, b + vec2(0.36, 0.14), wf), lens(p, knee(2, shake), knee(2, shake) + vec2(-0.30, -0.20), wf)), wf, k);
  }
  // les étincelles au sol, l'une après l'autre
  if (L >= 4) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float born = 0.05 + 0.045 * fi, life = (sec - born) / 0.14;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2(-0.30 + 0.36 * fi + 0.06 * hash11(fi + 2.0), floorY + 0.09);
      float k = 1.0 - life;
      shine(glint(p, at, 0.17 * (0.5 + 0.5 * k), 0.017 * k, 0.25 * (fi - 1.0)), 0.017 * k, k);
    }
  }
}
`;
