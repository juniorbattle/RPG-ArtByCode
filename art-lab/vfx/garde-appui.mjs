// La garde « Arc-boutement » (m_brace : Vessa, Cassius, Orla et les gens de la ville). Le dessin est celui du jeu (src/arena/fx/guardShapes.ts).
// LA COMMANDE : se caler et encaisser. Deux CHEVRONS épais, pointe vers l'adversaire, viennent se loger devant lui l'un dans l'autre ; ses appuis
// fendent le sol ; la poussée les fait reculer deux fois et tenir ; à la fin ils se referment sur leur pointe.
// Un premier dessin (un montant et deux étais) se lisait comme des bâtons posés contre lui, confondus avec son épée : écarté.
import { STAGE as COMMUN, duJeu } from './gardes.mjs';

export { DURATION, LAYERS } from './gardes.mjs';
export const NAME = 'Garde : Arc-boutement (chevrons)';
export const { PALETTE, GLSL, react } = duJeu('appui');
export const STAGE = { ...COMMUN, on: 'foe', focus: [-0.25, -0.1], moments: [0.14, 0.34, 0.74] };
