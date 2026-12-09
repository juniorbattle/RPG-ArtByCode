/** The seven protections as the duel draws them (the operator's « Oui, mets-les » on the trial of journal Passe VX14, built in journal Passe VX16): « L'éclat »'s light
 *  style and one structure a guard. Pure data, read by the game (guards.ts), by the recipes and by the bench (art-lab/vfx/garde-*.mjs): the GLSL of the body's
 *  landmarks, then each guard's own drawing, written in French as the bench it comes from. THE FRAME: the square is laid on the one who raises the guard, the
 *  opponent on the LEFT (x negative: before it); a fighter is 1.95 units tall there, the floor at p.y = uGround. */

/** the square's side (m) and its centre above the fighter's feet */
import { ECART, RONCES } from './skillGuardShapes';

export const GUARD_FRAME = { size: 4.6, y: 1.05 };
export const GUARD_SECONDS = 1.4;

export const GUARD_BODY = /* glsl */ `
float gG, gH;                       // le sol et la hauteur d'un combattant dans le repère
void stand(float t, vec2 p, float px) {
  begin(t, p, px);
  gBody = uVif;                     // une garde garde sa couleur (« L'éclat » en change à mi-course, pour un coup)
  gG = uGround;
  gH = 3.9 / ${GUARD_FRAME.size.toFixed(2)};
}
float rise(float t, float a, float b) { return easeOut(sat((t - a) / (b - a)), 3.0); }
float held(float t) { return 1.0 - smoothstep(0.74, 1.0, t); }
uniform int uZero;   // toujours 0 : une borne que le pilote ne connaît pas
// les traits qui se répètent sont écrits une fois, dans une boucle : un programme compile ce qu'il écrit, et la lumière d'un trait est longue
`;

export type GuardShape = 'rempart' | 'fer' | 'riposte' | 'appui' | 'egide' | 'porte' | 'ours' | 'ecart' | 'ronces';

/** the ward that draws each guard; a skill that borrows a ward's look (looksOf) takes its drawing with it */
export const GUARD_OF: Record<string, GuardShape> = { d1: 'rempart', k_iron: 'fer', k_parry: 'riposte', m_brace: 'appui', m_aegis: 'egide', m_bulwark: 'porte', m_hide: 'ours', n_sidestep: 'ecart', q_thorns: 'ronces' };

export interface GuardColours { hot: number; vif: number; vif2: number; deep: number }

export interface GuardReact {
  /** x and y in the square's frame, red, green, blue (linear), intensity, radius: a light of the arena's own rig */
  light: [number, number, number, number, number, number, number];
  /** what the fighter's colours are multiplied by (null: nothing) */
  tint: [number, number, number] | null;
}

export interface GuardDef {
  colours: GuardColours;
  /** what the guard does to the scene at `t` (0..1 of its length); `few` the reduced motion's */
  react(t: number, few: boolean): GuardReact;
  glsl: string;
}

/** a guard's envelope: it rises, holds, then comes apart */
const envelope = (t: number): number => Math.min(1, t / 0.12) * (1 - Math.min(1, Math.max(0, (t - 0.74) / 0.26)));

/** one light on the body of the one who raises it, in the guard's colour: both fighters keep their own */
function litBy(colour: number, force: number, at: [number, number]): GuardDef['react'] {
  const [r, g, b] = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255].map((v) => (v / 255) ** 2.2);
  return (t) => ({ light: [at[0], at[1], r, g, b, force * envelope(t), 6], tint: null });
}

/** Iron Skin's: the fighter turns to steel, each plate's snap flashing on it (milder under the reduced motion) */
const iron: GuardDef['react'] = (t, few) => {
  const beat = (at: number) => (t >= at ? Math.exp(-(t - at) * 20) : 0);
  const on = Math.min(1, t / 0.24) * (1 - Math.min(1, Math.max(0, (t - 0.74) / 0.22)));
  const flash = (beat(0.09) + beat(0.165) + beat(0.245) + 1.3 * beat(0.5)) * (few ? 0.35 : 1);
  const steel = (v: number) => 1 + (v - 1) * on + 1.1 * flash * on;
  return { light: [-0.18, 0, 0.5, 0.62, 0.9, 3 * envelope(t) + 5 * flash, 6], tint: [steel(0.36), steel(0.54), steel(0.98)] };
};

/** Rempart (and Sidestep, which borrows it): a shell of hexagons turned to the opponent, laid one by one from the floor up, light on its rim, almost none at its heart */
const REMPART = /* glsl */ `
// une alvéole : x la distance à son bord (en alvéoles), yz son centre
vec3 hexCell(vec2 q) {
  vec2 s = vec2(1.7320508, 1.0);
  vec2 a = mod(q, s) - 0.5 * s, b = mod(q - 0.5 * s, s) - 0.5 * s;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 ag = abs(g);
  return vec3(0.5 - max(ag.y, ag.x * 0.8660254 + ag.y * 0.5), q - g);
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = vec2(-0.07, gG + 0.52 * gH);
  vec2 R = vec2(0.37, 0.57);
  vec2 q = (p - c) / R;
  float r2 = dot(q, q);
  float keep = held(t);
  if (inFront() && r2 < 1.0) {
    float z = sqrt(max(1.0 - r2, 0.0));
    float cell = 0.112;
    float bulge = 1.75 / (0.75 + z);
    vec3 h = hexCell((p - c) * bulge / cell);
    float rnd = hash21(floor(h.yz * vec2(1.1547, 2.0) + 0.5) + 17.0);
    float born = 0.015 + 0.19 * sat((h.z * cell + 0.55) / 1.1) + 0.05 * rnd;
    float death = 0.76 + 0.2 * fract(rnd * 7.31);
    float alive = L >= 2 ? step(born, t) * (t < death ? 1.0 : exp(-(t - death) * 38.0)) : 1.0;
    float pop = L >= 2 ? exp(-max(t - born, 0.0) * 17.0) * step(born, t) : 0.0;
    float d = h.x * cell / bulge;
    float w = max(0.0058, px * 1.1);
    float line = exp(-d * d / (w * w));
    float rim = (1.0 - z) * (1.0 - z);
    float face = 0.5 + 0.5 * sat(0.35 - q.x * 1.3);          // le côté qui reçoit est le plus clair
    float yS = mix(-1.5, 1.5, sat((t - 0.36) / 0.30));
    float band = L >= 4 ? exp(-(q.y + 0.35 * q.x - yS) * (q.y + 0.35 * q.x - yS) / 0.035) : 0.0;
    float edge = 1.0 - smoothstep(0.93, 1.0, r2);
    glow(gBody, line * (0.42 + 1.5 * rim + 1.6 * band) * face * alive * edge, 0.50);
    glow(uHot, line * (pop * 1.5 + band * 0.7) * alive * edge, 0.20);
    if (L >= 3) {
      float inside = smoothstep(0.0, 0.012, d);
      float tone = 0.7 + 0.6 * fract(rnd * 3.7);              // pas deux alvéoles de la même valeur
      glow(mix(uDeep, gBody, 0.5), inside * (0.022 + 0.30 * rim * face + 0.10 * band) * tone * alive * edge, 0.35);
      glow(gBody, inside * pop * 0.34 * edge, 0.30);
    }
  }
  if (L >= 5) {
    // le bord de la coque, puis l'arc au sol, devant et derrière
    for (int j = 0; j < 3 + uZero; j++) {
      if (j < 2 ? !inFront() : !behind()) continue;
      float w_ = j == 0 ? 0.012 : j == 1 ? 0.008 : 0.007;
      float k_ = j == 0 ? rise(t, 0.10, 0.30) * keep : j == 1 ? rise(t, 0.02, 0.14) * keep * 0.8 : rise(t, 0.04, 0.18) * keep * 0.6;
      shine(bow(p, j == 0 ? c : vec2(c.x, gG + 0.015), j == 0 ? R : vec2(0.40, 0.07), j == 0 ? 3.14159265 : j == 1 ? -1.5707963 : 1.5707963, j == 0 ? 1.30 : 1.45, w_), w_, k_);
    }
  }
  if (L >= 6 && inFront()) {
    float a = exp(-(t - 0.27) * (t - 0.27) / 0.0016), b = exp(-(t - 0.52) * (t - 0.52) / 0.0012);
    for (int j = 0; j < 2 + uZero; j++) {
      float k_ = j == 0 ? a : b, w_ = j == 0 ? 0.007 : 0.006;
      shine(glint(p, c + (j == 0 ? vec2(-0.34, 0.23) : vec2(-0.21, -0.34)), (j == 0 ? 0.11 : 0.08) * k_, w_, j == 0 ? 0.35 : -0.25), w_, k_);
    }
  }
  if (L >= 7 && inFront() && uFew < 0.5) {
    for (int i = 0; i < 7; i++) {
      float f = float(i);
      float born = 0.12 + 0.055 * f;
      float age = sat((t - born) / 0.34);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 from = vec2(c.x - 0.36 + 0.07 * hash11(f + 3.0) + 0.42 * step(4.5, f), gG + 0.05 + 0.5 * hash11(f * 5.0));
      vec2 to = from + vec2(-0.01, 0.13 * age);
      shine(blade(p, to - vec2(0.0, 0.055), to, 0.0045), 0.0045, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;

/** Iron Skin (and Thorn Guard): nothing round the fighter, it is the fighter that changes: a steel tint, curved plates snapping down on it, one sheen across */
const FER = /* glsl */ `
// une lame d'armure : un arc bombé vers le haut (son milieu en x, sa hauteur en fraction du corps), ses rayons, son ouverture
void lame(vec2 p, vec2 on, vec2 r, float half_, float ang, float w, float t0, float t, int L) {
  if (L >= 2 && t < t0) return;
  float a = L >= 2 ? rise(t, t0, t0 + 0.085) : 1.0;
  vec2 q = rot(p - vec2(on.x, gG + on.y * gH + 0.11 * (1.0 - a)), ang);   // elle se rabat d'en haut
  if (abs(q.x) > r.x + 0.08 || abs(q.y) > r.y + 0.08) return;
  vec2 c = vec2(0.0, -r.y);
  float clack = t >= t0 + 0.075 ? exp(-(t - t0 - 0.075) * 17.0) : 0.0;
  float k = held(t) * (0.80 + 1.6 * clack);
  vec3 under = bow(q, c - vec2(0.0, 0.017), r, 1.5707963, half_, w * 1.2);
  paint(mix(uDeep, uInk, 0.5), (1.0 - smoothstep(-0.003, 0.009, under.x)) * 0.60 * held(t) * a);
  shine(bow(q, c, r, 1.5707963, half_, w), w, k);
  if (L >= 3) {
    for (float s = -1.0; s < 2.0; s += 2.0) {
      float riv = length(q - c - r * vec2(cos(1.5707963 + s * half_ * 0.62), sin(1.5707963 + s * half_ * 0.62)) + vec2(0.0, 0.019));
      glow(uHot, exp(-riv * riv / 0.00005) * (0.8 + clack) * a * held(t), 0.25);
    }
  }
}
// les sept lames, de bas en haut : les genoux (2), la ceinture, le plastron (2), les épaules (2) ; leur place et leurs rayons...
const vec4 PLATE[7] = vec4[7](vec4(-0.110, 0.230, 0.060, 0.052), vec4(0.095, 0.245, 0.054, 0.048), vec4(-0.030, 0.435, 0.150, 0.055),
  vec4(-0.032, 0.540, 0.150, 0.060), vec4(-0.036, 0.645, 0.160, 0.070), vec4(-0.135, 0.755, 0.092, 0.070), vec4(0.100, 0.750, 0.084, 0.064));
// ... puis leur ouverture, leur biais, leur largeur et leur instant
const vec4 SET[7] = vec4[7](vec4(1.05, 0.12, 0.0115, 0.015), vec4(1.05, -0.20, 0.0105, 0.050), vec4(0.95, 0.04, 0.0120, 0.090),
  vec4(0.90, 0.00, 0.0120, 0.115), vec4(0.85, -0.06, 0.0140, 0.145), vec4(1.20, 0.38, 0.0140, 0.170), vec4(1.20, -0.45, 0.0130, 0.175));
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (inFront()) {
    for (int i = 0; i < 7 + uZero; i++) lame(p, PLATE[i].xy, PLATE[i].zw, SET[i].x, SET[i].y, SET[i].z, SET[i].w, t, L);
  }
  if (L >= 4 && inFront()) {
    vec2 mid = vec2(-0.02, gG + 0.50 * gH);
    float body = 1.0 - smoothstep(0.55, 1.05, length((p - mid) / vec2(0.21, 0.47)));
    float s = dot(p - mid, vec2(0.55, 0.835)) - mix(-0.55, 0.55, sat((t - 0.43) / 0.17));
    glow(uHot, exp(-s * s / 0.0004) * body * 0.85 * held(t), 0.20);
    float s2 = s + 0.075;
    glow(gBody, exp(-s2 * s2 / 0.0002) * body * 0.8 * held(t), 0.20);
  }
  if (L >= 5 && inFront()) {
    float a = exp(-(t - 0.25) * (t - 0.25) / 0.0009), b = exp(-(t - 0.58) * (t - 0.58) / 0.0012);
    for (int j = 0; j < 2 + uZero; j++) {
      float k_ = j == 0 ? a : b, w_ = j == 0 ? 0.009 : 0.008;
      shine(glint(p, j == 0 ? vec2(-0.17, gG + 0.77 * gH) : vec2(0.07, gG + 0.69 * gH), (j == 0 ? 0.13 : 0.11) * k_, w_, j == 0 ? 0.5 : -0.3), w_, k_);
    }
  }
  if (L >= 6) {
    float weigh = rise(t, 0.24, 0.34) * held(t);
    float r = 0.18 + 0.14 * rise(t, 0.24, 0.46);
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      float w_ = j == 0 ? 0.009 : 0.007;
      shine(bow(p, vec2(-0.01, gG + 0.012), vec2(r, 0.048), j == 0 ? -1.5707963 : 1.5707963, 1.2, w_), w_, j == 0 ? weigh * 0.75 : weigh * 0.5);
    }
  }
}
`;

/** Riposte Stance: a blade that waits, a great crescent drawn before the fighter, a second one cocked behind it, a point of light beating at its tip */
const RIPOSTE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float go = L >= 2 ? rise(t, 0.74, 0.90) : 0.0;
  float still = smoothstep(0.20, 0.30, t) * (1.0 - smoothstep(0.70, 0.74, t));
  float jit = (vnoise(vec2(t * 70.0, 2.0)) - 0.5) * 0.007 * still * (1.0 - uFew);   // la tension : elle tremble à peine
  vec2 c = vec2(0.03 - 0.17 * go + jit, gG + 0.46 * gH + jit * 0.5);
  vec2 r = vec2(0.37, 0.44);
  float draw = L >= 2 ? rise(t, 0.02, 0.17) : 1.0;
  float a0 = 4.20, a1 = mix(4.15, 2.12, draw);       // du bas (la queue) vers le haut (la tête), devant lui
  float keep = held(t);
  if (inFront()) {
    float arm = rise(t, 0.18, 0.34);
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 1 && (L < 3 || arm <= 0.0)) break;
      float w_ = j == 0 ? 0.040 : 0.015;
      shine(arcBlade(p, j == 0 ? c : c + vec2(-0.06, 0.0), j == 0 ? r : r * vec2(1.22, 0.80), j == 0 ? a0 : 2.20, j == 0 ? a1 : mix(2.25, 4.00, arm), w_), w_, (j == 0 ? 1.0 : 0.8) * keep);
    }
  }
  vec2 tip = c + r * vec2(cos(a1), sin(a1));
  if (L >= 4 && inFront()) {
    float b1 = exp(-(t - 0.37) * (t - 0.37) / 0.0010), b2 = exp(-(t - 0.58) * (t - 0.58) / 0.0010);
    float s = 0.08 + 0.16 * max(b1, b2);
    shine(glint(p, tip, s, 0.012, 0.28), 0.012, (0.85 + 0.9 * max(b1, b2)) * keep * rise(t, 0.14, 0.2));
  }
  if (L >= 5 && inFront()) {
    // l'appui au sol : un trait tiré du pied arrière vers l'avant
    shine(blade(p, vec2(0.16, gG + 0.012), vec2(0.16 - 0.55 * rise(t, 0.08, 0.24), gG + 0.012), 0.007), 0.007, 0.75 * keep);
  }
  if (L >= 6 && inFront() && t > 0.74) {
    float f = sat((t - 0.74) / 0.18), fade = 1.0 - smoothstep(0.5, 1.0, f);
    for (int j = 0; j < 3 + uZero; j++) {
      vec2 from = j == 0 ? vec2(-0.30 - 0.22 * f, c.y + 0.12) : j == 1 ? vec2(-0.36 - 0.18 * f, c.y - 0.02) : vec2(-0.28 - 0.20 * f, c.y - 0.18);
      vec2 to = j == 0 ? vec2(-0.50 - 0.34 * f, c.y + 0.11) : j == 1 ? vec2(-0.58 - 0.30 * f, c.y - 0.03) : vec2(-0.46 - 0.30 * f, c.y - 0.19);
      float w_ = j == 0 ? 0.007 : j == 1 ? 0.010 : 0.006;
      shine(blade(p, from, to, w_), w_, j == 2 ? fade * 0.8 : fade);
    }
  }
  if (L >= 7 && inFront() && uFew < 0.5) {
    // le fil du croissant se souffle en trois braises quand il s'arme
    for (int i = 0; i < 3; i++) {
      float f = float(i);
      float age = sat((t - 0.17 - 0.06 * f) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      float at = 2.55 + 0.55 * f;
      vec2 from = c + r * vec2(cos(at), sin(at)) * (1.02 + 0.28 * age);
      shine(blade(p, from + vec2(0.04, 0.0), from, 0.004), 0.004, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;

/** Brace: two thick chevrons pointing at the opponent, shoved back twice, the floor splitting under the feet */
const APPUI = /* glsl */ `
// la poussée encaissée : deux secousses
float shove(float t) {
  float a = t - 0.36, b = t - 0.57;
  return (a > 0.0 ? exp(-a * 22.0) : 0.0) + (b > 0.0 ? exp(-b * 22.0) : 0.0);
}
// un chevron : sa pointe, ses deux bouts, sa largeur, son instant
void wedge(vec2 p, vec2 apex, vec2 up, vec2 low, float w, float t0, float t, int L) {
  float in_ = L >= 2 ? rise(t, t0, t0 + 0.10) : 1.0;
  if (in_ <= 0.0) return;
  float shut = smoothstep(0.78, 0.98, t);
  vec2 off = vec2(-0.26 * (1.0 - in_) + 0.028 * shove(t) * (1.0 - uFew), 0.0);
  vec2 a = apex + off;
  vec2 u = mix(up + off, a, shut), d = mix(low + off, a, shut);
  float k = held(t) * (1.0 + 0.55 * shove(t));
  float under = min(taper(p, u, a, 0.0, w * 1.5), taper(p, d, a, 0.0, w * 1.5));
  paint(mix(uDeep, uInk, 0.35), (1.0 - smoothstep(-0.004, 0.012, under)) * 0.42 * k);
  for (int i = 0; i < 2 + uZero; i++) shine(blade(p, i == 0 ? u : d, a, w), w, k);
}
// une fente au sol, en deux brisures
void crack(vec2 p, vec2 from, vec2 mid, vec2 to, float t0, float t) {
  float go = rise(t, t0, t0 + 0.12);
  if (go <= 0.0) return;
  float k = (0.55 + 0.9 * exp(-max(t - t0, 0.0) * 7.0) + 0.6 * shove(t)) * held(t);
  vec2 m = mix(from, mid, sat(go * 2.0));
  for (int i = 0; i < 2 + uZero; i++) {
    if (i == 1 && go <= 0.5) break;
    float w_ = i == 0 ? 0.008 : 0.006;
    shine(blade(p, i == 0 ? m : mix(mid, to, sat(go * 2.0 - 1.0)), i == 0 ? from : mid, w_), w_, i == 0 ? k : k * 0.85);
  }
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (!inFront()) return;
  float y = gG + 0.48 * gH;
  // les deux chevrons : leur pointe, leurs bouts du haut et du bas (en fraction du corps), leur largeur, leur instant
  for (int i = 0; i < 2 + uZero; i++) {
    if (i == 1 && L < 3) break;
    vec4 at_ = i == 0 ? vec4(-0.455, -0.180, 0.99, -0.220) : vec4(-0.325, -0.140, 0.80, -0.165);
    vec3 as_ = i == 0 ? vec3(0.04, 0.032, 0.02) : vec3(0.19, 0.019, 0.11);
    wedge(p, vec2(at_.x, y), vec2(at_.y, gG + at_.z * gH), vec2(at_.w, gG + as_.x * gH), as_.y, as_.z, t, L);
  }
  if (L >= 4) {
    float a = shove(t);
    shine(glint(p, vec2(-0.455 + 0.028 * a, y), 0.14 * a + 0.02, 0.009, 0.0), 0.009, a * held(t));
  }
  if (L >= 5) {
    float g = gG + 0.012;
    // les trois fentes : leur départ et leur coude, puis leur bout et leur instant (les hauteurs comptées du sol)
    for (int i = 0; i < 3 + uZero; i++) {
      vec4 a_ = i == 0 ? vec4(-0.14, 0.0, -0.26, 0.022) : i == 1 ? vec4(-0.12, -0.01, -0.20, -0.045) : vec4(0.12, 0.0, 0.22, -0.030);
      vec3 b_ = i == 0 ? vec3(-0.41, -0.030, 0.12) : i == 1 ? vec3(-0.30, -0.052, 0.15) : vec3(0.34, -0.012, 0.16);
      crack(p, vec2(a_.x, g + a_.y), vec2(a_.z, g + a_.w), vec2(b_.x, g + b_.y), b_.z, t);
    }
  }
  if (L >= 7 && uFew < 0.5) {
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.12 - 0.012 * f - (f > 2.5 ? 0.24 : 0.0)) / 0.28);
      if (age <= 0.0 || age >= 1.0) continue;
      float side = mod(f, 3.0) < 1.5 ? -1.0 : 1.0;
      vec2 at = vec2(-0.12 + 0.20 * step(0.0, side) + side * (0.05 + 0.10 * hash11(f)) * age, gG + (0.17 + 0.10 * hash11(f * 3.0)) * age - 0.20 * age * age);
      shine(blade(p, at - vec2(side * 0.016, 0.022), at, 0.0055), 0.0055, 0.9 * (1.0 - age));
    }
  }
}
`;

/** Aegis: a sun of uneven teeth behind the fighter, turning slowly, a crown settling over the head; nothing across the body but the crown */
const EGIDE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float come = L >= 2 ? rise(t, 0.0, 0.18) : 1.0;
  float leave = smoothstep(0.76, 1.0, t);
  float keep = held(t);
  vec2 c = vec2(0.045, gG + 0.63 * gH + 0.26 * (1.0 - come) + 0.14 * leave);
  if (behind()) {
    // le champ : une lueur pleine, tenue, qui détache sa silhouette
    float d = length((p - c) * vec2(1.0, 1.04));
    if (L >= 3) glow(mix(uDeep, gBody, 0.40), (1.0 - smoothstep(0.24, 0.405, d)) * (0.40 + 0.30 * smoothstep(0.22, 0.40, d)) * come * keep * gEdge, 0.55);
    float turn = t * 0.55;
    // deux grands arcs, puis deux petits qui tournent à contresens : rayon, angle, demi-ouverture, largeur
    for (int i = 0; i < 4 + uZero; i++) {
      if (i >= 2 && L < 4) break;
      vec4 a_ = i == 0 ? vec4(0.405, 1.70, 1.45, 0.022) : i == 1 ? vec4(0.405, 4.85, 1.25, 0.022) : i == 2 ? vec4(0.325, 0.20, 1.05, 0.012) : vec4(0.325, 3.35, 1.20, 0.012);
      float k_ = i < 2 ? come * keep : rise(t, i == 2 ? 0.12 : 0.16, i == 2 ? 0.24 : 0.28) * keep * 0.85;
      shine(bow(p, c, vec2(a_.x), a_.y + (i < 2 ? turn : -turn), a_.z, a_.w), a_.w, k_);
    }
    for (int i = 0; i < 13; i++) {
      float f = float(i);
      float a = f * TAU / 13.0 + 0.22 * (hash11(f + 9.0) - 0.5) + turn;
      float t0 = 0.07 + 0.012 * mod(f * 5.0, 13.0);
      float grow = L >= 2 ? rise(t, t0, t0 + 0.11) : 1.0;
      if (grow <= 0.0) continue;
      float len = mod(f, 3.0) < 0.5 ? 0.22 : 0.09 + 0.08 * hash11(f * 3.0);
      vec2 dir = vec2(cos(a), sin(a));
      vec2 base = c + dir * 0.425;
      float w = len > 0.18 ? 0.026 : 0.017;
      shine(blade(p, base + dir * len * grow, base, w), w, keep);
    }
  }
  if (inFront()) {
    vec2 crown = vec2(0.0, gG + 1.04 * gH + 0.24 * (1.0 - come) + 0.14 * leave);
    shine(bow(p, crown, vec2(0.17, 0.045), -1.5707963, 1.75, 0.011), 0.011, rise(t, 0.10, 0.22) * keep);
    if (L >= 5) {
      float a = exp(-(t - 0.20) * (t - 0.20) / 0.0016), b = exp(-(t - 0.55) * (t - 0.55) / 0.0014);
      for (int j = 0; j < 2 + uZero; j++) {
        float k_ = j == 0 ? a : b, w_ = j == 0 ? 0.010 : 0.008;
        shine(glint(p, j == 0 ? crown + vec2(0.0, 0.03) : c + vec2(-0.35, 0.20), (j == 0 ? 0.18 : 0.12) * k_, w_, 0.0), w_, k_);
      }
    }
    if (L >= 6 && uFew < 0.5) {
      for (int i = 0; i < 6; i++) {
        float f = float(i);
        float age = sat((t - 0.22 - 0.07 * f) / 0.42);
        if (age <= 0.0 || age >= 1.0) continue;
        vec2 at = vec2(-0.24 + 0.50 * hash11(f * 7.0 + 1.0) + 0.03 * sin(age * 6.0 + f), crown.y - 0.06 - 0.50 * age);
        shine(lens(p, at - vec2(0.012, 0.022), at + vec2(0.012, 0.022), 0.006), 0.006, 0.9 * sin(age * 3.14159265));
      }
    }
  }
  if (L >= 7) {
    float ring = rise(t, 0.24, 0.40) * keep;
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      float w_ = j == 0 ? 0.007 : 0.006;
      shine(bow(p, vec2(0.0, gG + 0.015), vec2(0.31, 0.06), j == 0 ? -1.5707963 : 1.5707963, 1.15, w_), w_, j == 0 ? ring * 0.7 : ring * 0.5);
    }
  }
}
`;

/** Iron Gate: a portcullis dropping before the fighter bar after bar, three crossbars, rivets catching the light, then raised again */
const PORTE = /* glsl */ `
float barX(float f) { return -0.535 + 0.090 * f; }
float barTop(float f) { return gG + gH * (1.04 + 0.18 * sin((f + 0.5) / 5.0 * 3.14159265)); }   // le linteau en arc
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (!inFront()) return;
  float lift = 0.34 * smoothstep(0.78, 1.0, t);
  float keep = held(t);
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float t0 = 0.02 + 0.030 * f;
    float fall = L >= 2 ? sat((t - t0) / 0.085) : 1.0;
    if (fall <= 0.0) continue;
    float off = 0.55 * (1.0 - fall * fall) + lift * (1.0 - 0.05 * f);
    float x = barX(f);
    vec2 top = vec2(x, barTop(f) + off), foot_ = vec2(x, gG + 0.012 + off);
    paint(mix(uDeep, uInk, 0.3), (1.0 - smoothstep(-0.003, 0.008, taper(p, top, foot_, 0.004, 0.015))) * 0.50 * keep);
    shine(lens(p, top, foot_, 0.0165), 0.0165, 0.85 * keep);
    if (L >= 5 && t > t0 + 0.08) {
      float hit = exp(-(t - t0 - 0.08) * 12.0);
      float go = rise(t, t0 + 0.08, t0 + 0.2);
      vec2 foot = vec2(x, gG + 0.015);
      for (int j = 0; j < 2 + uZero; j++) {
        float w_ = j == 0 ? 0.0055 : 0.0045;
        vec2 from = foot + (j == 0 ? vec2(-0.015, 0.01) : vec2(0.012, 0.008));
        vec2 to = foot + (j == 0 ? vec2(-0.085, 0.075) * go - vec2(0.015, 0.0) : vec2(0.055, 0.052) * go + vec2(0.012, 0.0));
        shine(blade(p, from, to, w_), w_, hit);
      }
      shine(glint(p, foot, 0.085, 0.007, 0.0), 0.007, hit);
    }
  }
  if (L >= 3) {
    for (int j = 0; j < 3; j++) {
      float fj = float(j);
      float wipe = rise(t, 0.22 + 0.05 * fj, 0.31 + 0.05 * fj);
      if (wipe <= 0.0) continue;
      float y = gG + gH * (0.24 + 0.36 * fj) + lift;
      vec2 a = vec2(-0.580, y - 0.004), b = vec2(mix(-0.56, -0.130, wipe), y + 0.006);
      shine(lens(p, a, b, 0.012), 0.012, 0.85 * keep);
      if (L >= 4) {
        for (int i = 0; i < 5; i++) {
          float f = float(i);
          float at = 0.31 + 0.05 * fj + 0.018 * f;
          float on = exp(-(t - at) * (t - at) / 0.0008);
          shine(glint(p, vec2(barX(f), y), 0.030 + 0.045 * on, 0.006, 0.785), 0.006, (0.45 * step(at, t) + on) * keep);
        }
      }
    }
  }
  if (L >= 6) shine(bow(p, vec2(-0.355, gG + 0.012), vec2(0.28, 0.045), -1.5707963, 1.3, 0.008), 0.008, rise(t, 0.12, 0.24) * keep * 0.75);
  if (L >= 7 && uFew < 0.5) {
    // la chaleur qui monte entre les barreaux
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.2 - 0.07 * f) / 0.38);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(barX(mod(f * 3.0, 5.0)) + 0.044 + 0.012 * sin(age * 7.0 + f), gG + 0.06 + 0.55 * age);
      shine(blade(p, at - vec2(0.004, 0.036), at, 0.0045), 0.0045, 0.85 * sin(age * 3.14159265));
    }
  }
}
`;

/** Bearskin: a pelt bristling over the shoulders and the back, the long tufts behind the body, the short ones on the spine */
const OURS = /* glsl */ `
// une mèche : s sur le contour (0 le bas du dos, 1 le devant de l'épaule), les rayons du contour, la longueur, la largeur, son départ
void tuft(vec2 p, float s, vec2 r, float len, float w, float t0, float t, int L, float seed, float k) {
  float grow = L >= 2 ? rise(t, t0, t0 + 0.09) : 1.0;
  if (grow <= 0.0) return;
  float th = mix(-0.55, 3.30, s);
  vec2 m = vec2(0.050, gG + 0.68 * gH);
  vec2 base = m + r * vec2(cos(th), sin(th));
  if (length(p - base) > len * 1.5 + 0.08) return;
  vec2 dir = vec2(cos(th), sin(th)) + vec2(0.55, -0.30);          // couché vers l'arrière
  dir /= max(length(dir), 0.001);
  float lie = smoothstep(0.76, 0.98, t);
  dir = rot(dir, 0.08 * sin(t * 46.0 + seed * 9.0) * (1.0 - lie) * (1.0 - uFew) - 0.75 * lie * (th < 1.57 ? 1.0 : -1.0));
  float l = len * grow * (1.0 + 0.30 * exp(-max(t - t0 - 0.08, 0.0) * 12.0) * step(t0 + 0.08, t));
  vec2 tip = base + dir * l;
  float under = needle(p, tip, base, w * 1.25);
  paint(mix(uDeep, uInk, 0.25), (1.0 - smoothstep(-0.004, 0.009, under)) * 0.58 * held(t));
  shine(blade(p, tip, base, w), w, k * held(t));
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  // quinze longues mèches derrière le corps, puis neuf courtes sur l'échine, devant
  for (int i = 0; i < 24 + uZero; i++) {
    bool far_ = i < 15;
    if (far_ ? !behind() : !(inFront() && L >= 3)) continue;
    float f = float(far_ ? i : i - 15);
    float s = far_ ? f / 14.0 : (f + 0.5) / 9.0 * 0.92;
    tuft(p, far_ ? s + 0.02 * (hash11(f) - 0.5) : s, far_ ? vec2(0.300, 0.305) : vec2(0.255, 0.250),
      far_ ? 0.200 + 0.140 * hash11(f * 3.0 + 1.0) : 0.125 + 0.080 * hash11(f * 5.0 + 2.0), far_ ? 0.033 : 0.022,
      (far_ ? 0.02 : 0.09) + 0.15 * s, t, L, far_ ? f : f + 20.0, far_ ? 0.95 : 0.80);
  }
  if (L >= 4 && inFront()) {
    float wipe = rise(t, 0.06, 0.22);
    if (wipe > 0.0) shine(arcBlade(p, vec2(0.045, gG + 0.66 * gH), vec2(0.320, 0.295), 0.05, mix(0.1, 2.95, wipe), 0.032), 0.032, 0.70 * held(t));
  }
  if (L >= 5 && inFront()) {
    float a = exp(-(t - 0.23) * (t - 0.23) / 0.0012);
    shine(glint(p, vec2(-0.17, gG + 0.90 * gH), 0.12 * a, 0.009, 0.6), 0.009, a);
  }
  if (L >= 6) {
    float stamp = rise(t, 0.10, 0.28), fade = (1.0 - smoothstep(0.30, 0.55, t)) * step(0.10, t);
    vec2 r = vec2(0.18 + 0.24 * stamp, 0.040 + 0.040 * stamp);
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      float w_ = j == 0 ? 0.011 : 0.008;
      shine(bow(p, vec2(0.02, gG + 0.012), r, j == 0 ? -1.5707963 : 1.5707963, 1.25, w_), w_, j == 0 ? fade : fade * 0.7);
    }
  }
  if (L >= 7 && inFront() && uFew < 0.5) {
    for (int i = 0; i < 5; i++) {
      float f = float(i);
      float age = sat((t - 0.2 - 0.06 * f) / 0.36);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(0.10 + 0.26 * hash11(f * 2.0) + 0.09 * age, gG + (0.45 + 0.40 * hash11(f * 4.0)) * gH - 0.10 * age);
      shine(blade(p, at + vec2(0.034, -0.020), at, 0.0055), 0.0055, 0.85 * sin(age * 3.14159265));
    }
  }
}
`;

export const GUARDS: Record<GuardShape, GuardDef> = {
  rempart: { colours: { hot: 0xfffdf0, vif: 0xffe48f, vif2: 0xf2c14e, deep: 0xa8781e }, react: litBy(0xffe6a0, 6, [-0.18, 0]), glsl: REMPART },
  fer: { colours: { hot: 0xffffff, vif: 0xd0def2, vif2: 0x8ea4c4, deep: 0x2b3854 }, react: iron, glsl: FER },
  riposte: { colours: { hot: 0xffffff, vif: 0xfff1cf, vif2: 0xffc966, deep: 0x8a6430 }, react: litBy(0xffe2a8, 6, [-0.3, 0.02]), glsl: RIPOSTE },
  appui: { colours: { hot: 0xfff8e8, vif: 0xffd79a, vif2: 0xe0a35e, deep: 0x6e4a2a }, react: litBy(0xffd9a0, 5, [-0.35, -0.1]), glsl: APPUI },
  egide: { colours: { hot: 0xffffff, vif: 0xfff2c4, vif2: 0xffd873, deep: 0x9a7a30 }, react: litBy(0xffe6a0, 8, [0.05, 0.2]), glsl: EGIDE },
  porte: { colours: { hot: 0xfff6cf, vif: 0xffa640, vif2: 0xff5a1f, deep: 0x8a2410 }, react: litBy(0xff8a3a, 8, [-0.35, -0.2]), glsl: PORTE },
  ours: { colours: { hot: 0xffe6bc, vif: 0xd8944c, vif2: 0xa86020, deep: 0x4a2608 }, react: litBy(0xe8c08a, 5, [0.05, 0.15]), glsl: OURS },
  ecart: { colours: { hot: 0xffffff, vif: 0x9fe8ff, vif2: 0x6fb8ff, deep: 0x14386a }, react: litBy(0x8fd6ff, 5, [0.2, 0]), glsl: ECART },
  ronces: { colours: { hot: 0xf4ffe0, vif: 0x9fe04a, vif2: 0x58b030, deep: 0x1c3a08 }, react: litBy(0xb6f08a, 5, [-0.2, 0]), glsl: RONCES },
};
