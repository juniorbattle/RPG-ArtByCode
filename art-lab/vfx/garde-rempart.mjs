// La garde « Rempart » (d1, Ren) : l'essai VX-2, un VRAI bouclier à hexagones. Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : des alvéoles se posent une à une, du sol vers le haut, sur une coque bombée tournée vers l'adversaire ; chacune s'allume en se
// posant puis ne garde que son trait ; une bande de lumière monte sur la coque ; à la fin elles s'éteignent une à une. Le risque dit sur la fiche :
// un bouclier trop dense qui cache le combattant. D'où presque aucun remplissage au centre, la lumière sur le pourtour.
import { duJeu } from './gardes.mjs';

export { DURATION, LAYERS, STAGE } from './gardes.mjs';
export const NAME = 'Garde : Rempart (hexagones)';
export const { PALETTE, GLSL, react } = duJeu('rempart');
