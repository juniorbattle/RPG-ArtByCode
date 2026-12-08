// « La perce » : un style d'impact pour les coups de pointe (Estoc, fente, coup au poignet). Étude : le jeu n'en charge rien.
// La commande : celui qui frappe est à gauche ; en 50 ms un trait traverse la cible de part en part, des anneaux vus par la tranche s'ouvrent
// le long de sa course, puis il s'efface par la queue ; 0,34 s ; l'image clé : UNE ligne horizontale et ses anneaux. Froid, fin, sans trait
// d'encre épais : le contraire du choc.
export const NAME = 'La perce';
export const DURATION = 0.34;
export const LAYERS = ['Le trait', 'Son cœur', 'Le départ et l’effacement', 'Le premier anneau', 'Les trois anneaux', 'La gerbe à la sortie', 'La lueur', 'Le point d’entrée'];
export const PALETTE = { hot: 0xf4fbff, vif: 0x7cc4ff, vif2: 0xbfe6ff, deep: 0x2f62c8, ink: 0x0d1230, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: 4.6, key: 0.24, focus: [0.05, 0], moments: [0.1, 0.3, 0.65] };

export const GLSL = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  float sec = t * 0.34;
  float aa = px * 0.8;

  // the lance: it is through at once, then leaves by its tail
  float head = L >= 3 ? mix(-0.10, 0.82, easeOut(sec / 0.048, 3.0)) : 0.82;
  float tail = L >= 3 ? mix(-0.68, 0.72, pow(sat((sec - 0.055) / 0.285), 1.35)) : -0.68;
  float wide = 0.034 * (L >= 3 ? 1.0 - 0.6 * sat((sec - 0.12) / 0.22) : 1.0);
  float sd = needle(p, vec2(tail, 0.0), vec2(head, 0.0), wide);
  float on = step(0.02, head - tail);

  if (L >= 7) light(uDeep, exp(-abs(p.y) * 26.0) * smoothstep(tail - 0.06, tail + 0.2, p.x) * (1.0 - smoothstep(head - 0.12, head + 0.05, p.x)) * 0.9 * (1.0 - t) * on);

  // the rings seen edge on, one after the other along its way
  int rings = L >= 5 ? 3 : L >= 4 ? 1 : 0;
  for (int i = 0; i < 3; i++) {
    if (i >= rings) break;
    float fi = float(i);
    float born = fi * 0.030;
    float k = easeOut((sec - born) / 0.22, 3.0);
    if (sec < born || k >= 1.0) continue;
    float ry = (0.07 + (0.40 - 0.10 * fi) * k), rx = ry * 0.24;
    vec2 c = vec2(-0.10 + 0.27 * fi, 0.0);
    vec2 q = (p - c) / vec2(rx, ry);
    float e = length(q);
    float d = abs(e - 1.0) / max(length(q / vec2(rx, ry)) / max(e, 1e-3), 1e-3);   // distance to the ellipse
    float th = (0.022 - 0.005 * fi) * (1.0 - k);
    float still = 1.0 - smoothstep(0.55, 0.92, k);                                 // gone before it is a hairline
    float near = p.x < c.x ? 1.0 : 0.62;                                           // the half toward the striker is the brighter
    paint(uInk, (1.0 - smoothstep(th + 0.008 - aa, th + 0.008 + aa, d)) * 0.75 * still);
    paint(mix(uVif, uVif2, near) * uExposure * 1.8 * near, (1.0 - smoothstep(th - aa, th + aa, d)) * still);
  }

  // the lance itself, over its rings
  paint(uInk, (1.0 - smoothstep(0.008 - aa, 0.008 + aa, sd)) * 0.9 * on);
  paint(uVif * uExposure * 1.9, (1.0 - smoothstep(-aa, aa, sd)) * on);
  if (L >= 2) paint(uHot * uExposure * 2.4, (1.0 - smoothstep(-aa, aa, needle(p, vec2(mix(tail, head, 0.25), 0.0), vec2(head - 0.02, 0.0), wide * 0.45))) * on);

  // the spray that comes out the far side
  if (L >= 6) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float born = 0.030 + hash11(fi + 61.0) * 0.025;
      float life = (sec - born) / mix(0.13, 0.24, hash11(fi + 62.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float a = (hash11(fi + 63.0) - 0.5) * 1.55;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = vec2(0.18, 0.0) + dir * (0.12 + mix(0.30, 0.66, hash11(fi + 64.0)) * easeOut(life, 2.0));
      float n = needle(p, at - dir * (0.03 + 0.20 * (1.0 - life)), at, 0.0075 * (1.0 - life * 0.7));
      paint(uInk, (1.0 - smoothstep(0.006 - aa, 0.006 + aa, n)) * 0.6 * (1.0 - life));
      light(mix(uHot, uVif, life), (1.0 - smoothstep(-aa, aa, n)) * 2.4 * (1.0 - life * life));
    }
  }

  // where it goes in: a hard white lozenge for two images
  if (L >= 8 && sec < 0.075) {
    float k = 1.0 - sat((sec - 0.030) / 0.045);
    vec2 m = p - vec2(-0.10, 0.0);
    float d = (abs(m.x) / 0.060 + abs(m.y) / 0.200 - 1.0) * 0.050 * 1.0 + (1.0 - k) * 0.04;
    paint(uInk, 1.0 - smoothstep(0.012 - aa, 0.012 + aa, d));
    paint(uHot * uExposure * 2.6, 1.0 - smoothstep(-aa, aa, d));
  }
}
`;
