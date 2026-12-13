# Fabriquer un effet détaillé par le code

La méthode apprise sur [glsl-studies](https://github.com/gokayfem/glsl-studies) (© 2026 Gökay Aydoğan, MIT), puis éprouvée ici sur un effet à
nous, « Couperet d'ambre » (journal Passes VX1 à VX4). Rien n'en est copié : ce sont des façons de faire. **Le skill `effet-vfx` fait suivre
ce document** (sa marche à suivre au § 9). Son texte est `SKILL.md`, dans ce dossier ; pour que les séances le trouvent, il est copié dans
`.claude/skills/effet-vfx/` du dossier principal du projet, hors du dépôt.

**Statut** : étude. Le jeu ne charge rien de ce dossier, aucune compétence ne porte le couperet.

![Le même instant, couche par couche](img/couches.jpg)

![L'effet posé dans l'arène du jeu, de nuit et à midi](img/arene.jpg)

| Fichier | Rôle |
|---|---|
| `lib.mjs` | le socle : le repère, les outils de dessin, la composition ; son en-tête dit ce qu'un effet exporte |
| `gabarit.mjs` | le point de départ à copier : un estoc volontairement simple, une couche après l'autre |
| `couperet.mjs` | le premier essai, une entaille : un coup qui avance |
| `rempart.mjs` | le second, une garde : une construction qui se dresse, encaisse et s'écroule (fait avec le seul skill) |
| `coup-lourd.mjs` | le coup lourd en aplats avec trait d’encre (VX-3, adopté puis remplacé par « L’éclat », Passe VX11) : son shader, `ink/inkBlow.ts`, ne sert plus qu’au banc |
| `taillade.mjs` | les autres coups tranchants en aplats avec trait d’encre (essai non retenu, Passe VX8) : son shader, `ink/inkCut.ts`, ne sert plus qu’au banc |
| `impact-choc.mjs`, `impact-perce.mjs`, `impact-dessine.mjs`, `impact-pixel.mjs` | quatre styles d’impact différents par la silhouette, le sens, le rythme et la matière (études, Passe VX9, rien dans le jeu) : l’écrasement, la pointe, la planche de manga, les gros pixels |
| `eclat.mjs` et `eclat-<attaque>.mjs` | « L’éclat », **dans le jeu** (Passe VX11) : UN rendu de lumière commun et une structure par attaque (`simple`, `lourd`, `taille`, `fente`, `tourbillon`, `estoc`) ; le dessin et les nombres sont dans `src/arena/fx/eclatShapes.ts`, que le banc lit |
| `magie.mjs` et `sort-poudre.mjs`, `sort-malefice.mjs`, `sort-toucher.mjs`, `marques.mjs` | les trois **sorts néfastes** et les marques des six états, **dans le jeu** (Passe VX13) : les dessins et les nombres sont dans `src/arena/fx/spellShapes.ts`, que le banc lit |
| `sort-feu.mjs`, `sort-givre.mjs` | deux sorts d’étude (Passe VX12, rien dans le jeu) sur le même socle : une boule de braise qui traverse l’air et laisse la cible brûler, une gerbe de givre qui court au sol puis dresse ses cristaux |
| `gardes.mjs` et `garde-<nom>.mjs` | les **sept protections**, une structure chacune (essais VX14, **dans le jeu** depuis VX16 : `src/arena/fx/guardShapes.ts`, que ces modules lisent) : `rempart` (un bouclier à hexagones), `fer` (le corps vire à l’acier), `riposte`, `appui`, `egide`, `porte`, `ours` ; `gardes.mjs` porte la scène, la durée et le fondu communs |
| `tenue.mjs`, `tenue-<nom>.mjs` | **ce qu'on voit pendant qu'une protection tient** (essai VX17, **dans le jeu** depuis VX18 : `src/arena/fx/holdShapes.ts`, que ces modules lisent) : une règle pour les sept (un reste de la pose, le coup encaissé qui la rallume, un clignotement avant la fin, la chute) ; `tenue.mjs` n'ajoute que le temps du banc |
| `rivaux.mjs`, `rival-<nom>.mjs` | les **sept attaques propres des rivaux**, une structure chacune dans « L’éclat » (essai VX19, **dans le jeu** depuis VX20 : `src/arena/fx/rivalShapes.ts`, que ces modules lisent) : `chute` (la masse qui tombe), `temple` (la croix de lumière), `sauvage` (quatre moulinets), `nord` (le balayage puis la glace), `riposte` (la parade puis l'estocade), `epaule` (le front qui pousse), `lame` (trois piqûres) |
| `soutiens.mjs`, `soutien-<nom>.mjs` | les **neuf soutiens**, une structure chacun dans « L’éclat » (essai VX22, **dans le jeu depuis VX23** : `src/arena/fx/supportShapes.ts`, que le banc lit, et `supports.ts` ; les états néfastes gardent l’ancienne forme commune, `STATE_RECIPES`) : `ferveur` (des langues de feu qui montent du sol), `cri` (trois ondes parties de la bouche), `concentration` (des fils qui convergent, trois arcs qui se ferment), `determination` (des fissures de braise et des colonnes de chaleur), `tempo` (traînées et trois silhouettes décalées), `couleurs` (un ruban d’or qui s’enroule), `veillee` (une lumière qui descend, des feux en arc), `cran` (deux coups de talon, des mottes, de la poussière), `rugissement` (un éventail de dards, une crinière, deux vagues au sol) ; `soutiens.mjs` lit le jeu, les neuf modules ne font que l’appeler ; 1,2 s, le lancement seulement |
| `socle.mjs` et `socle-<forme>.mjs` | les **effets communs du duel**, dix formes dans « L’éclat » (Passe VX28, **dans le jeu sur sa branche, à l’essai de l’opérateur** : `src/arena/fx/baseShapes.ts`, que ces modules lisent) : `parade` (un coup arrêté, léger ou lourd), `rupture` (la garde éclate), `ko`, `lueur` (le lâcher d’une charge, l’éclat d’une cinématique), `charge` (trois paliers), `attente`, `signe` (la forme du jour), `etat` (six états qui prennent), `coupe` et `poussiere` (les cinématiques) ; la couleur est celle de l’élément de la recette, la variante `uKind` se juge dans l’arène |
| `lab.html` | le banc : `npm run dev`, puis `/art-lab/vfx/lab.html?fx=<nom>` (Espace, ← →, 1 à 8, G gris, Z gros plan, P grain) |
| `tools/vfx-lab.mjs` | les planches de contrôle, les images dans l'arène du jeu, le film |
| `SKILL.md` | le texte du skill `effet-vfx` |

```
node tools/vfx-lab.mjs <dossier> [bench|game|all|clip] [--fx=<nom>] [--q=<requête>]
```

`--q` ajoute des paramètres à l'adresse de l'arène : `--q=foe=ilse` essaie l'effet face à ce rival (Marek demande aussi `duelseed=2` pour que
son attaque propre soit dans le duel).

## 1. Le principe

Le détail ne vient pas d'une formule magique. Il vient d'un **empilement de couches simples**, chacune avec un rôle, son propre moment, et
jugée seule. Une couche qui ne se voit pas sur la planche de construction est retirée.

Chez glsl-studies : une image de référence d'abord, puis un shader autonome par effet (600 à 1 000 lignes, sans texture), avec quatre
éclairages (dont un gris neutre) et un gros plan pour le contrôler.

## 2. La commande, avant de coder

Écrire en quelques lignes :
- qui frappe qui, et d'où à où (le geste a un **sens** : il se lit sur une image fixe) ;
- la durée et le moment de l'impact ;
- l'image clé (une phrase, ou une image de référence : si elle est générée, seulement par `tools/art-lab/gen-image.mjs`, plafond 5 $ par
  tâche, non canonique) ;
- quatre à six couleurs : une presque blanche, deux vives, une profonde, une encre.

## 3. Le temps

Un effet raté l'est souvent par son rythme avant de l'être par sa forme.

| Phase | Part (couperet, 0,9 s) | Règle |
|---|---|---|
| Anticipation | 0 à 70 ms | des traits qui se resserrent là où le geste va naître |
| Frappe | 70 à 160 ms | départ explosif : `1 - (1 - x)^3` |
| Impact | 160 à 270 ms | tout ce qui est le plus clair, et rien de plus long |
| Retombée | 270 à 800 ms | la plus longue : la matière se déchire, les débris tombent |

- La **longueur** d'une traînée naît courte, s'étire, puis se rétracte : jamais constante.
- Chaque couche a sa propre horloge ; rien ne s'allume ni ne s'éteint ensemble.
- La traînée **continue d'avancer** en se défaisant : une forme immobile qui pâlit a l'air collée à l'écran.
- Chaque débris a sa durée, sa vitesse et sa chute.

## 4. Les huit couches

Les quatre premières se jugent **en blanc** : tant que la forme ne se lit pas, aucune couleur ne la sauvera.

1. **La forme, posée à la main.** Une silhouette décidée, pas obtenue par hasard : un croissant tiré d'un arc dont le centre est décalé et
   dont le rayon rentre vers la queue (`R - k·u^0,85` : jamais un cercle) ; une largeur pointe, ventre, queue (`u^0,36 · (1-u)^1,15`).
2. **Les deux bords.** Un tranchant net au pixel d'un côté, un bord mou de l'autre. C'est cette dissymétrie qui fait « coup ».
3. **La matière, dans le repère du geste.** Passer en coordonnées `u` (de la pointe à la queue) et `v` (du tranchant vers l'intérieur), puis
   tirer le bruit **fin en travers et long en longueur**. Un bruit déplacé par un autre bruit (`fbm(p + 1,8·q)`) donne des volutes au lieu de
   taches rondes. Il défile vers la queue.
4. **La déchirure.** Un seuil sur ce même bruit, qui monte avec l'âge, avec la distance au tranchant et vers la queue. La matière **se troue** ;
   elle ne devient pas transparente.
5. **Les aplats et l'encre.** Trois ou quatre valeurs franches (blanc chaud, ambre, braise, encre), un trait d'encre qui détache le tranchant
   du corps, un contour sombre hors du tranchant. C'est ce qui reste lisible en plein jour et près du pixel art.
6. **Les accents.** Le fil du rasoir (`exp(-|distance|·150)`), une aura **serrée** (jamais un brouillard), un éclat net à la pointe.
7. **Les éclats et les étincelles.** Des aiguilles pointues aux deux bouts, des losanges à deux faces cernés d'encre, des braises étirées le long
   du geste. Irréguliers : des cases sautées, des angles inégaux, la plupart dans le sens du coup.
8. **L'impact, le sol, la fumée.** Un point blanc, un bruit en rayons, trois lames de lumière aux angles **choisis**, une onde en arcs courts
   (jamais un anneau fermé), des fissures sur un plan écrasé, une poussière en boules fondues avec un dessus éclairé.

**Le hasard est pour le petit.** Les grandes formes (lames, fissures, boules de poussière, arcs) se placent à la main ; le hasard ne règle
que ce qui est nombreux et menu.

### Quand l'effet n'est pas un coup

Les couches restent, leur sens se transpose. Ce que le rempart en a fait, en face du couperet :

| Couche | Un coup (couperet) | Une construction (rempart) |
|---|---|---|
| les deux bords | tranchant net, intérieur mou | face qui reçoit vive et éclairée, face abritée qui s'éteint |
| la matière | un bruit étiré dans le geste | des assises, des joints, des veines |
| la déchirure | des trous qui s'ouvrent | des pierres qui tombent une à une (un solide troué par le bruit a l'air mangé aux mites) |
| l'impact | éclats et onde | le choc encaissé qui court dans les joints |

Pour qu'on lise le sens d'une défense, dessiner aussi ce qui l'attaque.

## 5. La composition

Une seule passe, en couleur prémultipliée, avec deux gestes :
- **peindre** (`col = c·a + col·(1-a)`) : la matière, l'encre, la fumée cachent ce qui est derrière ;
- **éclairer** (`col += c·k`) : la lumière s'ajoute et ne cache rien.

Au-dessus de 1 (HDR) seulement sur les parties fines : le fil, la pointe, le point d'impact, les étincelles. L'exposition du jeu ne s'applique
qu'aux lumières, jamais à l'encre ni à la fumée.

### Ne pas faire « autocollant »

Son jugement sur un premier essai de lumière (07/12) : « trop autocollant ». Un effet de lumière peint en aplats se lit comme une vignette
posée sur l'image. Ce qui l'a corrigé (`src/arena/fx/eclatShapes.ts`) :
- ajouter la lumière au lieu de la peindre ; ne garder qu'un peu de couverture pour qu'elle reste colorée à midi ;
- jamais de bord net ni de contour : le trait est fait de **filaments** (un bruit étiré dans son sens), ses bords s'effilochent, sa queue
  est presque transparente, seul son cœur blanchit. Chaque forme doit donc dire où l'on est **le long** et **en travers** d'elle ;
- mettre l'effet **dans** la scène : sa lumière sur le sol et les combattants, la cible qui s'allume de sa couleur, et un second plan
  derrière elle pour ce qui doit l'entourer ;
- éteindre le halo avant le bord du quad, sinon un carré se découpe.

Un banc sur fond uni ne montre pas ce défaut : juger **dans l'arène**, de nuit et à midi.

### Un effet qui prend la place des deux combattants (les sorts)

Pour qu'un sort aille de la main à la cible, le carré de l'effet couvre les deux (`STAGE.size` 9 unités : le lanceur à x = -0,48, la cible à
+0,48, `magie.mjs`). Deux options de l'outil, facultatives :
- `STAGE.depth` : l'outil pose deux plans, l'un devant les combattants et l'autre derrière eux, qui les cachent vraiment ; le shader lit
  `uPass` (1 devant, -1 derrière, 0 au banc) et ne dessine que sa part (`inFront()`, `inBack()`) ;
- `export function react(t)` : ce que l'effet fait à la scène, deux lumières de l'arène au plus et une teinte par combattant
  (`{ lights: [[x, y, r, g, b, force, portée]], tint: { ren, foe } }`, x et y dans le repère de l'effet).

## 6. Les volumes (explosions, flammes, fumées épaisses)

Vu dans la famille « réaliste » du dépôt, non essayé ici :
1. une enveloppe faite de formes simples fondues entre elles, placées pour dessiner la silhouette voulue ;
2. le détail **creusé dedans** par deux bruits : en bosses (`(1-|2n-1|)²`, le chou-fleur) et en crêtes (les filaments) ;
3. un bord **court** entre le dedans et le dehors (un bord large fait une tache floue) ;
4. la température à part de la densité : des foyers placés à la main, des poches de suie, une rampe du rouge sombre au blanc ;
5. quelques prélèvements vers la lumière pour l'ombre propre ; la matière avance en déplaçant les coordonnées, pas la forme.

Leur coût (une soixantaine de pas par pixel) les exclut d'un duel en direct chez nous. La voie à essayer serait de les **cuire en planches
d'images au démarrage**, puis de jouer la planche : à décider, c'est un autre rendu que celui du moteur d'effets actuel.

## 7. Les contrôles, avant de montrer

1. **En gris, lumières baissées** : la forme et le sens se lisent encore.
2. **Gros plan ×2,6** : du détail net, pas du flou.
3. **Douze instants** : chaque phase se distingue ; la fin se défait au lieu de pâlir.
4. **En chiffres**, à tous les instants : pas de noir pur (un NaN fait un trou noir), peu de blanc écrêté (l'outil refuse au-delà).
5. **Dans l'arène, de nuit et à midi**, à travers l'étalonnage du jeu.
6. **En mouvement**, à vitesse réelle puis au ralenti.

### Ce qu'on rejette (tous rencontrés en fabriquant le couperet)

| Défaut | Cause | Correction |
|---|---|---|
| « élastique » : un anneau ondulé | un bruit sur le rayon d'un anneau fermé | trois arcs courts, épais au milieu |
| « allumettes » : étincelles à bouts ronds | un segment d'épaisseur égale | une aiguille pointue aux deux bouts |
| « cailloux empilés » en guise de fumée | des positions au hasard | des boules posées à la main, fondues |
| cercles concentriques dans une lueur | un bruit tourné avec le rayon | un bruit en rayons, sans couture |
| boule molle à la pointe | une lueur gaussienne large | un éclat net en croix, très bref |
| rayure : une lame de lumière trop longue et fine | longueur sans épaisseur | plus courte, plus large à la base |
| forme délavée, grise, à la fin | un fondu en transparence | la déchirure fait disparaître |
| « flaque » en zigzag au sol | un anneau écrasé | des fissures à angles vifs |
| un mur lu comme une pièce d'échecs, une tombe | une silhouette sans le détail qui la nomme | le détail qui ne trompe pas (créneaux, meurtrière à sa place), jugé en gris |
| un solide « mangé aux mites » | la déchirure au bruit sur de la pierre | l'écroulement bloc par bloc |
| « grains de riz » en guise de traits de lumière | des traits courts à bouts ronds | des aiguilles, plus longues et moins nombreuses |
| « baguettes » : des rayons tous pareils | même longueur, même instant, halo d'égale largeur | un croc large à la base qui se perd (`fang`), des longueurs, des écarts et des départs inégaux |
| des coins sombres dans le halo d'un anneau | une brèche à un seul bord net coupe aussi le halo | la brèche fondue des deux côtés (`breach`), le halo à peine baissé |
| des grains en rangées | une trame à cases droites | la trame tournée et tordue par un bruit, des tailles très inégales |
| un nuage de poudre en « pop-corn » | des boules fondues entre elles | une enveloppe portée plus loin dans certaines directions, creusée par deux bruits, une nappe derrière et des lambeaux devant |
| une forme au trait qui fait « icône » (la main spectrale) | un contour d'égale lumière | le trait qui va et vient le long du bord, une extrémité qui se perd dans la traîne |

## 8. Passer du banc au jeu

Le banc sert à **inventer la forme**. Le jeu a ses règles :

- **Couleurs la nuit** : l'étalonnage efface une grande part des verts, turquoises et violets (`briefs/etude-glsl-studies.md`, fiche VX-1 en
  attente). L'ambre et l'ivoire passent.
- **Heure du jour** : exposition des effets 0,5 la nuit et 0,72 de jour ; la poussière et la fumée prennent la couleur du sol à cette heure.
- **Mélange** : `maskSafeBlending` (le masque de la profondeur de champ doit rester), `LAYER_NOREFLECT`, aucune lumière THREE (le `LightRig`).
- **Profondeur** : **un effet offensif reste devant les combattants** (sa demande, Passe VX15) : un coup, un sort, une rupture ne se cachent jamais derrière
  un corps ; seul ce qui est couché au sol (fissures, ondes, le sceau du Maléfice) et la poussière gardent leur profondeur. Ce qu'un combattant pose sur
  lui-même (garde, soutien, charge) peut tourner autour de lui. Devant la cible, un effet doit la laisser lisible (l'Estoc : dents affinées).
- **Gardes** : `atan(0, 0)` et `pow` d'un négatif donnent un NaN, et un seul pixel NaN noircit l'image à travers le bloom.
- **Préchauffage** : chaque matériau est dessiné une fois sous l'écran de chargement, sinon le premier coup compile en plein duel.
- **Mouvement réduit** (réglage du jeu) : moins de débris et moins de lumière.
- **Son** : une recette, un son (`tests/audio-sfx.test.mjs`) ; il reste peu de place sous la limite du son.
- **Coût** : « pas plus cher que la nuit B ». Un shader de banc qui boucle sur 26 étincelles **à chaque pixel** est fait pour l'essai. En jeu,
  garder la forme (couches 1 à 6) dans son shader et passer les débris, étincelles et poussières aux primitives du moteur (particules,
  instances). **Le coût du couperet n'a pas été mesuré.**
- **Temps de compilation** : mesurer aussi le chargement, pas seulement le coût par image. Une fonction appelée par chaque trait est recopiée
  dans le programme à chaque appel : le bruit calculé là doublait la compilation de « L'éclat », qui le lit dans une petite image fabriquée par
  le code (`src/arena/fx/eclat.ts`, Passe VX11). Un trait répété s'écrit une seule fois, dans une boucle dont la borne est un uniforme (`uZero`) :
  les protections sont passées de 0,5-1,35 s à 0,3-0,64 s de compilation (Passe VX16). **Ne pas** noter les traits dans un tableau pour les tracer
  ensuite : l'écrire à chaque pixel a coûté 6,5 ms par image.
- **Un corps n'est pas au milieu de sa case** : ce qui se pose sur un combattant suit son corps (`bodyBehind` de l'arène), s'essaie sur celui qui le
  portera (la Peau d'ours, essayée sur Marek, disparaissait derrière Rhosk), et se regarde avec les effets du même instant (le halo du « lâcher » et
  de la charge suivante le délavait).
- **Une seule source** : une fois l'effet dans le jeu, ses formes vivent dans `src/` et le banc les lit (`eclatShapes.ts`, `spellShapes.ts`, `guardShapes.ts`, `holdShapes.ts`), jamais une copie.
- **Un sort qui part pendant la charge** (`src/arena/fx/spells.ts`, Passe VX13) : la relecture lit à l'avance, dans le script du duel, quand chaque sort
  prend ; l'effet est dessiné à chaque image **d'après l'heure du duel** (rien n'est « tiré » puis oublié : ×2, la pause et « Passer » restent justes), dans
  de petits carrés par phase. Retirer alors tout ce que le jeu jouait sur le lanceur à l'instant du contact (la recette empruntée, l'éclat du « lâcher » de la
  charge, l'éclair sur son corps) : on le voit dans le duel, jamais au banc.
- **Ce qui reste longtemps sur un combattant** (la tenue d'une protection) : rien à hauteur fixe sur son corps, il s'accroupit ; un module posé dans un
  duel qui bouge sans toucher au jeu (`tenue-duel.mjs`, retiré après l'entrée dans le jeu, dans l'historique git) le montre, une pose figée non (Passe VX17). Entré dans le
  jeu, il se lit dans l'état du duel et non sur un événement : `wards()` de la relecture, juste à ×2, à la pause et après « Passer » (Passe VX18).
- **Une marque d'état** reste des secondes sous les yeux : peu de matière, mais un fond sombre sous la lumière, sinon elle disparaît à midi.

## 9. La marche à suivre

Un effet est un module `art-lab/vfx/<nom>.mjs` (ce qu'il exporte et son repère : l'en-tête de `lib.mjs`). Un effet de plus ne demande de
toucher ni au socle, ni à l'outil, ni à rien dans `src/`.

1. **La commande** (§ 2), écrite en tête du module.
2. **Copier `gabarit.mjs`** sous le nom de l'effet et ouvrir le banc (`?fx=<nom>`). Le gabarit montre où se place chaque couche ; sa forme
   est à jeter.
3. **La forme en blanc** (couches 1 et 2), regardée en gris. Recommencer tant qu'on ne peut pas dire ce que c'est et dans quel sens ça va.
4. **Le temps** (§ 3), avant tout détail.
5. **Les couches 3 à 8**, une à une.
6. **Les planches**, à chaque tour : `node tools/vfx-lab.mjs <dossier> all --fx=<nom>` (`BASE_URL` = le serveur). Ouvrir chaque image :
   `couches.png` (chaque couche apporte-t-elle quelque chose ?), `temps.png` (les phases se distinguent-elles ?), `controle.png` (gris, gros
   plan), `jeu-nuit.png` et `jeu-jour.png` (dans l'arène). Corriger ce qui tombe dans le tableau des rejets (§ 7). Ne rien retoucher sous `art-lab/`
   pendant qu'une capture tourne : le serveur recharge la page et elle échoue.
7. **Le film** : `node tools/vfx-lab.mjs <dossier> clip --fx=<nom>` (ffmpeg dans le PATH, ou `FFMPEG=<chemin>`). L'envoyer avec les planches
   et dire ce qui reste faible.
8. **Le responsable juge en mouvement.** Rien n'entre dans le jeu avant son accord.
9. L'intégration au moteur (§ 8) est une tâche à part, avec sa mesure de coût et son son.

## 10. Ce que les essais n'ont pas réglé

- Le sol et la poussière restent faibles dans les deux : des gravats, des grumeaux.
- Rempart : la lame adverse se lit comme un croissant détaché ; le flash cache les fissures au contact.
- Aucun des deux n'éclaire l'arène, ne secoue la caméra ni n'a de son ; jugés sur un duel figé, coût non mesuré.
- Le grain des personnages (touche P du banc) est une piste, pas un choix : le moteur actuel dessine à pleine définition.
- Trois familles éprouvées (un coup, une construction, un sort avec son sceau au sol). Les volumes (§ 6) restent à essayer : les flammes et
  l'explosion des sorts sont des formes à plat creusées par un bruit.
- Les sorts néfastes sont dans le jeu (Passe VX13) ; la boule de braise et la gerbe de givre n'ont pas de compétence qui les appelle. Les trois sorts
  n'ont pas de son à eux : ils gardent ceux qu'ils empruntaient, joués à l'instant du contact.
