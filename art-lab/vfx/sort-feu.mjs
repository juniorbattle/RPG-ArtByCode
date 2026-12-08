// SORT DE FEU, « Boule de braise » (étude, aucune compétence du jeu ne la porte). La commande : Ren incante, la boule naît dans sa main, file
// vers l'adversaire en traînant des flammes, éclate en boules de feu qui se refroidissent en fumée, et la cible BRÛLE ensuite. 2,2 s, l'impact à
// 0,86 s. Image clé : l'éclatement sur la cible, la traînée encore visible derrière.
import { MAGIE, STAGE_MAGIE } from './magie.mjs';

export const NAME = 'Boule de braise';
export const DURATION = 2.2;
export const LAYERS = ['Le sceau', 'La charge dans la main', 'Le trajet et sa traînée', 'L’éclatement', 'La marque au sol', 'Les étincelles', 'La cible brûle', 'La fumée'];
export const PALETTE = { hot: 0xfff0cf, vif: 0xff8a1f, vif2: 0xffd27a, deep: 0xb8300c, ink: 0x120f2c, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.45, moments: [0.2, 0.34, 0.4, 0.47, 0.66] };

const T_THROW = 0.58, T_HIT = 0.86;

export const GLSL = MAGIE + /* glsl */ `
const float DUR = ${DURATION.toFixed(2)};
const float T_THROW = ${T_THROW.toFixed(2)}, T_HIT = ${T_HIT.toFixed(2)};
const vec2 HAND = vec2(-0.382, -0.082);
const vec2 HIT = vec2(0.462, -0.090);

vec2 path(float k) { return mix(HAND, HIT, k) + vec2(0.0, 0.062 * sin(PI * sat(k))); }
float flown(float s) { float k = span(s, T_THROW, T_HIT); return k * (0.35 + 0.65 * k); }   // elle accélère

void ball(vec2 p, vec2 c, vec2 dir, float r, float stretch, float s, float k, float px) {
  if (r <= 0.002 || k <= 0.0) return;
  vec2 q = p - c;
  q = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x)));
  if (q.x < 0.0) q.x /= 1.0 + stretch;
  vec2 f = q / r;
  float d = length(f);
  if (d > 3.2) return;
  float n = warped(vec2(f.x * 1.5 + s * 8.0, f.y * 1.9), s * 3.0);
  float n2 = vnoise(vec2(f.x * 3.5 + s * 15.0, f.y * 5.5));
  float edge = 1.0 + (n - 0.5) * 1.9 + (n2 - 0.5) * 0.6;
  float body = smoothstep(edge + 0.16, edge - 0.30, d);
  flame(sat(0.90 - d * 0.58 + (n - 0.5) * 1.4), body * k);
  light(vec3(1.0, 0.90, 0.62), exp(-d * d * 11.0) * 1.2 * k);
  light(vec3(1.0, 0.30, 0.02), exp(-max(d - 0.6, 0.0) * 2.4) * 0.20 * k);
}

// une langue de feu : large au pied, pointue en haut, elle ondule et se déchire en montant
void tongue(vec2 p, vec2 b, float h, float w, float ph, float s, float k) {
  float u = (p.y - b.y) / h;
  if (u < -0.3 || u > 1.3 || abs(p.x - b.x) > w * 4.0 || k <= 0.0) return;
  float n = vnoise(vec2(p.x * 52.0 + ph * 7.0, p.y * 30.0 - s * 11.0));
  float n2 = vnoise(vec2(p.x * 110.0 - ph * 3.0, p.y * 62.0 - s * 21.0));
  float xc = b.x + sin(u * 4.2 - s * 10.0 + ph) * 0.020 * sat(u);
  float hw = w * sqrt(sat(u + 0.18)) * pow(max(1.08 - u, 0.0), 1.15) * 1.6;
  float d = abs(p.x - xc) / max(hw, 1e-4) + (n - 0.5) * 1.5 + (n2 - 0.5) * 0.7;
  float body = smoothstep(1.05, 0.55, d) * smoothstep(-0.22, 0.10, u) * smoothstep(1.25, 0.70, u + (n - 0.5) * 0.9);
  flame(sat(0.90 - u * 0.62 - d * 0.28 + (n2 - 0.5) * 0.5), body * k);
}

void drawFx(vec2 p, float t, int L, float px) {
  float s = t * DUR, G = uGround;
  float a = s - T_HIT;                                       // l'âge de l'éclatement

  // 1. LE SCEAU sous le lanceur : tracé d'un trait, il tourne, puis s'éteint quand la boule part
  seal(p, vec2(XC + 0.012, G + 0.004), 0.150, s, span(s, 0.0, 0.34), 3, 1, vec3(1.0, 0.22, 0.01), vec3(1.0, 0.62, 0.14), env(s, 0.0, 0.05, 0.62, 0.86), px);

  // 5. LA MARQUE AU SOL sous la cible : du noir, et des braises qui s'éteignent
  if (L >= 5 && a > 0.0 && inBack()) {
    vec2 q = vec2(p.x - HIT.x, (p.y - G) / SQ);
    float n = fbm(q * 26.0), r = length(q) + (n - 0.5) * 0.09;
    float out_ = 1.0 - span(s, 1.75, 2.2);
    paint(vec3(0.004, 0.002, 0.003), smoothstep(0.17, 0.08, r) * 0.60 * out_ * smoothstep(0.0, 0.06, a));
    float crack = 1.0 - smoothstep(0.012, 0.050, abs(fbm(q * 15.0 + 4.0) - 0.5));
    light(vec3(1.0, 0.20, 0.0), crack * smoothstep(0.16, 0.05, r) * (1.0 - span(s, 0.95, 1.9)) * 1.6);
  }

  if (inFront()) {
    // 2. LA CHARGE : des braises aspirées en spirale vers la main, la boule grossit
    if (L >= 2 && s < T_THROW) {
      for (int i = 0; i < 20; i++) {
        float fi = float(i);
        float k = span(s, 0.04 + hash11(fi) * 0.26, 0.34 + hash11(fi + 5.0) * 0.24);
        if (k <= 0.0 || k >= 1.0) continue;
        float a0 = hash11(fi + 9.0) * TAU, r0 = mix(0.10, 0.24, hash11(fi + 2.0));
        float k0 = max(k - 0.13, 0.0);
        vec2 q1 = HAND + r0 * (1.0 - k * k) * vec2(cos(a0 + k * 3.4), sin(a0 + k * 3.4) * 0.85);
        vec2 q0 = HAND + r0 * (1.0 - k0 * k0) * vec2(cos(a0 + k0 * 3.4), sin(a0 + k0 * 3.4) * 0.85);
        spark(p, q0, q1, 0.0034, mix(vec3(1.0, 0.25, 0.0), vec3(1.0, 0.80, 0.35), k), 2.6 * sin(PI * k), px);
      }
      float grow = easeOut(span(s, 0.10, 0.52), 2.0);
      vec2 dir = vec2(cos(s * 13.0), sin(s * 13.0));
      ball(p, HAND, dir, 0.066 * grow * (1.0 + 0.07 * sin(s * 47.0)), 0.0, s, 1.0, px);
      glint(p, HAND, 0.15, vec3(1.0, 0.75, 0.35), env(s, 0.47, 0.54, 0.55, T_THROW) * 2.2, px);
    }

    // 3. LE TRAJET : la boule file, étirée, et laisse des filaments de feu sur son chemin
    if (L >= 3 && s >= T_THROW && s < T_HIT + 0.22) {
      float k = flown(s);
      vec2 c = path(k);
      vec2 dir = normalize(path(min(k + 0.05, 1.0)) - path(max(k - 0.05, 0.0)));
      float gone = span(s, T_HIT, T_HIT + 0.22);
      float tail = min(c.x - HAND.x, 0.50) * (1.0 - gone * 0.5);
      float u = (c.x - p.x) / max(tail, 1e-3);
      if (u > 0.0 && u < 1.0) {
        float kp = (p.x - HAND.x) / (HIT.x - HAND.x);
        float v = p.y - path(kp).y;
        float w = 0.080 * pow(1.0 - u, 0.75) * (1.0 + gone * 0.8);
        float n = warped(vec2(p.x * 13.0 + s * 12.0, v * 34.0), s * 2.0);
        float fil = vnoise(vec2(p.x * 17.0 + s * 26.0, v * 120.0)) * 0.62 + vnoise(vec2(p.x * 34.0 + s * 44.0, v * 260.0)) * 0.38;
        float d = abs(v) / max(w, 1e-4) + (n - 0.5) * 2.0;
        float body = smoothstep(1.15, 0.35, d) * smoothstep(0.26, 0.56, fil + (1.0 - u) * 0.42 - gone * 0.55);
        // la boule partie dans l'éclatement, la tête de la traînée s'effiloche (sinon un bord droit coupe le feu)
        float nose = mix(1.0, smoothstep(0.0, 0.34, u + (n - 0.5) * 0.30), smoothstep(T_HIT - 0.03, T_HIT, s));
        flame(sat(0.92 - u * 0.80 + (fil - 0.5) * 0.8), body * nose * (1.0 - gone * gone));
        light(vec3(1.0, 0.72, 0.30), exp(-abs(v) * 240.0) * (1.0 - u) * (1.0 - u) * 1.3 * nose * (1.0 - gone));
      }
      // des braises qu'elle perd en route
      for (int i = 0; i < 14; i++) {
        float fi = float(i);
        float born = T_THROW + (T_HIT - T_THROW) * (fi + hash11(fi + 70.0)) / 14.0;
        float life = (s - born) / mix(0.16, 0.34, hash11(fi + 71.0));
        if (life <= 0.0 || life >= 1.0) continue;
        vec2 q = path(flown(born)) + vec2(-0.05 * life, (hash11(fi + 72.0) - 0.5) * 0.14 * life - 0.05 * life * life);
        spark(p, q - vec2(0.022 * (1.0 - life), 0.0), q, 0.0030, fireCol(0.85 - life * 0.5), 2.4 * (1.0 - life), px);
      }
      if (s < T_HIT) ball(p, c, dir, 0.082 + 0.016 * k, 1.2, s, 1.0, px);
    }

    // 4. L'ÉCLATEMENT : sept boules posées à la main, creusées par un même bruit ; elles montent, refroidissent, puis se trouent
    if (L >= 4 && a > 0.0 && a < 0.85) {
      float grow = easeOut(a / 0.26, 3.0);
      vec3 PUFF[7] = vec3[7](vec3(0.0, 0.0, 1.0), vec3(-0.075, 0.050, 0.72), vec3(0.066, 0.066, 0.78), vec3(0.006, 0.128, 0.66),
                             vec3(-0.052, -0.058, 0.62), vec3(0.096, -0.030, 0.58), vec3(-0.108, -0.008, 0.50));
      float m = 9.0;
      for (int i = 0; i < 7; i++) {
        vec2 c = HIT + PUFF[i].xy * (0.55 + 1.45 * grow) + vec2(0.0, 0.07 * a * a + 0.07 * a);
        float R = 0.172 * PUFF[i].z * (0.22 + 0.78 * grow) * (1.0 + 0.20 * a);
        m = smin(m, length(p - c) / R, 0.35);
      }
      if (m < 2.2) {
        vec2 q = (p - HIT) * 13.0 / (0.55 + 0.55 * grow);
        float n = warped(q + vec2(0.0, -a * 6.0), a * 2.5);
        float lumps = 1.0 - abs(2.0 * vnoise(q * 2.3 + vec2(3.0, -a * 9.0)) - 1.0);
        float body = smoothstep(1.10, 0.76, m + (n - 0.5) * 1.5 + (lumps - 0.5) * 0.35);
        float cool = smoothstep(0.04, 0.55, a);
        float heat = sat(0.98 - m * 0.52 - cool * 0.66 + (n - 0.5) * 1.8 - lumps * 0.22);
        float thr = smoothstep(0.24, 0.84, a) * 0.78 - 0.06;
        body *= smoothstep(thr - 0.05, thr + 0.05, n);
        // la suie d'abord (elle cache), la flamme par-dessus
        paint(vec3(0.036, 0.016, 0.022), body * smoothstep(0.42, 0.08, heat) * 0.86);
        flame(heat, body * smoothstep(0.04, 0.30, heat));
      }
    }
    if (L >= 4 && a > 0.0 && a < 0.40) {
      float r = length(p - HIT);
      light(vec3(1.0, 0.80, 0.45), exp(-r * 22.0) * (1.0 - span(a, 0.0, 0.09)) * 2.2);
      // des lames de lumière, aux angles choisis
      float RAY[9] = float[9](0.22, 0.95, 1.55, 2.30, 2.95, 3.65, 4.45, 5.25, 5.90);
      for (int i = 0; i < 9; i++) {
        float k = a / (0.13 + 0.07 * hash11(float(i) + 31.0));
        if (k >= 1.0) continue;
        vec2 dir = vec2(cos(RAY[i]), sin(RAY[i]));
        float far = (0.16 + 0.24 * hash11(float(i) + 32.0)) * easeOut(k, 2.0) + 0.05;
        spark(p, HIT + dir * far * (0.25 + 0.65 * k), HIT + dir * far * 1.15, 0.0075 * (1.0 - k), vec3(1.0, 0.70, 0.25), 2.6 * (1.0 - k), px);
      }
      // l'onde au sol : deux arcs, jamais un anneau fermé
      vec2 e = vec2(p.x - HIT.x, (p.y - G) / SQ);
      float re = length(e), R = 0.05 + 0.34 * easeOut(a / 0.34, 2.4);
      float side = smoothstep(0.35, 0.95, abs(e.x) / max(re, 1e-4));
      light(vec3(1.0, 0.45, 0.06), exp(-abs(re - R) * 75.0) * side * (1.0 - span(a, 0.05, 0.36)) * 1.4);
    }

    // 6. LES ÉTINCELLES : jetées surtout au-delà de la cible et vers le haut, elles retombent
    if (L >= 6 && a > 0.0) {
      for (int i = 0; i < 30; i++) {
        float fi = float(i);
        float life = a / mix(0.28, 0.95, hash11(fi + 13.0));
        if (life >= 1.0) continue;
        float ang = mix(-0.5, 3.4, hash11(fi + 40.0));
        float sp = mix(0.14, 0.52, hash11(fi + 7.0));
        float l0 = max(life - 0.07 - 0.06 * (1.0 - life), 0.0);
        vec2 dir = vec2(cos(ang), sin(ang) * 0.9);
        vec2 q1 = HIT + dir * sp * easeOut(life, 2.2) + vec2(0.0, -0.30 * life * life);
        vec2 q0 = HIT + dir * sp * easeOut(l0, 2.2) + vec2(0.0, -0.30 * l0 * l0);
        spark(p, q0, q1, 0.0040 * (1.0 - life * 0.5), fireCol(0.92 - life * 0.55), 2.8 * (1.0 - life * life), px);
      }
    }
  }

  // 7. LA CIBLE BRÛLE : des langues posées sur le corps, les unes derrière lui, les autres devant ; elles reprennent à chaque souffle
  if (L >= 7 && a > 0.05) {
    float k = env(s, 0.98, 1.20, 1.80, 2.16);
    float x = XT;
    if (inBack()) {
      tongue(p, vec2(x - 0.074, G + 0.020), 0.30, 0.036, 1.0, s, k);
      tongue(p, vec2(x + 0.070, G + 0.060), 0.34, 0.040, 2.7, s, k);
      tongue(p, vec2(x + 0.004, G + 0.230), 0.24, 0.034, 4.1, s, k * (0.75 + 0.25 * sin(s * 12.0)));
    }
    if (inFront()) {
      tongue(p, vec2(x - 0.052, G + 0.004), 0.13 * (0.85 + 0.3 * sin(s * 7.0)), 0.027, 5.3, s, k * 0.90);
      tongue(p, vec2(x - 0.004, G - 0.008), 0.09 * (0.85 + 0.3 * sin(s * 9.5 + 1.0)), 0.038, 1.9, s, k * 0.88);
      tongue(p, vec2(x + 0.046, G + 0.006), 0.19 * (0.80 + 0.3 * sin(s * 8.0 + 2.4)), 0.025, 0.4, s, k * 0.90);
      tongue(p, vec2(x - 0.022, G + 0.100), 0.15 * (0.80 + 0.3 * sin(s * 10.5 + 4.0)), 0.016, 7.4, s, k * 0.72);
      tongue(p, vec2(x + 0.070, G + 0.150), 0.13, 0.018, 3.2, s, k * 0.80 * (0.7 + 0.3 * sin(s * 9.0 + 2.0)));
      tongue(p, vec2(x - 0.060, G + 0.190), 0.12, 0.017, 6.0, s, k * 0.80 * (0.7 + 0.3 * sin(s * 11.0)));
      // des flammèches qui s'élèvent
      for (int i = 0; i < 16; i++) {
        float fi = float(i);
        float life = fract((s - 0.9) * mix(0.9, 1.7, hash11(fi + 60.0)) + hash11(fi + 61.0));
        vec2 q = vec2(x + (hash11(fi + 62.0) - 0.5) * 0.20 + sin(life * 8.0 + fi) * 0.016, G + 0.05 + life * mix(0.26, 0.52, hash11(fi + 63.0)));
        spark(p, q - vec2(0.0, 0.020 * (1.0 - life)), q, 0.0026, fireCol(0.9 - life * 0.45), 2.3 * k * sin(PI * life), px);
      }
    }
    light(vec3(1.0, 0.24, 0.0), exp(-length(vec2((p.x - x) * 1.5, p.y - G - 0.13)) * 9.0) * k * (inFront() ? 0.16 : 0.0));
  }

  // 8. LA FUMÉE : des boules sombres, fondues, au-dessus de la cible
  if (L >= 8 && a > 0.18 && inBack()) {
    vec3 SM[6] = vec3[6](vec3(-0.03, 0.10, 0.00), vec3(0.04, 0.12, 0.12), vec3(-0.01, 0.13, 0.25), vec3(0.06, 0.11, 0.40), vec3(-0.05, 0.12, 0.52), vec3(0.02, 0.11, 0.66));
    for (int i = 0; i < 6; i++) {
      float life = (a - 0.18 - SM[i].z) / 0.70;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 c = vec2(HIT.x + SM[i].x * (1.0 + life) + 0.04 * life, HIT.y + SM[i].y * 0.5 + life * 0.30);
      float R = 0.045 + 0.065 * life;
      float d = length(p - c) / R;
      if (d > 1.8) continue;
      float n = fbm((p - c) * 24.0 + float(i) * 3.0);
      float body = smoothstep(1.1, 0.55, d + (n - 0.5) * 1.6) * smoothstep(life * 0.75 - 0.05, life * 0.75 + 0.08, n);
      float lit = sat(0.5 - (p.y - c.y) / R * 0.6);          // éclairée par en dessous, par le feu
      paint(mix(uSmoke * 0.55, vec3(0.22, 0.05, 0.01), lit * (1.0 - life)), body * 0.74);
    }
  }
}
`;

/** ce que le sort fait à la scène : sa lumière dans l'arène (x, y du repère, couleur, force, portée en unités) et la teinte des combattants */
export function react(t) {
  const s = t * DURATION, clamp = (x) => Math.min(1, Math.max(0, x)), flick = 0.86 + 0.14 * Math.sin(s * 37) * Math.sin(s * 23);
  const a = s - T_HIT, lights = [], tint = { ren: [1, 1, 1], foe: [1, 1, 1] };
  if (s < T_THROW) {
    const k = clamp((s - 0.08) / 0.45);
    lights.push([-0.38, -0.08, 1, 0.42, 0.08, 2.4 * k * flick, 5]);
    tint.ren = [1 + 0.55 * k, 1 + 0.16 * k, 1 - 0.08 * k];
  } else if (a < 0) {
    const k = clamp((s - T_THROW) / (T_HIT - T_THROW)), f = k * (0.35 + 0.65 * k);
    lights.push([-0.38 + 0.84 * f, -0.08 + 0.062 * Math.sin(Math.PI * f), 1, 0.45, 0.08, 2.6, 5.5]);
  }
  if (a >= 0) {
    const blast = Math.max(0, 1 - a / 0.55) ** 1.5, fire = clamp((a - 0.1) / 0.2) * clamp((2.16 - s) / 0.36);
    lights.push([0.46, -0.02, 1, 0.46, 0.10, 2.2 * blast, 10]);
    lights.push([0.46, -0.22, 1, 0.32, 0.05, 1.7 * fire * flick, 5]);
    tint.foe = [1 + 0.9 * blast + 0.45 * fire * flick, 1 + 0.25 * blast + 0.02 * fire, 1 - 0.1 * blast - 0.22 * fire];
  }
  return { lights, tint };
}
