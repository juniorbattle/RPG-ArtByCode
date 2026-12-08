// Les attaques des rivaux, en essai (rien dans le jeu) : les sept attaques signatures dans le style « L'éclat » (le rendu de lumière du jeu,
// src/arena/fx/eclatShapes.ts, lu ici, jamais recopié), UNE STRUCTURE chacune, qu'on ne confonde ni entre elles ni avec les six de Ren.
// La commande (08/12/2026, « Oui, un essai ») : le rival frappe Ren, de la droite ; chaque attaque se reconnaît à son trajet.
//   chute    Marek, Chute de Fer            une masse tombe DE TRÈS HAUT jusqu'au sol, le fer jaillit en gouttes, une cicatrice rougie refroidit
//   temple   Ilse, Frappe du Temple         une lance de lumière descend, une traverse s'ouvre : une CROIX, et la lumière se couche au sol
//   sauvage  Tobin, Coup sauvage            quatre moulinets désordonnés, chacun D'UN AUTRE CÔTÉ, puis une volée d'éclats
//   nord     Rhosk, Taille du Nord          une immense taille À PLAT, puis la glace jaillit du sol dent après dent
//   riposte  Cassius, Riposte dorée         la parade, une BOUCLE autour de la lame, puis la pointe remonte en travers ; le venin goutte
//   epaule   Orla, Coup d'épaule des docks  aucune lame : un FRONT bombé qui pousse, s'écrase et se rompt ; des planches arrachées
//   lame     Vessa, Fente de la Lame-Vive   TROIS PIQÛRES de trois hauteurs, coup sur coup, puis le retrait d'un coup de poignet
// Chaque définition a la forme de celles du jeu (ECLAT_SHAPES) : y entrer, ce sera la recopier là-bas et la retirer d'ici.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

/** une goutte lourde de a vers b, le ventre près de b : sa largeur finit en pente douce (l’aiguille du style rétrécit d’un coup à sa tête et,
 *  sur un trait très large, son halo se coupait d’une ligne droite) */
const GOUTTE = /* glsl */ `
vec3 drop(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6);
  float h = sat(dot(pa, ba) / l2);
  return vec3(length(pa - ba * h) - w * 6.75 * h * h * (1.0 - h), h, (ba.x * pa.y - ba.y * pa.x) / (sqrt(l2) * max(w, 1e-4)));
}
`;

/** un éclat de glace fait de lumière, du pied a à la pointe b : une face vive, une face sombre, l’arête, les bords (des flancs droits qui s’écartent,
 *  puis deux faces qui se rejoignent) */
const CRISTAL = /* glsl */ `
void prism(vec2 p, vec2 a, vec2 b, float w, float k, float px) {
  if (k <= 0.0 || w <= 0.002) return;
  vec2 ba = b - a, pa = p - a;
  float len = max(length(ba), 1e-4);
  vec2 ax = ba / len;
  float u = dot(pa, ax) / len, v = dot(pa, vec2(ax.y, -ax.x)) / w;
  float prof = u < 0.66 ? mix(0.70, 1.0, sat(u / 0.66)) : mix(1.0, 0.0, sat((u - 0.66) / 0.34));
  float away = length(vec2((u - sat(u)) * len, max(abs(v) - prof, 0.0) * w));
  if (away > 0.22) return;
  float pw = px / w;
  float on = smoothstep(-0.10, 0.10, u) * (1.0 - smoothstep(0.985, 1.0, u));
  float inside = smoothstep(prof + pw, prof - pw, abs(v)) * on;
  float face = smoothstep(-0.12 - pw, -0.12 + pw, v);
  glow(mix(gBody, uDeep, 0.1 + 0.7 * face), inside * (1.0 - 0.45 * face) * k, 0.55);
  glow(mix(gBody, uHot, 0.75), exp(-abs(abs(v) - prof) * w * 95.0) * on * (1.15 - 0.55 * face) * k, 0.25);
  glow(uHot, exp(-abs(v + 0.12) * w * 140.0) * inside * 1.15 * k, 0.2);
  glow(uHot, exp(-length(vec2((u - 1.0) * len, v * w)) * 60.0) * 0.9 * k, 0.2);
  glow(gBody, exp(-away * 24.0) * 0.28 * k * gEdge, 0.15);
}
`;

const CHUTE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 1.0 : 0.17;
  float floorY = uGround + 0.03;
  vec2 g = vec2(0.0, floorY);
  // l'appel : un point haut où des traits se rassemblent
  if (L >= 5 && sec < 0.1) {
    float k = sat(sec / 0.07);
    vec2 top = vec2(0.0, 0.76);
    shine(glint(p, top, 0.08 + 0.13 * k, 0.012 + 0.022 * k, 0.4), 0.012 + 0.022 * k, 1.0);
    for (int i = 0; i < 4; i++) {
      float a = i == 0 ? 0.2 : i == 1 ? 1.25 : i == 2 ? 2.7 : 3.5;
      vec2 d = vec2(cos(a), sin(a));
      float far_ = 0.34 * (1.0 - k) + 0.07;
      shine(blade(p, top + d * (far_ + 0.16 * (1.0 - k)), top + d * far_, 0.013), 0.013, k);
    }
  }
  // la masse : un coin de fer rouge, de très haut jusqu'au sol
  float head = mix(0.78, floorY, pow(sat((sec - 0.06) / 0.09), 2.2));
  float tail = mix(0.96, floorY + 0.06, pow(sat((sec - 0.11) / 0.22), 1.3));
  float w = 0.15 * (1.0 - 0.7 * sat((sec - 0.17) / 0.22));
  if (sec > 0.055 && tail - head > 0.05) shine(drop(p, vec2(0.0, tail), vec2(0.0, head - 0.05), w), w, 1.0);
  if (L >= 5 && sec > 0.07 && sec < 0.3) {
    float k = 1.0 - sat((sec - 0.15) / 0.15);
    shine(blade(p, vec2(-0.20, tail), vec2(-0.13, mix(head, tail, 0.25)), 0.017 * k), 0.017 * k, k);
    shine(blade(p, vec2(0.22, tail - 0.1), vec2(0.16, mix(head, tail, 0.45)), 0.013 * k), 0.013 * k, k);
  }
  float s = L >= 2 ? sec - 0.15 : 0.05;
  if (s <= 0.0) return;
  // le choc : deux ondes couchées, ouvertes, qui courent au sol
  if (L >= 3 && s < 0.3) {
    float grow = easeOut(s / 0.22, 2.2), k = 1.0 - sat(s / 0.3);
    vec2 r = vec2(0.22 + 0.70 * grow, 0.05 + 0.10 * grow);
    float ww = 0.052 * k;
    shine(join(bow(p, g + vec2(0.0, 0.03), r, 3.14159265, 0.95, ww), bow(p, g + vec2(0.0, 0.03), r, 0.0, 0.95, ww)), ww, k);
  }
  if (L >= 3 && s < 0.13) {
    float k = 1.0 - s / 0.13;
    shine(glint(p, g + vec2(0.0, 0.06), 0.48 * (0.5 + 0.5 * k), 0.052 * k, 0.0), 0.052 * k, 1.0);
  }
  // la cicatrice rougie, qui refroidit longtemps
  if (L >= 4) {
    float fade = 1.0 - sat((s - 0.28) / 0.54);
    float grow = easeOut(s / 0.1, 2.0);
    float wc = 0.034 * fade;
    if (wc > 0.002) shine(join(lens(p, g + vec2(-0.64, 0.01) * grow, g + vec2(0.06, -0.012), wc), lens(p, g + vec2(-0.05, -0.012), g + vec2(0.56, 0.03) * grow, wc * 0.8)), wc, 0.8 * fade);
  }
  // les gouttes de fer : elles jaillissent en cloche et retombent
  if (L >= 4) {
    for (int i = 0; i < 9; i++) {
      if (uFew > 0.5 && mod(float(i), 3.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.01 - hash11(fi + 31.0) * 0.05) / mix(0.42, 0.72, hash11(fi + 32.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float side = mod(fi, 2.0) < 0.5 ? -1.0 : 1.0;
      float vx = side * (0.16 + 0.66 * hash11(fi + 33.0));
      float vy = 1.05 + 1.05 * hash11(fi + 34.0);
      float tt = life * 0.62;
      vec2 at = g + vec2(side * 0.06, 0.04) + vec2(vx * tt, vy * tt - 2.1 * tt * tt);
      vec2 dir = normalize(vec2(vx, vy - 4.2 * tt) + vec2(1e-5));
      float wd = 0.032 * (1.0 - life * 0.7) * (0.6 + 0.6 * hash11(fi + 35.0));
      float len = 0.07 + 0.05 * (1.0 - life);
      if (at.y > floorY - 0.01) shine(blade(p, at - dir * len, at + dir * len * 0.4, wd), wd, 1.0 - life * life);
    }
  }
}
`;

const TEMPLE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.95 : 0.2;
  float floorY = uGround + 0.03;
  float apex = 0.70;
  vec2 cross_ = vec2(0.0, 0.14);
  // l'auréole : deux arcs ouverts, très haut
  if (L >= 5 && sec < 0.46) {
    float grow = easeOut(sec / 0.1, 2.2), k = 1.0 - sat((sec - 0.22) / 0.24);
    vec2 r = vec2(0.10 + 0.24 * grow, 0.03 + 0.07 * grow);
    float w = 0.024 * k;
    shine(join(bow(p, vec2(0.0, apex), r, 1.5708, 1.2, w), bow(p, vec2(0.0, apex), r, -1.5708, 1.2, w)), w, k);
  }
  // la lance de lumière, du haut jusqu'au sol
  float head = mix(apex, floorY, easeOut((sec - 0.07) / 0.05, 2.0));
  float fade = 1.0 - sat((sec - 0.22) / 0.36);
  float w = 0.062 * (0.3 + 0.7 * fade);
  if (sec > 0.07 && fade > 0.0) shine(lens(p, vec2(0.0, 0.96), vec2(0.0, head - 0.10), w), w, 0.84 * fade);
  float s = L >= 2 ? sec - 0.12 : 0.06;
  if (s <= 0.0) return;
  // la traverse : à hauteur de poitrine, elle s'ouvre d'un coup
  if (L >= 3 && s < 0.5) {
    float grow = easeOut(s / 0.045, 2.6), k = 1.0 - sat((s - 0.12) / 0.38);
    float wa = 0.048 * k;
    shine(join(lens(p, cross_ + vec2(-0.72, 0.0) * grow, cross_ + vec2(0.10, 0.0), wa), lens(p, cross_ + vec2(0.72, 0.0) * grow, cross_ - vec2(0.10, 0.0), wa)), wa, 0.84 * k);
  }
  // l'éblouissement, très bref
  if (L >= 3 && s < 0.14) {
    float k = 1.0 - s / 0.14;
    shine(glint(p, cross_, 0.36 * k + 0.06, 0.028 * k, 0.785), 0.028 * k, 0.9);
  }
  // la lumière couchée au sol : cinq rais autour du pied de la lance
  if (L >= 4) {
    float grow = easeOut(s / 0.1, 2.2), k = 1.0 - sat((s - 0.18) / 0.48);
    float wr = 0.028 * k;
    if (wr > 0.002) {
      for (int i = 0; i < 5; i++) {
        float a = i == 0 ? 3.1416 : i == 1 ? 3.75 : i == 2 ? 4.55 : i == 3 ? 5.65 : 0.0;
        float len = (i == 0 || i == 4) ? 0.64 : i == 2 ? 0.40 : 0.46;
        vec2 d = vec2(cos(a), sin(a) * 0.26);
        vec2 foot = vec2(0.0, floorY + 0.03);
        shine(blade(p, foot + d * len * grow, foot + d * 0.04, wr), wr, k);
      }
    }
  }
  // les paillettes qui remontent le long de la lance
  if (L >= 5) {
    for (int i = 0; i < 7; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.10 - hash11(fi + 51.0) * 0.16) / 0.42;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((hash11(fi + 52.0) - 0.5) * 0.62, floorY + 0.12 + hash11(fi + 53.0) * 0.45 + 0.5 * easeOut(life, 1.6));
      float wm = 0.012 * (1.0 - life);
      shine(glint(p, at, 0.045, wm, 0.0), wm, 1.0 - life);
    }
  }
}
`;

const SAUVAGE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.7;
  // quatre moulinets, chacun d'un autre côté, chacun doublé d'une griffure plus courte : une arme qui ratisse
  for (int i = 0; i < 4; i++) {
    if (L < 2 && i != 3) continue;
    float born = i == 0 ? 0.0 : i == 1 ? 0.075 : i == 2 ? 0.15 : 0.235;
    float s = L >= 2 ? sec - born : 0.06;
    if (s <= 0.0 || s > 0.3) continue;
    vec2 c = i == 0 ? vec2(-0.42, -0.22) : i == 1 ? vec2(0.36, -0.30) : i == 2 ? vec2(0.05, 0.62) : vec2(-0.46, 0.06);
    vec2 r = i == 0 ? vec2(0.66, 0.62) : i == 1 ? vec2(0.58, 0.72) : i == 2 ? vec2(0.82, 0.70) : vec2(0.62, 0.58);
    float a0 = i == 0 ? 2.05 : i == 1 ? 0.35 : i == 2 ? 3.75 : 2.5;
    float a1 = i == 0 ? -0.25 : i == 1 ? 2.75 : i == 2 ? 5.55 : -0.75;
    float head = easeOut(s / 0.045, 2.2), tail = pow(sat((s - 0.055) / 0.2), 1.3);
    float w = (i == 3 ? 0.115 : 0.07) * (1.0 - 0.5 * sat((s - 0.1) / 0.18));
    if (head - tail > 0.02) shine(arcBlade(p, c, r, mix(a0, a1, tail), mix(a0, a1, head), w), w, 1.0);
    float h2 = easeOut((s - 0.012) / 0.05, 2.2), t2 = pow(sat((s - 0.045) / 0.16), 1.2);
    if (L >= 5 && h2 - t2 > 0.03) shine(arcBlade(p, c + vec2(0.05, -0.03), r * (i == 2 ? 1.16 : 0.80), mix(a0, a1, 0.18 + 0.7 * t2), mix(a0, a1, 0.18 + 0.7 * h2), w * 0.36), w * 0.36, 0.9);
  }
  // un éclat à chaque coup, jamais au même endroit
  if (L >= 3) {
    for (int i = 0; i < 4; i++) {
      float born = i == 0 ? 0.025 : i == 1 ? 0.10 : i == 2 ? 0.175 : 0.265;
      float life = (sec - born) / 0.1;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = i == 0 ? vec2(0.14, 0.04) : i == 1 ? vec2(-0.12, -0.14) : i == 2 ? vec2(0.02, 0.20) : vec2(0.06, -0.04);
      float k = 1.0 - life, len = i == 3 ? 0.40 : 0.22;
      shine(glint(p, at, len * (0.4 + 0.6 * k), 0.026 * k, 0.5 + 1.1 * float(i)), 0.026 * k, k);
    }
  }
  // la volée d'éclats, dans tous les sens, après le dernier
  if (L >= 4) {
    for (int i = 0; i < 9; i++) {
      if (uFew > 0.5 && mod(float(i), 3.0) > 0.5) continue;
      float fi = float(i);
      float life = (sec - 0.27 - hash11(fi + 61.0) * 0.05) / mix(0.22, 0.38, hash11(fi + 62.0));
      if (life <= 0.0 || life >= 1.0) continue;
      // trois gerbes inégales (haut à droite, bas à droite, haut à gauche), pas une couronne
      float a = (i < 4 ? 0.55 : i < 7 ? -0.75 : 2.45) + (hash11(fi + 63.0) - 0.5) * 0.9;
      vec2 dir = vec2(cos(a), sin(a));
      float reach = 0.18 + 0.75 * hash11(fi + 64.0);
      vec2 at = vec2(0.04, 0.0) + dir * (0.08 + reach * easeOut(life, 2.0)) + vec2(0.0, -0.5 * life * life);
      float ws = (0.016 + 0.022 * hash11(fi + 65.0)) * (1.0 - life);
      vec2 along = normalize(dir * reach * (1.0 - life) + vec2(1e-5, -0.5 * life));
      shine(lens(p, at - along * (0.05 + 0.08 * reach), at + along * 0.05, ws), ws, 1.0 - life * life);
    }
  }
}
`;

const NORD = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.9 : 0.2;
  float floorY = uGround + 0.02;
  // la grande taille : à plat, d'un bord à l'autre, elle plonge puis remonte
  vec2 c = vec2(-0.04, 0.20), r = vec2(0.86, 0.34);
  float A0 = 2.85, A1 = 6.10;
  float head = L >= 2 ? easeOut(sec / 0.075, 2.4) : 1.0;
  float tail = L >= 2 ? pow(sat((sec - 0.11) / 0.28), 1.4) : 0.0;
  float w = 0.125 * (1.0 - 0.6 * sat((sec - 0.17) / 0.24));
  if (head - tail > 0.015) shine(arcBlade(p, c, r, mix(A0, A1, tail), mix(A0, A1, head), w), w, 1.0);
  if (L >= 5) {
    float h2 = easeOut((sec - 0.02) / 0.08, 2.4), t2 = pow(sat((sec - 0.09) / 0.24), 1.2);
    if (h2 - t2 > 0.015) shine(arcBlade(p, c + vec2(0.04, -0.06), r * 1.1, mix(3.1, 5.8, t2), mix(3.1, 5.8, h2), 0.03), 0.03, 0.9);
  }
  // la glace jaillit du sol en deux bouquets, l'un après l'autre dans le sens du coup, puis se brise
  if (L >= 4) {
    for (int i = 0; i < 7; i++) {
      float born = i == 0 ? 0.075 : i == 1 ? 0.09 : i == 2 ? 0.105 : i == 3 ? 0.14 : i == 4 ? 0.155 : i == 5 ? 0.17 : 0.19;
      float s = sec - born;
      if (s <= 0.0) continue;
      float gone = sat((s - 0.36) / 0.22);
      if (gone >= 1.0) continue;
      // l'angle depuis la verticale (vers l'arrière de la cible : positif), la longueur, le pied
      float a = i == 0 ? -0.50 : i == 1 ? -0.06 : i == 2 ? 0.40 : i == 3 ? -0.30 : i == 4 ? 0.10 : i == 5 ? 0.52 : 0.95;
      float len = i == 0 ? 0.27 : i == 1 ? 0.46 : i == 2 ? 0.30 : i == 3 ? 0.38 : i == 4 ? 0.68 : i == 5 ? 0.50 : 0.30;
      vec2 base = vec2(i < 3 ? -0.17 : 0.42, floorY) + vec2(a * 0.15, 0.0);
      vec2 dir = vec2(sin(a), cos(a));
      vec2 tip = base + dir * len * easeOut(s / 0.055, 3.0);
      float wi = (0.020 + 0.070 * len) * (1.0 - 0.7 * gone);
      prism(p, mix(base, tip, 0.5 * gone), tip, wi, 1.0 - gone * gone, px);
    }
  }
  // le grésil chassé derrière la cible
  if (L >= 5) {
    for (int i = 0; i < 8; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (sec - 0.14 - hash11(fi + 71.0) * 0.2) / 0.5;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2(-0.1 + 0.8 * hash11(fi + 72.0) + 0.2 * life, floorY + 0.2 + 0.55 * hash11(fi + 73.0) - 0.22 * life * life + 0.12 * life);
      float wm = 0.014 * (1.0 - life);
      shine(glint(p, at, 0.045, wm, 0.6), wm, 1.0 - life);
    }
  }
}
`;

const RIPOSTE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.75 : 0.2;
  vec2 parry = vec2(-0.42, 0.12);
  // la parade : une croix sèche en avant de la cible
  if (L >= 3 && sec < 0.13) {
    float k = 1.0 - sat((sec - 0.03) / 0.1);
    shine(glint(p, parry, 0.28 * k + 0.04, 0.028 * k, 0.785), 0.028 * k, 1.0);
  }
  // la boucle : le poignet roule autour de la lame adverse
  float s1 = L >= 2 ? sec - 0.02 : 0.11;
  if (s1 > 0.0) {
    float head = easeOut(s1 / 0.11, 1.5), tail = pow(sat((s1 - 0.09) / 0.2), 1.2);
    float w = 0.036 * (1.0 - 0.5 * sat((s1 - 0.14) / 0.16));
    if (head - tail > 0.02) shine(arcBlade(p, vec2(-0.42, -0.08), vec2(0.20, 0.20), 1.5708 + 5.4 * tail, 1.5708 + 5.4 * head, w), w, 1.0);
  }
  // puis la pointe remonte en travers, à travers le corps
  vec2 a = vec2(-0.50, -0.36), b = vec2(0.64, 0.40);
  float s2 = L >= 2 ? sec - 0.13 : 0.07;
  if (s2 > 0.0) {
    float head = easeOut(s2 / 0.045, 2.6), tail = pow(sat((s2 - 0.09) / 0.27), 1.4);
    float w = 0.072 * (1.0 - 0.6 * sat((s2 - 0.15) / 0.2));
    if (head - tail > 0.02) shine(blade(p, mix(a, b, tail), mix(a, b, head), w), w, 1.0);
    // le fleuron au bout : un petit crochet d'or
    if (L >= 5 && s2 > 0.03 && s2 < 0.3) {
      float h3 = easeOut((s2 - 0.03) / 0.08, 2.0), k = 1.0 - sat((s2 - 0.14) / 0.16);
      float wf = 0.026 * k;
      shine(arcBlade(p, b + vec2(-0.10, 0.02), vec2(0.12, 0.12), -0.3, -0.3 + 3.9 * h3, wf), wf, k);
    }
  }
  // le venin : des gouttes lourdes qui tombent de la trace
  if (L >= 4) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (sec - 0.19 - hash11(fi + 81.0) * 0.18) / mix(0.28, 0.46, hash11(fi + 84.0));
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = mix(a, b, 0.24 + 0.12 * fi + 0.09 * (hash11(fi + 85.0) - 0.5)) + vec2((hash11(fi + 82.0) - 0.5) * 0.22, -0.02 - (0.28 + 0.4 * hash11(fi + 83.0)) * life * life);
      float wd = (0.016 + 0.022 * hash11(fi + 86.0)) * (1.0 - 0.6 * life);
      shine(blade(p, at + vec2(0.0, 0.04 + 0.09 * life), at, wd), wd, 1.0 - life * life);
    }
  }
}
`;

const EPAULE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.7 : 0.1;
  float floorY = uGround + 0.025;
  // l'élan : des traits à l'horizontale qui arrivent de loin
  if (L >= 5 && sec < 0.17) {
    float k = 1.0 - sat((sec - 0.07) / 0.1);
    for (int i = 0; i < 4; i++) {
      float y = i == 0 ? 0.38 : i == 1 ? 0.11 : i == 2 ? -0.19 : -0.30;
      float len = i == 0 ? 0.28 : i == 1 ? 0.66 : i == 2 ? 0.46 : 0.20;
      float hx = mix(-0.75, i == 0 ? -0.34 : i == 1 ? -0.22 : i == 2 ? -0.40 : -0.52, easeOut((sec - 0.008 * float(i)) / 0.055, 2.0));
      float wl = (i == 1 ? 0.028 : 0.015) * k;
      shine(blade(p, vec2(hx - len, y), vec2(hx, y), wl), wl, k);
    }
  }
  // l'épaule : un front épais et bombé rentre dans la cible, s'écrase, puis se rompt en deux
  float push = easeOut(sec / 0.065, 2.0);
  float squash = sat((sec - 0.05) / 0.1);
  float split = sat((sec - 0.15) / 0.2);
  float fade = 1.0 - sat((sec - 0.15) / 0.22);
  vec2 c = vec2(mix(-0.74, -0.20, push), 0.0);
  vec2 r = vec2(mix(0.36, 0.22, squash), mix(0.40, 0.62, squash));
  float w = 0.135 * fade;
  if (fade > 0.0) {
    if (split <= 0.0) shine(bow(p, c, r, 0.0, 1.3, w), w, 1.0);
    else {
      vec2 off = vec2(0.08, 0.24) * split;
      shine(join(bow(p, c + off, r, 0.72, 0.55, w), bow(p, c + vec2(off.x, -off.y), r, -0.72, 0.55, w)), w, fade);
    }
  }
  // le choc : des coins courts et larges, presque tous vers l'arrière de la cible
  float s = L >= 2 ? sec - 0.06 : 0.04;
  if (L >= 3 && s > 0.0 && s < 0.2) {
    float k = 1.0 - sat((s - 0.05) / 0.15), out_ = easeOut(s / 0.06, 2.4);
    for (int i = 0; i < 6; i++) {
      float a = i == 0 ? -1.1 : i == 1 ? -0.55 : i == 2 ? -0.08 : i == 3 ? 0.42 : i == 4 ? 0.98 : 2.35;
      float len = i == 2 ? 0.52 : i == 0 ? 0.28 : i == 5 ? 0.22 : 0.38;
      vec2 d = vec2(cos(a), sin(a));
      vec2 base = vec2(0.04, 0.0) + d * (0.10 + 0.12 * out_);
      float wc = 0.058 * k * (len + 0.35);
      shine(blade(p, base + d * len * out_, base, wc), wc, k);
    }
  }
  // les planches des quais : arrachées, elles tournoient et retombent
  if (L >= 4) {
    for (int i = 0; i < 5; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3)) continue;
      float fi = float(i);
      float life = (sec - 0.085 - hash11(fi + 41.0) * 0.05) / mix(0.40, 0.56, hash11(fi + 42.0));
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 v = vec2(0.55 + 0.85 * hash11(fi + 43.0), 1.45 - 0.45 * fi + 0.2 * hash11(fi + 44.0));
      vec2 at = vec2(0.10 + 0.03 * fi, 0.10 - 0.08 * fi) + v * life * 0.58 + vec2(0.0, -1.1) * life * life;
      float spin = fi * 1.7 + life * (8.0 - fi);
      vec2 d = vec2(cos(spin), sin(spin));
      float wp = 0.036 * (1.0 - life * 0.5);
      if (at.y > floorY) shine(lens(p, at - d * 0.09, at + d * 0.09, wp), wp, 1.0 - life * life);
    }
  }
  // la poussière chassée au pied : des traînées basses, inégales
  if (L >= 4 && s > 0.0 && s < 0.4) {
    float grow = easeOut(s / 0.28, 2.0), k = 1.0 - sat(s / 0.4);
    float wg = 0.030 * k;
    vec2 foot = vec2(0.10, floorY + 0.02);
    shine(join(blade(p, foot, foot + vec2(0.72, 0.01) * grow, wg), blade(p, foot + vec2(0.02, 0.05), foot + vec2(0.40, 0.14) * grow + vec2(0.02, 0.05), wg * 0.7)), wg, 0.8 * k);
    shine(blade(p, foot + vec2(-0.14, 0.0), foot + vec2(-0.14 - 0.24 * grow, 0.03), wg * 0.6), wg * 0.6, 0.7 * k);
  }
}
`;

const LAME = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.55 : 0.14;
  // trois piqûres, de trois hauteurs, coup sur coup
  for (int i = 0; i < 3; i++) {
    float s = L >= 2 ? sec - 0.052 * float(i) : 0.05;
    if (s <= 0.0 || s > 0.27) continue;
    vec2 a = i == 0 ? vec2(-0.84, 0.50) : i == 1 ? vec2(-0.86, -0.42) : vec2(-0.92, -0.12);
    vec2 b = i == 0 ? vec2(0.18, 0.13) : i == 1 ? vec2(0.22, -0.09) : vec2(0.44, 0.10);
    float head = easeOut(s / 0.032, 2.6), tail = pow(sat((s - 0.04) / 0.18), 0.9);
    float w = 0.040 * (1.0 - 0.4 * sat((s - 0.1) / 0.16)) * (i == 2 ? 1.45 : 1.0);
    if (head - tail > 0.02) shine(blade(p, mix(a, b, tail), mix(a, b, head), w), w, 1.0);
    // la pointe qui touche
    if (L >= 3 && s > 0.022 && s < 0.12) {
      float k = 1.0 - sat((s - 0.048) / 0.072);
      float wg = 0.020 * k;
      shine(glint(p, b, 0.20 * k + 0.03, wg, 0.4 + 0.5 * float(i)), wg, 1.0);
    }
  }
  // la lame se retire d'un coup de poignet : un croissant très fin, de l'autre côté
  float s2 = L >= 2 ? sec - 0.16 : 0.06;
  if (L >= 4 && s2 > 0.0) {
    float head = easeOut(s2 / 0.065, 2.2), tail = pow(sat((s2 - 0.05) / 0.2), 1.2);
    float w = 0.034;
    if (head - tail > 0.02) shine(arcBlade(p, vec2(0.04, 0.02), vec2(0.44, 0.52), mix(-1.2, 1.7, tail), mix(-1.2, 1.7, head), w), w, 1.0);
  }
  // des aiguilles de lumière chassées vers l'arrière
  if (L >= 5) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (sec - 0.07 - hash11(fi + 91.0) * 0.12) / 0.26;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 v = vec2(0.45 + 0.35 * hash11(fi + 92.0), (hash11(fi + 93.0) - 0.5) * 0.8);
      vec2 at = vec2(0.22, 0.0) + v * easeOut(life, 2.0);
      vec2 d = normalize(v);
      float wn = 0.013 * (1.0 - life);
      shine(lens(p, at - d * 0.09 * (1.0 - life * 0.4), at + d * 0.05, wn), wn, 1.0 - life * life);
    }
  }
}
`;

export const RIVAUX = {
  chute: { name: 'Chute de Fer', foe: 'marek', duration: 1.0, size: 5.8, y: 1.5, flash: [[0.15, 0.3]], light: { at: 0.15, intensity: 28, duration: 0.6 }, colours: { hot: 0xfff0d0, vif: 0xff4a10, vif2: 0xff8a1e, deep: 0x6e0a02 }, key: 0.22, focus: [0, -0.3], moments: [0.12, 0.2, 0.45], glsl: CHUTE },
  temple: { name: 'Frappe du Temple', foe: 'ilse', duration: 0.95, size: 5.8, y: 1.55, flash: [[0.12, 0.28]], light: { at: 0.12, intensity: 26, duration: 0.55 }, colours: { hot: 0xffffff, vif: 0xffe9a8, vif2: 0xfff6d6, deep: 0x7a5414 }, key: 0.2, focus: [0, 0.1], moments: [0.11, 0.19, 0.45], glsl: TEMPLE },
  sauvage: { name: 'Coup sauvage', foe: 'tobin', duration: 0.7, size: 5.0, y: 1.35, flash: [[0.02, 0.07], [0.1, 0.15], [0.25, 0.36]], light: { at: 0.02, intensity: 16, duration: 0.5 }, colours: { hot: 0xfff8e4, vif: 0xe8c06a, vif2: 0xc9a25c, deep: 0x4a3010 }, key: 0.4, focus: [0, 0], moments: [0.15, 0.38, 0.55], glsl: SAUVAGE },
  nord: { name: 'Taille du Nord', foe: 'rhosk', duration: 0.9, size: 6.0, y: 1.35, flash: [[0.06, 0.18]], light: { at: 0.06, intensity: 22, duration: 0.5 }, colours: { hot: 0xf4fcff, vif: 0x5ab4ff, vif2: 0xa6e2ff, deep: 0x0c2e6a }, key: 0.3, focus: [0.2, -0.2], moments: [0.08, 0.28, 0.52], glsl: NORD },
  riposte: { name: 'Riposte dorée', foe: 'cassius', duration: 0.75, size: 4.8, y: 1.35, flash: [[0.15, 0.26]], light: { at: 0.15, intensity: 18, duration: 0.4 }, colours: { hot: 0xfff8d0, vif: 0xffc21e, vif2: 0xcfc832, deep: 0x565006 }, key: 0.28, focus: [-0.2, 0], moments: [0.12, 0.26, 0.55], glsl: RIPOSTE },
  epaule: { name: 'Coup d’épaule des docks', foe: 'orla', duration: 0.7, size: 5.0, y: 1.3, flash: [[0.06, 0.18]], light: { at: 0.06, intensity: 20, duration: 0.4 }, colours: { hot: 0xfff2dc, vif: 0xe8823a, vif2: 0xd8a070, deep: 0x56200a }, key: 0.15, focus: [0, 0], moments: [0.09, 0.18, 0.42], glsl: EPAULE },
  lame: { name: 'Fente de la Lame-Vive', foe: 'vessa', duration: 0.55, size: 4.6, y: 1.35, flash: [[0.02, 0.06], [0.07, 0.11], [0.12, 0.18]], light: { at: 0.03, intensity: 14, duration: 0.35 }, colours: { hot: 0xffffff, vif: 0xc8d8ff, vif2: 0xffc0d0, deep: 0x4a2050 }, key: 0.34, focus: [0, 0], moments: [0.16, 0.34, 0.55], glsl: LAME },
};

const linear = (hex) => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2);

/** un module du banc pour une des sept ; dans l'arène, sa lumière et l'éclat sur celui qui reçoit, aux nombres du jeu (eclat.ts, combatFx.ts) */
export function rival(id) {
  const D = RIVAUX[id], c = linear(D.colours.vif);
  return {
    NAME: D.name, DURATION: D.duration, LAYERS, PALETTE: palette(D.colours), GLSL: ECLAT_STYLE + GOUTTE + CRISTAL + D.glsl,
    STAGE: { on: 'ren', y: D.y, z: 0.4, size: D.size, pose: 'foeSkill', key: D.key, focus: D.focus, moments: D.moments },
    react: (t) => {
      const s = t * D.duration, L = D.light;
      const k = s >= L.at && s < L.at + L.duration ? 1 - (s - L.at) / L.duration : 0;
      const lit = D.flash.some(([a, b]) => s >= a && s < b);
      return { lights: [[0, 0, c[0], c[1], c[2], Math.min(2.8, L.intensity / 7) * k, 7.2]], tint: { ren: lit ? c.map((v) => 0.75 + 2.8 * v) : null } };
    },
  };
}
