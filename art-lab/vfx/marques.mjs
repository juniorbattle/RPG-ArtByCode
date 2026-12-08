// LES MARQUES des six états néfastes, une après l'autre sur l'adversaire : ce qui reste sur lui tant que l'état dure. Le dessin est dans
// src/arena/fx/spellShapes.ts, que le banc lit. Au banc et au film, chacune tient 1,2 s ; en jeu, le temps de son état.
import { SPELL_BASE, MARKS_GLSL, MARK_IDS, markTint } from '../../src/arena/fx/spellShapes.ts';
import { STAGE_MAGIE } from './magie.mjs';

const EACH = 1.2;
export const NAME = 'Les marques des états';
export const DURATION = EACH * MARK_IDS.length;
export const LAYERS = ['Malédiction', 'Aveuglement', 'Paralysie', 'Brûlure', 'Poison', 'Saignement', '', ''];
export const PALETTE = { hot: 0xffffff, vif: 0xffffff, vif2: 0xffffff, deep: 0x101020, ink: 0x07010f, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, depth: false, key: 0.08, moments: [0.08, 0.25, 0.42, 0.58, 0.75] };

export const GLSL = SPELL_BASE + MARKS_GLSL.replace('uniform float uState, uAge, uK;', 'const float EACH = 1.2;') + /* glsl */ `
void drawFx(vec2 p, float t, int L, float px) {
  float s = t * ${DURATION.toFixed(2)};
  int id = int(min(floor(s / EACH), 5.0));
  float age = s - float(id) * EACH;
  drawMark(id, p, age + 0.4, env(age, 0.0, 0.15, EACH - 0.15, EACH), px);
}
`;

export function react(t) {
  const s = t * DURATION, id = Math.min(MARK_IDS.length - 1, Math.floor(s / EACH)), age = s - id * EACH;
  return { lights: [], tint: { ren: [1, 1, 1], foe: markTint(MARK_IDS[id], age + 0.4, 1, false) ?? [1, 1, 1] } };
}
