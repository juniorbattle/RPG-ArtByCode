/** The six supports that borrowed another's drawing have their own (journal Passe VX25; the operator's words of 09/12/2026: « il faut finaliser et s'assurer que tout les
 *  effets competences combat soient traites »): the GLSL alone, in the frame of supportShapes.ts (the opponent on the LEFT, the floor at `gG`, a fighter `gH` tall),
 *  which registers them with their light and tint. A support is cast in 1.2 s (`t` 0 to 1). Written in French, as the nine before them. */

/** Second souffle : trois longs rubans d'air qui passent au travers et emportent le poids ; ce qui pesait tombe */
export const SOUFFLE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  for (int i = 0; i < 3 + uZero; i++) {
    float f = float(i);
    float t0 = 0.04 + 0.13 * f;
    float head = L >= 2 ? easeOut(sat((t - t0) / 0.34), 2.0) : 1.0;
    float tail = L >= 2 ? pow(sat((t - t0 - 0.16) / 0.38), 1.3) : 0.0;
    if (head - tail <= 0.02 || !inFront()) continue;
    // chaque ruban part devant, en bas, et s'en va derrière, plus haut
    vec2 o = vec2(c.x + 0.02, gG + (0.12 + 0.24 * f) * gH);
    vec2 r = vec2(0.50 + 0.08 * f, 0.20 + 0.04 * f);
    float w = 0.036 - 0.004 * f;
    vec3 s = arcBlade(p, o, r, mix(3.75, 0.55, tail), mix(3.75, 0.55, head), w);
    sInk(s, w, 0.6);
    shine(s, w, 1.0);
  }
  // le poids qui tombe : de petits traits qui se détachent du corps et touchent le sol
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 6 + uZero; i++) {
      float f = float(i);
      float age = sat((t - 0.18 - 0.055 * f) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(c.x + (hash11(f * 3.0 + 1.0) - 0.5) * 0.42, mix(gG + (0.35 + 0.4 * hash11(f + 5.0)) * gH, gG + 0.02, age * age));
      sSpeck(p, at, 0.048, 0.014, 1.0 - age * 0.5);
    }
  }
  // le souffle repris : un éclat à la poitrine, un cercle au sol qui s'ouvre
  if (L >= 4 && inFront()) {
    float in_ = sFlash(t, 0.52, 120.0);
    sStar(p, vec2(c.x - 0.03, gG + 0.66 * gH), 0.20 * in_, 0.010, in_ * 1.2);
    float age = sat((t - 0.50) / 0.40);
    if (age > 0.0 && age < 1.0) {
      float w = 0.014 * (1.0 - age) + 0.002;
      shine(bow(p, vec2(c.x, gG + 0.012), vec2(0.16 + 0.52 * age, 0.045 + 0.05 * age), -1.5707963, 1.45, w), w, 1.0 - age);
    }
  }
}
`;

/** Remède : des feuilles de lumière montent en spirale autour du corps, une croix s'ouvre au coeur, ce qui rongeait s'en va */
export const REMEDE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  // une colonne de lumière derrière le corps : ce qui rend le soin visible de loin
  if (behind()) {
    float up = rise(t, 0.18, 0.46) * sFade(t, 0.60, 0.92);
    float x = (p.x - c.x) / 0.27, y = (p.y - gG) / (1.25 * gH);
    glow(mix(uVif, uHot, 0.25), exp(-x * x * 2.2) * smoothstep(-0.02, 0.10, y) * (1.0 - smoothstep(0.45, 1.0, y)) * up * 0.52, 0.30);
  }
  for (int i = 0; i < 12 + uZero; i++) {
    float f = float(i);
    float age = L >= 2 ? sat((t - 0.03 - 0.035 * f) / 0.48) : (f + 0.5) / 12.0;
    if (age <= 0.0 || age >= 1.0) continue;
    float a = age * 8.5 + f * 0.55;
    bool far_ = sin(a) > 0.0;
    if (far_ ? !behind() : !inFront()) continue;
    float rad = 0.40 - 0.12 * age;
    vec2 at = vec2(c.x + cos(a) * rad, gG + (0.03 + 0.98 * age) * gH + sin(a) * 0.045);
    // une feuille : un petit fuseau couché dans le sens de la montée
    vec2 d = normalize(vec2(-sin(a) * 0.9, 0.55));
    float w = 0.038 * sin(age * 3.14159265);
    if (w > 0.002) {
      vec3 s = lens(p, at - d * 0.105, at + d * 0.105, w);
      sInk(s, w, 0.7);
      shine(s, w, far_ ? 0.6 : 1.0);
    }
  }
  if (L >= 3 && inFront()) {
    float open = rise(t, 0.34, 0.48), k = open * sFade(t, 0.62, 0.86);
    vec2 h = vec2(c.x - 0.02, gG + 0.60 * gH);
    if (k > 0.0) {
      for (int j = 0; j < 2 + uZero; j++) {
        vec2 d = j == 0 ? vec2(0.29, 0.0) : vec2(0.0, 0.31);
        vec3 s = lens(p, h - d * open, h + d * open, 0.062);
        sInk(s, 0.062, k * 0.8);
        shine(s, 0.062, k * 1.15);
      }
    }
    glow(uHot, exp(-dot(p - h, p - h) / 0.034) * sFlash(t, 0.46, 70.0) * 0.75, 0.3);
  }
  // le mal qui sort : des points sombres chassés vers les côtés
  if (L >= 5 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 8; i++) {
      float f = float(i);
      float age = sat((t - 0.42 - 0.02 * f) / 0.34);
      if (age <= 0.0 || age >= 1.0) continue;
      float side = mod(f, 2.0) < 0.5 ? -1.0 : 1.0;
      vec2 at = vec2(c.x + side * (0.16 + 0.34 * easeOut(age, 2.0)), gG + (0.28 + 0.07 * f) * gH + 0.12 * age);
      paint(mix(uDeep, uInk, 0.6), (1.0 - smoothstep(0.018, 0.052, length(p - at))) * (1.0 - age) * 0.85);
    }
  }
}
`;

/** Fureur téméraire : des pointes brisées jaillissent de tout le corps, deux cornes se dressent au-dessus de la tête, le sol craque */
export const FURIE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  float beat = max(sFlash(t, 0.16, 170.0), sFlash(t, 0.46, 130.0));
  for (int i = 0; i < 11 + uZero; i++) {
    float f = float(i);
    float a = -0.45 + f * 0.40;
    vec2 d = vec2(cos(a), sin(a) * 1.35);
    float t0 = 0.04 + 0.012 * mod(f * 5.0, 11.0);
    float grow = L >= 2 ? rise(t, t0, t0 + 0.12) : 1.0;
    float k = sFade(t, 0.56, 0.86) * (0.7 + 0.8 * beat);
    if (grow <= 0.0 || k <= 0.0 || !inFront()) continue;
    float len = (0.16 + 0.17 * hash11(f * 3.0 + 2.0)) * grow * (1.0 + 0.35 * beat);
    vec2 from = c + d * vec2(0.20, 0.26);
    // la pointe est brisée en son milieu
    vec2 n = vec2(-d.y, d.x) * 0.055 * (mod(f, 2.0) < 0.5 ? 1.0 : -1.0);
    vec2 mid = from + d * len * 0.5 + n, tip = from + d * len;
    mid.y = max(mid.y, gG + 0.02); tip.y = max(tip.y, gG + 0.02); from.y = max(from.y, gG + 0.02);
    vec3 s = join(lens(p, from, mid, 0.022), blade(p, tip, mid, 0.017));
    sInk(s, 0.018, k * 0.6);
    shine(s, 0.018, k);
  }
  // les cornes
  if (L >= 3 && inFront()) {
    float g = rise(t, 0.20, 0.38), k = sFade(t, 0.60, 0.84);
    if (g > 0.0) {
      vec2 h = vec2(c.x - 0.02, gG + 0.93 * gH);
      for (int j = 0; j < 2 + uZero; j++) {
        float side = j == 0 ? -1.0 : 1.0;
        vec3 s = arcBlade(p, h + vec2(side * 0.22, 0.02), vec2(0.17, 0.24), j == 0 ? -0.5 : 3.64, j == 0 ? mix(-0.5, 1.15, g) : mix(3.64, 1.99, g), 0.026);
        sInk(s, 0.026, k * 0.7);
        shine(s, 0.026, k * (1.0 + 0.6 * beat));
      }
    }
  }
  // le sol qui craque sous les pieds
  if (L >= 4 && inFront()) {
    float g = rise(t, 0.14, 0.26), k = sFade(t, 0.48, 0.80);
    if (g > 0.0) {
      vec2 o = vec2(c.x, gG + 0.014);
      vec3 s = vec3(10.0, 0.0, 0.0);
      for (int i = 0; i < 4 + uZero; i++) {
        float f = float(i);
        float side = f < 2.0 ? -1.0 : 1.0;
        vec2 e = o + vec2(side * (0.28 + 0.22 * mod(f, 2.0)) * g, (mod(f, 2.0) < 0.5 ? 0.05 : -0.012) * g);
        s = join(s, lens(p, o, e, 0.013));
      }
      shine(s, 0.011, k);
    }
  }
}
`;

/** Ralliement : quatre lumières reviennent de loin en courbe, se rangent en cercle au-dessus de la tête, et le cercle redescend sur le corps */
export const RALLIEMENT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  vec2 crown = vec2(c.x, gG + 1.07 * gH);
  float drop = L >= 2 ? pow(sat((t - 0.52) / 0.30), 1.6) : 0.0;
  vec2 ring = mix(crown, vec2(c.x, gG + 0.08), drop);
  for (int i = 0; i < 4 + uZero; i++) {
    float f = float(i);
    float come = L >= 2 ? easeOut(sat((t - 0.03 - 0.055 * f) / 0.34), 2.2) : 1.0;
    if (come <= 0.0) continue;
    float a = f * 1.5707963 + 0.5 + 3.4 * sat(t - 0.40);
    vec2 slot = ring + vec2(cos(a) * 0.29, sin(a) * 0.085);
    vec2 far_ = vec2(c.x + (mod(f, 2.0) < 0.5 ? -0.86 : 0.78), gG + (f < 2.0 ? 0.16 : 0.82) * gH);
    // le chemin : une courbe qui bombe vers le haut
    vec2 bend = mix(far_, slot, 0.5) + vec2(0.0, 0.34);
    vec2 at = mix(mix(far_, bend, come), mix(bend, slot, come), come);
    float back_ = max(come - 0.16, 0.0);
    vec2 was = mix(mix(far_, bend, back_), mix(bend, slot, back_), back_);
    float k = sFade(t, 0.74, 0.92);
    if (inFront()) {
      if (come < 0.98 && distance(at, was) > 0.02) shine(blade(p, was, at, 0.018), 0.018, 0.9);
      sStar(p, at, 0.085, 0.010, k * 1.1);
    }
  }
  if (L >= 3) {
    float k = rise(t, 0.40, 0.50) * sFade(t, 0.74, 0.92);
    if (k > 0.0) {
      for (int j = 0; j < 2 + uZero; j++) {
        if (j == 0 ? !inFront() : !behind()) continue;
        float w = 0.016;
        vec3 s = bow(p, ring, vec2(0.30, 0.09), j == 0 ? -1.5707963 : 1.5707963, 1.5, w);
        sInk(s, w, k * 0.6);
        shine(s, w, k * (j == 0 ? 1.0 : 0.7));
      }
    }
  }
  if (L >= 4 && inFront()) {
    float land = sFlash(t, 0.82, 200.0);
    sStar(p, vec2(c.x - 0.02, gG + 0.52 * gH), 0.28 * land, 0.013, land * 1.3);
    shine(lens(p, vec2(c.x - 0.36, gG + 0.014), vec2(c.x + 0.34, gG + 0.014), 0.012), 0.012, land);
  }
}
`;

/** Rafale : des coups à vide devant soi, de plus en plus vite ; trois chevrons filent aux pieds vers l'adversaire */
export const RAFALE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  for (int i = 0; i < 10 + uZero; i++) {
    float f = float(i);
    float born = 0.05 + 0.078 * f - 0.0042 * f * f;
    float age = L >= 2 ? (t - born) / 0.17 : (i == 6 ? 0.3 : -1.0);
    if (age <= 0.0 || age >= 1.0 || !inFront()) continue;
    vec2 at = vec2(c.x - 0.38 - 0.22 * hash11(f * 3.0 + 1.0), gG + (0.28 + 0.55 * hash11(f * 7.0 + 2.0)) * gH);
    float a = 3.14159265 + (hash11(f * 5.0 + 3.0) - 0.5) * 1.1;
    vec2 d = vec2(cos(a), sin(a));
    float head = easeOut(age * 2.4, 2.2), tail = sat(age * 1.7 - 0.5);
    if (head - tail <= 0.04) continue;
    vec3 s = blade(p, at + d * (tail * 0.54 - 0.24), at + d * (head * 0.54 - 0.24), 0.037);
    sInk(s, 0.037, 0.7);
    shine(s, 0.037, (1.0 - age * age) * 1.15);
  }
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 3 + uZero; i++) {
      float f = float(i);
      float age = sat((t - 0.24 - 0.11 * f) / 0.36);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 tip = vec2(c.x - 0.16 - 0.52 * easeOut(age, 1.8), gG + 0.10);
      vec3 s = join(blade(p, tip + vec2(0.19, 0.13), tip, 0.032), blade(p, tip + vec2(0.19, -0.13), tip, 0.032));
      sInk(s, 0.032, 0.7 * (1.0 - age));
      shine(s, 0.032, 1.0 - age * age);
    }
  }
  if (L >= 4 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 5; i++) {
      float f = float(i);
      float age = sat((t - 0.10 - 0.09 * f) / 0.26);
      if (age <= 0.0 || age >= 1.0) continue;
      float y = gG + (0.22 + 0.15 * f) * gH;
      float x = c.x + 0.16 + 0.36 * age;
      shine(lens(p, vec2(x, y), vec2(x + 0.30 * (1.0 - age), y), 0.014), 0.014, 1.0 - age);
    }
  }
}
`;

/** Sursis : un grand cercle se referme lentement sur la poitrine, le coeur bat deux fois, un fil fait le tour de la taille */
export const REPIT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  vec2 h = vec2(c.x - 0.02, gG + 0.62 * gH);
  float close = L >= 2 ? sat(t / 0.46) : 0.4;
  float r = mix(0.78, 0.10, close * close * (3.0 - 2.0 * close));
  float k = sat(t / 0.08) * sFade(t, 0.44, 0.52);
  if (k > 0.0) {
    for (int j = 0; j < 3 + uZero; j++) {
      float a0 = float(j) * TAU / 3.0 - 1.6 * t;
      if (j == 1 ? !behind() : !inFront()) continue;
      float w = 0.031;
      vec3 s = bow(p, h, vec2(r), a0, 0.90, w);
      sInk(s, w, k * 0.7);
      shine(s, w, k);
    }
  }
  // les deux battements
  float b1 = sFlash(t, 0.50, 420.0), b2 = sFlash(t, 0.66, 420.0);
  if (L >= 3 && inFront()) {
    glow(uHot, exp(-dot(p - h, p - h) / 0.030) * (b1 + 0.8 * b2) * 1.1, 0.3);
    sStar(p, h, 0.40 * b1 + 0.30 * b2, 0.025, b1 + b2);
    for (int i = 0; i < 2 + uZero; i++) {
      float age = sat((t - (0.50 + 0.16 * float(i))) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      float w = 0.026 * (1.0 - age) + 0.003;
      float rr = 0.14 + 0.48 * easeOut(age, 2.0);
      shine(join(bow(p, h, vec2(rr), 3.14159265, 1.0, w), bow(p, h, vec2(rr), 0.0, 1.0, w)), w, 1.0 - age);
    }
  }
  // le fil autour de la taille, qui se noue
  if (L >= 4) {
    float wind = rise(t, 0.40, 0.72), kf = sFade(t, 0.80, 0.98);
    if (wind > 0.0 && kf > 0.0) {
      vec2 o = vec2(c.x, gG + 0.42 * gH);
      float a1 = -1.5707963 + wind * TAU;
      for (int j = 0; j < 2 + uZero; j++) {
        bool far_ = j == 1;
        if (far_ ? !behind() : !inFront()) continue;
        float from = far_ ? 0.0 : -1.5707963;
        float lo = far_ ? 0.0 : 3.14159265;
        float end_ = far_ ? min(a1, 3.14159265) : a1;
        float w = 0.020;
        if (!far_) {
          if (a1 > -1.55) shine(arcBlade(p, o, vec2(0.28, 0.075), -1.5707963, min(a1, 0.0), w), w, kf);
          if (a1 > lo + 0.02) shine(arcBlade(p, o, vec2(0.28, 0.075), lo, min(a1, 4.7123890), w), w, kf);
        } else if (end_ > from + 0.02) shine(arcBlade(p, o, vec2(0.28, 0.075), from, end_, w), w, kf * 0.65);
      }
    }
  }
}
`;
