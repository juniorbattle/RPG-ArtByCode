// L'éclat, « Tourbillon » : trois lames tournent AUTOUR de la cible, l'une après l'autre, sur des ellipses étagées (le côté de derrière
// plus pâle) ; elles lâchent ensuite leurs morceaux vers l'extérieur. Le seul effet rond, et le seul qui enveloppe.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.tourbillon;
export const NAME = 'Tourbillon';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.34, focus: [0, 0], moments: [0.15, 0.35, 0.65], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
