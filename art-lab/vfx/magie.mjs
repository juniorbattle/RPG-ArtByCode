// La MAGIE : ce que les sorts partagent. Un sort n'est pas un coup : il a un lanceur, une incantation, un chemin jusqu'à la cible et une suite sur elle.
// Même langue que « L'éclat » (de la lumière ajoutée, un cœur blanc, des filaments, tout finit en pointe), mais avec de la matière : des flammes, une
// ombre, des cristaux, un sceau au sol.
// Les outils vivent dans le jeu (src/arena/fx/spellShapes.ts, journal Passe VX13) : le banc les lit, jamais une copie.
//
// Le carré d'un sort couvre LES DEUX combattants (9 unités) : 1 du repère vaut 4,5 unités. Le lanceur à gauche (x = -0,478), la cible à droite.
// Deux plans dans l'arène : uPass = -1 ce qui passe DERRIÈRE les combattants (leur corps le cache), 1 ce qui passe devant ; au banc, uPass = 0 dessine tout.
import { SPELL_BASE, SPELLS } from '../../src/arena/fx/spellShapes.ts';

export const STAGE_MAGIE = { on: 'foe', x: 2.15, y: 1.6, z: 0.4, size: 9, depth: true, pose: 'renCharge', focus: [0.47, -0.08] };

export const MAGIE = SPELL_BASE;

// un sort du jeu sur le banc : son dessin, sa durée, ses couches et ce qu'il fait à la scène
export function duJeu(id) {
  const def = SPELLS[id];
  return {
    DURATION: def.duration, LAYERS: def.layers, GLSL: SPELL_BASE + def.glsl, land: def.land,
    react: (t) => { const r = def.react(t * def.duration, false); return { lights: r.lights, tint: { ren: r.caster, foe: r.target } }; },
  };
}
