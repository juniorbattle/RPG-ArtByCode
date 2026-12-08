// La garde « Peau de fer » (k_iron, Ren). Étude, rien dans le jeu.
// LA COMMANDE : rien autour de lui, c'est LUI qui change. Sa teinte vire à l'acier ; des lames d'armure, courbes, se rabattent sur lui l'une après
// l'autre avec leur claquement ; un reflet le traverse ; à la fin la couleur revient.
// Écartés : neuf plaques pleines (des galets, de la glace collés sur lui), puis des arêtes en équerre (elles se lisaient comme des éclairs).
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, envelope, palette } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Peau de fer (lames d’armure)';
export const PALETTE = palette({ hot: 0xffffff, vif: 0xd0def2, vif2: 0x8ea4c4, deep: 0x2b3854 });

const beat = (t, at) => (t >= at ? Math.exp(-(t - at) * 20) : 0);
/** la teinte d'acier sur celui qui se protège (le jeu a la même voie : eclatTint), et sa lumière */
export function react(t) {
  const on = Math.min(1, t / 0.24) * (1 - Math.min(1, Math.max(0, (t - 0.74) / 0.22)));
  const flash = beat(t, 0.09) + beat(t, 0.165) + beat(t, 0.245) + 1.3 * beat(t, 0.5);
  const iron = [0.36, 0.54, 0.98];
  return { tint: { ren: iron.map((v) => 1 + (v - 1) * on + 1.1 * flash * on) }, lights: [[-0.18, 0, 0.5, 0.62, 0.9, 3 * envelope(t) + 5 * flash, 6]] };
}

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
// une lame d'armure : un arc bombé vers le haut (son milieu en x, sa hauteur en fraction du corps), ses rayons, son ouverture
void lame(vec2 p, vec2 on, vec2 r, float half_, float ang, float w, float t0, float t, int L) {
  if (L >= 2 && t < t0) return;
  float a = L >= 2 ? rise(t, t0, t0 + 0.085) : 1.0;
  vec2 q = rot(p - vec2(on.x, gG + on.y * gH + 0.11 * (1.0 - a)), ang);   // elle se rabat d'en haut
  if (abs(q.x) > r.x + 0.08 || abs(q.y) > r.y + 0.08) return;
  vec2 c = vec2(0.0, -r.y);
  float clack = t >= t0 + 0.075 ? exp(-(t - t0 - 0.075) * 17.0) : 0.0;
  float k = held(t) * (0.80 + 1.6 * clack);
  vec3 under = bow(q, c - vec2(0.0, 0.017), r, 1.5707963, half_, w * 1.2);
  paint(mix(uDeep, uInk, 0.5), (1.0 - smoothstep(-0.003, 0.009, under.x)) * 0.60 * held(t) * a);
  shine(bow(q, c, r, 1.5707963, half_, w), w, k);
  if (L >= 3) {
    for (float s = -1.0; s < 2.0; s += 2.0) {
      float riv = length(q - c - r * vec2(cos(1.5707963 + s * half_ * 0.62), sin(1.5707963 + s * half_ * 0.62)) + vec2(0.0, 0.019));
      glow(uHot, exp(-riv * riv / 0.00005) * (0.8 + clack) * a * held(t), 0.25);
    }
  }
}
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  if (inFront()) {
    lame(p, vec2(-0.110, 0.230), vec2(0.060, 0.052), 1.05, 0.12, 0.0115, 0.015, t, L);    // les genoux
    lame(p, vec2(0.095, 0.245), vec2(0.054, 0.048), 1.05, -0.20, 0.0105, 0.050, t, L);
    lame(p, vec2(-0.030, 0.435), vec2(0.150, 0.055), 0.95, 0.04, 0.0120, 0.090, t, L);    // la ceinture
    lame(p, vec2(-0.032, 0.540), vec2(0.150, 0.060), 0.90, 0.00, 0.0120, 0.115, t, L);    // le plastron, deux lames
    lame(p, vec2(-0.036, 0.645), vec2(0.160, 0.070), 0.85, -0.06, 0.0140, 0.145, t, L);
    lame(p, vec2(-0.135, 0.755), vec2(0.092, 0.070), 1.20, 0.38, 0.0140, 0.170, t, L);    // les épaules
    lame(p, vec2(0.100, 0.750), vec2(0.084, 0.064), 1.20, -0.45, 0.0130, 0.175, t, L);
  }
  if (L >= 4 && inFront()) {
    vec2 mid = vec2(-0.02, gG + 0.50 * gH);
    float body = 1.0 - smoothstep(0.55, 1.05, length((p - mid) / vec2(0.21, 0.47)));
    float s = dot(p - mid, vec2(0.55, 0.835)) - mix(-0.55, 0.55, sat((t - 0.43) / 0.17));
    glow(uHot, exp(-s * s / 0.0004) * body * 0.85 * held(t), 0.20);
    float s2 = s + 0.075;
    glow(gBody, exp(-s2 * s2 / 0.0002) * body * 0.8 * held(t), 0.20);
  }
  if (L >= 5 && inFront()) {
    float a = exp(-(t - 0.25) * (t - 0.25) / 0.0009), b = exp(-(t - 0.58) * (t - 0.58) / 0.0012);
    shine(glint(p, vec2(-0.17, gG + 0.77 * gH), 0.13 * a, 0.009, 0.5), 0.009, a);
    shine(glint(p, vec2(0.07, gG + 0.69 * gH), 0.11 * b, 0.008, -0.3), 0.008, b);
  }
  if (L >= 6) {
    float weigh = rise(t, 0.24, 0.34) * held(t);
    float r = 0.18 + 0.14 * rise(t, 0.24, 0.46);
    if (inFront()) shine(bow(p, vec2(-0.01, gG + 0.012), vec2(r, 0.048), -1.5707963, 1.2, 0.009), 0.009, weigh * 0.75);
    if (behind()) shine(bow(p, vec2(-0.01, gG + 0.012), vec2(r, 0.048), 1.5707963, 1.2, 0.007), 0.007, weigh * 0.5);
  }
}
`;
