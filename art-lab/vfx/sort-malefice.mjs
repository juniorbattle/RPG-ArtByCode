// SORT DE MAUDISSEMENT, pour la compétence « Maléfice » du jeu (étude : le jeu garde son dessin d'aujourd'hui). La commande : une marque s'allume
// devant la main de Ren, une ombre rampe au sol jusqu'à l'adversaire, un sceau à sept branches s'ouvre sous lui, des chaînes d'ombre montent et
// l'enserrent, un œil s'ouvre au-dessus de sa tête puis se ferme d'un coup : les chaînes se serrent. Aucun projectile : le mal vient d'en dessous.
// 1,9 s, la prise à 1,30 s.
import { MAGIE, STAGE_MAGIE } from './magie.mjs';

export const NAME = 'Maléfice';
export const DURATION = 1.9;
export const LAYERS = ['La marque de la main', 'L’ombre qui rampe', 'Le sceau', 'Les chaînes derrière', 'Les chaînes devant', 'L’œil', 'La prise', 'La marque qui reste'];
export const PALETTE = { hot: 0xffd9ff, vif: 0xc23bff, vif2: 0xff6ad5, deep: 0x3a0866, ink: 0x07010f, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.56, moments: [0.15, 0.27, 0.45, 0.6, 0.7] };

const T_SNAP = 1.30;

export const GLSL = MAGIE + /* glsl */ `
const float DUR = ${DURATION.toFixed(2)};
const float T_SNAP = ${T_SNAP.toFixed(2)};
const vec2 HAND = vec2(-0.384, -0.070);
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
  vec2 EYE = vec2(XT - 0.006, G + 0.575);

  // 1. LA MARQUE DE LA MAIN : un anneau brisé face à nous et un filet d'ombre aspiré
  if (L >= 1 && inFront()) {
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
  if (L >= 2 && inFront()) {
    float go = span(s, 0.24, 0.62), gone = span(s, 0.62, 0.92);
    if (go > 0.0 && gone < 1.0) {
      float x0 = XC + 0.050, x1 = XT - 0.030;
      float head = mix(x0, x1, go * go * (3.0 - 2.0 * go));
      float from = mix(x0, head, gone);
      if (p.x > from && p.x < head + 0.02) {
        float u = sat((head - p.x) / max(head - x0, 1e-3));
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
          float h = 0.050 * hash11(cell + 8.0) * smoothstep(0.0, 0.06, head - cx) * smoothstep(from, from + 0.07, cx) * sat(1.0 - (head - cx) / max(head - x0, 1e-3)) * (1.0 - gone);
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
  if (L >= 3) {
    float k = env(s, 0.55, 0.64, 1.62, 1.88);
    float pulse = 1.0 + 1.3 * env(s, T_SNAP, T_SNAP + 0.02, T_SNAP + 0.05, T_SNAP + 0.24);
    seal(p, vec2(XT, G + 0.004), 0.175, -s * 0.8, span(s, 0.55, 0.90), 7, 3, VIO * pulse, ROSE * pulse, k, px);
    if (inBack()) {
      vec2 e = vec2(p.x - XT, (p.y - G) / SQ);
      paint(NOIR, smoothstep(0.17, 0.05, length(e) + (fbm(e * 20.0 + s) - 0.5) * 0.08) * k * 0.66);
    }
  }

  // 4 et 5. LES CHAÎNES montent du sceau et se serrent à la prise
  if (L >= 4) {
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
  if (L >= 6 && inFront()) {
    float open_ = easeOut(span(s, 0.92, 1.12), 3.0) * (1.0 - smoothstep(T_SNAP - 0.07, T_SNAP, s));
    float k = env(s, 0.90, 0.96, T_SNAP, T_SNAP + 0.03);
    eye(p, EYE, 0.082, 0.044 * open_ + 0.0015, s, k, px);
    // le regard : une lueur qui tombe sur la cible
    float u = sat((EYE.y - p.y) / (EYE.y - G));
    float cone = exp(-pow((p.x - XT) / (0.025 + u * 0.095), 2.0) * 2.0) * step(p.y, EYE.y - 0.03) * (1.0 - u * 0.6);
    light(VIO, cone * open_ * k * (0.20 + 0.18 * vnoise(vec2(p.x * 90.0, p.y * 20.0 + s * 8.0))));
  }

  // 7. LA PRISE : l'éclat de la paupière qui se ferme, des crocs qui rentrent dans le corps, un anneau qui se resserre
  if (L >= 7 && inFront() && after > -0.01 && after < 0.36) {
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

  // 8. LA MARQUE QUI RESTE au-dessus de la tête, et des volutes noires qui s'en vont
  if (L >= 8 && inFront() && after > 0.06) {
    float k = env(s, T_SNAP + 0.06, T_SNAP + 0.16, 1.74, 1.9);
    vec2 c = EYE + vec2(0.0, -0.012 + 0.010 * sin(s * 6.0));
    vec2 q = p - c;
    // l'œil clos : l'arc de la paupière et ses cils qui pendent
    float x = q.x / 0.052;
    float lid = -0.016 * max(1.0 - x * x, 0.0) + (vnoise(vec2(x * 9.0 - s * 6.0, 2.0)) - 0.5) * 0.005;
    float onLid = smoothstep(1.20, 0.80, abs(x));
    light(mix(ROSE, PALE, 0.3), exp(-abs(q.y - lid) / 0.0028) * onLid * k * 1.8);
    light(VIO, exp(-length(q * vec2(1.0, 1.6)) * 48.0) * k * 0.45);
    for (int i = 0; i < 4; i++) {
      float cx = (float(i) - 1.5) * 0.024, cy = -0.016 * (1.0 - pow(cx / 0.052, 2.0));
      fang(p, c + vec2(cx * 1.52, cy - 0.036 - 0.007 * hash11(float(i) + 90.0)), c + vec2(cx, cy - 0.004), 0.0032, ROSE, 1.8 * k, px);
    }
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float life = fract(after * mix(0.8, 1.5, hash11(fi + 20.0)) + hash11(fi + 21.0));
      vec2 w0 = vec2(XT + (hash11(fi + 22.0) - 0.5) * 0.16 + sin(life * 6.0 + fi) * 0.025, G + 0.08 + life * 0.46);
      float d = needle(p, w0 - vec2(sin(life * 6.0 + fi - 0.8) * 0.012, 0.055 * (1.0 - life)), w0, 0.0065);
      paint(NOIR, (1.0 - smoothstep(-px, px * 2.0, d)) * k * (1.0 - life) * 0.85);
      light(VIO, exp(-max(d, 0.0) * 220.0) * k * (1.0 - life) * 0.55);
    }
  }
}
`;

export function react(t) {
  const s = t * DURATION, clamp = (x) => Math.min(1, Math.max(0, x)), flick = 0.9 + 0.1 * Math.sin(s * 31) * Math.sin(s * 17);
  const lights = [], tint = { ren: [1, 1, 1], foe: [1, 1, 1] };
  const hand = clamp(s / 0.2) * clamp((0.56 - s) / 0.16);
  if (hand > 0) { lights.push([-0.38, -0.07, 0.70, 0.08, 1, 2.2 * hand, 4.5]); tint.ren = [1 + 0.2 * hand, 1 - 0.1 * hand, 1 + 0.45 * hand]; }
  else if (s < 0.64) { const k = clamp((s - 0.24) / 0.38); lights.push([-0.43 + 0.88 * k, -0.33, 0.6, 0.05, 1, 1.5, 4]); }
  const seal = clamp((s - 0.55) / 0.2) * clamp((1.88 - s) / 0.26);
  const snap = s >= T_SNAP ? Math.max(0, 1 - (s - T_SNAP) / 0.3) ** 2 : 0;
  if (seal > 0) {
    lights.push([0.48, -0.26, 0.75, 0.05, 1, (1.7 * flick + 1.1 * snap) * seal, 6]);
    // la cible s'assombrit sous la malédiction, puis s'allume de rose à la prise
    tint.foe = [1 - 0.28 * seal + 1.3 * snap, 1 - 0.52 * seal + 0.2 * snap, 1 - 0.05 * seal + 0.9 * snap];
  }
  return { lights, tint };
}
