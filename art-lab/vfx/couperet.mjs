// « Couperet d'ambre » : un effet d'étude, écrit ici de zéro avec la méthode de art-lab/vfx/README.md. Aucune page du jeu ne le charge et
// aucune compétence ne le porte. Une entaille descendante : l'attaquant à gauche, la cible au centre.
// Le repère et ce qu'un effet exporte : voir lib.mjs. Une entaille descendante : l'attaquant à gauche, la cible au centre.
export const NAME = 'Couperet d’ambre';
export const DURATION = 0.9;
export const LAYERS = ['La forme', 'Les deux bords', 'La matière, étirée dans le geste', 'La déchirure', 'Les aplats et l’encre', 'Les accents', 'Les éclats et les étincelles', 'L’impact, le sol et la fumée'];
export const PALETTE = { hot: 0xfff0cf, vif: 0xffa92b, vif2: 0xffa92b, deep: 0xb8461a, ink: 0x120f2c, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: 4.8, focus: [0.04, 0.16], moments: [0.16, 0.24, 0.40] };

export const GLSL = /* glsl */ `
const vec2 CENTER = vec2(-0.58, -0.04);   // le centre de l'arc, derrière la cible
const float RADIUS = 0.60;
const float TH0 = 2.05;                   // départ du geste, haut et en arrière
const float SPAN = 2.95;                  // longueur du geste (radians)
const float WIDTH = 0.30;                 // ventre du croissant
const float GROUND = -0.64;
const float T_SWING = 0.08, T_SETTLE = 0.42, T_HIT = 0.18;

// la poussière au pied du coup : des boules POSÉES À LA MAIN (le hasard les empilait), fondues entre elles
float dust(vec2 p, float t) {
  float field = 10.0;
  for (int i = 0; i < 7; i++) {
    vec4 b = i == 0 ? vec4(-0.27, 0.05, 0.115, 0.00) : i == 1 ? vec4(-0.43, 0.03, 0.075, 0.02) : i == 2 ? vec4(-0.14, 0.04, 0.065, 0.03)
           : i == 3 ? vec4(0.25, 0.05, 0.100, 0.01) : i == 4 ? vec4(0.42, 0.03, 0.068, 0.04) : i == 5 ? vec4(0.13, 0.03, 0.055, 0.02) : vec4(-0.56, 0.02, 0.040, 0.05);
    float life = sat((t - T_HIT - b.w) / 0.62);
    vec2 c = vec2(b.x * (0.55 + 0.75 * easeOut(life, 2.0)), GROUND + b.y + 0.07 * life);
    float rad = b.z * easeOut(life * 4.0, 2.0) * (1.0 - 0.25 * life);
    field = smin(field, length((p - c) * vec2(1.0, 1.25)) - rad, 0.045);
  }
  return field + (vnoise(p * 19.0 + vec2(0.0, -t * 3.0)) - 0.5) * 0.045;
}

void drawFx(vec2 p, float t, int L, float px) {
  // 1. LE TEMPS : un départ explosif puis un long tassement ; la longueur naît courte, s'étire, se rétracte
  float x = sat((t - T_SWING) / (T_SETTLE - T_SWING));
  float head = SPAN * easeOut(x, 3.0) + max(t - T_SWING, 0.0) * 0.30;
  float len = mix(0.35, 2.55, smoothstep(0.0, 0.13, t - T_SWING)) * (1.0 - 0.55 * smoothstep(0.34, 0.66, t));
  float env = smoothstep(T_SWING, T_SWING + 0.03, t) * (1.0 - smoothstep(0.70, 0.82, t));
  float age = smoothstep(0.22, 0.70, t);
  vec2 C = CENTER + vec2(0.08, -0.035) * age;   // la traînée continue d'avancer en se défaisant

  // 2. LE REPÈRE DU GESTE : u de la pointe (0) à la queue (1), v du tranchant (0) vers l'intérieur
  vec2 d = p - C;
  float r = length(d);
  float s = mod(TH0 - angleOf(d), TAU);
  if (s > 5.2) s -= TAU;
  float u = (head - s) / max(len, 1e-3);
  float uc = sat(u);
  float inArc = step(0.0, u) * step(u, 1.0) * step(0.0, s);
  float rOut = RADIUS + 0.045 * sin(uc * 3.14159) - 0.15 * pow(max(uc, 1e-4), 0.85);   // jamais un cercle : la queue rentre
  float w = WIDTH * pow(max(uc, 1e-4), 0.36) * pow(max(1.0 - uc, 0.0), 1.15) * 2.1;    // pointe, ventre, queue effilée
  float v = (rOut - r) / max(w, 1e-3);

  // 3. LA MATIÈRE : le bruit est tiré dans le sens du coup (fin en travers, long en longueur) et il défile vers la queue
  float flow = s * RADIUS * 4.2 - t * 8.0;
  float turb = warped(vec2(flow * 0.75, v * 2.6), t * 2.0);
  float streak = vnoise(vec2(flow * 1.7, v * 17.0 + turb * 3.0));
  float fibre = smoothstep(0.22, 0.80, turb * 0.62 + streak * 0.38);

  // 4. LES DEUX BORDS : le tranchant est net au pixel ; l'autre bord est mou et mangé par le bruit
  float outer = smoothstep(-px, px, rOut - r);
  float inner = L >= 2 ? 1.0 - smoothstep(0.70, 1.05, v - (fibre - 0.5) * (L >= 3 ? 0.85 : 0.0)) : step(v, 1.0);
  float ends = L >= 2 ? smoothstep(0.0, 0.03, u) * (1.0 - smoothstep(0.70, 1.0, u)) : 1.0;
  float body = outer * inner * ends * inArc * step(0.012, w) * env;

  // 5. LA DÉCHIRURE : un seuil qui monte avec l'âge, loin du tranchant et vers la queue ; la matière se troue, elle ne pâlit pas
  float solid = 1.0;
  if (L >= 4) {
    float thr = -0.20 + v * 0.50 + uc * 0.42 + age * 1.45;
    solid = smoothstep(thr - 0.03, thr + 0.03, fibre + 0.30 * (1.0 - sat(v)));
    body *= solid;
  }

  // ---- derrière le coup : le sol et la poussière ----
  float k = sat((t - T_HIT) / 0.30);
  if (L >= 8 && t > T_HIT) {
    // les fissures : le sol est un plan écrasé ; angles et longueurs choisis à la main, un tracé brisé qui s'amincit
    vec2 g = vec2(p.x - 0.02, (p.y - GROUND) / 0.24);
    float grow = easeOut((t - T_HIT) / 0.09, 3.0), stay = 1.0 - smoothstep(0.66, 0.92, t);
    for (int i = 0; i < 6; i++) {
      float a = i == 0 ? 0.50 : i == 1 ? 1.45 : i == 2 ? 2.60 : i == 3 ? 3.80 : i == 4 ? 4.60 : 5.70;
      float ll = (i == 0 ? 0.70 : i == 1 ? 0.32 : i == 2 ? 0.46 : i == 3 ? 0.62 : i == 4 ? 0.30 : 0.44) * grow;
      vec2 q = rot(g, -a);
      if (q.x < 0.0 || q.x > ll) continue;
      float jag = (abs(fract(q.x * 5.5 + float(i) * 0.37) - 0.5) - 0.25) * 0.20 * min(q.x * 3.0, 1.0);   // des angles vifs, pas une vague
      float wd = 0.095 * (1.0 - q.x / max(ll, 1e-3));
      float off = abs(q.y - jag);
      paint(uInk, (1.0 - smoothstep(wd, wd + px * 4.0, off)) * stay);
      light(uVif, exp(-off * 48.0) * (1.0 - q.x / max(ll, 1e-3)) * (1.0 - smoothstep(0.22, 0.50, t)) * 0.8);
    }
    light(uVif, exp(-length(g) * 4.2) * (1.0 - k) * (1.0 - k) * 0.5);

    // la poussière en aplats : un dessus éclairé (là où le champ, un peu plus haut, est déjà dehors), déchirée à la fin
    float field = dust(p, t);
    float lit = smoothstep(-px, px, dust(p + vec2(0.0, 0.030), t));
    float tear = smoothstep(0.34, 0.86, t);
    float puff = (1.0 - smoothstep(-px, px, field)) * step(tear * 1.05 - 0.05, vnoise(p * 12.0 + vec2(0.0, -t * 2.0)));
    paint(mix(uSmoke, uSmokeLit, lit), puff * 0.72);
  }

  // ---- le coup ----
  if (L < 5) {
    // les quatre premières couches se jugent en blanc : forme, bords, matière, déchirure
    float tone = L >= 3 ? 0.18 + 0.95 * sat(1.0 - v * 0.8 - uc * 0.35 + (fibre - 0.5) * 0.9) : 0.85;
    paint(vec3(tone), body);
  } else {
    // 6. LES APLATS : quatre valeurs franches, et un trait d'encre qui sépare le tranchant du corps
    float val = 1.12 - v * 1.05 - uc * 0.50 + (fibre - 0.5) * 0.95;
    vec3 c = val > 0.88 ? uHot * 1.9 * uExposure : val > 0.55 ? uVif * 1.5 * uExposure : val > 0.20 ? uDeep * 1.2 * uExposure : uInk;
    if (v > 0.13 && v < 0.19 && uc < 0.66) c = uInk;
    paint(c, body);
    // le contour d'encre hors du tranchant : ce qui détache la lame d'un fond clair comme d'un fond sombre
    float rim = step(0.0, r - rOut) * (1.0 - smoothstep(0.012, 0.012 + px, r - rOut)) * inArc * env * ends * step(0.012, w) * (1.0 - age);
    paint(uInk, rim * 0.95);
  }

  vec2 headPos = C + (RADIUS + 0.01) * vec2(cos(TH0 - head), sin(TH0 - head));
  // 0. L'ANTICIPATION : des traits qui se resserrent là où le geste va naître
  if (L >= 7 && t < T_SWING + 0.02) {
    vec2 from = CENTER + RADIUS * vec2(cos(TH0), sin(TH0));
    float c = sat(t / T_SWING);
    for (int i = 0; i < 9; i++) {
      float a = float(i) * 0.70 + hash11(float(i) + 90.0) * 0.5;
      float dist = mix(0.34, 0.02, c * c) * mix(0.7, 1.2, hash11(float(i) + 91.0));
      vec2 dir = vec2(cos(a), sin(a));
      float sd = needle(p, from + dir * (dist + 0.11 * (1.0 - c * 0.6)), from + dir * dist, 0.0055);
      light(mix(uVif, uHot, c), (1.0 - smoothstep(-px * 0.5, px, sd)) * 2.2 * smoothstep(0.0, 0.35, c));
    }
    light(uHot, exp(-length(p - from) * 55.0) * c * c * 3.0);
  }
  if (L >= 6) {
    float cut = inArc * env * smoothstep(0.0, 0.02, u) * (1.0 - smoothstep(0.30, 0.85, u));
    light(uHot, exp(-abs(r - (rOut - 0.006)) * 150.0) * cut * 2.0 * (1.0 - age * 0.7));          // le fil du rasoir
    light(uVif, exp(-abs(r - (rOut - 0.05)) * 70.0) * cut * 0.55 * smoothstep(0.55, 0.75, streak));
    light(uVif, exp(-max(r - rOut, 0.0) * 34.0) * step(rOut, r) * cut * 0.35);                  // une aura serrée, pas de brouillard
    float tip = env * (1.0 - smoothstep(0.17, 0.25, t));                                            // la pointe : un éclat net
    vec2 tdir = vec2(sin(TH0 - head), -cos(TH0 - head));
    float glint = min(needle(p, headPos - tdir * 0.07, headPos + tdir * 0.09, 0.011), needle(p, headPos - vec2(-tdir.y, tdir.x) * 0.06, headPos + vec2(-tdir.y, tdir.x) * 0.06, 0.007));
    light(uHot, ((1.0 - smoothstep(-px * 0.5, px, glint)) * 2.4 + exp(-length(p - headPos) * 70.0) * 1.6) * tip);
  }

  if (L >= 7) {
    // les braises de la traînée : une grille dans le repère du geste, une case sur quatre, étirée le long du coup
    vec2 cell = vec2(s * RADIUS * 13.0 - t * 9.0, (r - rOut) * 30.0);
    vec2 id = floor(cell), f = fract(cell) - 0.5;
    float h = hash21(id);
    if (h > 0.76 && inArc > 0.5) {
      vec2 off = (vec2(hash21(id + 5.0), hash21(id + 9.0)) - 0.5) * 0.5;
      float e = length((f - off) * vec2(0.55, 1.9));
      float near = (1.0 - smoothstep(0.02, 0.17, r - rOut)) * step(-0.12, r - rOut);
      light(mix(uVif, uHot, step(0.92, h)), (1.0 - smoothstep(0.10, 0.20, e)) * near * env * (1.0 - uc) * 2.4);
    }
    // les étincelles de l'impact : chacune sa direction, sa vitesse, sa durée ; un trait qui raccourcit et tombe
    if (t > T_HIT) {
      for (int i = 0; i < 26; i++) {
        float fi = float(i);
        float a = hash11(fi) < 0.74 ? mix(-1.25, 0.95, hash11(fi + 40.0)) : mix(1.5, 3.9, hash11(fi + 41.0));  // surtout dans le sens du coup
        float life = (t - T_HIT) / mix(0.20, 0.52, hash11(fi + 13.0));
        if (life >= 1.0) continue;
        vec2 dir = vec2(cos(a), sin(a));
        float reach = mix(0.30, 0.92, hash11(fi + 7.0) * hash11(fi + 8.0) + 0.1);
        vec2 q = dir * (0.04 + reach * easeOut(life, 2.2)) + vec2(0.0, -0.34 * life * life);
        vec2 vel = normalize(dir * reach * (1.0 - life) * 1.8 + vec2(0.0, -0.68 * life) + 1e-5);
        float sl = 0.015 + 0.15 * (1.0 - life) * (1.0 - life);
        float sd = needle(p, q - vel * sl, q, 0.0085 * (1.0 - life * 0.6));
        light(mix(uHot, uVif, sat(life * 1.6)), (1.0 - smoothstep(-px * 0.5, px, sd)) * 2.6 * (1.0 - life * life));
      }
      // les éclats : des losanges à deux faces cernés d'encre, tailles et rotations inégales
      for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float life = (t - T_HIT) / mix(0.34, 0.66, hash11(fi + 61.0));
        if (life >= 1.0) continue;
        float a = mix(-0.9, 2.3, (fi + 0.6 * hash11(fi + 62.0)) / 7.0);
        vec2 c = vec2(cos(a), sin(a)) * (0.07 + mix(0.25, 0.60, hash11(fi + 63.0)) * easeOut(life, 2.0)) + vec2(0.0, -0.42 * life * life);
        vec2 q = rot(p - c, -a + life * mix(-7.0, 7.0, hash11(fi + 64.0)));
        vec2 size = vec2(0.045, 0.017) * mix(0.55, 1.25, hash11(fi + 65.0)) * (1.0 - life * life * 0.8);
        float dm = abs(q.x) / size.x + abs(q.y) / size.y - 1.0;
        float inside = 1.0 - smoothstep(0.0, px / max(size.y, 1e-3), dm);
        paint(dm > -0.30 ? uInk : (q.y > 0.0 ? uHot * 1.5 : uDeep * 1.4) * uExposure, inside);
      }
    }
  }

  if (L >= 8 && t > T_HIT) {
    float ri = length(p), ai = angleOf(p), fade = (1.0 - k) * (1.0 - k);
    light(uHot, exp(-ri * 26.0) * fade * 5.0);                                                   // le point blanc
    vec2 radial = p / max(ri, 1e-3);                                                               // un bruit en rayons, sans couture ni anneaux
    light(uVif, exp(-ri * 11.0) * fade * 1.6 * (0.35 + 1.2 * vnoise(radial * 3.4 + vec2(ri * 5.0 - t * 8.0))));
    // trois lames de lumière aux angles choisis à la main (pas une étoile régulière)
    float reach = easeOut((t - T_HIT) / 0.10, 3.0), thin = fade * (1.0 - 0.4 * k);
    for (int i = 0; i < 3; i++) {
      float a = i == 0 ? -0.62 : i == 1 ? 0.86 : 2.62;
      float ll = (i == 0 ? 0.56 : i == 1 ? 0.44 : 0.30) * reach;
      vec2 dir = vec2(cos(a), sin(a));
      float sd = min(taper(p, vec2(0.0), dir * ll, 0.022 * thin, 0.0), taper(p, vec2(0.0), -dir * ll * 0.45, 0.018 * thin, 0.0));
      light(uHot, (1.0 - smoothstep(-px * 0.5, px, sd)) * thin * 2.8);
    }
    // l'onde : trois arcs courts, d'inégale portée, épais au milieu et pointus aux bouts (un anneau ondulé fermé fait « élastique »)
    for (int i = 0; i < 3; i++) {
      vec3 arc = i == 0 ? vec3(0.30, 0.80, 1.00) : i == 1 ? vec3(2.05, 0.55, 0.80) : vec3(-1.95, 0.70, 1.15);   // direction, demi-ouverture, portée
      float da = mod(ai - arc.x + 9.42477796, TAU) - 3.14159265;
      float win = 1.0 - abs(da) / arc.y;
      if (win <= 0.0) continue;
      float radius = (0.09 + 0.42 * easeOut(k, 2.2)) * arc.z;
      float thick = 0.030 * max(1.0 - k * 1.6, 0.0) * pow(win, 0.8);
      if (thick <= 0.0) continue;
      light(mix(uVif, uHot, 0.45), (1.0 - smoothstep(thick, thick + px, abs(ri - radius))) * fade * 2.4);
    }
  }
}
`;
