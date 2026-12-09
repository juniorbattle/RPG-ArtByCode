/** What stays while a protection holds (the operator's « Mets A » on the trial of journal Passe VX17: on the floor and on the body; built in journal Passe VX18).
 *  A guard's pose lasts 1.4 s (guardShapes.ts) and its ward holds 3 to 21 s. One rule for the seven: a little of the pose stays, nothing of it on the face; a blow
 *  taken lights its structure again for a moment; it blinks before its end; it falls in 0.35 s. Nothing that stays sits at a fixed height on the body, which
 *  crouches: what stays lives on the floor, round the body or above the head. Pure data, read by the game (guards.ts) and by the bench (art-lab/vfx/tenue-*.mjs),
 *  written in French as the bench it comes from. THE FRAME is the guard's (guardShapes.ts): the opponent on the LEFT, the floor at p.y = uGround. */
import type { GuardShape } from './guardShapes';
import { ECART_HOLD, RONCES_HOLD } from './skillGuardShapes';

/** shown once its pose is leaving (s after the cast: it comes in over `rise`); falls in `fall` s; blinks over its last `warn` s, `share` of a short ward's length at
 *  most; a blow taken is lit for `flare` s */
export const HOLD = { from: 0.95, rise: 0.5, fall: 0.35, warn: 2, share: 0.3, flare: 0.6 };

const f = (n: number): string => n.toFixed(2);

/** the clocks and the two helpers every hold draws with. A page gives its own `clocks`: the duel by its uniforms (HOLD_LIVE), the bench by six written seconds */
export const HOLD_BASE = /* glsl */ `
float gAge, gLeft, gHit, gEnd, gOn, gFlare, gFall;   // l'âge, ce qu'il reste, depuis le dernier coup, depuis la fin (négatif tant qu'elle tient)
void moments(float come, float warnFor) {
  float breath = 1.0 + 0.12 * sin(gAge * 2.4) * (1.0 - uFew);
  float warn = gLeft < warnFor && gEnd < 0.0 ? (uFew > 0.5 ? 0.55 : mix(0.28, 1.0, step(0.45, fract(gLeft * 1.7)))) : 1.0;
  gFall = max(gEnd, 0.0);
  gOn = come * breath * warn * (1.0 - smoothstep(0.0, ${f(HOLD.fall)}, gFall));
  gFlare = gHit < ${f(HOLD.flare)} ? exp(-gHit * 7.5) * (uFew > 0.5 ? 0.55 : 1.0) * (1.0 - smoothstep(0.0, 0.2, gFall)) : 0.0;
}
// le fond sombre d'une lumière : sans lui elle disparaît à midi (journal Passe VX13, la leçon des marques)
void under(vec3 d, float a) { paint(mix(uDeep, uInk, 0.55), (1.0 - smoothstep(-0.003, 0.010, d.x)) * a); }
// un arc couché au sol : sa moitié proche devant le combattant, sa moitié lointaine derrière lui
void floorRing(vec2 p, vec2 c, vec2 r, float half_, float w, float k) {
  for (int j = 0; j < 2 + uZero; j++) {
    if (j == 0 ? !inFront() : !behind()) continue;
    float at = j == 0 ? -1.5707963 : 1.5707963;
    under(bow(p, c - vec2(0.0, 0.007), r, at, half_, w * 1.5), min(k, 1.0) * (j == 0 ? 0.55 : 0.35));
    shine(bow(p, c, r, at, half_, w), w, j == 0 ? k : k * 0.7);
  }
}
`;

/** the duel's clocks: `uCome` follows the pose that is leaving, whatever the duel's speed (guards.ts) */
export const HOLD_LIVE = /* glsl */ `
uniform float uCome, uAge, uLeft, uHit, uEnd, uWarn;
void clocks(float t) { gAge = uAge; gLeft = uLeft; gHit = uHit; gEnd = uEnd; moments(uCome, uWarn); }
`;

const START = /* glsl */ `
  stand(t, p, px);
  clocks(t);
  if (gOn <= 0.0 && gFlare <= 0.0) return;
  float ground = gG + 0.015;
`;

export interface HoldDef {
  /** the rectangle of the guard's square it draws on, in the frame: left, right, bottom, top */
  box: [number, number, number, number];
  /** whether some of it passes behind the body (a second square the body hides) */
  back: boolean;
  glsl: string;
}

export const HOLDS: Record<GuardShape, HoldDef> = {
  // Rempart : le bord de la coque qui reçoit, quatre alvéoles qui s'allument une à une ; au coup, tout le treillis s'embrase autour du point reçu
  rempart: { box: [-0.64, 0.52, -0.66, 0.66], back: true, glsl: /* glsl */ `
vec3 hexCell(vec2 q) {
  vec2 s = vec2(1.7320508, 1.0);
  vec2 a = mod(q, s) - 0.5 * s, b = mod(q - 0.5 * s, s) - 0.5 * s;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 ag = abs(g);
  return vec3(0.5 - max(ag.y, ag.x * 0.8660254 + ag.y * 0.5), q - g);
}
void drawFx(vec2 p, float t, int L, float px) {${START}
  vec2 c = vec2(-0.07, gG + 0.52 * gH), R = vec2(0.37, 0.57);
  floorRing(p, vec2(c.x, ground), vec2(0.40, 0.07), 1.35, 0.009, 0.65 * gOn + 1.1 * gFlare);
  if (!inFront()) return;
  vec2 q = (p - c) / R;
  float r2 = dot(q, q);
  if (r2 >= 1.0) return;
  float z = sqrt(max(1.0 - r2, 0.0));
  float cell = 0.112, bulge = 1.75 / (0.75 + z);
  vec3 h = hexCell((p - c) * bulge / cell);
  float d = h.x * cell / bulge, w = max(0.0052, px * 1.1);
  float line = exp(-d * d / (w * w)), inside = smoothstep(0.0, 0.012, d);
  // les alvéoles du bord qui reçoit (à gauche), pas celles du visage : une seule brille à la fois, qui monte
  float rim = smoothstep(0.52, 0.80, r2) * smoothstep(0.05, -0.45, q.x) * (1.0 - smoothstep(0.35, 0.62, q.y));
  float rnd = hash21(floor(h.yz * vec2(1.1547, 2.0) + 0.5) + 17.0);
  float turn = uFew > 0.5 ? 0.0 : pow(max(sin(gAge * 2.1 - h.z * cell * 9.0 + rnd * 1.7), 0.0), 8.0);
  float fall = step(0.02 + 0.2 * rnd, gFall);                                  // à la fin, les alvéoles s'éteignent une à une
  float k = gOn * rim * (1.0 - fall);
  glow(gBody, line * k * (0.62 + 1.1 * turn), 0.45);
  glow(mix(uDeep, gBody, 0.5), inside * k * (0.07 + 0.22 * turn), 0.35);
  // le coup encaissé : le treillis autour du point reçu, une onde qui s'en écarte
  float away = length(p - vec2(c.x - 0.30, gG + 0.55 * gH));
  float ring = (away - 0.05 - gHit * 1.5) / 0.09;                              // un carré écrit en produit : la base peut être négative
  float wave = exp(-ring * ring) + 0.8 * (1.0 - smoothstep(0.04, 0.20, away));
  float edge = 1.0 - smoothstep(0.9, 1.0, r2);
  glow(uHot, line * wave * gFlare * 2.2 * edge, 0.35);
  glow(gBody, inside * wave * gFlare * 0.55 * edge, 0.30);
}` },

  // Peau de fer : le corps reste d'acier (la teinte, `holdTint`), un reflet qui le descend, un cercle d'acier clouté sous les pieds ; au coup, les sept lames
  // claquent. (Des lames qui restaient sur le corps flottaient au-dessus de lui quand il s'accroupit : leurs hauteurs sont fixes.)
  fer: { box: [-0.48, 0.46, -0.66, 0.48], back: true, glsl: /* glsl */ `
const vec4 PLATE[7] = vec4[7](vec4(-0.110, 0.230, 0.060, 0.052), vec4(0.095, 0.245, 0.054, 0.048), vec4(-0.030, 0.435, 0.150, 0.055),
  vec4(-0.032, 0.540, 0.150, 0.060), vec4(-0.036, 0.645, 0.160, 0.070), vec4(-0.135, 0.755, 0.092, 0.070), vec4(0.100, 0.750, 0.084, 0.064));
const vec3 SET[7] = vec3[7](vec3(1.05, 0.12, 0.0095), vec3(1.05, -0.20, 0.0090), vec3(0.95, 0.04, 0.0100),
  vec3(0.90, 0.00, 0.0100), vec3(0.85, -0.06, 0.0115), vec3(1.20, 0.38, 0.0130), vec3(1.20, -0.45, 0.0120));
void drawFx(vec2 p, float t, int L, float px) {${START}
  floorRing(p, vec2(-0.01, ground), vec2(0.31, 0.055), 1.45, 0.012, 0.85 * gOn + 1.0 * gFlare);
  if (!inFront()) return;
  // les clous : cinq têtes sur l'arc proche, qui s'allument l'une après l'autre
  for (int i = 0; i < 5 + uZero; i++) {
    float f = float(i), a = -2.70 + 0.55 * f;
    vec2 at = vec2(-0.01, ground) + vec2(0.31 * cos(a), 0.055 * sin(a)) + vec2(0.0, 0.018 - 0.05 * gFall);
    float turn = uFew > 0.5 ? 0.0 : pow(max(sin(gAge * 2.6 - f * 1.1), 0.0), 8.0);
    float k = (0.85 + 0.9 * turn) * gOn + 1.3 * gFlare;
    under(lens(p, at - vec2(0.0, 0.034), at + vec2(0.0, 0.030), 0.019), 0.65 * min(k, 1.0));
    shine(lens(p, at - vec2(0.0, 0.026), at + vec2(0.0, 0.024), 0.011), 0.011, k);
  }
  for (int i = 0; i < 7 + uZero; i++) {
    float k = 1.5 * gFlare;                                                    // les lames ne reviennent qu'au coup
    if (k <= 0.0) continue;
    float w = SET[i].z;
    vec2 q = rot(p - vec2(PLATE[i].x, gG + PLATE[i].y * gH - 0.35 * gFall * gFall), SET[i].y + (i == 5 ? 1.6 : -1.6) * gFall);
    if (abs(q.x) > PLATE[i].z + 0.08 || abs(q.y) > PLATE[i].w + 0.08) continue;
    vec2 cc = vec2(0.0, -PLATE[i].w);
    under(bow(q, cc - vec2(0.0, 0.015), PLATE[i].zw, 1.5707963, SET[i].x, w * 1.2), 0.5 * min(k, 1.0));
    shine(bow(q, cc, PLATE[i].zw, 1.5707963, SET[i].x, w), w, k);
  }
  // un reflet qui descend le corps toutes les trois secondes
  vec2 mid = vec2(-0.02, gG + 0.40 * gH);                                      // le reflet reste bas : il ne flotte pas au-dessus d'un corps accroupi
  float body = 1.0 - smoothstep(0.55, 1.05, length((p - mid) / vec2(0.17, 0.32)));
  float s = dot(p - mid, vec2(0.55, 0.835)) - mix(0.55, -0.55, sat(fract(gAge / 2.4) * 2.6));
  glow(uHot, exp(-s * s / 0.0006) * body * 0.60 * gOn * (1.0 - uFew), 0.20);
}` },

  // Garde de riposte (3 s) : la lame qui attend, mince, sa pointe qui bat ; au coup paré, le croissant flambe
  riposte: { box: [-0.70, 0.66, -0.66, 0.66], back: false, glsl: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${START}
  vec2 c = vec2(0.03, gG + 0.46 * gH), r = vec2(0.37, 0.44);
  if (!inFront()) return;
  float k = 0.55 * gOn + 1.3 * gFlare;
  shine(arcBlade(p, c - vec2(0.06 * gFlare, 0.0), r, 4.20 - 1.6 * gFall, 2.12 + 0.9 * gFall, 0.022 + 0.018 * gFlare), 0.022 + 0.018 * gFlare, k);
  vec2 tip = c + r * vec2(cos(2.12), sin(2.12));
  float beat = uFew > 0.5 ? 0.4 : pow(max(sin(gAge * 7.0), 0.0), 6.0);
  shine(glint(p, tip, 0.07 + 0.06 * beat + 0.12 * gFlare, 0.010, 0.28), 0.010, (0.7 + 0.8 * beat) * gOn + 1.6 * gFlare);
  // l'appui au sol, du pied arrière vers l'avant
  shine(blade(p, vec2(0.16, gG + 0.012), vec2(-0.39, gG + 0.012), 0.007), 0.007, 0.65 * gOn + gFlare);
}` },

  // Arc-boutement : les fentes sous les pieds restent, comme des braises ; un seul chevron devant la poitrine ; au coup, il recule et les fentes flambent
  appui: { box: [-0.68, 0.48, -0.64, 0.38], back: false, glsl: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${START}
  if (!inFront()) return;
  float push = gFlare * (1.0 - uFew);
  float y = gG + 0.48 * gH;
  vec2 apex = vec2(-0.44 + 0.07 * push, y);
  float shut = smoothstep(0.0, 0.3, gFall);
  vec2 up = mix(apex + vec2(0.18, 0.20), apex, shut), low = mix(apex + vec2(0.17, -0.20), apex, shut);
  float k = 0.92 * gOn + 1.5 * gFlare;
  if (k > 0.0) {
    float dessous = min(taper(p, up, apex, 0.0, 0.044), taper(p, low, apex, 0.0, 0.044));
    paint(mix(uDeep, uInk, 0.35), (1.0 - smoothstep(-0.004, 0.012, dessous)) * 0.35 * min(k, 1.0));
    for (int i = 0; i < 2 + uZero; i++) shine(blade(p, i == 0 ? up : low, apex, 0.029), 0.029, k);
  }
  float g = gG + 0.012;
  float ember = (0.78 + (uFew > 0.5 ? 0.0 : 0.22 * sin(gAge * 3.1))) * gOn + 1.4 * gFlare;
  for (int i = 0; i < 3 + uZero; i++) {
    vec4 a_ = i == 0 ? vec4(-0.14, 0.0, -0.26, 0.022) : i == 1 ? vec4(-0.12, -0.01, -0.20, -0.045) : vec4(0.12, 0.0, 0.22, -0.030);
    vec2 b_ = i == 0 ? vec2(-0.41, -0.030) : i == 1 ? vec2(-0.30, -0.052) : vec2(0.34, -0.012);
    under(blade(p, vec2(a_.z, g + a_.w - 0.006), vec2(a_.x, g + a_.y - 0.006), 0.017), 0.5 * min(ember, 1.0));
    shine(blade(p, vec2(a_.z, g + a_.w), vec2(a_.x, g + a_.y), 0.011), 0.011, ember);
    shine(blade(p, vec2(b_.x, g + b_.y), vec2(a_.z, g + a_.w), 0.008), 0.008, ember * 0.85);
  }
}` },

  // Égide : la couronne seule au-dessus de la tête, trois dents de soleil ; un cercle au sol ; au coup, le soleil entier revient dans le dos
  egide: { box: [-0.78, 0.86, -0.72, 0.90], back: true, glsl: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${START}
  float bob = uFew > 0.5 ? 0.0 : 0.012 * sin(gAge * 1.9);
  vec2 crown = vec2(0.0, gG + 1.13 * gH + bob + 0.5 * gFall);
  floorRing(p, vec2(0.0, ground), vec2(0.31, 0.06), 1.15, 0.008, 0.5 * gOn + gFlare);
  if (inFront()) {
    float k = 0.95 * gOn + 1.2 * gFlare;
    under(bow(p, crown - vec2(0.0, 0.008), vec2(0.15, 0.040), -1.5707963, 1.75, 0.020), 0.65 * min(k, 1.0));
    shine(bow(p, crown, vec2(0.15, 0.040), -1.5707963, 1.75, 0.012), 0.012, k);
    for (int i = 0; i < 3 + uZero; i++) {
      float x = -0.085 + 0.085 * float(i), len = i == 1 ? 0.095 : 0.062;
      vec2 base = crown + vec2(x, i == 1 ? -0.030 : -0.018);
      under(blade(p, base + vec2(x * 0.35, len), base, 0.022), 0.6 * min(k, 1.0));
      shine(blade(p, base + vec2(x * 0.35, len), base, 0.014), 0.014, k);
    }
  }
  if (behind() && gFlare > 0.01) {
    vec2 c = vec2(0.045, gG + 0.63 * gH);
    for (int i = 0; i < 13 + uZero; i++) {
      float f = float(i);
      float a = f * TAU / 13.0 + 0.22 * (hash11(f + 9.0) - 0.5);
      float len = mod(f, 3.0) < 0.5 ? 0.22 : 0.09 + 0.08 * hash11(f * 3.0);
      vec2 dir = vec2(cos(a), sin(a)), base = c + dir * 0.425;
      float w = len > 0.18 ? 0.026 : 0.017;
      shine(blade(p, base + dir * len, base, w), w, 1.2 * gFlare);
    }
    glow(mix(uDeep, gBody, 0.40), (1.0 - smoothstep(0.24, 0.405, length(p - c))) * 0.45 * gFlare * gEdge, 0.45);
  }
}` },

  // Porte de Fer : les pointes de la herse restent plantées devant, avec le bas des barreaux ; au coup, la grille entière réapparaît
  porte: { box: [-0.74, 0.02, -0.64, 0.72], back: false, glsl: /* glsl */ `
float barX(float f) { return -0.535 + 0.090 * f; }
float barTop(float f) { return gG + gH * (1.04 + 0.18 * sin((f + 0.5) / 5.0 * 3.14159265)); }
void drawFx(vec2 p, float t, int L, float px) {${START}
  if (!inFront()) return;
  float sink = 0.30 * smoothstep(0.0, 0.35, gFall);
  for (int i = 0; i < 5 + uZero; i++) {
    float f = float(i), x = barX(f);
    float high = mix(gG + gH * (0.17 + 0.05 * sin(f * 1.9 + 1.0)), barTop(f), min(gFlare * 1.6, 1.0)) - sink;
    float k = 0.85 * gOn + 1.4 * gFlare;
    vec2 top = vec2(x, high), foot_ = vec2(x, gG + 0.012);
    if (high > gG + 0.03 && k > 0.0) {
      paint(mix(uDeep, uInk, 0.3), (1.0 - smoothstep(-0.003, 0.008, taper(p, top, foot_, 0.004, 0.015))) * 0.45 * min(k, 1.0));
      shine(blade(p, foot_, top, 0.012), 0.012, k);
    }
  }
  // la traverse du bas reste ; les deux autres ne reviennent qu'au coup
  for (int j = 0; j < 3 + uZero; j++) {
    float k = (j == 0 ? 0.6 * gOn : 0.0) + 1.1 * gFlare;
    if (k <= 0.0) continue;
    float y = gG + gH * (j == 0 ? 0.10 : 0.24 + 0.36 * float(j)) - sink;
    if (y > gG) shine(lens(p, vec2(-0.580, y - 0.004), vec2(-0.130, y + 0.006), 0.010), 0.010, k);
  }
  shine(bow(p, vec2(-0.355, gG + 0.012), vec2(0.28, 0.045), -1.5707963, 1.3, 0.008), 0.008, 0.55 * gOn + gFlare);
}` },

  // Peau d'ours : la crête de mèches reste sur les épaules, courte, qui respire ; trois griffures au sol ; au coup, la fourrure se hérisse d'un coup
  ours: { box: [-0.76, 1.00, -0.64, 1.00], back: true, glsl: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${START}
  float breathe = uFew > 0.5 ? 0.0 : 0.10 * sin(gAge * 2.4);
  float lie = smoothstep(0.0, 0.35, gFall);
  vec2 m = vec2(0.050, gG + 0.68 * gH);
  if (behind()) {
    for (int i = 0; i < 9 + uZero; i++) {
      float f = float(i), s = 0.22 + 0.62 * f / 8.0;
      float th = mix(-0.55, 3.30, s);
      vec2 base = m + vec2(0.300, 0.305) * vec2(cos(th), sin(th));
      float len = (0.135 + 0.085 * hash11(f * 3.0 + 1.0)) * (1.0 + breathe + 0.8 * gFlare);
      if (length(p - base) > len * 1.5 + 0.08) continue;
      vec2 dir = vec2(cos(th), sin(th)) + vec2(0.55, -0.30);
      dir /= max(length(dir), 0.001);
      dir = rot(dir, -0.9 * lie * (th < 1.57 ? 1.0 : -1.0));
      vec2 tip = base + dir * len;
      float k = 0.80 * gOn + 1.3 * gFlare;
      if (k <= 0.0) continue;
      paint(mix(uDeep, uInk, 0.25), (1.0 - smoothstep(-0.004, 0.009, needle(p, tip, base, 0.036))) * 0.55 * min(k, 1.0));
      shine(blade(p, tip, base, 0.027), 0.027, k);
    }
  }
  if (inFront()) {
    for (int i = 0; i < 3 + uZero; i++) {
      float f = float(i);
      vec2 a = vec2(-0.20 - 0.075 * f, gG + 0.034 - 0.006 * f), b = a + vec2(-0.055, -0.055);
      shine(blade(p, b, a, 0.0085), 0.0085, 0.6 * gOn + 1.2 * gFlare);
    }
  }
}` },

  // Pas de côté : une silhouette pâle reste un pas derrière ; au coup esquivé, les trois reviennent
  ecart: { box: [-0.54, 0.88, -0.54, 0.68], back: true, glsl: ECART_HOLD(START) },

  // Garde d'épines : un cercle de ronces aux pieds, trois épines à chaque épaule ; au coup, toutes jaillissent
  ronces: { box: [-0.70, 0.64, -0.58, 0.52], back: true, glsl: RONCES_HOLD(START) },
};

/** what Iron Skin leaves on the body while it holds: far milder than its pose's; `on` 0..1 how much it holds, `flare` the blow it takes */
export function holdTint(shape: GuardShape, on: number, flare: number): [number, number, number] | null {
  if (shape !== 'fer' || (on <= 0 && flare <= 0)) return null;
  const a = Math.min(1, on), steel = (v: number) => 1 + (v - 1) * a + 0.9 * flare;
  return [steel(0.55), steel(0.72), steel(1.14)];
}
