/** « L'éclat », the duel's effects of one light style and one shape per attack (the operator's « un style unique mais des vfx varies », then « Oui ca j'aime beaucoup »
 *  and « Oui, construis-les », journal Passes VX10 / VX11). Pure data, read by the game (eclat.ts), by the recipes and by the bench (art-lab/vfx/eclat-*.mjs):
 *  the shared GLSL, then each attack's own gesture. Every shape answers a vec3 (signed distance, along the stroke, across it), which lets the style draw strands of
 *  light where a flat fill read like a sticker. The seven rivals' own attacks are in rivalShapes.ts, merged here (journal Passe VX20). Written in French, as the
 *  bench it comes from. */
import type { FxElement } from './fxPalettes';
import { RIVAL_SHAPES, type RivalShape } from './rivalShapes';
import { SKILL_SHAPES, type SkillShape } from './skillShapes';
import { BASE_SHAPES, type BaseShape } from './baseShapes';

export const ECLAT_STYLE = /* glsl */ `
uniform float uPass;   // 0 : tout ; 1 : devant la cible ; -1 : derrière elle
uniform float uFew;    // 1 sous le mouvement réduit : moins d'échardes, la foudre ne tressaute plus (sur le banc : 0)
uniform float uKind;   // la variante d'une forme qui en a plusieurs (baseShapes.ts) ; sur le banc : 0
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

export type EclatShape = 'simple' | 'lourd' | 'taille' | 'fente' | 'tourbillon' | 'estoc' | RivalShape | SkillShape | BaseShape;

export interface EclatColours { hot: number; vif: number; vif2: number; deep: number }

export interface EclatDef {
  /** seconds */
  duration: number;
  /** the side of the effect's square (m): 1 in the shader's frame is half of it */
  size: number;
  /** the square's centre above the target's feet (m) */
  y: number;
  /** when the target lights up in the effect's colour (s from the blow) */
  flash: ReadonlyArray<readonly [number, number]>;
  /** the light it casts on the arena */
  light: { element: FxElement; at: number; intensity: number; duration: number };
  colours: EclatColours;
  /** the colours are the recipe's element's (fxPalettes.ts), not the shape's own: one shape serves every side and every skill's colour (baseShapes.ts) */
  palette?: 'element';
  /** a rival's plain blows keep their side's forge red */
  foe?: EclatColours;
  glsl: string;
}

/** the plain blow: one thin crescent falling through the body, a cross of light at the contact, three slivers */
const SIMPLE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.3;
  vec2 c = vec2(-0.52, -0.16), r = vec2(0.66, 0.74);
  float A0 = 1.85, A1 = -0.80;
  float head = L >= 2 ? easeOut(sec / 0.045, 2.4) : 1.0;
  float tail = L >= 2 ? pow(sat((sec - 0.05) / 0.23), 1.25) : 0.0;
  float w = 0.058 * (1.0 - 0.55 * sat((sec - 0.09) / 0.2));
  if (head - tail > 0.015) shine(arcBlade(p, c, r, mix(A0, A1, tail), mix(A0, A1, head), w), w, 1.0);
  // un second fil, plus court, qui court devant le premier
  if (L >= 5) {
    float h2 = easeOut((sec - 0.015) / 0.05, 2.4), t2 = pow(sat((sec - 0.045) / 0.17), 1.2);
    if (h2 - t2 > 0.015) shine(arcBlade(p, c, r * 1.17, mix(1.35, -0.55, t2), mix(1.35, -0.55, h2), w * 0.34), w * 0.34, 0.9);
  }
  // la marque au contact : dans le sens de la coupe, puis en travers
  if (L >= 3 && sec > 0.028 && sec < 0.125) {
    float k = 1.0 - sat((sec - 0.06) / 0.065);
    vec2 at = c + r * vec2(cos(0.22), sin(0.22));
    vec2 along = normalize(vec2(r.x * sin(0.22), -r.y * cos(0.22))), side = vec2(-along.y, along.x);
    shine(lens(p, at - along * 0.52 * k, at + along * 0.52 * k, 0.020 * k), 0.020 * k, 1.0);
    shine(lens(p, at - side * 0.24 * k, at + side * 0.24 * k, 0.017 * k), 0.017 * k, 1.0);
  }
  // les échardes, jetées dans le sens du coup
  if (L >= 4) {
    for (int i = 0; i < 3; i++) {
      if (uFew > 0.5 && i != 1) continue;
      float fi = float(i);
      float life = (sec - 0.05 - 0.012 * fi) / (0.17 + 0.03 * fi);
      if (life <= 0.0 || life >= 1.0) continue;
      float a = -1.25 + 0.55 * fi;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = vec2(0.10, -0.08) + dir * (0.12 + 0.42 * easeOut(life, 2.0));
      float ws = 0.022 * (1.0 - life);
      shine(lens(p, at - dir * 0.09 * (1.0 - life * 0.5), at + dir * 0.09 * (1.0 - life * 0.5), ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** the heavy blow: a great cleaver falling to the ground, the ground split, shards jumping */
const LOURD = /* glsl */ `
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
      if (uFew > 0.5 && i != 1 && i != 4) continue;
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

/** the Flash cut: a broken bolt from high to low, forking, sparks lit on the ground one by one */
const TAILLE = /* glsl */ `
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
  float shake = L >= 2 && uFew < 0.5 ? floor(sec * 24.0) : 0.0;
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

/** the Lunge: a level lance through the body, two bow waves on its way, an arrowhead where it leaves */
const FENTE = /* glsl */ `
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

/** the Whirlwind: three blades going round the body, the far side dimmer */
const TOURBILLON = /* glsl */ `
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
    // le côté lointain reste devant le corps, atténué : un coup ne se cache jamais derrière celui qu'il frappe
    float side = 1.0 - 0.45 * back;
    if (abs(head - tail) > 0.06 && s < 0.34) shine(arcBlade(q, c, r, tail, head, w), w, side);
  }
  // les morceaux lâchés : de petits arcs qui s'éloignent
  if (L >= 4 && inFront()) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3 || i == 5)) continue;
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

/** the Thrust (the ultimate): seven points into one, a held breath, then the lance and a crown of teeth from the ground */
const ESTOC = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.82;
  float floorY = uGround + 0.03;
  // premier temps : les pointes vers le centre
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float born = 0.028 * fi, s = L >= 2 ? sec - born : 0.05;
    if (s <= 0.0 || s > 0.16 || !inFront()) continue;
    float a = i == 0 ? 3.0 : i == 1 ? 0.7 : i == 2 ? -2.4 : i == 3 ? 1.9 : i == 4 ? -0.35 : i == 5 ? 3.65 : 1.15;
    vec2 d = vec2(cos(a), sin(a));
    float far_ = 0.86 - 0.80 * easeOut(s / 0.055, 2.2);
    float near_ = 0.92 - 0.86 * sat((s - 0.045) / 0.10);
    vec2 head = d * max(far_, 0.05), tail = d * max(near_, 0.05);
    if (d.y < 0.0) { head.y = max(head.y, floorY); tail.y = max(tail.y, floorY); }
    float w = 0.030;
    if (distance(head, tail) > 0.03) shine(blade(p, tail, head, w), w, 1.0);
  }
  // le point retenu, qui grossit
  if (L >= 3 && sec > 0.05 && sec < 0.24 && inFront()) {
    float k = sat((sec - 0.05) / 0.18);
    shine(glint(p, vec2(0.0), 0.05 + 0.13 * k, 0.012 + 0.022 * k, 0.785), 0.012 + 0.022 * k, 1.0);
  }
  // second temps : il lâche
  float s = L >= 2 ? sec - 0.23 : 0.06;
  if (s > 0.0) {
    float grow = easeOut(s / 0.05, 2.6), fade = 1.0 - sat((s - 0.09) / 0.30);
    // la couronne de dents, inégales, la plus haute au milieu. Elle passe devant la cible : affinée et moins forte pour qu'on voie encore qui reçoit
    if (L >= 4 && behind()) {
      for (int i = 0; i < 7; i++) {
        float fi = float(i) - 3.0;
        float life = (s - 0.016 * abs(fi)) / (0.42 - 0.02 * abs(fi));
        if (life <= 0.0 || life >= 1.0) continue;
        float up = easeOut(life * 3.2, 2.4) * (1.0 - 0.30 * life);
        // toutes partent presque du même pied et s'écartent : un éclatement, pas une palissade
        float tall = i == 0 ? 0.58 : i == 1 ? 1.10 : i == 2 ? 0.84 : i == 3 ? 1.40 : i == 4 ? 0.96 : i == 5 ? 1.22 : 0.52;
        vec2 base = vec2(fi * 0.055 + 0.02 * hash11(fi + 12.0), floorY);
        float w = 0.060 * (1.0 - life) * (0.5 + 0.4 * tall);
        shine(blade(p, base + vec2(fi * 0.215 * up, tall * up), base, w), w, 0.68 * (1.0 - life * life * life));
      }
    }
    // la grande lance, seule : à travers le point
    if (fade > 0.0 && inFront()) {
      float w = 0.095 * fade;
      shine(blade(p, vec2(-0.96 * grow, 0.0), vec2(0.97 * grow, 0.0), w), w, 1.0);
    }
    // les filets qui montent
    if (L >= 5 && behind()) {
      for (int i = 0; i < 8; i++) {
        if (uFew > 0.5 && (i == 1 || i == 3 || i == 5 || i == 7)) continue;
        float fi = float(i);
        float life = (s - 0.10 - hash11(fi + 21.0) * 0.12) / 0.32;
        if (life <= 0.0 || life >= 1.0) continue;
        vec2 at = vec2((hash11(fi + 22.0) - 0.5) * 1.15, floorY + 0.18 + hash11(fi + 23.0) * 0.45 + 0.52 * easeOut(life, 1.6));
        float w = 0.011 * (1.0 - life);
        shine(lens(p, at - vec2(0.0, 0.085), at + vec2(0.0, 0.085), w), w, (1.0 - life) * (1.0 - life) + 0.3 * (1.0 - life));
      }
    }
  }
}
`;

export const ECLAT_SHAPES: Readonly<Record<EclatShape, EclatDef>> = {
  simple: {
    duration: 0.3, size: 3.6, y: 1.35, flash: [[0.02, 0.1]],
    light: { element: 'steel', at: 0.02, intensity: 11, duration: 0.26 },
    colours: { hot: 0xfff6e4, vif: 0xffa93a, vif2: 0xf0b868, deep: 0x7a2c0c }, foe: { hot: 0xfff0d8, vif: 0xff5a24, vif2: 0xff7a34, deep: 0x7a0e08 },
    glsl: SIMPLE,
  },
  lourd: {
    duration: 0.52, size: 5, y: 1.55, flash: [[0.04, 0.13]],
    light: { element: 'fire', at: 0.05, intensity: 22, duration: 0.45 },
    colours: { hot: 0xfff0cc, vif: 0xff8a1c, vif2: 0xffa62e, deep: 0x8a1c06 }, foe: { hot: 0xffe8c0, vif: 0xff4a12, vif2: 0xff6a1c, deep: 0x7a0a04 },
    glsl: LOURD,
  },
  taille: {
    duration: 0.34, size: 4.2, y: 1.35, flash: [[0.01, 0.09]],
    light: { element: 'lightning', at: 0.01, intensity: 15, duration: 0.3 },
    colours: { hot: 0xf4fbff, vif: 0x48a8ff, vif2: 0x9c8cff, deep: 0x2420b8 },
    glsl: TAILLE,
  },
  fente: {
    duration: 0.36, size: 5, y: 1.4, flash: [[0.03, 0.11]],
    light: { element: 'sky', at: 0.03, intensity: 15, duration: 0.3 },
    colours: { hot: 0xeaf8ff, vif: 0x2e84ff, vif2: 0x28aee0, deep: 0x101e8c },
    glsl: FENTE,
  },
  tourbillon: {
    duration: 0.62, size: 4.8, y: 1.25, flash: [[0.04, 0.1], [0.14, 0.2], [0.24, 0.32]],
    light: { element: 'wind', at: 0.05, intensity: 14, duration: 0.55 },
    colours: { hot: 0xeafff4, vif: 0x1fd08c, vif2: 0x2cb4e6, deep: 0x064e48 },
    glsl: TOURBILLON,
  },
  estoc: {
    duration: 0.82, size: 5.6, y: 1.45, flash: [[0.23, 0.38]],
    light: { element: 'gold', at: 0.23, intensity: 28, duration: 0.55 },
    colours: { hot: 0xfff6d4, vif: 0xffa014, vif2: 0xff7a2a, deep: 0x861c04 },
    glsl: ESTOC,
  },
  ...RIVAL_SHAPES,
  ...SKILL_SHAPES,
  ...BASE_SHAPES,
};
