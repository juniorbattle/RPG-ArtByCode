// Les sept attaques propres des rivaux sur le banc. Dans le jeu depuis la Passe VX20 : les dessins et les nombres sont ceux de
// src/arena/fx/rivalShapes.ts, que le banc lit ; ici seulement ce que le banc ajoute (le rival en face, les moments de la planche).
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { RIVAL_SHAPES } from '../../src/arena/fx/rivalShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

export const RIVAUX = {
  chute: { name: 'Chute de Fer', foe: 'marek', key: 0.22, focus: [0, -0.3], moments: [0.12, 0.2, 0.45] },
  temple: { name: 'Frappe du Temple', foe: 'ilse', key: 0.2, focus: [0, 0.1], moments: [0.11, 0.19, 0.45] },
  sauvage: { name: 'Coup sauvage', foe: 'tobin', key: 0.4, focus: [0, 0], moments: [0.15, 0.38, 0.55] },
  nord: { name: 'Taille du Nord', foe: 'rhosk', key: 0.3, focus: [0.2, -0.2], moments: [0.08, 0.28, 0.52] },
  riposte: { name: 'Riposte dorée', foe: 'cassius', key: 0.28, focus: [-0.2, 0], moments: [0.12, 0.26, 0.55] },
  epaule: { name: 'Coup d’épaule des docks', foe: 'orla', key: 0.15, focus: [0, 0], moments: [0.09, 0.18, 0.42] },
  lame: { name: 'Fente de la Lame-Vive', foe: 'vessa', key: 0.34, focus: [0, 0], moments: [0.16, 0.34, 0.55] },
};

const linear = (hex) => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2);

/** un module du banc pour une des sept ; dans l'arène, sa lumière et l'éclat sur celui qui reçoit, aux nombres du jeu (eclat.ts, combatFx.ts) */
export function rival(id) {
  const D = RIVAUX[id], S = RIVAL_SHAPES[id], c = linear(S.colours.vif);
  return {
    NAME: D.name, DURATION: S.duration, LAYERS, PALETTE: palette(S.colours), GLSL: ECLAT_STYLE + S.glsl,
    STAGE: { on: 'ren', y: S.y, z: 0.4, size: S.size, pose: 'foeSkill', key: D.key, focus: D.focus, moments: D.moments },
    react: (t) => {
      const s = t * S.duration, L = S.light;
      const k = s >= L.at && s < L.at + L.duration ? 1 - (s - L.at) / L.duration : 0;
      const lit = S.flash.some(([a, b]) => s >= a && s < b);
      return { lights: [[0, 0, c[0], c[1], c[2], Math.min(2.8, L.intensity / 7) * k, 7.2]], tint: { ren: lit ? c.map((v) => 0.75 + 2.8 * v) : null } };
    },
  };
}
