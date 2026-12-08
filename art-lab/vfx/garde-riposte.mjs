// La garde « Garde de riposte » (k_parry, Ren). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : pas un abri, une lame qui ATTEND. Un grand croissant se tend devant lui, un second plus fin s'arme en sens inverse derrière,
// un point de lumière bat à la pointe ; à la fin le croissant part vers l'adversaire.
import { duJeu } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Riposte (lame qui attend)';
export const { PALETTE, GLSL, react } = duJeu('riposte');
