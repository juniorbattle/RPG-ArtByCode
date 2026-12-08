// Ce qu'on voit PENDANT qu'une protection tient (essai, journal Passe VX17) : rien dans le jeu. La commande du responsable : « Oui, un essai », à la suite
// des sept protections (Passe VX16), dont le dessin ne dit que la pose (1,4 s) alors qu'elle tient 3 à 21 s.
//
// CE QUE LE DUEL A DIT AVANT DE DESSINER (mesuré) : une protection tient 13 à 21 s (la Garde de riposte 3 s, le Pas de côté 6 s), encaisse 3 à 8 coups,
// et un combattant en porte une environ un tiers du temps. La marque reste donc sous les yeux : elle doit être petite, ne rien mettre sur le visage,
// et vivre surtout quand elle encaisse.
// LA RÈGLE, la même pour les sept : (1) il reste UN reste de la pose, au sol et sur le corps ; (2) au coup encaissé, la structure se rallume un
// instant ; (3) dans ses deux dernières secondes elle clignote ; (4) elle tombe en 0,35 s.
//
// Le repère et les aides sont ceux des poses du jeu (src/arena/fx/guardShapes.ts) : un carré posé sur celui qui se garde, l'adversaire à GAUCHE.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { GUARDS, GUARD_BODY, GUARD_FRAME } from '../../src/arena/fx/guardShapes.ts';

/** les horloges de la tenue : le duel les donne (uLive 1) ; au banc, six secondes écrites d'avance (deux coups encaissés, l'alerte, la chute) */
export const TENUE_HEAD = /* glsl */ `
uniform float uLive;
uniform float uAge, uLeft, uHit, uEnd;   // s depuis la pose, s qui restent, s depuis le dernier coup encaissé, s depuis la fin (négatif tant qu'elle tient)
uniform float uBody;                     // 1 : au sol et sur le corps ; 0 : au sol seulement (la variante discrète)
uniform float uWarn;                     // ses dernières secondes, qui clignotent (2 s ; moins pour une garde brève)
float gAge, gLeft, gHit, gEnd, gOn, gFlare, gFall;
void clocks(float t) {
  if (uLive > 0.5) { gAge = uAge; gLeft = uLeft; gHit = uHit; gEnd = uEnd; }
  else { float s = t * 6.0; gAge = 1.0 + s; gLeft = 5.4 - s; gHit = s > 3.0 ? s - 3.0 : s > 1.7 ? s - 1.7 : 99.0; gEnd = s - 5.4; }
  float come = smoothstep(0.95, 1.45, gAge);                                   // elle prend le relais de la pose qui s'en va
  float breath = 1.0 + 0.12 * sin(gAge * 2.4) * (1.0 - uFew);
  float warn = gLeft < (uLive > 0.5 ? uWarn : 2.0) && gEnd < 0.0 ? (uFew > 0.5 ? 0.55 : mix(0.28, 1.0, step(0.45, fract(gLeft * 1.7)))) : 1.0;
  gFall = max(gEnd, 0.0);
  gOn = come * breath * warn * (1.0 - smoothstep(0.0, 0.35, gFall));
  gFlare = gHit < 0.6 ? exp(-gHit * 7.5) * (uFew > 0.5 ? 0.55 : 1.0) * (1.0 - smoothstep(0.0, 0.2, gFall)) : 0.0;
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

const DEBUT = /* glsl */ `
  stand(t, p, px);
  clocks(t);
  if (gOn <= 0.0 && gFlare <= 0.0) return;
  float ground = gG + 0.015;
  float body_ = uLive > 0.5 ? uBody : 1.0;
`;

export const TENUE = {
  // Rempart : le bord de la coque qui reçoit, quatre alvéoles qui s'allument une à une ; au coup, tout le treillis s'embrase autour du point reçu
  rempart: /* glsl */ `
vec3 hexCell(vec2 q) {
  vec2 s = vec2(1.7320508, 1.0);
  vec2 a = mod(q, s) - 0.5 * s, b = mod(q - 0.5 * s, s) - 0.5 * s;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 ag = abs(g);
  return vec3(0.5 - max(ag.y, ag.x * 0.8660254 + ag.y * 0.5), q - g);
}
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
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
  float k = gOn * rim * body_ * (1.0 - fall);
  glow(gBody, line * k * (0.62 + 1.1 * turn), 0.45);
  glow(mix(uDeep, gBody, 0.5), inside * k * (0.07 + 0.22 * turn), 0.35);
  // le coup encaissé : le treillis autour du point reçu, une onde qui s'en écarte
  float away = length(p - vec2(c.x - 0.30, gG + 0.55 * gH));
  float wave = exp(-pow((away - 0.05 - gHit * 1.5) / 0.09, 2.0)) + 0.8 * (1.0 - smoothstep(0.04, 0.20, away));
  float edge = 1.0 - smoothstep(0.9, 1.0, r2);
  glow(uHot, line * wave * gFlare * 2.2 * edge, 0.35);
  glow(gBody, inside * wave * gFlare * 0.55 * edge, 0.30);
}`,

  // Peau de fer : le corps reste d'acier (la teinte, posée par la page), un reflet qui le descend, un cercle d'acier clouté sous les pieds ; au coup, les
  // sept lames claquent. (Des lames qui restaient sur le corps flottaient au-dessus de lui quand il s'accroupit : leurs hauteurs sont fixes.)
  fer: /* glsl */ `
const vec4 PLATE[7] = vec4[7](vec4(-0.110, 0.230, 0.060, 0.052), vec4(0.095, 0.245, 0.054, 0.048), vec4(-0.030, 0.435, 0.150, 0.055),
  vec4(-0.032, 0.540, 0.150, 0.060), vec4(-0.036, 0.645, 0.160, 0.070), vec4(-0.135, 0.755, 0.092, 0.070), vec4(0.100, 0.750, 0.084, 0.064));
const vec3 SET[7] = vec3[7](vec3(1.05, 0.12, 0.0095), vec3(1.05, -0.20, 0.0090), vec3(0.95, 0.04, 0.0100),
  vec3(0.90, 0.00, 0.0100), vec3(0.85, -0.06, 0.0115), vec3(1.20, 0.38, 0.0130), vec3(1.20, -0.45, 0.0120));
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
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
  glow(uHot, exp(-s * s / 0.0006) * body * 0.60 * gOn * body_ * (1.0 - uFew), 0.20);
}`,

  // Garde de riposte (3 s) : la lame qui attend, mince, sa pointe qui bat ; au coup paré, le croissant flambe
  riposte: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
  vec2 c = vec2(0.03, gG + 0.46 * gH), r = vec2(0.37, 0.44);
  if (!inFront()) return;
  float k = 0.55 * gOn * body_ + 1.3 * gFlare;
  shine(arcBlade(p, c - vec2(0.06 * gFlare, 0.0), r, 4.20 - 1.6 * gFall, 2.12 + 0.9 * gFall, 0.022 + 0.018 * gFlare), 0.022 + 0.018 * gFlare, k);
  vec2 tip = c + r * vec2(cos(2.12), sin(2.12));
  float beat = uFew > 0.5 ? 0.4 : pow(max(sin(gAge * 7.0), 0.0), 6.0);
  shine(glint(p, tip, 0.07 + 0.06 * beat + 0.12 * gFlare, 0.010, 0.28), 0.010, (0.7 + 0.8 * beat) * gOn + 1.6 * gFlare);
  // l'appui au sol, du pied arrière vers l'avant
  shine(blade(p, vec2(0.16, gG + 0.012), vec2(-0.39, gG + 0.012), 0.007), 0.007, 0.65 * gOn + gFlare);
}`,

  // Arc-boutement : les fentes sous les pieds restent, comme des braises ; un seul chevron devant la poitrine ; au coup, il recule et les fentes flambent
  appui: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
  if (!inFront()) return;
  float push = gFlare * (1.0 - uFew);
  float y = gG + 0.48 * gH;
  vec2 apex = vec2(-0.44 + 0.07 * push, y);
  float shut = smoothstep(0.0, 0.3, gFall);
  vec2 up = mix(apex + vec2(0.18, 0.20), apex, shut), low = mix(apex + vec2(0.17, -0.20), apex, shut);
  float k = 0.92 * gOn * body_ + 1.5 * gFlare;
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
}`,

  // Égide : la couronne seule au-dessus de la tête, trois dents de soleil ; un cercle au sol ; au coup, le soleil entier revient dans le dos
  egide: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
  float bob = uFew > 0.5 ? 0.0 : 0.012 * sin(gAge * 1.9);
  vec2 crown = vec2(0.0, gG + 1.13 * gH + bob + 0.5 * gFall);
  floorRing(p, vec2(0.0, ground), vec2(0.31, 0.06), 1.15, 0.008, 0.5 * gOn + gFlare);
  if (inFront()) {
    float k = (0.95 * body_) * gOn + 1.2 * gFlare;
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
    for (int i = 0; i < 13; i++) {
      float f = float(i);
      float a = f * TAU / 13.0 + 0.22 * (hash11(f + 9.0) - 0.5);
      float len = mod(f, 3.0) < 0.5 ? 0.22 : 0.09 + 0.08 * hash11(f * 3.0);
      vec2 dir = vec2(cos(a), sin(a)), base = c + dir * 0.425;
      float w = len > 0.18 ? 0.026 : 0.017;
      shine(blade(p, base + dir * len, base, w), w, 1.2 * gFlare);
    }
    glow(mix(uDeep, gBody, 0.40), (1.0 - smoothstep(0.24, 0.405, length(p - c))) * 0.45 * gFlare * gEdge, 0.45);
  }
}`,

  // Porte de Fer : les pointes de la herse restent plantées devant, avec le bas des barreaux ; au coup, la grille entière réapparaît
  porte: /* glsl */ `
float barX(float f) { return -0.535 + 0.090 * f; }
float barTop(float f) { return gG + gH * (1.04 + 0.18 * sin((f + 0.5) / 5.0 * 3.14159265)); }
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
  if (!inFront()) return;
  float sink = 0.30 * smoothstep(0.0, 0.35, gFall);
  for (int i = 0; i < 5; i++) {
    float f = float(i), x = barX(f);
    float high = mix(gG + gH * (0.17 + 0.05 * sin(f * 1.9 + 1.0)), barTop(f), min(gFlare * 1.6, 1.0)) - sink;
    float k = 0.85 * gOn * body_ + 1.4 * gFlare;
    if (k <= 0.0) k = 0.0;
    vec2 top = vec2(x, high), foot_ = vec2(x, gG + 0.012);
    if (high > gG + 0.03 && k > 0.0) {
      paint(mix(uDeep, uInk, 0.3), (1.0 - smoothstep(-0.003, 0.008, taper(p, top, foot_, 0.004, 0.015))) * 0.45 * min(k, 1.0));
      shine(blade(p, foot_, top, 0.012), 0.012, k);
    }
  }
  // la traverse du bas reste ; les deux autres ne reviennent qu'au coup
  for (int j = 0; j < 3 + uZero; j++) {
    float k = (j == 0 ? 0.6 * gOn * body_ : 0.0) + 1.1 * gFlare;
    if (k <= 0.0) continue;
    float y = gG + gH * (j == 0 ? 0.10 : 0.24 + 0.36 * float(j)) - sink;
    if (y > gG) shine(lens(p, vec2(-0.580, y - 0.004), vec2(-0.130, y + 0.006), 0.010), 0.010, k);
  }
  shine(bow(p, vec2(-0.355, gG + 0.012), vec2(0.28, 0.045), -1.5707963, 1.3, 0.008), 0.008, 0.55 * gOn + gFlare);
}`,

  // Peau d'ours : la crête de mèches reste sur les épaules, courte, qui respire ; trois griffures au sol ; au coup, la fourrure se hérisse d'un coup
  ours: /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${DEBUT}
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
      float k = 0.80 * gOn * body_ + 1.3 * gFlare;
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
}`,
};

/** la teinte que la Peau de fer laisse sur le corps pendant qu'elle tient : bien plus douce que celle de la pose */
export function teinte(shape, on, flare) {
  if (shape !== 'fer') return null;
  const a = Math.min(1, on), steel = (v) => 1 + (v - 1) * a + 0.9 * flare;
  return [steel(0.55), steel(0.72), steel(1.14)];
}

// ---- au banc : six secondes écrites d'avance
export const DURATION = 6;
export const LAYERS = ['La tenue', '', '', '', '', '', '', 'Tout'];
export const STAGE = { on: 'ren', y: GUARD_FRAME.y, z: 0.4, size: GUARD_FRAME.size, depth: true, key: 0.2, focus: [-0.18, -0.05], moments: [0.2, 0.29, 0.88] };

export function enBanc(shape) {
  const def = GUARDS[shape];
  return {
    PALETTE: { ...def.colours, ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b },
    GLSL: ECLAT_STYLE + GUARD_BODY + TENUE_HEAD + TENUE[shape],
    react: (t) => {
      const s = t * 6, hit = s > 3 ? s - 3 : s > 1.7 ? s - 1.7 : 99, flare = hit < 0.6 ? Math.exp(-hit * 7.5) : 0;
      const on = Math.max(0, 1 - Math.max(0, s - 5.4) / 0.35), tint = teinte(shape, on, flare);
      const [x, y, r, g, b] = def.react(0.4, false).light;
      return { lights: [[x, y, r, g, b, 5 * flare, 6]], ...(tint ? { tint: { ren: tint } } : {}) };
    },
  };
}
