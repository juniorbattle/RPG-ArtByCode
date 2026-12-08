// « L'impact dessiné » : le style des planches de manga, pour les moments rares (ultimes, rupture, K.O.). Étude : le jeu n'en charge rien.
// La commande : au contact, trois images « d'impact » (un disque pâle, tout en noir dessus), puis l'inverse (cœur blanc, traits ivoire qui
// convergent sur la nuit), et les traits se retirent vers l'extérieur ; 0,45 s ; l'image clé : une couronne de lignes de concentration autour d'un éclat à pointes
// inégales. Noir et ivoire, un seul liseré de couleur : aucune lueur, aucune étincelle.
export const NAME = 'L’impact dessiné';
export const DURATION = 0.45;
export const LAYERS = ['L’éclat', 'Ses pointes inégales', 'Les lignes', 'Les deux épaisseurs', 'Le négatif', 'Le retrait', 'Le liseré', 'Les fragments'];
export const PALETTE = { hot: 0xfbf6ea, vif: 0xffb43c, vif2: 0xffd98a, deep: 0xc2431c, ink: 0x0a0712, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: 3.8, key: 0.2, focus: [0, 0], moments: [0.04, 0.2, 0.55] };

export const GLSL = /* glsl */ `
// a ring of n spikes of unequal length: the radius of the burst at this angle
float jag(float a, float n, float seed, float low, float high, float sharp) {
  float s = (a / TAU + 0.5) * n, id = floor(s), f = fract(s);
  float tip = mix(low + (high - low) * 0.25, high, hash11(mod(id, n) + seed));
  float at = mix(0.3, 0.7, hash11(mod(id, n) + seed + 3.0));
  float rise = f < at ? f / at : (1.0 - f) / (1.0 - at);
  return mix(low, tip, pow(max(rise, 1e-4), sharp));
}
// the lines of concentration: thin toward the middle, thick outside, between inner and outer
float lines(vec2 p, float n, float seed, float push, float thick, float px) {
  float r = length(p), a = angleOf(p);
  float s = (a / TAU + 0.5) * n, id = mod(floor(s), n), f = fract(s) - 0.5;
  if (hash11(id + seed) < 0.30) return 0.0;
  float inner = mix(0.24, 0.50, hash11(id + seed + 1.0)) + push;
  float outer = mix(0.66, 0.99, hash11(id + seed + 2.0));
  if (outer - inner < 0.02) return 0.0;
  float u = (r - inner) / (outer - inner);
  if (u <= 0.0 || u >= 1.0) return 0.0;
  float half1 = thick * 1.7 * (0.5 + 0.5 * hash11(id + seed + 4.0)) * pow(u, 0.8) * pow(max(1.0 - u, 0.0), 0.75);
  float fw = px * n / (TAU * max(r, 0.05)) * 0.8;
  return 1.0 - smoothstep(half1 - fw, half1 + fw, abs(f));
}

void drawFx(vec2 p, float t, int L, float px) {
  float sec = t * 0.45;
  float aa = px * 0.8;
  bool negative = L >= 5 && sec < 0.050;
  float push = L >= 6 ? pow(sat((sec - 0.075) / 0.26), 1.3) * 0.75 : 0.0;
  float pop = 0.72 + 0.28 * easeOut(sec / 0.05, 3.0) + sec * 0.25;
  float gone = L >= 6 ? smoothstep(0.10, 0.28, sec) : 0.0;
  vec2 q = p * vec2(0.88, 1.06);

  // the impact frame: for three images a pale disc, and everything on it in black
  if (negative) paint(uHot * 0.86, 1.0 - smoothstep(-aa, aa, length(q) - jag(angleOf(q), 23.0, 71.0, 0.50, 0.72, 1.4)));

  if (L >= 3) {
    paint(negative ? uInk : uHot * uExposure * 1.25, lines(q, 46.0, 5.0, push, negative ? 0.26 : 0.17, px));
    if (L >= 4) paint(negative ? uInk : uHot * uExposure * 1.25, lines(rot(q, 0.07), 19.0, 23.0, push * 0.85, negative ? 0.30 : 0.22, px));
  }

  // the burst in the middle: a colour rim, an ink line, a white core, one cut across it
  if (gone < 0.97) {
    float r = length(q), a = angleOf(q) + 0.18;
    float R = (L >= 2 ? jag(a, 11.0, 9.0, 0.105, 0.40, 2.0) : 0.20) * pop * (1.0 - gone);
    float sd = (r - R) * 0.75;
    if (L >= 7) paint(uVif * uExposure * 1.5, 1.0 - smoothstep(0.034 - aa, 0.034 + aa, sd));
    paint(uInk, 1.0 - smoothstep(0.019 - aa, 0.019 + aa, sd));
    paint(negative ? uInk : uHot * uExposure * 1.7, 1.0 - smoothstep(-aa, aa, sd));
    float cut = needle(p, vec2(-0.24, -0.11) * pop, vec2(0.27, 0.12) * pop, 0.030 * (1.0 - gone));
    paint(negative ? uHot * 0.9 : uDeep * uExposure * 1.5, 1.0 - smoothstep(0.012 - aa, 0.012 + aa, cut));
    paint(negative ? uHot * 0.9 : uInk, 1.0 - smoothstep(-aa, aa, cut));
  }

  // black and white fragments flung out
  if (L >= 8 && sec > 0.05) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float life = (sec - 0.05) / mix(0.22, 0.38, hash11(fi + 81.0));
      if (life >= 1.0) continue;
      float a = fi * 0.698 + hash11(fi + 82.0) * 0.5;
      vec2 c = vec2(cos(a), sin(a)) * (0.22 + mix(0.30, 0.62, hash11(fi + 83.0)) * easeOut(life, 2.4));
      vec2 o = rot(p - c, -a);
      vec2 z = vec2(0.075, 0.024) * (1.0 - life * life);
      if (z.x < 0.008) continue;
      float d = (abs(o.x) / z.x + abs(o.y) / z.y - 1.0) * z.y * 0.9;
      paint(uInk, 1.0 - smoothstep(0.014 - aa, 0.014 + aa, d));
      paint(uHot * uExposure * 1.5, 1.0 - smoothstep(-aa, aa, d));
    }
  }
}
`;
