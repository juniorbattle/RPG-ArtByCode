# Étude du dépôt `glsl-studies` : ce qu'il peut apporter aux effets et au rendu de la Cité du Tournoi

Passe VX1, 07/12/2026. Ta demande, mot pour mot : « tu peux profiter pour etudier ce repo https://github.com/gokayfem/glsl-studies
qui pourra nous aider a ameliorer nos vfx de competences par exemple et notre design de maniere generrale ».

Rien du jeu n'a changé : `src/` n'est pas touché. Le dépôt a été lu seulement (copie de travail hors du projet), **aucun de ses
programmes n'a été exécuté** et rien n'en a été copié ici.

## 1. En bref

- **Licence : MIT** (© 2026 Gökay Aydoğan). Compatible avec nos règles : on peut reprendre du code à condition de garder la notice.
- **Ce que c'est :** 547 études GLSL autonomes. Chacune est une scène complète tracée par rayons, avec sa caméra, son sol et son
  rendu des couleurs. **Aucune ne se colle telle quelle** dans le jeu. Ce qu'on en tire, ce sont des idées de forme, de lisibilité
  et quelques formules, à réécrire dans notre moteur d'effets.
- **Les trois pistes les plus prometteuses :**
  1. un **vrai bouclier à hexagones** pour les gardes (aujourd'hui des rayures qui imitent des hexagones) ;
  2. le **langage « dessin animé »** de leurs effets stylisés pour les coups (aplats, trait d'encre, bord blanc dentelé) ;
  3. une **silhouette propre pour les 14 compétences** qui empruntent aujourd'hui l'effet d'une autre.
- **Trouvé en route, à régler avant tout :** de nuit, l'étalonnage de l'arène **efface les couleurs froides** des effets. Le
  Tourbillon, prévu vert turquoise, sort blanc crème (§ 4). Tout effet vert, turquoise ou violet repris d'ailleurs subirait le même
  sort.
- **Décor, eau, ciel, éclairage, transitions : peu ou rien à prendre** (§ 6).

## 2. Ce que contient le dépôt

Lu au commit `1191447` (07/12/2026). 1 167 fichiers, 223 Mo, dont 547 images d'aperçu.

| Famille | Contenu | Intérêt pour nous |
|---|---|---|
| `vfx_stylized` (10) | style anime / aplats : taillade cramoisie, éclaboussure de venin, pilier sacré, nova de glace, fissure, fleur de soin, rubans de vent, leurre de fumée | **fort** (vocabulaire visuel) |
| `vfx_palette` (10) | même palette « arcane » : arc de taillade, bouclier hexagonal, téléportation, sigil au sol, aura de renfort, chaîne d'éclairs, portail | **fort** |
| `vfx_animated` (10) | boucles : charge puis nova, anneaux élémentaires, rafale de taillades, ailes de phénix, cercle d'invocation | moyen (ultimes) |
| `vfx_realistic` (11) | explosions, onde de choc, mur de feu, fumées volumétriques | faible : hors style, très chers |
| `thermal`, `liquids`, `wear`, `urban` | arcs électriques, braises, ondes d'eau, rouille, suie, enduits | faible à moyen (quelques formules) |
| `terrain`, `volumes` (≈ 110) | paysages, nuages, rais de lumière, brume | faible |
| le reste (≈ 380) | peau, nourriture, électronique, optique, fourrure, fibres, minéraux, céramiques… | aucun |

**Niveau.** Shaders `#version 300 es` autonomes (un triangle plein écran, `uResolution`, parfois `uTime` et `uOpen`), soignés et
documentés. Les effets font 600 à 1 000 lignes (30 à 45 Ko) et marchent le plus souvent 56 à 128 pas par pixel, avec ombres ou
volume en plus ; quelques-uns n'en marchent pas (rafale de taillades, bouclier hexagonal). Leur guide d'auteur vise des agents et
le dépôt a grossi très vite : à mon avis ces études sont en grande partie écrites par des agents (**hypothèse**).

**Leurs coûts n'ont pas été mesurés ici** (aucun code exécuté). Leurs notes de mesure portent sur une autre machine (Apple M4).

## 3. La licence

- `LICENSE` : **MIT**, © 2026 Gökay Aydoğan. Le README place sous MIT le code GLSL, les documents et les aperçus.
- `THIRD_PARTY_NOTICES.md` : des aides reprises d'autres auteurs, sous MIT (ou CC0) : hachage de David Hoskins, courbe ACES de
  Stephen Hill et de Krzysztof Narkowicz, distances et Voronoï d'Inigo Quilez. J'ai cherché des licences restrictives (GPL, CC BY-NC,
  BY-SA) : aucune trouvée.
- Les quatre familles d'effets ont été dessinées d'après des **images générées** (Seedream 4.5) qui ne sont pas dans le dépôt : seul
  le code l'est.
- **Notre règle si on reprend :** réécrire la technique de préférence ; toute fonction copiée porte en tête la notice MIT, l'auteur, le
  fichier et le commit d'origine (comme les effets portés de RPGThreeJS le citent).

## 4. Trouvé en route : de nuit, les couleurs froides des effets disparaissent

L'étalonnage ([`src/atmosphere/PostFX.ts`](../src/atmosphere/PostFX.ts), `GRADE_FRAG`) applique une « discipline de palette » : hors
des tons ambre, l'écart rouge / vert est réduit à moins de la moitié. Elle vaut **0,85 la nuit** et **0 le jour** (`DayState.ts`).
C'est elle qui tient la direction « indigo et ambre ». Mais elle s'applique aussi aux effets du duel, que ton exception de la Passe
FX4 (« Garder en exception ») devait laisser dans leurs couleurs.

![Quatre compétences, de nuit : le jeu actuel à gauche, sans la compression à droite](../screenshots/calibration/known-issues/vx1-couleurs-effets-nuit.jpg)

**Observé** (captures de l'arène de nuit, même instant, même effet, seul `palette` change ; la forme de l'éclair diffère, tirée au
hasard) :
- **Tourbillon** (palette « vent ») : vert turquoise sans la compression, **blanc crème dans le jeu** ;
- **Taille éclair, Fente, Fente de la Lame-Vive** : bleu franc ou cyan sans elle, **pervenche** dans le jeu (écart léger).

**Calculé** (la courbe et la compression appliquées aux couleurs des palettes, sans lueur ni mélange additif) — part de la
saturation du bord qui reste la nuit : vent 44 %, soin 52 %, nature 68 %, poison 69 %, éclair 69 %, glace 79 %. L'or, le feu, le
sang, le sacré et la terre ne bougent pas.

**À savoir :**
- Tu as validé ces effets (H-3) sur des images passées par ce même étalonnage : tu as bien vu ce que le jeu montre. C'est le texte
  de l'exception qui n'est pas tenu.
- Les cinématiques des ultimes ne sont pas touchées aujourd'hui : leurs palettes sont toutes chaudes.
- Les palettes « soin », « poison », « nature », « arcane » et « ombre » existent mais **aucune recette ne les utilise**. Les
  nouvelles compétences qui les prendraient seraient ternies la nuit.
- Mettre `palette` à 0 n'est **pas** le correctif : il change aussi le décor.

Je ne corrige rien : c'est un écart entre ta décision et le rendu, à toi de trancher (§ 7, carte 1).

## 5. Les pistes

Le budget : « pas plus cher que la nuit B, à définition égale ». Dernière mesure des effets en vrai duel (Passe FX5, Radeon 780M) :
+0,2 à +0,6 ms contre le duel sans effets, et **0,4 ms de marge** sous la nuit B en 1080p de nuit (le cas le plus serré). Les coûts
ci-dessous sont des **estimations**, à mesurer avec `tools/perf.mjs` avant toute fusion.

**Une contrainte commune :** tu as validé les effets actuels (H-1 à H-6). Changer leur aspect revient sur ces validations : chaque
piste passe par un essai que tu juges en mouvement.

### 5.1 À recommander

| | **A. Bouclier à hexagones** | **B. Coups en aplats et trait d'encre** | **C. Une silhouette par compétence empruntée** | **D. Onde de choc qui déforme l'image** |
|---|---|---|---|---|
| Améliore | les 7 gardes (Rempart et celles des rivaux), et Pas de côté, Garde d'épines qui les empruntent | tous les coups simples et lourds, les taillades de compétence | les 14 compétences qui jouent l'effet d'une autre | coups lourds, bris de garde, K.O., ultimes |
| Étude source | `vfx_palette/02` (pavage hexagonal) | `vfx_stylized/01` (bord dentelé, 3 aplats, encre), fumée et étincelles en aplats | tout `vfx_*` (formes) | `vfx_realistic/03`, `thermal/07` (l'idée seulement) |
| Où | `FxEngine.dome` | `rampMaterial`, `slash`, `smoke`, `burst` | `fxRecipes.ts`, `skillbook.ts` (`looks`), `sfx.ts` | `PostFX.ts` (dans la passe d'étalonnage existante), un pas `shock` des recettes |
| Coût GPU | négligeable : même maillage, une seconde au plus (< 0,1 ms) | nul à négligeable : mêmes dessins | nul à faible : les primitives existent déjà | nul au repos ; < 0,2 ms pendant 0,3 s |
| Règle d'art | effet de duel, exception FX4 | inchangée (mêmes palettes) ; proche du pixel art | exception FX4 ; dépend de la carte 1 pour les verts et violets | neutre (aucune couleur) ; éteinte en mouvements réduits |
| Licence | écrite par nous ; sinon fonction copiée avec notice MIT | idem (une douzaine de lignes) | écrite par nous | écrite par nous |
| Effort | petit (une passe) | petit à moyen | moyen (14 recettes, essais en images) | moyen (preuve « 0 px ailleurs » : `PostFX` sert aussi la ville) |
| Risque | cacher le combattant (déjà vu en FX3) ; NaN dans le shader | change l'aspect de tout le duel | le son (voir ci-dessous) ; surcharge de lecture | pixel art qui scintille ou se brouille : à essayer d'abord |

**Observé / hypothèse.**
- A : le « hexagone » actuel est observé dans le code (des rayures diagonales). Le rendu du nôtre est une hypothèse.
- B : notre `rampMaterial` quantifie déjà en bandes (observé) ; que le bord dentelé rende bien à notre taille est une hypothèse.
- C : observé : les moteurs `circle`, `pulseRings`, `projectile`, `cellFlash` ne sont appelés nulle part, et `shards` n'est utilisé par
  aucune recette. Le test `tests/audio-sfx.test.mjs` impose **un son par recette**, et il reste **257 Ko** sous la limite de 12 Mo du
  son : de nouvelles recettes devraient **reprendre le son** de la compétence empruntée (une table d'alias et le test ajusté), pas en
  cuire de nouveaux. Cela revient aussi sur tes choix « sans dessin neuf » des deux ateliers de compétences.
- D : aucune étude du dépôt ne déforme une image existante (elles courbent leurs propres rayons) : ce serait notre code. La règle
  « une passe plein écran se paie en bande passante » impose de la loger dans la passe d'étalonnage, sans passe neuve.

**Pour C, une idée par compétence** (propositions, aucune dessinée) :

| Compétence (emprunte aujourd'hui) | Silhouette proposée | Primitive chez nous | Étude à regarder |
|---|---|---|---|
| Poudre aveuglante (Feinte) | nuage en aplats au visage | fumée | `vfx_stylized/10` |
| Maléfice (Concentration) | sceau tournant aux pieds, violet | `circle` | `vfx_palette/04`, `vfx_animated/10` |
| Toucher engourdissant (Feinte) | petits arcs électriques sur le corps | `bolt` | `vfx_palette/09`, `thermal/03` |
| Remède (Ferveur) | pétales et anneaux qui montent, vert | `motes`, `pulseRings` | `vfx_stylized/07` |
| Garde d'épines (Peau de fer) | dôme hérissé d'éclats | `dome` + `shards` | `vfx_stylized/05` |
| Fureur téméraire (Cri de guerre) | aura rouge qui lèche le corps | `orbit`, `glow` | `vfx_palette/07` |
| Ralliement (Ferveur) | trois anneaux d'or | `pulseRings` | `vfx_animated/02` |
| Rafale (Ferveur) | éventail de petites taillades | `slash` | `vfx_animated/05` |
| Dernier sursaut (Estoc), ultime | ailes ou nova avant le coup | `converge`, `burst` | `vfx_animated/06`, `/01` |
| Coup de grâce (Estoc), ultime | un seul grand arc rouge | `slash` (avec B) | `vfx_stylized/01` |
| Désarmement (Feinte) | éclats d'acier projetés | `burst`, `shards` | `vfx_palette/01` |
| Pas de côté (Rempart) | rémanence et brève trouée | traînée, `ring` | `vfx_palette/03` |
| Second souffle (Ferveur) | rubans de vent qui s'enroulent | `orbit` | `vfx_stylized/09` |
| Coup au poignet (Taille éclair) | piqûre nette et croix au point touché | `star`, `cellFlash` | — |

### 5.2 À garder en réserve

| Piste | Améliore | Où | Coût | Pourquoi plus tard |
|---|---|---|---|---|
| Éclair ramifié (`thermal/03`) | Taille éclair, états de paralysie | `FxEngine.bolt` (l'option `branches` existe sans effet) | faible | petit gain, utile avec C |
| Fissures au sol qui refroidissent (`vfx_palette/04`, `thermal/06`) | Chute de Fer, Taille du Nord | `fissure`, `decal` | faible | utile après B |
| Fond d'ultime par élément | cinématiques | `cineDirector.ts` (`CineBackdrop`) ; le monde y est caché, la marge est large | faible | CI-1 et CI-10 sont validés, rien ne le réclame |
| Coulures, suie, mousse (`wear`) | matériaux des places | peintres de textures | nul en jeu | le district est clos ; une tâche d'art à part |

### 5.3 À écarter

| Piste | Raison |
|---|---|
| Coller une étude plein écran dans le jeu | sa caméra, son sol et son rendu des couleurs ; ne se compose ni avec les sprites ni avec la profondeur ; hors budget (hypothèse forte : des dizaines de pas par pixel) |
| Explosions et fumées volumétriques (`vfx_realistic`) | style réaliste, contraire au pixel art ; chères |
| Nuages, brume et rais volumétriques (`volumes`) | nous avons déjà la diffusion des lumières dans l'air, calculée exactement et bien moins chère |
| Leur ACES, leur vignette, leur gamma | notre chaîne a son étalonnage |
| Peau, nourriture, électronique, optique, fourrure, terrain… | sans usage dans le jeu |

## 6. Le design en général

| Domaine | Ce que le dépôt apporte | Verdict |
|---|---|---|
| Ambiance HD-2D, éclairage | des éclairages de studio par pièce, rien sur la composition d'un décor | rien à prendre |
| Post-traitement | ACES et vignette, que nous avons déjà | rien ; le seul sujet est notre § 4 |
| Eau | ondes, couronne d'éclaboussure, sillage | notre canal a déjà reflets, rides et ronds de pluie ; district clos |
| Ciel | nuages volumétriques | trop chers pour un fond |
| Matériaux | usure, enduits, terre cuite | idées en réserve (5.2) |
| Transitions d'écran | **aucune étude** | notre règle reste le fondu au noir |

## 7. La fiche (publiée, en privé)

Publiée à ta demande : https://claude.ai/artifact/K5vCE9hjWDMQpGkJcjD6gX (source `briefs/fiche-etude-glsl.html`). Elle attend tes réponses. Cinq cartes, VX-1 à VX-5 :

| Carte | Question | Recommandation | Autres choix |
|---|---|---|---|
| 1 | Les couleurs froides des effets, la nuit | **A. Lever la compression autour de l'effet seulement** (un ou deux disques à l'écran dans l'étalonnage : local, sans passe neuve ; hypothèse à prouver par un essai) | B. pousser les palettes de nuit (partiel pour les verts) ; C. la lever sur tout l'écran le temps de l'effet ; D. laisser comme aujourd'hui |
| 2 | Le bouclier à hexagones | **A. Un essai, avant / après** | B. garder les rayures |
| 3 | Les coups en aplats et trait d'encre | **A. Un essai sur le coup lourd d'abord** | B. tout d'un coup ; C. non |
| 4 | Une silhouette par compétence empruntée | **A. Oui, par petits lots, avec le son emprunté** (revient sur « sans dessin neuf ») | B. seulement les deux ultimes ; C. garder les emprunts |
| 5 | L'onde de choc | **A. Plus tard, après B** | B. un essai maintenant ; C. non |

Ordre que je suivrais : 1, puis 2 et 3, puis 4 (après la fusion du travail en cours sur les compétences), 5 en dernier.

## 8. Ce que cette étude n'a pas fait

- Aucun shader du dépôt n'a été compilé ni mesuré ; les aperçus ont été regardés, une dizaine de fichiers lus en partie.
- Les captures du § 4 sont de nuit, sur un seul instant par effet, sur la machine de développement.
- Les silhouettes du § 5.1 ne sont pas dessinées : ce sont des propositions.
- Le téléphone et le jour n'ont pas été regardés pour les pistes.
