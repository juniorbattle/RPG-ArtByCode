// Les sept protections sur le banc : ce que les sept modules garde-<nom>.mjs partagent. Les dessins sont ceux du jeu
// (src/arena/fx/guardShapes.ts, journal Passes VX14 / VX16) : rien n'est recopié. La commande du responsable : « Un essai avant / après » du bouclier à
// hexagones (VX-2), « une style unique mais des vfx varies », puis « Oui, mets-les ».
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { GUARDS, GUARD_BODY, GUARD_FRAME, GUARD_SECONDS } from '../../src/arena/fx/guardShapes.ts';

export const DURATION = GUARD_SECONDS;
export const LAYERS = ['La forme', 'Le geste', 'La matière', 'La tenue', 'Les détails', 'Détails 2', 'Détails 3', 'Tout'];
export const STAGE = { on: 'ren', y: GUARD_FRAME.y, z: 0.4, size: GUARD_FRAME.size, depth: true, key: 0.4, focus: [-0.18, -0.05], moments: [0.14, 0.34, 0.74] };

// une garde du jeu sur le banc : ses couleurs, son dessin et ce qu'elle fait à la scène
export function duJeu(id) {
  const def = GUARDS[id];
  return {
    PALETTE: { ...def.colours, ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b },
    GLSL: ECLAT_STYLE + GUARD_BODY + def.glsl,
    react: (t) => { const r = def.react(t, false); return { lights: [r.light], ...(r.tint ? { tint: { ren: r.tint } } : {}) }; },
  };
}
