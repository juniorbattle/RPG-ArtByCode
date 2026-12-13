/** The effects every duel shares, in « L'éclat » (journal Passe VX28; the operator's words of 12/12/2026: « le plus important est que tous les effets ont ete retravailler et
 *  son adapte a notre ligne directrice generale […] sans oublier un seul », then « je veux une coherence totale avec ce qui a ete mis en place et valide »): a blow stopped,
 *  a gauge broken, the K.O., the charge and its tiers, the release, the form of the day's sign, a harmful state taking hold, and what a cinematic's choreography adds round
 *  its blow. Before it they were the engine's first primitives (stars, rings, orbs, bursts), the « autocollant » the operator had asked to leave. Same light as the attacks
 *  (eclatShapes.ts), one gesture each, told apart by its path; `uKind` (the recipe step's `kind`) picks the variant of a shape that has several (a light or a heavy blow
 *  stopped, a charge's tier, which state). Their colours are the recipe's element's (`palette: 'element'`), so a shape serves every side. Pure data: the game draws them
 *  (eclat.ts), the bench reads them. The effect travels, like every attack, from -x to +x: a guard's sparks go back to -x. Written in French, as the benches before it. */
import type { EclatDef } from './eclatShapes';

export type BaseShape = 'parade' | 'rupture' | 'ko' | 'lueur' | 'charge' | 'attente' | 'signe' | 'etat' | 'coupe' | 'poussiere';

/** la parade : le coup s'arrête sur un plan de lumière ; des échardes repartent vers celui qui a frappé. `uKind` 1 : un coup lourd, plus haut, avec l'onde de pression et le patin au sol */
const PARADE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float H = uKind > 0.5 ? 1.0 : 0.0;
  float sec = t * 0.5;
  float floorY = uGround + 0.04;
  // le plan de la garde : un fil droit qui s'allume au contact, plus haut contre un coup lourd
  float lp = sec / (0.19 + 0.14 * H);
  if (lp > 0.0 && lp < 1.0) {
    float k = 1.0 - lp;
    float h = (0.36 + 0.16 * H) * (0.45 + 0.55 * easeOut(lp * 3.0, 2.0));
    float w = (0.034 + 0.018 * H) * k;
    shine(lens(p, vec2(0.05, -h), vec2(0.05, h), w), w, k);
  }
  // la croix du choc
  if (L >= 2 && sec < 0.12) {
    float k = 1.0 - sec / 0.12;
    float w = 0.024 * k * (1.0 + 0.7 * H);
    shine(glint(p, vec2(0.0), (0.28 + 0.2 * H) * (0.4 + 0.6 * k), w, 0.45), w, k);
  }
  // les échardes renvoyées vers celui qui a frappé
  if (L >= 3) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      if (fi > 3.5 + 3.0 * H) break;
      if (uFew > 0.5 && (i - (i / 2) * 2) == 1) continue;
      float life = (sec - 0.012 - 0.012 * fi) / (0.17 + 0.07 * H + 0.03 * hash11(fi + 3.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 3.14159265 + (fi - 1.5 - 1.5 * H) * (0.34 + 0.05 * H) + (hash11(fi + 7.0) - 0.5) * 0.2;
      vec2 dir = vec2(cos(a), sin(a));
      float len = (0.11 + 0.06 * H) * (1.0 - 0.5 * life);
      vec2 at = dir * (0.07 + (0.44 + 0.26 * H) * easeOut(life, 2.0)) + vec2(0.0, -0.16 * life * life);
      float ws = 0.022 * (1.0 - life);
      shine(blade(p, at - dir * len, at + dir * len, ws), ws, 1.0 - life * life);
    }
  }
  if (H > 0.5 && L >= 4) {
    // l'onde de pression : deux arcs qui s'ouvrent vers l'arrière, jamais un anneau fermé
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (sec - 0.02 - 0.045 * fi) / 0.30;
      if (life <= 0.0 || life >= 1.0) continue;
      float grow = easeOut(life, 2.0);
      vec2 c = vec2(0.10 - 0.08 * fi + 0.05 * grow, 0.0);
      vec2 r = vec2(0.10 + 0.17 * grow, (0.30 + 0.12 * fi) * (0.6 + 0.7 * grow));
      float w = 0.040 * (1.0 - life);
      shine(bow(p, c, r, 3.14159265, 1.2, w), w, 1.0 - life * life);
    }
    // le patin : le sol emporte une part du choc
    for (int j = 0; j < 2; j++) {
      float fj = float(j);
      float life = (sec - 0.03 - 0.04 * fj) / 0.32;
      if (life <= 0.0 || life >= 1.0) continue;
      float x = -0.12 - 0.58 * easeOut(life, 2.0);
      float w = 0.013 * (1.0 - life);
      shine(lens(p, vec2(x - 0.22 * (1.0 - 0.4 * life), floorY + 0.05 * fj), vec2(x, floorY + 0.05 * fj), w), w, 1.0 - life * life);
    }
  }
}
`;

/** la rupture : la garde éclate. Une croix au cœur, des fissures qui partent du centre, les éclats d'une coque qui s'écartent en tournant, des aiguilles, le sol qui reçoit les morceaux */
const RUPTURE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.8;
  float floorY = uGround + 0.035;
  // la croix, au cœur
  if (sec < 0.22) {
    float k = 1.0 - sat(sec / 0.22), g = easeOut(sec / 0.045, 2.0);
    float w = 0.034 * k;
    shine(glint(p, vec2(0.0), 0.80 * g * (0.35 + 0.65 * k), w, 0.30), w, k);
    if (L >= 2) shine(glint(p, vec2(0.0), 0.46 * g * (0.35 + 0.65 * k), w * 0.7, 1.05), w * 0.7, k);
  }
  // les fissures : elles partent du centre, inégales
  if (L >= 2) {
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      if (uFew > 0.5 && (i - (i / 2) * 2) == 1) continue;
      float life = (sec - 0.008 - 0.004 * fi) / 0.30;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = fi * 0.7854 + 0.35 + (hash11(fi + 2.0) - 0.5) * 0.4;
      vec2 d = vec2(cos(a), sin(a) * 0.9);
      float len = (0.28 + 0.46 * hash11(fi + 9.0)) * easeOut(life * 2.6, 2.0);
      float w = 0.017 * (1.0 - life);
      shine(lens(p, d * 0.07, d * (0.07 + len), w), w, 1.0 - life);
    }
  }
  // la coque : six éclats d'un anneau brisé, qui s'écartent, tournent et tombent
  if (L >= 3) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = (sec - 0.016 - 0.012 * fi) / 0.52;
      if (life <= 0.0 || life >= 1.0) continue;
      float r = 0.44 + 0.50 * easeOut(life, 2.0);
      float a0 = fi * 1.0472 + 0.2 + (i - (i / 2) * 2 == 0 ? 1.0 : -1.0) * 0.32 * life;
      vec2 c = vec2(0.0, -0.20 * life * life);
      float w = 0.050 * (1.0 - life);
      shine(arcBlade(p, c, vec2(r, r * 0.92), a0, a0 + 0.62, w), w, 1.0 - life * life);
    }
  }
  // les aiguilles, jetées plus loin
  if (L >= 4) {
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      if (uFew > 0.5 && (i - (i / 2) * 2) == 1) continue;
      float life = (sec - 0.01 - hash11(fi + 4.0) * 0.05) / (0.34 + 0.2 * hash11(fi + 6.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float a = fi * 0.6283 + 0.2 + hash11(fi + 1.0) * 0.4;
      vec2 dir = vec2(cos(a), sin(a));
      vec2 at = dir * (0.20 + 0.78 * easeOut(life, 1.8)) + vec2(0.0, -0.45 * life * life);
      vec2 dd = normalize(dir * 0.7 + vec2(1e-5, -0.9 * life));
      float len = 0.10 * (1.0 - 0.4 * life), ws = 0.019 * (1.0 - life);
      if (at.y > floorY) shine(blade(p, at - dd * len, at + dd * len, ws), ws, 1.0 - life * life);
    }
  }
  // le sol reçoit les morceaux : un trait couché qui s'étale
  if (L >= 3) {
    float life = (sec - 0.07) / 0.34;
    if (life > 0.0 && life < 1.0) {
      float g = easeOut(life * 2.2, 2.2), w = 0.022 * (1.0 - life);
      shine(lens(p, vec2(-0.90 * g, floorY), vec2(0.90 * g, floorY), w), w, 1.0 - life);
    }
  }
}
`;

/** le K.O. : une colonne de lumière monte du sol, une grande croix, deux fissures et une onde basse, des fils qui montent encore et des aiguilles qui retombent */
const KO = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 1.5;
  float floorY = uGround + 0.03;
  // la colonne
  float cl = sec / 0.62;
  if (cl > 0.0 && cl < 1.0) {
    float up = easeOut(cl * 4.0, 2.2);
    float k = 1.0 - pow(sat((cl - 0.15) / 0.85), 1.5);
    float w = 0.12 * k;
    shine(lens(p, vec2(0.0, floorY), vec2(0.0, mix(floorY, 1.0, up)), w), w, k);
  }
  // la grande croix au point d'impact
  if (L >= 2 && sec < 0.36) {
    float k = 1.0 - sat(sec / 0.36), g = easeOut(sec / 0.05, 2.0);
    shine(glint(p, vec2(0.0), 0.95 * g * (0.35 + 0.65 * k), 0.040 * k, 0.0), 0.040 * k, k);
    shine(glint(p, vec2(0.0), 0.55 * g * (0.35 + 0.65 * k), 0.026 * k, 0.785), 0.026 * k, k);
  }
  // le sol : deux fissures, et une onde basse qui s'ouvre
  if (L >= 3) {
    float s = sec - 0.03;
    if (s > 0.0 && s < 0.62) {
      float grow = easeOut(s / 0.09, 2.4), fade = 1.0 - sat((s - 0.12) / 0.42);
      float wv = 0.036 * fade;
      vec3 sd = join(lens(p, vec2(0.0, floorY), vec2(-0.96 * grow, floorY + 0.04 * grow), wv), lens(p, vec2(0.0, floorY), vec2(0.98 * grow, floorY + 0.05 * grow), wv * 1.15));
      shine(sd, wv, fade);
      float wb = 0.040 * fade;
      shine(bow(p, vec2(0.0, floorY), vec2(0.10 + 0.88 * grow, 0.10 + 0.12 * grow), 1.5708, 1.45, wb), wb, fade * 0.8);
    }
  }
  // des fils qui montent encore, longtemps
  if (L >= 4) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      if (uFew > 0.5 && (i - (i / 2) * 2) == 1) continue;
      float life = (sec - 0.10 - hash11(fi + 21.0) * 0.30) / 0.80;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((hash11(fi + 22.0) - 0.5) * 1.1, floorY + 0.14 + hash11(fi + 23.0) * 0.30 + (0.55 + 0.35 * hash11(fi + 24.0)) * easeOut(life, 1.4));
      float w = 0.010 * (1.0 - life);
      shine(lens(p, at - vec2(0.0, 0.09), at + vec2(0.0, 0.09), w), w, (1.0 - life) * (1.0 - life) + 0.25 * (1.0 - life));
    }
    // les aiguilles jetées, qui retombent
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = (sec - 0.02 - hash11(fi + 31.0) * 0.06) / (0.46 + 0.2 * hash11(fi + 33.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float side = i < 3 ? -1.0 : 1.0;
      vec2 v = vec2(side * (0.30 + 0.28 * hash11(fi + 35.0)), 1.1 + 0.5 * hash11(fi + 37.0));
      vec2 at = vec2(side * 0.10, floorY + 0.35) + v * life * 0.7 + vec2(0.0, -0.95) * life * life;
      vec2 dd = normalize(v * 0.7 + vec2(1e-5, -1.9 * life));
      float len = 0.11 * (1.0 - 0.4 * life), ws = 0.024 * (1.0 - life);
      if (at.y > floorY) shine(blade(p, at - dd * len, at + dd * len, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** la lueur : une petite croix et ce qui part avec. `uKind` 0 : le lâcher d'une charge, la croix sur la poitrine et deux traînées derrière ; 1 : l'éclat d'un corps qui va bouger (une cinématique). 10 et 11 : les mêmes, sans la croix (une protection se dessine) */
const LUEUR = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float calm = uKind > 9.5 ? 1.0 : 0.0, kind = uKind - 10.0 * calm;
  float sec = t * 0.35;
  if (calm < 0.5 && sec < 0.14) {
    float k = 1.0 - sat(sec / 0.14), g = easeOut(sec / 0.03, 2.0), w = 0.032 * k;
    shine(glint(p, vec2(0.0), (0.62 + 0.16 * kind) * g * (0.4 + 0.6 * k), w, 0.4), w, k);
  }
  if (kind < 0.5) {
    // les traînées, derrière : le geste part
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (sec - 0.01 - 0.02 * fi) / 0.17;
      if (life <= 0.0 || life >= 1.0) continue;
      float h = easeOut(life, 2.0), tl = pow(sat((life - 0.15) / 0.85), 1.3);
      float y = 0.10 - 0.20 * fi;
      float w = 0.014 * (1.0 - life);
      shine(blade(p, vec2(-0.10 - 0.63 * tl, y), vec2(-0.10 - 0.70 * h, y), w), w, 1.0 - life * life);
    }
  } else if (L >= 3) {
    // deux échardes qui montent
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (sec - 0.02 - 0.015 * fi) / 0.2;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2(-0.10 + 0.20 * fi, 0.12 + 0.34 * easeOut(life, 2.0));
      float w = 0.015 * (1.0 - life);
      shine(lens(p, at - vec2(0.0, 0.08), at + vec2(0.0, 0.08), w), w, 1.0 - life);
    }
  }
}
`;

/** la charge, palier par palier (`uKind` 1, 2, 3 ; +10 sous une protection qui se dessine : sans la croix finale ni la colonne) : des pointes qui convergent vers la poitrine, dans un ordre qui tourne ; au palier 2 deux arcs qui se ferment ; au 3 une colonne */
const CHARGE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float calm = uKind > 9.5 ? 1.0 : 0.0, lvl = uKind - 10.0 * calm;
  float sec = t * 0.8;
  float floorY = uGround + 0.03;
  // les pointes vers le centre
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi > 4.5 + 2.0 * (lvl - 1.0)) break;
    float s = L >= 2 ? sec - 0.034 * fi : 0.10;
    if (s <= 0.0 || s > 0.42) continue;
    float a = fi * 2.3999632 + 0.4;
    vec2 d = vec2(cos(a), sin(a) * 0.86);
    float rad = 0.92 - 0.14 * hash11(fi + 5.0);
    float hr = rad - (rad - 0.07) * easeOut(s / 0.30, 2.0);
    float tr = rad - (rad - 0.07) * pow(sat((s - 0.06) / 0.28), 1.3);
    vec2 head = d * hr, tail = d * max(tr, hr);
    if (d.y < 0.0) { head.y = max(head.y, floorY); tail.y = max(tail.y, floorY); }
    float w = 0.020 + 0.004 * lvl;
    if (distance(head, tail) > 0.03) shine(blade(p, tail, head, w), w, 1.0);
  }
  // les arcs qui se ferment
  if (lvl > 1.5 && L >= 3) {
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (sec - 0.06 * fi) / 0.38;
      if (life <= 0.0 || life >= 1.0) continue;
      float r = 0.92 - 0.72 * easeOut(life, 1.8);
      float a0 = 1.2 + fi * 3.14159265 + life * 2.0;
      float w = 0.032 * (1.0 - 0.6 * life);
      shine(arcBlade(p, vec2(0.0), vec2(r, r * 0.86), a0, a0 + 1.6, w), w, 1.0 - life * life);
    }
  }
  // tout est arrivé : une petite croix, qui grandit avec le palier
  if (calm < 0.5 && L >= 2 && sec > 0.28 && sec < 0.64) {
    float k = 1.0 - sat((sec - 0.34) / 0.30), g = easeOut((sec - 0.28) / 0.06, 2.0);
    float w = 0.012 * (0.8 + 0.5 * lvl) * k;
    shine(glint(p, vec2(0.0), (0.10 + 0.13 * lvl) * g * (0.5 + 0.5 * k), w, 0.785), w, k);
  }
  // le palier le plus haut : la colonne
  if (lvl > 2.5 && calm < 0.5 && L >= 3 && sec > 0.34 && sec < 0.80) {
    float k = 1.0 - sat((sec - 0.38) / 0.40);
    float w = 0.042 * k;
    shine(lens(p, vec2(0.0, floorY), vec2(0.0, 0.98), w), w, k * 0.8);
  }
}
`;

/** la charge tenue, un souffle toutes les 0,6 s (`uKind` 1, 2, 3) : des fils fins qui montent autour du corps, plus nombreux à chaque palier, et au dernier de petites croix à leur sommet */
const ATTENTE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float lvl = uKind;
  float sec = t * 0.7;
  float floorY = uGround + 0.04;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi > 2.5 + (lvl - 1.0)) break;
    float life = (sec - 0.07 * fi) / 0.55;
    if (life <= 0.0 || life >= 1.0) continue;
    float x = (hash11(fi * 3.0 + lvl) - 0.5) * 0.95;
    float y = floorY + 0.10 + (0.50 + 0.40 * hash11(fi + 2.0)) * easeOut(life, 1.4);
    float len = 0.09 + 0.05 * lvl;
    float w = 0.015 * (1.0 - life);
    shine(lens(p, vec2(x, y - len), vec2(x, y + len), w), w, (1.0 - life) * (1.0 - 0.5 * life));
  }
  if (lvl > 2.5 && L >= 3) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float life = (sec - 0.20 - 0.09 * fi) / 0.34;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((fi - 1.0) * 0.36 + (hash11(fi + 8.0) - 0.5) * 0.12, 0.42 + 0.20 * hash11(fi + 9.0) + 0.18 * life);
      float k = 1.0 - life;
      shine(glint(p, at, 0.07 * (0.5 + 0.5 * k), 0.010 * k, 0.4), 0.010 * k, k);
    }
  }
}
`;

/** le signe de la forme du jour (`uKind` 0 : en forme, des fils qui montent du sol vers une petite lueur ; 1 : en méforme, des fils qui retombent et deux arcs qui s'affaissent) */
const SIGNE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float down = uKind > 0.5 ? 1.0 : 0.0;
  float sec = t * 0.9;
  float floorY = uGround + 0.04;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (uFew > 0.5 && (i - (i / 2) * 2) == 1) continue;
    float life = (sec - 0.06 * fi) / 0.55;
    if (life <= 0.0 || life >= 1.0) continue;
    float x = (fi - 2.5) * 0.17 + (hash11(fi + 2.0) - 0.5) * 0.08;
    float len = 0.15 + 0.06 * hash11(fi + 4.0);
    float y = down > 0.5 ? 0.78 - 1.05 * life * life : floorY + 0.10 + 0.95 * easeOut(life, 1.5);
    float dy = down > 0.5 ? -1.0 : 1.0;
    float w = 0.024 * (1.0 - life);
    shine(blade(p, vec2(x, y - dy * len), vec2(x, y), w), w, (1.0 - life) * (1.0 - 0.3 * life));
  }
  if (down < 0.5 && L >= 2) {
    float life = (sec - 0.10) / 0.36;
    if (life > 0.0 && life < 1.0) {
      float k = 1.0 - life, g = easeOut(life * 3.0, 2.0);
      shine(glint(p, vec2(0.0, 0.10), 0.34 * g * (0.5 + 0.5 * k), 0.020 * k, 0.0), 0.020 * k, k);
    }
  }
}
`;

/** un état qui prend (`uKind` : 0 la brûlure, 1 la cécité, 2 le saignement, 3 la malédiction, 4 la paralysie, 5 le poison) : un geste court et à lui, que la marque de l'état, tant qu'il dure, prolonge */
const ETAT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  int k = int(uKind + 0.5);
  float sec = t * 0.7;
  float floorY = uGround + 0.04;
  if (k == 0) {
    // des langues de feu qui lèchent le corps
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float life = (sec - 0.04 * fi) / 0.44;
      if (life <= 0.0 || life >= 1.0) continue;
      float x = (fi - 2.0) * 0.20;
      float tip = floorY + 0.12 + (0.55 + 0.30 * hash11(fi + 3.0)) * easeOut(life, 1.6);
      float sway = sin(life * 9.0 + fi * 2.0) * 0.05;
      float w = 0.046 * (1.0 - life);
      shine(blade(p, vec2(x, floorY + 0.08), vec2(x + sway, tip), w), w, 1.0 - life * life);
    }
  } else if (k == 1) {
    // des volets qui se ferment sur les yeux : un éclair, puis deux barres qui se rejoignent
    float o = 1.0 - easeOut((sec - 0.07) / 0.15, 2.0);
    if (sec < 0.08) {
      float f = 1.0 - sec / 0.08;
      shine(glint(p, vec2(0.0, 0.42), 0.40 * (0.4 + 0.6 * f), 0.024 * f, 0.0), 0.024 * f, f);
    } else if (sec < 0.44) {
      float k2 = 1.0 - sat((sec - 0.28) / 0.16);
      float w = 0.030 * k2;
      shine(lens(p, vec2(-0.40, 0.42 + 0.20 * o), vec2(0.40, 0.42 + 0.20 * o), w), w, k2);
      shine(lens(p, vec2(-0.40, 0.42 - 0.20 * o), vec2(0.40, 0.42 - 0.20 * o), w), w, k2);
    }
  } else if (k == 2) {
    // une entaille en travers, et les gouttes qui tombent
    float life = sec / 0.30;
    if (life > 0.0 && life < 1.0) {
      float h = easeOut(life * 3.0, 2.0), tl = pow(sat((life - 0.2) / 0.8), 1.2);
      float w = 0.030 * (1.0 - 0.5 * life);
      vec2 a = vec2(-0.55, 0.62), b = vec2(0.55, -0.05);
      shine(blade(p, mix(a, b, tl), mix(a, b, h), w), w, 1.0 - life * life);
    }
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life2 = (sec - 0.05 - 0.04 * fi) / 0.42;
      if (life2 <= 0.0 || life2 >= 1.0) continue;
      vec2 at = vec2(-0.40 + 0.18 * fi, 0.50 - 0.09 * fi - 0.85 * life2 * life2);
      float w = 0.014 * (1.0 - life2);
      if (at.y > floorY) shine(blade(p, at + vec2(0.0, 0.12), at, w), w, 1.0 - life2);
    }
  } else if (k == 3) {
    // un signe qui s'abat sur la tête : deux lames en V et une barre, qui descendent d'un coup puis s'enfoncent
    float life = (sec - 0.02) / 0.42;
    if (life > 0.0 && life < 1.0) {
      float drop = easeOut(life * 2.6, 2.4), fade = 1.0 - pow(sat((life - 0.40) / 0.60), 1.4);
      float w = 0.034 * fade;
      vec2 tip = vec2(0.0, 0.62 - 0.20 * drop * 0.5);
      float rise = 0.52 * (1.0 - drop) + 0.30;
      shine(blade(p, tip + vec2(-0.34, rise), tip, w), w, fade);
      shine(blade(p, tip + vec2(0.34, rise), tip, w), w, fade);
      shine(lens(p, tip + vec2(0.0, 0.62), tip + vec2(0.0, 0.04), w * 0.8), w * 0.8, fade * 0.9);
    }
  } else if (k == 4) {
    // trois fils en zigzag qui bouclent le corps, figés puis qui se brisent
    float snap = sat(sec / 0.10), fade = 1.0 - sat((sec - 0.30) / 0.30);
    float flick = sec < 0.14 && uFew < 0.5 ? floor(sec * 34.0) : 0.0;
    if (fade > 0.0) {
      float w = 0.020 * fade;
      for (int j = 0; j < 3; j++) {
        float fj = float(j);
        float y = 0.62 - 0.36 * fj;
        vec3 sd = vec3(10.0, 0.0, 0.0);
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          vec2 a = vec2(-0.50 + 0.25 * fi, y + ((i - (i / 2) * 2) == 0 ? 0.07 : -0.07) + (hash11(fi * 5.0 + fj + flick) - 0.5) * 0.03);
          vec2 b = vec2(-0.25 + 0.25 * fi, y + ((i - (i / 2) * 2) == 0 ? -0.07 : 0.07) + (hash11(fi * 5.0 + fj + flick + 1.0) - 0.5) * 0.03);
          if (fi / 4.0 < snap) sd = join(sd, lens(p, a, b, w * 1.2));
        }
        shine(sd, w, fade);
      }
    }
  } else {
    // des bulles qui montent en se balançant, un arc qui s'affaisse
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = (sec - 0.05 * fi) / 0.44;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((fi - 2.5) * 0.16 + sin(life * 8.0 + fi) * 0.05, floorY + 0.14 + 0.80 * easeOut(life, 1.4));
      float kk = 1.0 - life;
      shine(glint(p, at, 0.10 * (0.5 + 0.5 * kk), 0.020 * kk, 0.0), 0.020 * kk, kk);
    }
    if (L >= 3) {
      float life = sec / 0.5;
      if (life > 0.0 && life < 1.0) {
        float w = 0.030 * (1.0 - life);
        shine(bow(p, vec2(0.0, 0.34 - 0.20 * life * life), vec2(0.46, 0.15), -1.5708, 1.0, w), w, 0.8 * (1.0 - life));
      }
    }
  }
}
`;

/** une coupe de plus dans la volée d'une cinématique (`uKind` 0 à 3 : l'angle) : un fil qui traverse le corps, deux échardes, une petite croix au milieu */
const COUPE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  int n = int(uKind + 0.5);
  float ang = n == 0 ? -0.72 : n == 1 ? 0.80 : n == 2 ? 0.18 : -1.30;
  vec2 d = vec2(cos(ang), sin(ang));
  float sec = t * 0.3;
  float head = easeOut(sec / 0.05, 2.2);
  float tail = pow(sat((sec - 0.05) / 0.15), 1.3);
  float w = 0.046 * (1.0 - 0.5 * sat((sec - 0.08) / 0.14));
  if (head - tail > 0.02) shine(blade(p, d * mix(-0.78, 0.78, tail), d * mix(-0.78, 0.78, head), w), w, 1.0);
  if (L >= 3 && sec > 0.03 && sec < 0.14) {
    float k = 1.0 - sat((sec - 0.05) / 0.09);
    shine(glint(p, vec2(0.0), 0.24 * k, 0.016 * k, ang), 0.016 * k, k);
  }
  if (L >= 4) {
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (sec - 0.05 - 0.012 * fi) / 0.15;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 e = vec2(cos(ang + 1.57 + (fi - 0.5) * 1.1), sin(ang + 1.57 + (fi - 0.5) * 1.1));
      vec2 at = e * (0.10 + 0.40 * easeOut(life, 2.0));
      float ws = 0.016 * (1.0 - life);
      shine(blade(p, at - e * 0.08, at + e * 0.08, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** la poussière d'un corps qui quitte le sol ou le rejoint (une cinématique) : deux arcs bas qui s'étalent de part et d'autre, deux traits couchés, trois grains de lumière. La fumée, de la matière, reste celle du moteur */
const POUSSIERE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = t * 0.6;
  float floorY = uGround + 0.03;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float life = (sec - 0.02 * fi) / 0.34;
    if (life <= 0.0 || life >= 1.0) continue;
    float g = easeOut(life, 2.0);
    float w = 0.036 * (1.0 - life);
    float side = i == 0 ? 1.0 : -1.0;
    shine(bow(p, vec2(0.0, floorY), vec2(0.12 + 0.80 * g, 0.12 + 0.07 * g), side > 0.0 ? 0.55 : 2.59, 0.55, w), w, 1.0 - life * life);
  }
  if (L >= 3) {
    for (int j = 0; j < 2; j++) {
      float fj = float(j);
      float life = (sec - 0.01 - 0.03 * fj) / 0.30;
      if (life <= 0.0 || life >= 1.0) continue;
      float sd = j == 0 ? 1.0 : -1.0;
      float x = sd * (0.12 + 0.55 * easeOut(life, 2.0));
      float w = 0.012 * (1.0 - life);
      shine(lens(p, vec2(x - sd * 0.20 * (1.0 - 0.4 * life), floorY + 0.02), vec2(x, floorY + 0.02), w), w, 1.0 - life * life);
    }
  }
  if (L >= 4) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float life = (sec - 0.03 - 0.03 * fi) / 0.26;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((fi - 1.0) * 0.40 + (hash11(fi + 2.0) - 0.5) * 0.1, floorY + 0.05 + 0.20 * easeOut(life, 1.6));
      float k = 1.0 - life;
      shine(glint(p, at, 0.07 * (0.5 + 0.5 * k), 0.010 * k, 0.4), 0.010 * k, k);
    }
  }
}
`;

const no: EclatDef['colours'] = { hot: 0xfff6e4, vif: 0xffa93a, vif2: 0xf0b868, deep: 0x7a2c0c };

/** each shape's colours are the recipe's element's (`palette: 'element'`): the numbers below are only what a bench without an element shows */
export const BASE_SHAPES: Readonly<Record<BaseShape, EclatDef>> = {
  parade: { duration: 0.5, size: 3.8, y: 1.3, flash: [], light: { element: 'sky', at: 0, intensity: 8, duration: 0.24 }, colours: { hot: 0xeaf6ff, vif: 0x3a86ff, vif2: 0x86c4ff, deep: 0x163080 }, palette: 'element', glsl: PARADE },
  rupture: { duration: 0.8, size: 5, y: 1.45, flash: [[0.0, 0.12]], light: { element: 'sky', at: 0, intensity: 20, duration: 0.5 }, colours: { hot: 0xeaf6ff, vif: 0x3a86ff, vif2: 0x86c4ff, deep: 0x163080 }, palette: 'element', glsl: RUPTURE },
  ko: { duration: 1.5, size: 6.4, y: 1.6, flash: [[0.0, 0.2]], light: { element: 'gold', at: 0, intensity: 26, duration: 0.9 }, colours: { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 }, palette: 'element', glsl: KO },
  lueur: { duration: 0.35, size: 3.4, y: 1.3, flash: [], light: { element: 'gold', at: 0, intensity: 10, duration: 0.24 }, colours: { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 }, palette: 'element', glsl: LUEUR },
  charge: { duration: 0.8, size: 5, y: 1.4, flash: [], light: { element: 'gold', at: 0.34, intensity: 11, duration: 0.4 }, colours: { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 }, palette: 'element', glsl: CHARGE },
  attente: { duration: 0.7, size: 4.4, y: 1.2, flash: [], light: { element: 'gold', at: 0, intensity: 3, duration: 0.4 }, colours: { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 }, palette: 'element', glsl: ATTENTE },
  signe: { duration: 0.9, size: 4.2, y: 1.3, flash: [], light: { element: 'gold', at: 0.1, intensity: 5, duration: 0.5 }, colours: { hot: 0xfffbe6, vif: 0xffb52a, vif2: 0xffe27a, deep: 0x8a5a10 }, palette: 'element', glsl: SIGNE },
  etat: { duration: 0.7, size: 4.2, y: 1.35, flash: [], light: { element: 'gold', at: 0.02, intensity: 8, duration: 0.45 }, colours: no, palette: 'element', glsl: ETAT },
  coupe: { duration: 0.3, size: 4.2, y: 1.35, flash: [], light: { element: 'gold', at: 0, intensity: 10, duration: 0.22 }, colours: no, palette: 'element', glsl: COUPE },
  poussiere: { duration: 0.6, size: 4.4, y: 1.0, flash: [], light: { element: 'gold', at: 0, intensity: 0, duration: 0.1 }, colours: no, palette: 'element', glsl: POUSSIERE },
};
