// La MAGIE : ce que les trois sorts d'étude partagent (sort-feu, sort-malefice, sort-givre). Un sort n'est pas un coup : il a un lanceur, une
// incantation, un chemin jusqu'à la cible et une suite sur elle. Même langue que « L'éclat » (de la lumière ajoutée, un cœur blanc, des filaments,
// tout finit en pointe), mais avec de la matière : des flammes, une ombre, des cristaux, un sceau au sol.
//
// Le carré d'un sort couvre LES DEUX combattants (9 unités) : 1 du repère vaut 4,5 unités. Le lanceur à gauche (x = -0,478), la cible à droite.
// Deux plans dans l'arène : uPass = -1 ce qui passe DERRIÈRE les combattants (leur corps le cache), 1 ce qui passe devant ; au banc, uPass = 0 dessine tout.

export const STAGE_MAGIE = { on: 'foe', x: 2.15, y: 1.6, z: 0.4, size: 9, depth: true, pose: 'renCharge', focus: [0.47, -0.08] };

export const MAGIE = /* glsl */ `
uniform float uPass;
bool inFront() { return uPass > -0.5; }
bool inBack() { return uPass < 0.5; }
const float PI = 3.14159265;
const float XC = -0.478;   // le lanceur
const float XT = 0.478;    // la cible

float span(float s, float a, float b) { return sat((s - a) / (b - a)); }
// une enveloppe : monte entre a et b, tient, redescend entre c et d
float env(float s, float a, float b, float c, float d) { return smoothstep(a, b, s) * (1.0 - smoothstep(c, d, s)); }

// la rampe d'une flamme, de la suie au blanc (linéaire)
vec3 fireCol(float h) {
  vec3 c = mix(vec3(0.05, 0.004, 0.006), vec3(0.50, 0.025, 0.0), smoothstep(0.04, 0.30, h));
  c = mix(c, vec3(1.0, 0.17, 0.0), smoothstep(0.28, 0.54, h));
  c = mix(c, vec3(1.0, 0.52, 0.025), smoothstep(0.52, 0.76, h));
  return mix(c, vec3(1.0, 0.90, 0.55), smoothstep(0.76, 0.97, h));
}
// de la flamme : un peu de couverture pour rester colorée à midi, le reste en lumière, qui ne déborde en blanc qu'au cœur
void flame(float h, float a) {
  a = sat(a);
  if (a <= 0.0) return;
  paint(fireCol(h * 0.82), a * 0.62);
  light(fireCol(h), a * (0.30 + 1.9 * h * h * h));
}
// une aiguille de lumière, de la queue vers la tête
// un fil vif vers la tête, perdu vers la queue, dans un petit halo (en aplat, une étincelle se lit comme un grain de riz)
void spark(vec2 p, vec2 tail, vec2 head, float w, vec3 c, float k, float px) {
  if (k <= 0.0 || w <= 0.0) return;
  vec2 pa = p - tail, ba = head - tail;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6)), along = 0.12 + 0.88 * h * h;
  float d = needle(p, tail, head, w);
  light(c, (1.0 - smoothstep(-px * 0.6, px * 0.9, d + w * 0.32)) * k * along);
  light(c, exp(-max(d, 0.0) / (w * 1.3)) * k * 0.30 * along * smoothstep(w * 6.0, w * 2.5, d));
}
// un rai : un fil blanc dans un halo de sa couleur, sans bord net (un aplat pointu fait « autocollant »)
void ray(vec2 p, vec2 tail, vec2 head, float w, vec3 c, float k, float px) {
  if (k <= 0.0 || w <= 0.0) return;
  float d = needle(p, tail, head, w);
  light(c, exp(-max(d, 0.0) / (w * 0.85)) * k * 0.55 * smoothstep(w * 5.0, w * 2.0, d));
  light(mix(c, vec3(1.0), 0.55), (1.0 - smoothstep(-w * 0.55, px, d + w * 0.35)) * k);
}
// un croc : large à la base (head), perdu à la pointe (tail) ; son halo s'éteint avec lui, sinon on voit une baguette
void fang(vec2 p, vec2 tail, vec2 head, float w, vec3 c, float k, float px) {
  if (k <= 0.0 || w <= 0.0) return;
  vec2 pa = p - tail, ba = head - tail;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  float d = length(pa - ba * h) - w * 3.0 * h * h * sqrt(max(1.0 - h, 0.0));
  float grain = 0.7 + 0.6 * vnoise(vec2(h * 9.0, w * 900.0));
  light(c, exp(-max(d, 0.0) / (w * 1.1)) * h * h * k * 0.7 * smoothstep(w * 5.0, w * 2.0, d));
  light(mix(c, vec3(1.0), 0.45), (1.0 - smoothstep(-w * 0.55, px, d + w * 0.2)) * smoothstep(0.1, 0.7, h) * k * grain);
}
// l'éclat à quatre branches, très bref
void glint(vec2 p, vec2 c, float r, vec3 col, float k, float px) {
  if (k <= 0.0) return;
  spark(p, c - vec2(r, 0.0), c + vec2(r, 0.0), r * 0.07, col, k, px);
  spark(p, c - vec2(0.0, r * 0.75), c + vec2(0.0, r * 0.75), r * 0.055, col, k, px);
  vec2 q = (p - c) / r;
  light(col, exp(-dot(q, q) * 22.0) * k);
}

// UN SCEAU couché sur le sol : deux anneaux brisés qui tournent à l'envers l'un de l'autre, des dents, et une étoile (n branches, saut j).
// drawn : la part du tour déjà tracée. La moitié lointaine passe derrière les combattants.
const float SQ = 0.27;   // l'écrasement de la perspective
// une brèche dans un anneau : 0 dedans, 1 dehors, fondue des deux côtés (un seul bord net coupe le halo en coin noir)
float breach(float x, float a, float b) { return 1.0 - smoothstep(0.5 - b, 0.5 - a, abs(fract(x) - 0.5)); }
void seal(vec2 p, vec2 c, float R, float s, float drawn, int n, int j, vec3 col, vec3 hot, float k, float px) {
  if (k <= 0.0 || drawn <= 0.0) return;
  vec2 e = vec2(p.x - c.x, (p.y - c.y) / SQ);
  float r = length(e);
  if (r > R * 1.9) return;
  if (e.y > 0.0 ? !inBack() : !inFront()) return;
  float a = angleOf(e);
  float grad = length(vec2(cos(a), sin(a) / SQ));           // pour un trait de même épaisseur partout à l'écran
  float turn = fract((a - PI * 0.5) / TAU + 1.0);
  // le trait part d'en haut : son départ se fond tant que le cercle n'est pas fermé
  float seen = drawn >= 0.999 ? 1.0 : (1.0 - smoothstep(drawn - 0.06, drawn, turn)) * mix(smoothstep(0.0, 0.05, turn), 1.0, smoothstep(0.85, 1.0, drawn));
  // l'anneau du dehors : trois brèches
  float g1 = breach((a + s * 1.3) / TAU * 3.0, 0.025, 0.065);
  light(col, (1.0 - smoothstep(0.0022, 0.0022 + px, abs(r - R) / grad)) * g1 * seen * k * 1.7);
  light(col, exp(-abs(r - R) / grad * 130.0) * mix(0.7, 1.0, g1) * seen * k * 0.45);   // le halo ne se coupe pas
  // celui du dedans : cinq brèches, plus fin, à rebours
  float g2 = breach((a - s * 2.1) / TAU * 5.0, 0.045, 0.095);
  light(col, (1.0 - smoothstep(0.0012, 0.0012 + px, abs(r - R * 0.70) / grad)) * g2 * seen * k * 1.3);
  // les dents, entre les deux, de longueurs inégales
  float sector = (a + s * 1.3) / TAU * 18.0;
  float tooth = abs(fract(sector) - 0.5);
  float len = 0.06 + 0.17 * hash11(floor(mod(sector, 18.0)) + 3.0);
  float inTooth = smoothstep(R * (0.97 - len), R * (0.99 - len), r) * smoothstep(R * 0.96, R * 0.93, r);
  light(hot, (1.0 - smoothstep(0.05, 0.13, tooth)) * inTooth * seen * k * 1.1);
  // l'étoile
  float d = 1.0;
  for (int i = 0; i < 9; i++) {
    if (i >= n) break;
    float a0 = PI * 0.5 + float(i) * TAU / float(n) + s * 0.6;
    float a1 = PI * 0.5 + float(i + j) * TAU / float(n) + s * 0.6;
    vec2 v0 = c + R * 0.68 * vec2(cos(a0), sin(a0) * SQ);
    vec2 v1 = c + R * 0.68 * vec2(cos(a1), sin(a1) * SQ);
    d = min(d, taper(p, v0, v1, 0.0, 0.0));
  }
  float starIn = smoothstep(0.35, 0.95, drawn);
  light(hot, (1.0 - smoothstep(0.0011, 0.0011 + px, d)) * starIn * k * 1.25);
  light(col, exp(-d * 90.0) * starIn * k * 0.22);
  // la lueur posée sur le sol
  light(col, exp(-r * r / (R * R) * 2.2) * smoothstep(0.0, 0.8, drawn) * k * 0.14);
}
`;
