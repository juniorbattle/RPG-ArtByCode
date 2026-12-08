// L'éclat, « Taille éclair » : la coupe est une FOUDRE, une ligne brisée de haut en bas à travers le corps, qui tressaute deux fois et se
// ramifie ; des étincelles s'allument au sol une à une. Anguleux : aucune courbe.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.taille;
export const NAME = 'Taille éclair';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.18, focus: [0, 0], moments: [0.1, 0.3, 0.65], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
