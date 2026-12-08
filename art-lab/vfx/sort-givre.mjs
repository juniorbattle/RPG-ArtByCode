// SORT DE GLACE, « Gerbe de givre » (étude, aucune compétence du jeu ne la porte ; sa suite est la cible figée). La commande : Ren frappe le sol,
// le givre court jusqu'à l'adversaire en levant de petits cristaux, de grands cristaux surgissent autour de lui et l'enferment, tiennent, puis
// volent en éclats. Ni projectile ni sceau : tout part du sol et monte. 1,9 s, la prise à 0,72 s, l'éclatement à 1,40 s.
import { MAGIE, STAGE_MAGIE } from './magie.mjs';

export const NAME = 'Gerbe de givre';
export const DURATION = 1.9;
export const LAYERS = ['Le givre au sol', 'Les petits cristaux', 'Les cristaux derrière', 'Les cristaux devant', 'La brume', 'Les reflets', 'L’éclatement', 'La neige qui retombe'];
export const PALETTE = { hot: 0xeaffff, vif: 0x4fbdff, vif2: 0xa8e4ff, deep: 0x0b3a8a, ink: 0x06122e, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.52, moments: [0.2, 0.3, 0.42, 0.58, 0.8] };

const T_RISE = 0.66, T_BREAK = 1.40;

export const GLSL = MAGIE + /* glsl */ `
const float DUR = ${DURATION.toFixed(2)};
const float T_RISE = ${T_RISE.toFixed(2)}, T_BREAK = ${T_BREAK.toFixed(2)};
const vec3 BLANC = vec3(0.80, 0.97, 1.0);
const vec3 CIEL = vec3(0.10, 0.52, 1.0);
const vec3 FOND = vec3(0.008, 0.075, 0.30);

// UN CRISTAL : un prisme à pointe, une face claire et une face dans l'ombre, des arêtes vives, des veines. cut : la part ôtée par la casse
void shard(vec2 p, vec2 b, float h, float w, float lean, float s, float seed, float k, float px) {
  if (h <= 0.004 || k <= 0.0) return;
  vec2 ax = vec2(sin(lean), cos(lean)), side = vec2(ax.y, -ax.x);
  vec2 q = p - b;
  float u = dot(q, ax) / h, v = dot(q, side) / w;
  if (u < -0.06 || u > 1.08 || abs(v) > 1.8) return;
  float prof = u < 0.68 ? mix(0.86, 1.0, sat(u / 0.68)) : mix(1.0, 0.0, sat((u - 0.68) / 0.32));
  float pw = px / w;
  float inside = smoothstep(prof + pw, prof - pw, abs(v)) * smoothstep(-0.04, 0.02, u) * smoothstep(1.0, 0.99, u);
  float ridge = -0.18 + (hash11(seed) - 0.5) * 0.4;
  float face = smoothstep(ridge - pw, ridge + pw, v);             // 0 : la face éclairée, 1 : l'autre
  float veins = vnoise(vec2(v * 4.0 + seed * 9.0, u * 3.0)) * 0.6 + vnoise(vec2(v * 11.0 - seed, u * 9.0 + v * 6.0)) * 0.4;
  vec3 body = mix(mix(CIEL, BLANC, 0.30), FOND, face * 0.85);
  body = mix(body, BLANC, smoothstep(0.60, 0.85, veins) * (1.0 - face * 0.6));
  body = mix(body, FOND, (1.0 - sat(u * 2.4)) * 0.55);            // le pied plus sombre
  paint(body, inside * (0.52 + 0.30 * veins) * k);                // on voit au travers
  // les arêtes
  float edge = abs(abs(v) - prof) * w;
  float on = smoothstep(-0.04, 0.05, u) * step(u, 1.0);
  light(BLANC, (1.0 - smoothstep(0.0012, 0.0012 + px, edge)) * on * (1.2 - face * 0.55) * k);
  light(CIEL, exp(-edge * 150.0) * on * (1.0 - inside) * 0.35 * k);
  light(BLANC, (1.0 - smoothstep(0.0008, 0.0008 + px, abs(v - ridge) * w)) * inside * sat(u * 1.6) * 0.75 * k);
  // un éclat qui glisse le long du prisme
  float sweep = fract(s * 0.9 + seed * 0.37) * 1.8 - 0.4;
  light(BLANC, exp(-pow((u - sweep - v * 0.12) * 11.0, 2.0)) * inside * 0.55 * k);
  light(BLANC, exp(-length(vec2((u - 1.0) * h, v * w)) * 120.0) * 0.8 * k);   // la pointe
}

// ce que devient un cristal quand tout éclate : trois morceaux qui volent, tournent et tombent
void pieces(vec2 p, vec2 b, float h, float w, float lean, float age, float seed, float G, float s, float px) {
  vec2 ax = vec2(sin(lean), cos(lean));
  for (int i = 0; i < 3; i++) {
    float fi = float(i), r = hash11(seed * 3.0 + fi + 1.0);
    float life = age / mix(0.30, 0.50, r);
    if (life >= 1.0) continue;
    vec2 from = b + ax * h * (0.16 + 0.30 * fi);
    float outx = (from.x - XT) * (1.6 + 2.0 * r) + (r - 0.5) * 0.16;
    vec2 c = from + vec2(outx * easeOut(life, 1.8), (0.07 + 0.10 * r) * life - 0.30 * life * life);
    c.y = max(c.y, G - 0.01);
    float spin = lean + (r - 0.5) * 9.0 * life;
    float hh = h * mix(0.34, 0.20, fi / 2.0) * (1.0 - life * 0.45), ww = w * (0.85 - 0.18 * fi) * (1.0 - life * 0.45);
    shard(p, c - vec2(sin(spin), cos(spin)) * hh * 0.5, hh, ww, spin, s, seed + fi, 1.0 - life * life, px);
  }
}

// x (depuis la cible), hauteur, demi-largeur, inclinaison, retard : posés à la main
void crystal(vec2 p, float G, float s, float x, float h, float w, float lean, float delay, float seed, float px) {
  vec2 b = vec2(XT + x, G - 0.012 + abs(x) * 0.02);
  if (s < T_BREAK) {
    float g = span(s, T_RISE + delay, T_RISE + delay + 0.11);
    float over = 1.0 + 0.16 * sin(PI * span(s, T_RISE + delay + 0.07, T_RISE + delay + 0.20));
    shard(p, b, h * easeOut(g, 3.0) * over, w * (0.55 + 0.45 * g), lean, s, seed, 1.0, px);
  } else pieces(p, b, h, w, lean, s - T_BREAK, seed, G, s, px);
}

void drawFx(vec2 p, float t, int L, float px) {
  float s = t * DUR, G = uGround;
  float x0 = XC + 0.075, x1 = XT - 0.030;
  float go = span(s, 0.24, 0.66);
  float head = mix(x0, x1, go * go * (0.4 + 0.6 * go));
  float hold = env(s, T_RISE, T_RISE + 0.12, T_BREAK - 0.02, T_BREAK + 0.20);

  // 1. LE GIVRE AU SOL : la frappe, la fissure qui court, la plaque sous la cible
  if (L >= 1 && inBack()) {
    float k = env(s, 0.20, 0.30, 1.55, 1.9);
    if (p.x > x0 - 0.04 && p.x < head + 0.02) {
      float jag = (fbm(vec2(p.x * 30.0, 1.0)) - 0.5) * 0.030;
      float d = abs(p.y - (G - 0.004) - jag);
      light(CIEL, exp(-d * 190.0) * k * 0.85 * smoothstep(head + 0.015, head - 0.02, p.x));
      light(BLANC, (1.0 - smoothstep(0.0014, 0.0014 + px, d)) * k * smoothstep(head, head - 0.01, p.x) * (1.1 + 1.4 * exp(-(head - p.x) * 14.0)));
      float frost = smoothstep(0.035, 0.004, d + (vnoise(vec2(p.x * 120.0, p.y * 300.0)) - 0.5) * 0.045);
      paint(vec3(0.28, 0.55, 0.85), frost * 0.30 * k);
    }
    vec2 e = vec2(p.x - XT, (p.y - G) / SQ);
    float spread = easeOut(span(s, 0.62, 0.86), 2.0);
    float r = length(e) + (fbm(e * 24.0) - 0.5) * 0.12;
    float plate = smoothstep(0.20 * spread + 0.001, 0.20 * spread - 0.05, r) * step(0.01, spread);
    float cr = 1.0 - smoothstep(0.008, 0.030, abs(fbm(e * 17.0 + 9.0) - 0.5));
    paint(mix(vec3(0.16, 0.40, 0.72), vec3(0.62, 0.86, 1.0), cr), plate * (0.38 + 0.25 * cr) * k);
    light(BLANC, cr * plate * 0.35 * k);
  }
  if (L >= 1 && inFront()) {
    float hit = env(s, 0.16, 0.22, 0.26, 0.46);
    glint(p, vec2(x0, G), 0.14, BLANC, hit * 2.0, px);
    // des flocons aspirés vers la main avant la frappe
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      float k1 = span(s, hash11(fi) * 0.10, 0.20 + hash11(fi + 5.0) * 0.06);
      if (k1 <= 0.0 || k1 >= 1.0) continue;
      float a0 = hash11(fi + 9.0) * TAU, r0 = mix(0.09, 0.20, hash11(fi + 2.0)), k0 = max(k1 - 0.22, 0.0);
      vec2 H = vec2(-0.384, -0.075);
      spark(p, H + r0 * (1.0 - k0) * vec2(cos(a0), sin(a0)), H + r0 * (1.0 - k1) * vec2(cos(a0), sin(a0)), 0.0028, BLANC, 2.0 * sin(PI * k1), px);
    }
    light(CIEL, exp(-length(vec2(p.x - head, (p.y - G) * 2.2)) * 55.0) * step(0.001, go) * (1.0 - step(0.999, go)) * 1.6);
  }

  // 2. LES PETITS CRISTAUX qui se lèvent au passage, puis s'effondrent
  if (L >= 2 && inFront()) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float x = mix(x0 + 0.07, x1 - 0.13, fi / 6.0);
      float passed = span(head - x, 0.0, 0.10);
      float born = 0.24 + 0.42 * sqrt(sat((x - x0) / (x1 - x0)));
      float down = span(s, born + 0.30 + 0.05 * hash11(fi), born + 0.62);
      float h = (0.040 + 0.017 * fi) * (0.60 + 0.90 * hash11(fi + 3.0)) * easeOut(passed, 3.0) * (1.0 - down);
      float lean = (mod(fi, 2.0) < 0.5 ? -0.45 : 0.50) + (hash11(fi + 6.0) - 0.5) * 0.5;
      shard(p, vec2(x, G - 0.012), h, 0.012 + 0.0016 * fi, lean, s, fi + 20.0, 1.0 - down, px);
      // à son pied, un éclat plus court qui part de l'autre côté
      shard(p, vec2(x - 0.020, G - 0.014), h * 0.50, 0.009, -lean * 1.5, s, fi + 33.0, 1.0 - down, px);
    }
  }

  // 3 et 4. LES GRANDS CRISTAUX : derrière la cible les hauts, devant elle les courts
  if (L >= 3 && inBack() && s >= T_RISE - 0.01) {
    crystal(p, G, s, -0.105, 0.34, 0.036, -0.30, 0.03, 1.0, px);
    crystal(p, G, s,  0.098, 0.44, 0.042,  0.24, 0.00, 2.0, px);
    crystal(p, G, s,  0.020, 0.52, 0.034,  0.06, 0.06, 3.0, px);
    crystal(p, G, s,  0.160, 0.24, 0.028,  0.52, 0.07, 4.0, px);
  }
  if (L >= 4 && inFront() && s >= T_RISE - 0.01) {
    crystal(p, G, s, -0.120, 0.17, 0.027, -0.55, 0.01, 5.0, px);
    crystal(p, G, s, -0.050, 0.13, 0.024, -0.14, 0.05, 6.0, px);
    crystal(p, G, s,  0.048, 0.16, 0.030,  0.18, 0.02, 7.0, px);
    crystal(p, G, s,  0.122, 0.11, 0.022,  0.62, 0.08, 8.0, px);
  }

  // 5. LA BRUME froide au ras du sol
  if (L >= 5 && inFront()) {
    float k = env(s, T_RISE, T_RISE + 0.30, 1.55, 1.9);
    vec2 q = vec2((p.x - XT) / 0.26, (p.y - G - 0.02) / 0.07);
    float d = length(q);
    if (k > 0.0 && d < 1.5) {
      float n = warped(vec2(p.x * 13.0 - s * 1.2, p.y * 30.0), s);
      paint(vec3(0.40, 0.62, 0.88), smoothstep(1.2, 0.2, d + (n - 0.5) * 1.8) * 0.34 * k);
    }
  }

  // 6. LES REFLETS : la prise, puis des étoiles qui s'allument une à une
  if (L >= 6 && inFront()) {
    float a = s - T_RISE;
    if (a > 0.0 && a < 0.3) {
      light(BLANC, exp(-length(vec2(p.x - XT, (p.y - G - 0.14) * 0.8)) * 13.0) * (1.0 - span(a, 0.02, 0.18)) * 1.2);
      vec2 e = vec2(p.x - XT, (p.y - G) / SQ);
      float re = length(e), R = 0.06 + 0.36 * easeOut(a / 0.28, 2.4);
      light(CIEL, exp(-abs(re - R) * 80.0) * smoothstep(0.3, 0.9, abs(e.x) / max(re, 1e-4)) * (1.0 - span(a, 0.04, 0.30)) * 1.5);
    }
    vec3 STAR[6] = vec3[6](vec3(0.017, 0.50, 0.86), vec3(-0.105, 0.30, 0.98), vec3(0.205, 0.38, 1.07), vec3(-0.120, 0.15, 1.17), vec3(0.060, 0.14, 1.24), vec3(0.130, 0.24, 1.32));
    for (int i = 0; i < 6; i++) {
      float k = env(s, STAR[i].z - 0.05, STAR[i].z, STAR[i].z + 0.02, STAR[i].z + 0.12);
      glint(p, vec2(XT + STAR[i].x, G + STAR[i].y), 0.052, BLANC, k * 2.2, px);
    }
  }

  // 7. L'ÉCLATEMENT : un éclair froid, des aiguilles de glace jetées au loin
  if (L >= 7 && inFront()) {
    float a = s - T_BREAK;
    if (a > 0.0 && a < 0.5) {
      vec2 C = vec2(XT, G + 0.19);
      light(BLANC, exp(-length(p - C) * 14.0) * (1.0 - span(a, 0.0, 0.10)) * 1.8);
      for (int i = 0; i < 20; i++) {
        float fi = float(i);
        float life = a / mix(0.18, 0.46, hash11(fi + 13.0));
        if (life >= 1.0) continue;
        float ang = hash11(fi + 40.0) * TAU;
        vec2 dir = vec2(cos(ang), sin(ang) * 0.8 + 0.25);
        float sp = mix(0.12, 0.40, hash11(fi + 7.0));
        float l0 = max(life - 0.16, 0.0);
        vec2 q1 = C + dir * sp * easeOut(life, 2.4) + vec2(0.0, -0.18 * life * life);
        vec2 q0 = C + dir * sp * easeOut(l0, 2.4) + vec2(0.0, -0.18 * l0 * l0);
        ray(p, q0, q1, 0.0040 * (1.0 - life * 0.5), CIEL, 2.2 * (1.0 - life * life), px);
      }
    }
  }

  // 8. LA NEIGE qui retombe
  if (L >= 8 && inFront() && s > T_BREAK) {
    float k = 1.0 - span(s, 1.72, 1.9);
    for (int i = 0; i < 22; i++) {
      float fi = float(i);
      float a = s - T_BREAK - hash11(fi + 80.0) * 0.10;
      if (a <= 0.0) continue;
      vec2 q = vec2(XT + (hash11(fi + 81.0) - 0.5) * 0.52 + sin(a * 7.0 + fi) * 0.018, G + 0.10 + hash11(fi + 82.0) * 0.38 - a * (0.12 + 0.18 * hash11(fi + 83.0)));
      if (q.y < G - 0.02) continue;
      light(BLANC, exp(-length(p - q) * 520.0) * 2.4 * k);
    }
  }
}
`;

export function react(t) {
  const s = t * DURATION, clamp = (x) => Math.min(1, Math.max(0, x));
  const lights = [], tint = { ren: [1, 1, 1], foe: [1, 1, 1] };
  const hand = clamp(s / 0.18) * clamp((0.44 - s) / 0.2);
  if (hand > 0) tint.ren = [1 - 0.15 * hand, 1 + 0.12 * hand, 1 + 0.4 * hand];
  if (s < T_RISE) {
    const go = clamp((s - 0.24) / 0.42);
    if (s > 0.14) lights.push([-0.40 + 0.85 * go * go * (0.4 + 0.6 * go), -0.31, 0.25, 0.65, 1, 1.8, 4.5]);
  } else {
    const a = s - T_RISE, rise = Math.max(0, 1 - a / 0.4) ** 2, hold = clamp((1.62 - s) / 0.3);
    const brk = s >= T_BREAK ? Math.max(0, 1 - (s - T_BREAK) / 0.35) ** 2 : 0;
    lights.push([0.48, -0.18, 0.28, 0.66, 1, (1.3 + 1.2 * rise + 1.2 * brk) * hold, 7]);
    const frozen = clamp(a / 0.12) * clamp((1.78 - s) / 0.3);
    tint.foe = [1 - 0.34 * frozen + 0.9 * brk + 0.9 * rise, 1 + 0.08 * frozen + 0.9 * brk + 0.9 * rise, 1 + 0.55 * frozen + 0.9 * brk + 0.9 * rise];
  }
  return { lights, tint };
}
