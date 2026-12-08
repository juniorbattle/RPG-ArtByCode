// « L'éclat » : UN style pour tous les effets de combat, une structure propre à chaque attaque. Étude : le jeu n'en charge rien.
// La commande du responsable (07/12/2026) : un style unique mais des effets variés, car les attaques ont toutes la même structure ;
// partir d'un système visuel comme celui de la bande-annonce de Tactics Wanderer. On en reprend la FAÇON DE FAIRE, avec nos dessins.
// Puis : « trop autocollant on doit ameliorer cela » : des aplats opaques à bord net se lisent comme des vignettes posées sur l'image.
//
// Ce qui est commun à tout (ce fichier) :
//   1. de la LUMIÈRE, pas de la peinture : elle s'ajoute à la scène et la laisse voir au travers, sans contour ni aplat ;
//   2. une matière en filaments : le trait coule dans son sens, ses bords s'effilochent, sa queue est presque transparente, son cœur blanchit ;
//   3. tout finit en pointe : lames, arcs, aiguilles. Ni carré, ni rond, ni gerbe de confettis ;
//   4. la couleur glisse deux fois dans la vie de l'effet, à luminosité égale (jamais de clignotement) ;
//   5. la forme est là presque d'emblée (moins de 50 ms), puis s'amincit et se casse ;
//   6. l'effet est DANS la scène : sa lumière retombe sur le sol et les combattants (STAGE.light), la cible s'allume de sa couleur
//      (STAGE.flash, en secondes), et ce qui doit l'entourer passe derrière elle (STAGE.depth : deux plans, uPass).
// Ce qui est propre à chaque attaque (eclat-<attaque>.mjs) : le geste, la trajectoire, la marque au contact et ce qui reste après.
//
// Toutes les formes répondent par un vec3 : x la distance signée (négative dedans), y la place le long du trait (0 la queue, 1 la tête),
// z la place en travers (en épaisseurs). C'est ce qui permet d'y peindre des filaments au lieu d'un aplat.

export const STYLE = /* glsl */ `
uniform float uPass;   // 0 : tout ; 1 : devant la cible ; -1 : derrière elle
vec3 gBody;
float gEdge, gSeed;
void begin(float t, vec2 p, float px) {
  gBody = (t > 0.30 && t < 0.62) ? uVif2 : uVif;
  gEdge = 1.0 - smoothstep(0.76, 0.99, max(abs(p.x), abs(p.y)));   // le halo meurt avant le bord du carré : sinon il s'y découpe
  gSeed = 0.0;
}
bool inFront() { return uPass > -0.5; }
bool behind() { return uPass < 0.5; }

// de la lumière qui retient un peu ce qu'il y a derrière : elle garde sa couleur à midi sans cacher la scène
void glow(vec3 c, float i, float hold) {
  i = max(i, 0.0);
  float a = sat(i * hold);
  gCol = gCol * (1.0 - a) + c * i * uExposure * (uGray > 0.5 ? 0.35 : 1.0);
  gA = a + gA * (1.0 - a);
}

// un trait de lumière : w sa demi-épaisseur, k sa force
void shine(vec3 s, float w, float k) {
  gSeed += 3.17;
  if (k <= 0.0 || w <= 0.0005) return;
  float u = s.x / w;                                   // 0 au bord, -1 au cœur
  if (u > 6.0) return;
  float h = s.y, v = s.z;
  // les filaments : un bruit étiré dans le sens du trait et tiré vers la queue, pour qu'il coule
  float n = fbm(vec2(h * 2.4 + uTime * 5.0 + gSeed, v * 2.3));
  float fine = vnoise(vec2(h * 7.0 + uTime * 12.0 + gSeed, v * 6.5));
  float strand = sat((n * 0.62 + fine * 0.38 - 0.5) * 2.1 + 0.5);
  float dense = mix(0.22, 1.0, smoothstep(0.0, 0.62, h));
  float fray = u + (strand - 0.5) * (2.7 - 1.7 * h);   // le bord s'effiloche, d'autant plus vers la queue
  float body = 1.0 - smoothstep(-0.85, 0.55, fray);
  float t1 = (v - 0.46 + (n - 0.5) * 1.1) * 5.0, t2 = (v + 0.58 - (n - 0.5) * 1.1) * 6.5;
  float threads = (exp(-t1 * t1) + 0.8 * exp(-t2 * t2)) * (1.0 - smoothstep(0.15, 0.9, u));
  float core = (1.0 - smoothstep(-0.98, -0.18, u + (strand - 0.5) * 0.55)) * smoothstep(0.06, 0.55, h);
  glow(mix(uDeep, gBody, 0.3), exp(-max(u, 0.0) * 0.78) * 0.46 * k * gEdge, 0.20);
  glow(gBody, body * (0.30 + 1.45 * strand) * 1.18 * dense * k, 0.42);
  glow(mix(gBody, uHot, 0.6), threads * 0.95 * dense * k, 0.15);
  glow(uHot, core * 2.35 * k, 0.34);
}

vec3 join(vec3 a, vec3 b) { return a.x < b.x ? a : b; }

// une lame droite de a vers b, pointue aux deux bouts, la plus large au milieu
vec3 lens(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6);
  float h = sat(dot(pa, ba) / l2);
  float m = 2.0 * h - 1.0;
  return vec3(length(pa - ba * h) - w * max(1.0 - m * m, 0.0), h, (ba.x * pa.y - ba.y * pa.x) / (sqrt(l2) * max(w, 1e-4)));
}

// une aiguille : queue fine en a, ventre près de la tête b
vec3 blade(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6);
  float h = sat(dot(pa, ba) / l2);
  return vec3(needle(p, a, b, w), h, (ba.x * pa.y - ba.y * pa.x) / (sqrt(l2) * max(w, 1e-4)));
}

// un arc : la queue à l'angle a0, la tête à l'angle a1 (radians), sur une ellipse de rayons r ; épais près de la tête
vec3 arcBlade(vec2 p, vec2 c, vec2 r, float a0, float a1, float w) {
  float span = a1 - a0;
  if (abs(span) < 0.02) return vec3(10.0, 0.0, 0.0);
  float a = angleOf((p - c) / r);
  float h = mod((a - a0) * sign(span), TAU) / abs(span);
  if (h > 1.0) h = (h - 1.0 < TAU / abs(span) - h) ? 1.0 : 0.0;
  float at = a0 + span * h;
  vec2 q = c + r * vec2(cos(at), sin(at));
  float d = length(p - q) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
  return vec3(d, h, (length((p - c) / r) - 1.0) * min(r.x, r.y) / max(w, 1e-4));
}

// un arc égal des deux côtés (une onde) : centré sur l'angle at, de demi-ouverture half_
vec3 bow(vec2 p, vec2 c, vec2 r, float at, float half_, float w) {
  float a = mod(angleOf((p - c) / r) - at + 3.14159265, TAU) - 3.14159265;
  float m = clamp(a / max(half_, 0.01), -1.0, 1.0);
  vec2 q = c + r * vec2(cos(at + m * half_), sin(at + m * half_));
  return vec3(length(p - q) - w * max(1.0 - m * m, 0.0), 0.5 + 0.5 * m, (length((p - c) / r) - 1.0) * min(r.x, r.y) / max(w, 1e-4));
}

// la petite lumière du style : deux lames croisées, la longue puis la courte
vec3 glint(vec2 p, vec2 c, float len, float w, float turn) {
  vec2 q = rot(p - c, turn);
  vec3 s = join(lens(q, vec2(-len, 0.0), vec2(len, 0.0), w), lens(q, vec2(0.0, -len * 0.55), vec2(0.0, len * 0.55), w * 0.85));
  s.y = 1.0 - abs(2.0 * s.y - 1.0) * 0.5;   // pleine au centre
  return s;
}
`;

// les couleurs : celles que le jeu donne déjà à chaque compétence ; vif et vif2 ont la même clarté
export const PALETTES = {
  simple:     { hot: 0xfff6e4, vif: 0xffa93a, vif2: 0xf0b868, deep: 0x7a2c0c },
  lourd:      { hot: 0xfff0cc, vif: 0xff8a1c, vif2: 0xffa62e, deep: 0x8a1c06 },
  taille:     { hot: 0xf4fbff, vif: 0x48a8ff, vif2: 0x9c8cff, deep: 0x2420b8 },
  fente:      { hot: 0xeaf8ff, vif: 0x2e84ff, vif2: 0x28aee0, deep: 0x101e8c },
  tourbillon: { hot: 0xeafff4, vif: 0x1fd08c, vif2: 0x2cb4e6, deep: 0x064e48 },
  estoc:      { hot: 0xfff6d4, vif: 0xffa014, vif2: 0xff7a2a, deep: 0x861c04 },
};
export const palette = (id) => ({ ...PALETTES[id], ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b });

export const LAYERS = ['La forme', 'Le geste', 'La marque au contact', 'Ce qui reste', 'Les détails', 'Détails 2', 'Détails 3', 'Tout'];
