// La garde « Peau de fer » (k_iron, Ren). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : rien autour de lui, c'est LUI qui change. Sa teinte vire à l'acier ; des lames d'armure, courbes, se rabattent sur lui l'une après
// l'autre avec leur claquement ; un reflet le traverse ; à la fin la couleur revient.
// Écartés : neuf plaques pleines (des galets, de la glace collés sur lui), puis des arêtes en équerre (elles se lisaient comme des éclairs).
import { duJeu } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Peau de fer (lames d’armure)';
export const { PALETTE, GLSL, react } = duJeu('fer');
