// L'éclat, « Estoc » (l'ultime) : en deux temps. D'abord sept pointes frappent vers UN point, une à une, de tous les côtés ; puis le point
// lâche : une grande lance le traverse, une couronne de dents se lève du sol, des filets montent. Il se prépare, puis il éclate.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.estoc;
export const NAME = 'Estoc';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.34, focus: [0, -0.1], moments: [0.2, 0.34, 0.6], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
