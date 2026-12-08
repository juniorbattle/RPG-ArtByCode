// La garde « Égide » (m_aegis, Ilse). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : un bouclier de soleil descend DERRIÈRE lui : une roue de crocs de lumière, tous de longueurs différentes, autour de deux cercles
// ouverts, qui tourne lentement ; une couronne se pose au-dessus de la tête ; à la fin le tout remonte. Rien devant le corps.
// Un premier dessin (des rais verticaux) se confondait avec la herse de la « Porte de Fer » : écarté.
import { STAGE as COMMUN, duJeu } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Égide (soleil derrière)';
export const { PALETTE, GLSL, react } = duJeu('egide');
export const STAGE = { ...COMMUN, on: 'foe', focus: [0, 0.12], moments: [0.14, 0.34, 0.74] };
