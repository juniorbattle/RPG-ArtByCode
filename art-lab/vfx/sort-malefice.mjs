// MALÉFICE, la compétence « Maléfice » du jeu. La commande : une marque s'allume devant la main de Ren, une ombre rampe au sol jusqu'à l'adversaire, un
// sceau à sept branches s'ouvre sous lui, des chaînes d'ombre montent et l'enserrent, un œil s'ouvre au-dessus de sa tête puis se ferme d'un coup : les
// chaînes se serrent. Aucun projectile : le mal vient d'en dessous. 1,9 s, la prise à 1,30 s.
// Dans le jeu depuis la Passe VX13 : le dessin et les nombres sont ceux de src/arena/fx/spellShapes.ts, que le banc lit.
import { STAGE_MAGIE, duJeu } from './magie.mjs';

const sort = duJeu('hex');
export const NAME = 'Maléfice';
export const { DURATION, LAYERS, GLSL, react } = sort;
export const PALETTE = { hot: 0xffd9ff, vif: 0xc23bff, vif2: 0xff6ad5, deep: 0x3a0866, ink: 0x07010f, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.56, moments: [0.15, 0.27, 0.45, 0.6, 0.7] };
