// POUDRE AVEUGLANTE, la compétence du jeu. La commande : des grains tournent dans la main de Ren, il lance la poignée, la gerbe s'élargit en volant, un
// nuage éclate au visage de l'adversaire dans un éblouissement, la poudre reste sur ses yeux et retombe en paillettes. 1,7 s, la prise à 0,80 s.
// Le dessin est dans src/arena/fx/spellShapes.ts, que le banc lit.
import { STAGE_MAGIE, duJeu } from './magie.mjs';

const sort = duJeu('dust');
export const NAME = 'Poudre aveuglante';
export const { DURATION, LAYERS, GLSL, react } = sort;
export const PALETTE = { hot: 0xfff4cf, vif: 0xffd36a, vif2: 0xffe9a8, deep: 0x4a3410, ink: 0x0d0904, smoke: 0x2a2418, smokeLit: 0x8a7440, bg: 0x14132b };
export const STAGE = { ...STAGE_MAGIE, key: 0.54, moments: [0.15, 0.38, 0.5, 0.6, 0.75] };
