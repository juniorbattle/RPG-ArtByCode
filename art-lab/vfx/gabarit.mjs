// LE GABARIT d'un effet : à copier sous un autre nom puis à réécrire couche par couche (art-lab/vfx/README.md). C'est un estoc volontairement
// simple, qui montre où se place chaque couche ; ce n'est pas un effet fini. Ce qu'un effet exporte et son repère : voir lib.mjs.
export const NAME = 'Gabarit (un estoc)';
export const DURATION = 0.8;
export const LAYERS = ['La forme', 'Les deux bords', 'La matière, étirée dans le geste', 'La déchirure', 'Les aplats et l’encre', 'Les accents', 'Les éclats et les étincelles', 'L’impact'];
export const PALETTE = { hot: 0xfff0cf, vif: 0xffa92b, vif2: 0xffd27a, deep: 0xb8461a, ink: 0x120f2c, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.4, z: 0.4, size: 4.4, focus: [0.0, 0.0], moments: [0.16, 0.24, 0.40] };

export const GLSL = /* glsl */ `
const float T_GO = 0.08, T_HIT = 0.18;   // le départ du geste et le contact, en parts de la durée
const float WIDTH = 0.12;

void drawFx(vec2 p, float t, int L, float px) {
  // LE TEMPS : un départ explosif puis un long tassement ; la longueur naît courte, s'étire, se rétracte
  float head = mix(-0.85, 0.10, easeOut((t - T_GO) / 0.30, 3.0)) + max(t - T_GO, 0.0) * 0.12;
  float len = mix(0.20, 0.95, smoothstep(0.0, 0.12, t - T_GO)) * (1.0 - 0.5 * smoothstep(0.34, 0.70, t));
  float env = smoothstep(T_GO, T_GO + 0.03, t) * (1.0 - smoothstep(0.70, 0.84, t));
  float age = smoothstep(0.24, 0.72, t);

  // LE REPÈRE DU GESTE : u de la pointe (0) à la queue (1), v de l'axe (0) vers les bords (±1)
  float u = (head - p.x) / max(len, 1e-3), uc = sat(u);
  float w = WIDTH * pow(max(uc, 1e-4), 0.4) * pow(max(1.0 - uc, 0.0), 1.1) * 2.2;
  float v = p.y / max(w, 1e-3);
  float inGesture = step(0.0, u) * step(u, 1.0);

  // 3. LA MATIÈRE : le bruit est fin en travers, long en longueur, et file vers la queue
  float flow = p.x * 4.0 + t * 8.0;
  float turb = warped(vec2(flow * 0.8, v * 2.2), t * 2.0);
  float fibre = smoothstep(0.22, 0.80, turb * 0.65 + vnoise(vec2(flow * 1.6, v * 9.0)) * 0.35);

  // 1 et 2. LA FORME ET SES DEUX BORDS : le dessus net au pixel, le dessous mou et mangé par le bruit
  float top = smoothstep(-px, px, w - p.y);
  float bottom = L >= 2 ? 1.0 - smoothstep(0.55, 1.10, -v - (fibre - 0.5) * (L >= 3 ? 0.9 : 0.0)) : step(-w, p.y);
  float body = top * bottom * inGesture * step(0.006, w) * env;

  // 4. LA DÉCHIRURE : un seuil qui monte avec l'âge ; la matière se troue, elle ne pâlit pas
  if (L >= 4) {
    float thr = -0.15 + abs(v) * 0.35 + uc * 0.45 + age * 1.4;
    body *= smoothstep(thr - 0.03, thr + 0.03, fibre + 0.30 * (1.0 - sat(abs(v))));
  }

  if (L < 5) {
    // les quatre premières couches se jugent en blanc
    paint(vec3(L >= 3 ? 0.18 + 0.95 * sat(1.0 - abs(v) * 0.5 - uc * 0.4 + (fibre - 0.5) * 0.9) : 0.85), body);
  } else {
    // 5. LES APLATS : quatre valeurs franches, et un contour d'encre au-dessus du bord net
    float val = 1.10 - abs(v) * 0.55 - uc * 0.70 + (fibre - 0.5) * 0.95;
    paint(val > 0.85 ? uHot * 1.8 * uExposure : val > 0.52 ? uVif * 1.5 * uExposure : val > 0.18 ? uDeep * 1.2 * uExposure : uInk, body);
    paint(uInk, step(w, p.y) * (1.0 - smoothstep(w + 0.012, w + 0.012 + px, p.y)) * inGesture * step(0.006, w) * env * (1.0 - age));
  }

  // 6. LES ACCENTS : le fil, une aura serrée, un éclat net à la pointe
  if (L >= 6) {
    float on = inGesture * env * (1.0 - smoothstep(0.30, 0.80, u));
    light(uHot, exp(-abs(p.y - w * 0.92) * 150.0) * on * 1.8 * (1.0 - age * 0.7));
    light(uVif, exp(-max(p.y - w, 0.0) * 34.0) * step(w, p.y) * on * 0.35);
    vec2 tip = vec2(head, 0.0);
    float glint = min(needle(p, tip - vec2(0.08, 0.0), tip + vec2(0.10, 0.0), 0.012), needle(p, tip - vec2(0.0, 0.07), tip + vec2(0.0, 0.07), 0.007));
    light(uHot, (1.0 - smoothstep(-px * 0.5, px, glint)) * 2.2 * env * (1.0 - smoothstep(0.17, 0.26, t)));
  }

  // 7. LES ÉCLATS : chacun sa direction, sa vitesse, sa durée ; surtout dans le sens du coup
  if (L >= 7 && t > T_HIT) {
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      float life = (t - T_HIT) / mix(0.20, 0.50, hash11(fi + 13.0));
      if (life >= 1.0) continue;
      float a = hash11(fi) < 0.75 ? mix(-0.8, 0.8, hash11(fi + 40.0)) : mix(1.7, 4.5, hash11(fi + 41.0));
      vec2 dir = vec2(cos(a), sin(a));
      vec2 q = dir * (0.04 + mix(0.25, 0.80, hash11(fi + 7.0)) * easeOut(life, 2.2)) + vec2(0.0, -0.30 * life * life);
      float sd = needle(p, q - dir * (0.015 + 0.14 * (1.0 - life) * (1.0 - life)), q, 0.008 * (1.0 - life * 0.6));
      light(mix(uHot, uVif, sat(life * 1.6)), (1.0 - smoothstep(-px * 0.5, px, sd)) * 2.4 * (1.0 - life * life));
    }
  }

  // 8. L'IMPACT : un point blanc très bref et deux arcs courts (jamais un anneau fermé)
  if (L >= 8 && t > T_HIT) {
    float k = sat((t - T_HIT) / 0.30), fade = (1.0 - k) * (1.0 - k), ri = length(p), ai = angleOf(p);
    light(uHot, exp(-ri * 26.0) * fade * 4.0);
    for (int i = 0; i < 2; i++) {
      vec3 arc = i == 0 ? vec3(0.55, 0.65, 1.00) : vec3(-0.80, 0.50, 0.80);   // direction, demi-ouverture, portée
      float win = 1.0 - abs(mod(ai - arc.x + 9.42477796, TAU) - 3.14159265) / arc.y;
      if (win <= 0.0) continue;
      float thick = 0.026 * max(1.0 - k * 1.6, 0.0) * pow(win, 0.8);
      if (thick <= 0.0) continue;
      light(mix(uVif, uHot, 0.45), (1.0 - smoothstep(thick, thick + px, abs(ri - (0.08 + 0.34 * easeOut(k, 2.2)) * arc.z))) * fade * 2.2);
    }
  }
}
`;
