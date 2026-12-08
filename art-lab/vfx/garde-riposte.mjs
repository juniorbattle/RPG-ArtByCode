// La garde « Garde de riposte » (k_parry, Ren). Étude, rien dans le jeu.
// LA COMMANDE : pas un abri, une lame qui ATTEND. Un grand croissant se tend devant lui, un second plus fin s'arme en sens inverse derrière,
// un point de lumière bat à la pointe ; à la fin le croissant part vers l'adversaire.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { BODY, palette, reactOf } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Riposte (lame qui attend)';
export const PALETTE = palette({ hot: 0xffffff, vif: 0xfff1cf, vif2: 0xffc966, deep: 0x8a6430 });
export const react = reactOf(0xffe2a8, 6, [-0.3, 0.02]);

export const GLSL = ECLAT_STYLE + BODY + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  stand(t, p, px);
  float go = L >= 2 ? rise(t, 0.74, 0.90) : 0.0;
  float still = smoothstep(0.20, 0.30, t) * (1.0 - smoothstep(0.70, 0.74, t));
  float jit = (vnoise(vec2(t * 70.0, 2.0)) - 0.5) * 0.007 * still;   // la tension : elle tremble à peine
  vec2 c = vec2(0.03 - 0.17 * go + jit, gG + 0.46 * gH + jit * 0.5);
  vec2 r = vec2(0.37, 0.44);
  float draw = L >= 2 ? rise(t, 0.02, 0.17) : 1.0;
  float a0 = 4.20, a1 = mix(4.15, 2.12, draw);       // du bas (la queue) vers le haut (la tête), devant lui
  float keep = held(t);
  if (inFront()) shine(arcBlade(p, c, r, a0, a1, 0.040), 0.040, keep);
  if (L >= 3 && inFront()) {
    float arm = rise(t, 0.18, 0.34);
    if (arm > 0.0) shine(arcBlade(p, c + vec2(-0.06, 0.0), r * vec2(1.22, 0.80), 2.20, mix(2.25, 4.00, arm), 0.015), 0.015, 0.8 * keep);
  }
  vec2 tip = c + r * vec2(cos(a1), sin(a1));
  if (L >= 4 && inFront()) {
    float b1 = exp(-(t - 0.37) * (t - 0.37) / 0.0010), b2 = exp(-(t - 0.58) * (t - 0.58) / 0.0010);
    float s = 0.08 + 0.16 * max(b1, b2);
    shine(glint(p, tip, s, 0.012, 0.28), 0.012, (0.85 + 0.9 * max(b1, b2)) * keep * rise(t, 0.14, 0.2));
  }
  if (L >= 5 && inFront()) {
    // l'appui au sol : un trait tiré du pied arrière vers l'avant
    shine(blade(p, vec2(0.16, gG + 0.012), vec2(0.16 - 0.55 * rise(t, 0.08, 0.24), gG + 0.012), 0.007), 0.007, 0.75 * keep);
  }
  if (L >= 6 && inFront() && t > 0.74) {
    float f = sat((t - 0.74) / 0.18), fade = 1.0 - smoothstep(0.5, 1.0, f);
    shine(blade(p, vec2(-0.30 - 0.22 * f, c.y + 0.12), vec2(-0.50 - 0.34 * f, c.y + 0.11), 0.007), 0.007, fade);
    shine(blade(p, vec2(-0.36 - 0.18 * f, c.y - 0.02), vec2(-0.58 - 0.30 * f, c.y - 0.03), 0.010), 0.010, fade);
    shine(blade(p, vec2(-0.28 - 0.20 * f, c.y - 0.18), vec2(-0.46 - 0.30 * f, c.y - 0.19), 0.006), 0.006, fade * 0.8);
  }
  if (L >= 7 && inFront()) {
    // le fil du croissant se souffle en trois braises quand il s'arme
    for (int i = 0; i < 3; i++) {
      float f = float(i);
      float age = sat((t - 0.17 - 0.06 * f) / 0.30);
      if (age <= 0.0 || age >= 1.0) continue;
      float at = 2.55 + 0.55 * f;
      vec2 from = c + r * vec2(cos(at), sin(at)) * (1.02 + 0.28 * age);
      shine(blade(p, from + vec2(0.04, 0.0), from, 0.004), 0.004, 0.8 * sin(age * 3.14159265));
    }
  }
}
`;
