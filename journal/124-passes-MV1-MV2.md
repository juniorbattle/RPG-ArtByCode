# Journal de bord — archive : passes MV1, MV2 (2026-11-26)

> Déplacées mot pour mot de `JOURNAL.md` le 2026-12-03 (Passe RT1) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe MV1 — Les déplacements : mesure du héros et des passants, la fiche publiée (2026-11-26)

### Demande
- Demande de l'opérateur, mot pour mot : « la derniere chose que je veux faire est l'amelioration des deplacements du joueur heros... je trouve qu'il se deplace trop lentement surtout qu'il a une animation " courir " , il faut ameliorer cela et rendre tout cela plus fluide ... puis concernant les pnjs qui se deplace je remarque encore des deplacements avec une pose du corps de travers encore mais je pense que les pnjs ne devraient pas etablir de longue marche mais plutot se deplacer en marquant plus d'arrets meme si ils reprennent par la suite leur marche... comprends tu ? ». Séance lancée par la séance qui coordonne, depuis `main` `1fa07c2`, aucune image nouvelle, aucune décision A3 ni contrat touchés.
- Lecture du journal : l'index, « À reprendre », « Principes à garder » et les passes d'orientation et de vitesse (H6, F1 à F3, K9, K10, MD1) ; les passes récentes (CL1 à SB11) ne touchent pas la marche, lues seulement par leur titre.

### Mesures — [OK] (deux outils nouveaux, pas fixes de 1/60 s, graine 1842, 1280 × 720, `Math.random` semé, boucle de la page jamais lancée)
- `tools/hero-motion.mjs` : un script de touches tenues (ou du stick) ; à chaque pas la vitesse au sol, la vitesse au sol en largeurs d'écran visibles par seconde le long de la droite de la caméra, le débit des images du cycle, le plus grand saut de la position du héros à l'écran entre deux pas.
- `tools/npc-walk.mjs` : chaque passant qui marche (quai : `__app`, places : `__plaza`) suivi 120 s : la part du temps en marche, la longueur et la durée d'un trajet et d'un arrêt, la part des pas dont la vue est de travers (une vue de face ou de dos qui traverse l'écran à plus de 35° de la verticale ; un profil qui avance à moins de 55°, le trois-quarts de face accepté en F3 compté à part), le patinage du pied d'appui (le sol que le cycle dessine à l'horloge joué contre le sol parcouru).
- `tools/art-lab/stride.mjs` réparé (il plantait sur les feuilles de combat, `tag "ready-side"`) : elles sont écartées de sa liste.
- **Le héros** : au quai (la ville et « Explore ») **3,73 m/s** à la marche, **4,48** avec Maj (×1,2), les jambes à 11,25 puis 15 images par seconde (l'horloge ×1,5, bornée à 2) ; sur les **trois places 2,22 m/s** (le `walkSpeed` du cycle, 2,22 m/s à l'échelle 1, sans l'horloge ni le coefficient du quai) et 2,66 avec Maj, **les jambes à 7,5 images par seconde**. Les places sont donc 40 % plus lentes que le quai. À l'écran, le long de la droite de la caméra : places 0,10 à 0,112 largeur visible par seconde (festival 0,086, parvis très peu en profondeur : 0,004 à 0,012), quai 0,109 à 0,135. Le départ et l'arrêt sont **instantanés** (0 pas de montée, 0 pas de descente : la vitesse est celle de la touche). Une enjambée dessinée de 14 texels est fixe : aller plus vite, c'est jouer les jambes plus vite.
- **La caméra des places** : `PlazaApp.applyCamera` glisse la pose vers la pose voulue de `k = dt × 3` par pas (une exponentielle) : **la vitesse du glissement est maximale au premier pas**. Un changement de cadrage fait donc démarrer la caméra à pleine vitesse (le lacet de la place de la halle passe de −12° à −34° à 1,1° par pas, 66°/s dès le premier) ; le héros saute à l'écran de **32 px en un pas** à la frontière « halle → place » (13 px en entrant dans la halle, 3 à 4,5 px aux autres frontières des places ; le quai 4,5 px à A → B). Une règle de l'opérateur (6 bis : « des mouvements de caméra qui entrent et sortent en douceur ») le demande.
- **Les passants** (120 s, 7 à 14 marcheurs) :

| | quai | « Explore » midi | parvis | lices | place de la halle |
|---|---|---|---|---|---|
| en marche | 75 % | 74 % | 62,5 % | 59 % | 60 % |
| trajet : médiane / le plus long | 2 m, 2,1 s / 30,7 s | 5 m, 5,4 s / 34 s | 9,4 m, 18 s / 35 s | 6 m, 12 s / 32 s | 8 m, 14,5 s / 43 s |
| arrêt : médiane | 1,5 s | 2,5 s | 8,6 s | 8,6 s | 8,6 s |
| pas montrés de travers | 0,4 % (+ 14 % de trois-quarts de face accepté) | 15,2 % (+ 20,1 %) | **44,1 %** | **69,2 %** | **46 %** |
| patinage du pied d'appui | −12 % | 0 % (12 % des pas à plus de 15 %) | **+30 %** | **+29 %** | **+29 %** |

- **La cause du corps de travers sur les places** — `PlazaApp.walk` choisit la vue d'un passant d'après les axes du sol (`Math.abs(ux) > Math.abs(uz) × 1,2 ? 'side' : uz > 0 ? 'down' : 'up'`) sans tenir compte de la caméra, alors que le quai choisit d'après le pas à l'écran (`screenFacing`, `npcfacing=34`, décisions F2 / F3). Sur les lices (lacet 52 à 64°) les deux axes du sol traversent l'écran presque à l'horizontale : 57 % des pas sont une vue de face ou de dos qui glisse en travers. **La cause du patinage** : le passant des places avance à `walkSpeed × 0,8` (0,5 à 0,57 m/s) avec l'horloge à 1, alors que son cycle dessine 0,7 à 0,8 m/s à l'échelle de la place : le pied recule de 30 % à chaque pas. Au quai l'horloge suit les pas (`walkClock`) : pied planté.
- Les trajets : un passant des places prend un point de la place, y va d'un trait (6 à 9 m, 12 à 43 s), puis s'arrête une fois (8,6 s) ; au quai il va à un point pris dans tout le quai (médiane 2 à 5 m mais jusqu'à 34 s), s'arrête 1,5 à 6,5 s. C'est la demande : « de longues marches ».

### La fiche — [OK] publiée, en attente de l'opérateur
- https://claude.ai/artifact/WCudyo5ttorfhtUatKbzhS (`briefs/fiche-deplacements-mv1.html`, MV-1 à MV-6, la base `decisions` vide à la publication) : MV-1 la vitesse de Ren (recommandé : 3,73 m/s partout), MV-2 la course (garder ×1,2), MV-3 l'élan (montée 0,12 s, arrêt 0,10 s), MV-4 la longueur d'un trajet (une halte tous les 4 m au plus), MV-5 les haltes (2 à 4 s, arrêt long 8 à 14 s, un regard de côté, environ 40 % en marche visé), MV-6 l'allure des passants des places (0,8 à 0,95 m/s, pieds plantés).
- **Sans choix de l'opérateur, dit sur la fiche** : la vue des passants des places d'après le pas à l'écran (sa règle F2 / F3, déjà décidée), l'entrée en douceur des changements de cadrage (sa règle 6 bis), l'horloge qui suit les pas ; ni image, ni règle du jeu, ni empreinte.

### Les réponses de l'opérateur — [OK] six sur six à la recommandation, aucune note (la fiche relue le 2026-11-26, aucune décision A3)
- MV-1 « A · 3,73 m/s partout, comme le quai » ; MV-2 « A · Garder ×1,2 » ; MV-3 « A · Courte : 0,12 s pour monter, 0,10 s pour s’arrêter (glisse de 20 cm) » ; MV-4 « A · Une halte au plus tous les 4 m » ; MV-5 « A · Haltes 2 à 4 s, arrêt long 8 à 14 s, un regard de côté (≈ 40 % en marche) » ; MV-6 « A · 0,8 à 0,95 m/s comme au quai, pieds plantés ».

### Construit — [OK] dans le jeu par défaut, aucune image nouvelle
- **`src/characters/motion.ts`** (pur) : `heroSpeed` (le `walkSpeed` du cycle × 1,12 × 1,5 : 3,73 m/s avec `hero-x2-v4`), `HERO_RUN` ×1,2 et `HERO_CLOCK_MAX` 2 (la course : 4,48 m/s), `walkerClock` (l'horloge d'un marcheur, sans plancher pour le héros qui monte ou descend), `stepGait` (la montée en 0,12 s, l'arrêt en 0,10 s, le cap gardé pendant la glisse, la direction changée d'un coup à la vitesse que le héros a), `hopPlan` (par graine et numéro de halte : étape de 2,4 à 4 m, halte de 2 à 4 s, arrêt long de 8 à 14 s, un regard de côté dans 40 % des haltes), `walkerSpeed` (0,95 les citadins, 0,9 le porteur, 0,8 les autres), `smoothDamp` (un ressort critique sans dépassement).
- **Le héros** : au quai, `ActorSystem` (`v2Motion`, posé avec `heroStepView` par le paramètre `herolook` : une partie de la version 2 et « Explore the district » ; le jeu d'aujourd'hui `v2=0` et les adresses du district gardent la marche d'avant, prouvé par le contrôle du test) ; sur les trois places, `PlazaApp.walk` prend la même vitesse que le quai (`heroSpeed`, la course ×1,2) et la même rampe ; l'horloge de ses images suit la vitesse qu'il a sur le sol que dessine son cycle (pied planté pendant la montée, la course et la glisse), au lieu de 1 ; le héros généré (pas de cycle mesuré) garde 3,2 m/s et son horloge.
- **Les passants** : une vue d'après le pas à l'écran, `npcWalkView` (extrait d'`ActorSystem.screenFacing`, identique au quai, `npcfacing=34`), utilisée par les places (`PlazaApp.walk` ne lit plus les axes du sol) ; les places marchent à l'allure du quai avec l'horloge `walkerClock` (pied planté) ; au quai (`ActorSystem.behave`, avec `v2Motion`) et sur les places, un passant garde sa destination et la parcourt par étapes (`b.hopLeft`), s'arrête 2 à 4 s à chaque étape (un regard à gauche, à droite ou vers la caméra dans 40 % des haltes, avec les images de repos approuvées), et demeure 8 à 14 s à son point d'arrivée (`CROWD.linger` ne sert plus qu'au premier arrêt). Leur nombre et leur écartement ne changent pas (J7a, J7b).
- **La caméra des places** (règle 6 bis) : `PlazaApp.applyCamera` suit sa pose par deux ressorts critiques de 1/6 s l'un après l'autre (le retard d'une marche à vitesse constante reste 1/3 s, comme l'exponentielle de 3 / s qu'ils remplacent), un cadrage qui change démarre sans vitesse ni accélération ; une image de durée nulle (une pose posée, un redimensionnement) cale d'un coup, comme avant. Essai : **un seul ressort de 1/3 s** ramenait le saut du héros de 32 px à 5,3 px à la frontière de la place de la halle (7 px aux lices, mais là c'est un mur) ; **deux ressorts de 1/6 s** : 3,4 px au plus aux frontières de cadrage (2,5 à 3,4 px), les 7 px restants viennent d'un héros qui longe un mur (la collision change sa vitesse, pas la caméra).
- Outils : `tools/hero-motion.mjs` et `tools/npc-walk.mjs` (cette passe, plus `stride.mjs` réparé) ; `tools/npc-walk.mjs` compte désormais aussi les pas au-delà des bords de la règle elle-même (une vue de face ou de dos à plus de 50° de la verticale, un profil à moins de 40°) et le trois-quarts de face accepté en F3 pour les places aussi.

### Après — [OK] mêmes mesures (graine 1842, 1280 × 720, 120 s)
- **Le héros**, quai et places : **3,73 m/s à la marche, 4,48 m/s avec Maj partout** (2,22 / 2,66 sur les places avant) ; au sol, le long de la droite de la caméra : places 0,145 à 0,19 largeur visible par seconde (0,10 à 0,11 avant), quai 0,10 à 0,18 ; **95 % de la vitesse en 6 pas de jeu** (0,10 s ; 0 avant), l'arrêt en 5 pas (0 avant) ; les jambes à 11,3 images par seconde sur les places (7,5 avant), 13,5 à la course (15 au quai en A, l'horloge au plafond). Le saut du héros à l'écran à une frontière de cadrage des places : 13 et 32 px → 2,5 à 3,4 px. **Pied planté** (`tools/hero-slip.mjs`, quatre secondes, touches tenues) : les places marche droite 0,03 (0,17 avant selon MD1), course droite 0,03 et 0,08, le quai 0,06 et 0,13 ; une diagonale au clavier qui reste de trois-quarts (la place de la halle, `w` + `d`, pas à 65°) glisse comme avant (1,18 : reste de MD1, le trois-quarts est dessiné sur place).
- **Les passants** :

| | quai | « Explore » midi | parvis | lices | place de la halle |
|---|---|---|---|---|---|
| en marche (avant) | 36 % (75) | 37,8 % (74) | 37,6 % (62,5) | 35,1 % (59) | 35,6 % (60) |
| trajet : médiane, le plus long (avant) | 3,1 m, 4,3 s (30,7 s) | 3,1 m, 4,7 s (34 s) | 2,9 m, 5 s (35 s) | 2,9 m, 5 s (32 s) | 2,9 m, 5 s (43 s) |
| arrêt : médiane (avant) | 3,3 s (1,5) | 3,3 s (2,5) | 3,4 s (8,6) | 3,5 s (8,6) | 3,6 s (8,6) |
| pas de travers, seuil de 35° (avant) | 12,8 % (0,4) | 14,6 % (15,2) | **4,3 %** (44,1) | **3,8 %** (69,2) | **12,1 %** (46) |
| pas au-delà des bords de la règle F3 | 0 % | 0 % | 0 % | 0 % | 0 % |
| pied d'appui : sol dessiné moins sol parcouru, médiane (avant) | −12 % (−12) | 0 (0) | **0** (+30) | **0** (+29) | **0** (+29) |

- La marche visée « environ 40 % du temps » est atteinte à 35 à 38 % ; les trajets d'un trait tiennent en 5 s au plus (une étape de 4 m à 0,8 m/s). Le « de travers » restant au seuil de 35° est l'hystérésis de la règle de l'opérateur elle-même (une vue de face tenue jusqu'à 40° avant de passer au profil à 50° ; 0 pas au-delà de ses bords) : le resserrer est une décision de l'opérateur, consignée dans « À reprendre ». Le quai a 7 marcheurs, « Explore » 14, le parvis 11 à midi, 3 la nuit : les nombres ne changent pas.
- Preuves en navigateur : `tools/exits-proof.mjs` (les passages entre les lieux, dans les deux sens), `tools/play-flow.mjs win 9` (le jeu joué, Node = navigateur, empreinte `a918cc5dd2d6286a`), `tools/curtain-proof.mjs` en anglais, en français, et `MOTION=reduce` (le rideau noir avant chaque page, les transitions avec et sans mouvement réduit : la caméra et les marches ne lisent pas la réduction, comme avant) ; une capture de la place de la halle (le décor, les passants, aucune erreur de page).

### Tests — [OK]
- `tests/motion.test.mjs` (9) : les nombres de la fiche (3,73 m/s, 4,48, l'horloge ×1,5 et ses bornes), la source des places (la vitesse du quai, la rampe, les deux ressorts, plus de règle des axes du sol), la rampe (le premier pas, le huitième à pleine vitesse, un virage garde la vitesse et prend le cap, un arrêt en 5 ou 6 pas et 20 cm de glisse, un demi-stick), le héros du quai avec et sans `v2Motion` (le contrôle d'avant : vitesse pleine au premier pas, arrêt net), `npcWalkView` contre la règle de l'opérateur, le plan d'un passant (bornes, 40 % de regards, déterminisme), un passant du quai sur 600 s (étape de 4,05 m au plus, tous ses arrêts d'au moins 2 s, des arrêts longs et des haltes, moins de 55 % en marche ; le contrôle sans `v2Motion` marche plus de 8 m d'un trait et plus de 60 % du temps), les regards (gauche, droite, face à la caméra), `smoothDamp`. **Fautes injectées une à une, toutes attrapées** : étape de 6 m (2 échecs), montée sans rampe (2), horloge ×1,2 (2), plus de regards (1), la règle des places retirée (1), le ressort de la caméra court-circuité (1, après que le test lise la source des deux ressorts).
- `npm run typecheck` sans erreur, `npm run build` réussi, `npm run art:validate` sans erreur, `npm test` **920 sur 920** (911 + les 9 de `tests/motion.test.mjs`).

### Reste — [?]
- **Le resserrement de la règle de vue des passants** (l'hystérésis 40 à 50° de la décision F3, 72,5° pour le trois-quarts de face de la feuille) : à proposer à l'opérateur si le « de travers » lui reste visible ; rien n'a été changé de ses bords.
- **Un trois-quarts en diagonale** (le clavier à 65° sur les places, le stick entre deux directions) glisse encore : les images dessinées sur place (reste de MD1, une décision d'art).
- La caméra de la ville (`CameraGraph`) garde son suivi tel quel (un saut de 4,5 px à A → B) ; les passants d'« Explore » ont 12 % de pas à plus de 15 % de patinage (avant et après : ses cycles bornés, non traité).
- L'essai de l'opérateur en jeu.

### Pensée
- **Une vitesse se mesure à l'écran et au sol** : avec la caméra qui suit, le héros ne bouge presque pas à l'écran (0,02 largeur par seconde) ; ce qui se voit est le sol qui défile, ramené à la largeur visible à sa profondeur. Mesurer ce que l'œil voit avant de proposer un nombre.
- **Deux chemins pour la même règle** : la règle des vues des passants était décidée et prouvée pour le quai ; les places en avaient une autre, plus ancienne. Un défaut « encore de travers » avait donc une cause connue d'avance dans le code, que seule une mesure par place faisait voir (44 à 69 % contre 0,4 %). La vitesse suivait le même schéma : le héros du quai avait l'horloge de ses jambes accordée à sa vitesse, celui des places l'horloge d'un cycle joué sur place.
- **Un ressort ne suffit pas à adoucir un départ** : le critique de second ordre part sans vitesse mais avec toute son accélération ; deux ressorts l'un après l'autre partent sans l'un ni l'autre. Le retard de suivi est la somme de leurs temps, donc le même.
- **Mesurer le saut d'une position à l'écran**, pas seulement sa vitesse : un saut de 32 px en un pas n'apparaissait dans aucune moyenne.

## Passe MV2 — La vitesse du héros, un cran de plus (2026-11-26)

### La demande — mot pour mot
- L'opérateur, après les déplacements de la Passe MV1 : « je pense qu<il va falloir que Ren soit encore plus rapide dans ces deplacements car ce n"est pas suffisamment ».
- La question posée (le chiffre est son goût) : de combien ? Réponse : « +25 % : 4,66 marche, 5,60 course (Recommandé) » (les autres : +15 % et +40 %). Aucune décision A3 : aucun verrou des contrats ne change.

### Construit — [OK]
- `src/characters/motion.ts` : `HERO_CLOCK` 1,5 → 1,875 (la marche de 3,73 à 4,66 m/s, les jambes toujours accordées au sol), `HERO_CLOCK_MAX` 2 → 2,5 (la course, ×1,2, demande une horloge de 2,25 : sous l'ancienne borne de 2 le pied aurait glissé en courant). Rien d'autre : la rampe de 0,12 s et l'arrêt de 0,10 s, les ressorts de la caméra des places, les passants.
- Tests (`tests/motion.test.mjs`, `tests/stride.test.mjs`) : les nombres de la fiche MV-1 / MV-2 posés à 4,66 et 5,60 m/s, l'horloge ×1,875, la borne 2,5 ; 15 sur 15.

### Mesures — [OK] (`tools/hero-motion.mjs`, graine 1842, 1280 × 720, pas de 1/60 s)
- Au quai : 4,66 m/s à la marche, 5,60 à la course, 95 % atteint en 6 pas ; le plus grand saut de la position de Ren à l'écran entre deux pas : 0,7 px à la marche, 0,8 px à la course ; le cycle des jambes à 15,5 puis 18,7 images par seconde.
- Sur les places (le parvis, la place des Lanternes à l'état `v2-square-afternoon`) : les mêmes 4,66 et 5,60 m/s ; saut maximal de 1,2 à 1,5 px ; cycle à 14,1 puis 16,9 images par seconde.
- Les jambes suivent le sol (l'horloge reste le rapport entre la vitesse et la foulée dessinée) : le pied planté est gardé.

### Limites, non résolu — [?]
- **Le rythme des images** : à la course les jambes jouent 17 à 19 images par seconde ; trop vif, il se verra à l'œil : l'essai de l'opérateur le dira.
- Restent d'avant : le trois-quarts de clavier à 65° qui glisse encore (images sur place, décision d'art) et la caméra de la ville, inchangée (Passe MV1).

### Défaut trouvé en passant, corrigé — [KO → OK] le journal de la Passe MV1
La fusion des déplacements (`6039712`) avait mangé le journal : les passes SB10 et SB11 avaient disparu, et la Passe MV1 n'avait plus de titre, son texte logé sous la Passe SB9. Rétabli ici depuis `1fa07c2` (SB10, SB11) et `c8ef72c` (le début de MV1) ; `AGENTS.md` et la spécification n'avaient rien perdu (`git diff --numstat`).

### Pensée
- **Un chiffre de ressenti se demande** : « plus rapide » n'a pas d'unité ; trois crans mesurés (+15, +25, +40 %) et son choix valent mieux qu'une valeur posée.
- **Une borne doit suivre le chiffre qu'elle encadre** : monter la vitesse sans monter la borne de l'horloge aurait cassé le pied planté à la course, sans erreur visible.
- **Après une fusion qui touche le journal, relire ses titres** : une passe entière peut disparaître sans qu'aucun test le voie.
