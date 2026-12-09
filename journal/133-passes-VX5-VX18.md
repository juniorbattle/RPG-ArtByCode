# Journal de bord — archive : passes VX5 à VX18 (2026-12-07 → 2026-12-08)

> Déplacée mot pour mot de `JOURNAL.md` le 2026-12-09 (Passe AR2) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe VX5 — La fiche des effets relue : cinq sur cinq ; la suite est d'optimiser les effets du jeu (2026-12-07)

La fiche https://claude.ai/artifact/K5vCE9hjWDMQpGkJcjD6gX (`briefs/fiche-etude-glsl.html`), sa base `decisions` lue : cinq cartes sur cinq à la recommandation, aucune note, choisies le 07/12 vers 14 h 30 UTC. Aucune décision A3.

- VX-1 (les couleurs froides des effets, la nuit) : « Autour de l’effet seulement (un essai) ».
- VX-2 (un vrai bouclier à hexagones) : « Un essai avant / après ».
- VX-3 (des coups en aplats, avec trait d’encre) : « Un essai sur le coup lourd d’abord ».
- VX-4 (un effet propre aux 14 compétences qui en empruntent un) : « Oui, par petits lots, avec le son emprunté ».
- VX-5 (une onde de choc qui déforme l’image) : « Plus tard, après les coups ».

Puis, mot pour mot : « avec cette nouvelle methode on peut optimiser nos vfx existants ». La suite est une tâche à part, avec la méthode (`art-lab/vfx/README.md`, skill `effet-vfx`). Rien n'en est commencé ; rien de `src/` n'a changé.

- **[?]** VX-4 portait sur les 14 compétences qui empruntaient un effet quand la fiche a été publiée (`n_*`, `q_*`). Les huit compétences sous condition (`c_*`, Passe SC2) en empruntent aussi un : 22 aujourd'hui (`src/combat/skillbook.ts`, `looks`). La réponse ne couvre pas ces huit : à lui demander.
- **[KO]** La fiche était remplie et je lui ai encore écrit qu'elle attendait : sa base n'avait pas été relue.

**Pensée** : avant de dire qu'une fiche attend, lire sa base.

## Passe VX6 — Le coup lourd en aplats avec trait d'encre : l'essai VX-3 fabriqué et montré (2026-12-07)

La suite de sa demande « avec cette nouvelle methode on peut optimiser nos vfx existants », par son VX-3 « Un essai sur le coup lourd d’abord ». Rien n'est entré dans le jeu : son avis en mouvement est attendu.

### Fait — [OK]
- Essai DEV `?fxtrial=encre` (`src/lab/inkBlow.ts` ; `combatFx.ts` ne le branche que sous `import.meta.env.DEV`, absent du build de production, vérifié dans `dist/`). Pour `heavy` et `m_heavy`, un seul quad remplace le croissant en dégradé, l'étoile et les étincelles carrées : un croissant en trois aplats cerné d'encre, un bord presque blanc à trois langues, un trait noir, trois filets de vitesse, une étoile d'impact dessinée derrière la lame, des éclats ; 0,48 s ; la lame se déchire sans pâlir. L'anneau au sol, la lumière, la secousse, l'éclair, l'avancée de caméra, la fumée et la marque au sol ne changent pas. Le banc dessine le même shader (`art-lab/vfx/coup-lourd.mjs`).
- Montré dans la séance : planches avant / après (Ren de nuit et à midi, Tobin de nuit) et un film (aujourd'hui à gauche, essai à droite, vitesse réelle puis ×4), sur un vrai duel (`foe=tobin&duelseed=4` : Ren à 10,98 s, Tobin à 16,8 s).
- Coût (780M, 1920 × 1080, 3 tours sans contention, un coup lourd toutes les 480 ms) : arène seule 8,69 ms, coup actuel 9,00 ms, essai 8,93 ms, nuit B 9,53 ms. Aucun programme compilé au premier coup (36 avant, pendant et après).
- Typecheck, build, `art:validate` verts ; tests 1013 sur 1014 dans la copie de travail de la séance. Le seul échec est `tests/arena-day.test.mjs`, qui charge `node_modules/three` à la racine, absent d'une copie de travail : ses 4 tests passent avec une copie temporaire de `three`, retirée ensuite.

### Ce qui n'a pas tenu — [KO]
- Première forme : des dents de scie régulières sur le bord blanc, un trait d'encre qui les suivait et une queue crantée : lu comme une plume. Remplacé par trois langues posées à la main et deux encoches.
- La poussière en boules fondues, à la taille du jeu (7 à 14 px), se lisait comme des cailloux, sombre ou claire : retirée, la fumée d'aujourd'hui reste (couche déjà notée faible à la Passe VX3).
- Le module d'essai qui importait `FX_EXPOSURE` ouvrait un second chemin vers `src/arena/fx/` (`tests/combat-fx.test.mjs`) : l'exposition lui est passée en paramètre.

### Reste — [?]
- Son avis. S'il l'accepte : le coup lourd dans le jeu par défaut (avec moins d'éclats sous le mouvement réduit), puis la carte recommandait de l'étendre aux autres coups.
- L'étoile du relâchement de la charge de Ren (recette `release`) reste lumineuse à côté du nouveau coup : non touchée.
- Non vérifié : un vrai écran et une vraie partie (captures et film seulement), la résolution 1440p.

**Pensée** : à la taille du jeu, une petite masse ne se lit pas comme une matière ; l'aplat cerné d'encre gagne sur ce qui a une silhouette de plusieurs dizaines de pixels.

## Passe VX7 — Le coup lourd à l'encre dans le jeu (2026-12-07)

Sa réponse, mot pour mot, à « Le coup lourd en aplats avec trait d'encre te convient-il en mouvement ? » : « Oui, adopte-le ».

### Fait — [OK]
- Le coup lourd des deux camps (`heavy`, `m_heavy`, et toute action lourde sans recette à elle) est dessiné en aplats avec trait d'encre dans le jeu par défaut. Le shader est `src/arena/fx/inkBlow.ts`, joué par `FxEngine.ink` (étape de recette `ink`) à la place du croissant, de l'étoile et des étincelles ; l'anneau, la lumière, l'éclair, l'avancée de caméra, la secousse, la marque au sol et la fumée ne changent pas. Sous le mouvement réduit du jeu, 2 losanges au lieu de 5 et 3 aiguilles au lieu de 6. L'essai `?fxtrial=encre` et `src/lab/inkBlow.ts` sont retirés ; le banc dessine le même shader.
- En duel (`foe=tobin&duelseed=4`), le jeu par défaut est identique au pixel (écart 0) aux images du film qu'il a vu : Ren et Tobin de nuit, Ren à midi, six instants chacun (18 images). Aucun programme compilé au premier coup (36 avant, 36 après les deux coups). Banc : 41 moments, noir pur 0,00 %, blanc 1,87 % au plus. Mouvement réduit capturé. Typecheck, build, `art:validate` verts ; tests 1018 sur 1018 (avec la copie temporaire de `three` pour `arena-day`, retirée).
- Coût (780M, 1920 × 1080, 3 tours sans contention, un coup lourd toutes les 480 ms sans arrêt) : arène seule 8,79 ms, avec les coups 8,98 ms, nuit B 8,81 ms. Ce pire cas dépasse la nuit B de ce tour de 0,17 ms ; un duel n'envoie un coup lourd que toutes les quelques secondes. À la Passe VX6, dans un même tour, le même cas coûtait moins que le coup d'avant (8,93 contre 9,00).

### Ce qui avait trompé — [KO]
- Correction de la Passe VX6 : les trois planches fixes envoyées avec le film dataient d'avant la dernière retouche du shader (7 losanges et 8 aiguilles au lieu de 5 et 6, étoile d'impact 40 ms plus longue, arc 10 % de la demi-largeur plus en arrière, 0,72 s au lieu de 0,48). Le film, lui, montrait la version enregistrée. Vu en comparant le jeu à ces planches (0,5 à 2 % des pixels différents) ; une planche juste lui a été envoyée.

### Reste — [?]
- Son avis sur l'extension aux autres coups (la carte VX-3 la recommandait) : posée, non faite.
- Non vérifié : un vrai écran et une vraie partie, la résolution 1440p.

**Pensée** : après une dernière retouche, refaire TOUTES les images à envoyer ; la référence d'une adoption est ce que l'opérateur a vu.

## Passe VX8 — Les croissants des autres coups à l'encre : l'essai, puis sa remarque (2026-12-07)

Sa réponse, mot pour mot, à « J'étends le style aplats et encre aux autres coups ? » : « Oui, un essai ». Puis, pendant la fabrication, mot pour mot : « pouvons nous proposer des styles de vfx differents car ils se ressemblent trop surtout les attaques impact ». Rien n'est entré dans le jeu par défaut.

### Fait — [OK]
- Essai DEV `?fxtrial=encre` (`src/arena/fx/inkCut.ts`, branché par `combatFx.ts` sous `import.meta.env.DEV` seulement, absent du build de production, vérifié dans `dist/` ; banc `art-lab/vfx/taillade.mjs`, le même shader) : tous les croissants des recettes en trois aplats cernés d'encre ; le coup simple perd aussi son étoile et ses étincelles carrées pour une petite étoile dessinée, deux losanges et trois aiguilles (un et une sous le mouvement réduit). Le jeu sans l'essai est identique au pixel aux images d'avant (20 images, écart maximal 0).

### Ce qui n'a pas tenu — [KO]
- La direction elle-même : donner le même croissant à tous les coups tranchants les rend plus semblables, à l'inverse de sa remarque. **L'essai n'est pas proposé à l'adoption.** Il reste derrière son paramètre jusqu'à sa décision sur les styles.
- En duel, le sol coupait net le bas des grands croissants (la lame s'affine maintenant en pointe au-dessus) ; l'étoile du contact finissait en traits noirs ; le filet de tête se lisait comme une croix puis comme une dague. Corrigés.
- Deux films ratés (« Execution context was destroyed ») : pendant le premier j'ai modifié le shader, pendant le second j'ai lancé le banc sur le même serveur. **Un film par serveur, rien d'autre en même temps.** Le film de cet essai n'a pas été refait, son coût GPU n'a pas été mesuré.

**Pensée** : une adoption réussie (le coup lourd) ne dit pas qu'il faut le même dessin partout : la variété se joue sur la silhouette, pas sur la finition.

## Passe VX9 — Quatre styles d'impact différents, au banc et dans l'arène (2026-12-07)

Sa demande : « pouvons nous proposer des styles de vfx differents car ils se ressemblent trop surtout les attaques impact ».

### Mesuré — [OK]
- Sur les 17 recettes d'attaque, 15 finissent par la même étoile (`star`) et la même gerbe de carrés (`burst`) ; seul le coup lourd des deux camps en sort (Passe VX7). Les 7 protections ont le même dessin (`dome`, `ring`, `motes`), les 9 soutiens aussi (`orbit`, `converge`, `glow`) : seule la couleur change.

### Fait — [OK]
- Quatre études sur le banc, rien dans le jeu, qui diffèrent par la silhouette, le sens, le rythme et la matière : `impact-choc.mjs` (retenue de 45 ms, trois arcs vers l'avant, gravats qui retombent, poussière et onde au sol ; 0,55 s), `impact-perce.mjs` (un trait qui traverse, trois anneaux vus par la tranche ; 0,34 s), `impact-dessine.mjs` (trois images d'impact sur disque pâle, puis lignes de concentration et éclat à pointes ; 0,45 s), `impact-pixel.mjs` (six images à 12 par seconde, quatre couleurs, contour d'un pixel, dans le grain des personnages ; 0,5 s).
- Montrés dans l'arène de nuit et à midi, à côté de l'impact d'aujourd'hui et du coup lourd adopté (film et planches envoyés).

### Reste — [?]
- Son choix : quels styles garder, pour quelles attaques. Rien n'est entré dans le moteur ; ni coût, ni son, ni version calme du mouvement réduit n'ont été faits pour ces études (l'impact dessiné a un disque pâle de 50 ms : une version calme sera obligatoire).
- Les protections et les soutiens, identiques entre eux, ne sont pas traités.

**Pensée** : avant de soigner un effet, compter combien d'actions partagent sa forme ; c'est la mesure de la monotonie.

## Passe VX10 — « L'éclat » : un seul style, une structure par attaque (étude, rien dans le jeu) (2026-12-07)

Sa demande, mot pour mot : « je veux une style unique mais des vfx varies car les vfx ont la meme structure pour les attaques par exemple et donc ils ne doivent pas tous se ressembler, je veux partir un systeme visual comme Tactics Wanderer : https://www.youtube.com/watch?v=muLhnZ8X4_0&list=LL&index=81 ». Sur le premier rendu : « exactement, trop autocollant on doit ameliorer cela ». Sur le second (banc et planche de nuit) : « Oui ca j'aime beaucoup ». Rien n'est entré dans le jeu : `src/` inchangé.

### Observé sur la référence — [OK]
- La bande-annonce regardée image par image dans le navigateur intégré, rien téléchargé ni repris. Une même langue (de la lumière ajoutée, cœur blanc et halo saturé, des pointes, la couleur qui change d'une image à l'autre, la forme là d'un coup puis qui s'amincit, la cible qui s'allume) et une structure par action (croissant en éventail, croissant qui voyage, rayon puis boule de feu, foudre brisée, colonne venue du ciel, fleur de glace, sceau d'incantation).

### Fait — [OK]
- Le style commun, `art-lab/vfx/eclat.mjs` : une matière de filaments (bruit étiré le long du geste), des bords effilochés, une queue qu'on traverse du regard, un cœur blanc, tout finit en pointe, la couleur glisse deux fois à éclat égal (pas de clignotement).
- Six études, une structure par attaque de Ren : `eclat-simple` (un croissant qui tombe, 0,3 s), `eclat-lourd` (un couperet qui fend le sol, 0,52 s), `eclat-taille` (une foudre brisée, 0,34 s), `eclat-fente` (une lance qui traverse, ses ondes, 0,36 s), `eclat-tourbillon` (trois lames qui tournent, devant et derrière la cible, 0,62 s), `eclat-estoc` (des pointes qui convergent, un temps tenu, puis la lance et la couronne, 0,82 s).
- Dans la scène : l'arène s'éclaire, la cible prend la couleur du coup, une part de l'effet passe derrière elle (Tourbillon, Estoc).
- Comparés à l'effet d'aujourd'hui dans l'arène, de nuit et à midi (planches et films envoyés).
- `art-lab/vfx/README.md` : la ligne de l'étude et « Ne pas faire autocollant » (ajouter de la lumière au lieu de peindre, des filaments, poser l'effet dans la scène, éteindre le halo avant le bord du carré, juger dans l'arène de nuit et à midi).

### Ce qui n'a pas tenu — [KO]
- Le premier rendu, en aplats opaques cernés de sombre : « trop autocollant ». Remplacé.
- La Fente en arête de poisson ; l'Estoc fini sur la même étoile à huit branches que les autres (ce que l'étude voulait quitter), puis sa couronne en peigne ; la foudre à bouts ronds. Redessinés.
- La cible ne s'allumait pas : `presentFighters` réécrit la teinte des combattants à chaque image (le filmage s'accroche après lui ; dans le moteur il faudra une voie propre). Un bord carré se voyait sur l'Estoc : le halo coupé par le carré de l'effet.

### Le dépôt `888wing/pixel-vfx-codex` (sa question : « que penses tu de ce repo pour ameliorer notre skill de concept VFX ») — [?]
- Lu dans le navigateur, rien importé. Un catalogue d'effets en pixel art (138 annoncés, licence MIT) avec son propre rendu en basse définition, sans lissage ni dégradé : à l'opposé du rendu qui vient de lui plaire. À reprendre dans notre méthode, avec son accord : une fiche d'idée par temps (pose, charge, forme, mouvement, impact, suite), la trajectoire dessinée avant la forme, des règles de rythme (jamais à vitesse constante, l'arrêt sur l'impact, se briser plutôt que s'éteindre) ; et de nous, un tableau de variété (geste, trajectoire, marque au contact, suite) qui refuse deux attaques pareilles. Rien de cela n'est fait.

### Reste — [?]
- Son jugement en mouvement, puis l'entrée dans le moteur : une tâche à part. Le coût GPU n'est pas mesuré (du bruit par pixel et par trait, deux plans pour deux effets) ; pas de son, pas de version calme du mouvement réduit, pas de test. Seules les six attaques de Ren : les attaques des rivaux, les 7 protections et les 9 soutiens restent. Le coup simple est discret ; l'allumage de la cible est fort à midi sur le coup lourd et l'Estoc. Si ce style est adopté, le coup lourd à l'encre (VX7) serait à remplacer pour qu'il n'y en ait qu'un. Les quatre styles de la Passe VX9 ne sont plus proposés.

**Pensée** : « un style » est une affaire de matière et de lumière, « varié » une affaire de geste et de trajectoire : les deux se décident séparément.

## Passe VX11 — « L'éclat » dans le jeu (2026-12-07)

À la question « Je construis ces six effets dans le jeu ? », sa réponse, mot pour mot : « Oui, construis-les ».

### Fait — [OK]
- Dans le jeu par défaut, huit recettes sont « L'éclat » : les coups simples des deux camps (`light`, `m_slash` : le croissant), les coups lourds des deux camps (`heavy`, `m_heavy` : le couperet qui fend le sol), Taille éclair, Fente, Tourbillon et Estoc. Ren est en ambre, les coups simples et lourds d'un rival en rouge de forge. Une action sans recette à elle prend toujours le coup simple ou lourd de son camp ; les compétences qui empruntaient l'effet d'une des quatre le portent donc aussi (Coup de grâce et Dernier sursaut : l'Estoc ; Coup au poignet et Dans la foulée : la Taille éclair ; Choc du rempart et Premier sang : la Fente).
- Les formes et le style vivent dans `src/arena/fx/eclatShapes.ts`, que le jeu et le banc (`art-lab/vfx/eclat-*.mjs`) lisent tous deux ; la matière dans `eclat.ts` ; l'étape de recette `eclat` remplace `ink`. À côté du dessin il ne reste que la lumière sur l'arène, la secousse et l'avancée de caméra : plus d'étoile, d'étincelles, d'anneau ni d'éclair sur l'écran. La cible prend la couleur du coup par une voie du moteur (`CombatFx.tint`, multipliée dans `presentFighters`). Deux plans pour le Tourbillon et l'Estoc, dont un derrière la cible.
- Sous le mouvement réduit du jeu : moins d'échardes et de filets, la foudre ne tressaute plus, un seul allumage de la cible, plus doux.
- Le coup lourd à l'encre (VX7) et l'essai `fxtrial=encre` sont retirés du jeu ; leurs shaders restent pour le banc dans `art-lab/vfx/ink/`.
- Vérifié : captures en jeu de nuit, à midi et en mouvement réduit (identiques au pixel d'une capture à l'autre) ; `tools/auto-arena-proof.mjs` sans échec (duels entiers, cinématiques, résultat égal à celui de Node) ; un film de 22 s d'un duel (`foe=marek&duelseed=1`), l'ultime à 45,69 s avec le nouvel Estoc ; le banc dessine toujours les formes. Typecheck, build, `art:validate` verts ; tests 1021 sur 1021 (avec la copie temporaire de `three` pour `arena-day`, retirée).

### Mesuré — [OK]
- Coût graphique (780M, 1920 × 1080, MSAA 4, 3 tours sans contention, tous dans le même passage) : nuit B 8,90 ms ; arène au repos 8,15. Les six attaques en boucle, une toutes les 250 ms : 9,15 avant, **8,49 après**. Estocs serrés, un toutes les 200 ms : 9,84 avant, **8,84 après**. Le nouveau dessin coûte moins que l'ancien et passe sous la nuit B.
- Chargement de l'arène (jusqu'à la troisième image, 1920 × 1080, serveur de développement, essais alternés avec `main` figé) : la toute première fois, sans cache de programmes, **+0,5 s** (médianes 5,15 → 5,66 s sur 9 essais, très dispersés : 4,8 à 6,1 s) ; ensuite, avec le cache du navigateur, **+0,1 s** (4,28 → 4,39 s sur 7).

### Ce qui n'a pas tenu — [KO]
- La première version écrivait le bruit des filaments dans chaque trait de chaque programme : le chargement prenait 0,9 s de plus la première fois et 0,7 s ensuite. Deux remèdes essayés sans effet : empêcher le déroulement des boucles (pire : 6,7 s de compilation contre 4,6), `#pragma optimize(off)` (rien). Remède retenu : le bruit lu dans une image de 256 × 256 fabriquée par le code (`noiseTexture`), soit 4,6 s → 1,9 à 3,0 s de compilation pour les six programmes mesurés un à un (deux relevés). Le dessin ne change que dans le grain des filaments (4,4 % des pixels des planches, rien autour).
- L'éclair sur l'écran de l'ancienne recette délavait l'Estoc : retiré des coups de « L'éclat ».

### Reste — [?]
- Son jugement dans une vraie partie. Les sons ne changent pas (ceux des recettes d'avant). L'Estoc éclate 0,23 s après le chiffre de dégâts (le temps de ses pointes). L'allumage de la cible est fort à midi sur le coup lourd et l'Estoc. Le coup simple est discret.
- Non fait : les attaques propres aux rivaux, les 7 protections et les 9 soutiens (leurs dessins d'avant). Non vérifié : un vrai écran, 1440p, un chargement en production.

**Pensée** : pour un effet entièrement calculé, mesurer aussi le temps de compilation, pas seulement le coût par image : une petite fonction recopiée dans chaque trait se paie au chargement.

## Passe VX12 — Trois sorts à l'essai : feu, maléfice, givre (étude, rien dans le jeu) (2026-12-08)

Sa demande, mot pour mot : « ok et pour le reste... qu'en est il des attaques pour des boules de feu et sort magique pouvant bruler et tout bref on est trop restreint et donc on optimise pas notre affichage vfx comme nos references voulues ». Il a demandé « pause » en cours de route, puis « on peut reprendre ». `src/` inchangé.

### Ce que le jeu montre aujourd'hui (lu dans le code, vu en captures) — [OK]
- Aucune compétence de feu ni de tir : chaque compétence offensive est un coup au corps à corps.
- Les trois sorts néfastes dessinent sur **celui qui les lance** : `q_dust` et `q_palsy` empruntent `k_feint` (deux entailles dorées sur Ren), `q_hex` emprunte `k_focus` (un bonus sur soi) ; `combatFx` joue ces recettes sur le lanceur. Un défaut, non corrigé (étude seule).
- Les états néfastes ont tous la forme d'un bonus, seule la couleur change (brûlure, aveuglement, saignement, malédiction, paralysie) ; le poison, celle d'un affaiblissement. Le visuel d'un état joue une fois à la pose : rien ne dure.
- Le moteur lance un effet à l'instant du contact : pas de projectile pendant la charge, rien qui reste sur un combattant.

### Fait — [OK]
- Trois études, un même style, trois trajets : `sort-feu.mjs` « Boule de braise » (2,2 s : un sceau sous le lanceur, des braises qui spiralent, la boule traverse l'air, éclate, la cible brûle) ; `sort-malefice.mjs` « Maléfice », pour le sort du jeu (1,9 s : une ombre rampe, un sceau à sept branches sous la cible, des chaînes montent, un œil s'ouvre au-dessus puis se ferme d'un coup, la marque reste) ; `sort-givre.mjs` « Gerbe de givre » (1,9 s : la fêlure court au sol, huit cristaux surgissent autour de la cible puis volent en éclats). Socle commun : `magie.mjs`.
- L'outil `tools/vfx-lab.mjs` : `STAGE.depth` (un second plan derrière les combattants) et `react(t)` (deux lumières de l'arène, une teinte par combattant) ; dits dans `art-lab/vfx/README.md` et l'en-tête de `lib.mjs`.
- Planches et films dans l'arène, de nuit et à midi, envoyés avec la planche de ce que le jeu montre aujourd'hui. Sur 41 instants : noir pur 0 % ; blanc écrêté au plus 0,25 % (feu), 0,01 % (maléfice), 0,18 % (givre). Le violet du maléfice reste violet à travers l'étalonnage de nuit.
- Vérifié : typecheck, tests 1021 sur 1021 (avec la copie temporaire de `three` pour `arena-day`, retirée), build, `art:validate`.

### Ce qui n'a pas tenu — [KO]
- Feu : une première explosion petite et délavée, la brûlure en deux piliers ; des braises en « grains de riz » (aplats sans halo) ; un bord droit dans l'éclatement (la tête de la traînée coupée net).
- Maléfice : à midi l'éclat final en baguettes toutes pareilles et un long trait en travers de la tête ; des coins sombres dans le halo des anneaux (une brèche à un seul bord net coupait le halo) ; les griffes de l'ombre coupées par leur case. Tous redessinés ou corrigés.
- Une capture a échoué parce qu'un module avait été retouché pendant qu'elle tournait : le serveur de développement recharge la page.

### Reste — [?]
- Son jugement en mouvement. Rien n'est dans le jeu : pas de son, pas de version calme du mouvement réduit, jugés sur un duel figé, **coût non mesuré** (un carré de 9 unités qui couvre les deux combattants ne passera pas tel quel).
- L'entrée dans le jeu se coupe en deux. Habiller le Maléfice, la Poudre, le Toucher et les états néfastes ne change que le visuel, mais le moteur doit apprendre à lancer pendant la charge et à garder une marque. Une boule de feu est une **compétence nouvelle** : une décision de gameplay, avec sa mesure au laboratoire. La Poudre, le Toucher et les états n'ont pas encore leur étude.

**Pensée** : ce qui distingue deux sorts est le trajet (par l'air, par le sol, d'au-dessus) avant la couleur.

## Passe VX13 — Les trois sorts néfastes dans le jeu, et une marque pour chaque état (2026-12-08)

Sa réponse à « Je commence par mettre les sorts néfastes existants dans le jeu ? », mot pour mot : « Oui, les néfastes » (l'autre bouton, « Boule de feu aussi », non choisi : pas de boule de feu). Visuel seul : aucune règle, aucun nombre, aucun son changé.

### Fait — [OK]
- La Poudre aveuglante, le Maléfice (l'étude de VX12) et le Toucher engourdissant partent de leur lanceur pendant la charge et prennent la cible à l'instant que dit le duel. La relecture lit les lancers à l'avance dans le script (`windowsOf`, `AutoReplay.casts()`), le dessin vient à chaque image de l'heure du duel (`src/arena/fx/spells.ts`) : ×2, pause, « Passer » et moment visé restent justes ; une charge trop courte accélère le trajet, pas la suite.
- Une marque sur le combattant tant que dure chacun des six états, quelle que soit son origine (`AutoReplay.marks()`) ; un état renouvelé ne la fait pas recommencer.
- Les formes et les nombres dans `src/arena/fx/spellShapes.ts`, que le banc lit (`sort-poudre`, `sort-malefice`, `sort-toucher`, `marques`) ; de petits carrés par phase, deux lumières du `LightRig`, `maskSafeBlending`, `LAYER_NOREFLECT`, bruit lu d'une image, programmes dessinés une fois au chargement ; moins de grains et aucune secousse de couleur sous le mouvement réduit.
- Le défaut vu en VX12 corrigé : plus rien ne joue sur le lanceur à l'instant du contact (ni la recette empruntée, ni l'éclat du « lâcher » de la charge, ni l'éclair sur son corps) ; l'état d'un sort ne joue plus la recette d'un bonus. Les états posés par une **arme** gardent leur recette empruntée, en plus de la marque.
- Les dessins de la Poudre et du Toucher, et les marques, sont **neufs** : films de la Poudre et du Toucher envoyés pendant la tâche, celui des marques à la fin.

### Ce qui n'a pas tenu — [KO]
- Poudre : le jet en « bâtonnets » dorés, le nuage en « pop-corn » (des boules fondues), des grains en rangées, une tache plate aux pieds, l'éclat qui blanchissait l'adversaire. Refaits.
- Toucher : la main au contour égal faisait « icône » ; l'impact délavait la cible. Repris.
- Marques : la cécité, la paralysie et le saignement presque invisibles, surtout à midi. Renforcés (un fond sombre sous la lumière).
- Vu seulement dans le vrai duel : l'étoile et l'anneau dorés sur Ren au contact (l'événement `chargeRelease`). Le banc ne montre jamais ce que le jeu ajoute.
- Saignement : la plaie en trait plein faisait une étiquette rouge sur Ren, puis les gouttes s'entassaient en tache (vu dans le vrai duel). Refait : entaille fine et déchirée, gouttes minces et décalées.
- Les quatre programmes préparés d'un bloc allongeaient le chargement de **chaque** duel de 1,8 s, même sans aucun de ces sorts (le Maléfice à lui seul). Corrigé : un programme par fenêtre de sort (les couches qu'elle ne dessine pas ne sont pas compilées) et par état ; seuls les sorts que l'un des combattants porte sont préparés.
- Une fois découpée, la sortie anticipée de `seal()` à 1,9 rayon dessinait un ovale en pointillés d'un pixel sous Direct3D (vu en comparant les images avant et après). Retirée.
- Une capture a de nouveau échoué parce que `src/` avait été retouché pendant qu'elle tournait.

### Preuves
- Vrai duel, nuit et midi, les trois sorts contre Marek (graine 1337 : Maléfice de 0,56 à 4,23 s, Poudre 4,23 → 7,47, Toucher 7,47 → 10,71) et marques sur Ren (saignement de Vessa, poison de Cassius) : aucune erreur de page. Au banc : noir pur 0,00 % partout, blanc au plus 0,12 % (Poudre), 0,04 % (Toucher), 0,01 % (Maléfice, marques).
- `tests/spells.test.mjs` (8), typecheck, 1029 tests sur 1029 (`arena-day` avec une copie temporaire de `three`), `art:validate` (75 manifestes, 131 sources, 23 sons, 0 erreur), build.
- Coût graphique (780M, 1920 × 1080, MSAA 4, 3 tours sans contention) : nuit B 8,70 ms ; duel au contact du Maléfice 8,86 (8,64 sans les sorts), au contact du Toucher avec deux marques 8,85 (8,62) ; marques seules, passage à part, 8,62 (8,53) contre 8,75 pour la nuit B. **Pendant un sort (1,6 à 1,9 s) le duel dépasse donc la nuit B de 0,16 ms (2 %)** ; avec les seules marques il est dessous. Deux passages refaits après la découpe, trop bruités (la nuit B de 8,8 à 10,0 ms) pour trancher à 0,1 ms.
- Chargement de l'arène (profil neuf, 4 mesures chacun) : sans les sorts 3,24 s ; programmes d'un seul bloc 5,04 s ; découpés 3,52 s avec les trois sorts, **3,23 s avec le kit de départ**. Aucun programme compilé pendant 14 s de duel. La découpe ne change pas l'image : marques sur Ren égales au pixel, images des trois sorts différentes seulement par les textes flottants et l'écran de chargement qui s'efface.

### Reste — [?]
- Son jugement en mouvement et en jeu ; une vraie manette et le son à l'oreille non essayés. Les trois sorts n'ont pas de son à eux : ils gardent ceux qu'ils empruntaient, joués au contact (rien pendant le trajet).
- La boule de feu et la gerbe de givre restent des études : aucune compétence ne les appelle.

**Pensée** : un effet qui part avant l'instant des règles oblige à retirer tout ce que le jeu accrochait à cet instant ; la liste ne se trouve qu'en regardant le duel.

## Passe VX14 — Les sept protections : un essai avant / après (étude, rien dans le jeu) (2026-12-08)

Sa demande, mot pour mot : « suite » ; pris le point suivant de 00k, les protections (carte VX-2 de sa fiche : « Un essai avant / après » d'un bouclier à hexagones). Rien dans `src/`.

### Fait — [OK]
- Aujourd'hui les sept (Rempart, Peau de fer, Garde de riposte, Arc-boutement, Égide, Porte de Fer, Peau d'ours) jouent **le même dessin**, seule la couleur change : un grand dôme qui cache le combattant.
- Une structure chacune, dans le rendu de « L'éclat » (`art-lab/vfx/gardes.mjs` et `garde-<nom>.mjs`) : un bouclier à hexagones qui s'allume de bas en haut ; le corps qui vire à l'acier sous des lames d'armure ; un croissant devant, sa pointe qui attend ; deux chevrons vers l'adversaire et le sol qui se fend ; un soleil dans le dos et une couronne ; une herse qui tombe ; une fourrure hérissée.
- Planches du banc lues une à une : noir pur 0,00 % partout, blanc au plus 1,53 % (Égide), 0,01 % (Peau d'ours). Dans l'arène nuit et midi, à côté du dessin d'aujourd'hui, en images et en film.

### Ce qui n'a pas tenu — [KO]
- Rempart : trop petit et trop fin dans l'arène. Agrandi, traits épaissis.
- Peau de fer : des plaques pleines (des galets, de la glace), puis des arêtes en équerre (des éclairs). Troisième dessin : des bandes courbes et la teinte.
- Arc-boutement : poteau et étais, des bâtons confondus avec l'épée. Égide : des rayons verticaux, la herse en moins net. Porte de Fer : trop basse. Peau d'ours : presque invisible sans un fond sombre.
- Deux fois une capture noire (Porte, Peau de fer à 196 ms) : rien à 141 instants ni en 5 reprises ; une synchro de la carte graphique avant chaque capture, aucune depuis. La cause (une capture avant le premier dessin d'un programme neuf) reste une hypothèse.

### Reste — [?]
- **Les deux plus faibles** : la Peau de fer (la teinte se voit à peine à midi, les bandes font des cerceaux) et la Peau d'ours (une crinière modeste).
- Son jugement en mouvement avant toute entrée dans le jeu. Alors seulement : ce qu'on voit **pendant** que la protection tient (13 à 20 s ; l'essai dure 1,4 s et ne montre que sa pose), les gardes des rivaux sur leurs propres combattants (essayées sur Marek), le coût graphique (non mesuré), le son, les deux emprunteuses (Pas de côté, Garde d'épines : VX-4).

**Pensée** : autour d'un corps, ce qui se lit a une silhouette que le combattant n'a pas (herse, soleil, chevrons) ; ce qui se pose sur lui disparaît dans son dessin.

## Passe VX15 — Les effets offensifs au premier plan (2026-12-08)

Sa remarque pendant VX14, mot pour mot : « cela semble bien mais je remarque que les vfx peuvent aussi mamquer de visibilite et se trouver derriere les combattants alors que je pense qu'ils devraient rester au premier plan sur les vfx offensifs ».

### Fait, dans le jeu — [OK]
- Une règle : **ce qui frappe se dessine devant les combattants** (`strikes`, `fxRecipes.ts` ; `FxEngine.over`). Ce qui est posé sur celui qui reçoit, au contact des lames, ou lancé vers lui : étoiles, entailles, étincelles, traits, colonnes, ondes en l'air, garde, rupture, K.O.
- Les calques placés **exprès** derrière les corps passent devant : le Tourbillon (côté lointain atténué), la couronne de l'Estoc, le nuage de la Poudre, les chaînes du Maléfice.
- Gardent leur profondeur : ce qui est couché au sol (fissures, ondes, sceau du Maléfice) et la poussière. Ce qu'un combattant pose sur lui-même (garde, soutien, charge) tourne toujours autour de lui.
- Mesuré avant (`avec` et `sans` test de profondeur, les mêmes images) : les coups sans calque arrière perdaient peu, 5 % des pixels changés au plus (ce compte inclut la lumière des effets). L'écart visible est surtout l'Estoc, le Tourbillon et les deux sorts.

### Ce qui n'a pas tenu — [KO]
- La couronne de l'Estoc telle quelle devant la cible la noyait. Dents affinées (0,092 → 0,060) et à 0,68 : le visage et l'épée se voient.
- `page.screenshot` sur une page dont la boucle est tenue : 1,3 s par image (les films de VX14 auraient pris 50 minutes, arrêtés). Lire le canevas du jeu dans la tâche qui l'a dessiné : 12 s pour toutes les photos.
- La première recette jouée sur une page tenue ne fait rien tant que l'arène n'a pas dessiné une fois (le Tourbillon manquait à mes premières photos).

### Preuves
- Avant (copie figée de `06d4c33`) / après, nuit et midi, en images et en films, lus ; aucune erreur de page, aucune image noire.
- Trois duels de l'arène joués jusqu'au bout (deux de nuit, un à midi ; 1 à 3 cinématiques ; les sorts néfastes dans la trousse de deux) : aucune erreur de page.
- `tests/combat-fx.test.mjs` et `tests/spells.test.mjs` (la règle, recette par recette), typecheck, la suite entière (1031 sur 1031), `art:validate`, build.

### Reste — [?]
- Son jugement en mouvement et en jeu. « Manquer de visibilité » : seule la profondeur est traitée ; un effet qu'il trouve encore trop pâle est à nommer.
- Le coût graphique n'est pas remesuré (moins de carrés pour deux sorts, le Tourbillon et l'Estoc ; les étincelles levées peuvent ombrer quelques pixels de plus).
- Les charges d'attaque tournent encore autour de leur lanceur (à moitié derrière) : à sa demande, elles passeraient devant aussi.

## Passe VX16 — Les sept protections dans le jeu (2026-12-08)

Sa demande, mot pour mot : « Oui, mets-les » (les sept essais de la Passe VX14).

### Fait, dans le jeu — [OK]
- Chaque protection a son dessin : Rempart (bouclier à hexagones, et le Pas de côté qui l'emprunte), Peau de fer (le corps vire à l'acier sous des lames ; et la Garde d'épines), Garde de riposte, Arc-boutement, Égide, Porte de Fer, Peau d'ours. Les formes dans `src/arena/fx/guardShapes.ts` (le banc les lit), la mise en jeu dans `guards.ts` : deux carrés (devant le corps, et derrière lui qui le cache), une lumière de l'arène par combattant, la teinte de la Peau de fer ; rien dans une cinématique ni après le K.O. ; plus doux en mouvement réduit.
- **La garde suit le corps, pas la place de l'acteur** : une image peut tenir le corps jusqu'à 0,7 m derrière elle (la hache de Rhosk tenue devant). `CombatSheets.behind` (la colonne médiane entre genoux et épaules), `bodyBehind` dans l'arène.
- **Les halos qui la délavaient attendent** : à l'instant d'une garde, l'éclat du « lâcher » et l'étoile / la lueur / la colonne de la charge suivante ne sont pas joués (`haloless`, environ 1 s). C'est un changement de la charge, à lui dire.
- **La Peau d'ours agrandie** : essayée sur Marek en VX14, elle disparaissait derrière Rhosk, le seul qui la porte.

### Ce qui n'a pas tenu — [KO]
- Telles quelles, les sept programmes allongeaient le chargement : +0,6 s sur un duel ordinaire (3,3 → 3,9 s), +1,6 s avec trois protections chez Ren (3,2 → 4,9 s). La compilation de chacun : 0,5 à 1,35 s.
- Premier remède, noter les traits dans un tableau et les tracer en une boucle : compilation 0,27 à 0,67 s, chargement rendu, mais **6,5 ms de plus par image** avec deux gardes à l'écran (9,0 → 15,5 ms). Abandonné.
- Remède gardé : chaque trait répété écrit une seule fois, dans une boucle à borne uniforme, sans tableau écrit. Compilation 0,3 à 0,64 s ; aux mêmes instants, les images sont les mêmes (les mèches de la Peau d'ours, tirées au hasard à l'image et non plus à la compilation, changent de longueur).

### Mesures et preuves
- Coût, 1920 × 1080, Radeon 780M, 3 tours sans concurrence, deux gardes à l'écran en continu : 9,04 ms contre 8,94 sur la copie figée de `dac22dd`. Sous la nuit B.
- Chargement (navigateur neuf à chaque fois, 5 tours) : 3,62 s contre 3,27 en duel ordinaire, 3,54 contre 3,19 au pire : **+0,35 s**.
- Cinq duels joués jusqu'au bout (deux en mouvement réduit, un à midi, les deux emprunteuses) : aucune erreur de page, aucun programme compilé en cours de duel.
- Les sept lues en duel réel, de nuit et à midi ; film avant / après. `tests/guards.test.mjs` (10), la suite entière (1041 sur 1041), typecheck, build, `art:validate`.

### Reste — [?]
- Son jugement en jeu.
- **Rien ne montre qu'une protection tient** (13 à 20 s) : le dessin dit sa pose (1,4 s). Un essai à lui montrer.
- La Peau de fer reste la plus faible à midi (la teinte se voit peu, les bandes font des cerceaux).
- Les coups et les marques d'état restent centrés sur la place de l'acteur, pas sur le corps.
- Les protections gardent les sons qu'elles empruntaient.

**Pensée** : une compilation et une image se paient séparément, et le remède de l'une peut ruiner l'autre : mesurer les deux après chaque retouche d'un shader. Un effet posé sur un corps se juge sur le corps qui le portera.

## Passe VX17 — Ce qu'on voit pendant qu'une protection tient : l'essai (étude, rien dans le jeu) (2026-12-08)

Sa demande, mot pour mot : « Oui, un essai » (à la question posée après VX16). Rien dans `src/`.

### Mesuré avant de dessiner
- Cinq protections de Ren contre les sept rivaux, six graines chacune, l'ordinateur : une protection tient 13 à 21 s (Garde de riposte 3 s, Pas de côté 6 s), encaisse 3 à 8 coups, finit presque toujours par le temps ; un combattant en porte une 27 à 32 % du duel (74 à 77 % pressées dès que prêtes, NK-25). La marque reste donc sous les yeux : petite, rien sur le visage, et vivante surtout au coup.

### Fait — [OK]
- Une règle pour les sept : un reste de la pose au sol et sur le corps ; au coup encaissé la structure revient un instant ; clignotement dans les deux dernières secondes (30 % de la durée pour les brèves) ; chute en 0,35 s. Rempart : le bord d'hexagones qui reçoit ; Peau de fer : la teinte d'acier, un reflet, un cercle clouté ; Garde de riposte : la lame mince, sa pointe qui bat ; Arc-boutement : un chevron et les fentes en braises ; Égide : la couronne ; Porte de Fer : les pointes plantées ; Peau d'ours : la crête de mèches.
- `art-lab/vfx/tenue.mjs` (les dessins), `tenue-<nom>.mjs` (le banc, six secondes écrites), `tenue-duel.mjs` : posée dans un VRAI duel de l'arène sans rien changer au jeu (elle lit la protection de chacun et les coups reçus par `onDuelEvents`).
- Deux variantes montrées : A au sol et sur le corps (proposée), B au sol seul (Peau d'ours, Porte de Fer et Égide y disparaissent presque).

### Ce qui n'a pas tenu — [KO]
- La Peau de fer : des lames restées sur le corps flottaient au-dessus de Ren accroupi (hauteurs fixes) ; remplacées pendant la tenue par le cercle clouté, les lames ne revenant qu'au coup. Le reflet abaissé pour la même raison.
- La couronne de l'Égide se confondait à midi avec la coiffe d'Ilse (montée, posée sur un fond sombre) ; les cercles au sol disparaissaient à midi (même fond sombre).
- Une retouche de `tenue.mjs` pendant que le film se capturait a rechargé la page et l'a fait échouer (la règle du README, § 9, oubliée).

### Preuves
- Les sept lues en duel réel de l'arène (tenue, coup encaissé, alerte, chute), de nuit et à midi ; film de trois duels (64 s, six des sept) : aucune erreur de page.
- Banc (41 instants, les sept modules) : noir pur 0,00 % partout, blanc 0,56 % au plus.
- Coût, 1920 × 1080, Radeon 780M, deux marques tenues en continu, 5 tours : écart par tour de −0,3 à +2,2 ms (médiane +0,9), la mesure troublée par un autre processus et la dérive de la carte ; la passe de scène +0,1 à +0,9 ms. Quatre carrés dessinés de plus. **Le chargement n'est pas mesuré.**

### Reste — [?]
- Son jugement en mouvement (A, B ou autre chose) avant toute entrée dans le jeu. À l'intégration : le temps de chargement (un programme de plus par protection apportée, à mesurer), le coût par image sur d'autres paires, le mouvement réduit en jeu, les cinématiques (rien ne doit s'y voir), une protection arrachée par « Désarmement » tombe aujourd'hui comme une protection finie (pas de dessin à part), le son.
- La Peau de fer reste la plus faible sur le corps à midi.

**Pensée** : une marque qui reste quinze secondes se juge pendant que le combat bouge : ce qui est posé à hauteur fixe se trahit dès que le corps s'accroupit.

## Passe VX18 — La tenue des protections dans le jeu (2026-12-08)

Sa réponse à « A, au sol et sur le corps, ou B, au sol seul ? », mot pour mot : « Mets A ».

### Construit — [OK]
- `src/arena/fx/holdShapes.ts` : les sept dessins tenus de l'essai VX17 (A seul, l'interrupteur de la variante retiré), leurs horloges et la teinte d'acier ; le banc (`art-lab/vfx/tenue*.mjs`) les lit, `tenue-duel.mjs` est retiré.
- La relecture (`autoView.ts`, `wards()`) dit ce que chacun tient : depuis quand, jusqu'à quand, le dernier coup encaissé (le `fx` des lignes du duel, la parade, un coup esquivé sous le Pas de côté), sa fin (temps écoulé ou Désarmement).
- `guards.ts` : la tenue prend le relais de sa pose sur l'horloge de la pose (donc aussi à ×2), puis se lit sur l'horloge du duel ; une lumière par combattant, partagée avec la pose ; rien dans une cinématique ni après la fin ; seules les protections apportées préparées au chargement.
- Chaque tenue a son rectangle du carré de la garde au lieu du carré entier.
- Corrigé au passage : un `pow` d'une base négative dans le Rempart tenu (l'essai le portait), qu'un seul pixel non défini aurait pu noircir l'image par le halo.

### Preuves
- Duels réels de l'arène, de nuit et à midi : les sept (tenue, coup encaissé, clignotement, chute ; Arc-boutement : tenue et coup seulement), aucune erreur de page.
- Les rectangles : la tenue seule sur noir, rectangle contre carré entier, jusqu'à six moments par garde : égaux, hors quelques pixels isolés qu'on retrouve entre deux carrés entiers (arrondis aux bords des alvéoles) ; témoin d'un rectangle trop petit : des milliers de pixels. La Peau d'ours élargie deux fois (un halo coupé de 5 niveaux).
- ×1 et ×2 : la tenue arrive quand la pose s'en va ; « Passer » ne laisse rien.
- Chargement (navigateurs à froid, 5 tours, contre `c4a7093`) : trois protections de Ren contre Rhosk 3562 → 3576 ms, duel de base 3642 → 3656 ms (+14 ms, dans le bruit) ; 4 et 2 programmes de plus.
- Coût, 1920 × 1080, Radeon 780M, deux protections tenues en continu, 5 tours sans autre usage de la carte : Rempart + Peau d'ours 9,31 → 9,28 ms, Peau de fer + Égide 8,96 → 9,10 ms. Quatre carrés dessinés et deux lumières de plus.
- `tests/guards.test.mjs` (19, dont `wards()` à chaque pas contre un oracle écrit du seul script, contre les sept rivaux) ; typecheck, 1050 / 1050, build, art:validate.

### Un piège — [OK]
- Après la retouche d'un module, le serveur de développement en donne au jeu une autre copie (`?t=`) qu'à la page qui l'importe par son adresse nue : la comparaison des rectangles disait « 0 pixel » à tort. Redémarrer le serveur, et garder un témoin qui doit différer.

### Pas vu à l'image — [?]
- Le mouvement réduit, une protection arrachée par « Désarmement » (elle tombe comme une protection finie, sans dessin à part) et le Pas de côté : prouvés par les tests, pas regardés. Aucun son pour la tenue ni pour le coup qu'elle encaisse.

**Pensée** : lire ce qui dure dans l'état du duel, plutôt que le lancer sur un événement, le rend juste à ×2, à la pause et après « Passer » sans rien ajouter.

