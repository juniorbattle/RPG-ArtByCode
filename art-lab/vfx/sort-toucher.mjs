// TOUCHER ENGOURDISSANT, la compétence du jeu. La commande : le froid se rassemble dans la main de Ren, une main spectrale en part et vient se poser sur la
// poitrine de l'adversaire, ses doigts se referment, le froid court dans son corps comme des nerfs qui s'allument et le laisse engourdi. 1,6 s, la prise
// à 0,80 s. Le dessin est dans src/arena/fx/spellShapes.ts, que le banc lit.
import { STAGE_MAGIE, duJeu } from './magie.mjs';

const sort = duJeu('palsy');
export const NAME = 'Toucher engourdissant';
export const { DURATION, LAYERS, GLSL, react } = sort;
export const PALETTE = { hot: 0xeafaff, vif: 0x59cfff, vif2: 0xa8e6ff, deep: 0x06214a, ink: 0x020712, smoke: 0x1a2440, smokeLit: 0x4a6a9a, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.53, moments: [0.14, 0.38, 0.52, 0.57, 0.72] };
