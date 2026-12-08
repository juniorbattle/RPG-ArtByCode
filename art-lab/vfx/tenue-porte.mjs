// La tenue de la garde « porte » au banc : six secondes (deux coups encaissés, l'alerte, la chute). Le dessin : tenue.mjs.
import { enBanc } from './tenue.mjs';

export { DURATION, LAYERS, STAGE } from './tenue.mjs';
export const NAME = 'Tenue : porte';
export const { PALETTE, GLSL, react } = enBanc('porte');
