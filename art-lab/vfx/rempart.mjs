// « Rempart d'ivoire » : un effet d'étude pour la garde (art-lab/vfx/README.md). Aucune page du jeu ne le charge.
//
// LA COMMANDE
//   Qui sur qui : l'adversaire frappe Ren ; un pan de muraille d'ivoire jaillit du sol entre eux, encaisse et tient, puis s'écroule.
//   Sens : dans le repère le frappeur est à GAUCHE (le socle retourne l'image : dans l'arène le coup vient de DROITE). L'origine est Ren,
//   le rempart devant lui, vu de trois quarts : la face qui reçoit, nette au bout du frappeur ; l'épaisseur côté Ren se perd en lumière.
//   Durée 1,2 s : jaillissement 60 à 190 ms, contact à 288 ms, les pierres frappées partent dès 520 ms, le reste s'écroule de 700 ms à la fin.
//   Image clé : l'éclair du choc sur la face, les joints qui rougeoient d'ambre à mesure que l'onde entre dans la pierre, rien ne traverse.
//   Couleurs : presque blanc, ivoire, ardoise mauve (l'ombre), encre ; l'ambre seulement pour le coup et son choc.
export const NAME = 'Rempart d’ivoire';
export const DURATION = 1.2;
export const LAYERS = ['La forme', 'Les deux bords', 'La matière (assises, veines)', 'La brèche et l’écroulement', 'Les aplats et l’encre', 'Les accents et l’onde encaissée', 'Les éclats, les blocs, les étincelles', 'Le coup, le choc, le sol, la poussière'];
export const PALETTE = { hot: 0xfff5df, vif: 0xe4d3a8, vif2: 0xff9d24, deep: 0x75698a, ink: 0x151230, smoke: 0x34305a, smokeLit: 0x7a729f, bg: 0x14132b };
export const STAGE = { on: 'ren', pose: 'guard', y: 1.55, z: 0.4, size: 5.6, focus: [-0.47, -0.06], moments: [0.215, 0.27, 0.68] };

export const GLSL = /* glsl */ `
const float G = -0.553;                      // le sol
const float XF = -0.725, XN = -0.250;        // le bout du frappeur (loin), le bout de Ren (près)
const float DX = 0.085, SLOPE = 0.50;        // l'épaisseur : vers le fond, donc à droite et vers le haut
const float T_RISE = 0.05, T_HIT = 0.24;
const vec2 HIT = vec2(-0.630, -0.060);       // le contact, sur la face qui regarde le frappeur

// LA FORME, posée à la main : un pan de mur en perspective (le bout proche plus haut et plus bas), un socle, un parapet, trois merlons
float along(float x) { return (x - XF) / (XN - XF); }
float yBase(float x) { return G + mix(0.062, -0.012, along(min(x, XN))); }
float yTall(float x) { return mix(0.640, 0.790, along(min(x, XN))); }
float xOut(float h) {
  if (h < 0.095) return XF - 0.034;                                          // le socle
  if (h > 0.835) return XF - 0.028;                                          // le parapet qui déborde
  return XF + mix(-0.010, 0.014, smoothstep(0.095, 0.78, h));                // un léger fruit
}
vec4 merlon(int i) {   // gauche, droite, hauteur, chanfrein : ils grandissent en venant vers nous
  return i == 0 ? vec4(-0.753, -0.640, 0.108, 0.020) : i == 1 ? vec4(-0.560, -0.444, 0.124, 0.022) : vec4(-0.364, -0.236, 0.142, 0.026);
}
float box(float dx, float dy) { return length(max(vec2(dx, dy), 0.0)) + min(max(dx, dy), 0.0); }
// la face seule (négative dedans)
float face(vec2 q) {
  float yb = yBase(q.x), tall = yTall(q.x), y = q.y - yb;
  float d = box(max(XF - 0.034 - q.x, q.x - XN), max(-0.05 - y, y - 0.095 * tall));
  d = min(d, box(max(xOut(sat(y / tall)) - q.x, q.x - XN), max(0.095 * tall - y, y - 0.835 * tall)));
  return min(d, box(max(XF - 0.028 - q.x, q.x - XN), max(0.835 * tall - y, y - tall)));
}
float merlons(vec2 q) {
  float top = yBase(q.x) + yTall(q.x), d = 10.0;
  for (int i = 0; i < 3; i++) {
    vec4 m = merlon(i);
    float edge = min(q.x - m.x, m.y - q.x);
    float cap = top + m.z - max(m.w - edge, 0.0);
    d = min(d, box(max(m.x - q.x, q.x - m.y), max(top - 0.012 - q.y, q.y - cap)));
  }
  return d;
}
// l'épaisseur : le bout du mur, le chemin de ronde, le flanc des merlons
float thickness(vec2 q) {
  float yy = q.y - max(q.x - XN, 0.0) * SLOPE;
  float d = box(max(XN - 0.004 - q.x, q.x - XN - DX), max(yBase(XN) - yy, yy - yBase(XN) - yTall(XN)));
  float top = yBase(q.x) + yTall(q.x);
  d = min(d, box(max(XF - 0.015 - q.x, q.x - XN), max(top - 0.010 - q.y, q.y - top - 0.030)));
  for (int i = 0; i < 3; i++) {
    vec4 m = merlon(i);
    float u = q.x - m.y, ty = yBase(m.y) + yTall(m.y);
    d = min(d, box(max(-0.004 - u, u - 0.036), max(ty - 0.012 + max(u, 0.0) * SLOPE - q.y, q.y - ty - m.z + m.w - max(u, 0.0) * SLOPE)));
  }
  return d;
}

// la poussière : des boules POSÉES À LA MAIN en trois bouffées (le jaillissement, le recul, l'écroulement), fondues entre elles
float puffBall(float field, vec2 p, float t, vec4 b, float t0, float span) {   // b : x, y au-dessus du sol, rayon, retard
  float life = sat((t - t0 - b.w) / span);
  if (life <= 0.0 || life >= 1.0) return field;
  vec2 c = vec2(-0.48 + (b.x + 0.48) * (0.80 + 0.42 * easeOut(life, 2.0)), G + b.y + 0.060 * life);
  float rad = b.z * easeOut(life * 4.0, 2.0) * (1.0 - 0.60 * life * life);
  vec2 d = p - c;
  float f = length(d) - rad * 0.80;                                         // un chou : une grosse boule et trois petites
  f = smin(f, length(d - vec2(-0.82, -0.28) * rad) - rad * 0.55, 0.010);
  f = smin(f, length(d - vec2(0.78, -0.34) * rad) - rad * 0.50, 0.010);
  f = smin(f, length(d - vec2(0.30, 0.58) * rad) - rad * 0.48, 0.010);
  return min(field, f);
}
float dust(vec2 p, float t) {
  float f = 10.0;
  f = puffBall(f, p, t, vec4(-0.765, 0.075, 0.072, 0.000), T_RISE, 0.36);
  f = puffBall(f, p, t, vec4(-0.185, 0.028, 0.080, 0.014), T_RISE, 0.38);
  f = puffBall(f, p, t, vec4(-0.110, 0.050, 0.070, 0.000), T_HIT, 0.32);    // le mur recule : la terre se soulève derrière lui
  f = puffBall(f, p, t, vec4(-0.760, 0.070, 0.100, 0.040), 0.63, 0.40);     // les pierres tombent
  f = puffBall(f, p, t, vec4(-0.560, 0.045, 0.115, 0.100), 0.63, 0.40);
  f = puffBall(f, p, t, vec4(-0.345, 0.040, 0.118, 0.080), 0.63, 0.40);
  f = puffBall(f, p, t, vec4(-0.165, 0.020, 0.078, 0.140), 0.63, 0.36);
  return f + (vnoise(p * 34.0 + vec2(0.0, -t * 3.0)) - 0.5) * 0.016;
}

// une fissure : trois segments aux angles vifs qui s'ouvrent l'un après l'autre en s'amincissant
float crack(vec2 d, vec2 a, vec2 b, vec2 c, float grow, float w) {
  float f = 10.0, g0 = sat(grow * 3.0), g1 = sat(grow * 3.0 - 1.0), g2 = sat(grow * 3.0 - 2.0);
  if (g0 > 0.0) f = min(f, taper(d, vec2(0.0), a * g0, w, w * 0.70));
  if (g1 > 0.0) f = min(f, taper(d, a, mix(a, b, g1), w * 0.70, w * 0.40));
  if (g2 > 0.0) f = min(f, taper(d, b, mix(b, c, g2), w * 0.40, 0.0));
  return f;
}

// un bloc qui tombe : une pierre de taille ébréchée (deux coins cassés), un dessus clair, une face à l'ombre, cernée d'encre
void block(vec2 p, float t, float px, vec2 from, vec2 vel, vec2 size, float t0, float spin) {
  float tau = t - t0;
  if (tau <= 0.0 || tau >= 0.40) return;
  float rest = G + size.y * 0.9;
  float land = (vel.y + sqrt(vel.y * vel.y + 88.0 * max(from.y - rest, 0.0))) / 44.0;        // quand il touche le sol
  float ta = min(tau, land);
  vec2 c = from + vec2(vel.x * ta, vel.y * ta - 22.0 * ta * ta);
  vec2 v = vec2(vel.x, vel.y - 44.0 * ta);                                                   // sa vitesse : en l'air, deux traits le suivent
  float speed = length(v);                                                                   // (sans eux, arrêté sur une image, il a l'air posé)
  if (tau < land && speed > 1.5) {
    vec2 back = -v / speed, across = vec2(-back.y, back.x) * size.x * 0.55;
    float len = min(0.024 * speed, 0.15);
    float n = min(needle(p, c + across + back * (size.y + len), c + across + back * size.y, 0.0034),
                  needle(p, c - across + back * (size.y + len * 0.65), c - across + back * size.y, 0.0028));
    light(uVif, (1.0 - smoothstep(-px * 0.5, px, n)) * sat((speed - 1.5) / 3.0) * 0.75);
  }
  vec2 r = rot(p - c, -spin * ta);
  float d = max(abs(r.x) - size.x, abs(r.y) - size.y);
  d = max(d, dot(r, vec2(0.52, 0.85)) - (size.x * 0.52 + size.y * 0.85) * 0.74);
  d = max(d, dot(r, vec2(-0.78, -0.62)) - (size.x * 0.78 + size.y * 0.62) * 0.82);
  float inside = 1.0 - smoothstep(-px, px, d);
  inside *= step(sat((tau - max(land, 0.12) - 0.03) / 0.10) * 1.1 - 0.05, vnoise(r * 55.0 + from * 31.0));   // il s'effrite au sol
  vec3 tone = r.y > size.y * 0.25 + r.x * 0.25 ? uVif : mix(uVif, uDeep, 0.68);
  paint(d > -0.0085 ? uInk : tone * uExposure, inside);
}

// le coup : un point de la courbe suivie par la lame adverse, de loin jusqu'au contact
vec2 stroke(float s) { return mix(mix(vec2(-0.860, 0.500), vec2(-1.040, 0.140), s), mix(vec2(-1.040, 0.140), HIT, s), s); }

void drawFx(vec2 p, float t, int L, float px) {
  // LE TEMPS : le mur jaillit du sol (merlon après merlon, avec un dépassement), encaisse, recule, se retasse
  float col = p.x < -0.600 ? 0.0 : p.x < -0.404 ? 1.0 : 2.0;
  float rise = easeOut((t - T_RISE - col * 0.008) / 0.10, 3.0);
  float over = 0.036 * sin(3.14159 * sat((t - T_RISE - 0.085 - col * 0.008) / 0.075));
  float lift = (1.0 - rise) * 1.02 - over;
  float a = max(t - T_HIT, 0.0);
  float shove = 0.052 * (1.0 - exp(-a * 90.0)) * exp(-a * 8.0);                              // le haut recule plus que le pied
  vec2 q = vec2(p.x - shove * (0.15 + sat((p.y - G) / 0.9)), p.y + lift);                    // q : le repère du mur
  float above = smoothstep(-px, px, p.y - yBase(p.x) - max(p.x - XN, 0.0) * SLOPE) * step(T_RISE, t);   // il sort de terre

  // LE REPÈRE DU MUR : h du pied (0) au chemin de ronde (1), s le long du mur (0 côté coup, 1 côté Ren), en perspective
  float tall = yTall(q.x), h = (q.y - yBase(q.x)) / tall;
  float v = along(q.x);
  float s = sat(v) * 1.35 / (1.0 + 0.35 * sat(v));
  float dvds = (1.0 + 0.35 * sat(v)) * (1.0 + 0.35 * sat(v)) / 1.35;
  float fd = face(q), md = merlons(q), td = thickness(q);
  float front = min(fd, md);
  float sd = min(front, td);
  float inFront = 1.0 - smoothstep(-px, px, front);

  // 1 et 2. LA FORME ET SES DEUX BORDS : le côté du coup net au pixel, l'épaisseur côté Ren défaite en filets de lumière
  float wisp = vnoise(vec2(q.x * 170.0, q.y * 3.5 - t * 6.0));
  float soft = L >= 2 ? 1.0 - smoothstep(0.50, 1.05, (q.x - XN) / DX + (wisp - 0.5) * 0.55) : 1.0;
  float body = (1.0 - smoothstep(-px, px, sd)) * above * soft;

  // 3. LA MATIÈRE : six assises appareillées, une rangée de corbeaux, le parapet, les merlons ; des veines dans l'ivoire
  float course, fy = 0.5, sw, off, hc, step_ = 0.127;
  if (h < 0.762) { course = floor(h / 0.127); fy = fract(h / 0.127); sw = 0.36; off = mod(course, 2.0) * 0.18; hc = (course + 0.5) * 0.127; }
  else if (h < 0.835) { course = 6.0; fy = (h - 0.762) / 0.073; sw = 4.0; off = 0.0; hc = 0.80; step_ = 0.073; }
  else if (h < 1.0 || md > 0.0) { course = 7.0; fy = (h - 0.835) / 0.165; sw = 0.40; off = 0.15; hc = 0.92; step_ = 0.165; }
  else { course = q.x < -0.600 ? 8.0 : q.x < -0.404 ? 9.0 : 10.0; fy = (h - 1.0) / 0.20; sw = 4.0; off = 0.0; hc = 1.12; step_ = 0.20; }
  float sx = (s + off) / sw, id = floor(sx), fx = fract(sx);
  if (course > 5.0 && sw > 1.0) { id = 0.0; fx = 0.5; }
  float hb = hash21(vec2(id, course) + 3.1);
  float jd = min(min(fx, 1.0 - fx) * sw * (XN - XF) * dvds, h < 1.0 ? min(fy, 1.0 - fy) * step_ * tall : abs(h - 1.0) * tall);
  float joint = (1.0 - smoothstep(0.0036, 0.0036 + px, jd)) * inFront;
  float corbel = 0.0;
  if (course == 6.0) {   // les corbeaux : de petites arches d'ombre sous le parapet
    float k = fract((q.x - XF) / 0.066);
    corbel = step(abs(k - 0.5), 0.30 * sqrt(sat(1.0 - fy * fy * 0.9))) * inFront;
  }
  // la meurtrière : une fente étroite dans son encadrement de pierre de taille (la signature d'une fortification)
  float hs = (h - 0.49) * tall;
  float xs = q.x + 0.368;
  float slit = box(abs(xs) - 0.0085 * sat((0.072 - hs) / 0.030), abs(hs) - 0.072);
  float dressing = box(abs(xs) - 0.029, abs(hs) - 0.096);
  float veins = warped(vec2(q.x * 9.0 + hb * 9.0, q.y * 5.0), 0.35);
  float rising = 1.0 - smoothstep(T_RISE + 0.07, T_RISE + 0.18, t);
  float streak = vnoise(vec2(q.x * 48.0, q.y * 6.0 - t * 15.0));                              // la lumière monte avec le mur

  // 4. LA BRÈCHE ET L'ÉCROULEMENT : une pierre part d'un bloc ; autour du choc d'abord, puis de haut en bas
  float solid = 1.0, tf = 2.0;
  float cs = sat((id + 0.5) * sw - off);
  vec2 centre = vec2(mix(XF, XN, cs / (1.35 - 0.35 * cs)), 0.0);
  centre.y = yBase(centre.x) + hc * yTall(centre.x);
  float struck = course < 6.0 ? 1.0 - step(0.112, length(centre - HIT)) : 0.0;
  tf = struck > 0.5 ? 0.43 + hb * 0.09 : 0.585 + (1.0 - sat(hc / 1.12)) * 0.28 + hb * 0.030;
  if (L >= 4) {
    float gone = sat((t - tf) / 0.020);
    solid = step(gone * 1.1 - 0.05, vnoise(q * 17.0 + hb * 17.0));
    solid *= 1.0 - step(0.93, t);
  }
  body *= solid;

  // ---- derrière le mur : la trace au sol ----
  if (L >= 8) {
    float k = (p.x + 0.48) / 0.37;
    float reach = easeOut(t / T_RISE, 2.0);
    float line = exp(-abs(p.y - (yBase(p.x) - 0.012)) * 120.0) * (1.0 - smoothstep(reach * 0.7, reach, abs(k))) * step(abs(k), 1.0);
    light(uVif, line * (1.6 - 1.05 * smoothstep(0.14, 0.30, t)) * (1.0 - smoothstep(0.55, 0.85, t)));
    light(uVif, exp(-length((p - vec2(-0.48, G - 0.01)) * vec2(1.0, 4.2)) * 6.5) * 0.28 * (1.0 - smoothstep(0.45, 0.80, t)) * smoothstep(0.0, 0.05, t));
  }

  // ---- le mur ----
  float val = 0.98 - s * 0.50 + (hb - 0.5) * 0.30 + (L >= 3 ? (veins - 0.5) * 0.70 : 0.0);
  if (course < 6.0 || course == 7.0) val += step(0.80, fy) * 0.22 - step(fy, 0.17) * 0.22;   // chaque pierre : arête haute claire, dessous sombre
  float side = step(0.0, front) * step(td, 0.0);
  float walk = side * step(q.x, XN) * step(yBase(q.x) + yTall(q.x) - 0.011, q.y) * step(q.y, yBase(q.x) + yTall(q.x) + 0.031);
  if (L < 5) {
    float tone = L >= 3 ? mix(0.10 + 0.80 * sat(val) - joint * 0.45 - corbel * 0.45, walk > 0.5 ? 0.75 : 0.30, side) : 0.85;
    if (L >= 3 && inFront > 0.5 && dressing < 0.0) tone = slit < 0.0 ? 0.05 : 0.62;
    paint(vec3(tone), body);
  } else {
    // 5. LES APLATS : quatre valeurs franches, les joints, les corbeaux et la meurtrière à l'encre, un contour sombre côté coup
    vec3 mid = mix(uVif, uDeep, 0.52);
    vec3 c = val > 0.90 ? uHot : val > 0.46 ? uVif : val > 0.18 ? mid : uDeep * 0.80;
    if (h > 0.962 && h < 1.0) c = uHot;                                                        // le nez du parapet
    if (h > 1.0 && md > -0.018 && md < 0.0) c = uHot;                                          // l'arête des merlons
    if (q.x < xOut(sat(h)) + 0.020) c = uHot;                                                  // la tranche qui fait face au coup
    if (side > 0.5) c = walk > 0.5 ? mix(uHot, uVif, 0.6) : mix(uDeep, uVif, q.x > XN + DX * 0.55 ? 0.50 : 0.24);   // l'épaisseur, à l'ombre
    c *= uExposure;
    c += uVif * uExposure * rising * smoothstep(0.55, 0.85, streak) * 0.9;
    c = mix(c, uInk, max(joint * 0.90, corbel * 0.92));
    if (side > 0.5 && walk < 0.5 && q.x > XN) {   // les assises continuent sur le bout du mur : on voit son épaisseur
      float he = (q.y - (q.x - XN) * SLOPE - yBase(XN)) / yTall(XN);
      float de = (he < 0.80 ? min(fract(he / 0.127), 1.0 - fract(he / 0.127)) * 0.127 : abs(he - 0.835)) * yTall(XN);
      c = mix(c, uInk, (1.0 - smoothstep(0.003, 0.003 + px, de)) * 0.85);
    }
    if (inFront > 0.5) {
      if (dressing < 0.0) c = (xs > 0.008 ? mix(uVif, uHot, 0.45) : mix(uVif, uDeep, 0.20)) * uExposure;   // l'ébrasement, dans les tons du mur
      if (dressing < 0.0 && hs < -0.072) c = mix(uVif, uHot, 0.50) * uExposure;                // l'appui
      c = mix(c, uInk, (1.0 - smoothstep(0.0028, 0.0028 + px, abs(dressing))) * 0.80);
      c = mix(c, uInk, 1.0 - smoothstep(-px, px, slit));
      if (front > -0.0065 && td < 0.0) c = uInk;                                               // l'arête entre la face et l'épaisseur
    }
    paint(c, body);
    float rim = smoothstep(-px, px, sd) * (1.0 - smoothstep(0.014, 0.014 + px, sd)) * above;
    paint(uInk, rim * (1.0 - smoothstep(XN - 0.05, XN + 0.03, q.x)) * (1.0 - smoothstep(0.575, 0.60, t)) * 0.95);
  }

  // la brèche : cinq fissures parties du contact, aux angles choisis, qui n'existent que dans la pierre
  if (L >= 4 && t > T_HIT) {
    vec2 d = q - HIT;
    float grow = easeOut(a / 0.085, 3.0);
    float f = crack(d, vec2(0.052, 0.034), vec2(0.064, 0.104), vec2(0.158, 0.120), grow, 0.0155);
    f = min(f, crack(d - vec2(0.064, 0.104), vec2(-0.012, 0.062), vec2(0.030, 0.082), vec2(0.026, 0.132), sat(grow * 2.0 - 1.0), 0.0075));
    f = min(f, crack(d, vec2(0.092, -0.020), vec2(0.196, -0.008), vec2(0.226, -0.080), grow, 0.0140));
    f = min(f, crack(d, vec2(0.006, -0.082), vec2(0.070, -0.104), vec2(0.058, -0.215), grow, 0.0135));
    f = min(f, crack(d, vec2(-0.030, 0.086), vec2(0.004, 0.100), vec2(-0.006, 0.160), grow, 0.0085));
    float hot = 1.0 - smoothstep(0.30, 0.58, t);
    light(uVif2, exp(-max(f, 0.0) * 120.0) * body * hot * (0.12 + 1.0 * exp(-a * 15.0)));
    paint(uInk, (1.0 - smoothstep(-px * 0.5, px, f)) * body);
    light(uHot, exp(-max(f + 0.007, 0.0) * 320.0) * body * 1.6 * exp(-a * 34.0));
  }

  // 6. LES ACCENTS : le fil sur le côté du coup, une aura serrée, le reflet qui monte, l'onde qui entre dans la pierre
  if (L >= 6 && t > T_RISE) {
    float stand = 1.0 - smoothstep(0.56, 0.62, t);
    float lit = mix(1.0, 0.22, smoothstep(XF + 0.05, XF + 0.25, q.x)) * (1.0 - smoothstep(XN - 0.10, XN, q.x));
    light(uHot, exp(-abs(sd + 0.004) * 170.0) * lit * above * stand * 1.4);
    light(uVif, exp(-max(sd, 0.0) * 34.0) * step(0.0, sd) * lit * above * stand * 0.30);
    // les filets de lumière qui montent de l'épaisseur, côté Ren : trois aiguilles fines, à cheval sur la tranche qui se défait
    for (int i = 0; i < 3; i++) {
      vec4 w = i == 0 ? vec4(0.074, 0.04, 0.34, 0.0) : i == 1 ? vec4(0.090, 0.36, 0.30, 0.45) : vec4(0.066, 0.58, 0.26, 0.75);   // écart au bout, hauteur, longueur, phase
      float climb = fract(t * 2.6 + w.w);
      float x = XN + w.x;
      float y = yBase(XN) + w.y + 0.22 * climb;
      float n = needle(q, vec2(x, y), vec2(x, y + w.z), 0.0027);
      light(uVif, (1.0 - smoothstep(-px * 0.5, px, n)) * sin(3.14159 * climb) * above * stand * 0.80);
    }
    float ks = sat((t - 0.12) / 0.11);
    float yS = mix(G - 0.10, G + 1.15, ks);
    light(uHot, exp(-abs(q.y - yS - (q.x - XN) * 0.45) * 44.0) * body * sin(3.14159 * ks) * 0.85);
    vec2 tip = vec2(-0.742, yBase(-0.742) + yTall(-0.742) + 0.100);
    float glint = min(needle(p, tip - vec2(0.048, 0.0), tip + vec2(0.048, 0.0), 0.007), needle(p, tip - vec2(0.0, 0.070), tip + vec2(0.0, 0.070), 0.007));
    light(uHot, (1.0 - smoothstep(-px * 0.5, px, glint)) * 2.4 * sat(1.0 - abs(t - 0.175) / 0.040));
    if (t > T_HIT) {   // l'onde encaissée : un front d'ambre qui court dans les joints (du blanc ne se verrait pas sur l'ivoire)
      float ka = sat(a / 0.22);
      float dist = length((q - HIT) * vec2(1.0, 0.80));
      float wave = 0.03 + 0.55 * easeOut(ka, 1.6);
      float band = exp(-abs(dist - wave) * 24.0) * (1.0 - ka * ka);
      float wake = (1.0 - smoothstep(wave - 0.02, wave + 0.02, dist)) * exp(-(wave - min(dist, wave)) * 8.0) * (1.0 - ka);
      gCol = mix(gCol, uVif2 * gA * uExposure * 1.25, sat((band * 1.4 + wake * 0.5) * joint * body));
      light(uVif2, band * body * 0.42);
    }
    // la pierre qui va partir s'allume d'abord
    if (L >= 6) light(uVif2, joint * body * smoothstep(tf - 0.050, tf - 0.012, t) * step(t, tf + 0.02) * 1.1);
  }

  // ---- devant le pied du mur : la poussière en aplats, un dessus éclairé, trouée à la fin ----
  if (L >= 8) {
    float field = dust(p, t);
    if (field < 0.006) {
      float lit = smoothstep(-px, px, dust(p + vec2(0.0, 0.028), t));
      float tear = smoothstep(0.80, 1.0, t);
      float puff = (1.0 - smoothstep(-0.012, 0.006, field)) * step(tear * 0.9 - 0.05, vnoise(p * 16.0 + vec2(0.0, -t * 2.0)));
      paint(mix(uSmoke, uSmokeLit, lit), puff * 0.68 * (1.0 - smoothstep(0.96, 1.0, t)));     // un peu transparente : opaque, on voyait des rochers
    }
  }

  if (L >= 7) {
    // l'anticipation : des éclats d'ivoire qui se resserrent le long de la trace
    if (t < T_RISE + 0.03) {
      float c = sat(t / T_RISE);
      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float x = XF + 0.070 * fi + 0.02 * hash11(fi + 3.0);
        vec2 to = vec2(x, yBase(x));
        vec2 dir = normalize(vec2((x + 0.48) * 1.3, 0.35 + 0.5 * hash11(fi + 5.0)));
        float dist = mix(0.22, 0.0, c * c);
        float n = needle(p, to + dir * (dist + 0.09 * (1.0 - c * 0.5)), to + dir * dist, 0.0060);
        light(mix(uVif, uHot, c), (1.0 - smoothstep(-px * 0.5, px, n)) * 2.2 * smoothstep(0.0, 0.3, c) * (1.0 - smoothstep(T_RISE, T_RISE + 0.03, t)));
      }
    }
    // des filets arrachés au sol par le jaillissement
    for (int i = 0; i < 11; i++) {
      float fi = float(i);
      float life = (t - T_RISE - 0.05 * hash11(fi + 21.0)) / mix(0.13, 0.24, hash11(fi + 22.0));
      if (life <= 0.0 || life >= 1.0) continue;
      float x = XF - 0.07 + 0.058 * fi + 0.03 * (hash11(fi + 23.0) - 0.5);
      float y = G + mix(0.30, 1.20, hash11(fi + 24.0)) * easeOut(life, 2.2);
      float n = needle(p, vec2(x, max(y - 0.20 * (1.0 - life) - 0.02, G)), vec2(x, y), 0.0050 * (1.0 - life) * (1.0 - life * 0.3));
      light(mix(uHot, uVif, life), (1.0 - smoothstep(-px * 0.5, px, n)) * 2.0 * (1.0 - life * life));
    }
    // les blocs : posés à la main, chacun à la hauteur et à l'heure de son assise ; les deux premiers repartent vers le frappeur
    block(p, t, px, vec2(-0.650, -0.045), vec2(-0.95, 0.80), vec2(0.040, 0.028), 0.44, -17.0);
    block(p, t, px, vec2(-0.620, -0.140), vec2(-0.70, 0.30), vec2(0.048, 0.032), 0.49, 12.0);
    block(p, t, px, vec2(-0.700, 0.205), vec2(-0.60, 0.30), vec2(0.044, 0.040), 0.592, 8.0);
    block(p, t, px, vec2(-0.500, 0.225), vec2(-0.12, 0.20), vec2(0.050, 0.042), 0.610, -9.0);
    block(p, t, px, vec2(-0.300, 0.245), vec2(0.30, 0.25), vec2(0.056, 0.046), 0.598, 7.0);
    block(p, t, px, vec2(-0.650, 0.105), vec2(-0.42, 0.05), vec2(0.062, 0.034), 0.640, 10.0);
    block(p, t, px, vec2(-0.420, 0.115), vec2(0.06, 0.00), vec2(0.075, 0.038), 0.655, -6.0);
    block(p, t, px, vec2(-0.310, -0.010), vec2(0.34, 0.05), vec2(0.060, 0.036), 0.695, -8.0);
    block(p, t, px, vec2(-0.560, -0.130), vec2(-0.22, 0.05), vec2(0.072, 0.040), 0.745, 5.0);
    block(p, t, px, vec2(-0.390, -0.260), vec2(0.14, 0.12), vec2(0.066, 0.038), 0.790, -4.0);
  }

  // 8 (a). LE COUP : la lame de l'adversaire, un long croissant d'ambre cerné d'encre qui s'arrête net sur la pierre
  if (L >= 8 && t > 0.165 && t < T_HIT + 0.065) {
    float x = sat((t - 0.165) / (T_HIT - 0.165));
    float lead = mix(0.36, 1.0, x * (0.40 + 0.60 * x));                                       // il accélère : lent, il a l'air d'un objet posé
    float tail = max(lead - 0.95, 0.0);
    if (t > T_HIT) tail = mix(0.05, 1.0, easeOut((t - T_HIT) / 0.065, 1.6));
    if (lead - tail > 0.01) {
      float n = 10.0, core = 10.0, wake = 10.0, wp = 0.0;
      vec2 prev = stroke(tail);
      for (int i = 1; i <= 14; i++) {
        float u = float(i) / 14.0;
        vec2 next = stroke(mix(tail, lead, u));
        float w = 0.056 * pow(u, 1.5) * pow(max(1.0 - u, 1e-4), 0.50) + (i == 14 ? 0.0 : 0.0015);
        n = min(n, taper(p, prev, next, wp, w));
        if (i > 4) core = min(core, taper(p, prev, next, wp * 0.38, w * 0.38));
        if (i < 13) wake = min(wake, taper(p - vec2(-0.046, 0.014), prev, next, wp * 0.17, w * 0.17));   // le sillage, en dehors
        prev = next; wp = w;
      }
      light(uVif, (1.0 - smoothstep(-px, px, wake)) * 1.1);
      paint(uInk, (1.0 - smoothstep(0.008, 0.008 + px, n)) * 0.85);
      paint(uVif2 * 1.7 * uExposure, 1.0 - smoothstep(-px, px, n));
      light(uHot, (1.0 - smoothstep(-px, px, core)) * 2.2);
    }
  }

  // 7 (suite). LES ÉTINCELLES ET LES ÉCLATS : renvoyés vers le frappeur, aucun ne traverse
  if (L >= 7 && t > T_HIT) {
    for (int i = 0; i < 24; i++) {
      float fi = float(i);
      float life = a / mix(0.14, 0.40, hash11(fi + 13.0));
      if (life >= 1.0) continue;
      float ang = hash11(fi) < 0.72 ? mix(1.70, 3.30, hash11(fi + 40.0)) : mix(3.50, 4.50, hash11(fi + 41.0));
      vec2 dir = vec2(cos(ang), sin(ang));
      float reach = mix(0.12, 0.34, hash11(fi + 7.0));
      vec2 pos = HIT + dir * (0.03 + reach * easeOut(life, 2.2)) + vec2(0.0, -0.30 * life * life);
      vec2 vel = normalize(dir * reach * (1.0 - life) * 1.8 + vec2(0.0, -0.60 * life) + 1e-5);
      float n = needle(p, pos - vel * (0.014 + 0.13 * (1.0 - life) * (1.0 - life)), pos, 0.0078 * (1.0 - life * 0.6));
      light(mix(uHot, uVif2, sat(life * 1.5)), (1.0 - smoothstep(-px * 0.5, px, n)) * 2.5 * (1.0 - life * life));
    }
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float life = a / mix(0.24, 0.46, hash11(fi + 61.0));
      if (life >= 1.0) continue;
      float ang = mix(1.75, 4.10, (fi + 0.6 * hash11(fi + 62.0)) / 6.0);
      vec2 c = HIT + vec2(cos(ang), sin(ang)) * (0.05 + mix(0.14, 0.30, hash11(fi + 63.0)) * easeOut(life, 2.0)) + vec2(0.0, -0.36 * life * life);
      vec2 r = rot(p - c, -ang + life * mix(-7.0, 7.0, hash11(fi + 64.0)));
      vec2 size = vec2(0.034, 0.016) * mix(0.60, 1.20, hash11(fi + 65.0)) * (1.0 - life * life * 0.8);
      float dm = abs(r.x) / size.x + abs(r.y) / size.y - 1.0;
      paint(dm > -0.32 ? uInk : (r.y > 0.0 ? uHot : mix(uVif, uDeep, 0.6)) * uExposure * 1.3, 1.0 - smoothstep(0.0, px / max(size.y, 1e-3), dm));
    }
  }

  // 8 (b). LE CHOC : un point blanc, un souffle en rayons du seul côté du frappeur, trois lames, trois arcs courts
  if (L >= 8 && t > T_HIT) {
    float k = sat(a / 0.20), fade = (1.0 - k) * (1.0 - k);
    vec2 d = p - HIT;
    float ri = length(d), ai = angleOf(d);
    light(uHot, exp(-ri * 28.0) * fade * 5.0);
    vec2 radial = d / max(ri, 1e-3);
    float toFoe = 1.0 - smoothstep(0.0, 0.05, d.x);
    light(uVif2, exp(-ri * 12.0) * fade * toFoe * 1.5 * (0.30 + 1.3 * vnoise(radial * 3.6 + vec2(ri * 6.0 - t * 9.0))));
    float grow = easeOut(a / 0.050, 3.0), thin = fade * (1.0 - 0.3 * k);
    for (int i = 0; i < 3; i++) {
      float ang = i == 0 ? 2.00 : i == 1 ? 3.55 : 1.28;
      float len = (i == 0 ? 0.32 : i == 1 ? 0.25 : 0.21) * grow;
      float n = taper(d, vec2(0.0), vec2(cos(ang), sin(ang)) * len, 0.026 * thin, 0.0);
      light(uHot, (1.0 - smoothstep(-px * 0.5, px, n)) * thin * 2.8);
    }
    for (int i = 0; i < 3; i++) {
      vec3 arc = i == 0 ? vec3(3.10, 0.60, 1.00) : i == 1 ? vec3(2.20, 0.40, 1.26) : vec3(4.05, 0.46, 1.16);   // direction, demi-ouverture, portée
      float da = mod(ai - arc.x + 9.42477796, TAU) - 3.14159265;
      float win = 1.0 - abs(da) / arc.y;
      if (win <= 0.0) continue;
      float radius = (0.07 + 0.20 * easeOut(k, 2.2)) * arc.z;
      float thick = 0.022 * max(1.0 - k * 1.4, 0.0) * pow(win, 0.8);
      if (thick <= 0.0) continue;
      light(mix(uVif2, uHot, 0.45), (1.0 - smoothstep(thick, thick + px, abs(ri - radius))) * fade * 2.4);
    }
  }
}
`;
