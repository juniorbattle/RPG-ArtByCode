// « L'éclat » sur le banc : ce que les six modules eclat-<attaque>.mjs partagent. Le style et les six formes sont ceux du jeu
// (src/arena/fx/eclatShapes.ts, journal Passe VX11) : rien n'est recopié. La commande du responsable (07/12/2026) : un style unique mais des effets
// variés, à partir d'un système visuel comme celui de la bande-annonce de Tactics Wanderer ; on en reprend la FAÇON DE FAIRE, avec nos dessins.
export const palette = (colours) => ({ ...colours, ink: 0x0d0c22, smoke: 0x25223f, smokeLit: 0x514b72, bg: 0x14132b });

export const LAYERS = ['La forme', 'Le geste', 'La marque au contact', 'Ce qui reste', 'Les détails', 'Détails 2', 'Détails 3', 'Tout'];
