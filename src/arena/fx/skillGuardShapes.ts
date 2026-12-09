/** The two protections that borrowed another's drawing have their own (journal Passe VX25; the operator's words of 09/12/2026: « il faut finaliser et s'assurer que
 *  tout les effets competences combat soient traites »): the GLSL alone, in the guards' frame (guardShapes.ts: the opponent on the LEFT, the floor at `gG`, a fighter
 *  `gH` tall), the pose (1.4 s, `t` 0 to 1) and what stays while it holds (holdShapes.ts' clocks and helpers). Written in French, as the seven before them. */

/** Pas de côté : trois silhouettes de lumière glissent en arrière l'une après l'autre, le pied dessine un arc au sol */
export const ECART = /* glsl */ `
// le fond sombre sous un trait de lumière (la pose n'a pas les aides de la tenue)
void dark(vec3 d, float a) { paint(mix(uDeep, uInk, 0.55), (1.0 - smoothstep(-0.003, 0.010, d.x)) * a); }
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  vec2 c = vec2(-0.03, gG + 0.50 * gH);
  // chaque silhouette : son dos, son devant et sa tête, en trois arcs ; elle part du corps et glisse de côté
  for (int i = 0; i < 9 + uZero; i++) {
    int ghost = i / 3, part = i - 3 * ghost;
    float f = float(ghost);
    float go = L >= 2 ? rise(t, 0.03 + 0.09 * f, 0.30 + 0.09 * f) : 1.0;
    if (go <= 0.0) continue;
    if (ghost == 0 ? !inFront() : !behind()) continue;
    vec2 at = c + vec2((0.16 + 0.17 * f) * go, 0.012 * f);
    float k = keep * (0.95 - 0.24 * f) * sat(go * 3.0);
    float w = 0.017 - 0.003 * f;
    vec3 s = part == 0 ? bow(p, at, vec2(0.17, 0.36), 0.0, 1.15, w)
           : part == 1 ? bow(p, at + vec2(0.07, -0.02), vec2(0.17, 0.34), 3.14159265, 0.85, w * 0.8)
           : bow(p, at + vec2(-0.01, 0.47), vec2(0.11, 0.12), 0.7, 1.5, w * 0.8);
    dark(s, k);
    shine(s, w, k);
  }
  // le pied : un arc au sol, d'avant en arrière
  if (L >= 3 && inFront()) {
    float head = rise(t, 0.04, 0.28);
    if (head > 0.02) shine(arcBlade(p, vec2(0.0, gG + 0.07), vec2(0.46, 0.075), 3.35, 3.35 + 2.75 * head, 0.020), 0.020, keep);
  }
  // le vide laissé : deux traits à plat qui passent devant, sans rien toucher
  if (L >= 4 && inFront()) {
    for (int j = 0; j < 2 + uZero; j++) {
      float age = sat((t - 0.16 - 0.14 * float(j)) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      float y = c.y + (j == 0 ? 0.20 : -0.14);
      float x = mix(-0.86, 0.30, easeOut(age, 1.8));
      shine(blade(p, vec2(x - 0.34 * (1.0 - age), y), vec2(x, y), 0.009), 0.009, 1.0 - age);
    }
  }
  if (L >= 5 && inFront() && uFew < 0.5) {
    float a = exp(-(t - 0.36) * (t - 0.36) / 0.0012);
    shine(glint(p, vec2(0.34, gG + 0.74 * gH), 0.13 * a, 0.009, 0.4), 0.009, a);
  }
}
`;

/** le Pas de côté qui tient : une seule silhouette, pâle, un pas derrière, qui oscille ; l'arc au sol ; au coup (esquivé), les trois reviennent */
export const ECART_HOLD = (start: string): string => /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${start}
  float sway = uFew > 0.5 ? 0.0 : 0.035 * sin(gAge * 3.1);
  vec2 c = vec2(-0.03, gG + 0.50 * gH);
  if (behind()) {
    for (int i = 0; i < 9 + uZero; i++) {
      int ghost = i / 3, part = i - 3 * ghost;
      float f = float(ghost);
      float k = (ghost == 0 ? 0.55 * gOn : 0.0) + gFlare * (1.2 - 0.3 * f);
      if (k <= 0.0) continue;
      vec2 at = c + vec2(0.28 + sway + 0.17 * f * min(gFlare * 2.0, 1.0), 0.012 * f);
      float w = 0.012 - 0.002 * f;
      vec3 s = part == 0 ? bow(p, at, vec2(0.17, 0.36), 0.0, 1.15, w)
             : part == 1 ? bow(p, at + vec2(0.07, -0.02), vec2(0.17, 0.34), 3.14159265, 0.85, w * 0.8)
             : bow(p, at + vec2(-0.01, 0.47), vec2(0.11, 0.12), 0.7, 1.5, w * 0.8);
      under(s, min(k, 1.0));
      shine(s, w, k);
    }
  }
  if (inFront()) shine(arcBlade(p, vec2(0.0, ground + 0.055), vec2(0.46, 0.075), 3.35, 6.10, 0.012), 0.012, 0.6 * gOn + gFlare);
}`;

/** Garde d'épines : une ronce de lumière monte du sol en deux tours autour du corps, et ses épines sortent une à une vers l'extérieur */
export const RONCES = /* glsl */ `
// le fond sombre sous un trait de lumière (la pose n'a pas les aides de la tenue)
void dark(vec3 d, float a) { paint(mix(uDeep, uInk, 0.55), (1.0 - smoothstep(-0.003, 0.010, d.x)) * a); }
vec2 vine(float u) {
  float a = u * 4.2 * 3.14159265 + 2.6;
  float r = 0.36 - 0.06 * u;
  return vec2(-0.03 + cos(a) * r, gG + (0.04 + 0.90 * u) * gH + sin(a) * 0.075);
}
bool farSide(float u) { return sin(u * 4.2 * 3.14159265 + 2.6) > 0.15; }
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  float grow = L >= 2 ? rise(t, 0.02, 0.40) : 1.0;
  vec3 front = vec3(10.0, 0.0, 0.0), back = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 24 + uZero; i++) {
    float u0 = float(i) / 24.0, u1 = float(i + 1) / 24.0;
    if (u0 >= grow) continue;
    vec3 s = lens(p, vine(u0), vine(min(u1, grow)), 0.019);
    s.y = 0.75;
    if (farSide(u0)) back = join(back, s); else front = join(front, s);
  }
  if (inFront() && front.x < 9.0) { dark(front, keep); shine(front, 0.014, keep); }
  if (behind() && back.x < 9.0) { dark(back, keep * 0.7); shine(back, 0.014, keep * 0.65); }
  // les épines : vers l'extérieur, en alternant haut et bas
  if (L >= 3) {
    for (int i = 0; i < 14 + uZero; i++) {
      float f = float(i), u = (f + 0.5) / 14.0;
      float out_ = rise(t, 0.12 + 0.022 * f, 0.22 + 0.022 * f);
      if (out_ <= 0.0) continue;
      bool far_ = farSide(u);
      if (far_ ? !behind() : !inFront()) continue;
      vec2 base = vine(u);
      float side = base.x < -0.03 ? -1.0 : 1.0;
      vec2 d = normalize(vec2(side, mod(f, 2.0) < 0.5 ? 0.75 : -0.45));
      vec2 tip = base + d * (0.14 + 0.06 * hash11(f + 3.0)) * out_;
      tip.y = max(tip.y, gG + 0.015);
      vec3 s = blade(p, tip, base, 0.021);
      dark(s, keep);
      shine(s, 0.018, keep * (far_ ? 0.7 : 1.1));
    }
  }
  if (L >= 5 && inFront() && uFew < 0.5) {
    float a = exp(-(t - 0.48) * (t - 0.48) / 0.0012), b = exp(-(t - 0.62) * (t - 0.62) / 0.0012);
    shine(glint(p, vec2(-0.45, gG + 0.58 * gH), 0.12 * a, 0.009, 0.6), 0.009, a);
    shine(glint(p, vec2(0.34, gG + 0.33 * gH), 0.10 * b, 0.008, -0.4), 0.008, b);
  }
}
`;

/** la Garde d'épines qui tient : un cercle de ronces aux pieds, trois épines à chaque épaule ; au coup, toutes jaillissent */
export const RONCES_HOLD = (start: string): string => /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {${start}
  floorRing(p, vec2(-0.03, ground + 0.005), vec2(0.40, 0.07), 1.45, 0.011, 0.7 * gOn + 1.1 * gFlare);
  // les épines du cercle
  if (inFront()) {
    for (int i = 0; i < 9 + uZero; i++) {
      float f = float(i);
      float a = 3.30 + f * 0.355;
      vec2 base = vec2(-0.03 + cos(a) * 0.40, ground + 0.005 + sin(a) * 0.07);
      float len = (0.085 + 0.05 * mod(f, 2.0)) * (1.0 + 1.5 * gFlare);
      vec2 tip = base + vec2(cos(a) * 0.35, 1.0) * len;
      float k = 0.75 * gOn + 1.3 * gFlare;
      if (k <= 0.0) continue;
      vec3 s = blade(p, tip, base, 0.017);
      under(s, min(k, 1.0));
      shine(s, 0.014, k);
    }
  }
  // celles des épaules, de chaque côté, qui ne sortent en grand qu'au coup
  if (behind()) {
    for (int i = 0; i < 6 + uZero; i++) {
      float f = float(i);
      float side = i < 3 ? -1.0 : 1.0;
      float r = mod(f, 3.0);
      vec2 base = vec2(-0.03 + side * (0.26 - 0.02 * r), gG + (0.46 + 0.15 * r) * gH);
      vec2 d = normalize(vec2(side, 0.15 + 0.4 * r));
      float len = (0.11 + 1.4 * gFlare * 0.14) * (uFew > 0.5 ? 1.0 : 1.0 + 0.08 * sin(gAge * 2.4 + f));
      float k = 0.65 * gOn + 1.3 * gFlare;
      if (k <= 0.0) continue;
      vec3 s = blade(p, base + d * len, base, 0.018);
      under(s, min(k, 1.0));
      shine(s, 0.015, k);
    }
  }
}`;
