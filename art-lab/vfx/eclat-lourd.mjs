// L'éclat, « Coup lourd » : un grand couperet de lumière tombe du haut jusqu'au sol, et le sol se fend en V ; des éclats jaillissent et
// retombent. Vertical et pesant : le geste finit PAR TERRE, pas sur la poitrine.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.lourd;
export const NAME = 'Coup lourd';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.2, focus: [-0.1, -0.2], moments: [0.1, 0.25, 0.55], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
