// La garde « Peau d'ours » (m_hide, Rhosk). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : un pelage qui se HÉRISSE sur les épaules et le dos, en une vague de l'arrière vers l'avant ; il frémit, puis se couche.
// La rangée longue passe derrière le corps (il en cache les racines), la courte devant, sur l'échine. Un fond sombre sous chaque mèche :
// sans lui, le premier essai disparaissait sur l'armure claire.
import { STAGE as COMMUN, duJeu } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Peau d’ours (pelage hérissé)';
export const { PALETTE, GLSL, react } = duJeu('ours');
export const STAGE = { ...COMMUN, on: 'foe', focus: [0.05, 0.15], moments: [0.12, 0.34, 0.74] };
