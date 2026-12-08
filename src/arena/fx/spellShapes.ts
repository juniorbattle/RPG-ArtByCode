/** The harmful spells and the marks of the harmful states (journal Passe VX13, the operator's « Oui, les néfastes »): Blinding Powder, Hex and Numbing Touch
 *  go from their caster to their target while the charge ends, and a state leaves its mark on the one it weighs on. Pure data, read by the game (spells.ts), by the
 *  replay's tests and by the bench (art-lab/vfx/sort-*.mjs, marques.mjs): one source for the drawings. Written in French, as the bench they come from.
 *
 *  The frame (the bench's): a square of 9 m laid over both fighters, 1 of the frame 4.5 m, its middle 1.6 m above the ground; the caster at x = XC, the target at
 *  x = XT. The game never draws that square: it draws the same frame through small windows round what moves (`windows`). */
import type { AutoStateId } from '../../combat/auto';

/** metres per unit of the frame; the height of the frame's middle above the ground; the caster's and the target's x; the ground's y */
export const FRAME = { unit: 4.5, mid: 1.6, xc: -0.478, xt: 0.478, ground: -1.6 / 4.5 } as const;

export const SPELL_BASE = /* glsl */ `
uniform float uPass;    // 1 : devant les combattants ; -1 : derrière eux ; 0 : tout (le banc)
uniform float uFrom;    // la première couche dessinée (le jeu dessine le sort par fenêtres ; au banc : 0)
uniform float uShift;   // de combien le lanceur s'écarte de sa place du repère (au banc : 0)
uniform float uFew;     // 1 sous le mouvement réduit : moins de grains, rien ne tressaute
bool inFront() { return uPass > -0.5; }
bool inBack() { return uPass < 0.5; }
// en jeu, chaque fenêtre d'un sort a son programme (WIN_FROM, WIN_TO) : les couches qu'elle ne dessine pas ne sont pas compilées (d'un seul bloc, le
// Maléfice demandait près de 2 s à la compilation, au chargement de chaque duel). Au banc : tout, couche par couche.
#ifdef WIN_FROM
bool shown(int n, int L) { return n >= WIN_FROM && n <= WIN_TO && n <= L; }
#else
bool shown(int n, int L) { return n <= L && float(n) >= uFrom - 0.5; }
#endif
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
// une paillette : une petite croix égale des quatre côtés
void twinkle(vec2 p, vec2 c, vec3 col, float k) {
  vec2 q = abs(p - c);
  if (k <= 0.0 || q.x > 0.05 || q.y > 0.05) return;
  light(col, (exp(-q.x * 760.0 - q.y * 130.0) + exp(-q.y * 760.0 - q.x * 130.0) + exp(-dot(q, q) * 60000.0)) * k);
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
  // pas de sortie anticipée au loin : une fois le programme découpé, le compilateur de Direct3D en faisait un ovale en pointillés d'un pixel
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

// ------------------------------------------------------------------------------------------------ les marques des états

/** where a mark's parts sit, round the one it weighs on: the face, above the head */
const PLACES = /* glsl */ `
#define FACE vec2(XT - 0.030, uGround + 0.425)
#define BROW vec2(XT - 0.006, uGround + 0.575)
`;

/** the curse's mark: the closed eye above the head, black wisps leaving the body (the end of the Maléfice study) */
const MARK_CURSE = /* glsl */ `
void markCurse(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 VIO = vec3(0.50, 0.03, 1.0), ROSE = vec3(1.0, 0.07, 0.60), PALE = vec3(1.0, 0.62, 1.0), NOIR = vec3(0.006, 0.0, 0.014);
  vec2 c = BROW + vec2(0.0, -0.012 + 0.010 * sin(age * 6.0));
  vec2 q = p - c;
  if (abs(q.x) < 0.14 && abs(q.y) < 0.11) {
    // l'œil clos : l'arc de la paupière et ses cils qui pendent
    float x = q.x / 0.052;
    float lid = -0.016 * max(1.0 - x * x, 0.0) + (vnoise(vec2(x * 9.0 - age * 6.0, 2.0)) - 0.5) * 0.005;
    float onLid = smoothstep(1.20, 0.80, abs(x));
    light(mix(ROSE, PALE, 0.3), exp(-abs(q.y - lid) / 0.0028) * onLid * k * 1.8);
    light(VIO, exp(-length(q * vec2(1.0, 1.6)) * 48.0) * k * 0.45);
    for (int i = 0; i < 4; i++) {
      float cx = (float(i) - 1.5) * 0.024, cy = -0.016 * (1.0 - (cx / 0.052) * (cx / 0.052));
      fang(p, c + vec2(cx * 1.52, cy - 0.036 - 0.007 * hash11(float(i) + 90.0)), c + vec2(cx, cy - 0.004), 0.0032, ROSE, 1.8 * k, px);
    }
  }
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float life = fract(age * mix(0.8, 1.5, hash11(fi + 20.0)) + hash11(fi + 21.0));
    vec2 w0 = vec2(XT + (hash11(fi + 22.0) - 0.5) * 0.16 + sin(life * 6.0 + fi) * 0.025, uGround + 0.08 + life * 0.46);
    float d = needle(p, w0 - vec2(sin(life * 6.0 + fi - 0.8) * 0.012, 0.055 * (1.0 - life)), w0, 0.0065);
    paint(NOIR, (1.0 - smoothstep(-px, px * 2.0, d)) * k * (1.0 - life) * 0.85);
    light(VIO, exp(-max(d, 0.0) * 220.0) * k * (1.0 - life) * 0.55);
  }
}
`;

/** the blindness's mark: a smoke across the eyes, grains of the powder turning over the head */
const MARK_BLIND = /* glsl */ `
void markBlind(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 OR = vec3(1.0, 0.66, 0.20), IVOIRE = vec3(1.0, 0.88, 0.62), SUIE = vec3(0.020, 0.012, 0.004);
  vec2 q = (p - FACE) / vec2(0.074, 0.028);
  if (abs(q.x) < 2.0 && abs(q.y) < 2.4) {
    float n = fbm(vec2(q.x * 2.2 - age * 1.7, q.y * 1.3 + age * 0.4));
    float d = length(q) + (n - 0.5) * 1.3;
    paint(SUIE, smoothstep(1.20, 0.40, d) * k * 0.90);
    light(OR, exp(-abs(d - 1.0) * 4.0) * smoothstep(0.36, 0.76, n) * k * 0.85);
  }
  for (int i = 0; i < 6; i++) {
    float fi = float(i), a = age * 2.2 + fi / 6.0 * TAU;
    vec2 c = FACE + vec2(cos(a) * 0.096, 0.100 + sin(a) * 0.026);
    float front = 0.62 - 0.38 * sin(a);                       // plus vifs quand ils passent devant
    // un fond sombre sous chaque grain : de jour, la lumière seule se perd
    paint(SUIE, exp(-length(p - c) * 150.0) * k * front * 0.70);
    twinkle(p, c, IVOIRE, k * front * (2.4 + 1.4 * pow(max(sin(age * 7.0 + fi * 2.1), 0.0), 4.0)));
    vec2 back = FACE + vec2(cos(a - 0.62) * 0.096, 0.100 + sin(a - 0.62) * 0.026);
    spark(p, back, c, 0.0036, OR, k * front * 1.9, px);
  }
}
`;

/** the paralysis's mark: short arcs that jump here and there on the body */
const MARK_PARALYSIS = /* glsl */ `
void markParalysis(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 CYAN = vec3(0.10, 0.62, 1.0), GLACE = vec3(0.62, 0.90, 1.0), NUIT = vec3(0.003, 0.014, 0.060);
  for (int i = 0; i < 5; i++) {
    float clock = age * 2.4 + float(i) * 0.215, cycle = floor(clock), f = fract(clock);
    if (f > 0.62 || (uFew > 0.5 && i > 1)) continue;
    float seed = cycle * 17.0 + float(i) * 31.0;
    vec2 a = vec2(XT + (hash11(seed) - 0.5) * 0.15, uGround + 0.07 + hash11(seed + 1.0) * 0.38);
    vec2 dir = rot(vec2(0.042, 0.0), hash11(seed + 2.0) * TAU);
    vec2 b = a + rot(dir, 0.95), c = b + rot(dir, -0.85), e = c + rot(dir, 0.70);
    float d = min(min(taper(p, a, b, 0.0, 0.0), taper(p, b, c, 0.0, 0.0)), taper(p, c, e, 0.0, 0.0));
    float fade = 1.0 - f / 0.62;
    paint(NUIT, exp(-d / 0.0075) * fade * k * 0.65);          // le trait se détache aussi à midi
    light(CYAN, exp(-d / 0.0115) * fade * k * 0.60);
    light(GLACE, exp(-d / 0.0024) * fade * k * 2.4);
    twinkle(p, e, GLACE, fade * fade * k * 2.0);
  }
}
`;

/** the burn's mark: small flames that cling to the body, embers leaving */
const MARK_BURN = /* glsl */ `
void markBurn(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 BRAISE = vec3(1.0, 0.36, 0.04);
  vec3 FOYER[4] = vec3[4](vec3(-0.056, 0.300, 0.100), vec3(0.052, 0.200, 0.085), vec3(-0.030, 0.050, 0.075), vec3(0.030, 0.360, 0.065));
  for (int i = 0; i < 4; i++) {
    vec2 q = p - vec2(XT + FOYER[i].x, uGround + FOYER[i].y);
    float H = FOYER[i].z * (0.85 + 0.30 * vnoise(vec2(age * 5.0, float(i) * 9.0)));
    float t = q.y / H;
    if (t < -0.25 || t > 1.35 || abs(q.x) > 0.07) continue;
    float n = fbm(vec2(q.x * 62.0 + float(i) * 11.0, q.y * 42.0 - age * 7.0));
    float w = 0.030 * pow(max(1.0 - sat(t), 0.0), 0.8) * smoothstep(-0.22, 0.12, t);
    float d = abs(q.x + (n - 0.5) * 0.050 * sat(t + 0.2)) - w * (0.55 + n);
    float heat = smoothstep(0.012, -0.014, d) * (1.0 - sat(t) * 0.65) * (0.35 + n);
    flame(sat(heat), sat(heat * 1.4) * k * 0.92);
  }
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = fract(age * mix(0.7, 1.3, hash11(fi + 70.0)) + hash11(fi + 71.0));
    vec2 head = vec2(XT + (hash11(fi + 72.0) - 0.5) * 0.17 + sin(life * 7.0 + fi) * 0.018, uGround + 0.08 + life * 0.48);
    spark(p, head - vec2(sin(life * 7.0 + fi - 0.9) * 0.008, 0.030), head, 0.0028, BRAISE, (1.0 - life) * k * 2.0, px);
  }
}
`;

/** the poison's mark: sickly bubbles climbing the body */
const MARK_POISON = /* glsl */ `
void markPoison(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 FIEL = vec3(0.38, 1.0, 0.06), PALE = vec3(0.86, 1.0, 0.55);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float life = fract(age * mix(0.45, 0.80, hash11(fi + 80.0)) + hash11(fi + 81.0));
    vec2 c = vec2(XT + (hash11(fi + 82.0) - 0.5) * 0.17 + sin(life * 9.0 + fi) * 0.009, uGround + 0.06 + life * 0.44);
    float r = (0.006 + 0.010 * hash11(fi + 83.0)) * smoothstep(0.0, 0.2, life);
    float d = length(p - c) - r;
    float fade = (1.0 - smoothstep(0.75, 1.0, life)) * k;
    if (d > 0.04) continue;
    paint(vec3(0.012, 0.055, 0.004), smoothstep(px, -px, d) * 0.62 * fade);
    light(FIEL, exp(-abs(d) / 0.0022) * fade * 1.5);
    light(PALE, exp(-length(p - c - vec2(-r * 0.4, r * 0.4)) * 520.0) * fade * 1.8);
  }
  vec2 q = (p - vec2(XT, uGround + 0.14)) / vec2(0.11, 0.16);
  float n = fbm(vec2(q.x * 3.0, q.y * 2.4 - age * 1.4));
  light(FIEL, smoothstep(1.2, 0.2, length(q) + (n - 0.5) * 0.9) * smoothstep(0.35, 0.8, n) * k * 0.20);
}
`;

/** the bleeding's mark: drops falling from the body, a splash where each lands */
const MARK_BLEED = /* glsl */ `
void markBleed(vec2 p, float age, float k, float px) {
  if (k <= 0.0) return;
  vec3 SANG = vec3(0.50, 0.002, 0.004), VIF = vec3(1.0, 0.025, 0.015);
  // la plaie : une entaille en travers du buste, qui bat
  float beat = 0.55 + 0.45 * pow(max(sin(age * 5.2), 0.0), 3.0);
  vec2 g0 = vec2(XT - 0.076, uGround + 0.258), g1 = vec2(XT - 0.008, uGround + 0.322);
  // fine, aux lèvres déchirées, sombre : un trait net et plein ferait une étiquette collée
  vec2 rag = vec2(vnoise(p * 190.0) - 0.5, vnoise(p * 190.0 + 9.0) - 0.5) * 0.010;
  float gash = needle(p + rag, g0, g1, 0.0042);
  paint(SANG * 0.7, (1.0 - smoothstep(-px, px * 1.5, gash)) * (0.45 + 0.55 * vnoise(p * 90.0 + 3.0)) * k);
  light(VIF, exp(-max(gash, 0.0) / 0.0036) * k * beat * 0.42 * (0.3 + 1.4 * vnoise(p * 120.0 + vec2(0.0, age * 2.0))));
  float nick = needle(p + rag, g0 + vec2(0.024, -0.006), g0 + vec2(0.048, 0.012), 0.0026);
  paint(SANG * 0.7, (1.0 - smoothstep(-px, px * 1.5, nick)) * k * 0.75);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float clock = age * mix(0.9, 1.25, hash11(fi + 95.0)) + fi * 0.2 + 0.1 * hash11(fi + 96.0), cycle = floor(clock), f = fract(clock);
    float along = hash11(cycle * 7.0 + fi * 13.0);
    float x = mix(g0.x, g1.x, along);
    float y0 = mix(g0.y, g1.y, along);
    float floorY = uGround + 0.004;
    float y = y0 - 0.46 * f * f / 0.5;
    if (y > floorY) {
      // courtes et fines à leur départ : entassées, elles feraient une tache
      vec2 head = vec2(x, y), tail = head + vec2(0.0, 0.010 + 0.075 * f);
      float d = needle(p, tail, head, 0.0066);
      paint(SANG, (1.0 - smoothstep(-px, px, d)) * k * 0.95);
      light(VIF, exp(-max(d, 0.0) / 0.0032) * k * (0.35 + 0.75 * sat(f * 3.0)) * smoothstep(tail.y, head.y, p.y));
    } else {
      float since = sat((floorY - y) / 0.10);
      for (int j = 0; j < 3; j++) {
        float a = 0.5 + float(j) * 1.07;
        vec2 dir = vec2(cos(a), sin(a) * 0.7);
        vec2 head = vec2(x, floorY) + dir * (0.010 + 0.040 * since) - vec2(0.0, 0.040 * since * since);
        spark(p, head - dir * 0.022, head, 0.0050, VIF, (1.0 - since) * k * 1.9, px);
      }
    }
  }
}
`;

export const MARK_IDS: readonly AutoStateId[] = ['curse', 'blind', 'paralysis', 'burn', 'poison', 'bleed'];

/** one program for the six marks: `uState` picks the one a square draws (MARK_IDS' order), `uAge` its time, `uK` its strength */
export const MARKS_GLSL = PLACES + MARK_CURSE + MARK_BLIND + MARK_PARALYSIS + MARK_BURN + MARK_POISON + MARK_BLEED + /* glsl */ `
uniform float uState, uAge, uK;
void drawMark(int id, vec2 p, float age, float k, float px) {
  if (id == 0) markCurse(p, age, k, px);
  else if (id == 1) markBlind(p, age, k, px);
  else if (id == 2) markParalysis(p, age, k, px);
  else if (id == 3) markBurn(p, age, k, px);
  else if (id == 4) markPoison(p, age, k, px);
  else markBleed(p, age, k, px);
}
`;

/** a mark's window round the one it weighs on (x from the target, y from the ground), when it comes after the state took hold and how fast it leaves */
export const MARK_WINDOW = { x: [-0.18, 0.18], y: [-0.04, 0.68], delay: 0.18, rise: 0.3, fall: 0.35 } as const;

/** what a mark does to the colours of the one it weighs on (null: nothing); `age` since it took hold; under the reduced motion nothing jolts */
export function markTint(id: AutoStateId, age: number, k: number, few: boolean): [number, number, number] | null {
  const to = (r: number, g: number, b: number): [number, number, number] => [1 + (r - 1) * k, 1 + (g - 1) * k, 1 + (b - 1) * k];
  if (id === 'curse') return to(0.80, 0.68, 0.98);
  if (id === 'paralysis') return !few && (age * 2.4) % 1 < 0.09 ? to(1.5, 1.8, 2.3) : to(0.90, 0.98, 1.12);
  if (id === 'burn') return to(1.18 + (few ? 0 : 0.10 * Math.sin(age * 23)), 0.92, 0.82);
  if (id === 'poison') return to(0.84, 1.06, 0.78);
  if (id === 'bleed') return to(1.05, 0.90, 0.90);
  return null;
}

// ------------------------------------------------------------------------------------------------ les sorts

export type SpellId = 'dust' | 'hex' | 'palsy';
/** the duel's skills these spells draw (Blinding Powder, Hex, Numbing Touch) */
export const SPELL_OF: Readonly<Record<string, SpellId>> = { q_dust: 'dust', q_hex: 'hex', q_palsy: 'palsy' };

type Rgb = [number, number, number];
export interface SpellReaction {
  /** up to two lights: x, y in the frame, then colour, strength, reach (m) */
  lights: Array<[number, number, number, number, number, number, number]>;
  /** what the caster's and the target's colours are multiplied by */
  caster: Rgb; target: Rgb;
}
export interface SpellWindow {
  /** the layers it draws */
  from: number; to: number;
  /** x from the caster, from the target, or from one to the other (`x` then its margins) */
  at: 'caster' | 'target' | 'span';
  x: readonly [number, number];
  /** from the ground */
  y: readonly [number, number];
  /** when it shows (the effect's seconds) */
  s: readonly [number, number];
  /** a second square behind the fighters, that their bodies hide: only for what lies on the floor; without it the one square draws both sides over them */
  back?: boolean;
}
export interface SpellDef {
  /** seconds, and the instant it takes hold: the duel's own */
  duration: number; land: number;
  layers: readonly string[];
  glsl: string;
  windows: readonly SpellWindow[];
  react(s: number, few: boolean): SpellReaction;
}

const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const one = (): Rgb => [1, 1, 1];
/** a flash at `at` that dies over `len` */
const burst = (s: number, at: number, len: number): number => (s >= at ? Math.max(0, 1 - (s - at) / len) ** 2 : 0);

// ---------------- Maléfice : une ombre rampe, un sceau, des chaînes, un œil (l'étude VX12)

const HEX_GLSL = PLACES + MARK_CURSE + /* glsl */ `
const float T_SNAP = 1.30;
const vec3 VIO = vec3(0.50, 0.03, 1.0);       // le violet
const vec3 ROSE = vec3(1.0, 0.07, 0.60);      // la braise rose, qui passe l'étalonnage de la nuit
const vec3 PALE = vec3(1.0, 0.62, 1.0);
const vec3 NOIR = vec3(0.006, 0.0, 0.014);

// une chaîne d'ombre : une hélice autour du corps. Sa hauteur donne son paramètre ; sa profondeur dit si elle passe devant ou derrière
void coil(vec2 p, float G, float phase, float turns, float rad, float rise, float s, float k, float px) {
  float H = 0.52;
  float u = (p.y - G) / H;
  if (u < -0.02 || u > rise + 0.20 || k <= 0.0) return;
  float ang = u * turns * TAU + phase - s * 3.2;
  float r = rad * (1.0 - 0.28 * u) * (0.92 + 0.16 * sin(u * 11.0 + phase));
  float depth = cos(ang);
  if (depth >= 0.0 ? !inFront() : !inBack()) return;
  float xc = XT + r * sin(ang);
  float slope = r * cos(ang) * turns * TAU / H;
  float d = abs(p.x - xc) / sqrt(1.0 + slope * slope);
  float tip = smoothstep(rise, rise - 0.22, u);
  float w = 0.0115 * tip * smoothstep(-0.02, 0.10, u) * (0.80 + 0.20 * depth);
  // la pointe qui cherche (avant le test d'épaisseur : son halo dépasse le bout de la chaîne)
  float uh = max(rise - 0.10, 0.0);
  float xh = XT + rad * (1.0 - 0.28 * uh) * (0.92 + 0.16 * sin(uh * 11.0 + phase)) * sin(uh * turns * TAU + phase - s * 3.2);
  light(PALE, exp(-length(vec2(p.x - xh, p.y - G - uh * H)) * 210.0) * k * 1.2 * step(rise, 0.995));
  if (w <= 0.0004) return;
  // les maillons : un étranglement régulier le long de la chaîne
  float link = 0.62 + 0.38 * abs(sin(u * 70.0 - s * 9.0 + phase));
  float n = vnoise(vec2(u * 38.0 - s * 7.0, p.x * 90.0));
  float body = 1.0 - smoothstep(w * link, w * link + px * 1.5, d);
  paint(NOIR, body * 0.93 * k);
  float rim = exp(-abs(d - w * link) / 0.0030);
  light(mix(VIO, ROSE, n), rim * tip * k * (0.75 + 1.1 * depth * depth) * (0.55 + n));
  light(VIO, exp(-d / (w * 3.0 + 0.004)) * tip * k * 0.20);
}

void eye(vec2 p, vec2 c, float w, float h, float s, float k, float px) {
  if (k <= 0.0) return;
  vec2 q = p - c;
  if (abs(q.x) > w * 2.6 || abs(q.y) > w * 2.2) return;
  float x = q.x / w;
  float lid = h * max(1.0 - x * x, 0.0);                       // l'amande
  float inside = smoothstep(lid + px, lid - px, abs(q.y)) * step(abs(x), 1.0);
  paint(NOIR, inside * 0.92 * k);
  float fray = (fbm(vec2(x * 9.0 + s * 3.0, q.y * 60.0 - s * 6.0)) - 0.5) * 0.011;
  float rim = abs(abs(q.y + fray) - lid);
  float onLid = smoothstep(1.55, 0.85, abs(x));
  float strand = 0.35 + 1.3 * vnoise(vec2(x * 14.0 - s * 9.0, sign(q.y) * 3.0));
  light(mix(ROSE, PALE, 0.30), exp(-rim / 0.0030) * onLid * strand * k * 1.5);
  light(VIO, exp(-length(vec2(rim * 90.0, max(abs(x) - 0.9, 0.0) * 4.0))) * onLid * k * 0.55);
  // l'iris et sa fente
  float ri = length(vec2(q.x, q.y));
  float iris = smoothstep(w * 0.40 + px, w * 0.40 - px, ri) * inside;
  float fib = vnoise(vec2(angleOf(q) * 9.0, ri * 160.0 - s * 6.0));
  light(mix(VIO, ROSE, fib), iris * k * (0.7 + 1.8 * fib));
  float slit = length(vec2(q.x / (w * 0.085), q.y / max(h * 0.92, 1e-3)));
  paint(NOIR, smoothstep(1.1, 0.8, slit) * inside * k);
  light(PALE, exp(-length(q - vec2(w * 0.14, h * 0.30)) * 260.0) * inside * k * 2.0);
  // les cils : sept pointes qui partent des paupières
  float CIL[7] = float[7](-0.78, -0.50, -0.22, 0.04, 0.30, 0.56, 0.80);
  float open_ = sat(h / (w * 0.55));
  for (int i = 0; i < 7; i++) {
    float cx = CIL[i] * w, ly = h * (1.0 - CIL[i] * CIL[i]);
    vec2 base = c + vec2(cx, ly + 0.006);
    vec2 dir = normalize(vec2(CIL[i] * 0.8, 1.0));
    fang(p, base + dir * (0.026 + 0.040 * hash11(float(i) + 4.0)) * open_, base, 0.0034, VIO, 1.9 * k * open_, px);
    if (i > 0 && i < 6 && i != 3) {
      vec2 b2 = c + vec2(cx, -ly - 0.006);
      fang(p, b2 + vec2(dir.x, -dir.y) * 0.029 * open_, b2, 0.0026, VIO, 1.5 * k * open_, px);
    }
  }
}

void drawFx(vec2 p, float t, int L, float px) {
  float s = t * DUR, G = uGround;
  float after = s - T_SNAP;
  float x0 = XC + uShift;                  // le lanceur, où qu'il soit
  vec2 HAND = vec2(x0 + 0.094, -0.070);
  vec2 EYE = vec2(XT - 0.006, G + 0.575);

  // 1. LA MARQUE DE LA MAIN : un anneau brisé face à nous et un filet d'ombre aspiré
  if (shown(1, L) && inFront()) {
    float k = env(s, 0.02, 0.16, 0.40, 0.56);
    if (k > 0.0) {
      vec2 q = p - HAND;
      float r = length(q), a = angleOf(q);
      float R = 0.040 + 0.010 * easeOut(span(s, 0.02, 0.2), 3.0);
      float gap = breach((a + s * 5.0) / TAU * 3.0, 0.045, 0.095);
      light(ROSE, (1.0 - smoothstep(0.0022, 0.0022 + px, abs(r - R))) * gap * k * 2.0);
      light(VIO, exp(-abs(r - R) * 110.0) * gap * k * 0.6);
      float sector = fract((a - s * 3.0) / TAU * 9.0);
      light(PALE, (1.0 - smoothstep(0.06, 0.14, abs(sector - 0.5))) * smoothstep(R * 0.40, R * 0.5, r) * smoothstep(R * 0.82, R * 0.72, r) * k * 1.4);
      paint(NOIR, smoothstep(R * 0.36, R * 0.20, r) * k * 0.85);
      for (int i = 0; i < 12; i++) {
        float fi = float(i);
        float k1 = span(s, 0.02 + hash11(fi) * 0.20, 0.24 + hash11(fi + 5.0) * 0.20);
        if (k1 <= 0.0 || k1 >= 1.0) continue;
        float a0 = hash11(fi + 9.0) * TAU, r0 = mix(0.08, 0.18, hash11(fi + 2.0)), k0 = max(k1 - 0.2, 0.0);
        spark(p, HAND + r0 * (1.0 - k0) * vec2(cos(a0 - k0 * 2.5), sin(a0 - k0 * 2.5)), HAND + r0 * (1.0 - k1) * vec2(cos(a0 - k1 * 2.5), sin(a0 - k1 * 2.5)), 0.0030, VIO, 2.4 * sin(PI * k1), px);
      }
    }
  }

  // 2. L'OMBRE QUI RAMPE : un ruban noir sinueux, liseré de violet, du pied du lanceur à la cible
  if (shown(2, L) && inFront()) {
    float go = span(s, 0.24, 0.62), gone = span(s, 0.62, 0.92);
    if (go > 0.0 && gone < 1.0) {
      float xa = x0 + 0.050, xb = XT - 0.030;
      float head = mix(xa, xb, go * go * (3.0 - 2.0 * go));
      float from = mix(xa, head, gone);
      if (p.x > from && p.x < head + 0.02) {
        float u = sat((head - p.x) / max(head - xa, 1e-3));
        float yc = G - 0.006 + sin(p.x * 34.0 - s * 15.0) * 0.012 * smoothstep(0.0, 0.1, u) + (fbm(vec2(p.x * 22.0, s * 3.0)) - 0.5) * 0.018;
        float w = 0.016 * pow(max(1.0 - u, 0.0), 0.35) * smoothstep(head + 0.012, head - 0.03, p.x);
        float d = abs(p.y - yc);
        float tail = smoothstep(from, from + 0.07, p.x);   // la queue se défait, elle ne se coupe pas
        paint(NOIR, (1.0 - smoothstep(w * tail, w * tail + px * 2.0, d)) * 0.90 * tail);
        light(mix(VIO, ROSE, vnoise(vec2(p.x * 60.0 - s * 20.0, 1.0))), exp(-abs(d - w * tail) / 0.0035) * (1.0 - u * 0.7) * (1.0 - gone) * 1.5 * tail);
        // des griffes d'ombre qui se lèvent du ruban (chacune lue aussi depuis ses voisines, sinon la case la coupe)
        for (int n = -1; n <= 1; n++) {
          float cell = floor(p.x * 26.0) + float(n);
          float cx = (cell + 0.5) / 26.0;
          float h = 0.050 * hash11(cell + 8.0) * smoothstep(0.0, 0.06, head - cx) * smoothstep(from, from + 0.07, cx) * sat(1.0 - (head - cx) / max(head - xa, 1e-3)) * (1.0 - gone);
          if (h < 0.004) continue;
          float d2 = needle(p, vec2(cx, yc), vec2(cx + 0.014 + sin(s * 12.0 + cell) * 0.006, yc + h), 0.0042);
          paint(NOIR, (1.0 - smoothstep(-px, px, d2)) * 0.9);
          light(VIO, exp(-max(d2, 0.0) * 260.0) * 0.7);
        }
      }
      light(PALE, exp(-length(vec2(p.x - head, (p.y - G) * 2.0)) * 70.0) * (1.0 - gone) * 1.6 * (1.0 - step(0.999, go)));
    }
  }

  // 3. LE SCEAU à sept branches sous la cible
  if (shown(3, L)) {
    float k = env(s, 0.55, 0.64, 1.62, 1.88);
    float pulse = 1.0 + 1.3 * env(s, T_SNAP, T_SNAP + 0.02, T_SNAP + 0.05, T_SNAP + 0.24);
    seal(p, vec2(XT, G + 0.004), 0.175, -s * 0.8, span(s, 0.55, 0.90), 7, 3, VIO * pulse, ROSE * pulse, k, px);
    if (inBack()) {
      vec2 e = vec2(p.x - XT, (p.y - G) / SQ);
      paint(NOIR, smoothstep(0.17, 0.05, length(e) + (fbm(e * 20.0 + s) - 0.5) * 0.08) * k * 0.66);
    }
  }

  // 4 et 5. LES CHAÎNES montent du sceau et se serrent à la prise
  if (shown(4, L)) {
    float rise = easeOut(span(s, 0.72, 1.16), 2.0) * 1.0;
    float squeeze = easeOut(span(s, T_SNAP, T_SNAP + 0.08), 3.0);
    float rad = mix(0.108, 0.060, squeeze);
    float k = env(s, 0.70, 0.76, 1.50, 1.70);
    float tear = span(s, 1.46, 1.70);
    if (tear > 0.0) k *= smoothstep(tear - 0.1, tear + 0.1, fbm(p * 60.0));
    coil(p, G, 0.0, 1.35, rad, rise, s, k, px);
    coil(p, G, 2.1, 1.10, rad * 1.12, rise * 0.88, s, k, px);
    if (L >= 5) coil(p, G, 4.2, 1.60, rad * 0.90, rise * 0.76, s, k, px);
  }

  // 6. L'ŒIL s'ouvre, fixe, se ferme d'un coup
  if (shown(6, L) && inFront()) {
    float open_ = easeOut(span(s, 0.92, 1.12), 3.0) * (1.0 - smoothstep(T_SNAP - 0.07, T_SNAP, s));
    float k = env(s, 0.90, 0.96, T_SNAP, T_SNAP + 0.03);
    eye(p, EYE, 0.082, 0.044 * open_ + 0.0015, s, k, px);
    // le regard : une lueur qui tombe sur la cible
    float u = sat((EYE.y - p.y) / (EYE.y - G));
    float cone = exp(-pow(max(abs(p.x - XT) / (0.025 + u * 0.095), 0.0), 2.0) * 2.0) * step(p.y, EYE.y - 0.03) * (1.0 - u * 0.6);
    light(VIO, cone * open_ * k * (0.20 + 0.18 * vnoise(vec2(p.x * 90.0, p.y * 20.0 + s * 8.0))));
  }

  // 7. LA PRISE : l'éclat de la paupière qui se ferme, des crocs qui rentrent dans le corps, un anneau qui se resserre
  if (shown(7, L) && inFront() && after > -0.01 && after < 0.36) {
    float k = sat(after / 0.30), fade = (1.0 - k) * (1.0 - k);
    glint(p, EYE, 0.085, ROSE, 2.0 * (1.0 - sat(after / 0.11)), px);
    vec2 C = vec2(XT, G + 0.27);
    // ni les mêmes longueurs, ni les mêmes écarts, ni le même instant
    float ANG[9] = float[9](0.20, 0.72, 1.62, 2.52, 2.92, 3.82, 4.50, 5.02, 5.88);
    for (int i = 0; i < 9; i++) {
      float j = hash11(float(i) + 31.0), a = after - 0.018 * hash11(float(i) + 12.0);
      if (a < 0.0) continue;
      vec2 dir = vec2(cos(ANG[i]), sin(ANG[i]));
      float far = mix(0.23 + 0.07 * j, 0.04, easeOut(sat(a / (0.10 + 0.05 * hash11(float(i)))), 2.0));
      fang(p, C + dir * (far + (0.07 + 0.17 * j * j) * (1.0 - k)), C + dir * far, (0.0050 + 0.0065 * j) * (1.0 - k), i % 3 == 0 ? ROSE : VIO, 2.6 * fade, px);
    }
    vec2 e = vec2(p.x - C.x, (p.y - C.y) * 1.7);
    float R = mix(0.24, 0.02, easeOut(sat(after / 0.16), 2.0));
    float gap = breach(angleOf(e) / TAU * 4.0 + 0.1, 0.07, 0.15);
    float rd = abs(length(e) - R);
    light(ROSE, (exp(-rd * 150.0) * mix(0.4, 1.0, gap) + exp(-rd * 420.0) * gap) * (1.0 - sat(after / 0.18)) * 1.2);
    light(PALE, exp(-length(p - C) * 26.0) * (1.0 - sat(after / 0.12)) * 1.8);
  }

  // 8. LA MARQUE QUI RESTE (en jeu elle dure autant que la malédiction : le moteur la dessine à part)
  if (shown(8, L) && inFront() && after > 0.06) markCurse(p, after, env(s, T_SNAP + 0.06, T_SNAP + 0.16, 1.74, 1.9), px);
}
`;

// ---------------- Poudre aveuglante : une poignée lancée au visage

const DUST_GLSL = PLACES + MARK_BLIND + /* glsl */ `
const float T_HIT = 0.80;
const vec3 OR = vec3(1.0, 0.66, 0.20);          // la paillette
const vec3 IVOIRE = vec3(1.0, 0.88, 0.62);
const vec3 CENDRE = vec3(0.055, 0.042, 0.032);  // le corps de la poudre dans l'ombre
const vec3 OCRE = vec3(0.50, 0.40, 0.23);       // éclairé : une craie dorée

// de la poudre : une matière éclairée par endroits, jamais un disque à plat
void powder(float dens, float lit, float a) {
  float d = sat(dens) * sat(a);
  if (d <= 0.0) return;
  paint(mix(CENDRE, OCRE, sat(lit)), d);
  light(OR, pow(sat((lit - 0.55) * 2.2), 2.0) * d * 0.9);
}

// des grains ronds et fins, semés dans une trame : jamais des bâtonnets
float grains(vec2 g, float share) {
  // la trame tournée et tordue : sans cela les grains font des rangées
  g = rot(g, 0.47) + (vec2(vnoise(g * 0.37), vnoise(g * 0.37 + 5.0)) - 0.5) * 2.2;
  vec2 id = floor(g), f = fract(g) - 0.5;
  float seed = mod(id.x, 37.0) * 7.0 + mod(id.y, 41.0) * 13.0;
  if (hash11(seed) > share) return 0.0;
  float r = length(f - (vec2(hash11(seed + 1.0), hash11(seed + 2.0)) - 0.5) * 0.80);
  float R = 0.07 + 0.17 * hash11(seed + 3.0) * hash11(seed + 4.0) + 0.04;
  return smoothstep(R + 0.09, R - 0.05, r) + exp(-r * 7.0) * 0.22 * smoothstep(0.45, 0.25, r);
}

void drawFx(vec2 p, float t, int L, float px) {
  float s = t * DUR, G = uGround, a = s - T_HIT;
  vec2 HAND = vec2(XC + uShift + 0.094, -0.070);

  // 1. LA POIGNÉE : des grains tournent dans la main
  if (shown(1, L) && inFront()) {
    float k = env(s, 0.02, 0.10, 0.30, 0.44);
    if (k > 0.0) {
      for (int i = 0; i < 14; i++) {
        float fi = float(i);
        float k1 = span(s, 0.02 + hash11(fi) * 0.14, 0.18 + hash11(fi + 4.0) * 0.14);
        if (k1 <= 0.0 || k1 >= 1.0) continue;
        float a0 = hash11(fi + 9.0) * TAU, r0 = mix(0.05, 0.12, hash11(fi + 2.0)), k0 = max(k1 - 0.22, 0.0);
        spark(p, HAND + r0 * (1.0 - k0) * vec2(cos(a0 + k0 * 3.0), sin(a0 + k0 * 3.0)), HAND + r0 * (1.0 - k1) * vec2(cos(a0 + k1 * 3.0), sin(a0 + k1 * 3.0)), 0.0030, OR, 2.2 * sin(PI * k1), px);
      }
      vec2 q = p - HAND;
      float n = fbm(q * 55.0 + vec2(s * 4.0, -s * 3.0));
      powder(smoothstep(0.044, 0.010, length(q) + (n - 0.5) * 0.040), n * 1.4, k);
      glint(p, HAND, 0.07, IVOIRE, env(s, 0.22, 0.26, 0.28, 0.36) * 1.6, px);
    }
  }

  // 2. LE JET : une traînée de poudre qui s'élargit en volant, éclairée par-dessus
  if (shown(2, L) && inFront()) {
    float go = span(s, 0.28, T_HIT), gone = span(s, T_HIT, T_HIT + 0.20);
    if (go > 0.0 && gone < 1.0) {
      float head = go * go * (1.6 - 0.6 * go);
      float u = (p.x - HAND.x) / max(FACE.x - HAND.x, 1e-3);
      float tail = max(head - 0.78, 0.0) + gone * 0.8;
      if (u > tail - 0.08 && u < head + 0.22) {
        float v = p.y - (mix(HAND.y, FACE.y, u) + 0.075 * sin(PI * sat(u)));
        float back = smoothstep(tail - 0.06, tail + 0.30, u);
        float w = (0.016 + 0.058 * sat(u)) * (0.35 + 0.65 * back);
        // les volutes coulent avec le jet
        float n = warped(vec2(u * 7.0 - s * 11.0, v / w * 0.9), s * 2.2);
        float fine = fbm(vec2(u * 20.0 - s * 28.0, v * 64.0));
        float d = abs(v) / w - 1.0 + (n - 0.5) * 1.7 + (fine - 0.5) * 0.60;
        float front = smoothstep(head + 0.15, head - 0.06, u + (n - 0.5) * 0.30);
        float dens = smoothstep(0.40, -0.55, d) * front * back * (0.30 + 1.35 * n);
        powder(dens, 0.44 + v / w * 0.40 + (fine - 0.5) * 1.6 + (n - 0.5) * 0.8, 0.90 * (1.0 - gone));
        light(OR, dens * pow(sat(fine * 1.7 - 0.45), 3.0) * 0.9 * (1.0 - gone));
        // les grains débordent un peu de la volute
        float reach = smoothstep(2.1, 0.5, abs(v) / w) * front * back * (1.0 - gone);
        if (reach > 0.0) light(IVOIRE, grains(vec2((p.x - HAND.x) * 50.0 - s * 30.0, v * 50.0), uFew > 0.5 ? 0.10 : 0.24) * reach * 2.0);
      }
    }
  }

  // 3. LE NUAGE : la poudre éclate en doigts, une nappe derrière la tête et des lambeaux devant
  if (shown(3, L) && a > 0.0) {
    float grow = easeOut(span(a, 0.0, 0.30), 3.0), tear = span(a, 0.26, 0.86);
    vec2 q = p - FACE - vec2(0.020 * grow, 0.026 * tear);
    float R = 0.045 + 0.100 * grow + 0.035 * tear;
    float r = length(q);
    if (r < R * 2.2) {
      vec2 dir = q / max(r, 1e-4);
      for (int side = 0; side < 2; side++) {
        bool rear = side == 0;
        if (rear ? !inBack() : !inFront()) continue;
        float seed = rear ? 3.7 : 11.3;
        // le bord porte plus loin dans certaines directions ; le motif s'écarte avec le nuage
        float far = R * (rear ? 1.10 : 0.84) * (0.55 + 0.95 * vnoise(dir * 2.7 + seed));
        vec2 m = q / R * 2.1 + seed;
        float n = warped(m - dir * s * 0.5, s * 1.1);
        float fine = fbm(m * 3.4 - dir * s * 2.0);
        float d = r / max(far, 1e-3) - 1.0 + (n - 0.5) * 1.5 + (fine - 0.5) * 0.70;
        float torn = smoothstep(tear * 0.95 - 0.14, tear * 0.95 + 0.20, n * 0.6 + fine * 0.4);
        float dens = smoothstep(0.30, -0.65, d) * torn * (0.18 + 1.55 * fine);
        float lit = 0.34 + q.y / R * 0.38 + (fine - 0.5) * 1.8 + (n - 0.5) * 0.5 - (rear ? 0.10 : 0.0);
        powder(dens, lit, (rear ? 0.84 : 0.68) * (1.0 - span(a, 0.68, 0.88)));
      }
      float flying = inFront() ? smoothstep(R * 1.7, R * 0.6, r) * (1.0 - span(a, 0.30, 0.78)) : 0.0;
      if (flying > 0.0) light(IVOIRE, grains((q + vec2(0.0, a * 0.045)) / R * 7.0, uFew > 0.5 ? 0.08 : 0.18) * flying * 1.6);
    }
  }

  // 4. L'ÉBLOUISSEMENT : un éclat dans les yeux et des rais inégaux
  if (shown(4, L) && inFront() && a > -0.01 && a < 0.30) {
    glint(p, FACE, 0.15, IVOIRE, 1.9 * (1.0 - sat(a / 0.14)), px);
    light(IVOIRE, exp(-length((p - FACE) * vec2(1.0, 1.3)) * 30.0) * (1.0 - sat(a / 0.20)) * 1.1);
    for (int i = 0; i < 7; i++) {
      float j = hash11(float(i) + 40.0), ang = float(i) / 7.0 * TAU + j * 0.7;
      vec2 dir = vec2(cos(ang), sin(ang));
      float r0 = 0.030 + 0.085 * easeOut(sat(a / 0.18), 2.0);
      fang(p, FACE + dir * (r0 + 0.045 + 0.075 * j), FACE + dir * r0, 0.0036 + 0.0032 * j, OR, 2.4 * (1.0 - sat(a / 0.20)), px);
    }
  }

  // 5. LES PAILLETTES qui retombent en scintillant
  if (shown(5, L) && inFront() && a > 0.05) {
    for (int i = 0; i < 13; i++) {
      if (uFew > 0.5 && i >= 6) break;
      float fi = float(i);
      vec2 c = FACE + vec2((hash11(fi + 60.0) - 0.5) * 0.25, (hash11(fi + 61.0) - 0.45) * 0.17 - a * (0.05 + 0.08 * hash11(fi + 62.0)));
      float tw = pow(max(sin(a * (9.0 + 8.0 * hash11(fi + 63.0)) + fi), 0.0), 6.0);
      twinkle(p, c, IVOIRE, (0.45 + tw * 2.4) * (1.0 - span(a, 0.45 + 0.30 * hash11(fi + 64.0), 0.88)) * span(a, 0.05, 0.18));
    }
  }

  // 6. LE VOILE : la poudre reste sur les yeux
  if (shown(6, L) && inFront()) {
    float k = env(s, T_HIT + 0.08, T_HIT + 0.24, 1.45, 1.68);
    vec2 q = (p - FACE) / vec2(0.062, 0.022);
    if (k > 0.0 && abs(q.x) < 2.0 && abs(q.y) < 2.4) {
      float n = warped(vec2(q.x * 2.2 - s * 2.0, q.y * 1.4), s);
      float d = length(q) + (n - 0.5) * 1.1;
      paint(vec3(0.016, 0.010, 0.004), smoothstep(1.15, 0.45, d) * k * 0.84);
      light(OR, exp(-abs(d - 1.0) * 5.0) * smoothstep(0.35, 0.75, n) * k * 0.45);
    }
  }

  // 7. LA RETOMBÉE aux pieds : une poussière rase, clairsemée
  if (shown(7, L) && inFront()) {
    float k = env(s, T_HIT + 0.18, T_HIT + 0.45, 1.45, 1.70);
    vec2 q = vec2((p.x - XT) / 0.17, (p.y - G - 0.016) / 0.036);
    if (k > 0.0 && abs(q.x) < 1.5 && abs(q.y) < 2.4) {
      float wide = 0.65 + 0.65 * span(a, 0.18, 0.90);
      float n = warped(vec2(q.x / wide * 3.4, q.y * 1.1 - s * 0.4), s);
      float fine = fbm(vec2(q.x / wide * 11.0, q.y * 3.0 - s * 1.2));
      float d = length(q / vec2(wide, 1.0)) + (n - 0.5) * 1.9 + (fine - 0.5) * 1.0;
      powder(smoothstep(1.1, 0.2, d) * sat(fine * 1.9 - 0.30) * 0.62, 0.18 + fine * 0.9, k);
    }
  }

  // 8. LA MARQUE QUI RESTE
  if (shown(8, L) && inFront() && a > 0.5) markBlind(p, a, env(s, T_HIT + 0.5, T_HIT + 0.65, 1.62, 1.70), px);
}
`;

// ---------------- Toucher engourdissant : une main spectrale vient se poser sur la poitrine

const PALSY_GLSL = PLACES + MARK_PARALYSIS + /* glsl */ `
const float T_HIT = 0.80;
const vec3 CYAN = vec3(0.10, 0.62, 1.0);
const vec3 GLACE = vec3(0.62, 0.90, 1.0);
const vec3 NUIT = vec3(0.003, 0.014, 0.055);
#define CHEST vec2(XT - 0.040, uGround + 0.300)

// la main : q dans son repère (les doigts vers +x), curl 0 ouverte, 1 refermée
float handSdf(vec2 q, float curl) {
  float d = length(q - vec2(-0.012, 0.0)) - 0.029;
  d = smin(d, taper(q, vec2(-0.028, 0.002), vec2(-0.078, 0.008), 0.018, 0.011), 0.012);
  float LEN[4] = float[4](0.034, 0.042, 0.040, 0.031);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float ang = (0.36 - 0.21 * fi) * (1.0 - 0.45 * curl);
    vec2 base = vec2(0.006, 0.024 - 0.016 * fi);
    vec2 knee = base + LEN[i] * vec2(cos(ang), sin(ang));
    float a2 = ang - curl * 1.9;
    vec2 tip = knee + LEN[i] * 0.88 * vec2(cos(a2), sin(a2));
    d = smin(d, taper(q, base, knee, 0.0092, 0.0070), 0.007);
    d = min(d, taper(q, knee, tip, 0.0070, 0.0022));
  }
  vec2 t0 = vec2(-0.022, -0.020), t1 = vec2(0.004, -0.052 + 0.014 * curl), t2 = vec2(0.036, -0.058 + 0.036 * curl);
  d = smin(d, taper(q, t0, t1, 0.0130, 0.0082), 0.012);
  return min(d, taper(q, t1, t2, 0.0082, 0.0024));
}

// un nerf : une branche en zigzag qui se découvre depuis la poitrine, avec ses rameaux
float nerve(vec2 p, vec2 c, float ang, float seg, float seed, float reveal) {
  float d = 1.0;
  vec2 a = c;
  for (int j = 0; j < 4; j++) {
    float part = sat(reveal * 4.0 - float(j));
    if (part <= 0.0) break;
    float turn = (hash11(seed + float(j) * 7.0) - 0.5) * 1.6;
    vec2 b = a + seg * part * vec2(cos(ang + turn), sin(ang + turn));
    d = min(d, taper(p, a, b, 0.0, 0.0));
    if (j == 1 || j == 2) {
      float side = ang + turn + (j == 1 ? 1.1 : -1.1);
      d = min(d, taper(p, b, b + seg * 0.7 * part * vec2(cos(side), sin(side)), 0.0, 0.0) + 0.0007);
    }
    a = b;
  }
  return d;
}

void drawFx(vec2 p, float t, int L, float px) {
  float s = t * DUR, G = uGround, a = s - T_HIT;
  vec2 HAND = vec2(XC + uShift + 0.094, -0.070);

  // 1. LA MAIN S'ARME : le froid s'y rassemble
  if (shown(1, L) && inFront()) {
    float k = env(s, 0.02, 0.10, 0.28, 0.38);
    if (k > 0.0) {
      for (int i = 0; i < 11; i++) {
        float fi = float(i);
        float k1 = span(s, 0.02 + hash11(fi) * 0.12, 0.16 + hash11(fi + 4.0) * 0.12);
        if (k1 <= 0.0 || k1 >= 1.0) continue;
        float a0 = hash11(fi + 9.0) * TAU, r0 = mix(0.06, 0.12, hash11(fi + 2.0)), k0 = max(k1 - 0.25, 0.0);
        spark(p, HAND + r0 * (1.0 - k0) * vec2(cos(a0), sin(a0)), HAND + r0 * (1.0 - k1) * vec2(cos(a0), sin(a0)), 0.0030, CYAN, 2.6 * sin(PI * k1), px);
      }
      glint(p, HAND, 0.08, CYAN, env(s, 0.18, 0.24, 0.26, 0.36) * 1.8, px);
    }
  }

  // 2. LA MAIN SPECTRALE part de Ren et vient à plat sur la cible ; sa traîne
  if (shown(2, L) && inFront()) {
    float go = span(s, 0.22, T_HIT);
    float k = env(s, 0.20, 0.30, T_HIT + 0.14, T_HIT + 0.30);
    if (k > 0.0) {
      float u = go * go * (3.0 - 2.0 * go);
      vec2 from = HAND + vec2(0.050, 0.0), to = CHEST - vec2(0.050, 0.0);
      vec2 C = mix(from, to, u) + vec2(0.0, 0.050 * sin(PI * u));
      float ang = angleOf(vec2(to.x - from.x, to.y - from.y + 0.050 * PI * cos(PI * u)));
      float grow = 0.80 + 0.55 * easeOut(span(s, 0.22, 0.52), 2.0);
      vec2 q = rot(p - C, -ang) / grow;
      if (dot(q, q) < 0.030) {
        float curl = easeOut(span(s, T_HIT - 0.01, T_HIT + 0.08), 2.0);
        float n = warped(vec2(q.x * 30.0 + s * 9.0, q.y * 40.0), s * 2.0);
        float d = handSdf(q + vec2(0.0, (n - 0.5) * 0.006), curl) * grow;
        float inside = smoothstep(px, -px * 2.0, d);
        // le poignet se perd dans la traîne, le trait du contour va et vient : un trait égal fait « icône »
        float wrist = smoothstep(-0.082, -0.020, q.x);
        float flick = 0.20 + 1.55 * smoothstep(0.30, 0.74, vnoise(q * 74.0 + vec2(-s * 15.0, s * 6.0)));
        paint(NUIT, inside * 0.52 * k * wrist);
        light(CYAN, inside * (0.22 + 1.30 * smoothstep(0.42, 0.80, n)) * k * wrist);
        light(GLACE, exp(-abs(d) / 0.0026) * flick * k * 1.35 * wrist);
        light(CYAN, exp(-max(d, 0.0) / 0.020) * step(0.0, d) * k * 0.40 * (0.35 + 0.65 * wrist) * (0.4 + 1.2 * n));
      }
      float back = (C.x - p.x) / max(C.x - HAND.x, 1e-3);
      if (back > 0.06 && back < 1.0 && s < T_HIT + 0.06) {
        float yc = C.y - (C.y - HAND.y) * back * back * 0.8;
        for (int i = 0; i < 3; i++) {
          float fi = float(i) - 1.0;
          float v = p.y - (yc + fi * 0.030 * (1.0 - back * 0.5) + (vnoise(vec2(p.x * 30.0 + s * 12.0, fi * 5.0 + 9.0)) - 0.5) * 0.018);
          light(CYAN, exp(-abs(v) / 0.0030) * smoothstep(0.06, 0.22, back) * (1.0 - back) * (1.0 - back) * k * (1.0 - span(s, T_HIT - 0.04, T_HIT + 0.06)) * 2.0);
        }
      }
    }
  }

  // 3. LA SAISIE : l'éclat sous la paume
  if (shown(3, L) && inFront() && a > -0.01 && a < 0.28) {
    glint(p, CHEST, 0.13, CYAN, 1.9 * (1.0 - sat(a / 0.13)), px);
    light(GLACE, exp(-length(p - CHEST) * 40.0) * (1.0 - sat(a / 0.20)) * 1.2);
  }

  // 4. L'ONDE, brisée
  if (shown(4, L) && inFront() && a > 0.0 && a < 0.26) {
    vec2 e = p - CHEST;
    float R = 0.025 + 0.165 * easeOut(sat(a / 0.22), 2.0);
    float gap = breach(angleOf(e) / TAU * 5.0 + 0.07, 0.06, 0.16);
    float rd = abs(length(e) - R);
    light(CYAN, (exp(-rd * 160.0) * mix(0.35, 1.0, gap) + exp(-rd * 450.0) * gap) * (1.0 - sat(a / 0.24)) * 1.3);
  }

  // 5. LES NERFS : le froid court dans le corps depuis la paume
  if (shown(5, L) && inFront() && a > 0.0) {
    float k = env(s, T_HIT, T_HIT + 0.04, 1.18, 1.44);
    if (k > 0.0) {
      float reveal = easeOut(span(s, T_HIT, T_HIT + 0.22), 2.0);
      float ANG[7] = float[7](2.25, 1.50, 0.75, 3.05, 0.05, -1.95, -1.15);
      float SEG[7] = float[7](0.036, 0.038, 0.034, 0.030, 0.032, 0.066, 0.062);
      float tick = uFew > 0.5 ? 0.0 : floor(s * 14.0) * 3.0;
      float d = 1.0;
      for (int i = 0; i < 7; i++) d = min(d, nerve(p, CHEST, ANG[i], SEG[i], float(i) * 13.0 + tick, reveal));
      float far = 1.0 - 0.55 * sat(length(p - CHEST) / 0.22);
      light(CYAN, exp(-d / 0.0085) * far * k * 0.50);
      light(GLACE, exp(-d / 0.0018) * far * k * 2.1);
    }
  }

  // 6. LES CRÉPITEMENTS : de petits arcs qui sautent encore
  if (shown(6, L) && inFront()) {
    float k = env(s, 0.96, 1.04, 1.40, 1.58);
    if (k > 0.0) {
      for (int i = 0; i < 6; i++) {
        if (uFew > 0.5 && i >= 2) break;
        float clock = s * 8.0 + float(i) * 0.41, cycle = floor(clock), f = fract(clock);
        float seed = cycle * 19.0 + float(i) * 23.0;
        vec2 o = vec2(XT + (hash11(seed) - 0.5) * 0.20, G + 0.06 + hash11(seed + 1.0) * 0.42);
        vec2 dir = rot(vec2(0.024, 0.0), hash11(seed + 2.0) * TAU);
        vec2 b = o + rot(dir, 0.95), c = b + rot(dir, -0.90);
        float d = min(taper(p, o, b, 0.0, 0.0), taper(p, b, c, 0.0, 0.0));
        light(GLACE, exp(-d / 0.0019) * (1.0 - f) * k * 2.0);
        light(CYAN, exp(-d / 0.0090) * (1.0 - f) * k * 0.40);
      }
    }
  }

  // 7. L'ENGOURDISSEMENT : un givre de lumière remonte le long du corps
  if (shown(7, L) && inFront()) {
    float k = env(s, T_HIT + 0.04, T_HIT + 0.20, 1.30, 1.55);
    vec2 q = (p - vec2(XT, G + 0.24)) / vec2(0.10, 0.27);
    if (k > 0.0 && abs(q.x) < 1.4 && abs(q.y) < 1.4) {
      float n = fbm(vec2(q.x * 4.0, q.y * 6.0 - s * 4.0));
      light(CYAN, smoothstep(1.15, 0.25, length(q) + (n - 0.5) * 0.8) * smoothstep(0.42, 0.80, n) * k * 0.55);
    }
  }

  // 8. LA MARQUE QUI RESTE
  if (shown(8, L) && inFront() && a > 0.45) markParalysis(p, a, env(s, T_HIT + 0.45, T_HIT + 0.60, 1.52, 1.60), px);
}
`;

const withDuration = (duration: number, glsl: string): string => `const float DUR = ${duration.toFixed(2)};\n${glsl}`;
const HAND_X = FRAME.xc + 0.094;

export const SPELLS: Readonly<Record<SpellId, SpellDef>> = {
  dust: {
    duration: 1.7, land: 0.8,
    layers: ['La poignée', 'Le jet', 'Le nuage', 'L’éblouissement', 'Les paillettes', 'Le voile sur les yeux', 'La retombée', 'La marque qui reste'],
    glsl: withDuration(1.7, DUST_GLSL),
    windows: [
      { from: 1, to: 1, at: 'caster', x: [-0.06, 0.26], y: [0.14, 0.44], s: [0, 0.46] },
      { from: 2, to: 2, at: 'span', x: [0.02, 0.12], y: [0.14, 0.62], s: [0.28, 0.95] },
      { from: 3, to: 6, at: 'target', x: [-0.34, 0.30], y: [0.12, 0.76], s: [0.79, 1.7] },
      { from: 7, to: 7, at: 'target', x: [-0.24, 0.24], y: [-0.06, 0.13], s: [0.96, 1.7] },
    ],
    react(s, few) {
      const lights: SpellReaction['lights'] = [], caster = one(), target = one();
      const hand = clamp(s / 0.2) * clamp((0.44 - s) / 0.14), go = clamp((s - 0.28) / 0.52), head = go * go * (1.6 - 0.6 * go);
      if (hand > 0) lights.push([HAND_X, -0.07, 1, 0.66, 0.2, 1.7 * hand, 4]);
      else if (go > 0 && go < 1) lights.push([HAND_X + (0.448 - HAND_X) * head, -0.07 + 0.14 * head, 1, 0.68, 0.24, 1.5, 4]);
      const flash = burst(s, 0.8, 0.28) * (few ? 0.5 : 1), veil = clamp((s - 0.86) / 0.2) * clamp((1.7 - s) / 0.25);
      if (flash > 0) lights.push([0.44, 0.07, 1, 0.84, 0.5, 2.0 * flash, 5]);
      return { lights, caster, target: [1 + 0.7 * flash - 0.12 * veil, 1 + 0.55 * flash - 0.16 * veil, 1 + 0.25 * flash - 0.28 * veil] };
    },
  },
  hex: {
    duration: 1.9, land: 1.3,
    layers: ['La marque de la main', 'L’ombre qui rampe', 'Le sceau', 'Les chaînes derrière', 'Les chaînes devant', 'L’œil', 'La prise', 'La marque qui reste'],
    glsl: withDuration(1.9, HEX_GLSL),
    windows: [
      { from: 1, to: 1, at: 'caster', x: [-0.12, 0.31], y: [0.08, 0.50], s: [0, 0.58] },
      { from: 2, to: 2, at: 'span', x: [-0.02, 0.07], y: [-0.08, 0.11], s: [0.22, 0.95] },
      { from: 3, to: 3, at: 'target', x: [-0.38, 0.38], y: [-0.14, 0.14], s: [0.54, 1.9], back: true },
      { from: 4, to: 6, at: 'target', x: [-0.26, 0.26], y: [-0.05, 0.82], s: [0.70, 1.72] },
      { from: 7, to: 7, at: 'target', x: [-0.52, 0.52], y: [-0.20, 0.80], s: [1.28, 1.68] },
    ],
    react(s, few) {
      const lights: SpellReaction['lights'] = [], caster = one();
      let target = one();
      const flick = few ? 1 : 0.9 + 0.1 * Math.sin(s * 31) * Math.sin(s * 17), hand = clamp(s / 0.2) * clamp((0.56 - s) / 0.16);
      if (hand > 0) { lights.push([-0.38, -0.07, 0.7, 0.08, 1, 2.2 * hand, 4.5]); caster[0] = 1 + 0.2 * hand; caster[1] = 1 - 0.1 * hand; caster[2] = 1 + 0.45 * hand; }
      else if (s < 0.64) lights.push([-0.43 + 0.88 * clamp((s - 0.24) / 0.38), -0.33, 0.6, 0.05, 1, 1.5, 4]);
      const seal = clamp((s - 0.55) / 0.2) * clamp((1.88 - s) / 0.26), snap = burst(s, 1.3, 0.3) * (few ? 0.5 : 1);
      if (seal > 0) {
        lights.push([0.48, -0.26, 0.75, 0.05, 1, (1.7 * flick + 1.1 * snap) * seal, 6]);
        // the target darkens under the curse, then lights up pink as it takes hold
        target = [1 - 0.28 * seal + 1.3 * snap, 1 - 0.52 * seal + 0.2 * snap, 1 - 0.05 * seal + 0.9 * snap];
      }
      return { lights, caster, target };
    },
  },
  palsy: {
    duration: 1.6, land: 0.8,
    layers: ['La main s’arme', 'La main spectrale', 'La saisie', 'L’onde', 'Les nerfs', 'Les crépitements', 'L’engourdissement', 'La marque qui reste'],
    glsl: withDuration(1.6, PALSY_GLSL),
    windows: [
      { from: 1, to: 1, at: 'caster', x: [-0.06, 0.26], y: [0.14, 0.44], s: [0, 0.40] },
      { from: 2, to: 2, at: 'span', x: [0.0, 0.10], y: [0.08, 0.56], s: [0.20, 1.12] },
      { from: 3, to: 4, at: 'target', x: [-0.28, 0.20], y: [0.07, 0.55], s: [0.79, 1.10] },
      { from: 5, to: 7, at: 'target', x: [-0.27, 0.21], y: [-0.05, 0.62], s: [0.80, 1.6] },
    ],
    react(s, few) {
      const lights: SpellReaction['lights'] = [], caster = one();
      const hand = clamp(s / 0.18) * clamp((0.4 - s) / 0.12), go = clamp((s - 0.22) / 0.58), u = go * go * (3 - 2 * go);
      if (hand > 0) { lights.push([HAND_X, -0.07, 0.15, 0.62, 1, 1.8 * hand, 4]); caster[2] = 1 + 0.4 * hand; caster[1] = 1 + 0.12 * hand; }
      else if (go > 0 && go < 1) lights.push([HAND_X + 0.05 + (0.388 - HAND_X) * u, -0.07 + 0.012 * u + 0.05 * Math.sin(Math.PI * u), 0.2, 0.65, 1, 1.7, 4]);
      const flash = burst(s, 0.8, 0.26) * (few ? 0.5 : 1), numb = clamp((s - 0.82) / 0.12) * clamp((1.6 - s) / 0.3);
      if (flash > 0) lights.push([0.44, -0.056, 0.35, 0.75, 1, 1.9 * flash, 5]);
      // two jolts after the touch
      const jolt = few ? 0 : burst(s, 1.02, 0.07) + burst(s, 1.22, 0.07);
      return { lights, caster, target: [1 - 0.34 * numb + 0.35 * flash + 0.45 * jolt, 1 - 0.1 * numb + 0.65 * flash + 0.65 * jolt, 1 + 0.3 * numb + 0.95 * flash + 0.9 * jolt] };
    },
  },
};

/** a cast as the duel's script gives it: when it may be drawn from (its charge begun, any stun of its caster over), when it takes hold */
export interface SpellCast { from: number; land: number }

/** when the effect starts: so that it takes hold when the duel says, never before its caster may draw it */
export const spellStart = (c: SpellCast, def: SpellDef): number => Math.max(c.from, c.land - def.land);

/** the effect's own seconds at the duel's time `t` (-1 outside it): a charge too short plays the way to the target faster, the rest as it is */
export function spellClock(c: SpellCast, def: SpellDef, t: number): number {
  const start = spellStart(c, def), lead = c.land - start;
  if (t < start - 1e-9) return -1;
  const s = t < c.land && lead > 0.05 ? ((t - start) / lead) * def.land : def.land + (t - c.land);
  return s >= 0 && s < def.duration ? s : -1;
}
