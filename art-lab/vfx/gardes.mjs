// Les sept protections sur le banc : ce que les sept modules garde-<nom>.mjs partagent. Étude, rien dans le jeu (journal Passe VX14).
// La commande du responsable : « Un essai avant / après » du bouclier à hexagones (VX-2), et « une style unique mais des vfx varies ». Le style est
// celui de « L'éclat » (src/arena/fx/eclatShapes.ts : shine, lens, blade, arcBlade, bow, glint), lu et non recopié ; chaque garde a sa structure,
// qui dit ce qu'elle est : des alvéoles, des plaques sur le corps, une lame qui attend, des étais plantés, une couronne d'en haut, une herse, un pelage.
//
// LE REPÈRE : le carré est posé sur celui qui se protège, l'adversaire à GAUCHE (x négatif = devant lui). Un combattant mesure 1,95 unité ;
// le sol est à p.y = uGround, sa tête à environ uGround + 3,9 / size.
export const DURATION = 1.4;
export const LAYERS = ['La forme', 'Le geste', 'La matière', 'La tenue', 'Les détails', 'Détails 2', 'Détails 3', 'Tout'];
export const palette = (colours) => ({ ...colours, ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b });
export const SIZE = 4.6;
export const STAGE = { on: 'ren', y: 1.05, z: 0.4, size: SIZE, depth: true, key: 0.4, focus: [-0.18, -0.05], moments: [0.14, 0.34, 0.74] };

/** l'enveloppe d'une garde : elle se dresse, se tient, puis se défait */
export const envelope = (t) => Math.min(1, t / 0.12) * (1 - Math.min(1, Math.max(0, (t - 0.74) / 0.26)));

/** sa lumière sur l'arène : une seule, au corps de celui qui se protège, de la couleur de la garde (les deux combattants gardent leur teinte) */
export function reactOf(colour, force = 7, at = [-0.18, 0]) {
  const rgb = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255].map((v) => (v / 255) ** 2.2);
  return (t) => ({ lights: [[at[0], at[1], rgb[0], rgb[1], rgb[2], force * envelope(t), 6]] });
}

// les repères du corps, communs aux sept formes
export const BODY = /* glsl */ `
float gG, gH;                       // le sol et la hauteur d'un combattant dans le repère
void stand(float t, vec2 p, float px) {
  begin(t, p, px);
  gBody = uVif;                     // une garde garde sa couleur (« L'éclat » en change à mi-course, pour un coup)
  gG = uGround;
  gH = 3.9 / ${SIZE.toFixed(2)};
}
float rise(float t, float a, float b) { return easeOut(sat((t - a) / (b - a)), 3.0); }
float held(float t) { return 1.0 - smoothstep(0.74, 1.0, t); }
`;
