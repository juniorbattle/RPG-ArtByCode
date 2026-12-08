// L'éclat, « Fente » : une lance horizontale traverse la cible de part en part ; deux ondes en parenthèse restent sur sa route et
// grandissent ; à la sortie deux pointes s'ouvrent comme un fer de flèche. Tout est tendu vers l'avant, rien ne touche le sol.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.fente;
export const NAME = 'Fente';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.24, focus: [0.05, 0], moments: [0.1, 0.3, 0.65], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
