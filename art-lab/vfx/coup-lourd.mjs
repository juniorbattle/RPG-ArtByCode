// « Coup lourd en aplats » : l'essai VX-3 (« Un essai sur le coup lourd d'abord », journal Passe VX6), fait avec la méthode de art-lab/vfx/README.md,
// adopté (« Oui, adopte-le », journal Passe VX7).
// La commande : celui qui frappe est à gauche, la cible au centre ; une entaille descendante qui est déjà sur la cible au contact, la traverse
// en 85 ms puis se déchire (0,48 s en tout) ; l'image clé : un croissant en trois aplats, cerné d'encre, au bord blanc dentelé, devant une
// étoile d'impact dessinée ; un ivoire chaud, un ambre, une ocre, une encre (le rouge de forge pour un rival).
// Le shader vit dans src/arena/fx/inkBlow.ts, que le jeu joue pour le coup lourd des deux camps : le banc dessine le même, rien n'est recopié.
import { INK_BLOW_GLSL, INK_DURATION, INK_PALETTES, INK_SIZE } from '../../src/arena/fx/inkBlow.ts';

export const NAME = 'Coup lourd en aplats (VX-3)';
export const DURATION = INK_DURATION;
export const LAYERS = ['La forme', 'Les deux bords', 'Les traits de vitesse', 'La déchirure', 'Les aplats et l’encre', 'Les accents', 'Les éclats', 'L’impact'];
export const PALETTE = { ...INK_PALETTES.steel, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b };
export const STAGE = { on: 'foe', y: 1.5, z: 0.4, size: INK_SIZE, key: 0.18, focus: [-0.05, 0.2], moments: [0.08, 0.2, 0.55] };
export const GLSL = INK_BLOW_GLSL;
