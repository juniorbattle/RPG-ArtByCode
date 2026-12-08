// Ce qu'on voit PENDANT qu'une protection tient, au banc : ce que les sept modules tenue-<nom>.mjs partagent. Les dessins sont ceux du jeu
// (src/arena/fx/holdShapes.ts, essai VX17 puis « Mets A », journal Passe VX18) : rien n'est recopié. Le banc n'écrit que ses horloges : six secondes, deux
// coups encaissés, l'alerte de la fin, la chute.
//
// CE QUE LE DUEL A DIT AVANT DE DESSINER (mesuré, Passe VX17) : une protection tient 13 à 21 s (la Garde de riposte 3 s, le Pas de côté 6 s), encaisse 3 à
// 8 coups, et un combattant en porte une environ un tiers du temps. La marque reste donc sous les yeux : petite, rien sur le visage, et vive surtout quand
// elle encaisse.
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { GUARDS, GUARD_BODY, GUARD_FRAME } from '../../src/arena/fx/guardShapes.ts';
import { HOLD, HOLDS, HOLD_BASE, holdTint } from '../../src/arena/fx/holdShapes.ts';

const HORLOGES = /* glsl */ `
void clocks(float t) {
  float s = t * 6.0;
  gAge = 1.0 + s; gLeft = 5.4 - s; gHit = s > 3.0 ? s - 3.0 : s > 1.7 ? s - 1.7 : 99.0; gEnd = s - 5.4;
  moments(smoothstep(${HOLD.from.toFixed(2)}, ${(HOLD.from + HOLD.rise).toFixed(2)}, gAge), ${HOLD.warn.toFixed(2)});
}
`;

export const DURATION = 6;
export const LAYERS = ['La tenue', '', '', '', '', '', '', 'Tout'];
export const STAGE = { on: 'ren', y: GUARD_FRAME.y, z: 0.4, size: GUARD_FRAME.size, depth: true, key: 0.2, focus: [-0.18, -0.05], moments: [0.2, 0.29, 0.88] };

export function enBanc(shape) {
  const def = GUARDS[shape];
  return {
    PALETTE: { ...def.colours, ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b },
    GLSL: ECLAT_STYLE + GUARD_BODY + HOLD_BASE + HORLOGES + HOLDS[shape].glsl,
    react: (t) => {
      const s = t * 6, hit = s > 3 ? s - 3 : s > 1.7 ? s - 1.7 : 99, flare = hit < HOLD.flare ? Math.exp(-hit * 7.5) : 0;
      const on = Math.max(0, 1 - Math.max(0, s - 5.4) / HOLD.fall), tint = holdTint(shape, on, flare);
      const [x, y, r, g, b] = def.react(0.4, false).light;
      return { lights: [[x, y, r, g, b, 5 * flare, 6]], ...(tint ? { tint: { ren: tint } } : {}) };
    },
  };
}
