// « Le choc » : un style d'impact pour les coups qui écrasent (épaule, masse, Coup sauvage, Chute de fer). Étude : le jeu n'en charge rien.
// La commande : celui qui frappe est à gauche, le contact au centre ; 45 ms de retenue (le coup « s'enfonce »), puis l'onde part vers l'avant ;
// 0,55 s ; l'image clé : trois arcs de blocs épais ouverts à l'opposé de l'attaquant, un cœur à pans coupés, des gravats carrés qui retombent au sol, la
// poussière et une onde à ses pieds. Des aplats ivoire et terre, un trait d'encre, aucune lueur : lourd et mat.
export const NAME = 'Le choc';
export const DURATION = 0.55;
export const LAYERS = ['Le cœur', 'Le premier arc', 'Les trois arcs', 'La retenue', 'Les gravats', 'La retombée', 'La poussière', 'L’onde au sol'];
export const PALETTE = { hot: 0xfff1d8, vif: 0xd9a45c, vif2: 0xf0c987, deep: 0x7d5236, ink: 0x15101f, smoke: 0x2a2735, smokeLit: 0x6a6272, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.45, z: 0.4, size: 4.2, key: 0.2, focus: [0.1, 0], moments: [0.06, 0.25, 0.6] };

export const GLSL = /* glsl */ `
#define OUT 0.013
void inked(float sd, vec3 c, float aa) {
  paint(uInk, 1.0 - smoothstep(OUT - aa, OUT + aa, sd));
  paint(c * uExposure * 1.35, 1.0 - smoothstep(-aa, aa, sd));
}

void drawFx(vec2 p, float t, int L, float px) {
  float sec = t * ${'0.55'};
  float aa = px * 0.8;
  float held = L >= 4 ? 0.045 : 0.0;           // the hit-stop: nothing leaves before it
  float T = max(sec - held, 0.0);
  float gy = p.y - uGround;

  // the dust at the feet: one low bumpy cloud that spreads, mostly forward
  if (L >= 7 && sec > held) {
    float k = easeOut(T / 0.30, 2.0), fade = sat((sec - 0.26) / 0.29);
    float sd = 10.0;
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float x = mix(-0.36, 0.76, fi / 9.0) * (0.25 + 0.75 * k);
      float r = mix(0.055, 0.115, hash11(fi + 43.0)) * (0.5 + 0.5 * k) * sat(1.0 - fade * (0.7 + 0.9 * hash11(fi + 44.0)));
      if (r < 0.008) continue;
      sd = min(sd, length(vec2((p.x - x) * 0.85, gy - r * 0.45)) - r);
    }
    sd = max(sd, -gy);
    paint(uInk, (1.0 - smoothstep(0.009 - aa, 0.009 + aa, sd)) * 0.8);
    paint(gy > 0.055 ? uSmokeLit * 1.25 : uSmoke * 1.2, 1.0 - smoothstep(-aa, aa, sd));
  }
  // the wave on the ground: a flat ring that runs out from the feet
  if (L >= 8 && sec > held) {
    float k = easeOut(T / 0.28, 3.0);
    float th = 0.024 * (1.0 - k);
    if (th > 0.003) {
      float rx = 0.14 + 0.72 * k, ry = rx * 0.17;
      vec2 q = vec2(p.x - 0.05, gy - 0.012) / vec2(rx, ry);
      float e = length(q);
      float d = abs(e - 1.0) / max(length(q / vec2(rx, ry)) / max(e, 1e-3), 1e-3);
      paint(uInk, 1.0 - smoothstep(th + 0.008 - aa, th + 0.008 + aa, d));
      paint(uVif2 * uExposure * 1.35, 1.0 - smoothstep(th - aa, th + aa, d));
    }
  }

  // the compression wave: three nested arcs opening away from the striker
  int arcs = L >= 3 ? 3 : L >= 2 ? 1 : 0;
  for (int i = 0; i < 3; i++) {
    if (i >= arcs) break;
    float fi = float(i);
    float born = held + fi * 0.034;
    if (sec < born) continue;
    float k = easeOut((sec - born) / 0.28, 3.0);
    float R = 0.18 + (0.18 + 0.23 * fi) * k;
    vec2 d = (p - vec2(-0.06, 0.0)) * vec2(1.0, 0.80);
    float r = length(d), a = angleOf(d);
    float span = 1.12 - 0.17 * fi;
    float w = (0.105 - 0.026 * fi) * (1.0 - sat((sec - born - 0.10) / 0.20));
    if (abs(a) > span || w < 0.006) continue;
    // three blocks with gaps, cut square: a wave of force, not an edge
    float seg = (a / span + 1.0) * 1.5, gap = 0.16;
    float side = (abs(fract(seg) - 0.5) - (0.5 - gap)) * R * span / 1.5;
    float sd = max(abs(r - R) - w * 0.5, side);
    inked(sd, r > R + w * 0.12 ? uHot : r > R - w * 0.22 ? uVif2 : uVif, aa);
  }

  // the core: a blunt many-sided burst that flattens against the one struck
  if (sec < held + 0.11) {
    float g = (L >= 4 && sec < held) ? 0.80 : 1.0 + T * 2.0;
    float gone = smoothstep(0.030, 0.11, T);
    vec2 q = (p - vec2(-0.04, 0.0)) / g * vec2(1.20 + 3.0 * gone, 0.95 + 0.25 * gone);
    float a = angleOf(q) + 0.2, r = length(q);
    float s = (a / TAU + 0.5) * 7.0, fr = fract(s), id = mod(floor(s), 7.0);
    float R = mix(0.145, 0.165 + 0.165 * hash11(id + 27.0), 1.0 - abs(fr - 0.5) * 2.0);
    float sd = (r - R) * g * 0.55;
    if (gone < 0.97) inked(sd, r < R * 0.50 ? uHot : r < R * 0.76 ? uVif2 : uVif, aa);
  }

  // the rubble: squares thrown forward and up, tumbling, falling, landing
  if (L >= 5 && sec > held) {
    for (int i = 0; i < 11; i++) {
      float fi = float(i);
      float a = mix(-0.75, 1.85, hash11(fi + 3.0));
      float speed = mix(0.45, 0.95, hash11(fi + 5.0));
      vec2 c = vec2(cos(a), sin(a)) * speed * (1.0 - exp(-T * 7.0)) + vec2(0.04, 0.0);
      if (L >= 6) c.y -= 3.4 * T * T;
      bool down = c.y < uGround + 0.025;
      if (down) c.y = uGround + 0.025;
      float s = mix(0.018, 0.046, hash11(fi + 7.0)) * (1.0 - sat((sec - 0.38) / 0.17));
      if (s < 0.004) continue;
      vec2 o = rot(p - c, down ? 0.2 : T * mix(-16.0, 16.0, hash11(fi + 9.0)) + fi);
      float sd = max(abs(o.x) - s, abs(o.y) - s * 0.82);
      inked(sd, o.y + o.x * 0.4 > 0.0 ? uVif2 : uDeep, aa);
    }
  }
}
`;
