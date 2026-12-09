// Les neuf soutiens sur le banc (essai VX22, **dans le jeu** depuis VX23 : `src/arena/fx/supportShapes.ts`, que ce module lit, avec `supports.ts` qui les dessine). Un soutien
// est une montée que le combattant se donne à lui-même : avant, les neuf partageaient UNE forme (une ronde de points qui se resserre, un éclat à la poitrine) et ne
// différaient que par la couleur. Ici une structure chacune, dans « L'éclat » (le même rendu de lumière que les coups, les sorts et les gardes : `eclatShapes.ts`), posée
// sur celui qui se soutient comme les sept gardes (`guardShapes.ts` : le repère, le sol, la hauteur d'un corps ; la moitié devant et la moitié derrière lui).
//
// LA COMMANDE (un soutien dit CE QU'IL DONNE, pas seulement qu'il est lancé) :
//   ferveur         (s1, Ren)        un feu qui prend de l'intérieur : des langues de flamme montent du sol vers le buste, un éclat s'allume à la poitrine, une flamme verticale
//   cri             (k_cry, Ren)     un cri : trois ondes qui partent de la bouche vers l'adversaire, des traits de voix, un coup de souffle au sol
//   concentration   (k_focus, Ren)   le calme : des fils fins convergent sur la tête, trois arcs se ferment en cercle, un trait de regard part vers l'adversaire
//   determination   (m_resolve)      le pied qui se plante : des fissures de braise s'ouvrent au sol, des colonnes de chaleur flanquent le corps
//   tempo           (m_tempo)        la vitesse : des traînées de vent derrière lui, trois silhouettes décalées qui le suivent, de petits traits devant
//   couleurs        (m_gild)         la maison : un ruban d'or s'enroule autour du corps de bas en haut puis se dénoue, des éclats de dorure sur lui
//   veillee         (m_prayer)       la veillée d'armes : une lumière descend d'en haut, puis des feux s'allument un à un en arc par-dessus les épaules, reliés d'un fil
//   cran            (m_grit)         le cran : deux coups de talon, des mottes lancées, des traînées de poussière rasantes, des traits d'effort autour du visage
//   rugissement     (m_roar)         le rugissement : un éventail de dards sort de la gueule, une crinière de pointes se hérisse, deux vagues roulent au sol, le corps rougit
// Chacun dure 1,2 s : le lancement seulement (le soutien lui-même tient 5 à 13 s ; ce qui reste pendant qu'il tient est une autre question, à poser après).
// Écarté d'avance : un anneau fermé (« élastique »), des particules en rangée, un brouillard de lumière ; rien ne se cache derrière le combattant qui doit le montrer.
// Un trait fin et froid disparaît à midi : sous sa lumière, un fond sombre (`sInk`, README § 8).
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { GUARD_BODY, GUARD_FRAME } from '../../src/arena/fx/guardShapes.ts';
import { SUPPORTS, SUPPORT_BODY, SUPPORT_SECONDS } from '../../src/arena/fx/supportShapes.ts';
import { palette } from './eclat.mjs';

export const SECONDS = SUPPORT_SECONDS;
export const LAYERS = ['La forme', 'Le geste', 'La marque au contact', 'Ce qui reste', 'Les détails', 'Détails 2', 'Détails 3', 'Tout'];

/** un module du banc pour un des neuf (les neuf sont `SUPPORTS` : leur dessin, leurs couleurs, leur lumière) */
export function soutien(id) {
  const D = SUPPORTS[id];
  return {
    NAME: `Soutien : ${D.name} (${D.skill})`, DURATION: SECONDS, LAYERS,
    PALETTE: palette(D.colours),
    GLSL: ECLAT_STYLE + GUARD_BODY + SUPPORT_BODY + D.glsl,
    STAGE: { on: 'ren', y: GUARD_FRAME.y, z: 0.4, size: GUARD_FRAME.size, depth: true, key: D.bench.key, focus: D.bench.focus, moments: D.bench.moments },
    react: (t) => {
      const r = D.react(t, false);
      return { lights: [r.light], ...(r.tint ? { tint: { ren: r.tint } } : {}) };
    },
  };
}
