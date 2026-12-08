// La garde « Rempart » (d1, Ren) : l'essai VX-2, un VRAI bouclier à hexagones. Étude, rien dans le jeu.
// LA COMMANDE : des alvéoles se posent une à une, du sol vers le haut, sur une coque bombée tournée vers l'adversaire ; chacune s'allume en se
// posant puis ne garde que son trait ; une bande de lumière monte sur la coque ; à la fin elles s'éteignent une à une. Le risque dit sur la fiche :
// un bouclier trop dense qui cache le combattant. D'où presque aucun remplissage au centre, la lumière sur le pourtour.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Rempart (hexagones)';
export const PALETTE = palette({ hot: 0xfffdf0, vif: 0xffe48f, vif2: 0xf2c14e, deep: 0xa8781e });
export const react = reactOf(0xffe6a0, 6);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
// une alvéole : x la distance à son bord (en alvéoles), yz son centre
vec3 hexCell(vec2 q) {
  vec2 s = vec2(1.7320508, 1.0);
  vec2 a = mod(q, s) - 0.5 * s, b = mod(q - 0.5 * s, s) - 0.5 * s;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 ag = abs(g);
  return vec3(0.5 - max(ag.y, ag.x * 0.8660254 + ag.y * 0.5), q - g);
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  vec2 c = vec2(-0.07, gG + 0.52 * gH);
  vec2 R = vec2(0.37, 0.57);
  vec2 q = (p - c) / R;
  float r2 = dot(q, q);
  float keep = held(t);
  if (inFront() && r2 < 1.0) {
    float z = sqrt(max(1.0 - r2, 0.0));
    float cell = 0.112;
    float bulge = 1.75 / (0.75 + z);
    vec3 h = hexCell((p - c) * bulge / cell);
    float rnd = hash21(floor(h.yz * vec2(1.1547, 2.0) + 0.5) + 17.0);
    float born = 0.015 + 0.19 * sat((h.z * cell + 0.55) / 1.1) + 0.05 * rnd;
    float death = 0.76 + 0.2 * fract(rnd * 7.31);
    float alive = L >= 2 ? step(born, t) * (t < death ? 1.0 : exp(-(t - death) * 38.0)) : 1.0;
    float pop = L >= 2 ? exp(-max(t - born, 0.0) * 17.0) * step(born, t) : 0.0;
    float d = h.x * cell / bulge;
    float w = max(0.0058, px * 1.1);
    float line = exp(-d * d / (w * w));
    float rim = (1.0 - z) * (1.0 - z);
    float face = 0.5 + 0.5 * sat(0.35 - q.x * 1.3);          // le côté qui reçoit est le plus clair
    float yS = mix(-1.5, 1.5, sat((t - 0.36) / 0.30));
    float band = L >= 4 ? exp(-(q.y + 0.35 * q.x - yS) * (q.y + 0.35 * q.x - yS) / 0.035) : 0.0;
    float edge = 1.0 - smoothstep(0.93, 1.0, r2);
    glow(gBody, line * (0.42 + 1.5 * rim + 1.6 * band) * face * alive * edge, 0.50);
    glow(uHot, line * (pop * 1.5 + band * 0.7) * alive * edge, 0.20);
    if (L >= 3) {
      float inside = smoothstep(0.0, 0.012, d);
      float tone = 0.7 + 0.6 * fract(rnd * 3.7);              // pas deux alvéoles de la même valeur
      glow(mix(uDeep, gBody, 0.5), inside * (0.022 + 0.30 * rim * face + 0.10 * band) * tone * alive * edge, 0.35);
      glow(gBody, inside * pop * 0.34 * edge, 0.30);
    }
  }
  if (L >= 5 && inFront()) {
    shine(bow(p, c, R, 3.14159265, 1.30, 0.012), 0.012, rise(t, 0.10, 0.30) * keep);
    shine(bow(p, vec2(c.x, gG + 0.015), vec2(0.40, 0.07), -1.5707963, 1.45, 0.008), 0.008, rise(t, 0.02, 0.14) * keep * 0.8);
  }
  if (L >= 5 && behind()) shine(bow(p, vec2(c.x, gG + 0.015), vec2(0.40, 0.07), 1.5707963, 1.45, 0.007), 0.007, rise(t, 0.04, 0.18) * keep * 0.6);
  if (L >= 6 && inFront()) {
    float a = exp(-(t - 0.27) * (t - 0.27) / 0.0016), b = exp(-(t - 0.52) * (t - 0.52) / 0.0012);
    shine(glint(p, c + vec2(-0.34, 0.23), 0.11 * a, 0.007, 0.35), 0.007, a);
    shine(glint(p, c + vec2(-0.21, -0.34), 0.08 * b, 0.006, -0.25), 0.006, b);
  }
  if (L >= 7 && inFront()) {
    for (int i = 0; i < 7; i++) {
      float f = float(i);
      float born = 0.12 + 0.055 * f;
      float age = sat((t - born) / 0.34);
      if (age <= 0.0 || age >= 1.0) continue;
      vec2 from = vec2(c.x - 0.36 + 0.07 * hash11(f + 3.0) + 0.42 * step(4.5, f), gG + 0.05 + 0.5 * hash11(f * 5.0));
      vec2 to = from + vec2(-0.01, 0.13 * age);
      shine(blade(p, to - vec2(0.0, 0.055), to, 0.0045), 0.0045, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;
