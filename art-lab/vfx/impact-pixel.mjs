// « L'impact en pixels » : dans le grain des personnages, comme une planche de sprites ; pour les coups ordinaires. Étude : le jeu n'en charge rien.
// La commande : six images à douze par seconde (0,5 s) : un losange, une croix à quatre branches, la croix qui s'ouvre, un anneau tramé, des
// carrés qui filent, quelques pixels. Quatre couleurs franches, un contour sombre d'un pixel, aucun dégradé, aucun lissage.
export const NAME = 'L’impact en pixels';
export const DURATION = 0.5;
export const LAYERS = ['La croix', 'Ses trois tons', 'Les six images', 'Les diagonales', 'L’anneau tramé', 'Les carrés', 'Le contour', 'La retombée'];
export const PALETTE = { hot: 0xfffbe8, vif: 0xffd24a, vif2: 0xfff0a0, deep: 0xd9622b, ink: 0x1a0f22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: 4.0, key: 0.2, focus: [0, 0], moments: [0.05, 0.22, 0.55] };

export const GLSL = /* glsl */ `
#define CELL 0.030
#define SMALL 1.45     // the figure drawn this much smaller than its numbers, on the same grain
bool gDither = false;

// a four-pointed star on the grid: arms of length len, w pixels wide at the middle; the arm the way the blow goes (+x) the longest
float star4(vec2 g, float len, float w) {
  vec2 a = abs(g);
  float lx = len * (g.x > 0.0 ? 1.35 : 0.80), ly = len * (g.y > 0.0 ? 1.0 : 0.78);
  float x = a.x < lx && a.y < w * (1.0 - a.x / lx) ? 1.0 : 0.0;
  float y = a.y < ly && a.x < w * (1.0 - a.y / ly) ? 1.0 : 0.0;
  return max(x, y);
}
// what stands in the cell g on image f: 0 nothing, 1 deep, 2 vif, 3 hot
float cellAt(vec2 g, float f, int L) {
  float m = abs(g.x) + abs(g.y), v = 0.0;
  bool tones = L >= 2;
  bool dither = gDither;
  if (f < 0.5) {                                              // the spark of the contact
    if (m < 8.0) v = tones && m > 5.0 ? 2.0 : 3.0;
    if (star4(g, 15.0, 3.0) > 0.0) v = max(v, 2.0);
  } else if (f < 1.5) {                                       // the cross, full
    if (star4(g, 24.0, 8.0) > 0.0) v = 1.0;
    if (tones && star4(g, 20.0, 6.0) > 0.0) v = 2.0;
    if (tones && star4(g, 14.0, 4.0) > 0.0) v = 3.0;
    if (m < 8.0) v = 3.0;
    if (L >= 4) { vec2 d = vec2(g.x + g.y, g.x - g.y) * 0.707; if (star4(d, 13.0, 3.0) > 0.0) v = max(v, 2.0); }
  } else if (f < 2.5) {                                       // it opens: the middle empties
    float hole = step(7.0, m);
    if (star4(g, 28.0, 6.0) > 0.0) v = 1.0 * hole;
    if (star4(g, 25.0, 4.0) > 0.0) v = 2.0 * hole;
    if (star4(g, 19.0, 2.2) > 0.0) v = 3.0 * hole;
    if (L >= 4) { vec2 d = vec2(g.x + g.y, g.x - g.y) * 0.707; if (star4(d, 18.0, 2.5) > 0.0 && m > 11.0) v = max(v, 2.0); }
    if (L >= 5) { float r = length(g); if (abs(r - 10.0) < 1.6) v = max(v, dither ? 3.0 : 2.0); }
  } else if (f < 3.5) {                                       // a dithered ring, the arms leave it
    float r = length(g);
    if (L >= 5 && abs(r - 15.0) < 2.4) v = dither ? 2.0 : (abs(r - 15.0) < 1.0 ? 1.0 : 0.0);
    if (star4(g, 24.0, 3.0) > 0.0 && m > 20.0) v = 2.0;
  } else if (f < 4.5) {
    float r = length(g);
    if (L >= 5 && abs(r - 19.0) < 1.1 && dither) v = 1.0;
  }
  // the squares that fly off, from the second image on
  if (L >= 6 && f >= 1.0) {
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float age = f - 1.0;
      float a = fi * 0.628 + hash11(fi + 91.0) * 0.5;
      float far = 11.0 + age * mix(5.0, 8.0, hash11(fi + 92.0)) * (cos(a) > 0.0 ? 1.25 : 0.8);
      vec2 c = floor(vec2(cos(a), sin(a)) * far);
      if (L >= 8) c.y -= floor(age * age * 1.3);
      float s = age < 2.5 ? 3.0 : age < 3.5 ? 2.0 : 1.0;
      if (age >= 4.5 && hash11(fi + 93.0) < 0.5) continue;
      vec2 o = floor(g) - c;
      if (o.x >= 0.0 && o.x < s && o.y >= 0.0 && o.y < s) v = o.y >= s - 1.0 && s > 1.0 ? 3.0 : (age < 3.5 ? 2.0 : 1.0);
    }
  }
  return v;
}

void drawFx(vec2 p, float t, int L, float px) {
  float sec = t * 0.5;
  float f = L >= 3 ? floor(sec * 12.0) : 1.0;
  if (f > 5.0) return;
  vec2 g = floor(p / CELL) + 0.5;
  if (abs(g.x) > 44.0 || abs(g.y) > 44.0) return;
  gDither = mod(floor(g.x) + floor(g.y), 2.0) < 0.5;
  float v = cellAt(g * SMALL, f, L);
  if (v > 0.5) {
    vec3 c = v > 2.5 ? uHot * 1.28 : v > 1.5 ? uVif * 1.35 : uDeep * 1.30;
    paint(c * uExposure, 1.0);
  } else if (L >= 7) {
    // one dark pixel round what is drawn, as round the characters
    if (cellAt((g + vec2(1.0, 0.0)) * SMALL, f, L) > 0.5 || cellAt((g - vec2(1.0, 0.0)) * SMALL, f, L) > 0.5 || cellAt((g + vec2(0.0, 1.0)) * SMALL, f, L) > 0.5 || cellAt((g - vec2(0.0, 1.0)) * SMALL, f, L) > 0.5) paint(uInk, 1.0);
  }
}
`;
