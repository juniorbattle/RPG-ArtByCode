/** The attacks that borrowed another's drawing have their own in « L'éclat » (journal Passe VX25; the operator's words of 09/12/2026: « il faut finaliser et s'assurer
 *  que tout les effets competences combat soient traites »): the shared light of eclatShapes.ts, one gesture each, told apart by its path. Their sounds stay the ones
 *  they borrow (src/audio/sfx.ts). Pure data: the game draws them (eclat.ts). The attack travels from -x to +x. Written in French, as the benches before it. */
import type { EclatDef } from './eclatShapes';

/** la Brèche : un coin entre à l'horizontale, une faille en dents de scie s'ouvre de haut en bas, les deux moitiés de la garde s'en vont */
const BRECHE = /* glsl */ `
vec2 dent(int i, float side, float open) {
  float y = i == 0 ? 0.80 : i == 1 ? 0.46 : i == 2 ? 0.20 : i == 3 ? -0.02 : i == 4 ? -0.27 : i == 5 ? -0.46 : -0.70;
  float x = i == 0 ? 0.05 : i == 1 ? -0.09 : i == 2 ? 0.08 : i == 3 ? -0.05 : i == 4 ? 0.10 : i == 5 ? -0.07 : 0.02;
  float belly = max(1.0 - y * y * 1.6, 0.0);
  return vec2(x + side * open * belly, max(y, uGround + 0.03));
}
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.62 : 0.16;
  // le coin : il vient de la gauche et s'arrête au milieu
  if (sec < 0.16) {
    float head = mix(-0.75, 0.04, easeOut(sec / 0.05, 2.4)), k = 1.0 - sat((sec - 0.07) / 0.09);
    shine(blade(p, vec2(head - 0.5 * k - 0.04, 0.0), vec2(head, 0.0), 0.085 * k), 0.085 * k, k);
  }
  float s = L >= 2 ? sec - 0.05 : 0.1;
  if (s <= 0.0) return;
  float open = 0.17 * easeOut(s / 0.3, 2.0), fade = 1.0 - sat((s - 0.22) / 0.3);
  float w = 0.040 * fade;
  // les deux lèvres de la faille, qui s'écartent
  if (fade > 0.0) {
    for (int j = 0; j < 2; j++) {
      float side = j == 0 ? -1.0 : 1.0;
      vec3 sd = vec3(10.0, 0.0, 0.0);
      for (int i = 0; i < 6; i++) sd = join(sd, lens(p, dent(i, side, open), dent(i + 1, side, open), w * 1.25));
      shine(sd, w, fade);
    }
    // la lumière dans l'ouverture
    if (L >= 3) shine(lens(p, vec2(0.0, 0.52), vec2(0.0, max(-0.52, uGround + 0.03)), open * 0.75 * fade), open * 0.5 * fade, 0.55 * fade);
  }
  // les deux moitiés de la garde : un arc coupé, chacune de son côté
  if (L >= 4 && s < 0.4) {
    float go = easeOut(s / 0.34, 2.2), k = 1.0 - sat((s - 0.14) / 0.26);
    float wb = 0.052 * k;
    shine(bow(p, vec2(-0.12 - 0.34 * go, 0.12 + 0.22 * go), vec2(0.34, 0.46), 3.14159265 - 0.55 - 0.5 * go, 0.72, wb), wb, k);
    shine(bow(p, vec2(0.12 + 0.34 * go, -0.04 - 0.16 * go), vec2(0.34, 0.46), 0.5 - 0.5 * go, 0.72, wb), wb, k);
  }
  // les éclats arrachés
  if (L >= 5) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && (i == 1 || i == 4)) continue;
      float fi = float(i);
      float life = (s - 0.03 - hash11(fi + 4.0) * 0.06) / 0.34;
      if (life <= 0.0 || life >= 1.0) continue;
      float side = mod(fi, 2.0) < 0.5 ? -1.0 : 1.0;
      vec2 v = vec2(side * (0.4 + 0.45 * hash11(fi + 7.0)), 0.75 - 0.28 * fi);
      vec2 at = vec2(side * 0.1, 0.34 - 0.13 * fi) + v * life * 0.7 + vec2(0.0, -0.55) * life * life;
      vec2 dir = normalize(v + vec2(1e-5, -1.5 * life));
      float ws = 0.026 * (1.0 - life);
      shine(blade(p, at - dir * 0.08, at + dir * 0.08, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** la Feinte : un arc haut, en pointillés, qui n'est rien ; puis le vrai coup, droit, par en dessous */
const FEINTE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.52 : 0.2;
  // le mensonge : cinq tirets sur un arc, pâles, qui s'éteignent un à un
  if (L >= 3 && sec < 0.26) {
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float born = 0.012 * fi, k = (1.0 - sat((sec - 0.08 - born) / 0.1)) * step(born, sec);
      if (k <= 0.0) continue;
      float a0 = 2.55 - 0.46 * fi;
      float wd = 0.030 * k;
      shine(arcBlade(p, vec2(-0.08, -0.05), vec2(0.62, 0.62), a0, a0 - 0.27, wd), wd, 0.5 * k);
    }
  }
  // le vrai : de bas en haut, très vite
  float s = L >= 2 ? sec - 0.12 : 0.04;
  if (s <= 0.0) return;
  vec2 from = vec2(-0.72, -0.56), to = vec2(0.62, 0.34), dir = normalize(to - from);
  float head = easeOut(s / 0.035, 2.4), tail = pow(sat((s - 0.06) / 0.24), 1.3);
  float w = 0.070 * (1.0 - 0.6 * sat((s - 0.12) / 0.22));
  if (head - tail > 0.03) shine(blade(p, mix(from, to, tail), mix(from, to, head), w), w, 1.0);
  // le claquement au contact, en travers
  vec2 hit = mix(from, to, 0.62), side = vec2(-dir.y, dir.x);
  if (s > 0.02 && s < 0.16) {
    float k = 1.0 - sat((s - 0.06) / 0.1);
    shine(glint(p, hit, 0.27 * k, 0.030 * k, 0.62), 0.030 * k, k);
    // deux marques courtes qui reculent le long du coup : il a été pris à contretemps
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      vec2 c = hit - dir * (0.2 + 0.14 * fi + 0.5 * s);
      shine(lens(p, c - side * 0.2 * k, c + side * 0.2 * k, 0.016 * k), 0.016 * k, 0.9 * k);
    }
  }
  // un fil qui double le coup
  if (L >= 5 && s < 0.2 && uFew < 0.5) {
    float h2 = easeOut(s / 0.05, 2.0), t2 = sat((s - 0.05) / 0.14);
    if (h2 - t2 > 0.05) shine(blade(p, mix(from, to, t2) + side * 0.13, mix(from, to, h2 * 0.86) + side * 0.13, 0.012), 0.012, 0.85);
  }
}
`;

/** le Coup de grâce : une grande lune se trace derrière la cible, un seul trait la tranche, les deux moitiés glissent l'une sur l'autre et tombent en cendres de
 *  lumière (son premier dessin, une colonne d'or et une croix, ressemblait à la Frappe du Temple) */
const GRACE = /* glsl */ `
// une moitié de lune : le demi-cercle du côté side du trait, écarté de off, et sa chair
void demi(vec2 p, vec2 c, float R, float turn, float side, vec2 off, float w, float k, float flesh) {
  vec2 q = p - c - off;
  shine(bow(q, vec2(0.0), vec2(R), turn + side * 1.5707963, 1.62, w), w, k);
  vec2 n = vec2(-sin(turn), cos(turn)) * side;
  float d = length(q) / R;
  float inside = smoothstep(0.0, 0.025, dot(q, n)) * (1.0 - smoothstep(0.93, 1.0, d));
  glow(mix(uDeep, uVif2, 0.25 + 0.75 * d * d), inside * (0.20 + 0.50 * d * d * d) * flesh * gEdge, 0.55);
}
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 1.0 : 0.24;
  vec2 c = vec2(0.0, 0.04);
  float R = 0.56, turn = -0.56;   // l'angle du trait : il descend vers la droite
  vec2 d = vec2(cos(turn), sin(turn)), n = vec2(-d.y, d.x);
  // avant le coup : le cercle se trace d'un seul tour
  if (sec < 0.07) {
    gBody = uVif2;
    shine(arcBlade(p, c, vec2(R), 1.9, 1.9 - 6.2 * easeOut(sec / 0.07, 1.6), 0.036), 0.036, 1.0);
    return;
  }
  float s = sec - 0.07;
  float part = easeOut((s - 0.06) / 0.42, 2.0);          // les moitiés se séparent après un souffle
  float fade = 1.0 - sat((s - 0.44) / 0.34);
  if (fade > 0.0) {
    gBody = uVif2;
    for (int j = 0; j < 2; j++) {
      float side = j == 0 ? 1.0 : -1.0;
      vec2 off = n * side * 0.10 * part + d * side * 0.20 * part + vec2(0.0, -0.08) * part * part;
      demi(p, c, R, turn, side, off, 0.040 * (0.4 + 0.6 * fade), fade, L >= 3 ? fade : 0.0);
    }
  }
  // le trait : il traverse tout, large puis fin
  if (inFront() && s < 0.52) {
    gBody = uVif;
    float grow = easeOut(s / 0.03, 2.6), k = 1.0 - sat((s - 0.22) / 0.30);
    float w = mix(0.095, 0.020, sat(s / 0.22));
    shine(lens(p, c - d * 0.97 * grow, c + d * 0.97 * grow, w), w, k);
    // l'étoile au point de coupe, en travers du trait
    if (L >= 3 && s < 0.20) {
      float g = 1.0 - sat((s - 0.04) / 0.16);
      shine(glint(p, c, 0.44 * g, 0.036 * g, turn + 1.5707963), 0.036 * g, g);
    }
  }
  // les cendres de lumière qui tombent du bord des deux moitiés
  if (L >= 4) {
    gBody = uVif2;
    for (int i = 0; i < 12; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.18 - hash11(fi + 31.0) * 0.28) / 0.46;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 6.2831853 * (fi + 0.6 * hash11(fi + 32.0)) / 12.0;
      vec2 at = c + vec2(cos(a), sin(a)) * R + vec2(sin(life * 6.0 + fi) * 0.05, -0.40 * life * life - 0.08 * life);
      at.y = max(at.y, uGround + 0.07);
      float wp = 0.024 * (1.0 - life);
      shine(lens(p, at + vec2(0.0, 0.085), at - vec2(0.0, 0.05), wp), wp, 1.0 - life * life);
    }
  }
}
`;

/** le Désarmement : un crochet qui passe dessous et remonte, et l'arme qui s'envole en tournant */
const DESARME = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.66 : 0.16;
  vec2 c = vec2(-0.20, -0.08), r = vec2(0.46, 0.42);
  float head = L >= 2 ? easeOut(sec / 0.08, 2.0) : 1.0;
  float tail = L >= 2 ? pow(sat((sec - 0.08) / 0.2), 1.2) : 0.0;
  float w = 0.080 * (1.0 - 0.55 * sat((sec - 0.12) / 0.2));
  if (head - tail > 0.02 && sec < 0.32) shine(arcBlade(p, c, r, mix(-2.9, 0.75, tail), mix(-2.9, 0.75, head), w), w, 1.0);
  float s = L >= 2 ? sec - 0.075 : 0.08;
  if (s <= 0.0) return;
  vec2 grip = c + r * vec2(cos(0.5), sin(0.5));
  // le choc sur la poignée
  if (L >= 3 && s < 0.14) {
    float k = 1.0 - s / 0.14;
    shine(glint(p, grip, 0.34 * k, 0.036 * k, 0.2), 0.036 * k, k);
  }
  // l'arme : une lame et sa garde, qui monte en tournant
  float life = s / 0.52;
  if (life < 1.0) {
    vec2 at = grip + vec2(0.34, 1.05) * easeOut(life, 1.7) * 0.82 + vec2(0.06, -0.22) * life * life;
    float a = 1.0 + (L >= 2 ? life * 11.0 : 0.0);
    vec2 d = vec2(cos(a), sin(a)), n = vec2(-d.y, d.x);
    float k = 1.0 - sat((life - 0.65) / 0.35);
    float wb = 0.036 * k;
    shine(blade(p, at - d * 0.14, at + d * 0.30, wb), wb, k);
    shine(lens(p, at - d * 0.09 - n * 0.10, at - d * 0.09 + n * 0.10, wb * 0.75), wb * 0.75, k);
    // sa traînée : deux petits arcs derrière elle
    if (L >= 4 && uFew < 0.5) shine(arcBlade(p, at, vec2(0.27, 0.27), a - 2.4, a - 0.5, 0.018 * k), 0.018 * k, 0.7 * k);
  }
  // les étincelles de la prise
  if (L >= 5) {
    for (int i = 0; i < 4; i++) {
      if (uFew > 0.5 && i != 1) continue;
      float fi = float(i);
      float l2 = (s - 0.015 * fi) / 0.2;
      if (l2 <= 0.0 || l2 >= 1.0) continue;
      float a = -0.9 - 0.7 * fi;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = grip + d * (0.1 + 0.42 * easeOut(l2, 2.0));
      float ws = 0.018 * (1.0 - l2);
      shine(lens(p, at - d * 0.07, at + d * 0.07, ws), ws, 1.0 - l2);
    }
  }
}
`;

/** le Coup au poignet : deux coups secs en ciseaux sur la main, puis trois anneaux qui se referment dessus */
const POIGNET = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.62 : 0.3;
  vec2 at = vec2(-0.12, 0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float s = L >= 2 ? sec - 0.055 * fi : 0.03;
    if (s <= 0.0 || s > 0.2) continue;
    vec2 d = i == 0 ? vec2(0.766, -0.643) : vec2(0.766, 0.643);
    float head = easeOut(s / 0.03, 2.2), tail = pow(sat((s - 0.05) / 0.15), 1.2);
    float w = 0.055 * (1.0 - 0.6 * sat((s - 0.08) / 0.12));
    if (head - tail > 0.04) shine(blade(p, at + d * mix(-0.62, 0.62, tail), at + d * mix(-0.62, 0.62, head), w), w, 1.0);
  }
  // les anneaux : chacun naît large et se referme sur la main, penché autrement
  if (L >= 3) {
    for (int i = 0; i < 3; i++) {
      if (uFew > 0.5 && i == 1) continue;
      float fi = float(i);
      float life = (sec - 0.11 - 0.085 * fi) / 0.24;
      if (life <= 0.0 || life >= 1.0) continue;
      float shrink = 1.0 - easeOut(life, 1.8);
      vec2 r = vec2(0.16 + 0.55 * shrink, 0.07 + 0.22 * shrink);
      float tilt = (fi - 1.0) * 0.5 + life * 0.7;
      vec2 q = at + rot(p - at, -tilt);
      float k = sat(life * 5.0) * (1.0 - life * life);
      float w = 0.030 * k;
      shine(join(bow(q, at, r, 1.5708, 1.35, w), bow(q, at, r, -1.5708, 1.35, w)), w, k);
    }
  }
  // le verrou : une petite lumière quand le dernier se ferme
  if (L >= 4 && sec > 0.46) {
    float k = 1.0 - sat((sec - 0.48) / 0.14);
    shine(glint(p, at, 0.30 * k, 0.026 * k, 0.0), 0.026 * k, k);
  }
}
`;

/** le Dernier sursaut : quatre entailles qui se croisent l'une après l'autre, puis tout remonte d'un coup, avec deux battements de cœur */
const SURSAUT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 1.0 : 0.42;
  float floorY = uGround + 0.03;
  float again = L >= 2 ? sat(1.0 - abs(sec - 0.33) / 0.07) : 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float s = sec - 0.068 * fi;
    if (s <= 0.0 || !inFront()) continue;
    float a = i == 0 ? -0.62 : i == 1 ? 0.48 : i == 2 ? -1.28 : 0.04;
    vec2 d = vec2(cos(a), sin(a));
    float head = easeOut(s / 0.035, 2.4);
    float k = (1.0 - sat((s - 0.1) / 0.16)) + again * (1.0 - sat((sec - 0.38) / 0.1));
    if (k <= 0.02) continue;
    vec2 from = -d * 0.86, to = from + d * 1.72 * head;
    from.y = max(from.y, floorY); to.y = max(to.y, floorY);
    float w = 0.062 * min(k, 1.2);
    shine(lens(p, from, to, w), w, min(k, 1.3));
  }
  float s = L >= 2 ? sec - 0.33 : 0.09;
  if (s <= 0.0) return;
  // la remontée : un éventail de lames, du bas vers le haut
  if (L >= 3 && behind()) {
    for (int i = 0; i < 9; i++) {
      float fi = float(i) - 4.0;
      float life = (s - 0.012 * abs(fi)) / (0.55 - 0.025 * abs(fi));
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 1.5708 + fi * 0.26;
      vec2 d = vec2(cos(a), sin(a));
      float out_ = easeOut(life * 2.4, 2.2);
      vec2 base = vec2(0.0, -0.14);
      float len = 0.95 - 0.07 * abs(fi) + 0.12 * hash11(fi + 8.0);
      float w = 0.058 * (1.0 - life);
      shine(blade(p, base + d * len * out_ * sat(life * 1.4 - 0.25), base + d * len * out_, w), w, 1.0 - life * life * life);
    }
  }
  // deux battements
  if (L >= 4 && inFront()) {
    for (int i = 0; i < 2; i++) {
      float life = (s - 0.04 - 0.19 * float(i)) / 0.3;
      if (life <= 0.0 || life >= 1.0) continue;
      float g = easeOut(life, 2.0);
      vec2 r = vec2(0.2 + 0.72 * g, 0.2 + 0.52 * g);
      float w = 0.050 * (1.0 - life);
      shine(join(bow(p, vec2(0.0), r, 3.14159265, 0.9, w), bow(p, vec2(0.0), r, 0.0, 0.9, w)), w, 1.0 - life);
    }
  }
  // les braises qui s'envolent
  if (L >= 5) {
    for (int i = 0; i < 9; i++) {
      if (uFew > 0.5 && mod(float(i), 3.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.13 - hash11(fi + 41.0) * 0.17) / 0.36;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2((hash11(fi + 42.0) - 0.5) * 1.3, -0.2 + hash11(fi + 43.0) * 0.4 + 0.7 * easeOut(life, 1.5));
      float w = 0.014 * (1.0 - life);
      shine(lens(p, at - vec2(0.0, 0.055), at + vec2(0.0, 0.055), w), w, 1.0 - life);
    }
  }
}
`;

/** la Contre-taille : la garde qui prend le coup, puis la lame qui revient dans l'autre sens, en boucle */
const CONTRE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.68 : 0.22;
  // la prise : un arc debout, devant, qui s'allume et recule
  if (L >= 3 && sec < 0.24) {
    float k = sat(sec / 0.03) * (1.0 - sat((sec - 0.08) / 0.16));
    float w = 0.070 * k;
    shine(bow(p, vec2(-0.20 - 0.5 * sec, 0.04), vec2(0.28, 0.50), 3.14159265, 1.15, w), w, k);
    shine(glint(p, vec2(-0.50, 0.04), 0.22 * k, 0.022 * k, 0.785), 0.022 * k, k);
  }
  // le retour : une boucle, partie de la garde, qui passe dessous, remonte derrière la cible et revient sur elle
  float s = L >= 2 ? sec - 0.09 : 0.12;
  if (s <= 0.0) return;
  float head = easeOut(s / 0.13, 1.7), tail = pow(sat((s - 0.08) / 0.26), 1.2);
  float w = 0.082 * (1.0 - 0.55 * sat((s - 0.18) / 0.22));
  if (head - tail > 0.02) shine(arcBlade(p, vec2(0.08, -0.02), vec2(0.58, 0.44), mix(-2.75, 2.2, tail), mix(-2.75, 2.2, head), w), w, 1.0);
  // la pointe de flèche, tournée vers celui d'où venait le coup
  if (L >= 4 && uFew < 0.5 && s > 0.09 && s < 0.34) {
    float k = 1.0 - sat((s - 0.18) / 0.16);
    vec2 tip = vec2(-0.40, 0.30);
    float wa = 0.040 * k;
    shine(join(blade(p, tip + vec2(0.34, 0.20), tip, wa), blade(p, tip + vec2(0.34, -0.16), tip, wa)), wa, k);
  }
  // le coup rendu, droit à travers
  if (L >= 3 && s > 0.07) {
    float l2 = s - 0.07;
    float h2 = easeOut(l2 / 0.04, 2.4), t2 = pow(sat((l2 - 0.05) / 0.2), 1.3);
    float w2 = 0.062 * (1.0 - 0.5 * sat((l2 - 0.1) / 0.18));
    if (h2 - t2 > 0.04) shine(blade(p, vec2(mix(0.85, -0.85, t2), mix(-0.22, 0.14, t2)), vec2(mix(0.85, -0.85, h2), mix(-0.22, 0.14, h2)), w2), w2, 1.0);
  }
}
`;

/** le Point de bascule : un fauchage au ras du sol, puis une longue barre qui bascule autour du corps, comme une balance qui lâche */
const BASCULE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.68 : 0.22;
  float floorY = uGround + 0.03;
  // le fauchage
  float head = L >= 2 ? easeOut(sec / 0.07, 2.2) : 1.0, tail = L >= 2 ? pow(sat((sec - 0.07) / 0.2), 1.2) : 0.0;
  float w = 0.072 * (1.0 - 0.5 * sat((sec - 0.12) / 0.18));
  if (head - tail > 0.02 && sec < 0.3) shine(arcBlade(p, vec2(-0.04, floorY + 0.19), vec2(0.70, 0.17), mix(3.55, 6.1, tail), mix(3.55, 6.1, head), w), w, 1.0);
  float s = L >= 2 ? sec - 0.09 : 0.14;
  if (s <= 0.0) return;
  // la barre : à plat, puis elle bascule d'un coup
  float tip = easeOut((s - 0.05) / 0.13, 2.8);
  float a = mix(0.0, -1.05, tip);
  vec2 d = vec2(cos(a), sin(a)), c = vec2(0.0, 0.0);
  float k = sat(s / 0.04) * (1.0 - sat((s - 0.3) / 0.2));
  if (k > 0.0) {
    float wb = 0.060 * k;
    shine(lens(p, c - d * 0.82, c + d * 0.82, wb), wb, k);
    // le pivot
    if (L >= 3) shine(glint(p, c, 0.20 * k, 0.026 * k, 0.4), 0.026 * k, k);
    // les deux poids aux bouts
    if (L >= 4) {
      shine(glint(p, c - d * 0.82, 0.15 * k, 0.022 * k, 0.785), 0.022 * k, k);
      shine(glint(p, c + d * 0.82, 0.15 * k, 0.022 * k, 0.785), 0.022 * k, k);
    }
  }
  // l'arc que la barre balaie en tombant
  if (L >= 3 && s > 0.06 && s < 0.34) {
    float kk = 1.0 - sat((s - 0.14) / 0.2);
    float wa = 0.036 * kk;
    shine(arcBlade(p, c, vec2(0.80, 0.80), 3.14159265, 3.14159265 + a, wa), wa, 0.85 * kk);
    shine(arcBlade(p, c, vec2(0.80, 0.80), 0.0, a, wa), wa, 0.85 * kk);
  }
  // la poussière de la chute
  if (L >= 5) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && (i == 1 || i == 4)) continue;
      float fi = float(i);
      float life = (s - 0.17 - hash11(fi + 51.0) * 0.06) / 0.3;
      if (life <= 0.0 || life >= 1.0) continue;
      float side = fi < 3.0 ? -1.0 : 1.0;
      vec2 at = vec2(0.42 + side * (0.1 + 0.34 * easeOut(life, 2.0) + 0.06 * mod(fi, 3.0)), floorY + 0.05 + (0.32 - 0.08 * mod(fi, 3.0)) * sin(3.14159265 * life));
      float ws = 0.022 * (1.0 - life);
      shine(lens(p, at - vec2(side * 0.06, 0.015), at + vec2(side * 0.06, 0.015), ws), ws, 1.0 - life);
    }
  }
}
`;

/** Tout pour le tout : une grêle de coups dans tous les sens, puis tout part en une seule diagonale énorme */
const TOUT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.8 : 0.3;
  // la grêle : huit coups courts, chacun ailleurs, de plus en plus serrés
  if (L >= 3 && sec < 0.34) {
    for (int i = 0; i < 8; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float born = 0.034 * fi - 0.0014 * fi * fi;
      float life = (sec - born) / 0.11;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 c = vec2((hash11(fi + 61.0) - 0.5) * 0.72, (hash11(fi + 62.0) - 0.5) * 0.8);
      float a = fi * 2.4 + 0.5;
      vec2 d = vec2(cos(a), sin(a));
      float k = 1.0 - life * life;
      float w = 0.036 * k;
      shine(blade(p, c - d * 0.34 * (1.0 - life), c + d * 0.34 * easeOut(life * 2.0, 2.0), w), w, k);
    }
  }
  float s = L >= 2 ? sec - 0.27 : 0.07;
  if (s <= 0.0) return;
  vec2 from = vec2(-0.82, 0.74), to = vec2(0.80, -0.62);
  float head = easeOut(s / 0.05, 2.6), tail = pow(sat((s - 0.14) / 0.34), 1.4);
  float w = 0.17 * (1.0 - 0.72 * sat((s - 0.12) / 0.32));
  if (head - tail > 0.03) shine(lens(p, mix(from, to, tail), mix(from, to, head), w), w, 1.0);
  // deux filets de part et d'autre
  if (L >= 5 && s < 0.34) {
    vec2 n = normalize(vec2(0.642, 0.766));
    float k = 1.0 - sat((s - 0.12) / 0.22);
    shine(lens(p, mix(from, to, 0.12) + n * 0.25, mix(from, to, 0.12 + 0.7 * head) + n * 0.25, 0.022 * k), 0.022 * k, k);
    shine(lens(p, mix(from, to, 0.2) - n * 0.23, mix(from, to, 0.2 + 0.62 * head) - n * 0.23, 0.018 * k), 0.018 * k, k);
  }
  // ce que le coup emporte, jeté en travers
  if (L >= 4) {
    for (int i = 0; i < 7; i++) {
      if (uFew > 0.5 && mod(float(i), 3.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.05 - 0.01 * fi) / 0.32;
      if (life <= 0.0 || life >= 1.0) continue;
      float along = 0.18 + 0.11 * fi;
      float side = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
      vec2 n = vec2(0.642, 0.766) * side;
      vec2 at = mix(from, to, along) + n * (0.12 + 0.42 * easeOut(life, 2.0)) + vec2(0.0, -0.3) * life * life;
      float ws = 0.026 * (1.0 - life);
      shine(blade(p, at - n * 0.07, at + n * 0.07, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** la Détonation : tout se ramasse en un point, qui saute : un cercle d'arcs brisés qui s'ouvre, des pointes, des braises qui retombent */
const DETONATION = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.8 : 0.24;
  float floorY = uGround + 0.03;
  // l'aspiration
  if (sec < 0.13) {
    float k = sat(sec / 0.12);
    for (int i = 0; i < 6; i++) {
      float a = float(i) * 1.047 + 0.3;
      vec2 d = vec2(cos(a), sin(a));
      float r = 0.62 * (1.0 - easeOut(k, 1.6)) + 0.05;
      shine(blade(p, d * (r + 0.22 * (1.0 - k) + 0.03), d * r, 0.018), 0.018, k);
    }
    shine(glint(p, vec2(0.0), 0.06 + 0.14 * k, 0.014 + 0.03 * k, 0.4), 0.014 + 0.03 * k, k);
  }
  float s = L >= 2 ? sec - 0.12 : 0.1;
  if (s <= 0.0) return;
  float g = easeOut(s / 0.22, 2.6);
  // le cercle brisé
  if (L >= 3 && s < 0.34) {
    float k = 1.0 - sat((s - 0.08) / 0.26);
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float a = fi * 0.8976 + 0.2;
      float rr = (0.14 + 0.66 * g) * (0.88 + 0.24 * hash11(fi + 71.0));
      float w = 0.065 * k;
      shine(bow(p, vec2(0.0), vec2(rr, rr * 0.88), a, 0.28, w), w, k);
    }
  }
  // les pointes, inégales
  if (s < 0.3) {
    float k = 1.0 - sat((s - 0.05) / 0.25);
    for (int i = 0; i < 9; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float a = fi * 0.698 + (hash11(fi + 72.0) - 0.5) * 0.4;
      vec2 d = vec2(cos(a), sin(a));
      float len = (0.45 + 0.48 * hash11(fi + 73.0)) * g;
      vec2 tip = d * len;
      tip.y = max(tip.y, floorY);
      float w = 0.060 * k;
      shine(blade(p, tip, d * len * 0.15, w), w, k);
    }
    shine(glint(p, vec2(0.0), 0.42 * k, 0.062 * k, 0.1), 0.062 * k, k);
  }
  // les braises, qui retombent
  if (L >= 4) {
    for (int i = 0; i < 10; i++) {
      if (uFew > 0.5 && mod(float(i), 3.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.05 - hash11(fi + 74.0) * 0.08) / 0.5;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = fi * 0.63 + 0.1;
      vec2 v = vec2(cos(a), sin(a) + 0.35) * (0.45 + 0.4 * hash11(fi + 75.0));
      vec2 at = v * easeOut(life, 2.2) + vec2(0.0, -0.75) * life * life;
      vec2 dir = normalize(v * (1.0 - life) + vec2(1e-5, -1.4 * life));
      float w = 0.020 * (1.0 - life);
      if (at.y > floorY) shine(blade(p, at - dir * 0.06, at + dir * 0.04, w), w, 1.0 - life * life);
    }
  }
}
`;

/** la Foulée : trois croissants qui avancent, chacun plus grand que le précédent, et la trace de chaque pas au sol */
const FOULEE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.68 : 0.24;
  float floorY = uGround + 0.04;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    if (L < 2 && i != 2) continue;
    float s = L >= 2 ? sec - 0.085 * fi : 0.07;
    if (s <= 0.0) continue;
    float size = 0.30 + 0.155 * fi;
    vec2 c = vec2(-0.52 + 0.36 * fi + 0.10 * easeOut(s / 0.2, 2.0), -0.10 + 0.05 * fi);
    float k = 1.0 - sat((s - 0.12) / (0.14 + 0.05 * fi));
    if (k > 0.0) {
      float w = (0.042 + 0.020 * fi) * k;
      shine(bow(p, c, vec2(size * 0.72, size * 1.25), 0.0, 1.28, w), w, k);
    }
    // le pas au sol
    if (L >= 3 && uFew < 0.5 && s < 0.26) {
      float kk = 1.0 - s / 0.26;
      vec2 at = vec2(c.x - 0.05, floorY);
      shine(join(lens(p, at - vec2(0.16 + 0.05 * fi, 0.0), at + vec2(0.16 + 0.05 * fi, 0.0), 0.022 * kk), lens(p, at, at + vec2(-0.10, 0.12), 0.014 * kk)), 0.022 * kk, kk);
    }
  }
  float s = L >= 2 ? sec - 0.22 : 0.06;
  if (s <= 0.0) return;
  // la lancée : un trait qui relie les trois et file au-delà
  if (L >= 4 && s < 0.3) {
    float head = easeOut(s / 0.06, 2.4), tail = pow(sat((s - 0.07) / 0.22), 1.3);
    float w = 0.045 * (1.0 - 0.5 * sat((s - 0.12) / 0.18));
    if (head - tail > 0.03) shine(blade(p, vec2(mix(-0.82, 0.94, tail), mix(-0.20, 0.10, tail)), vec2(mix(-0.82, 0.94, head), mix(-0.20, 0.10, head)), w), w, 1.0);
  }
  if (L >= 5 && s > 0.03 && s < 0.18) {
    float k = 1.0 - sat((s - 0.06) / 0.12);
    shine(glint(p, vec2(0.46, 0.04), 0.34 * k, 0.034 * k, 0.5), 0.034 * k, k);
  }
}
`;

/** le Coup de bouclier : la face d'un bouclier arrive à plat, cogne, et tout rebondit */
const BOUCLIER = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.58 : 0.09;
  float come = L >= 2 ? easeOut(sec / 0.065, 2.4) : 1.0;
  float back = pow(sat((sec - 0.12) / 0.3), 1.2);
  float cx = mix(-0.92, -0.06, come) - 0.2 * back;
  float k = 1.0 - sat((sec - 0.14) / 0.22);
  if (k > 0.0) {
    // le bord, large, bombé vers la cible ; un second cercle dedans ; la bosse au milieu
    float w = 0.095 * k;
    shine(bow(p, vec2(cx - 0.30, 0.0), vec2(0.40, 0.58), 0.0, 1.38, w), w, k);
    if (L >= 3) shine(bow(p, vec2(cx - 0.30, 0.0), vec2(0.22, 0.36), 0.0, 1.25, w * 0.5), w * 0.5, 0.85 * k);
    if (L >= 3) shine(glint(p, vec2(cx + 0.10, 0.0), 0.17 * k, 0.034 * k, 0.0), 0.034 * k, k);
  }
  float s = L >= 2 ? sec - 0.06 : 0.04;
  if (s <= 0.0) return;
  // le choc : des traits à plat qui filent derrière la cible
  if (L >= 4 && s < 0.26) {
    float kk = 1.0 - sat((s - 0.06) / 0.2);
    float grow = easeOut(s / 0.09, 2.4);
    for (int i = 0; i < 5; i++) {
      float fi = float(i) - 2.0;
      float y = fi * 0.19;
      float x0 = 0.16 + 0.06 * abs(fi) + 0.28 * grow, len = (0.52 - 0.09 * abs(fi)) * grow;
      float w = 0.030 * kk;
      shine(blade(p, vec2(x0, y), vec2(x0 + len, y * 1.14), w), w, kk);
    }
  }
  if (s < 0.12) {
    float kk = 1.0 - s / 0.12;
    shine(lens(p, vec2(0.10, -0.62 * kk), vec2(0.10, 0.62 * kk), 0.048 * kk), 0.048 * kk, kk);
  }
  // les éclats qui reviennent en arrière
  if (L >= 5) {
    for (int i = 0; i < 5; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3)) continue;
      float fi = float(i);
      float life = (s - 0.02 - 0.012 * fi) / 0.28;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 2.2 + 0.46 * fi;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = vec2(0.05, 0.0) + d * (0.2 + 0.55 * easeOut(life, 2.0)) + vec2(0.0, -0.35) * life * life;
      float ws = 0.022 * (1.0 - life);
      shine(lens(p, at - d * 0.07, at + d * 0.07, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** le Premier sang : une coupe d'un seul fil, très longue ; un silence ; puis elle s'ouvre et goutte */
const SANG = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.8 : 0.34;
  float floorY = uGround + 0.04;
  vec2 from = vec2(-0.90, 0.26), to = vec2(0.90, -0.06);
  float head = L >= 2 ? easeOut(sec / 0.032, 2.6) : 1.0;
  // le fil, fin, qui reste
  float k = 1.0 - sat((sec - 0.42) / 0.3);
  if (k > 0.0) {
    float open = L >= 2 ? easeOut((sec - 0.17) / 0.08, 3.0) : 1.0;
    float w = (0.026 + 0.050 * open * (1.0 - sat((sec - 0.28) / 0.3))) * k;
    shine(lens(p, from, mix(from, to, head), w), w, k);
    // la seconde lèvre, sous la première
    if (L >= 3 && open > 0.05) {
      vec2 off = vec2(-0.015, -0.085) * open;
      shine(lens(p, mix(from, to, 0.2) + off, mix(from, to, 0.82) + off, 0.022 * k), 0.022 * k, 0.85 * k);
    }
  }
  // le point d'entrée et le point de sortie
  if (L >= 3 && sec < 0.15) {
    float kk = 1.0 - sat((sec - 0.05) / 0.1);
    shine(glint(p, to, 0.21 * kk, 0.022 * kk, 0.6), 0.022 * kk, kk);
  }
  // les gouttes : elles se détachent le long du fil et tombent
  if (L >= 4) {
    for (int i = 0; i < 9; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float born = 0.2 + hash11(fi + 81.0) * 0.18;
      float life = (sec - born) / 0.36;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = mix(from, to, 0.16 + 0.085 * fi) + vec2(0.03 * (hash11(fi + 82.0) - 0.5), -0.05 - 0.78 * life * life);
      if (at.y < floorY) continue;
      float w = 0.026 * (1.0 - 0.7 * life);
      shine(blade(p, at + vec2(0.0, 0.06 + 0.12 * life), at - vec2(0.0, 0.015), w), w, 1.0 - life * life);
    }
  }
}
`;

/** Fend-armure : une taille large de l'épaule à la hanche, la fente qu'elle laisse, et cinq plaques d'armure arrachées qui tournent et tombent */
const FENDARMURE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.7 : 0.2;
  vec2 from = vec2(-0.66, 0.80), to = vec2(0.50, -0.30);
  float head = L >= 2 ? easeOut(sec / 0.05, 2.6) : 1.0;
  // la taille, large, qui reste un instant
  float k = 1.0 - sat((sec - 0.2) / 0.3);
  if (k > 0.0) {
    float w = 0.090 * k;
    shine(blade(p, from, mix(from, to, head), w), w, k);
    // la fente derrière elle : un second fil, plus fin, décalé
    if (L >= 3) {
      vec2 off = vec2(0.06, 0.07);
      shine(lens(p, from + off, mix(from, to, head * 0.9) + off, 0.030 * k), 0.030 * k, 0.8 * k);
    }
  }
  float s = sec - 0.045;
  if (s <= 0.0) return;
  vec2 hit = mix(from, to, 0.5);
  // le choc au milieu de la taille
  if (s < 0.12) {
    float kk = 1.0 - s / 0.12;
    shine(glint(p, hit, 0.30 * kk, 0.038 * kk, 0.5), 0.038 * kk, kk);
  }
  // les plaques : cinq pièces courtes et épaisses, arrachées le long de la taille
  if (L >= 3) {
    for (int i = 0; i < 5; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3)) continue;
      float fi = float(i);
      float life = (s - 0.012 * fi) / 0.42;
      if (life <= 0.0 || life >= 1.0) continue;
      float side = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
      vec2 v = vec2(side * (0.28 + 0.32 * hash11(fi + 3.0)), 0.55 + 0.3 * hash11(fi + 9.0));
      vec2 at = mix(from, to, 0.2 + 0.15 * fi) + v * life * 0.75 + vec2(0.0, -0.95) * life * life;
      if (at.y < uGround + 0.03) continue;
      float ang = (fi * 1.3 + life * 5.0) * side;
      vec2 d = vec2(cos(ang), sin(ang));
      float wp = 0.052 * (1.0 - 0.5 * life);
      shine(lens(p, at - d * 0.11, at + d * 0.11, wp), wp, 1.0 - life * life);
    }
  }
  // les éclats fins du fer
  if (L >= 5) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.02 - 0.01 * fi) / 0.3;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 0.4 + 1.05 * fi;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = hit + d * (0.12 + 0.5 * easeOut(life, 2.0)) + vec2(0.0, -0.3) * life * life;
      float ws = 0.022 * (1.0 - life);
      shine(blade(p, at - d * 0.08, at, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** le Souffle coupé : une lame droite qui entre dans le ventre, trois croissants d'air qui partent derrière le coup, des traits à plat et des bouffées qui montent */
const HALETANT = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.7 : 0.18;
  vec2 hit = vec2(0.04, -0.06);
  float head = L >= 2 ? easeOut(sec / 0.045, 2.4) : 1.0;
  // le coup : droit, à hauteur du ventre
  float k = 1.0 - sat((sec - 0.1) / 0.2);
  if (k > 0.0) {
    float w = 0.105 * k;
    shine(blade(p, vec2(-0.88, hit.y), vec2(mix(-0.88, hit.x, head), hit.y), w), w, k);
  }
  float s = sec - 0.04;
  if (s <= 0.0) return;
  // les croissants d'air : ils partent du coup, vers l'arrière de la cible, de plus en plus larges
  for (int i = 0; i < 3; i++) {
    if (L < 2 + i) continue;
    float fi = float(i);
    float life = (s - 0.05 * fi) / 0.44;
    if (life <= 0.0 || life >= 1.0) continue;
    float r = 0.16 + 0.62 * easeOut(life, 1.8);
    float w = 0.052 * (1.0 - life);
    shine(bow(p, hit, vec2(r * 0.85, r), 0.0, 1.35 - 0.2 * fi, w), w, (1.0 - life * life) * (1.0 - 0.2 * fi));
  }
  // des traits à plat, emportés vers l'arrière
  if (L >= 4) {
    for (int i = 0; i < 4; i++) {
      float fi = float(i) - 1.5;
      float life = (s - 0.03 - 0.012 * float(i)) / 0.34;
      if (life <= 0.0 || life >= 1.0) continue;
      float x0 = 0.24 + 0.55 * easeOut(life, 1.8), len = 0.42 * (1.0 - 0.5 * life);
      float y = hit.y + fi * 0.15;
      float w = 0.024 * (1.0 - life);
      shine(blade(p, vec2(x0 - len, y), vec2(x0, y), w), w, 1.0 - life);
    }
  }
  // le souffle qui sort : des bouffées qui montent et reculent
  if (L >= 5) {
    for (int i = 0; i < 4; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3)) continue;
      float fi = float(i);
      float life = (s - 0.1 - 0.05 * fi) / 0.36;
      if (life <= 0.0 || life >= 1.0) continue;
      vec2 at = vec2(-0.05 - 0.22 * life + 0.06 * fi, 0.16 + 0.5 * life + 0.05 * fi);
      float w = 0.040 * (1.0 - life);
      shine(arcBlade(p, at, vec2(0.12, 0.09), 0.3, 5.6, w), w, 0.8 * (1.0 - life));
    }
  }
}
`;

/** le Jarret tranché : une lame au ras du sol qui traverse les jambes de part en part, deux coudes qui cèdent, et les éclats qui tombent à terre */
const JARRET = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.66 : 0.2;
  float fl = uGround + 0.24;
  float head = L >= 2 ? easeOut(sec / 0.05, 2.6) : 1.0;
  // le fil, long, à hauteur des jarrets
  float k = 1.0 - sat((sec - 0.18) / 0.3);
  if (k > 0.0) {
    float w = 0.062 * k;
    shine(blade(p, vec2(-0.92, fl - 0.04), vec2(mix(-0.92, 0.92, head), fl + 0.02), w), w, k);
    if (L >= 3) shine(lens(p, vec2(-0.55, fl + 0.10), vec2(mix(-0.55, 0.62, head), fl + 0.13), 0.026 * k), 0.026 * k, 0.8 * k);
  }
  float s = sec - 0.045;
  if (s <= 0.0) return;
  // les jarrets qui cèdent : deux petits coudes qui se brisent de part et d'autre du corps
  if (L >= 3 && s < 0.3) {
    float kk = 1.0 - sat((s - 0.06) / 0.2), open = easeOut(s / 0.12, 2.2);
    for (int j = 0; j < 2; j++) {
      float side = j == 0 ? -1.0 : 1.0;
      vec2 knee = vec2(side * 0.13, fl + 0.02);
      float w = 0.034 * kk;
      shine(lens(p, knee, knee + vec2(side * 0.2 * open, 0.26 * open), w), w, kk);
      shine(lens(p, knee, knee + vec2(-side * 0.04 * open, -0.18 * open), w), w, 0.8 * kk);
    }
  }
  // des éclats qui jaillissent du fil et retombent sur le sol
  if (L >= 4) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.02 - 0.012 * fi) / 0.36;
      if (life <= 0.0 || life >= 1.0) continue;
      float side = mod(fi, 2.0) < 0.5 ? -1.0 : 1.0;
      vec2 at = vec2(side * (0.1 + 0.07 * fi) * (0.4 + life), fl + 0.5 * life - 0.95 * life * life);
      if (at.y < uGround + 0.02) continue;
      float w = 0.024 * (1.0 - 0.5 * life);
      shine(lens(p, at - vec2(0.0, 0.07), at + vec2(0.0, 0.07), w), w, 1.0 - life * life);
    }
  }
  // la poussière à plat, des deux côtés
  if (L >= 5 && s > 0.08 && s < 0.4) {
    float kk = 1.0 - sat((s - 0.08) / 0.3), grow = easeOut((s - 0.08) / 0.2, 2.0);
    for (int j = 0; j < 2; j++) {
      float side = j == 0 ? -1.0 : 1.0;
      float w = 0.026 * kk;
      shine(blade(p, vec2(side * 0.1, uGround + 0.05), vec2(side * (0.2 + 0.5 * grow), uGround + 0.05), w), w, 0.7 * kk);
    }
  }
}
`;

/** le Brise-garde : la garde dressée devant la cible, un coup d'en haut qui la fend, et ses éclats qui partent de tous côtés */
const BRISEGARDE = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 0.74 : 0.2;
  vec2 c = vec2(0.02, 0.04);
  // la garde : un arc large, dressé devant la cible, qui tient avant le coup puis se défait
  float kg = (1.0 - sat((sec - 0.12) / 0.14)) * (L >= 2 ? sat(sec / 0.05) : 1.0);
  if (kg > 0.0) {
    float w = 0.06 * kg;
    shine(bow(p, c - vec2(0.12, 0.0), vec2(0.36, 0.62), 0.0, 1.35, w), w, 0.9 * kg);
    if (L >= 3) shine(bow(p, c - vec2(0.12, 0.0), vec2(0.24, 0.44), 0.0, 1.2, w * 0.5), w * 0.5, 0.7 * kg);
  }
  // le coup d'en haut : une lame droite qui tombe sur l'arc
  float fall = L >= 2 ? easeOut((sec - 0.08) / 0.05, 2.4) : 1.0;
  float kb = 1.0 - sat((sec - 0.18) / 0.22);
  if (kb > 0.0 && sec > 0.08) {
    float w = 0.085 * kb;
    shine(blade(p, vec2(-0.02, 0.98), vec2(-0.02, mix(0.98, -0.52, fall)), w), w, kb);
  }
  float s = sec - 0.14;
  if (s <= 0.0) return;
  // la fente et la croix de lumière
  if (s < 0.14) {
    float kk = 1.0 - s / 0.14;
    shine(glint(p, c, 0.34 * kk, 0.040 * kk, 0.0), 0.040 * kk, kk);
  }
  // les éclats de la garde : sept morceaux d'arc qui s'en vont
  if (L >= 3) {
    for (int i = 0; i < 7; i++) {
      if (uFew > 0.5 && (i == 1 || i == 4)) continue;
      float fi = float(i) - 3.0;
      float life = (s - 0.012 * abs(fi)) / 0.4;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = fi * 0.34;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = c + d * vec2(0.3 + 0.7 * easeOut(life, 2.0), 0.55 + 0.4 * easeOut(life, 2.0)) * 0.9 + vec2(0.0, -0.7) * life * life;
      if (at.y < uGround + 0.03) continue;
      float w = 0.040 * (1.0 - life);
      vec2 t2 = vec2(-d.y, d.x);
      shine(lens(p, at - t2 * 0.09, at + t2 * 0.09, w), w, 1.0 - life * life);
    }
  }
  // des étincelles fines
  if (L >= 5) {
    for (int i = 0; i < 6; i++) {
      if (uFew > 0.5 && mod(float(i), 2.0) > 0.5) continue;
      float fi = float(i);
      float life = (s - 0.01 * fi) / 0.26;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 0.5 + 1.0 * fi;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = c + d * (0.1 + 0.5 * easeOut(life, 2.0));
      float ws = 0.020 * (1.0 - life);
      shine(blade(p, at - d * 0.07, at, ws), ws, 1.0 - life * life);
    }
  }
}
`;

/** l'Assommoir : un coup court à hauteur de la tête, des anneaux de choc qui s'élargissent autour d'elle, puis des étoiles qui tournent longtemps */
const ASSOMME = /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  begin(t, p, px);
  float sec = L >= 2 ? t * 1.0 : 0.3;
  vec2 head = vec2(0.02, 0.62);
  float come = L >= 2 ? easeOut(sec / 0.045, 2.4) : 1.0;
  // le coup : court, du pommeau
  float k = 1.0 - sat((sec - 0.08) / 0.16);
  if (k > 0.0) {
    float w = 0.10 * k;
    shine(blade(p, vec2(-0.78, head.y - 0.04), vec2(mix(-0.78, head.x - 0.06, come), head.y), w), w, k);
  }
  float s = sec - 0.045;
  if (s <= 0.0) return;
  // le choc
  if (s < 0.12) {
    float kk = 1.0 - s / 0.12;
    shine(glint(p, head, 0.28 * kk, 0.040 * kk, 0.0), 0.040 * kk, kk);
  }
  // deux anneaux qui s'élargissent autour de la tête
  if (L >= 2) {
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float life = (s - 0.07 * fi) / 0.36;
      if (life <= 0.0 || life >= 1.0) continue;
      float r = 0.12 + 0.42 * easeOut(life, 1.8);
      float w = 0.036 * (1.0 - life);
      shine(arcBlade(p, head, vec2(r, r * 0.8), 0.0, 6.2, w), w, 1.0 - life * life);
    }
  }
  // les étoiles : quatre éclats qui tournent autour de la tête, longtemps, et s'éteignent à la fin
  if (L >= 3) {
    float kk = sat((s - 0.1) / 0.1) * (1.0 - sat((s - 0.62) / 0.28));
    if (kk > 0.0) {
      for (int i = 0; i < 4; i++) {
        if (uFew > 0.5 && (i == 1 || i == 3)) continue;
        float a = 6.2832 * float(i) / 4.0 + s * 7.0;
        vec2 at = head + vec2(cos(a) * 0.34, sin(a) * 0.13 + 0.22);
        float w = 0.028 * kk;
        shine(glint(p, at, 0.10 * kk, w, a), w, kk);
      }
    }
  }
  // les points de lumière qui retombent du coup
  if (L >= 5) {
    for (int i = 0; i < 5; i++) {
      if (uFew > 0.5 && (i == 1 || i == 3)) continue;
      float fi = float(i);
      float life = (s - 0.02 - 0.012 * fi) / 0.34;
      if (life <= 0.0 || life >= 1.0) continue;
      float a = 0.6 + 1.2 * fi;
      vec2 d = vec2(cos(a), sin(a));
      vec2 at = head + d * (0.1 + 0.45 * easeOut(life, 2.0)) + vec2(0.0, -0.3) * life * life;
      float ws = 0.020 * (1.0 - life);
      shine(blade(p, at - d * 0.07, at, ws), ws, 1.0 - life * life);
    }
  }
}
`;

export type SkillShape = 'fendarmure' | 'haletant' | 'jarret' | 'brisegarde' | 'assomme' | 'breche' | 'feinte' | 'grace' | 'desarme' | 'poignet' | 'sursaut' | 'contre' | 'bascule' | 'tout' | 'detonation' | 'foulee' | 'bouclier' | 'sang';

export const SKILL_SHAPES: Readonly<Record<SkillShape, EclatDef>> = {
  breche: { duration: 0.62, size: 4.8, y: 1.35, flash: [[0.05, 0.14]], light: { element: 'earth', at: 0.05, intensity: 18, duration: 0.45 }, colours: { hot: 0xfff2d0, vif: 0xe09a30, vif2: 0xf0bc50, deep: 0x5a2806 }, glsl: BRECHE },
  feinte: { duration: 0.52, size: 4.4, y: 1.3, flash: [[0.14, 0.22]], light: { element: 'steel', at: 0.14, intensity: 13, duration: 0.3 }, colours: { hot: 0xf6eeff, vif: 0x9c64ff, vif2: 0x6c84ff, deep: 0x260e6c }, glsl: FEINTE },
  grace: { duration: 1, size: 6, y: 1.75, flash: [[0.07, 0.22]], light: { element: 'arcane', at: 0.07, intensity: 28, duration: 0.65 }, colours: { hot: 0xfff6fa, vif: 0xff4d86, vif2: 0xb9bcff, deep: 0x241052 }, glsl: GRACE },
  desarme: { duration: 0.66, size: 4.8, y: 1.6, flash: [[0.07, 0.15]], light: { element: 'steel', at: 0.07, intensity: 14, duration: 0.35 }, colours: { hot: 0xf4fbff, vif: 0x6cc0ee, vif2: 0xb8dcf0, deep: 0x123852 }, glsl: DESARME },
  poignet: { duration: 0.62, size: 3.8, y: 1.35, flash: [[0.01, 0.08], [0.07, 0.13]], light: { element: 'blood', at: 0.02, intensity: 11, duration: 0.4 }, colours: { hot: 0xffeef4, vif: 0xf0488c, vif2: 0xb45cf0, deep: 0x4c0a34 }, glsl: POIGNET },
  sursaut: { duration: 1, size: 6, y: 1.5, flash: [[0.01, 0.07], [0.14, 0.2], [0.33, 0.47]], light: { element: 'blood', at: 0.33, intensity: 28, duration: 0.6 }, colours: { hot: 0xfff0e4, vif: 0xff2838, vif2: 0xff7c34, deep: 0x5c040e }, glsl: SURSAUT },
  contre: { duration: 0.68, size: 4.8, y: 1.35, flash: [[0.17, 0.26]], light: { element: 'wind', at: 0.16, intensity: 15, duration: 0.35 }, colours: { hot: 0xf0fff4, vif: 0x2ce0a4, vif2: 0x9cee54, deep: 0x064a30 }, glsl: CONTRE },
  bascule: { duration: 0.68, size: 4.8, y: 1.2, flash: [[0.03, 0.1], [0.15, 0.24]], light: { element: 'earth', at: 0.15, intensity: 18, duration: 0.4 }, colours: { hot: 0xfaffe0, vif: 0xc4e428, vif2: 0x68cc3c, deep: 0x264200 }, glsl: BASCULE },
  tout: { duration: 0.8, size: 5.4, y: 1.4, flash: [[0.05, 0.1], [0.15, 0.2], [0.27, 0.42]], light: { element: 'fire', at: 0.28, intensity: 25, duration: 0.5 }, colours: { hot: 0xfff2e0, vif: 0xff6a10, vif2: 0xff2860, deep: 0x6c0e0a }, glsl: TOUT },
  detonation: { duration: 0.8, size: 5.4, y: 1.35, flash: [[0.12, 0.26]], light: { element: 'fire', at: 0.12, intensity: 28, duration: 0.55 }, colours: { hot: 0xfff9dc, vif: 0xff941c, vif2: 0xffdc3c, deep: 0x761600 }, glsl: DETONATION },
  foulee: { duration: 0.68, size: 5.2, y: 1.3, flash: [[0.02, 0.07], [0.1, 0.15], [0.22, 0.32]], light: { element: 'sky', at: 0.22, intensity: 18, duration: 0.4 }, colours: { hot: 0xecffff, vif: 0x14d4e8, vif2: 0x3c98ff, deep: 0x033a60 }, glsl: FOULEE },
  bouclier: { duration: 0.58, size: 4.8, y: 1.35, flash: [[0.06, 0.15]], light: { element: 'sky', at: 0.06, intensity: 19, duration: 0.35 }, colours: { hot: 0xeef6ff, vif: 0x4c88ff, vif2: 0x84ccff, deep: 0x0a1a58 }, glsl: BOUCLIER },
  // the five supers of journal Passe SU2 (the operator's « d'autres super », 13/12/2026)
  fendarmure: { duration: 0.78, size: 5.4, y: 1.4, flash: [[0.05, 0.14], [0.18, 0.26]], light: { element: 'steel', at: 0.05, intensity: 20, duration: 0.5 }, colours: { hot: 0xfff4e0, vif: 0xe0a040, vif2: 0xb8c4d0, deep: 0x3a2410 }, glsl: FENDARMURE },
  haletant: { duration: 0.78, size: 5.2, y: 1.3, flash: [[0.04, 0.12]], light: { element: 'wind', at: 0.04, intensity: 17, duration: 0.45 }, colours: { hot: 0xf0ffff, vif: 0x70d8ff, vif2: 0xb0f0d8, deep: 0x0a3a50 }, glsl: HALETANT },
  jarret: { duration: 0.72, size: 5.2, y: 1.2, flash: [[0.05, 0.13]], light: { element: 'earth', at: 0.05, intensity: 17, duration: 0.45 }, colours: { hot: 0xfff0d8, vif: 0xd0602a, vif2: 0xf0a050, deep: 0x3a1004 }, glsl: JARRET },
  brisegarde: { duration: 0.8, size: 5.4, y: 1.4, flash: [[0.14, 0.24]], light: { element: 'gold', at: 0.14, intensity: 22, duration: 0.5 }, colours: { hot: 0xfffbe8, vif: 0xffd23c, vif2: 0xff9a2c, deep: 0x5a3400 }, glsl: BRISEGARDE },
  assomme: { duration: 1, size: 5, y: 1.55, flash: [[0.045, 0.12]], light: { element: 'arcane', at: 0.05, intensity: 18, duration: 0.6 }, colours: { hot: 0xfffbe0, vif: 0xffe14a, vif2: 0xb06cff, deep: 0x2a1060 }, glsl: ASSOMME },
  sang: { duration: 0.8, size: 4.8, y: 1.45, flash: [[0.02, 0.08], [0.18, 0.28]], light: { element: 'blood', at: 0.18, intensity: 15, duration: 0.5 }, colours: { hot: 0xffe8ec, vif: 0xff1c4c, vif2: 0xd80c38, deep: 0x48000e }, glsl: SANG },
};
