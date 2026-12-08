// « La taillade en aplats » : l'essai d'extension du coup lourd à l'encre aux autres coups (« Oui, un essai », journal Passe VX8).
// La commande : celui qui frappe est à gauche, la cible au centre ; au contact la lame est déjà en travers de la cible, file en 100 ms puis se
// déchire (0,30 s en tout) ; l'image clé : un croissant fin en aplats, cerné d'encre, et une petite étincelle dessinée ; nettement plus léger que le
// coup lourd (moitié moins épais, 0,30 s contre 0,48, deux éclats contre cinq). Les mêmes couleurs que lui.
// Le shader vit dans src/arena/fx/inkCut.ts, que le jeu joue en DEV avec ?fxtrial=encre : le banc dessine le même, rien n'est recopié.
import { INK_CUT_GLSL, INK_CUT_DURATION, INK_CUT_SPAN, inkCutPalette } from '../../src/arena/fx/inkCut.ts';

export const NAME = 'La taillade en aplats (essai)';
export const DURATION = INK_CUT_DURATION;
export const LAYERS = ['La forme', 'Les deux bords', 'Le trait de vitesse', 'La déchirure', 'Les aplats et l’encre', 'Les accents', 'Les éclats', 'L’étincelle'];
export const PALETTE = { ...inkCutPalette('steel'), smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: 2.6 * INK_CUT_SPAN, key: 0.2, focus: [0, 0], moments: [0.08, 0.2, 0.5] };
export const GLSL = INK_CUT_GLSL;
