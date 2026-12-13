// Les effets communs en « L'éclat », « La parade (un coup arrêté) » : le coup s'arrête sur un plan de lumière ; des échardes repartent vers celui qui a frappé (`uKind` 1 : un coup lourd, avec l'onde de pression et le patin au sol).
// Dans le jeu depuis la Passe VX28 : le dessin et les nombres sont ceux de src/arena/fx/baseShapes.ts, que le banc lit (les variantes `uKind` se jugent dans l'arène, où la recette les pose).
import { BASE_SHAPES } from '../../src/arena/fx/baseShapes.ts';
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { palette, LAYERS } from './eclat.mjs';

const S = BASE_SHAPES.parade;
export const NAME = "La parade (un coup arrêté)";
export const DURATION = S.duration;
export { LAYERS };
export const PALETTE = palette(S.colours);
export const STAGE = { on: 'foe', y: S.y, z: 0.4, size: S.size, key: 0.2, focus: [0.05, 0], moments: [0.1, 0.3, 0.6], flash: S.flash, light: [S.light.element, S.light.at, S.light.intensity, S.light.duration] };
export const GLSL = ECLAT_STYLE + S.glsl;
