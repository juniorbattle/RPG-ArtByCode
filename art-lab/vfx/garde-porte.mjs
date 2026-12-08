// La garde « Porte de Fer » (m_bulwark, Marek). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : une herse tombe devant lui, barreau après barreau, chacun claquant au sol avec ses étincelles ; trois traverses les lient,
// les rivets s'allument ; à la fin la herse se relève.
import { STAGE as COMMUN, duJeu } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Porte de Fer (herse)';
export const { PALETTE, GLSL, react } = duJeu('porte');
export const STAGE = { ...COMMUN, on: 'foe', focus: [-0.34, 0.0], moments: [0.13, 0.34, 0.8] };
