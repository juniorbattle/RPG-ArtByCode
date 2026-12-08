// L'éclat, « Coup simple » : UN croissant fin qui tombe en avant à travers la cible ; au contact un cheveu de lumière dans le sens de la
// coupe et un court en travers ; après, trois échardes jetées vers le bas. Court et léger : c'est le coup qu'on voit le plus.
// Dans le jeu depuis la Passe VX11 : le dessin et les nombres sont ceux de src/arena/fx/eclatShapes.ts, que le banc lit.
import { ECLAT_SHAPES, ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = ECLAT_SHAPES.simple;
export const NAME = 'Coup simple';
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.2, focus: [0.05, 0], moments: [0.1, 0.3, 0.6], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration], depth: S.depth };
export const GLSL = ECLAT_STYLE + S.glsl;
