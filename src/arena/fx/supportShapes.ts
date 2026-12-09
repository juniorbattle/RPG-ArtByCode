/** The nine supports as the duel draws them (journal Passe VX23, the operator's « Oui, mets-les » on the trial of journal Passe VX22): « L'éclat »'s light style and one
 *  structure a support, laid on the one who supports himself as the seven guards are (guardShapes.ts' frame: the opponent on the LEFT, a fighter 1.95 units tall, the
 *  floor at p.y = uGround; the half of a drawing the body hides goes behind it, the rest before it, journal Passe VX15). Pure data, read by the game (supports.ts), by the
 *  recipes and by the bench (art-lab/vfx/soutiens.mjs): the GLSL of the body's landmarks, then each support's own drawing, written in French as the bench it comes
 *  from. Before it the nine shared one shape in their casters' colours (`BOOST`, fxRecipes.ts), which the harmful states keep (`STATE_RECIPES`). */
import { FX_PALETTES, type FxElement } from './fxPalettes';
import type { GuardColours, GuardReact } from './guardShapes';
import { FURIE, RAFALE, RALLIEMENT, REMEDE, REPIT, SOUFFLE } from './skillSupportShapes';

/** how long (s) a support is being drawn: the cast only, a support itself lasts 5 to 13 s */
export const SUPPORT_SECONDS = 1.2;

export type SupportShape = 'ferveur' | 'cri' | 'concentration' | 'determination' | 'tempo' | 'couleurs' | 'veillee' | 'cran' | 'rugissement' | 'souffle' | 'remede' | 'furie' | 'ralliement' | 'rafale' | 'repit';

/** the support that draws each skill; a skill that borrows a support's look (looksOf) takes its drawing with it */
export const SUPPORT_OF: Record<string, SupportShape> = { s1: 'ferveur', k_cry: 'cri', k_focus: 'concentration', m_resolve: 'determination', m_tempo: 'tempo', m_gild: 'couleurs', m_prayer: 'veillee', m_grit: 'cran', m_roar: 'rugissement', n_wind: 'souffle', q_remedy: 'remede', q_fury: 'furie', q_rally: 'ralliement', q_flurry: 'rafale', c_brink: 'repit' };

/** what the drawings share beside the guards' body (guardShapes.ts `GUARD_BODY`): the body's landmarks, the flash and the fade, the star, the dark under a thin stroke, a speck */
export const SUPPORT_BODY = /* glsl */ `
vec2 sBody() { return vec2(-0.03, gG + 0.50 * gH); }
vec2 sHead() { return vec2(-0.05, gG + 0.80 * gH); }
float sFlash(float t, float at, float k) { return exp(-(t - at) * (t - at) * k); }
float sFade(float t, float a, float b) { return 1.0 - smoothstep(a, b, t); }
// l'éclat en croix du style, seulement quand il a une taille
void sStar(vec2 p, vec2 c, float len, float w, float k) { if (len < 0.02 || k <= 0.0) return; shine(glint(p, c, len, w, 0.0), w, k); }
// un fond sombre sous un trait de lumière : sans lui un trait fin et froid disparaît à midi (README § 8, les marques d'état)
void sInk(vec3 s, float w, float k) { paint(mix(uDeep, uInk, 0.55), (1.0 - smoothstep(0.0, 1.8 * w, s.x)) * 0.5 * k); }
// une étincelle debout
void sSpeck(vec2 p, vec2 at, float h, float w, float k) { if (k <= 0.0) return; shine(lens(p, at - vec2(0.0, h), at + vec2(0.0, h), w), w, k); }
`;

/** 1. Ferveur : un feu qui prend de l'intérieur */
const FERVEUR = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  vec2 c = sBody();
  for (int i = 0; i < 9 + uZero; i++) {
    float f = float(i);
    float t0 = 0.03 + 0.022 * mod(f * 4.0, 9.0);
    float grow = L >= 2 ? rise(t, t0, t0 + 0.20) : 1.0;
    if (grow <= 0.0) continue;
    float mid = 1.0 - abs(f - 4.0) / 4.0;
    float x0 = c.x + (f - 4.0) * 0.056 + 0.012 * (hash11(f + 2.0) - 0.5);
    float hgt = (0.28 + 0.34 * hash11(f * 3.0 + 1.0) + 0.30 * mid) * gH;
    vec2 base = vec2(x0, gG + 0.012);
    vec2 tip = vec2(mix(x0, c.x, 0.30), gG + hgt * grow);
    float w = 0.022 + 0.010 * mid;
    float burn = sFade(t, 0.50 + 0.03 * mod(f * 5.0, 9.0), 0.82);
    // la flamme ondule d'autant plus qu'on monte : on déplace le point mesuré, la pointe reste où elle est
    float prog = sat((p.y - gG) / max(hgt * grow, 0.02));
    vec2 pw = p + vec2(0.034 * sin((p.y - gG) * 22.0 - t * 19.0 + f * 2.1) * prog, 0.0);
    if (inFront()) shine(blade(pw, tip, base, w), w, burn * (0.65 + 0.35 * mid));
  }
  if (L >= 3 && inFront()) {
    float ig = sFlash(t, 0.36, 90.0);
    sStar(p, c + vec2(-0.02, 0.06), 0.24 * ig, 0.011, ig * 1.2);
    shine(lens(p, vec2(-0.03, gG), vec2(-0.03, gG + 1.15 * gH), 0.012), 0.012, sFlash(t, 0.38, 140.0) * 0.6);
    shine(lens(p, vec2(-0.32, gG + 0.012), vec2(0.26, gG + 0.012), 0.012), 0.012, sFlash(t, 0.10, 200.0));
  }
  if (L >= 5 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 9; i++) {
      float f = float(i);
      float age = sat((t - 0.12 - 0.055 * f) / 0.40);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(c.x + (hash11(f * 5.0 + 3.0) - 0.5) * 0.46 + 0.03 * sin(age * 7.0 + f), gG + 0.05 + (0.30 + 0.5 * hash11(f * 2.0)) * gH * age);
      sSpeck(p, at, 0.020, 0.007, 0.9 * sin(age * 3.14159265));
    }
  }
}
`;

/** 2. Cri de guerre : trois ondes parties de la bouche */
const CRI = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 m = sHead() + vec2(-0.08, 0.005);
  for (int i = 0; i < 3 + uZero; i++) {
    float f = float(i);
    float age = (t - (0.12 + 0.10 * f)) / 0.50;
    if (age <= 0.0 || age >= 1.0 || !inFront()) continue;
    float r = 0.07 + 0.62 * easeOut(age, 2.2);
    float w = 0.027 * (1.0 - 0.22 * f);
    vec3 sw = bow(p, m + vec2(0.04, 0.0), vec2(r * 0.78, r), 3.14159265, mix(1.05, 0.62, age), w);
    float kw = (1.0 - age) * (1.0 - age) * (1.0 + 0.4 * (2.0 - f)) * 1.15;
    sInk(sw, w, kw * 0.7);
    shine(sw, w, kw);
  }
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 5 + uZero; i++) {
      float a = 3.14159265 + (float(i) - 2.0) * 0.42;
      vec2 d = vec2(cos(a), sin(a));
      shine(blade(p, m + d * (0.10 + 0.20 * rise(t, 0.10, 0.20)), m + d * 0.075, 0.009), 0.009, sFlash(t, 0.15, 220.0));
    }
    glow(uHot, exp(-dot(p - sBody(), p - sBody()) / 0.012) * sFlash(t, 0.12, 150.0), 0.3);
  }
  if (L >= 4) {
    for (int i = 0; i < 2 + uZero; i++) {
      float age = sat((t - (0.18 + 0.12 * float(i))) / 0.42);
      if (age <= 0.0 || age >= 1.0 || !inFront()) continue;
      float w = 0.011 * (1.0 - age) + 0.002;
      shine(bow(p, vec2(-0.12, gG + 0.012), vec2(0.15 + 0.55 * age, 0.05 + 0.04 * age), 3.14159265, 1.2, w), w, (1.0 - age) * 0.9);
    }
  }
  if (L >= 6 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.14 - 0.04 * f) / 0.40);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(-0.03 + 0.34 * (hash11(f * 4.0 + 1.0) - 0.5), gG + 0.62 * gH - 0.40 * age * age);
      sSpeck(p, at, 0.018, 0.006, 0.9 * sin(age * 3.14159265));
    }
  }
}
`;

/** 3. Concentration : des fils qui convergent, un cercle qui se ferme, un regard */
const CONCENTRATION = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  vec2 h = sHead();
  float close = rise(t, 0.06, 0.40);
  if (inFront()) {
    for (int i = 0; i < 10; i++) {
      float f = float(i);
      float a = f * TAU / 10.0 + 0.35 * (hash11(f + 4.0) - 0.5);
      float t0 = 0.03 + 0.016 * mod(f * 3.0, 10.0);
      float k_ = L >= 2 ? rise(t, t0, t0 + 0.34) : 1.0;
      if (k_ <= 0.0) continue;
      vec2 dir = vec2(cos(a), sin(a));
      float r1 = mix(0.70 + 0.15 * hash11(f), 0.13, k_);
      float r0 = r1 + 0.18 + 0.10 * hash11(f * 3.0);
      vec3 sb = blade(p, h + dir * r0, h + dir * r1, 0.0055);
      sInk(sb, 0.0055, sFade(t, 0.36, 0.50));
      shine(sb, 0.0055, sFade(t, 0.36, 0.50) * 0.85);
    }
  }
  for (int j = 0; j < 3 + uZero; j++) {
    float a0 = float(j) * TAU / 3.0 + 1.3 * t;
    float r = mix(0.52, 0.15, close);
    if (j == 1 ? !behind() : !inFront()) continue;
    vec3 sa = bow(p, h, vec2(r), a0, 0.78 - 0.18 * close, 0.010);
    float ka = (0.5 + 0.8 * close) * mix(1.0, 0.55, smoothstep(0.55, 0.9, t)) * keep;
    sInk(sa, 0.010, ka);
    shine(sa, 0.010, ka);
  }
  if (L >= 3 && inFront()) {
    float lock = sFlash(t, 0.43, 260.0);
    sStar(p, h + vec2(-0.06, 0.01), 0.15 * lock, 0.008, lock);
    float reach = rise(t, 0.42, 0.58);
    shine(lens(p, h + vec2(-0.075, -0.01), h + vec2(-0.075 - 0.62 * reach, -0.01), 0.006), 0.006, step(0.42, t) * sFade(t, 0.55, 0.80) * 0.9);
  }
  if (L >= 5 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 5; i++) {
      float f = float(i);
      float age = sat((t - 0.40 - 0.05 * f) / 0.38);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = h + vec2(0.30 * (hash11(f * 3.0 + 2.0) - 0.5), -0.10 + 0.55 * age);
      sSpeck(p, at, 0.016, 0.005, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;

/** 4. Détermination du champion : le pied se plante, la braise s'ouvre dans le sol */
const DETERMINATION = /* glsl */ `
vec2 crackPt(float k, float side) {
  float x = side * (0.08 + 0.105 * k);
  float y = gG + 0.012 + (k > 0.5 ? 0.020 * sin(k * 3.1 + side * 1.3) : 0.0);
  return vec2(-0.03 + x, y);
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  vec2 c = sBody();
  float hit = sFlash(t, 0.17, 220.0);
  vec3 crack = vec3(10.0, 0.0, 0.0);
  for (int i = 0; i < 8 + uZero; i++) {
    float side = i < 4 ? -1.0 : 1.0;
    float k = float(i - (i < 4 ? 0 : 4));
    float g = L >= 2 ? rise(t, 0.17 + 0.035 * k, 0.24 + 0.035 * k) : 1.0;
    if (g <= 0.0) continue;
    vec2 a = crackPt(k, side), b = crackPt(k + 1.0, side);
    vec3 s = lens(p, a, mix(a, b, g), 0.016 - 0.0026 * k);
    s.y = 1.0 - (k + s.y) / 4.0;
    crack = join(crack, s);
  }
  if (inFront()) shine(crack, 0.012, (0.75 + 1.7 * hit + 0.5 * sFlash(t, 0.45, 40.0)) * keep);
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 4 + uZero; i++) {
      float f = float(i);
      float side = f < 2.0 ? -1.0 : 1.0;
      vec2 b = crackPt(1.0 + 2.0 * mod(f, 2.0), side);
      float g = rise(t, 0.24 + 0.04 * f, 0.40 + 0.04 * f);
      if (g <= 0.0) continue;
      float top_ = (0.26 + 0.16 * hash11(f * 4.0 + 1.0)) * gH * g;
      vec2 pw = p + vec2(0.020 * sin((p.y - gG) * 26.0 - t * 17.0 + f * 2.0) * sat((p.y - gG) / max(top_, 0.02)), 0.0);
      shine(blade(pw, b + vec2(0.0, top_), b + vec2(0.0, 0.004), 0.022), 0.022, sFade(t, 0.55, 0.86) * 0.95);
    }
  }
  if (L >= 4 && inFront()) {
    for (int j = 0; j < 2 + uZero; j++) {
      float sx = j == 0 ? -1.0 : 1.0;
      float up = rise(t, 0.20, 0.46);
      float x = c.x + sx * 0.215;
      float top_ = (0.20 + 0.40 * up) * gH;
      vec2 pw = p + vec2(0.018 * sin((p.y - gG) * 21.0 - t * 15.0 + sx * 2.0) * sat((p.y - gG) / max(top_, 0.02)), 0.0);
      shine(blade(pw, vec2(x + sx * 0.012, gG + top_), vec2(x, gG + 0.02), 0.026), 0.026, (0.60 + 0.30 * sin(t * 14.0 + sx * 2.0)) * keep * up);
    }
  }
  float age = sat((t - 0.17) / 0.34);
  if (L >= 5 && age > 0.0 && age < 1.0) {
    float wr = 0.002 + 0.016 * (1.0 - age);
    float r = 0.08 + 0.55 * easeOut(age, 2.0);
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      shine(bow(p, vec2(c.x, gG + 0.015), vec2(r, r * 0.17), j == 0 ? -1.5707963 : 1.5707963, 1.45, wr), wr, (j == 0 ? 1.0 : 0.6) * (1.0 - age));
    }
  }
  if (L >= 6 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 9; i++) {
      float f = float(i);
      float a2 = sat((t - 0.20 - 0.05 * f) / 0.42);
      if (a2 <= 0.0 || a2 >= 1.0) continue;
      vec2 at = vec2(c.x + (hash11(f * 6.0 + 1.0) - 0.5) * 0.55, gG + 0.04 + (0.18 + 0.45 * hash11(f * 2.0 + 5.0)) * gH * a2);
      sSpeck(p, at, 0.018, 0.0065, 0.9 * sin(a2 * 3.14159265));
    }
  }
}
`;

/** 5. Tempo : le vent derrière lui, des silhouettes décalées */
const TEMPO = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  vec2 c = sBody();
  if (inFront()) {
    for (int i = 0; i < 8 + uZero; i++) {
      float f = float(i);
      float t0 = 0.05 + 0.03 * mod(f * 3.0, 8.0);
      float age = sat((t - t0) / 0.50);
      if (age <= 0.0 || age >= 1.0) continue;
      float y = gG + gH * (0.08 + 0.105 * f + 0.03 * (hash11(f + 6.0) - 0.5));
      float xi = 0.12 + 0.35 * easeOut(age, 1.6);
      float len = 0.28 + 0.30 * hash11(f * 2.0 + 1.0);
      vec3 sk = blade(p, vec2(xi + len * (0.4 + 0.6 * sin(age * 3.14159265)), y), vec2(xi, y), 0.011);
      sInk(sk, 0.011, sin(age * 3.14159265) * 0.8);
      shine(sk, 0.011, sin(age * 3.14159265) * 0.95);
    }
  }
  if (L >= 3) {
    for (int g = 0; g < 3 + uZero; g++) {
      float fg = float(g);
      float age = sat((t - (0.08 + 0.07 * fg)) / 0.50);
      if (age <= 0.0 || age >= 1.0 || !behind()) continue;      // les silhouettes décalées passent derrière lui
      float cx = c.x + 0.15 * (fg + 1.0) + 0.10 * age;
      float w = 0.015;
      vec3 sg = bow(p, vec2(cx, gG + 0.5 * gH), vec2(0.12, 0.43), 3.14159265, 1.25, w);
      float kg = (1.0 - age) * (1.35 - 0.3 * fg) * smoothstep(0.0, 0.12, age);
      sInk(sg, w, kg * 0.7);
      shine(sg, w, kg);
      shine(bow(p, vec2(cx + 0.05, gG + 0.5 * gH), vec2(0.09, 0.36), 3.14159265, 1.15, 0.008), 0.008, (1.0 - age) * (0.9 - 0.2 * fg) * smoothstep(0.0, 0.12, age));
    }
  }
  if (L >= 4 && inFront()) {
    shine(lens(p, vec2(c.x, gG), vec2(c.x, gG + 1.05 * gH), 0.014), 0.014, sFlash(t, 0.07, 400.0) * 0.9);
    for (int i = 0; i < 4 + uZero; i++) {
      float f = float(i);
      float age = sat((t - 0.06 - 0.03 * f) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      float y = gG + gH * (0.20 + 0.20 * f);
      float x = c.x - 0.22 - 0.12 * age;
      shine(lens(p, vec2(x - 0.035, y), vec2(x + 0.035, y), 0.006), 0.006, sin(age * 3.14159265) * 0.9);
    }
  }
  if (L >= 6 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float age = sat((t - 0.12 - 0.05 * f) / 0.40);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(0.10 + 0.50 * age, gG + gH * (0.12 + 0.76 * hash11(f * 5.0 + 2.0)));
      shine(lens(p, at - vec2(0.020, 0.0), at + vec2(0.020, 0.0), 0.0055), 0.0055, 0.9 * sin(age * 3.14159265));
    }
  }
}
`;

/** 6. Couleurs de la maison : un ruban d'or qui s'enroule */
const COULEURS = /* glsl */ `
vec2 ribbon(float s, float spin) {
  float ph = 8.2 * s - spin;
  return vec2(-0.03 + (0.20 - 0.03 * s) * sin(ph), gG + gH * (0.06 + 0.84 * s));
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  float spin = 6.0 * t;
  float top = L >= 2 ? rise(t, 0.04, 0.50) : 1.0;
  float low = L >= 2 ? rise(t, 0.52, 0.92) : 0.0;
  vec3 fr = vec3(10.0, 0.0, 0.0), bk = vec3(10.0, 0.0, 0.0);
  // the ribbon stays in a box, and a stroke reaches 6 widths (0.11) past its edge: beyond it none of the 60 segments could touch the pixel, so it does not walk them (the heaviest of the nine)
  bool inBox = abs(p.x + 0.03) < 0.31 && p.y > gG + 0.06 * gH - 0.12 && p.y < gG + 0.90 * gH + 0.12;
  for (int i = 0; i < 60 + uZero; i++) {
    if (!inBox) break;
    int seg = i - (i >= 30 ? 30 : 0);
    float turn = i >= 30 ? 3.14159265 : 0.0;
    float s0 = max(float(seg) / 30.0, low), s1 = min(float(seg + 1) / 30.0, top);
    if (s1 <= s0) continue;
    vec2 a = ribbon(s0, spin + turn), b = ribbon(s1, spin + turn);
    float z = cos(8.2 * 0.5 * (s0 + s1) - spin - turn);
    vec2 pa = p - a, ba = b - a;
    float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
    float w = 0.018;
    vec3 s = vec3(length(pa - ba * h) - w, mix(s0, s1, h), (ba.x * pa.y - ba.y * pa.x) / (sqrt(max(dot(ba, ba), 1e-6)) * w));
    if (z > 0.0) fr = join(fr, s); else bk = join(bk, s);
  }
  if (inFront()) shine(fr, 0.018, 1.25 * keep);
  if (behind()) shine(bk, 0.018, 0.7 * keep);
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 5 + uZero; i++) {
      float f = float(i);
      float s = 0.12 + 0.19 * f;
      float k_ = sFlash(t, 0.05 + 0.40 * s + 0.04, 300.0);
      if (cos(8.2 * s - spin) > 0.0) sStar(p, ribbon(s, spin), 0.13 * k_, 0.008, k_);
    }
    float fl = sFlash(t, 0.52, 160.0);
    sStar(p, ribbon(1.0, spin) + vec2(0.0, 0.01), 0.20 * fl, 0.008, fl);
  }
  if (L >= 5) {
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      float k_ = rise(t, 0.04, 0.20) * keep * (j == 0 ? 0.75 : 0.5);
      shine(bow(p, vec2(-0.03, gG + 0.015), vec2(0.30, 0.055), j == 0 ? -1.5707963 : 1.5707963, 1.2, 0.008), 0.008, k_);
    }
  }
  if (L >= 6 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 7; i++) {
      float f = float(i);
      float age = sat((t - 0.14 - 0.06 * f) / 0.42);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(-0.03 + (hash11(f * 3.0 + 1.0) - 0.5) * 0.44, gG + (0.20 + 0.65 * hash11(f * 7.0 + 2.0)) * gH + 0.10 * age);
      vec2 d = vec2(0.012, 0.020);
      shine(lens(p, at - d, at + d, 0.0065), 0.0065, 0.9 * sin(age * 3.14159265));
    }
  }
}
`;

/** 7. Veillée d'armes : une lumière descend, des feux s'allument en arc */
const VEILLEE = /* glsl */ `
vec2 vigilAt(float i) {
  float a = 3.14159265 * (0.10 + 0.80 * i / 5.0);
  return vec2(-0.03 + 0.42 * cos(a), gG + 0.64 * gH + 0.42 * sin(a));
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float keep = held(t);
  if (inFront()) {
    float drop = rise(t, 0.02, 0.28);
    float yHead = mix(0.98, gG + 0.90 * gH, drop);
    shine(blade(p, vec2(-0.03, 0.98), vec2(-0.03, yHead), 0.022), 0.022, sFade(t, 0.28, 0.42) * 0.9);
    for (int i = 0; i < 4 + uZero; i++) {
      float f = float(i);
      float x = -0.03 + (f - 1.5) * 0.075;
      float d2 = rise(t, 0.04 + 0.03 * f, 0.30 + 0.03 * f);
      shine(blade(p, vec2(x, 0.98), vec2(x, mix(0.98, gG + (0.70 + 0.12 * hash11(f + 3.0)) * gH, d2)), 0.008), 0.008, sFade(t, 0.30, 0.44) * 0.7);
    }
  }
  if (inFront()) {
    for (int i = 0; i < 5 + uZero; i++) {
      float f = float(i);
      float born = 0.16 + 0.07 * f;
      float k_ = rise(t, born + 0.02, born + 0.12) * keep;
      if (k_ <= 0.0) continue;
      shine(lens(p, vigilAt(f), mix(vigilAt(f), vigilAt(f + 1.0), k_), 0.0045), 0.0045, 0.8 * keep);
    }
    for (int i = 0; i < 6 + uZero; i++) {
      float f = float(i);
      float born = 0.14 + 0.07 * f;
      float k_ = (sFlash(t, born + 0.03, 220.0) * 1.4 + 0.45 * step(born, t) * (0.8 + 0.2 * sin(t * 20.0 + f * 2.0))) * keep;
      sStar(p, vigilAt(f), 0.14 * min(k_, 1.0) + 0.012, 0.008, k_);
    }
  }
  if (L >= 5 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 7; i++) {
      float f = float(i);
      float age = sat((t - 0.30 - 0.05 * f) / 0.45);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(-0.03 + 0.46 * (hash11(f * 3.0 + 2.0) - 0.5), gG + 0.12 * gH + 0.75 * gH * age);
      sSpeck(p, at, 0.014, 0.0055, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;

/** 8. Cran de fermier : deux coups de talon, des mottes, de la poussière rasante */
const CRAN = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = sBody();
  for (int s = 0; s < 2 + uZero; s++) {
    float age = sat((t - (0.12 + 0.18 * float(s))) / 0.40);
    if (age <= 0.0 || age >= 1.0) continue;
    float w = 0.004 + 0.022 * (1.0 - age);
    float r = 0.12 + 0.55 * easeOut(age, 2.0);
    for (int j = 0; j < 2 + uZero; j++) {
      if (j == 0 ? !inFront() : !behind()) continue;
      if (abs(p.y - gG) > 0.34 || abs(p.x - c.x) > r + 0.20) { gSeed += 3.17; continue; }   // a stroke reaches 7 widths past its line: beyond this box nothing of it (the seed moves on as the skipped stroke's shine would have moved it, so the noise stays the same)
      vec3 sr = bow(p, vec2(c.x, gG + 0.012), vec2(r, 0.02 + 0.10 * age), j == 0 ? -1.5707963 : 1.5707963, 1.35, w);
      sInk(sr, w, (j == 0 ? 1.0 : 0.6) * (1.0 - age));
      shine(sr, w, (j == 0 ? 1.5 : 0.9) * (1.0 - age));
    }
  }
  if (inFront()) {
    for (int i = 0; i < 12; i++) {
      float f = float(i);
      float t0 = i < 6 ? 0.12 : 0.30;
      float a = sat((t - t0 - 0.012 * f) / 0.55);
      if (a <= 0.0 || a >= 1.0) continue;
      float x0 = c.x + (hash11(f * 3.0 + 1.0) - 0.5) * 0.34;
      float vx = (hash11(f * 5.0 + 4.0) - 0.5) * 0.60;
      float H = 0.24 + 0.28 * hash11(f * 7.0 + 2.0);
      vec2 at = vec2(x0 + vx * a, gG + 0.02 + H * 4.0 * a * (1.0 - a));
      if (length(p - at) > 0.23) { gSeed += 3.17; continue; }
      vec2 v = normalize(vec2(vx, H * 4.0 * (1.0 - 2.0 * a)) + vec2(0.0, 1e-3));
      vec3 sc = lens(p, at - v * 0.042, at + v * 0.042, 0.022);
      sInk(sc, 0.022, sin(a * 3.14159265));
      shine(sc, 0.022, sin(a * 3.14159265) * 1.2);
    }
  }
  if (L >= 4) {
    for (int i = 0; i < 8; i++) {
      float f = float(i);
      float side = mod(f, 2.0) < 0.5 ? -1.0 : 1.0;
      float t0 = i < 4 ? 0.12 : 0.30;
      float a = sat((t - t0 - 0.02 * f) / 0.42);
      if (a <= 0.0 || a >= 1.0 || !behind()) continue;
      float x = c.x + side * (0.12 + 0.34 * easeOut(a, 1.8));
      float y = gG + 0.020 + 0.040 * hash11(f * 3.0 + 1.0);
      if (abs(p.y - y) > 0.12 || abs(p.x - x) > 0.24) { gSeed += 3.17; continue; }
      vec3 sd = lens(p, vec2(x - 0.11, y), vec2(x + 0.11, y), 0.014);
      sInk(sd, 0.014, (1.0 - a));
      shine(sd, 0.014, (1.0 - a) * 1.1);
    }
  }
  if (L >= 5 && inFront()) {
    vec2 h = sHead();
    for (int i = 0; i < 6 + uZero; i++) {
      float f = float(i);
      float side = f < 3.0 ? -1.0 : 1.0;
      float a = 3.14159265 * 0.5 + side * (0.95 + 0.20 * mod(f, 3.0));
      vec2 d = vec2(cos(a), sin(a));
      if (length(p - h) > 0.40) { gSeed += 3.17; continue; }
      float k_ = (sFlash(t, 0.14, 180.0) + sFlash(t, 0.32, 180.0)) * 0.9;
      shine(lens(p, h + d * 0.17, h + d * 0.28, 0.009), 0.009, k_);
    }
    // la poussière se lève des talons à chaque coup : un éventail court de pointes
    for (int i = 0; i < 12 + uZero; i++) {
      float f = float(i);
      float s = i < 6 ? 0.0 : 1.0;
      float at0 = 0.12 + 0.18 * s;
      float grow = rise(t, at0, at0 + 0.10);
      if (grow <= 0.0) continue;
      float side = mod(f, 2.0) < 0.5 ? -1.0 : 1.0;
      float a = 3.14159265 * (0.5 - side * (0.12 + 0.30 * hash11(f * 3.0 + 5.0)));
      vec2 d = vec2(cos(a), sin(a));
      vec2 foot = vec2(c.x + side * 0.12, gG + 0.02);
      if (length(p - foot) > 0.45) { gSeed += 3.17; continue; }
      vec3 sj = blade(p, foot + d * (0.05 + (0.10 + 0.10 * hash11(f + 1.0)) * grow), foot + d * 0.03, 0.016);
      sInk(sj, 0.016, sFade(t, at0 + 0.10, at0 + 0.36));
      shine(sj, 0.016, sFade(t, at0 + 0.10, at0 + 0.36) * 1.2);
    }
  }
}
`;

/** 9. Rugissement de guerre : un éventail de dards, une crinière, deux vagues au sol */
const RUGISSEMENT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 m = sHead() + vec2(-0.085, -0.025);
  vec2 h = sHead();
  if (inFront()) {
    for (int i = 0; i < 9 + uZero; i++) {
      float f = float(i);
      float a = 3.14159265 + (f - 4.0) * 0.14;
      vec2 d = vec2(cos(a), sin(a));
      float t0 = 0.10 + 0.012 * f;
      float r1 = 0.09 + (0.40 + 0.30 * hash11(f * 3.0 + 1.0) - 0.04 * abs(f - 4.0)) * rise(t, t0, t0 + 0.12);
      float r0 = 0.07 + (r1 - 0.07) * rise(t, t0 + 0.14, t0 + 0.44);
      float w = 0.0165 - 0.0025 * abs(f - 4.0) * 0.5;
      shine(blade(p, m + d * r0, m + d * r1, w), w, sFade(t, 0.52, 0.80) * 0.95);
    }
  }
  if (L >= 3 && inFront()) {
    for (int i = 0; i < 7 + uZero; i++) {
      float f = float(i);
      float a = 0.35 + f * 0.46;
      vec2 d = vec2(cos(a), sin(a));
      float pop = rise(t, 0.08, 0.16);
      float back = rise(t, 0.26, 0.42);
      float rOut = (0.16 + 0.08 * hash11(f * 2.0 + 3.0)) * pop * (1.0 - 0.75 * back);
      shine(blade(p, h + d * (0.10 + rOut), h + d * 0.10, 0.012), 0.012, pop * (1.0 - back) * 0.95);
    }
  }
  if (L >= 4 && inFront()) {
    for (int i = 0; i < 2 + uZero; i++) {
      float age = sat((t - (0.16 + 0.14 * float(i))) / 0.46);
      if (age <= 0.0 || age >= 1.0) continue;
      float w = 0.004 + 0.018 * (1.0 - age);
      shine(bow(p, vec2(-0.12, gG + 0.012), vec2(0.15 + 0.65 * age, 0.045 + 0.05 * age), 3.14159265, 1.35, w), w, (1.0 - age) * (i == 0 ? 1.0 : 0.75));
    }
  }
  if (L >= 6 && uFew < 0.5 && inFront()) {
    for (int i = 0; i < 8; i++) {
      float f = float(i);
      float age = sat((t - 0.12 - 0.04 * f) / 0.40);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 at = vec2(-0.03 + (hash11(f * 3.0 + 1.0) - 0.5) * 0.5, gG + 0.05 + (0.25 + 0.5 * hash11(f * 2.0 + 4.0)) * gH * age);
      sSpeck(p, at, 0.017, 0.0065, 0.9 * sin(age * 3.14159265));
    }
  }
}
`;

const envelope = (t: number): number => Math.min(1, t / 0.12) * (1 - Math.min(1, Math.max(0, (t - 0.74) / 0.26)));
const pulse = (t: number, at: number, k: number): number => Math.exp(-((t - at) ** 2) * k);
const hex = (s: string): number => parseInt(s.slice(1), 16);
const linear = (s: string): [number, number, number] => [16, 8, 0].map((sh) => (((hex(s) >> sh) & 255) / 255) ** 2.2) as [number, number, number];

export interface SupportDef {
  /** the skill's name where it is told, the skill it comes from, its element */
  name: string;
  skill: string;
  element: FxElement;
  colours: GuardColours;
  glsl: string;
  /** which of its two squares it uses: what is drawn before the body, what the body hides (`inFront()` / `behind()` in its GLSL) */
  front: boolean;
  back: boolean;
  /** what the support does to the scene at `t` (0..1 of its length): one light on the body, the fighter's tint; `few` the reduced motion's */
  react(t: number, few: boolean): GuardReact;
  /** the bench's stage: the key moment, where it looks, the three moments of its sheet */
  bench: { key: number; focus: [number, number]; moments: [number, number, number] };
}

interface Made {
  name: string; skill: string; element: FxElement; glsl: string; key: number; focus: [number, number]; moments: [number, number, number];
  light: { at: [number, number]; force: number; pulses: Array<[number, number, number]> }; tint: [number, number, number] | null;
}

function made(d: Made): SupportDef {
  const q = FX_PALETTES[d.element], c = linear(q.light);
  return {
    name: d.name, skill: d.skill, element: d.element, glsl: d.glsl,
    colours: { hot: hex(q.core), vif: hex(q.body), vif2: hex(q.edge), deep: hex(q.dark) },
    front: /inFront\(\)/.test(d.glsl), back: /behind\(\)/.test(d.glsl),
    react(t, few) {
      const x = Math.min(1, 0.4 * envelope(t) + d.light.pulses.reduce((s, [at, k, a]) => s + a * pulse(t, at, k), 0)), m = x * (few ? 0.6 : 1);
      return { light: [d.light.at[0], d.light.at[1], c[0], c[1], c[2], d.light.force * x, 6], tint: d.tint ? (d.tint.map((v) => 1 + (v - 1) * m) as [number, number, number]) : null };
    },
    bench: { key: d.key, focus: d.focus, moments: d.moments },
  };
}

export const SUPPORTS: Record<SupportShape, SupportDef> = {
  ferveur: made({ name: 'Ferveur', skill: 's1', element: 'gold', glsl: FERVEUR, key: 0.34, focus: [-0.03, -0.1], moments: [0.12, 0.34, 0.62], light: { at: [-0.05, -0.02], force: 6, pulses: [[0.36, 90, 1.2]] }, tint: [1.55, 1.25, 0.8] }),
  cri: made({ name: 'Cri de guerre', skill: 'k_cry', element: 'steel', glsl: CRI, key: 0.34, focus: [-0.28, 0.1], moments: [0.16, 0.30, 0.52], light: { at: [-0.05, 0.05], force: 5, pulses: [[0.12, 150, 1.0]] }, tint: null }),
  concentration: made({ name: 'Concentration', skill: 'k_focus', element: 'sky', glsl: CONCENTRATION, key: 0.46, focus: [-0.1, 0.25], moments: [0.14, 0.34, 0.60], light: { at: [-0.05, 0.2], force: 4, pulses: [[0.43, 260, 0.9]] }, tint: null }),
  determination: made({ name: 'Détermination du champion', skill: 'm_resolve', element: 'fire', glsl: DETERMINATION, key: 0.34, focus: [-0.03, -0.25], moments: [0.20, 0.36, 0.62], light: { at: [-0.03, -0.25], force: 7, pulses: [[0.17, 220, 1.4]] }, tint: [1.45, 0.98, 0.78] }),
  tempo: made({ name: 'Tempo', skill: 'm_tempo', element: 'ice', glsl: TEMPO, key: 0.34, focus: [0.12, 0], moments: [0.14, 0.30, 0.56], light: { at: [0.0, 0.0], force: 5, pulses: [[0.07, 400, 1.0]] }, tint: [0.85, 1.12, 1.45] }),
  couleurs: made({ name: 'Couleurs de la maison', skill: 'm_gild', element: 'gold', glsl: COULEURS, key: 0.40, focus: [-0.03, 0], moments: [0.16, 0.38, 0.70], light: { at: [-0.03, 0.05], force: 5, pulses: [[0.52, 160, 1.0]] }, tint: null }),
  veillee: made({ name: 'Veillée d’armes', skill: 'm_prayer', element: 'holy', glsl: VEILLEE, key: 0.52, focus: [-0.03, 0.2], moments: [0.18, 0.40, 0.66], light: { at: [-0.03, 0.3], force: 6, pulses: [[0.20, 120, 0.8]] }, tint: null }),
  cran: made({ name: 'Cran de fermier', skill: 'm_grit', element: 'earth', glsl: CRAN, key: 0.36, focus: [-0.03, -0.2], moments: [0.18, 0.38, 0.60], light: { at: [-0.03, -0.3], force: 4, pulses: [[0.14, 180, 1.0], [0.32, 180, 1.0]] }, tint: null }),
  rugissement: made({ name: 'Rugissement de guerre', skill: 'm_roar', element: 'blood', glsl: RUGISSEMENT, key: 0.34, focus: [-0.25, 0.1], moments: [0.14, 0.28, 0.52], light: { at: [-0.1, 0.05], force: 6, pulses: [[0.12, 130, 1.2]] }, tint: [1.55, 0.78, 0.78] }),
  souffle: made({ name: 'Second souffle', skill: 'n_wind', element: 'wind', glsl: SOUFFLE, key: 0.52, focus: [-0.03, 0], moments: [0.18, 0.38, 0.60], light: { at: [-0.03, 0.05], force: 5, pulses: [[0.52, 120, 1.0]] }, tint: null }),
  remede: made({ name: 'Remède', skill: 'q_remedy', element: 'nature', glsl: REMEDE, key: 0.46, focus: [-0.03, 0], moments: [0.20, 0.46, 0.66], light: { at: [-0.03, 0.05], force: 5, pulses: [[0.45, 90, 1.1]] }, tint: [0.9, 1.35, 0.95] }),
  furie: made({ name: 'Fureur téméraire', skill: 'q_fury', element: 'blood', glsl: FURIE, key: 0.34, focus: [-0.03, 0.15], moments: [0.16, 0.32, 0.52], light: { at: [-0.03, 0.05], force: 7, pulses: [[0.16, 170, 1.3], [0.46, 130, 1.0]] }, tint: [1.55, 0.72, 0.72] }),
  ralliement: made({ name: 'Ralliement', skill: 'q_rally', element: 'gold', glsl: RALLIEMENT, key: 0.55, focus: [-0.03, 0.2], moments: [0.22, 0.52, 0.82], light: { at: [-0.03, 0.25], force: 5, pulses: [[0.82, 200, 1.2]] }, tint: null }),
  rafale: made({ name: 'Rafale', skill: 'q_flurry', element: 'lightning', glsl: RAFALE, key: 0.36, focus: [-0.25, 0], moments: [0.18, 0.36, 0.56], light: { at: [-0.25, 0.0], force: 5, pulses: [[0.20, 90, 0.7], [0.40, 90, 0.9]] }, tint: null }),
  repit: made({ name: 'Sursis', skill: 'c_brink', element: 'sky', glsl: REPIT, key: 0.52, focus: [-0.03, 0.05], moments: [0.20, 0.50, 0.68], light: { at: [-0.03, 0.1], force: 5, pulses: [[0.50, 300, 1.2], [0.66, 300, 0.9]] }, tint: null }),
};
