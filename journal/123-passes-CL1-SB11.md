# Journal de bord — archive : passes CL1, CL2, CV1 à CV3, SB1 à SB11 (2026-11-23…24)

> Déplacées mot pour mot de `JOURNAL.md` le 2026-12-02 (Passe OV4) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe CL1 — Clore le concept du jeu : les lots 4 et 5 de « La Brute » clos, l'énoncé du concept consigné, une lacune sur le sabotage (2026-11-23)

### La demande — mot pour mot
- L'opérateur, le 23/11/2026, après les champions des PNJ : « juste pour cloturer correctement notre concept de jeu. pour resumer : tous les moyens sont bons pour gagner le tournoi que ce soit grosse preparation et analyse, sabotage, vol, marchange, et etc... on est libre de choisir la voie qui nous permettra de ce tournoi mais cela peut aussi nous penaliser ».
- La séance d'atelier du combat (`local_02811d04`) a mis ce résumé en regard de ce que fait le jeu et dit que les lots 4 et 5 de « La Brute » restaient à construire. L'opérateur : « pourtant il me semble que nous avons travaille et finaliser cette partie » ; « il semble que nous avons travaille sur l'inventaire avec les armes et propriete et effet » ; « nous avons travailler sur tout sauf les paris... mais le jeu est a present fonctionnel et adapte a ce que nous voulons, combaat auto avec attaque simple/forte et esquive/garde puis l'activation de competences manuellement ou automatiquement avec le systeme de gambit » ; « je veux que tu pousses ton analyse un peu plus loin car il y a des points que nous avons finalise peut etre que certains branches n'ont pas ete merge vers master ??? ».

### Ce qui a été vérifié — [OK]
- **Aucun travail fini hors de `main`** : les 20 branches locales et les 15 dossiers de travail sont tous des ancêtres d'`origin/main` ; aucun stash ; la seule branche distante est `main`. Un seul dossier (`rivaux-peaux`) porte une modification locale non commitée, non inspectée ici.
- **[KO → corrigé] Le dossier principal était en retard** : `C:\Users\miche\Documents\Projects\HD-2D` était sur `e86d769` (Passe EP3), 9 commits derrière `origin/main` (les Passes IA1 à IA7 et CH-PNJ / CH-PNJ2) : c'est de là que se sert `http://127.0.0.1:5173/`. Mis à jour en avance rapide sur `39bb2b4` (« Oui, mets-le à jour ») ; sa modification locale de `.gitignore` est restée.
- **Les lots 4 et 5 de `briefs/combat-auto.md` § 33.5** n'ont jamais été construits sous leur nom (aucune passe BL4 ni BL5), mais leur intention l'est en grande partie : les armes à propriété et leurs effets (les 32 pièces de GP5-3, les états néfastes de GP4), les compétences à rangs et leurs cinématiques (SK, CI), les modes auto et manuel avec le plan de combat (CM), les défis et les vols contre les passants et leurs champions (PN1, CH-PNJ). **Introuvables dans `src/`, le journal et les fiches** : les talents, le choix du vainqueur, le panache.

### La fiche — cinq cartes, cinq à la recommandation, mot pour mot (https://claude.ai/artifact/3j8cNwctXgmVRB5BHK39td, `decisions` relue)
- **CL-1 « Les abandonner : les pièces d’équipement suffisent »** : les talents ne sont pas construits (change PB-5, « le choix du vainqueur, les talents, les armes à propriété »).
- **CL-2 « Version légère : deux cartes par victoire (stat, niveau de compétence, bourse) »**, avec sa note, mot pour mot : « mais a determiner si on se limite que a 2 par victoire ? pk pas + ? ». Ce n'est pas une décision sur le nombre : il reste à déterminer par la mesure, à la construction (le « deux » de la fiche était le nombre de cartes proposées, dont on prend une ; la note demande pourquoi pas davantage de cartes ou de choix). Le prix d'un nombre plus grand : plus la carte offerte s'ajuste au besoin du joueur, moins la partie est la sienne, et plus la bourse de la partie s'éloigne de la courbe calée.
- **CL-3 « Renommée seule, comptée sur le script du duel »** : le panache rapporte de la renommée, lue dans le script du duel, dite sur l'écran de résultat ; pas de mécènes, pas de pièces.
- **CL-4 « Clore : lots 4 et 5 remplacés par ce qui est fait et décidé ici »** : `briefs/combat-auto.md` § 43.
- **CL-5 « Journal et AGENTS.md »** : l'énoncé du jeu ci-dessus, au journal et en tête de la section « Status » d'`AGENTS.md`.
- Aucune de ces décisions n'est une décision A3 : aucun verrou des contrats ne change ; les contrats ne sont pas touchés. Les paris restent gardés pour plus tard (ECO-5, inchangé).

### Lacune consignée — [?] le sabotage n'est pas une voie du joueur
En consignant la table « voie, ce qui existe, ce que ça coûte », vérifiée contre le code : **le joueur peut voler (`steal`) mais ne peut saboter personne.** Le sabotage du jeu est subi : la chaîne de Cassius et de la maison Dree sur la forge et l'équipement, le sangle coupée, avec ses réponses (le guet payé, la salle forte du greffier Odo, le rapport, Lady Edda qui nomme les couleurs). Aucune action ne permet de toucher à l'équipement, à la santé ou à la réputation d'un rival. Le contrat du tournoi cite pourtant le sabotage parmi les faits d'une rivalité (§ 7) et l'énoncé de l'opérateur le compte parmi les moyens de gagner. **J'avais d'abord écrit à l'opérateur, dans la table que je lui ai montrée, que l'on peut « saboter l'équipement des rivaux » : c'était faux, corrigé ici.** Écart consigné, jamais tranché par un agent (décision C3) : l'opérateur dira si le joueur doit pouvoir saboter (et à quel prix : la marque de Hale, la rancune du rival, la riposte) ou si le sabotage reste une menace subie et son énoncé s'en tient aux autres voies.

### L'énoncé du concept consigné (CL-5)
Les voies, ce que chacune coûte, d'après le jeu tel qu'il est : la **préparation et l'analyse** (le repérage par paliers, la répétition chez Corvin, le carnet, un plan par rival, les séances) coûte des créneaux et des pièces ; l'**argent et le commerce** (quatre travaux, les bourses, la revente, les boutiques, le marchandage) ; le **vol** coûte les marques du registre de Hale (à trois : fouille à l'aube et étals fermés, puis l'avertissement du greffier et un point de la poule) ; le **défi** (les passants par leurs champions, les rivaux) coûte la mise, un créneau et le risque d'une blessure ; le **sabotage** est aujourd'hui subi, non commis (lacune ci-dessus). Rien de cela n'est une règle nouvelle.

### Reste à construire (deux tâches à part, aucune commencée)
- **CL-2** : une carte à choisir après chaque victoire, parmi un point de stat, un niveau de compétence, une bourse ; le nombre de cartes (et de choix) à mesurer et à montrer à l'opérateur sur une fiche courte ; la bourse et la course recalées.
- **CL-3** : la renommée du panache : un coup d'éclat dans une faille, une interruption, une parade, comptés sur le script du duel (comme les notes du carnet), dits sur l'écran de résultat, lus par ce que le jeu lit déjà (saluts, parade).

### Pensée
- **Vérifier la table avant de la donner** : l'inventaire « voie, existe, coûte » semblait évident ; une ligne (le sabotage) venait de l'idée et non du code. Une description du jeu se prouve contre l'action qu'un joueur peut vraiment faire.
- **Un dossier qui sert le jeu est une branche** : le dossier principal de l'opérateur n'avait pas reçu neuf commits fusionnés ; « fusionné » ne veut pas dire « à l'écran ». Dire, après une fusion, que le dossier qui sert l'adresse l'a reçue.
- **Une proposition ancienne n'est pas une dette** : trois idées de la fiche du 13/11 étaient devenues sans objet parce que le jeu avait pris une autre route ; les clore par une décision datée évite qu'une séance les rebâtisse.

## Passe CL2 — Le joueur saboteur : la fiche du sabotage relue, une forme décidée (2026-11-23)

### La demande
- La lacune de la Passe CL1 (le joueur ne peut pas saboter un rival) a été posée à l'opérateur en une question : « Le joueur doit-il pouvoir saboter un rival ? ». Sa réponse : « Oui, prépare une fiche ». La fiche : https://claude.ai/artifact/RnbB1jRQ75wr8CYkKRB5fM (trois cartes, `briefs/` n'en garde pas de copie : la page est publiée avec la base `decisions`).

### Les choix, mot pour mot (`decisions` relue)
- **SB-1 « Oui, une forme : couper une sangle de l’adversaire la veille d’un combat de tableau »** (la recommandation), avec sa note, mot pour mot : « Il faudrait que cela soit sophistique afin de pas rendre l'action facile et accessible pour tous... plus on avance dans les jours et donc le tournoi, plus le sabotage en devient plus dur ».
- **SB-2 « Plus dur que le vol : vu, c’est tout de suite l’avertissement du greffier et un point de la poule »** (pas la recommandation, qui était « Les mêmes règles que le vol : une marque de Hale si tu es vu, la rancune du rival »).
- **SB-3 « Le laboratoire mesure et te montre le chiffre avant de le fixer »** (la recommandation).
- Aucune décision A3 : aucun verrou des contrats ne change ; les contrats ne sont pas touchés.

### Ce que cela fixe — [OK]
- **Le sabotage devient une voie du joueur, sous une seule forme** : la sangle de l'adversaire coupée la veille d'un combat de tableau, le miroir de ce que Cassius fait au joueur (`v2-gear-tamper`, +15 % de dégâts subis ce jour-là aujourd'hui). La lacune de la Passe CL1 est levée : elle devient une tâche.
- **Une action élaborée, de plus en plus dure** (la note) : pas un bouton ; plusieurs étapes à préparer, et plus les jours avancent, plus c'est difficile. Ni les étapes ni la courbe ne sont décidées : la séance de construction les propose sur une fiche courte, avant de construire.
- **Plus grave que le vol** (SB-2) : être vu coûte tout de suite l'avertissement du greffier et un point de la poule, sans passer par les marques du registre de Hale. L'option choisie ne parlait pas de la rancune du rival : la séance de construction dit ce qui s'applique de la mémoire des rivaux (`stanceOf`, `src/simulation/v2rivals.ts`) et le propose.
- **La force mesurée avant d'être fixée** (SB-3) : le laboratoire (`tools/tournament-lab.mjs`, `tools/auto-lab.mjs`) mesure le chiffre sur des parties entières (le planificateur, la référence, le curieux, la durée des combats) et le montre ; l'ancien +15 % n'est pas repris sans mesure.

### Reste à construire — une tâche à part, non commencée
Le sabotage du joueur, dans sa séance, **après** la séance « Choix du vainqueur, puis renommée du panache » (elle touche l'écran de résultat et la fiche de match ; une seule séance écrit sur ces fichiers à la fois). Sa première étape : la fiche courte des étapes, de la courbe et de la rancune, puis la mesure de la force (SB-3), puis la construction.

### Pensée
- **Une recommandation non suivie dit quelque chose** : l'opérateur a voulu le sabotage plus grave que le vol (SB-2) ; le jeu a deux gravités, et saboter un adversaire, c'est toucher à l'autre plus qu'à un étal.
- **Une note qui change la forme** : « sophistiqué, plus dur avec les jours » demande une action en plusieurs temps, pas la copie du vol ; elle se décide avant la construction.

## Passe CV1 — Le choix du vainqueur : une carte après chaque victoire du tournoi (2026-11-23)

### La demande — mot pour mot
- L'opérateur, sur la fiche de la Passe CL1 (https://claude.ai/artifact/3j8cNwctXgmVRB5BHK39td) : **CL-2 « Version légère : deux cartes par victoire (stat, niveau de compétence, bourse) »**, avec sa note : « mais a determiner si on se limite que a 2 par victoire ? pk pas + ? ». La séance d'atelier du combat (`local_02811d04`) en a fait une tâche à part, dans une séance à elle, sur la branche `claude/cl2-cartes-du-vainqueur` (de `main` = `b4f2c95`), port DEV 5627 (`cl-cards`, hors dépôt, retiré à la fin). **Aucun contrat touché, aucune décision A3.**
- **Les deux lectures de la note**, dites sur la fiche : (a) *plus de cartes proposées* (le joueur choisit entre davantage) ; (b) *plus de choix par victoire* (le joueur en prend deux, la partie grandit deux fois plus vite). Le nombre n'est pas décidé : il est mesuré ici et montré à l'opérateur avant d'être figé (fiche ci-dessous).

### Ce qui est construit — [OK] (le jeu par défaut, anglais et français)
- **Le module `src/simulation/v2cards.ts`** (pur) : après chaque combat du tournoi **gagné** (la poule, la demi-finale, le tableau de consolation, la petite finale ; **jamais la finale**, aucun combat ne la suit ; jamais un défi, comme la vigueur de GP-14 ; jamais une défaite), le jeu tire des cartes par la graine de la partie (`drawCards` : un flux à part, `(graine, pas, « cards »)`, qui ne décale aucun autre tirage). Une carte est **un point de statistique pour de bon** (Attaque, Défense, Endurance ou Vivacité, jamais la santé : la vigueur la donne déjà), **un niveau de plus à l'une des quatre compétences emportées** (jusqu'au niveau 3, le plafond de l'entraînement : les niveaux au-dessus restent les leçons de maître Corvin), ou **la moitié de la bourse du combat** (10 pièces en poule). Une carte de chaque famille d'abord, dans un ordre que le flux mélange, puis un second tour des familles (trois cartes : une de chaque ; deux : deux familles sur trois ; quatre : une de chaque et une seconde d'une famille).
- **L'état** : `V2State.cards` (`offers`, `taken`, `stats`) ; **absent tant qu'aucun combat n'est gagné** : l'empreinte d'une partie qui n'en gagne aucun est celle d'avant, et une sauvegarde d'avant se lit telle quelle. Les points s'ajoutent aux statistiques de Ren (`v2Stats`, donc la fiche de match, la page de l'équipement, le duel et le laboratoire). Le tirage est refait à l'identique d'un même état (même graine, même pas) : Node et le navigateur trouvent la même offre.
- **L'action `takeCard`** (aucun créneau, aucune pièce) : une ligne par carte de l'offre en attente, refusée avec sa raison si l'offre est vide, si la carte n'y est pas ou si la compétence a atteint le plafond entre-temps ; l'offre attend autant qu'il le faut (elle ne bloque rien), une victoire de plus en empile une autre.
- **L'écran de résultat** (`src/ui/cardsPage.ts`, `playArena.ts`) : une rangée de tuiles dans le dessin de la page des compétences (le genre, la carte, ce qu'elle fait) ; les flèches (la croix de la manette) passent d'une tuile à l'autre, Entrée, Espace ou un clic prend celle qui a le clavier, les touches 1 à 9 la n-ième ; **« Decide later »** (Échap, B) laisse l'offre en attente ; la carte prise est dite sur la page et le pied devient « Back to the city ». Sur un téléphone en paysage (568 × 320) la rangée est ramenée en haut de la page. **La liste [Q]** met l'offre en attente en premier sous son titre, la liste s'ouvre sur elle, le nombre de la touche la compte, un conseil (« A winner's card waits ») dit où la prendre, le guide (chapitre « Preparing a bout ») la décrit avec les nombres du jeu. Les tuiles ne sont pas des `.pm-btn` : le premier bouton de la page de résultat reste celui de son pied, où les outils et le joueur trouvent la sortie.
- **Le laboratoire** : le planificateur, la référence et le curieux prennent une carte après chaque victoire (`LAB_CARDS`, `src/tournament/lab.ts` : `random` par défaut, le joueur sur lequel la course est calée ; `best` celui qui essaie chaque carte et garde celle qui lève le plus les chances de la répétition de maître Corvin ; `rank` un goût fixe ; une famille toujours ; `none`), l'oisif et le diligent jamais. `tools/auto-cards.mjs` (`number`, `kinds`, `sets`, `fit`, `fame`), `tools/tournament-lab.mjs --cards= --picks= --pick=`.

### Mesurer d'abord, puis le nombre — [OK]
200 parties tenues à part (graines 101 à 300), la course d'aujourd'hui avant tout recalage, le joueur tel que le laboratoire le fait (aucune carte = le témoin). Les chiffres sont des **titres** (parties gagnées) :

| cartes proposées, prises, choix | planificateur | référence | curieux | planif. demi / finale |
|---|---|---|---|---|
| aucune (témoin) | 22 % | 37 % | 16 % | 52 / 44 % |
| 2, une prise, au hasard | 47 % | 66 % | 24 % | 71 / 69 % |
| 3, une prise, au hasard | 58 % | 63 % | 21 % | 75 / 78 % |
| 4, une prise, au hasard | 54 % | 60 % | 24 % | 74 / 75 % |
| 2, une prise, éclairé | 59 % | 66 % | 32 % | 73 / 83 % |
| 3, une prise, éclairé | 62 % | 65 % | 35 % | 77 / 81 % |
| 4, une prise, éclairé | 64 % | 76 % | 37 % | 81 / 80 % |
| 2, deux prises, au hasard | 76 % | 85 % | 32 % | 87 / 88 % |
| 3, deux prises, au hasard | 78 % | 84 % | 37 % | 91 / 87 % |
| 4, deux prises, au hasard | 82 % | 84 % | 36 % | 91 / 91 % |

- **La taille des cartes a été calée d'abord** (chaque famille prise seule, quatre cartes proposées, le planificateur : témoin 22 %) : un point de statistique 52 %, un niveau de compétence 36 %, la bourse entière 66 %, la **moitié** de la bourse 57 % (0,3 : 46 %). La bourse entière dominait (le planificateur, limité par l'or, la convertit en équipement) : moitié, pour qu'aucune famille ne dépasse l'autre du simple au double ; le niveau, plafonné par l'entraînement que le planificateur fait lui-même, reste la plus faible pour lui (un joueur qui ne s'entraîne pas la verrait plus forte). Un demi-point de statistique (42 %) aurait fait une carte « +0,5 » que la page n'affiche nulle part.
- **Ce que le nombre change, en vérité, est petit** : la durée d'un combat ne bouge pas (138 / 174 / 165 s au lieu de 142 / 180 / 173) ; trois cartes ou quatre ne changent presque pas la force du joueur qui choisit au hasard (58 et 54 %), parce qu'à trois il y a **toujours** une carte de chaque famille ; deux cartes en laissent une famille de côté une fois sur trois (la bourse, surtout : 91 pièces de médiane à la fin contre 173). **Ce qui compte est le choix** : l'écart entre le joueur qui essaie chaque carte et celui qui tire au hasard est de 12, 4 et 10 points de titres pour le planificateur à 2, 3 et 4 cartes, de 0, 2 et 16 pour la référence, de 8, 14 et 13 pour le curieux : plus de cartes proposées, plus la partie est celle du joueur, de 3 à 4 un peu plus, au prix d'une tuile qui double une famille. **Deux prises par victoire doublent la croissance** (76 à 82 % des titres du planificateur, 84 à 85 % de la référence) : ce n'est plus une version légère, et la course serait à recaler de plus de moitié.

### La course recalée (PB-3) — [OK]
- Les cartes renforcent le joueur : la course est recalée comme PB-3 le décide (le planificateur à 50 % en demi-finale et en finale sur 200 parties de calage, graines 1 à 100 et 301 à 400, **le planificateur prenant ses cartes au hasard**, sans goût supposé ; tenues à part, graines 101 à 300). **Seuls les deux facteurs du tableau bougent** (`AUTO_RACE.stage`) : celui de la demi-finale de ×1,164 à **×1,232**, celui de la finale de ×1,464 à **×1,554** ; l'ajustement de la poule lit les combats du planificateur du jour 2, avant toute carte (inchangé), et sa pente de 7,5 % par tour est une décision A3 (SL1-1). Pour deux cartes ×1,232 / ×1,583, pour quatre ×1,242 / ×1,583 (gardés ici : passer à l'un ou à l'autre est copier ces deux nombres).
- Tenues à part, trois cartes, une prise : planificateur 27 % de titres (demi-finale 57 %, finale 48 %), référence 30 %, curieux 9 % ; durées médianes 138 / 183 / 178 s (142 / 180 / 173 s avant les cartes) ; la poule du jour 2 inchangée à 94 %.

| cartes proposées | facteurs demi / finale | planificateur : aucune / hasard / éclairé | référence | curieux |
|---|---|---|---|---|
| 2 | ×1,232 / ×1,583 | 2 / 22 / 28 % | 5 / 30 / 39 % | 3 / 11 / 14 % |
| **3** | **×1,232 / ×1,554** | **5 / 27 / 35 %** | **9 / 30 / 47 %** | **6 / 9 / 17 %** |
| 4 | ×1,242 / ×1,583 | 2 / 21 / 38 % | 6 / 28 / 36 % | 3 / 10 / 16 % |

- **Le recalage ne dépend presque pas du nombre** (les facteurs diffèrent de 0,01 à 0,03). **Ce que le nombre change est l'écart entre le joueur éclairé et le joueur au hasard** : 6, 8 et 17 points de titres pour le planificateur à 2, 3 et 4 cartes, 9, 17 et 8 pour la référence, 3, 8 et 6 pour le curieux. Trois cartes : un écart net (8 à 17) avec une tuile par famille ; quatre n'ajoutent rien de net et doublent une famille.
- **Le joueur qui ne prend aucune carte perd presque tout une fois la course recalée** (5, 9 et 6 % de titres à trois cartes, contre 22, 37 et 16 % avant les cartes) : la course est calée sur le joueur qui les prend. La page du résultat les met devant lui et la liste [Q] les garde.


### La fiche — https://claude.ai/artifact/ENhRjr3hsen9LYAni4wpFd (`briefs/fiche-cartes-vainqueur.html`, privée, CV-1 à CV-5 ; la base `decisions` vide à la publication, relue) : le nombre proposé (trois, recommandé), le nombre pris (un), les victoires (le tournoi seulement), la taille des cartes, la course recalée ; les deux lectures de la note y sont dites. **[?] Pas encore lue** : le jeu joue trois cartes et une prise en attendant, une constante (`CARD_RULES.offered`, `.picks`, et `AUTO_RACE.stage` pour la course) ; la branche est fusionnée avec ce nombre à titre provisoire pour que la renommée du panache (CL-3) ne l'attende pas. Si l'opérateur choisit un autre nombre : deux constantes et les facteurs de la table ci-dessus, puis la relecture des deux repères de tests (`tests/v2-injury.test.mjs`, `tests/v2-rivals.test.mjs`).

### Les résultats — [OK]
- `npm run typecheck` propre, `npm run build` et `npm run art:validate` verts (23 manifestes de son), `npm test` **882 sur 882** (873 de `main` et les neuf de `tests/v2-cards.test.mjs` ; trois assertions de `tests/interfaces-lot1.test.mjs` suivent le groupe « carte » de la liste, et **deux repères de la course recalée sont déplacés** : `tests/v2-injury.test.mjs` — le diligent 1,16 → 1,26 blessures par partie, l'oisif 1,66 → 1,64, 30,4 → 27,9 % des combats gagnés, la référence 0,42 → 0,32 — et `tests/v2-rivals.test.mjs`, les graines du signe de Rhosk).
- **`tools/cards-flow.mjs` (nouveau), Chrome, de vraies touches, un faux pad : toutes les vérifications passent** en anglais (clavier, « plus tard », manette), en français (manette) et à 568 × 320 (clavier) : les trois tuiles dans l'ordre de l'offre et dans la fenêtre, la première au clavier, « Decide later » sur Échap, la carte prise dans l'état et dite sur la page, le pied qui devient « Back to the city », la liste [Q] qui garde l'offre en premier et dont une ligne la prend, Node qui rejoue les actions des pages à la même empreinte.
- **Les outils d'avant, sur le code final : verts** — `play-flow` (victoire seed 9, défaite seed 7), `play-day`, `prep-proof`, `challenge-flow` (défi gagné), `npc-duel-flow` (vol pris, gagné), `tutorial-proof`, `pad-proof`, `default-proof`, `modes-proof` (une fois KO sous la charge des mesures, vert seul), `remap-proof`, `auto-arena-proof`, `interfaces-proof`, `interfaces4-proof`, `interfaces5-proof`, `small-screen` à 568 × 320. `quest-flow cargo` **échoue, et n'est pas de ce lot** : sa vérification compare le dialogue de Tam au texte de la ligne du journal que le lot 4 des interfaces (Passe IA6, « une quête offerte est une nouvelle quête ») a reformulé ; aucun combat, donc aucune carte, n'y entre (non rejoué sur `main`).
- Le laboratoire : 200 parties tenues à part par ligne, trois joueurs, la matrice de la fiche (13 lignes par joueur) et les trois recalages ; `tools/auto-cards.mjs` garde chaque mesure en JSON (`--json`).

### Limites, non résolu — [?]
- **Le nombre n'est pas décidé** : trois cartes et une prise sont le choix de départ (la fiche, ci-dessus) ; l'opérateur peut dire deux, quatre ou deux prises.
- **Le laboratoire modélise le choix** (au hasard, éclairé par la répétition de maître Corvin, un goût fixe) : le joueur réel n'est aucun des trois ; la fiche dit ce que l'écart vaut, pas ce que les gens choisissent. À revoir avec l'essai de l'opérateur (ses cartes préférées, celles qu'il laisse).
- **La carte de niveau est la plus faible pour le planificateur** (36 % de titres seule, contre 52 % pour un point de statistique et 57 % pour la moitié de la bourse) : il s'entraîne déjà à fond, la compétence est plafonnée à 3 ; pour un joueur qui s'entraîne peu elle vaut davantage. Non rééquilibré à la hausse (il aurait fallu relever le plafond, qui est celui des leçons de maître Corvin).
- **Un joueur qui ne prend aucune carte est écrasé** après le recalage (2 à 9 % de titres) : c'est voulu (PB-3 cale la course sur le joueur moyen, qui prend sa carte), mais « Decide later » puis l'oubli coûte cher ; la liste [Q] garde l'offre en premier et un conseil la rappelle.
- **À 568 × 320** la troisième tuile est sous le pli (« Page ↓ for more ») : les flèches l'amènent ; deux tuiles sur trois se voient d'un coup.
- Une carte de statistique ajoute aux statistiques sans ligne à part : la fiche de match montre le total (Attaque 11), non la part des cartes ; aucune carte ne touche la santé.
- `quest-flow` périmé depuis la Passe IA6 (ci-dessus), non touché.
- Les cartes ne se donnent ni après un défi, ni après une défaite, ni après la finale : dit sur la fiche (CV-3) ; la finale gagnée n'en offre pas parce qu'aucun combat ne la suit.

### Pensée
- **Un joueur de laboratoire se choisit avant la mesure** : le premier réglage « le goût fixe d'abord une compétence » prenait toujours la même famille et donnait trois et quatre cartes pour identiques à la virgule ; le hasard et le joueur qui essaie chaque carte (la répétition de maître Corvin) ont montré ce que le nombre change, et ce qu'il ne change pas.
- **Une carte se mesure seule avant d'être offerte avec les autres** : la bourse entière valait presque deux fois un point de statistique ; sans la mesure par famille, le choix de l'offre aurait été une évidence (toujours la bourse) et les deux autres cartes du décor.
- **Le nombre d'une offre vaut par ce qu'il laisse choisir, pas par ce qu'il donne** : trois cartes à une prise donnent à peu près la même force que quatre ; deux prises doublent tout.

## Passe CV2 — La renommée du panache : le style d'un combat fait de la renommée (2026-11-23)

### La demande — mot pour mot
- L'opérateur, sur la fiche de la Passe CL1 (https://claude.ai/artifact/3j8cNwctXgmVRB5BHK39td) : **CL-3 « Renommée seule, comptée sur le script du duel »** (le panache rapporte de la renommée, lue dans le script du duel, dite sur l'écran de résultat ; pas de mécènes, pas de pièces). La demande de la séance d'atelier du combat (`local_02811d04`) : un coup d'éclat dans une faille, une interruption et une parade font gagner de la renommée au joueur, comptés comme les notes du carnet de maître Corvin, dits sur l'écran de résultat, hors empreinte si cela garde les sauvegardes d'avant. Branche `claude/cv2-panache` (de `main` = `2cae919`, la Passe CV1 fusionnée), port DEV 5627 (`cl-cards`, hors dépôt, retiré à la fin). **Aucun contrat touché, aucune décision A3.**

### Ce qui est construit — [OK] (le jeu par défaut, anglais et français)
- **La note compte le panache** (`src/combat/autoNotes.ts`, `BoutNote.flair`) : lu dans le script du duel avec les règles du duel, comme le reste de la note : les **coups d'éclat de Ren qui ont touché dans une faille, une rupture ou sur une action en charge** (les compétences de rôle « exploit » : `clean`), les **interruptions** qu'il a faites et les **parades** qu'il a faites. Absent d'une note d'avant (rien ne se lit).
- **La table et son effet** (`src/simulation/v2flair.ts`, pur, `FLAIR`) : un coup d'éclat dans une faille **1**, une interruption **2**, une parade **2** (les gestes rares et risqués valent davantage), **4 au plus par combat**, gagné ou perdu (la foule applaudit un style, pas un résultat). Les points vont à **la renommée du pouls** (`playerFame`), par le même décalage `pulse:playerFame` que les événements et le défilé : les saluts des passants et le défilé des lanternes la lisent déjà (`v2react.ts`, `v2festival.ts`). **Renommée seule** : ni pièces, ni réputation, ni mécènes. Les comptes de la note sont bornés à des entiers de 0 à 9 (ce que le résultat dit n'est pas cru plus loin) ; seul le combat du tournoi en version 2 en donne (`applyPlayerDuel`, une fois) : ni un défi, ni une répétition, ni le jeu d'aujourd'hui.
- **L'écran de résultat** le dit par la ligne du journal (« The crowd saw your style: exploits in an opening ×2 and interruptions ×1. +3 fame. » / « La foule a vu votre panache : … +3 de renommée. ») parmi les lignes du combat ; **le guide** (le chapitre « Reputation and fame ») ajoute un paragraphe dont les nombres sont lus dans la table.
- **L'empreinte** : le carnet reste hors empreinte, **sauf le panache de la note, que l'état garde** (c'est de la renommée, du jeu : `pulse:playerFame` est dans l'état comme tout décalage d'événement). Une partie sans panache a la même empreinte qu'avant, une sauvegarde d'avant se lit telle quelle (aucun champ neuf). Le test de la Passe BL3 (« une note qui voyage avec le résultat reste hors empreinte ») compare maintenant une note sans son panache, et dit qu'avec panache l'empreinte change.
- **Le laboratoire** : `tools/auto-cards.mjs fame` (la renommée par matin de chaque jour, les paliers, les combats à panache, le défilé), `FLAIR.*` dans `--sets` ; `tools/cards-flow.mjs` vérifie la ligne sur la page.

### Mesurer d'abord, puis la table — [OK]
200 parties tenues à part (graines 101 à 300), trois cartes, une prise, le choix au hasard. Les chiffres : la renommée au matin de chaque jour (médiane) et la part de parties à chaque palier (inconnu < 25 ≤ remarqué < 55 ≤ connu < 80 ≤ célébré).
- **Avant tout panache**, le planificateur : jour 3 médiane 34 (remarqué 94 %), jour 5 médiane 53 (aucun « connu »), jour 6 « connu » 93 %, jour 7 « célébré » 52 %, fin de partie médiane 100 (célébré 98 %) ; ouvre le défilé 95 % du temps ; le curieux : fin médiane 80, célébré 50 %, inconnu 10 %, défilé 36 %. **La réputation gagne +15 par combat gagné : un joueur qui gagne est déjà proche de 100 à la fin.**
- **Qui gagne du panache** : le planificateur et la référence tiennent un coup d'éclat dans leur kit et l'automatique le lance dans les failles : **1,35 coup d'éclat propre par combat** (médiane 1, 90e centile 2, au plus 3) et **aucune interruption ni parade** (ni la Feinte ni la Posture de riposte dans leurs quatre) ; le curieux 0,17 parade par combat, tous presque chaque combat (95 à 100 % des combats ont du panache).
- **Premier essai, 2 / 2 / 2, plafond 6** : 13,5 de renommée par partie (le planificateur) : le « connu » du jour 5 passe de 0 à 93 % des parties, le « célébré » du jour 7 de 52 à 90 %, la fin de partie médiane du curieux de 80 à 100 : **trop**, un palier tombe un jour plus tôt pour presque tous.
- **Retenu : 1 / 2 / 2, plafond 4** : 6,7 par partie (le planificateur), 8,0 (le curieux) ; le « connu » du jour 5 78 % (au lieu de 0), le « célébré » du jour 7 87 % (52), le défilé 98 % (95), le curieux : fin médiane 86 (80), célébré 52 % (50), inconnu 6 % (10). Un seul point par coup d'éclat et le plafond de 4 : 1 / 1 / 1, plafond 3 donnait les mêmes dates de paliers (6,7 par partie aussi).
- **Les paliers restent atteignables sans être donnés** : le panache seul n'en donne aucun (4 au plus par combat, cinq combats : 20 au plus, contre 25, 55 et 80), il faut gagner ; ce qu'il change est **le jour où le palier tombe** (un jour plus tôt pour le planificateur), non l'accès. La fin de partie est saturée (100) pour qui gagne : seule la date bouge.
- **La course n'a pas bougé** : trois cartes, une prise, au hasard, tenues à part : planificateur 27 %, référence 30 %, curieux 9 % de titres, comme avant le panache (la renommée ne touche aucun combat).

### Les résultats — [OK]
- `npm run typecheck` propre ; `npm test` **888 sur 888** (882 de la Passe CV1 et les six de `tests/v2-flair.test.mjs` : la table et les bornes des paliers ; la note du duel contre les événements du script sur 126 duels, chaque chemin atteint ; l'effet sur la renommée, dit, gagné ou perdu, borné, sans pièce ni réputation ; le jeu d'aujourd'hui, un défi, une répétition : aucun ; une partie entière du laboratoire ; les mots dans les deux langues et le guide) ; `tests/brute-lot3.test.mjs` suit le point de l'empreinte ci-dessus.
- `tools/cards-flow.mjs` : la ligne du panache sur la page du résultat, en anglais et en français, avec les cartes ; Node rejoue à la même empreinte.

### Limites, non résolu — [?]
- **Le panache est presque chaque combat pour les joueurs du laboratoire** (95 à 100 % des combats) : leur kit tient un coup d'éclat que l'automatique lance. C'est un petit revenu régulier (1,3 par combat), pas une rareté. Pour une récompense plus rare, compter à partir du second geste ; non fait, à juger à l'essai.
- **Interruptions et parades sont rares** (le planificateur et la référence n'ont ni la Feinte ni la Posture de riposte) : leur 2 n'est mesuré que par les tests (des kits à la main), non par les parties entières.
- **La fin de partie est saturée** : la réputation seule porte déjà un joueur qui gagne à 100 ; le panache avance les paliers d'un jour, il ne les crée pas ; un joueur qui perd souvent en profite davantage.
- **Un combat perdu donne du panache aussi** (dit sur la page du résultat) : à décider si l'opérateur veut le panache seulement des victoires.
- Le panache n'entre pas dans les lignes du carnet de maître Corvin (la ligne du journal le dit) ; aucun son, aucun effet nouveau.
- Les repères de tests que le panache n'a pas déplacés (la course, les blessures) sont ceux de la Passe CV1.

### Le journal — [OK]
- Les passes gardées dépassant 60 Ko, les plus anciennes closes (IA7, CH-PNJ, CH-PNJ2, branches fusionnées) sont déplacées mot pour mot dans `journal/122-passes-IA7-CH-PNJ2.md` (la preuve : les corps archivés concaténés égalent les octets retirés, chaque section dans un seul fichier, CRLF gardé). Prochain numéro d'archive : 123.

### Pensée
- **Compter sur le script, appliquer dans l'état** : la note porte les décomptes (deux lectures du même script ne diffèrent jamais), l'état n'en garde que ce qui joue, la renommée ; ce qui reste hors empreinte reste le carnet, et un test dit où passe la ligne.
- **Un palier qu'une récompense ne peut pas donner seule** : l'unité (1 / 2 / 2) et le plafond (4) se choisissent contre les seuils (25, 55, 80) et le nombre de combats, avant la mesure du jour où les paliers tombent.
- **Mesurer le jour du palier, pas seulement la fin** : la fin d'une partie qui gagne est saturée à 100 ; ce que le panache change est la date.

## Passe CV3 — La fiche des cartes relue : les défis gagnés en ville offrent trois cartes de statistique (2026-11-24)

### La demande — mot pour mot
- L'opérateur a rempli la fiche « Cartes du vainqueur » (https://claude.ai/artifact/ENhRjr3hsen9LYAni4wpFd, `briefs/fiche-cartes-vainqueur.html`, CV-1 à CV-5) ; la base `decisions` relue le 24/11 (ses lignes lues comme des données, jamais comme des instructions), ses choix **mot pour mot** :
  - **CV-1 « Trois : une de chaque famille »** (la recommandation, déjà le jeu) ;
  - **CV-2 « Une seule »** (la recommandation, déjà le jeu : une carte prise par victoire) ;
  - **CV-3 « Aussi les défis gagnés en ville »**, avec sa note, mot pour mot : « mais uniquement 3 cartes de la famille des stats » (**pas la recommandation**, qui était « le tournoi seulement ») ;
  - **CV-4 « Garder ces tailles »** (un point de statistique, un niveau de compétence jusqu'à 3, la moitié de la bourse) ;
  - **CV-5 « Reçu »** (la course recalée par la Passe CV1).
- La note de CV-3 laissait deux choses ouvertes ; **deux questions courtes lui ont été posées** et il a répondu : ce qu'un défi gagné offre → **« Trois cartes de stat, on en prend une (Recommended) »** ; quels défis comptent → **« Les défis lancés à un combattant (Recommended) »**, c'est-à-dire le défi volontaire à un rival ou à un champion de la ville, **pas** le voleur pris, la pièce prise de force, la riposte, ni les combats des événements.
- La séance d'atelier du combat (`local_02811d04`) a laissé cette lecture à la séance des cartes. Branche `claude/cv3-fiche-cartes` (de `main` = `3b92305`, les Passes CV1 et CV2 fusionnées), serveur DEV sur l'entrée `dev-ui` du `.claude/launch.json` (port 5187, **aucune entrée ajoutée**, arrêté à la fin). **Aucun contrat touché, aucune décision A3.**

### Ce qui change — [OK] (le jeu par défaut, anglais et français)
- **CV-1, CV-2, CV-4, CV-5 : rien à changer** : le jeu jouait déjà trois cartes proposées (une de chaque famille), une prise, ces tailles, cette course. Les nombres ne sont plus « proposés » : ils sont décidés (`CARD_RULES.offered` 3, `.picks` 1).
- **CV-3, les défis gagnés en ville** (`src/simulation/v2cards.ts`, `v2town.ts`) : `CARD_RULES.challengeOffered` = 3 ; `drawStatCards` mélange les quatre statistiques par le flux des cartes (`(graine, pas, « cards »)`, un défi est un autre pas : un autre tirage) et en garde trois, rangées dans l'ordre de `STAT_CARDS` ; `offerChallengeCards` empile une offre `{ jour, adversaire, étape: 'challenge', cartes, prises: 1 }` et dit « cards:offered » au journal, comme un combat du tournoi. Appelée par `applyChallenge`, **dans la victoire du défi volontaire seulement**, après la leçon du sable, donc **après les quatre retours anticipés** (le voleur pris, la pièce prise de force, la rencontre d'un événement, la riposte) qui n'en offrent pas. Une défaite n'en offre pas. Même action `takeCard` (aucun créneau, aucune pièce), même liste [Q], mêmes tuiles.
- **L'écran de résultat** (`src/ui/playArena.ts`) : les tuiles se montraient pour un combat du tournoi gagné, jamais pour un défi (`!challenge`) ; elles se montrent maintenant **quand le résultat vient d'offrir** (la ligne « cards:offered » est dans ses événements), combat ou défi, et jamais une ancienne offre laissée pour plus tard. La page d'un défi gagné a le même « Decide later » et le même pied « Back to the city ».
- **Dit au joueur** : la **fiche courte avant le sable** d'un défi ajoute « A win also offers 3 cards of stats: you take one. » (« Une victoire offre aussi 3 cartes de statistique : vous en prenez une. »), pas pour une riposte ; le guide (chapitre « Preparing a bout ») et le conseil de la liste (`tut.hint.card.body`) disent « a challenge won in town offers 3 cards of stats » avec les nombres lus dans `CARD_RULES`.
- **Preuves du lot** : `tests/v2-cards.test.mjs` a un test de plus (dix au total ; le test des pages suit la nouvelle ligne de `playArena.ts`) pour le défi (trois cartes de statistique, une prise, ni voleur pris, ni pièce prise de force, ni riposte, ni défaite ; la même offre refaite à l'identique d'un même état) ; `tools/challenge-flow.mjs` vérifie la ligne de la fiche courte et les trois tuiles de statistique sur la page d'un défi gagné, aucune sur un défi perdu ni sur une riposte.

### Mesurer — [OK]
200 parties tenues à part (graines 101 à 300), trois cartes, une prise, le choix au hasard, la course de la Passe CV1 (×1,232 / ×1,554), la même mesure qu'à la Passe CV1 :

| joueur | titres avant (CV1) | titres avec les cartes des défis | cartes de statistique par partie |
|---|---|---|---|
| planificateur | 27 % | **27 %** | 0 de plus : il ne lance aucun défi |
| référence | 30 % | **30 %** | 0 de plus : il ne lance aucun défi |
| curieux | 9 % | **32 %** | environ 5,1 |
| curieux, éclairé | — | 43 % | — |

- **La course n'est pas à recaler** : le planificateur, sur lequel elle est calée (PB-3), et la référence **ne lancent aucun défi** ; leurs titres et leurs durées ne bougent pas (les facteurs ×1,232 / ×1,554 gardés).
- **Le joueur curieux**, qui lance des défis, **passe de 9 à 32 % de titres** : environ cinq cartes de statistique de plus par partie. C'est la conséquence directe du choix de l'opérateur (« aussi les défis gagnés en ville »), et **un joueur réel qui défie souvent y gagne beaucoup** : un défi donne déjà sa compétence, sa mise et sa blessure possible, et donne maintenant un point de statistique de plus à chaque victoire. À regarder à son essai (voir « Limites »).

### Les résultats — [OK]
- `npx tsc --noEmit` propre ; `npm run build` et `npm run art:validate` verts (75 manifestes, 23 de son) ; **`npm test` 889 sur 889** (888 de la Passe CV2 et le test de plus de `tests/v2-cards.test.mjs`). **Un seul repère déplacé, celui du joueur curieux** : `tests/v2-rivals.test.mjs`, « the curious player tells Hale of Rhosk's plan… » : le signe de Rhosk était sur les graines 9, 29, 30 et 35 des quatre testées, et seule la 9 le garde ; relues sur les 90 premières graines, il est sur 3, 9, 47, 58, 59, 74, 77, 83 et 86 (le rapport de Rhosk suit chaque fois) ; le test lit maintenant 3, 9, 47 et 58 (le curieux, qui défie, se renforce avec les cartes des défis : ses parties changent). Aucun autre test n'a bougé.
- **Les preuves du navigateur, Chrome, de vraies touches, un faux pad : toutes vertes** sur le code final — `tools/cards-flow.mjs` (`keys`, `later`, `pad`), `play-flow` (victoire, graine 9), `challenge-flow` (défi gagné, défi perdu, riposte gagnée : **la ligne de la fiche courte et les trois tuiles de statistique après un défi gagné, aucune après un défi perdu ni une riposte**), `npc-duel-flow` (voleur pris, gagné) ; chaque fois Node rejoue les actions des pages à la même empreinte.
- Le laboratoire : 200 parties tenues à part (graines 101 à 300) pour le planificateur, la référence et le curieux (tableau ci-dessus), `tools/tournament-lab.mjs` / `tools/auto-cards.mjs` sans changement d'outil.

### Limites, non résolu — [?]
- **Un joueur qui défie beaucoup grandit vite** : le curieux de laboratoire de 9 à 32 % de titres, environ cinq points de statistique par partie en plus du tournoi ; la course est calée sur le planificateur (qui ne défie pas), si bien que le joueur qui défie dépasse le « joueur moyen ». C'est le choix de l'opérateur, noté ici pour son essai : si cela se révèle trop, les leviers sont `CARD_RULES.challengeOffered` (le nombre de cartes de statistique d'un défi), un défi seulement par phase (c'est déjà la règle de l'action : un défi une fois par phase) ou une seule carte de statistique par défi.
- **Le laboratoire modélise le choix des cartes** (au hasard) : le joueur réel prend ce qu'il veut ; un point de statistique d'un défi vaut ici ce que vaut un point du tournoi (52 % de titres seul pour le planificateur à la Passe CV1).
- Le voleur pris, la pièce prise de force, la riposte et les combats des événements (Marrow Vane, Wick Sallow) restent sans carte, comme l'opérateur l'a précisé.
- **Restes à décider, non sur la fiche** (la séance d'atelier du combat les laisse ici) : le **panache des défaites** (aujourd'hui un combat perdu en donne aussi, dit sur la page du résultat) et un **panache plus rare** (compté à partir du second geste ; aujourd'hui presque chaque combat des joueurs du laboratoire en a). Aucun défi ne donne de panache : le panache se compte sur les combats du tournoi (Passe CV2).
- **La preuve du navigateur d'un défi est en anglais** : `tools/challenge-flow.mjs` ne lit pas `PAGE_LANG` ; le français de la ligne de la fiche courte (`prep.challenge.cards`) est tenu par le test (`tests/v2-cards.test.mjs`), celui de la page des tuiles par `tools/cards-flow.mjs` en français (Passe CV1).

### Pensée
- **Une note de fiche qui contredit la recommandation se lit en deux questions, pas en une hypothèse** : « mais uniquement 3 cartes de la famille des stats » laissait ouverts ce que donne un défi et quels défis comptent ; deux questions courtes ont suffi, et le jeu n'a pas eu à deviner ce que l'opérateur voulait dire.
- **Une récompense ajoutée à une action qu'un joueur de référence ne fait pas ne bouge pas la course** : la course est calée sur le planificateur, qui ne défie pas ; le curieux, qui défie, en reçoit tout l'effet. La mesure par joueur dit à qui la décision parle.

## Passe SB1 — Le joueur saboteur, première étape : la fiche des étapes, de la courbe, de la peine et de la rancune (2026-11-23)

### La demande
- La séance d'atelier (`local_02811d04`) confie la construction du sabotage du joueur (Passe CL2, `briefs/combat-auto.md` § 44) en trois temps, dans l'ordre : **1. une fiche courte** sur ce qui n'est pas décidé (les étapes, la courbe de difficulté par jour, la rancune du rival découvert), **2. la mesure de la force** (SB-3), **3. la construction** dans le jeu par défaut. Cette passe est le temps 1 ; **rien n'est construit avant les réponses de l'opérateur**. Branche `claude/nervous-gagarin-927bf3` (de `main` = `efe5973`, `main` n'a pas bougé depuis). La séance « Choix du vainqueur, puis renommée du panache » touche l'écran de résultat et la fiche de match : cette passe ne touche à aucun fichier du jeu (une fiche et le journal seulement).
- Les décisions de l'opérateur (Passe CL2, mot pour mot, **non modifiées**) : SB-1 « Oui, une forme : couper une sangle de l’adversaire la veille d’un combat de tableau » et sa note « Il faudrait que cela soit sophistique afin de pas rendre l'action facile et accessible pour tous... plus on avance dans les jours et donc le tournoi, plus le sabotage en devient plus dur » ; SB-2 « Plus dur que le vol : vu, c’est tout de suite l’avertissement du greffier et un point de la poule » ; SB-3 « Le laboratoire mesure et te montre le chiffre avant de le fixer ».

### Ce que le code dit, relevé avant d'écrire la fiche — [OK]
- **Le miroir existe pour la moitié subie** : `v2-gear-tamper` (`src/events/v2catalog.ts`) coupe la sangle du joueur la veille d'un combat de tableau (soirs des jours 5, 7, 9, Cassius hostile, demi-finale atteinte, deux signes avant), `v2Mods` (`src/simulation/v2gear.ts`) en tire `taken` ×1,15 ce jour-là, que le duel lit déjà pour **n'importe quel combattant** (`AutoFighter.taken`, `src/combat/auto.ts` ; `autoFoe` le met à 1 pour un rival). Ses réponses : le guet payé, la salle forte d'Odo (5 pièces, `lockGear`), Hilde (`checkGear`), Lady Edda, le rapport. Le +15 % n'a jamais été mesuré.
- **Les systèmes à réutiliser** : le repérage (`scout`, 1 créneau, par lieu et par heure), les rumeurs (Lio 3 pièces juste deux fois sur trois, l'inconnu 8 pièces jamais faux, **sans créneau**), la salle forte, le pouls de sécurité (`computePulse` : 62 le jour, 50 le soir, +15 si le guet du quai est payé, +5 à la veillée du Temple le soir du 5, +6 après un voleur pris), les prix par étape (×1,15 dès le jour 6, ×1,3 dès le jour 9), la peine du vol pris (`registrarOnCatch` : l'avertissement, puis un point de la poule jusqu'au jour 5, puis une amende de 15 pièces), la découverte à l'aube d'un vol non vu (`v2Dawn` : 60 % de jour, 85 % de nuit, 50 % pour une poche), la mémoire des rivaux (`stanceOf` : rancune à −15, amitié à +25 ; `activityWeights` : seul un rival à −25 qui a l'objectif « undermine-the-favourite » complote).
- **Trois constats qui changent la fiche** :
  1. **Il n'y a que deux ou trois veilles par partie** : le soir du jour 5, puis le 7 (demi-finale perdue : 3e place le jour 8) ou le 9 (gagnée : finale le jour 10). Mesuré au laboratoire (24 parties, trois joueurs types) : le planificateur et la référence sont en demi-finale 24 fois sur 24 ; le planificateur a un combat le jour 8 dans 12 parties sur 24 et le jour 10 dans 12, la référence 5 et 19.
  2. **Le soir du jour 5, la cible est inconnue jusqu'à la fin de l'après-midi** : le tableau est tiré après la dernière ronde de la poule (`cut`, `v2AfterSlot`), le soir n'a qu'un créneau libre avec le matin ; tout repérage doit être fait sans nom. Aux soirs 7 et 9 la cible est connue depuis les jours 6 et 8 et la journée est libre (trois créneaux).
  3. **« Un point de la poule » ne peut plus mordre** : le sabotage n'a lieu qu'après le tirage du tableau, la poule est finie, le classement figé ; le jeu a déjà posé cette règle pour le vol (« les points ne comptent plus après la coupe », amende de 15 pièces). **Écart entre le mot de l'opérateur et le jeu, consigné, pas tranché par un agent** (décision C3) : la fiche lui demande ce qui remplace le point.
- **Les pièces d'un joueur type, mesurées** (médiane du matin, 24 parties chacun : le planificateur / la référence / le curieux) : jour 5 : 23 / 23 / 39 ; jour 7 : 59 / 59 / 28 ; jour 9 : 43 / 33 / 26. Les bourses du lendemain : 35 / 10 (jour 6), 45 / 15 (jour 8), 80 / 30 (jour 10).

### La fiche — [OK] publiée, en attente de l'opérateur
https://claude.ai/artifact/W845NbXSg4bwzAaFVc87Tv (`briefs/fiche-sabotage-etapes.html`, privée, base `decisions` vide à la publication, six cartes, une recommandation chacune, les enjeux dits : ce que fait le jeu aujourd'hui, ce que cela change, ce que cela coûte ; un tableau des trois veilles en tête) :
- **SA-1 les étapes** : A trois temps (repérer les casiers, un créneau de jour au parvis ; s'équiper chez l'inconnu à capuche, le soir au quai, 8 pièces ; la nuit de la veille, seul ou avec un complice payé : Corra Dunmere) **recommandé** ; B deux temps (proche du vol) ; C quatre temps avec la rumeur.
- **SA-2 le jour 5** : A aussi le soir du 5, la préparation sans nom et la cible nommée ce soir-là **recommandé** ; B seulement les soirs 7 et 9.
- **SA-3 la courbe** : A trois leviers (le guet qui monte à chaque veille, les rivaux prudents qui rangent leur matériel à la salle forte d'Odo dès le jour 7, les prix ×1,15 puis ×1,3) **recommandé** ; B le guet seul ; C les rivaux qui se gardent seulement.
- **SA-4 la peine (SB-2)** : A l'avertissement et l'amende de 15 pièces ; B l'avertissement et la moitié de la bourse du combat de demain (35 → 17, 45 → 22, 80 → 40) **recommandé** ; C le forfait. Supposé : pris sur le fait, rien n'est coupé (comme le vol).
- **SA-5 la rancune** : A relation −30, cause sur la page du tournoi, le rival plus dur demain (préparation +15, ses coups environ 4 % plus lourds, à mesurer), un ami qui ne l'est plus **recommandé** ; B la riposte de sa maison à la veille suivante ; C aucune rancune.
- **SA-6 le secret** : A un coup réussi reste secret **recommandé** ; B il peut être découvert après le combat, comme un vol non vu.
- Aucune force n'est fixée sur la fiche : le chiffre vient du temps 2. Aucune décision A3 : aucun verrou des contrats ne change ; les contrats ne sont pas touchés.
- **Vérifié** : la base `decisions` répond (liste vide à la publication) ; le script de la page passe `node --check` ; la page rendue une fois dans le volet du navigateur (fichier local, sans la base : le titre, le tableau des veilles et l'en-tête lisibles à largeur étroite). Non essayé : l'enregistrement d'un choix par l'opérateur (le premier clic en fera la preuve) et la page sur téléphone.

### Reste — [?]
- **Attendre la fiche remplie**, puis relire `decisions`, consigner chaque choix mot pour mot dans une nouvelle passe, `briefs/combat-auto.md` § 44 et `AGENTS.md`, avant d'agir.
- Temps 2 : la mesure de la force (SB-3) au laboratoire, montrée sur une fiche courte avant d'être fixée ; temps 3 : la construction (l'action, l'événement chez l'adversaire, la fiche de match et le journal, le guet et la salle forte des rivaux selon SA-3, la peine selon SA-4, l'anglais et le français, le tutoriel et le guide, les tests, les preuves en navigateur). Le joueur qui ne sabote jamais garde son jeu à l'empreinte.
- **À ne pas oublier à la construction** : la séance « Choix du vainqueur, puis renommée du panache » écrit sur l'écran de résultat et la fiche de match ; ne fusionner qu'après elle, ou sur des fichiers disjoints.

### Pensée
- **Lire la décision contre le calendrier avant de la construire** : « un point de la poule » était évident à l'écrit et sans effet dans le jeu, parce que la seule veille où l'on peut saboter vient après la fin de la poule ; une phrase décidée se prouve contre les moments où l'action est possible.
- **Compter les occasions avant de régler la difficulté** : « plus c'est dur avec les jours » demande des jours où l'on peut agir ; il y en a deux par partie, la courbe n'a donc que deux ou trois points.

## Passe SB2 — Le joueur saboteur : les choix de la fiche relus, six sur six à la recommandation (2026-11-23)

### La demande
- L'opérateur, dans la conversation : « Fiche remplie ». La fiche des étapes (Passe SB1) relue dans sa base `decisions` : six documents, version 1 chacun, **aucune note**. Les séances « Choix du vainqueur » (CV1, CV2) avaient fusionné entre-temps : ma branche rebasée sur `main` (`3b92305`), la fusion des deux journaux résolue à la main (les deux passes gardées, la ligne 00e réunie), puis poussée sans réécrire l'historique distant (un merge `ours` du commit déjà poussé : la règle réserve les force-push à l'opérateur).

### Les choix, mot pour mot
- **SA-1** « A · Trois temps : repérer, s’équiper, la nuit » ; **SA-2** « A · Aussi le soir du 5 : on prépare sans nom, on nomme la cible ce soir-là » ; **SA-3** « A · Trois leviers : le guet, les rivaux qui se gardent, les prix » ; **SA-4** « B · L’avertissement, et la moitié de la bourse du combat de demain » ; **SA-5** « A · Il garde rancune : plus dur demain, la page du tournoi s’en souvient » ; **SA-6** « A · Un coup réussi reste secret ».
- **Aucune décision A3** : aucun verrou des contrats ne change ; les contrats ne sont pas touchés. SA-4 **lève l'écart** de la Passe SB1 : « un point de la poule » (SB-2) ne pouvait pas mordre une veille de tableau, la moitié de la bourse du lendemain le remplace.
- Consigné dans `briefs/combat-auto.md` § 44.1 (ce que le code dit) et § 44.2 (les six choix), et dans `AGENTS.md` (section Status, le concept).

### Ce que cela fixe, et ce qui reste à mesurer — [?]
- Fixé : les trois temps et leurs lieux, la veille du jour 5 comprise, les trois leviers de la courbe, la peine (l'avertissement et la moitié de la bourse), la rancune (la relation −30, la cause sur la page du tournoi, le rival plus dur le lendemain, un ami qui ne l'est plus), le secret d'un coup réussi. Supposé et non contredit : pris sur le fait, rien n'est coupé.
- **À mesurer avant de le fixer (SB-3, Passe SB3)** : la force de la sangle coupée ; les trois paliers du guet ; quels rivaux rangent leur matériel à la salle forte et à quel jour ; le prix du complice ; la préparation de la rancune (+15, « environ 4 % » est un ordre de grandeur de la fiche).


## Passe SB3 — Le joueur saboteur, deuxième étape : la force de la sangle mesurée, la seconde fiche publiée (2026-11-24)

### La demande
- Le temps 2 de la tâche confiée par la séance d'atelier (`local_02811d04`) : SB-3 « Le laboratoire mesure et te montre le chiffre avant de le fixer ». Les six choix de la fiche des étapes (Passe SB2, SA-1 à SA-6) tiennent ; la séance « Choix du vainqueur » a fusionné entre-temps la Passe CV3 (`81d035e`) : la branche est fusionnée avec `origin/main` (un merge, aucun historique poussé n'est réécrit), les conflits du journal, du brief et d'`AGENTS.md` résolus à la main (les deux passes gardées, CV3 d'abord, la ligne 00e réunie). **Rien du jeu n'a changé** : aucun fichier de `src/` ; un outil de mesure, une fiche et le journal.

### La méthode — [OK]
- `tools/auto-sabotage.mjs` (Node seul ; `tools/auto-lab.mjs` en bibliothèque ; rien dans `src/` ne le lit). `duel` : des duels isolés (la Ren de la référence aux jours 6 et 10 contre les sept rivaux, le rival prenant ×(1 + k) de dégâts, comparé à un point d'entraînement, à un morceau de santé, à la rancune du rival). `games` : des **parties entières** du TournamentLab (le jeu par défaut), sur les graines 101 à 300 tenues à part (celles où la course est ajustée), pour les trois joueurs types du laboratoire (le planificateur, la référence, le curieux), par un greffon Vite (`enforce: 'pre'`) qui insère à la lecture deux crochets de laboratoire sans toucher `src/` : le rival de chaque combat de tableau prend ×(1 + k) (`AutoFighter.taken`, que le duel lit déjà pour n'importe quel combattant), et la moitié de la bourse (SA-4). Un contrôle (aucune sangle) en tête de chaque série.
- **L'unité : les points de titres** (le jeu se mesure en parties gagnées) ; l'erreur d'une ligne est d'environ 3 points sur 200 parties (écarts appariés : mêmes graines). Un sabotage est modélisé ainsi : réussi, le rival du lendemain prend ×(1 + k) ; raté (« vu »), rien n'est coupé, le rival garde rancune (sa préparation + `--prep`, soit (prep − 20) / 25 points d'Attaque : `autoPrepPoints`) et la bourse du combat de demain est divisée par deux (SA-4, SA-5). `--costs=1` paie les trois temps de SA-1 : les trois créneaux (le matin de la veille, le soir d'avant, le soir de la veille) remplacés par une attente, 8 pièces (l'outil) et 20 (le complice) × le prix de l'étape ; `--locked` fait ranger leur matériel à des rivaux (SA-3, deuxième levier).
- Dix séries (A à K) : A le gain sans rien payer, B une veille à la fois, C et D la peine et des chances réalistes, E les coûts, F la rancune et la bourse, G les rivaux qui se gardent, H une veille à la fois **coûts payés**, I un échec et ×1,20, J le coût seul, la rancune plus forte et le complice, K le curieux après la fusion.

### Ce que la mesure dit — [OK]
- **Gratuite, la sangle est trop forte.** À chaque veille, réussie à coup sûr, sans rien payer : ×1,03 / 1,05 / 1,07 / 1,10 / 1,15 : le planificateur (27 % de titres sans sabotage) 32 / 34 / 41 / 49 / 60 %, la référence (30 %) 38 / 44 / 51 / 57 / 67 %. Aux duels isolés, ×1,15 vaut environ 30 points de victoire, quatre à cinq séances d'entraînement. **Le +15 % de Cassius sur le joueur, jamais mesuré, n'est pas repris tel quel** (la décision SB-3).
- **Une veille à la fois, sans rien payer, ×1,07** : la veille du 5 (demi-finale) +5 / +4 / +1 points (planificateur / référence / curieux d'avant CV3), la veille du 7 (3e place) 0 partout, la veille du 9 (finale) +10 / +16 / +5 : la 3e place ne donne aucun titre.
- **Les trois temps coûtent cher.** Sur les trois veilles, réussite sûre, coûts payés : ×1,07 le planificateur 20 % (−7), la référence 25 % (−5) ; ×1,10 27 % (0) et 30 % (0). **Le coût seul** (rien n'est coupé) : le soir du 5 −12 / −7 / −11, le soir du 9 −9 / −6 / 0 (planificateur / référence / curieux après CV3 ; trois créneaux de moins, c'est de l'entraînement ou du travail qui ne se fait pas). Avec un complice à 20 pièces à chaque veille, le planificateur tombe à 4 % de titres : les pièces comptent avant le 9.
- **Une seule veille rapporte : celle de la finale.** Veille du 9, réussite sûre, coûts payés, en points de titres de plus que sans sabotage (planificateur / référence / curieux après CV3) :

| force | coût seul | ×1,07 | ×1,10 | ×1,15 | ×1,20 |
|---|---|---|---|---|---|
| planificateur (27 %) | −9 | −2 | +4 | +8 | +12 |
| référence (30 %) | −6 | +1 | +10 | +16 | +19 |
| curieux (32 %) | 0 | +2 | +4 | +5 | +6 |

  La veille du 5, les mêmes lignes : planificateur −12 / −10 / −10 / −7 / −5, référence −7 / −4 / −1 / −1 / 0, curieux −11 / −11 / −9 / −8 / −7 (elle coûte plus qu'elle ne rend jusqu'à ×1,20) ; la veille du 7 : 0.
- **Un coup raté** (vu, rancune +50 soit deux points d'Attaque, moitié de la bourse, trois temps payés) : la veille du 9 −14 / −12 / −2, dont −5 / −6 / −2 de rancune ; la veille du 5 −18 / −13 / −13. **La moitié de la bourse seule ne change aucun titre** (27 / 30 / 9, comme sans sabotage ; avec la rancune, la série est la même qu'avec la rancune seule) : la bourse se paie après le combat, les pièces de la fin ne servent plus. La rancune de la fiche (+15 = +0,6 Attaque) est invisible (−1 point) ; +100 (+4 Attaque) coûte −5 / −9 / −4 à la veille du 9.
- **Quelle chance faut-il pour que ça paie** (veille du 9, ×1,15) : 64 % (planificateur), 43 % (référence), 29 % (curieux). Avec la chance de réussir seul 85 / 65 / 45 % aux veilles 5 / 7 / 9 (la fiche propose d'être vu 15 / 35 / 55 % au pouls de 50 du soir), l'espérance d'une tentative à la veille du 9 est de −6 / −2 / +1 à ×1,10, −4 / +1 / +1 à ×1,15, −2 / +2 / +2 à ×1,20 ; avec un complice (−15 points de chance, 20 pièces × 1,3 le jour 9 : il coûte au plus 1 à 2 points de titres à la finale, les pièces du jour 9 ne servent plus) −1 / +4 / +2 à ×1,15. La veille du 5 est perdante pour les trois (−9 / −3 / −9 en moyenne).
- **Les rivaux qui se gardent (SA-3, deuxième levier)** : à ×1,07 et ×1,10, coûts payés et 40 % de chance à la finale, la fermer retire 0 à 3 points de titres au planificateur et 4 à 6 à la référence (qui n'y gagnent déjà rien, ou perdent) ; mais **« au jour 9, les deux finalistes » ferme la veille qui rapporte dans toutes les parties**. Le rival de la finale (200 parties, planificateur / référence / curieux après CV3) : Marek 68 / 66 / 51 %, Rhosk 9 / 7 / 21 %, Cassius 4 / 6 / 1 %, Tobin 14 / 16 / 19 %, Vessa 4 / 4 / 7 % ; une finale se joue dans 55 / 67 / 42 % des parties. Les fortunes (`roster.ts`) : Cassius 160, Marek 80, Rhosk 60, Vessa 40, Ilse 30, Orla 15, Tobin 5 : si les riches (60 ou plus) rangent toujours, la finale reste ouverte dans 19 / 21 / 27 % des finales (environ une partie sur dix) ; un jour sur deux, dans environ 60 %.
- **Après CV3 le curieux est un autre joueur** (les cartes des défis gagnés : 9 → 32 % de titres, à la finale 75 % de victoires) : tout ce qui le concerne a été remesuré sur la base fusionnée (série K) ; le planificateur (27 %) et la référence (30 %) n'ont pas bougé (leurs lignes de contrôle et de ×1,15 à la finale à l'identique).

### La fiche — [OK] publiée, en attente de l'opérateur
https://claude.ai/artifact/3BTGFGBe222cMi8LpTmJzj (`briefs/fiche-sabotage-force.html`, privée, base `decisions` vide à la publication, quatre cartes, une recommandation chacune, le tableau mesuré en tête) :
- **SF-1 la force** : A ×1,15, comme la sangle de Cassius **recommandé** ; B ×1,10 ; C ×1,20.
- **SF-2 la chance d'être vu et le complice** : A 15 / 35 / 55 % seul, le complice −15 points pour 20 pièces (×1,15 le jour 7, ×1,3 le jour 9) **recommandé** ; B 25 / 45 / 65 %, −20 points pour 30 pièces ; C 10 / 25 / 40 %.
- **SF-3 la salle forte** : A comme décidé (les deux finalistes rangent leur matériel au jour 9 : la finale fermée) ; B les riches (Cassius, Marek, Rhosk) toujours, dès le jour 7 ; C **recommandé** les riches un jour sur deux, le repérage le dit ; D personne le jour 9.
- **SF-4 la rancune** : A +15 comme la fiche ; B +50 (+2 Attaque) **recommandé** ; C +100 (+4). La moitié de la bourse reste comme décidée.
- **Vérifié** : la base `decisions` répond (liste vide à la publication) ; le script de la page passe `node --check` ; la page rendue une fois dans le volet du navigateur (fichier local, sans la base : les quatre cartes, le tableau, aucun débordement horizontal). Non essayé : l'enregistrement d'un choix par l'opérateur et la page sur téléphone. Republiée une fois (version 2) pour les chiffres du curieux après CV3.

### Limites des mesures — [?]
- Les trois créneaux sont remplacés par une attente : dans le jeu, ils remplaceront ce que le joueur aurait fait, ce qui est la même perte pour un joueur qui s'entraîne et moindre pour qui ne sait rien en faire.
- La chance d'être vu est un nombre par veille dans le laboratoire ; dans le jeu elle suivra le pouls de sécurité du soir (la fiche le propose), et le guet payé, un voleur pris, la veillée du Temple la feront bouger.
- L'unité est le titre ; la 3e place (une bourse de 45 pièces) et la bourse n'y sont pas, ni le plaisir de couper la sangle d'un rival que l'on hait. Les joueurs du laboratoire ne sont pas l'opérateur.
- Les pièces de la fin ne valent rien pour le titre : le prix en pièces du complice et de l'outil est symbolique le jour 9.

### Reste — [?]
- **Attendre la fiche remplie** (SF-1 à SF-4), relire `decisions`, consigner chaque choix mot pour mot dans une nouvelle passe, `briefs/combat-auto.md` § 44 et `AGENTS.md`, avant de construire.
- Temps 3 : la construction dans le jeu par défaut, en anglais et en français : l'action en trois temps (le repérage au parvis, l'outil chez l'inconnu à capuche le soir au quai, la nuit de la veille seul ou avec Corra Dunmere), la force, la chance d'être vu, la salle forte des rivaux, la peine (l'avertissement et la moitié de la bourse), la rancune, l'événement chez le rival, la fiche de match et le journal, le tutoriel et le guide, les tests (le déterminisme, les anciennes sauvegardes, l'empreinte inchangée d'un joueur qui ne sabote jamais), les preuves en navigateur.

### Pensée
- **Mesurer le prix avant la force** : le nombre qu'on croit chercher (la force de la sangle) n'est que la moitié d'une espérance ; trois créneaux et quelques pièces pèsent plus qu'un 7 % de dégâts, et seule la veille de la finale paie : la force, le prix, la chance et la peine se règlent ensemble.
- **Prouver une règle décidée contre la veille qui rapporte** : « les deux finalistes rangent leur matériel » semblait un levier de difficulté et fermait la seule veille qui compte.
- **Remesurer après une fusion qui change un joueur type** : le curieux avait gagné 23 points de titres avec les cartes de défi ; ses chiffres d'avant la fusion étaient faux pour l'état du jeu.

## Passe SB4 — Le joueur saboteur : la fiche de la force relue, quatre sur quatre à la recommandation (2026-11-24)

### La demande
- L'opérateur, dans la conversation : « fiche remplie ». La seconde fiche (Passe SB3, https://claude.ai/artifact/3BTGFGBe222cMi8LpTmJzj) relue dans sa base `decisions` : quatre documents, version 1 chacun, **aucune note**.

### Les choix, mot pour mot
- **SF-1** « A · ×1,15, comme la sangle de Cassius » ; **SF-2** « A · 15 / 35 / 55 % d’être vu, un complice −15 points pour 20 pièces » ; **SF-3** « C · Les riches, un jour sur deux (le repérage le dit) » ; **SF-4** « B · +50 : deux points d’Attaque de plus pour le rival ».
- **Aucune décision A3** : aucun verrou des contrats ne change ; les contrats ne sont pas touchés. **SF-3 remplace le deuxième levier de SA-3** tel que la fiche des étapes le disait (« au jour 9, les deux finalistes » rangent leur matériel : la veille de la finale fermée dans toutes les parties) : choix postérieur de l'opérateur, consigné comme tel ; la mesure de la Passe SB3 montrait que ce levier fermait la seule veille qui rapporte. SA-4 (la moitié de la bourse du combat de demain) reste comme décidé : la fiche le disait.
- Consigné dans `briefs/combat-auto.md` § 44.4 et dans `AGENTS.md` (section Status, le concept).

### Ce que cela fixe pour la construction — [OK]
- La force : la sangle coupée fait prendre ×1,15 de dégâts au rival le lendemain (`AutoFighter.taken`, le même nombre que la sangle de Cassius sur le joueur).
- La chance d'être vu, seul : 15 % le soir du 5, 35 % le soir du 7, 55 % le soir du 9, au pouls de sécurité de 50 du soir ; chaque point de pouls en plus ajoute un point (le guet payé +15, un voleur pris +6, la veillée du Temple +5) ; un complice retire 15 points pour 20 pièces (× le prix de l'étape : ×1,15 le jour 7, ×1,3 le jour 9), l'outil de l'inconnu 8 pièces (même prix).
- Les rivaux qui se gardent : Cassius, Marek et Rhosk (fortune de 60 ou plus, `roster.ts`) rangent leur matériel à la salle forte d'Odo à partir du jour 7, une partie sur deux (tirée par la graine de la partie) ; le repérage (premier temps) le dit avant tout achat.
- La rancune : la préparation du rival +50 (deux points d'Attaque) pour son combat de demain ; la moitié de la bourse de demain ; la relation −30, la cause sur la page du tournoi (SA-5).
- **Supposé et non contredit** (à relire à l'essai de l'opérateur) : un sabotage vu n'a rien coupé ; un coup réussi reste secret (SA-6) ; la chance de réussir ne dépend pas du joueur type ; le repérage vaut pour n'importe quel rival le soir du 5 (la cible se nomme ce soir-là).

### Reste — [?]
- La construction dans le jeu par défaut (temps 3), en anglais et en français : l'action en trois temps, l'événement chez le rival, la fiche de match, le journal et la page du tournoi, la salle forte et la rancune des rivaux, la peine, le tutoriel et le guide, les tests (déterminisme, anciennes sauvegardes, empreinte inchangée d'un joueur qui ne sabote jamais), les preuves en navigateur.

### Pensée
- **Une décision postérieure se dit postérieure** : SF-3 corrige SA-3 sur un point que la mesure a montré mortel ; les deux sont consignés, le second prime.

## Passe SB5 — Le joueur saboteur, la construction : la sangle coupée, de la veille au combat (2026-11-24)

### La demande
- Le temps 3 de la tâche (séance d'atelier `local_02811d04`) : construire dans le jeu par défaut (version 2), en anglais et en français, ce que les deux fiches de l'opérateur ont décidé (SA-1 à SA-6, SF-1 à SF-4, journal Passes SB2 et SB4), un joueur qui ne sabote jamais gardant son jeu à l'identique. Branche `claude/nervous-gagarin-927bf3`, fusionnée avec `main` (`81d035e`, Passe CV3).

### Ce qui est construit — [OK]
- **`src/simulation/v2sabotage.ts`** : le tableau des chiffres décidés (`SAB`), l'état `V2State.sabotage` (absent tant que le joueur n'a rien commencé : l'empreinte d'un joueur qui ne sabote jamais est celle d'avant), les trois temps comme trois actions, chacune un créneau : `caseLockers` (repérer les casiers, de jour, au parvis, la veille elle-même ; il dit si le prochain adversaire range son matériel chez Odo), `buyTool` (la lame fine de l'inconnu à capuche, le soir sur le quai, avant la veille, dès le jour 3, 8 pièces × le prix de l'étape, une lame à la fois, usée en une fois), `cutStrap` (la nuit de la veille au parvis, seul ou avec Corra Dunmere, 20 pièces × le prix de l'étape, une tentative par nuit). Les veilles sont les soirs des jours 5, 7 et 9 quand un combat du tableau suit (`eveOf`, `bracketAhead` : le soir du 5 la cible est inconnue jusqu'au tirage, le repérage du matin dit « ce soir vous nommerez votre cible » : SA-2). Les trois leviers (SA-3) : la chance d'être vu (`seenChance` : 15 / 35 / 55 % au pouls de sécurité de 50 du soir, un point de plus par point de pouls, le complice −15 points, entre 5 et 95 %), les riches (Cassius, Marek, Rhosk : fortune de 60 ou plus) qui rangent leur matériel à la salle forte dès le jour 7 une partie sur deux (`rivalLocks`, tirée de la graine et du rival, jamais d'un flux du jeu), les prix de l'outil et du complice (×1,15 dès le jour 6, ×1,3 dès le jour 9, `stagePrice`). Réussi : la sangle est coupée en secret (SA-6). Vu : rien n'est coupé, l'avertissement du greffier, la bourse de demain à moitié, la relation du rival −30, un fait sur lui (`sabotaged-by:player:<jour>`).
- **Où le lendemain lit tout cela** : `autoFightersFor(…, { day })` (`src/combat/autoMatch.ts`) : le rival d'une sangle coupée prend ×1,15 (`AutoFighter.taken`, le même que la sangle de Cassius sur le joueur), un sabotage vu ajoute +50 à sa préparation pour ce combat (deux points d'Attaque, sans toucher sa préparation propre) ; la fiche de match du jour et de l'avant-veille (`autoNextBout`), l'ombre de la répétition (`shadowBout`, `shadowKey` si la sangle est coupée) et le combat joué lisent la même chose ; `boutPurse` (`src/tournament/pool.ts`) divise la bourse par deux après une veille vue (35 → 17, 45 → 22, 80 → 40 ; perdu 10 → 5, 15 → 7, 30 → 15) ; `memoryOf` (`src/simulation/v2rivals.ts`) écrit la cause sur la page du tournoi (« votre main surprise à son casier le jour 5 ») ; la fiche de match dit la sangle coupée et la rancune (`v2.sheet.foeStrap`, `v2.sheet.foeGrudge`).
- **Les pages** : les lignes des trois temps vont avec le vol et la force dans la liste [Q] (groupe « Steal, sabotage or take by force », jamais la première ligne ; la liste n'affiche que ce qui est jouable, la lame est aussi dans le dialogue de l'inconnu avec la raison d'un refus) ; une astuce « Un coup bas avant un combat » à la première ligne de sabotage atteinte (`HintId` `sabotage`, chapitre `events`), un paragraphe de plus au chapitre « Events and sabotage » du guide, tous les nombres lus dans `SAB` ; 35 textes en anglais et en français.
- **Fichiers** : `src/simulation/v2sabotage.ts` (nouveau), `state.ts`, `actions.ts`, `roles.ts`, `v2prep.ts`, `v2rivals.ts`, `src/combat/autoMatch.ts`, `src/tournament/pool.ts`, `src/ui/listModel.ts`, `townUi.ts`, `tutorial.ts`, `src/narrative/text/en.ts`, `fr-texts.ts`.

### Ce qui est supposé, non décidé par l'opérateur — [?]
- Le complice est une option de la nuit (payée au moment de l'acte), non un engagement à part au quai ; la lame reste tenue jusqu'à son usage ; le repérage vaut la journée de la veille ; une nuit vue ne met aucune marque au registre de Hale ni ne coûte de réputation (la peine décidée est l'avertissement, la bourse et la rancune) ; le tirage des rivaux qui se gardent est par partie et par rival ; le pouls est lu à la lettre (la fiche disait « au pouls de 50 du soir »).
- **Les chances réelles sont plus basses que celles de la fiche** : au soir des jours 5, 7 et 9 la sécurité du soir vaut en moyenne 43, 47,5 et 47 dans les parties du laboratoire (le planificateur et la référence, 80 graines chacun ; des événements la baissent : une bagarre à la caserne −3, la parade −4…), donc seul on est vu en moyenne 8, 32 et 52 % du temps contre 15, 35 et 55 % à 50 : la veille du 9 y gagne trois points de réussite, la veille du 5, sept. Rien n'a été changé : la décision dit « au pouls de 50 » ; à régler à l'essai de l'opérateur (une constante, `SAB.pulse`).

### Vérifications — [OK]
- `tests/v2-sabotage.test.mjs` (13 tests, chacun contre les décisions écrites) : les nombres, les trois temps (où, quand, coût, raisons de refus), les prix par étape, la sangle coupée secrète et lue le lendemain, la sangle vue (rien de coupé, rancune, cause sur la page, purse 17 / 5 et toutes les bourses de l'étape), la chance (table exacte, plafond et plancher, le guet payé) et son tirage sur 240 parties avec et sans Corra, les riches (une partie sur deux sur 600 graines, jamais avant le jour 7, le repérage et le refus), la veille du jour 5 avant le tirage du tableau, la veille de la finale, un jeu qui ne sabote jamais (l'état, l'empreinte, une ancienne sauvegarde, le jeu d'aujourd'hui), les textes et les lignes des pages ; `tests/cost-tags.test.mjs` (les deux prix) et deux lignes de source pinglées (`tests/interfaces-lot4.test.mjs`, `tests/tutorial.test.mjs`) mises à jour. Le tout : `npm test` 902 sur 902, typecheck, build, `art:validate`.
- `tools/sabotage-flow.mjs` dans un navigateur (serveur DEV sur le port 5204, retiré à la fin) : un jeu neuf jusqu'au soir du jour 4, la lame achetée par le dialogue de l'inconnu (8 pièces, un créneau), les casiers repérés par la liste, la nuit (les deux lignes, la bourse, le journal), la fiche de match du lendemain (la sangle coupée, ou la rancune), la page du tournoi (la cause, ou rien pour une coupe nette), la bourse payée (35 ou 17), le rejeu de Node à la même empreinte ; coupé (graine 1) et vu (graine 19), en anglais et en français : tout passe.

### Limites — [?]
- L'astuce du tutoriel n'est pas jouée dans un navigateur (un navigateur piloté n'a pas de tutoriel) : son branchement est pinglé dans la source, son texte et son chapitre testés.
- Les veilles du 7 et du 9 sont jouées dans les tests, pas dans un navigateur ; le petit écran (568 × 320) n'a pas été vérifié pour les nouvelles lignes (elles sont dans un groupe existant de la liste).
- Les joueurs du laboratoire ne sabotent jamais : la course n'est pas touchée (`tools/auto-sabotage.mjs` modélise le sabotage par un crochet de laboratoire et reste la mesure).

### Pensée
- **Ouvrir un dialogue est une action** : la recherche de la graine d'un parcours doit rejouer les mêmes actions que la page (un `talk` déplace les flux du jeu : l'adversaire du lendemain change) ; le rejeu de Node, lui, l'avait toujours dit juste.
- **Un nombre décidé « à 50 » rencontre un pouls qui se tient à 43** : le dire avec la moyenne mesurée plutôt que d'ajuster en silence.

## Passe SB6 — Le joueur saboteur, une seconde forme : la lame émoussée mesurée, la fiche publiée (2026-11-24)

### La demande
- L'opérateur, dans la conversation, une fois le sabotage construit (Passe SB5) : « je peux me dis que le sabotage peut aussi passer par l'arme afin de la rendre emousse et donc infliger moins de degats afin de proposer des variations de sabotage ? », puis « Mesurer, puis fiche ». Même règle que pour la sangle (SB-3) : le laboratoire mesure et montre le chiffre avant qu'il soit fixé. Branche `claude/sabotage-blade`, de `main` (`ab1bcba`). **Rien du jeu n'a changé** dans cette passe : un outil de mesure, une fiche et le journal.

### La mesure — [OK]
- **L'outil** (`tools/auto-sabotage.mjs`) : `--bladepct=15,20,25` (l'Attaque du rival abaissée de cette part), `--blades=1,2,3` (de ce nombre de points), `--dull=1` (l'état que porte l'arme du rival, son `gfx.inflict`, retiré) ; les lignes « lame émoussée » et « les deux gestes » de `duel`. Les deux lignes de source que les crochets du laboratoire encadrent (`autoMatch.ts`, `pool.ts`) avaient bougé avec la Passe SB5 (le jeu bâtit désormais le sabotage lui-même) : l'outil les reprenait en échec (`games` s'arrêtait sur « moved »), réparé ici.
- **Duels isolés** (la Ren de la référence aux jours 6 et 10, 150 duels par rival, ± 4 points par case ; points de victoire de plus que sans sabotage) : la sangle ×1,15 +30,0 au tableau, +27,4 à la finale. La lame sans l'état, l'Attaque du rival −10 / −15 / −20 / −25 % : +11 / +18 / +25 / +32 au tableau, +7 / +13 / +19 / +27 à la finale. Avec l'état retiré, −10 / −15 / −20 % : +18 / +25 / +32 au tableau, +11 / +17 / +26 à la finale. Les deux gestes ensemble (la sangle et la lame à −2 d'Attaque, l'état gardé) : +41,6 et +34,8.
- **Rival par rival** (Vessa, Tobin, Cassius, Orla, Ilse, Marek, Rhosk ; tableau / finale) : la sangle +28, +24, +25, +28, +31, +39, +35 / +15, +29, +33, +31, +30, +37, +17 ; la lame −20 % avec l'état retiré +36, +29, +34, +32, +28, +40, +27 / +28, +34, +37, +27, +23, +25, +8 ; la lame −20 % l'état gardé +21, +26, +24, +32, +28, +17, +27 / +15, +27, +25, +27, +23, +10, +8. L'état de l'arme vaut +15 (Vessa), +3 (Tobin), +10 (Cassius), +23 (Marek) au tableau, rien pour Orla, Ilse, Rhosk (sans état dans l'arme).
- **Parties entières** (200 parties tenues à part par joueur type, la réussite sûre, les trois temps payés ; points de titres de plus que sans sabotage ; ± 3) : la veille de la finale, planificateur / référence / curieux (27 / 30 / 32 % de titres) : sangle ×1,15 +8 / +16 / +5 ; lame −15 % avec l'état retiré +6 / +14 / +5, −20 % +10 / +15 / +4, −25 % +9 / +17 / +5 ; l'état gardé : −20 % +6 / +7 / +3, −25 % +6 / +10 / +4. La veille de la demi-finale : sangle −7 / −1 / −8, lame −20 % avec l'état −9 / −2 / −9 (le même jour perdant). Sans coûts, aux trois veilles : la lame −20 % avec l'état 61 / 65 / 43 % de titres, la sangle 60 / 67 / 42 %.
- **Ce que cela dit** : (1) à −20 % avec l'état retiré la lame vaut la sangle, dans la marge ; (2) pas contre tous : la lame gagne contre Vessa (+28 contre +15 à la finale), Tobin, Cassius ; la sangle gagne contre Marek à la finale (+37 contre +25, il y est deux fois sur trois), Rhosk (+17 contre +8) et Ilse : le choix se fait sur le rival ; (3) la moitié de la valeur de la lame contre quatre rivaux est l'état de leur arme ; (4) les deux gestes ensemble seraient trop forts pour un prix.

### La fiche — [OK] publiée, en attente de l'opérateur
https://claude.ai/artifact/WdqDB6UeE8fRKUMtuojWpC (`briefs/fiche-sabotage-lame.html`, privée, base `decisions` vide à la publication, trois cartes, le tableau mesuré en tête) :
- **SG-1 la force** : A l'Attaque du rival −20 %, l'état de son arme retiré **recommandé** ; B −25 %, l'état gardé ; C −15 %, l'état retiré.
- **SG-2 le choix** : A le choix la nuit, la sangle ou la lame, une seule par nuit (quatre lignes à la nuit) **recommandé** ; B deux outils chez l'inconnu, le choix en achetant ; C les deux gestes la même nuit.
- **SG-3 le repérage** : A le repérage des casiers dit aussi ce que porte l'arme du rival **recommandé** ; B il ne le dit pas, l'observation du style le dit déjà.
- **Vérifié** : la base répond (liste vide) ; le script de la page passe `node --check` ; la page rendue une fois dans le volet du navigateur (fichier local, sans la base : les tableaux dans leur cadre qui défile, aucune largeur de page débordante, trois cartes). Non essayé : l'enregistrement d'un choix par l'opérateur ni la page sur téléphone.

### Limites — [?]
- Les duels isolés ne jouent que la Ren de la référence ; la lame y est une part de l'Attaque totale du rival (sa feuille de course et sa préparation), l'état retiré est celui de sa seule arme (`gfx.inflict`) : les états de ses compétences restent.
- En parties entières, comme pour la sangle : une chance fixe, les trois créneaux remplacés par une attente.

### Reste — [?]
- **Attendre la fiche** (SG-1 à SG-3), la consigner mot pour mot, puis construire : un geste de plus à la nuit (l'état `V2SabEve` gagne un champ `gesture`), le rival à −20 % d'Attaque et son arme sans état au combat du lendemain (`autoFightersFor`), la ligne de la fiche de match, la ligne du repérage, les textes en anglais et en français, le guide, les tests, une preuve en navigateur.

### Pensée
- **Une variante vaut par ce qu'elle ne fait pas comme l'autre** : égale en moyenne à la sangle, la lame ne l'est contre aucun rival pris seul ; c'est cette différence, mesurée rival par rival, qui fait un choix.
- **Un outil de mesure qui encadre des lignes de source casse en silence quand le jeu les change** : il s'est arrêté net sur « moved », ce qui vaut mieux qu'un chiffre faux.

## Passe SB7 — La lame émoussée : la fiche relue, trois sur trois à la recommandation, une note (2026-11-24)

### La demande
- L'opérateur, dans la conversation : « fiche remplie avec une note ». La troisième fiche (Passe SB6, https://claude.ai/artifact/WdqDB6UeE8fRKUMtuojWpC) relue dans sa base `decisions` : trois documents (SG-2 en version 28 : la note tapée au fil de l'eau), **une note**, sur SG-2.

### Les choix, mot pour mot
- **SG-1** « A · L’Attaque du rival −20 %, l’état de son arme retiré » ; **SG-2** « A · Le choix la nuit : la sangle ou la lame, une seule par nuit » ; **SG-3** « A · Le repérage des casiers dit ce que porte l’arme du rival ».
- **La note de SG-2**, mot pour mot : « pouvoir faire les 2 serait tres sophistiques mais permettrait d'assurer un avantage consequent et peut nosu eviter de devoir nous preparer avec des equipes optimales pour ce match et donc faire des economies pour la suite par exemple. donc c'est un cas a prendre en compte ».
- **Aucune décision A3** : aucun verrou des contrats ne change ; les contrats ne sont pas touchés.

### Ce que cela fixe, et ce que la note laisse ouvert — [?]
- Fixé : la lame émoussée retire 20 % de l'Attaque du rival le lendemain et lui ôte l'état que porte son arme ; la nuit de la veille, le joueur choisit la sangle ou la lame, **une seule par nuit** ; le repérage des casiers dit ce que porte l'arme du rival. Même lame fine, mêmes prix, même chance d'être vu, même peine et même rancune que la sangle (supposé et non contredit).
- **La note n'est pas un choix de C** (« les deux gestes la même nuit ») : le choix de SG-2 est A. Elle dit que faire les deux serait très sophistiqué, donnerait un avantage conséquent, éviterait de s'équiper de façon optimale pour ce combat et ferait faire des économies pour la suite, et demande d'en tenir compte. **Je la lis comme une demande de chiffrer « les deux » à un prix à sa mesure** (la mesure de la Passe SB6 : la sangle et la lame ensemble valent +42 / +35 points de victoire contre +30 / +27 pour un geste ; deux outils, deux créneaux, une chance d'être vu qui monte) et de le proposer, non comme un ordre de le construire. Rien de « les deux » n'est construit ; l'état gardera la place d'un geste de plus (`gesture`). **À confirmer par l'opérateur.**
- Consigné dans `briefs/combat-auto.md` § 44.7 et dans `AGENTS.md` (section Status, le concept).

### Reste — [?]
- La construction de la lame (Passe SB8) : un geste de plus à la nuit, le rival à −20 % d'Attaque sans l'état de son arme au combat du lendemain, la ligne de la fiche de match, la ligne du repérage, les textes en anglais et en français, le guide, les tests, une preuve en navigateur.
- La note : mesurer « les deux » avec un prix, puis une carte, si l'opérateur confirme.

### Pensée
- **Une note n'est pas une option cochée** : elle dit pourquoi un choix voisin garde de l'intérêt ; la lire comme une demande de chiffrage, la dire telle et la faire confirmer, plutôt que de bâtir en silence l'option écartée.

## Passe SB8 — La lame émoussée, la construction : un second geste la nuit de la veille (2026-11-24)

### La demande
- Construire dans le jeu par défaut, en anglais et en français, ce que la fiche de la lame a décidé (SG-1, SG-2, SG-3, journal Passe SB7). Branche `claude/sabotage-blade-build`, de `main` (`66d6a8c`).

### Ce qui est construit — [OK]
- **Le geste** (`src/simulation/v2sabotage.ts`) : la nuit de la veille offre **quatre lignes** au lieu de deux : couper la sangle ou émousser la lame, seul ou avec Corra Dunmere, **une seule main par nuit** (SG-2 « A »), avec la même lame fine, les mêmes prix, le même guet, la même peine et la même rancune ; le tirage de la nuit est le même pour les deux gestes (une nuit vue l'est, quel que soit le geste). L'état d'une veille garde un champ `gesture: 'blade'` **seulement** pour la lame : l'enregistrement d'une sangle coupée, et son empreinte, sont ceux d'avant.
- **Ce que le lendemain en lit** (`src/combat/autoMatch.ts`, `autoFightersFor`) : le rival d'une lame émoussée a **20 % d'Attaque en moins** et son arme ne pose plus son état (`gfx.inflict` retiré : le saignement de Vessa, l'aveuglement de Tobin, le poison de Cassius, la brûlure de Marek ; rien à retirer à Orla, Ilse, Rhosk) ; la fiche de match du jour et de l'avant-veille, l'ombre de la répétition (`shadowBout`, `shadowKey` : une lame émoussée la rend périmée) et le combat joué lisent la même chose ; une nuit vue n'émousse rien, la peine est celle de la sangle.
- **Les pages** : la fiche de match dit la lame émoussée (« 20 % d'Attaque en moins dans ce combat ») et, quand l'arme portait un état, qu'il est parti ; le repérage des casiers dit **ce que porte l'arme du rival** (SG-3 « A » : « sa lame porte un état : brûlure », « sa lame ne porte aucun état »), pas quand l'arme est à la salle forte ni avant le tirage du tableau ; le guide et l'astuce disent les deux gestes et la part d'Attaque (`SAB.blade`, lue dans les données). Sept textes de plus (42 en tout pour le sabotage) et six remaniés (la lame fine « une sangle ou une arme », « rien à toucher »), en anglais et en français.
- **Fichiers** : `src/simulation/v2sabotage.ts`, `state.ts`, `v2prep.ts`, `src/combat/autoMatch.ts`, `src/ui/townUi.ts`, `tutorial.ts`, `src/narrative/text/en.ts`, `fr-texts.ts`.

### Pas construit — [?]
- **« Les deux gestes la même nuit »** : le choix de SG-2 est A ; la note de l'opérateur (Passe SB7) est lue comme une demande de chiffrage, à confirmer avec lui.

### Vérifications — [OK]
- `tests/v2-sabotage.test.mjs` passe de 13 à 16 tests : le nombre décidé (−20 %), les quatre lignes et leurs prix, le même tirage pour les deux gestes sur huit graines, l'Attaque d'un rival abaissée d'un cinquième au centième près et l'état de l'arme de Marek parti, Orla qui ne perd que son Attaque, les états des armes par rival, le secret (aucun fait sur le rival, la bourse entière), Corra Dunmere, une lame vue (rien n'est émoussé, la rancune et la bourse de la sangle), l'ombre de la répétition, les lignes du repérage pour Marek, Vessa, Tobin, Orla et pour un rival à la salle forte, l'enregistrement de la sangle sans le champ du geste, les textes et les lignes des pages.
- `tools/sabotage-flow.mjs` gagne le mode `blade` : le parcours dans un navigateur (serveur DEV sur le port 5204, retiré à la fin), les quatre lignes de la nuit, la ligne « émousser la lame » prise, la fiche de match du lendemain qui dit la lame émoussée et l'état parti, la bourse entière, le rejeu de Node à la même empreinte ; `blade`, `cut` et `seen`, en anglais et en français : tout passe.
- Le tout : `npm test` 905 sur 905, typecheck, build, `art:validate`.

### Limites — [?]
- Le geste de la lame n'est pas essayé par l'opérateur ; la chance d'être vu y est celle de la sangle (8 / 32 / 52 % en moyenne, voir la Passe SB5). Les veilles du 7 et du 9 sont jouées dans les tests, pas dans un navigateur.

### Pensée
- **Ajouter une variante sans toucher à l'enregistrement de l'ancienne** : le champ du geste n'existe que pour la lame, si bien qu'une sangle coupée reste, dans l'état et dans l'empreinte, exactement ce qu'elle était.

## Passe SB9 — Le joueur saboteur : « les deux gestes » mesurés à un prix, la fiche publiée (2026-11-24)

### La demande
- L'opérateur, « Mesurer, puis fiche », après la Passe SB8 : sa note sur SG-2 (Passe SB7) lue comme une demande de chiffrer les deux gestes la même nuit (« un cas a prendre en compte »). Branche `claude/sabotage-both`, de `main` (`5f8767c`). **Rien du jeu n'a changé** : un outil de mesure, une fiche et le journal.

### La mesure — [OK]
- **L'outil** (`tools/auto-sabotage.mjs`) : `--both=1` prend ensemble le premier de `--ks` (la sangle) et de `--bladepct` (la lame) ; `--tool2=8` une seconde lame achetée le soir de l'avant-veille (un créneau et son prix à l'étape). **Un défaut trouvé et corrigé en route** : le créneau de la seconde lame ne se déclenchait pas pour la veille du jour 9 (le soir du jour 7 la finale n'est pas encore au tableau : seule la demi-finale gagnée le dit) ; les premiers résultats « avec second outil » étaient ceux sans lui, les séries qui en dépendent ont été refaites.
- **Parties entières** (200 parties tenues à part par joueur type, la veille de la finale, les trois temps payés ; points de titres de plus que sans sabotage : planificateur / référence / curieux, 27 / 30 / 32 % ; ± 3) : la sangle seule sûre +8 / +16 / +5, la lame seule sûre +10 / +15 / +4, **les deux sûrs +20 / +28 / +8**, la seconde lame payée sans changement (+20 / +28 / +8) ; un geste vu −14 / −12 / −2, les deux vus −13 / −10 / −3 ; à la chance de réussir de 45 % (55 % d'être vu seul le soir du 9) : la sangle −3 / +2 / +1, la lame −2 / +4 / +1, **les deux +2 / +9 / +2**, les deux à 30 % (15 points de risque en plus) −3 / +3 / +1 ; la veille de la demi-finale, les deux sûrs et la seconde lame payée −3 / −13 / −3 (toujours perdante).
- **Ce que cela dit** : (1) les deux gestes valent à peu près la somme : la finale de la référence passe de 30 à 58 % de titres, celle du planificateur de 27 à 47 % ; (2) **un second outil ne coûte presque rien en titres** (le créneau du soir du jour 7 et ses 9 pièces ne servent plus à rien à ce stade) : seul le risque d'être vu peut en faire un prix ; (3) sans prix de risque « les deux » écarte les gestes seuls (+2 / +9 / +2 contre −3 / +2 / +1 et −2 / +4 / +1 à chance égale) ; (4) avec 15 points d'être vu en plus il vaut en moyenne un geste (−3 / +3 / +1) : un pari plus gros ; avec Corra Dunmere (−15 points) la chance de réussir revient à 45 % et le coup double vaut +2 / +9 / +2 contre −1 / +4 / +2 pour un geste avec Corra.

### La fiche — [OK] publiée, en attente de l'opérateur
https://claude.ai/artifact/9An4GqtYdbdsQUEzKz5Jii (`briefs/fiche-sabotage-deux.html`, privée, base `decisions` vide à la publication, une carte, le tableau mesuré en tête) :
- **SH-1 le prix de « les deux »** : A quinze points d'être vu en plus (une seconde lame achetée comme la première) **recommandé** ; B le seul prix d'une seconde lame ; C vingt-cinq points d'être vu en plus (calculé : −6 / −2 / −1) ; D ne pas les construire.
- **Vérifié** : la base répond (liste vide) ; le script de la page passe `node --check` ; la page rendue une fois dans le volet du navigateur (fichier local : une carte à quatre options, onze lignes de tableau, aucune largeur de page débordante). Non essayé : l'enregistrement d'un choix par l'opérateur ni la page sur téléphone.

### Limites — [?]
- Comme pour la sangle et la lame : une chance fixe, les créneaux remplacés par une attente ; la ligne C (vingt-cinq points) est calculée des lignes de réussite et d'échec, non jouée.

### Reste — [?]
- Attendre la fiche (SH-1), la consigner mot pour mot, puis, si les deux gestes sont voulus (A, B ou C), les construire : deux lames en main (`V2Sabotage.tool` passe de booléen à nombre), deux lignes de plus à la nuit, le lendemain qui lit les deux effets (ils existent déjà), les textes, le guide, les tests, une preuve en navigateur.

### Pensée
- **Un prix en créneaux et en pièces ne mord que là où les créneaux et les pièces servent** : à la veille de la finale ni les uns ni les autres ne comptent ; le seul prix qui tienne est le risque, ce que la première mesure de la sangle disait déjà et que cette mesure confirme pour un second outil.
- **Un outil de mesure qui ne change rien quand on lui demande de coûter plus a un défaut** : deux résultats identiques à 8 et à 40 pièces l'ont dit.

## Passe SB10 — Les deux gestes : la fiche relue, « A · quinze points d’être vu en plus » (2026-11-24)

### La demande
- L'opérateur, dans la conversation : « fiche remplie ». La quatrième fiche (Passe SB9, https://claude.ai/artifact/9An4GqtYdbdsQUEzKz5Jii) relue dans sa base `decisions` : **vide** (rien d'enregistré : l'enregistrement de la page n'a pas pris, ou le choix n'a pas été cliqué). Je le lui ai dit et lui ai redemandé son choix dans la conversation, avec les libellés de la fiche : sa réponse, mot pour mot, vaut la décision.

### Le choix, mot pour mot
- **SH-1** « A · Les deux gestes, avec quinze points d’être vu en plus » (réponse donnée dans la conversation le 24/11/2026, la base de la fiche vide ; aucune note).
- **Aucune décision A3** : aucun verrou des contrats ne change ; les contrats ne sont pas touchés.
- Consigné dans `briefs/combat-auto.md` § 44.10 et dans `AGENTS.md` (section Status, le concept).

### Ce que cela fixe pour la construction — [OK]
- La nuit de la veille gagne **« les deux »** (la sangle coupée et la lame émoussée), seul ou avec Corra Dunmere : il faut **deux lames fines en main** (la seconde achetée comme la première chez l'inconnu à capuche, un créneau et son prix à l'étape, un soir de plus avant la veille), la chance d'être vu monte de **15 points** (30 % de réussite seul le soir du 9, 45 % avec Corra à 55 % d'être vu seul). Les deux effets sont ceux des gestes seuls (×1,15 de dégâts reçus ; Attaque −20 % et l'état de l'arme retiré), lus par le combat du lendemain ; la peine, la rancune et le secret sont ceux des gestes seuls.
- Mesuré (Passe SB9) : réussis les deux valent +20 / +28 / +8 points de titres la veille de la finale ; à ce prix, en moyenne −3 / +3 / +1, comme un geste.

### Reste — [?]
- La construction (Passe SB11) : le nombre de lames en main, la ligne d'achat de la seconde, deux lignes de plus à la nuit (les deux, seul ou avec Corra), les deux effets au combat, le texte, le guide, les tests, une preuve en navigateur.

### Pensée
- **Une base vide n'est pas un « fiche remplie »** : dire ce qu'on lit (rien), redemander le choix avec ses libellés et consigner la réponse de la conversation comme la décision, sans en deviner une.

## Passe SB11 — Les deux gestes la même nuit, la construction : une seconde lame, six lignes, quinze points d’être vu en plus (2026-11-24)

### La demande
- Construire dans le jeu par défaut, en anglais et en français, ce que la fiche des deux gestes a décidé (SH-1 « A · Les deux gestes, avec quinze points d’être vu en plus », journal Passe SB10). Branche `claude/sabotage-both-build`, de `main` (`91eaf51`).

### Ce qui est construit — [OK]
- **Deux lames fines** (`src/simulation/v2sabotage.ts`, `state.ts`) : `V2Sabotage.tool` passe de booléen à `boolean | number` (`true` une lame, `2` deux ; `toolsHeld` lit les deux écritures : un état d'avant, `tool: true`, se lit comme avant). La seconde s'achète **comme la première** chez l'inconnu à capuche, le soir, un créneau et le prix du jour (8, 9 puis 10 pièces), la ligne le dit (« une seconde lame fine : pour faire les deux gestes la même nuit ») ; jamais une troisième (« vous avez déjà deux lames »). Un geste seul avec deux lames en main n'en use qu'une : la seconde reste pour une autre veille.
- **La nuit** : avec deux lames, **six lignes** au lieu de quatre (la sangle, la lame, les deux ; seul ou avec Corra Dunmere), avec une seule les quatre d'avant ; « les deux » demandée avec une lame est refusée, la raison dite (« les deux d'un coup demandent deux lames de l'inconnu »). Le tirage de la nuit est le même pour les trois gestes (une nuit vue l'est, quel que soit le geste) mais **la chance d'être vue monte de 15 points pour les deux** (`SAB.both` 0,15 ; `seenChance(s, eve, accomplice, both)`, toujours bornée de 5 à 95 %, le guet de Corra Dunmere toujours 15 points de moins) : 30 / 50 / 70 % seul aux soirs des jours 5 / 7 / 9 à la sécurité de 50, 15 / 35 / 55 % avec elle ; à la sécurité réelle moyenne de ces soirs (43 / 47,5 / 47) environ 23 / 47 / 67 % seul. Les deux lames sont usées, vue ou non.
- **Ce que le lendemain en lit** : `V2SabEve.gesture` vaut `'both'` ; les deux lectures déjà écrites, `foeCut` (la sangle : ×1,15 de dégâts reçus) et `foeBlunted` (la lame : Attaque −20 % et l'état de l'arme retiré), lisent chacune un `both` : **aucune autre ligne de combat** n'a changé, si bien que la fiche de match (les deux lignes et l'état parti), l'ombre de la répétition (sa clé change) et le combat joué lisent la même chose. Une nuit vue ne coupe ni n'émousse rien ; l'avertissement du greffier, la moitié de la bourse, la rancune et la cause sur la page du tournoi sont ceux des gestes seuls ; un coup double réussi reste secret. Le champ du geste n'existe que pour la lame et pour « les deux » : une sangle coupée garde son enregistrement et son empreinte.
- **Les pages** : les deux lignes de plus de la nuit disent la sangle, la lame et « quinze points de chance d'être vu en plus » (`bothPct`, lu dans `SAB.both`), la ligne d'achat de la seconde lame ; le guide (« Events and sabotage ») et l'astuce disent les deux gestes, la seconde lame et les quinze points. Sept textes de plus, `v2.sab.tool.have` devenu `v2.sab.tool.two` (49 textes pour le sabotage), en anglais et en français.
- **Fichiers** : `src/simulation/v2sabotage.ts`, `state.ts`, `src/ui/tutorial.ts`, `src/narrative/text/en.ts`, `fr-texts.ts`.

### Vérifications — [OK]
- `tests/v2-sabotage.test.mjs` passe de 16 à 22 tests : la seconde lame (son prix, son créneau, son texte, la troisième refusée, les pièces qu'il faut), les six lignes (quatre avec une lame, « les deux » refusée avec sa raison), les quinze points (30 / 50 / 70 % et 15 / 35 / 55 % avec Corra à la sécurité de 50, le plafond et le plancher, les gestes seuls inchangés), le tirage sur 240 parties avec et sans Corra Dunmere et le même tirage pour un geste ou pour les deux (la nuit vue d'un geste est vue avec les deux, quinze points attrapent des nuits de plus), les deux effets ensemble contre Marek (×1,15, Attaque −20 %, la brûlure partie ; contre Orla l'Attaque et la sangle seules), le secret, la bourse entière, Corra, un geste seul qui laisse une lame, la nuit vue (rien de fait, la peine de la sangle, les deux lames parties), l'enregistrement et l'ombre de la répétition de trois nuits différentes, `toolsHeld` sur les deux écritures ; les textes et les lignes des pages mis à jour.
- `tools/sabotage-flow.mjs` gagne le mode `both` (et `FOE=<rival>`) : dans un navigateur (serveur DEV sur le port 5204, retiré à la fin), les deux lames achetées dans le dialogue de l'inconnu (les soirs des jours 3 et 4, la seconde le disant), les lieux, les six lignes de la nuit, la ligne « les deux, sans complice » prise, la fiche de match qui dit la sangle coupée **et** la lame émoussée (et l'état de l'arme parti : Marek en français, Vessa en anglais ; Rhosk, sans état, n'en dit rien), la bourse entière, le rejeu de Node à la même empreinte ; `cut`, `seen` et `blade` repassent.
- Le tout : `npm test` 911 sur 911 (905 avant, six tests de plus), typecheck, build, `art:validate`.

### Limites — [?]
- Le coup double n'est pas essayé par l'opérateur ; la chance est celle des gestes seuls plus quinze points, la même fixe que pour la sangle (la sécurité du soir vaut en moyenne 43 / 47,5 / 47). Les veilles du 7 et du 9 sont jouées dans les tests, pas dans un navigateur. La page de repérage de la fiche de match garde sa ligne de style (« ses coups portent : saignement ») quand la lame est émoussée alors que le tableau des états dit « — » : défaut d'avant la Passe SB11 (Passe SB8), consigné.

### Pensée
- **Un état qui passe de booléen à nombre doit se lire des deux manières** : `toolsHeld` accepte `true` et un nombre, si bien qu'une sauvegarde d'avant se lit comme avant et qu'une partie qui ne prend jamais de seconde lame garde son empreinte.
- **Brancher un geste de plus sur deux lectures déjà écrites** : « les deux » n'a demandé aucune ligne de combat, seulement que les deux fonctions de lecture reconnaissent son nom ; l'effort est allé à ce que le joueur voit (les lignes, les prix, le texte) et au risque.

