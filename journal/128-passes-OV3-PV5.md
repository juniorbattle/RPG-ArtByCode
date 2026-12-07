# Journal de bord — archive : passes OV3 à PV5 (2026-12-02 → 2026-12-03)

> Déplacées mot pour mot de `JOURNAL.md` le 2026-12-07 (Passe VX2) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe OV3 — L'ouverture à reprendre : un récit et le quartier marchand, la fiche publiée (2026-12-02)

### La demande — mot pour mot
- L'opérateur, dans la conversation, après la fusion d'OV2 : « CONCERNANT NOTRE CINEMATIQUE JE PREFERAIS un bon texte narrative qui explique la trame narrative plutot que des titres de lieux ... par ailleurs on ne voit pas la zone marchande  bref la scene d'ouverture est a optimiser ».
- Une fiche d'arbitrages avant de construire. **Rien du jeu (`src/`) n'a changé.**

### Ce qui explique le retour — [OK]
- Le survol d'OV2 filme le parvis, les lices et la place de la halle ; le quartier marchand n'apparaît qu'après le rideau noir, par la vue large d'arrivée de la quay (cadrage A) puis le cadrage de Ren (B) : les façades et les échoppes ne sont jamais montrées pour elles-mêmes.
- Les cartons ne disent que des noms de lieux : rien ne raconte le tournoi.

### Enquête
- La quay ne connaît que ses cadrages A à D et leurs fondus (le bake de visibilité). `CameraGraph.update` suit une position : une position de mise en scène qui marche du côté du pont (D) à la forge (C) puis aux étals (B) et finit sur Ren filmerait le quartier sans cadrage neuf. **Non construit, non prouvé en mouvement** : à prouver image par image contre `vis=0`.
- Captures fixes prises dans le mode jeu au matin du jour 1 (la vraie partie : foule, gens, marques masquées avec l'interface), caméra posée sur trois points du quai ; Chrome sans son. La quay s'y filme au matin (la partie commence le matin), les trois places restent à midi.
- Le récit s'écrit sur ce que le jeu sait déjà : le tournoi d'une fois l'an, huit noms, Marek champion en titre, les motifs des rivaux (`roster.ts`), les travaux et les boutiques, le concept de l'opérateur (CL1, « tous les moyens sont bons »). Contraintes : le « vous » (RG-11), aucun accord de genre pour le héros (non tranché), pas de reprise des répliques de la scène d'arrivée au parvis (épée d'emprunt, chansons), aucun coup de théâtre révélé.

### La fiche
- https://claude.ai/artifact/9sRqiCM6c4YX8mvWGsQLWJ (`briefs/fiche-ouverture-recit.html`), cinq cartes, aucune décision A3, la base `decisions` vide à la publication. Recommandations : OR-1 « A · Le conteur (huit lignes) » (deux autres textes entiers sur la fiche) ; OR-2 « A · Une ligne au pied de l’image, sur un voile, pendant le survol » ; OR-3 « A · Un quatrième plan, le dernier : la quay, des façades à l’étal, jusqu’à Ren » ; OR-4 « A · Le titre au début, avant la première ligne » ; OR-5 « A · Les lignes avancent seules ; Échap passe tout (environ 55 à 60 s) ».
- Les images d'OR-2 sont des maquettes montées sur la page du jeu, pas un rendu construit. La durée est une estimation.

### Reste — [?]
- Lire la fiche relue (`ArtifactData`, `decisions`), la consigner mot pour mot, puis construire sur la branche `claude/ouverture-recit`.
- Les passes gardées dans `JOURNAL.md` pèsent environ 160 Ko pour une règle d'environ 60 : archiver le bloc CL1 à SB11 à la construction (`journal/123-…`).

### Pensée
- **Un lieu n'est pas montré parce que la partie y commence** : la quay était « dans » l'ouverture d'OV2 par son arrivée, le joueur ne l'y a pas vue. Chaque lieu que le film doit présenter a son plan.

## Passe OV4 — L'ouverture reprise : le récit à la place des noms de lieux et le plan du quartier marchand, la construction (2026-12-02)

### La décision de l'opérateur — mot pour mot (dans la conversation, la base `decisions` de la fiche vide)
- « Tout recommandé », sur la fiche https://claude.ai/artifact/9sRqiCM6c4YX8mvWGsQLWJ (aucune note, aucune décision A3) :
- **OR-1** « A · Le conteur (huit lignes) ».
- **OR-2** « A · Une ligne au pied de l’image, sur un voile, pendant le survol ».
- **OR-3** « A · Un quatrième plan, le dernier : la quay, des façades à l’étal, jusqu’à Ren » (il remplace la vue d’arrivée d’OV-3).
- **OR-4** « A · Le titre au début, avant la première ligne » (il remplace les cartons de district d’OV-4).
- **OR-5** « A · Les lignes avancent seules ; Échap passe tout (environ 55 à 60 s) ».

### Construit — [OK], dans le jeu par défaut, anglais et français, clavier et manette, aucune image neuve, rien du combat touché
- **Le récit** : `open.story.1` à `open.story.8` (le français de la fiche mot pour mot, la huitième avec `{name}`), `src/ui/storyLine.ts` : une ligne au pied de l’image sur le voile, le bouton « Passer » et Échap / B / Start communs aux deux moitiés. `open.card.*` retirés.
- **Les temps** : chaque ligne dure `max(3,6, min(6,5, 1,3 + longueur / 18))` s dans la langue de la page ; chaque plan du survol dure ce que ses lignes demandent (au moins 14,5 / 12 / 11 s). Survol : environ 40 s en anglais, 41,5 s en français ; la quay : environ 17,5 à 18 s ; en tout environ une minute.
- **Le plan du quai** (`src/ui/quayShot.ts`, page `welcome=quay`) : la caméra suit un point qui marche du côté du pont à Ren (`App.tour`, nouveau), le district choisit lui-même ses cadrages **D, C, B** et son bake de visibilité garde ce qu'ils montrent ; la vue d'arrivée (A) ne paraît pas ; le héros ne bouge pas, les touches et E ne font rien, rien n'est découpé des occultants ; les trois dernières lignes dessus, 1,4 s sur Ren avant la main. Mouvement réduit du jeu : trois vues fixes jointes par un passage à l'encre.
- **Passer** : pendant le survol, vers Ren (`welcome=1`, la visite à venir) ; pendant le quai, l'encre, Ren, l'encre se lève. **Rejouer** (menu, guide) : le survol puis le quai filmé sur un premier matin neuf jamais enregistré (`scene=opening&welcome=quay`), puis la partie telle quelle.
- `tests/opening.test.mjs` (réécrit, 15), `tools/opening-flow.mjs` (réécrit : play, skip, pad, quayskip, replay, old), `tools/quay-shot-proof.mjs` (neuf : le plan du quai en mouvement contre `vis=0`, avec un témoin négatif), AGENTS.md.

### Preuves
- **Navigateur** (DEV, Chrome sans son, `tools/opening-flow.mjs`), chaque parcours jusqu’à « all checks passed » : `play` (1280 × 720 : survol de 39,9 s, cinq lignes dans l’ordre, caméra de 14° à 8°, 15 passants, fanions au palier 3, puis le quai : cadrages D, C, B, 17,4 s, les trois lignes, Ren immobile, E sans effet, la fin sur Ren, les actualités puis la visite, la marque écrite), `skip`, `pad`, `quayskip` (Échap puis le B d’une manette factice), `replay` (menu et guide, la même empreinte), `old` ; `REDUCED=1` (la version calme : trois vues fixes au quai, aucun saut hors du noir) ; `PAGE_LANG=fr` avec `MOTION=reduce` du système, ignoré (41,5 s et 18,0 s) ; 568 × 320 en français (chaque ligne sur deux rangées au plus, au-dessus du bouton). La plus longue image : 467 ms au survol (pendant une capture de l’outil), 36 ms au quai.
- **Le plan du quai contre `vis=0`** (`tools/quay-shot-proof.mjs`, image par image) : 1280 × 720, 183 images, **0 différente** ; version calme, 183, 0 ; 1920 × 1080, 92, 0 ; le témoin négatif (la page triée ne dessinant que le cadrage A) en voit 88 différentes.
- `tools/default-proof.mjs` (l’adresse nue, une vraie manette factice) : « all checks passed ». `npm test` **954 sur 954**, typecheck, `npm run build`, `npm run art:validate` verts.

### Défauts trouvés en chemin, corrigés — [KO → OK]
- **Ren sous le voile à la fin** : pendant la dernière ligne la caméra finit sa marche ; 0,6 s de souffle ne suffisait pas : `QUAY.tail` porté à 1,4 s, Ren au centre et dégagé avant les actualités.
- **Un test du français a refusé la deuxième ligne** : la fiche (la mienne) disait « Au parvis de l’arène » ; le jeu dit « sur le parvis » depuis la relecture du français faite après l’essai de l’opérateur (Passe TF1, `tests/language.test.mjs`). Le jeu dit **« Sur le parvis de l’arène, huit noms viennent d’être inscrits. »** : un mot changé sur le texte validé, à signaler à l’opérateur (le revenir est une ligne). L’assertion d’IA-01 suit la nouvelle ligne de `play.ts` (la quay d’un rejeu n’est pas une page neuve).
- **Le contrôle de la caméra ne mesurait presque rien** : il ne comptait que les images à plus de 8 ms de la précédente, or la page rend à 165 images par seconde (0,1 m/s lu en 568 × 320, 4,6 en 1280). Mesuré sur des écarts de 50 ms : la caméra tourne autour de son pivot jusqu’à **26 m/s** pendant les fondus de cadrage du district, ceux du jeu (borne du contrôle : 30).
- **La preuve du quai voyait tout différent**, même en version calme : sa règle d’habillage laissait visible tout `canvas`, la mini-carte comprise. Elle ne garde plus que le rendu du district. Un passage s’est aussi arrêté sur un décrochage du navigateur de test (« Not attached to an active page »), propre à la relance.

### Limites, non résolu — [?]
- **Le son n'a pas été écouté** (Chrome de test muet) : « titre » pendant le survol puis la pièce du matin se lisent dans le code et les tests.
- **Les fondus entre cadrages sont ceux du district** (1,3 s) : dans un film ils peuvent sembler vifs (la caméra pivote) ; à juger par l’opérateur.
- Le survol est à midi (OV-5 gardé), le quai au matin (la partie commence le matin) : le film passe d'une lumière à l'autre sous le rideau noir ; à juger par l'opérateur.
- Les trois plans de survol et leur coût GPU à deux (OV2) ne sont pas remesurés ; une vraie manette et l'essai en jeu de l'opérateur (le rythme des lignes, la durée, le quai) sont à venir.

### Pensée
- **Filmer un lieu avec la caméra qu'il connaît** : faire marcher un point, et non la caméra, garde les cadrages et la visibilité du district ; la preuve contre `vis=0` le dit à chaque image.
- **Une preuve qui échoue partout, même quand rien ne bouge, accuse l’outil avant le jeu** ; une mesure prise image par image à haute fréquence ne mesure rien.
- **Un texte validé sur une fiche se confronte aux règles du projet avant la fiche**, pas après : la mienne enfreignait la relecture du français.

## Passe RT1 — Retours d'essai : l'inscription, le combat à la main d'abord, la transition vers le quai : enquête, mesures, fiche publiée (2026-12-03)

### La demande
Après son essai en jeu (manette PlayStation, serveur 5173 à jour sur `ff48e6e`), l'opérateur, mot pour mot : « Ok je veux comprendre pourquoi je dois signer pour participer alors que je suis cense etre deja inscrit et donc auto participer d'ailleurs le texte de la cine introductif me confirme... sinon je pense que nous allons prioriser le combat manuel donc l'option combat auto doit etre discret voir cache tant que ce n'est pas necessaire de l'evoque...enfin la transition lors de la cin introductif de la scene vers la scene marchande pour finaliser notre cine n'est pas optimale,,,, la transition est trop brutal ! »

### 1. La signature du greffier — [OK, établi]
- **D'où elle vient** : la première tranche jouable (action `register`, `src/simulation/roles.ts`). **Elle n'est pas obligatoire et rien n'en dépend** : le joueur est dans la poule dès la création de la partie (`V2_ROUNDS` de `src/tournament/v2calendar.ts` compte `player` aux jours 2, 4 et 5).
- **Mesuré** (script jetable, graine 9) : sans signer et en signant, les mêmes combats (`2:player-vessa, 4:player-orla, 5:player-cassius`), les mêmes pièces ; seuls diffèrent la réputation (10 → 12) et `flags.registered`.
- **Ses seuls effets** : +2 de réputation, une ligne au journal, la réplique d'Odo (« Signez ici » → « Votre nom est sur la liste »), et tant qu'elle n'est pas faite un losange sur Odo et une entrée dans la liste [Q] (`v2offers.ts`, `todo.ts`).
- **Ce qui la contredit** : `open.story.2` « Sur le parvis de l'arène, huit noms viennent d'être inscrits. L'un d'eux est le vôtre. » contre `register.label`, `v2.line.odo.sign` et `v2.scene.arrival.1` (« …Signez, et le sable est à vous. »). Le contrat projet (§ 4) met « inscription » au jour 1 : une inscription d'office la garde.

### 2. Où le combat auto apparaît (inventaire) — [OK]
- Page des compétences : le commutateur « Auto | Manuel » en tête, la ligne du mode, les conditions du plan et `[C]` en auto. Fiche d'un combat du tournoi : le même commutateur, inactif, et sa ligne. Courtes fiches hors tournoi : le commutateur actif.
- Arène : « Compétences : Manuel / Auto » à la porte, le badge sur la barre, « Passer » sous-titré « l'auto finit le combat ».
- Guide (« Préparer un combat » avec son commutateur, « Le duel » : « Il se joue tout seul »), la fin de la visite et la première leçon (« le duel se joue seul », **faux à la main**), les noms de touches « (mode manuel) ».
- Entraînement : la fiche ouverte en auto, un duel automatique (partie 2), « Auto ou manuel ». Maître Corvin : la répétition joue le plan (l'automatique), un conseil dit « Left to the automatic ».
- Le contrat projet § 6.1 (amendé en SO2) : à la main dans le tournoi, hors tournoi « selon le mode choisi par le joueur » : **retirer l'auto de tout écran demanderait une décision A3**.

### 3. La transition vers le quai, mesurée — [OK]
- Méthode : Chrome sans fenêtre, sans son, 1280 × 720, `screencast` du protocole (ce qui est composé, changement de page compris), les temps de la page ; scripts jetables.
- **Le survol fond au noir (1,4 s), la page change, l'écran de chargement « Cité du Tournoi » avec sa barre revient environ 2 s au milieu du film**, puis se lève en 0,8 s sur un quai dont le plan tourne déjà dessous. **2,8 s** d'images sombres (luminance sous 24), dont une image fixe de 1,25 s. La version calme : 2,77 s, la même chose.
- Après la page changée : écran de chargement à 0,17 s, plan du quai créé à 2,2 s, chargement parti à 3,1 s, première ligne à 3,2 s.
- La lumière passe du midi du survol au matin du quai ; « titre » descend avec la page, la pièce du matin repart sur le quai (lu dans le code, son non écouté).
- **Maquettes** montées avec les images enregistrées (ffmpeg, outil de développement) : A, la dernière image du survol tenue avec une légère avancée puis un fondu de 1,6 s dans le quai ; B, le noir avec la ligne du récit, sans écran de chargement.

### La fiche
https://claude.ai/artifact/5tLYju4x4PqM61utZVUb3h (`briefs/fiche-retours-essai.html`), quatre cartes : **IN-1** la signature (recommandé : inscrit d'office, départ à 10 de réputation), **AU-1** la discrétion de l'auto (recommandé : caché tant qu'il n'est pas utile, proposé seulement avant un combat hors tournoi), **AU-2** le combat d'entraînement (recommandé : tout à la main ; il changerait EN-5), **TR-1** la transition (recommandé : fondu enchaîné sans écran de chargement), films et captures joints. Base des choix vide à la publication. **Rien du jeu n'a changé** ; la construction attend les réponses.

### Limites — [?]
- Le son n'a pas été écouté ; une vraie manette PlayStation n'a pas été essayée.
- Les films A et B sont des maquettes, pas le jeu : la durée réelle de la construction du quai y est prise à 2,2 s (ma machine, 1280 × 720).

### Pensée
- **Une transition se juge sur ce qui est composé, changement de page compris** : `tools/opening-flow.mjs` mesure chaque page de son côté et ne voyait pas l'écran de chargement entre les deux.
- **Un geste sans effet que le jeu réclame est un défaut** : la signature restait de la première tranche, le récit de l'ouverture l'a révélée.

## Passe RT2 — Retours d'essai : la construction (inscription d'office, auto caché, entraînement à la main, fondu vers le quai) (2026-12-03)

### La décision
Fiche `briefs/fiche-retours-essai.html` (https://claude.ai/artifact/5tLYju4x4PqM61utZVUb3h), « Tout recommandé » (au chat) ; la base `decisions` relue : quatre sur quatre à la recommandation, aucune note. Mot pour mot :
- **IN-1** « A · Inscrit d’office, plus rien à signer (réputation de départ : 10) »
- **AU-1** « B · Caché tant qu’il n’est pas utile »
- **AU-2** « A · Tout à la main, un seul duel » (remplace les trois parties d'EN-5)
- **TR-1** « A · Fondu enchaîné, sans écran de chargement » (remplace AU-07 pour le seul passage survol → quai)

Aucune n'est une A3 ; le contrat projet § 6.1 reste tel quel.

### IN-1, l'inscription d'office — [OK]
- En version 2, `register` n'est plus listé et se refuse (`register.done`) ; maître Odo dit dès le jour 1 « Votre nom est sur la liste » (puis le tableau à partir du jour 6) ; la scène d'arrivée dit « Votre nom y est, le sable est à vous » ; plus de losange ni de ligne dans la liste [Q] ; la réputation de départ reste 10 ; une partie commencée compte comme inscrite. `v2.register.log` et `v2.line.odo.sign` retirés ; le jeu d'aujourd'hui (`v2=0`) garde sa signature.

### AU-1, l'auto caché tant qu'il n'est pas utile — [OK]
- Un seul endroit le propose : la courte fiche d'avant un combat hors tournoi (défi, voleur pris, événement), une ligne à cocher « Laisser l’ordinateur jouer ce combat » (le choix reste pour les suivants). Plus de commutateur sur la page des compétences ni sur la fiche du tournoi, plus de « Manuel » à la porte ni de badge sur la barre à la main ; la porte ne dit que « l'ordinateur joue » quand c'est le cas ; « Passer » dit « finir le combat ».
- Ordinateur choisi, la page des compétences montre les conditions comme avant. **Ajouté par moi** : sur la page des compétences, la ligne « Reprendre la main » quand l'ordinateur est choisi (sans elle, une sauvegarde d'avant, en auto, n'avait plus de retour à la main hors d'une fiche de défi).
- Les textes qui disaient « le duel se joue seul » à la main corrigés (fin de la visite, première leçon : `tut.duel.start.handTitle`, leçon de la vitesse à la main) ; le guide parle de la main et garde une phrase sur l'ordinateur ; les noms de touches sans « (mode manuel) » ; deux conseils de maître Corvin sans « Left to the automatic » (**ajouté par moi**, avec le sous-titre et la légende de la page des compétences reformulés).

### AU-2, l'entraînement tout à la main — [OK]
- La fiche (quatre bandes, sans le commutateur), puis un seul duel contre maître Corvin, joué à la main, chaque leçon au moment où elle se présente ; `$trained` écrit à la fin du duel ; le résultat ne propose que le retour.
- La graine : deux mains modélisées (un appui toutes les 2 s à partir de 1 s ; toutes les 6 s à partir de 4 s) doivent toutes deux rencontrer les dix leçons. Mesuré (`tools/training-lab.mjs`) : les graines choisies le font, 10 / 10 ; les graines choisies sur le plan, jouées à la main, manquaient la faille (9 / 10). Un joueur dont les appuis diffèrent peut manquer une leçon : dit sur la fiche d'arbitrage (« toutes ne sont plus garanties »), et la leçon revient dans un vrai combat.

### Preuves à ce stade — [OK]
`npm test` 954 / 954, typecheck ; tests mis à jour : `training`, `v2-coherence`, `tutorial`, `combat-modes`, `interfaces-lot4`, `souffle-main`.

### TR-1, le fondu du survol vers le quai — [OK]
- Une page par scène gardée : la place (`PlazaApp`) écrit des uniformes partagés (`U`), bâtir le quai dans la page du survol aurait mêlé les deux.
- La dernière image du survol est prise (JPEG 0,92, au plus 2560 px de large) et gardée dans l'onglet (`src/ui/openingCarry.ts`) ; un script en ligne d'`index.html` la pose sur la page suivante dès ses premières images (seulement avec `welcome=quay`, lue une fois, ignorée après une minute) avec un lent rapprochement (×1,045 en 10 s, immobile en calme) que le navigateur anime pendant que le quai se construit ; puis un fondu de 1,6 s dans le plan, comme entre les plans du survol (`revealStill`) ; la pièce du matin croise sur la même durée (`SceneMusic.cross`) ; pas d'écran de chargement, pas de rideau (`leaveCarried`). Échap pressé pendant la construction est gardé ; passé, le chemin d'avant (le rideau). Le quai attend un peu plus longtemps sa première ligne (`QUAY.leadCarried`) : le plan dure 19,2 s au lieu d'environ 17,6.
- Mesure sur les images composées, changement de page compris (1280 × 720) : avant, 2,80 s sans image et un changement sec ; après, **aucune image sombre** (la plus sombre à 94 / 255), le plus grand changement entre deux images 2,07 / 255, l'écran de chargement jamais affiché, l'image posée 172 ms après le départ du survol, le fondu de 3,16 à 4,87 s, la première ligne à 5,12 s. En calme : aucune image sombre (93), 1,68, l'image immobile.
- `tools/opening-flow.mjs` dans ses modes (`play`, `skip`, `pad`, `quayskip` avec un Échap pendant la construction, `replay`, `old`, puis `play` calme et en français) : l'image sur toute la fenêtre dès la première image du quai, le fondu 1,66 s sans saut (pas maximal 0,007), l'image tenue 2,40 s pendant la construction.

### Les outils de preuve — mis à jour
- `modes-proof`, `training-flow`, `interfaces2-proof`, `prep-proof` suivent AU-1 / AU-2 ; `interfaces2-proof` attendait la ligne « auto » sur une partie neuve, manuelle depuis SO2 (périmé depuis SO2, établi à la lecture).
- **[KO puis OK]** La première passe de `opening-flow` est restée bloquée : la page retire `welcome` de son adresse dès la sauvegarde, et le moniteur reconnaissait la page du quai par son adresse. Il lit désormais l'adresse demandée (l'entrée de navigation).

### Preuves finales
- **[OK]** `npm test` 957 / 957, `npm run typecheck`, `npm run build`, `npm run art:validate` (0 erreur).
- **[OK]** Au navigateur (Chrome muet, serveur de la copie sur le port 5411) : `opening-flow` (tous ses modes), `training-flow` (`offer`, `later`, `corvin`, `pad`, `old`), `modes-proof`, `interfaces2-proof`, `prep-proof`, `quay-shot-proof` (0 pixel d’écart avec `vis=0`), `small-screen`, `tutorial-proof`, `default-proof`, `challenge-flow`, `play-day`.
- **[KO sur `main` aussi]** Quinze contrôles échouent dans cinq outils, les mêmes sur une copie figée de `ff48e6e` (avant cette passe) : `catalogue-sizes` 3 (le pied de K et de la fiche de match hors de la carte à 1280 × 600 et 1024 × 768 ; un peu moins bas ici), `remap-proof` 2 (Z marche encore après le remappage), `pad-proof` 2 (X / LT / RT sur la fiche de match, X / A au pied du duel), `interfaces4-proof` 5 (l’offre d’entraînement après la visite, les astuces), `interfaces5-proof` 3 (les conditions, la colonne de la fiche d’un défi 40 px trop haute). Aucun ne vient de cette passe ; non corrigés ici.

### Limites — [?]
- Le son n'a pas été écouté : « titre » descend avec le départ de la page et reprend sur le quai, une courte baisse au changement est possible. Le bouton « Passer » manque environ 5 s au changement (Échap et la manette marchent). Une vraie manette PlayStation n'a pas été essayée.

### Pensée
- **Un changement de page n'est pas forcément un noir** : l'image de la page quittée, posée sur la suivante avant tout travail, tient pendant la construction.
- **Un outil reconnaît une page par l'adresse demandée**, pas par celle que la page réécrit.

## Passe PV1 — Les quinze contrôles d'outils en échec : onze outils périmés, quatre défauts d'écran corrigés (2026-12-03)

### La demande
La suite notée en Passe RT2 (« à trier entre outils périmés et défauts du jeu »), carte « Trier les 15 contrôles d'outils en échec sur main » acceptée. Base `aa2e458` : les quinze échecs reproduits à l'identique (serveur de la copie sur le port 5411, Chrome muet).

### Onze outils périmés, le jeu avait raison — [OK]
- `remap-proof` (2) : au repos, l'ancienne touche ne déplace Ren de 0 m ; le contrôle comptait la glissade de la touche d'avant (0,10 à 0,12 m, MV-3) et sa troisième montée butait sur la façade. Il attend le repos avant chaque mesure et redescend avant de remonter (le soupçon de SO2 était juste).
- `pad-proof` (2) : depuis SO2 un combat du tournoi se joue à la main : la fiche de match n'a plus le bouton des conditions (Y), le duel montre les quatre compétences sur la croix (soupçon de SO2 et du rapport CM1 juste).
- `interfaces4-proof` (5) : depuis EN1 l'offre d'entraînement suit la visite et prenait l'Entrée et le Q du contrôle. Il la lit puis la laisse pour plus tard.
- `interfaces5-proof` (2) : les conditions n'existent que si l'ordinateur joue ; le contrôle met la partie en auto avant de les ouvrir.

### Quatre contrôles, de vrais défauts, corrigés dans `src/ui/style.ts` — [OK]
- Compétences (K) à 1280 × 600 : le pied sous l'écran (605 pour 600). Fiche de match à 1280 × 600 (623) et 1024 × 768 (795 pour 768 : « Entrer dans l'arène » invisible, les noms sur les caps des touches). Les lignes ajoutées depuis IA-05 (le souffle, la main, la règle des rangs) ne tenaient plus avec les deux rangées garanties à toute fenêtre.
- Colonne de gauche de la fiche d'un défi à 1280 × 720 : 40 px sous son fondu (727 pour 688), les lignes « entraînement » et « cartes » ajoutées depuis IA7.
- Correction : à 700 px de haut ou moins, une rangée de tuiles au moins (fondu de 18 px) ; une fiche de match large de 701 à 1100 px perd la ligne répétée d'une place et ses deux flèches (A, D, les gâchettes et le pied restent) ; les lignes de la colonne resserrées à 800 px ou moins. Après : pied à 568/600 et 736/768 ; colonne de la fiche d'un défi à 674/688 ; autres hauteurs de catalogue inchangées.
- **Lecture faite par moi** : « Deux rangées au moins » (IA-05) avait été mesuré à 1280 × 720 et 1366 × 768, où il tient toujours ; à 600 px de haut le pied et les deux rangées ne tiennent pas ensemble, le pied l'emporte (« le pied reste » de la recommandation), comme sur la page d'équipement.

### Preuves
- **[OK]** Les cinq outils : quinze échecs, puis zéro. Après la dernière retouche du style : `catalogue-sizes`, `interfaces5-proof`, `interfaces2-proof`, `small-screen` (568 × 320, 667 × 375, 812 × 375), `gear-proof` ; captures à 1280 × 600 et 1024 × 768 relues.
- **[OK]** `npm run typecheck`, `npm run build`, `npm run art:validate` (0 erreur), `npm test` 957 / 957.

### Relevé, non corrigé — [?]
- La colonne de gauche de la fiche d'un combat du tournoi dépasse encore sa hauteur : 78 px à 1280 × 720, 30 px à 1024 × 768, 198 px à 1280 × 600 (celle d'un défi : 107 px à 1280 × 600). Page ↓ lit le détail, jamais la colonne : au clavier (et au stick droit) son bas ne se lit pas ; la molette le lit. Aucun des quinze contrôles ne le mesure ; déjà là avant cette passe, qui ne fait que resserrer des lignes. Le réparer demande un choix (Page ↓ aussi sur la colonne, ou la resserrer).

### Pensée
- Un échec toléré de passe en passe cache les vrais : onze sur quinze étaient l'outil, les quatre autres des écrans cassés. Une passe qui change une règle du jeu rejoue les outils qui la lisent.
- Une hauteur garantie à des tailles mesurées s'écrit avec sa fenêtre, sinon elle s'applique aux plus petites et pousse le pied dehors.

## Passe PV2 — La colonne de la fiche de match se lit au clavier et à la manette (2026-12-03)

### La demande
Le point relevé à la Passe PV1, posé avec ma proposition (Page ↓ lit la colonne une fois le détail de la compétence lu) ; la réponse de l'opérateur : « Oui, corrige-la ». La séance de coordination relaie la même réponse et demande la preuve à 1280 × 720, 1024 × 768 et 1280 × 600, en français, au clavier et à la fausse manette.

### La règle — [OK]
- `zoneFor` (`src/input/zone.ts`) : en descendant, le détail tant qu'il reste à lire, puis la colonne du rival ; en remontant, le chemin inverse (la colonne d'abord, puis le détail). La même pour Page ↓, Page ↑, Fin, Début, le stick droit et la ligne « Page ↓ pour la suite », qui passe au pied de la colonne quand c'est son tour. Fin deux fois : les deux bas ; Début deux fois : les deux hauts.
- Sur la fiche de match et la fiche d'un défi (`.pm-match`) seulement ; les pages sans cette colonne gardent leur zone d'avant ; Espace inchangé (sur ces fiches il retire une compétence).

### Preuves
- **[OK]** `tests/interfaces-lot1.test.mjs` : la règle sur de fausses boîtes (détail puis colonne, retour, boîtes qui tiennent).
- **[OK]** `tools/interfaces-proof.mjs`, fiche de match et fiche d'un défi, au clavier puis au stick droit d'une fausse manette : 1280 × 720, 1024 × 768 et 1280 × 600, en français et en anglais, puis 568 × 320 : 0 échec. Colonne lue jusqu'en bas : fiche de match 97 / 49 / 217 px en français (78 / 30 / 198 en anglais) ; fiche d'un défi 26 px à 1280 × 720 et 146 à 1280 × 600 en français (0 et 107 en anglais), elle tient à 1024 × 768.
- **[OK]** Voisins : `interfaces2-proof`, `interfaces5-proof`, `pad-proof`, 0 échec ; captures relues.
- **[OK]** `npm run typecheck`, `npm run build`, `npm run art:validate` (0 erreur), `npm test` 958 / 958.

### Limites et relevés — [?]
- Au clavier le détail passe avant la colonne, et sa boîte est petite sur ces fiches (75 px à 1280 × 720) : de 5 à 11 appuis de Page ↓ avant que la colonne bouge, selon la fenêtre. Le stick défile d'une traite.
- **Défaut plus ancien, relevé, non corrigé** : à 1024 × 768 en français le détail est écrasé à 10 px et le pied sort de la carte (carte jusqu'à 736). Fiche de match : « Échap Fermer » à 743-779. Fiche d'un défi : « Entrer sur le sable » coupé (726-762) et « Échap Fermer » entièrement dehors (768-804). Entrée et Échap répondent (vérifié sur la fiche du défi) ; à la souris, « Échap Fermer » ne se voit ni ne se clique, « Entrer sur le sable » à peine. Aucune règle de style ne change ici : la Passe PV1 n'avait mesuré ce pied qu'en anglais et l'avait donné pour corrigé.
- Le stick est celui d'une manette simulée ; une vraie manette n'a pas été essayée. Au téléphone (568 × 320) la colonne n'est pas affichée (écart d'IA-05 déjà consigné).

### Pensée
- « La première zone qui déborde » laisse sans clavier tout ce qui déborde après elle : dès qu'une page a deux textes à lire, la règle doit dire leur ordre.
- Une mise en page se mesure dans la langue la plus longue : l'anglais tenait, le français sortait de l'écran.

## Passe PV3 — Le pied de la fiche de match tient en français (2026-12-03)

### La demande
Le défaut relevé à la Passe PV2, posé avec la question « Je corrige le pied de la fiche, coupé en français à 1024 × 768 ? » ; la réponse de l'opérateur : « Oui, corrige-le ».

### La mesure avant — [KO] confirmé, plus large que dit
En français, fiche de match et fiche d'un défi, des boutons du pied hors de la carte et le détail de la compétence écrasé à 10 px : à 1024 × 600, 1024 × 768, 1101 × 768, 1152 × 864 (les cinq boutons), 1200 × 768, et à 1100 × 768 sur la fiche d'un défi ; à 800 × 600 dans les deux langues. 1280 de large et plus : rien.

### La correction — [OK] (`src/ui/style.ts`, la fiche seule, jamais la page des compétences)
- La « fiche étroite » de PV1 (701 à 1100 px) va maintenant jusqu'à 1279 px : entre 1101 et 1279, la ligne répétée d'une place et ses deux flèches faisaient des cartes de 200 à 307 px.
- Sur cette fiche étroite, deux titres qui répètent la ligne voisine partent : celui des quatre places (la ligne sous les places dit la même chose) et « Possédées (4) : un clic les place » (les filtres restent) ; le pied se resserre (18 px au lieu de 20, écarts réduits) et tient sur deux lignes.
- **Écarté après mesure** : laisser le catalogue descendre à une rangée. Le pied rentrait, mais c'était revenir sur « Deux rangées au moins » (IA-05), et l'anglais, qui tenait, y perdait.
- Après : pied dans la carte à toutes les tailles ci-dessus ; à 1024 × 768 en français, deux rangées de tuiles et un détail de 94 px (match) et 69 px (défi) au lieu de 10. À 1280 × 720 et au-delà, rien ne change.

### Preuves
- **[OK]** `tools/catalogue-sizes.mjs`, qui contrôlait déjà « tout bouton dans la carte » : la fiche d'un défi ajoutée, et lancé **en français**. Ancien style : 11 échecs ; corrigé : aucun, en français comme en anglais (1920 × 1080, puis de 1366 × 768 à 1024 × 600). Élargi ensuite à 1600 × 900 et 1440 × 900 : quatre échecs en français d'une autre nature, identiques avec l'ancien style (relevé plus bas).
- **[OK]** Contrôles voisins (Chrome muet) : `ui-text.mjs` sur les deux fiches (français et anglais, cinq tailles, 20 / 20) ; `small-screen.mjs` (français, anglais) ; `interfaces-proof.mjs` (français 1024 × 768 et 1280 × 720, anglais 1280 × 600) ; `interfaces2-proof.mjs` (par défaut, et français 1024 × 768) ; `interfaces5-proof.mjs` ; `pad-proof.mjs`.
- **[OK]** `typecheck`, `build`, `art:validate` (0 erreur), `npm test` : 958 sur 958.

### Limites et relevés — [?]
- Ce que la fiche étroite ne montre plus (les deux titres) vaut aussi en anglais, où rien ne débordait : une seule mise en page pour les deux langues. C'est un choix de ma part, à défaire si vous préférez.
- À 800 × 600 la fiche d'un défi garde un détail d'une ligne au plus. La page des compétences (K) à 1024 × 600 en français ne montre aucune tuile entière (tuile de 105 px dans une rangée de 84) : d'avant, non touché.
- **Relevé, d'avant, non corrigé** : en français à 1400 × 900, 1440 × 900, 1500 × 900, 1536 × 864 (un écran 1920 × 1080 réglé à 125 %, en plein écran) et 1600 × 900, la fiche de match et celle d'un défi ne montrent qu'une rangée entière de tuiles au lieu de deux (IA-05 les promettait « au moins », mesurées alors à 1280 × 720 et 1366 × 768) : une tuile de 105 px dans une boîte de 182, quatre colonnes, le texte passe à la ligne. Deux rangées à 1280 × 720, 1280 × 800, 1366 × 768, 1463 × 724 (la fenêtre maximisée de l'opérateur), 1680 × 1050 et au-delà.
- PV1 avait lancé `catalogue-sizes` en anglais seul et donné le pied pour corrigé.

### Pensée
- Un contrôle de mise en page qui ne tourne que dans la langue courte ne prouve rien pour l'autre.

## Passe PV4 — Les deux rangées de tuiles reviennent sur les fiches (2026-12-03)

### La demande
Le défaut relevé à la Passe PV3, posé avec la question « Je rétablis les deux rangées de tuiles en français sur les fenêtres de 1400 à 1600 px ? » ; la réponse de l'opérateur : « Oui, corrige ».

### La cause — [OK] mesurée ; la plage dite à PV3 était fausse
- Au-dessus de 800 px de haut, la tuile d'une fiche dit sa famille (« Défense · technique · niveau 1 » : 198 px ; en anglais « Support · technique · level 1 » : 186 px). La colonne de droite, 752 à 784 px quand la fenêtre fait 801 à 900 de haut, se découpait en quatre tuiles de 182 à 190 px : la ligne passait à deux, la tuile de 84 à 105 px, une seule rangée entière dans la boîte de deux (182 px).
- **Ce n'était pas « 1400 à 1600 de large »** (PV3 et « 00g ») : c'est de 801 à 900 px de **haut**, à toute largeur à partir de 1280 (jusqu'à 2560 mesuré), à 1100 × 900 aussi, et en anglais à 1280 de large.

### La correction — [OK] (`src/ui/style.ts`, les fiches seules)
- Fenêtre de plus de 800 px de haut et de plus de 1000 de large : la tuile n'est jamais plus étroite que sa plus longue ligne (190 px ; 202 en français, par `:root:lang(fr)`). En français trois colonnes au lieu de quatre ; en anglais quatre à partir de 1366, trois à 1280. Aucun mot retiré.
- **Écarté** : cacher la famille comme sur une fenêtre de 800 px ou moins (quatre colonnes gardées, mais un mot perdu là où la place ne manque pas).

### Preuves
- **[OK]** `tools/catalogue-sizes.mjs --pages=sheet,challenge` : deux rangées entières à toutes les tailles essayées, en français de 1024 × 900 à 2560 × 880, en anglais de 1100 × 900 à 1920 × 1080 (ancien style : une seule de 801 à 900 de haut à partir de 1280 en français, à 1280 en anglais, et à 1100 × 900 en français). La boîte des tuiles garde sa hauteur (182 px) : le détail et le pied ne bougent pas.
- **[OK]** Le test de IA-05 (`tests/interfaces-lot2.test.mjs`) tient la règle ; sur l'ancien style il échoue.
- **[OK]** Voisins (Chrome muet) : `catalogue-sizes.mjs` entier (K, G, Mara, les deux fiches, sept tailles, français et anglais) ; `ui-text.mjs` sur les fiches (cinq fenêtres hautes, 20 / 20) ; `interfaces-proof.mjs` (français 1440 × 900, anglais 1280 × 850) ; `interfaces2-proof.mjs` (français 1440 × 900) ; `interfaces5-proof.mjs` ; `pad-proof.mjs`.
- **[OK]** `typecheck`, `build`, `art:validate` (0 erreur), `npm test` : 958 sur 958.

### Relevés, d'avant, non corrigés — [?]
- **Une autre ultime (ou super) portée** : la ligne du refus (« Une ultime au plus : Coup de grâce est à la place 3. ») passe à deux lignes sur la tuile de l'Estoc, deuxième du catalogue ; la première rangée fait 104 px et une seule rangée tient, **à toutes les tailles** (essayé à 1366 × 768, 1440 × 900, 1920 × 1080). La partie des contrôles, qui porte l'Estoc, ne le voit pas. Le texte du refus sur la tuile est une décision (SK-2, la page dit pourquoi) : à l'opérateur.
- **Juste au-dessus des seuils**, identique avec l'ancien style : de 801 à 870 de haut le détail de la compétence tombe jusqu'à 10 px ; le pied sort de la carte à 1280 × 801 (les deux langues), à 1280 × 830 (fiche d'un défi, français) et à 1280 × 901 (fiche d'un défi, français).
- Les tuiles du catalogue n'ont pas de marge sur les côtés (`.pm-glist .pm-btn`, `padding:7px 0`, l'emporte sur `.sk-tile`) : le texte touche le bord.
- Sous 1001 de large et plus de 800 de haut (800 × 900), rien ne change : une rangée.

### Pensée
- Une plage de tailles annoncée doit venir d'un balayage des deux axes : PV3 n'avait fait varier que la largeur autour de hauteurs de 864 et 900.

## Passe PV5 — Les fiches : le refus court sur la tuile, le détail et le pied tiennent (2026-12-03)

### La demande
Les deux restes relevés à la Passe PV4, posés avec « Si vous répondez oui, je raccourcis le refus sur la tuile (par exemple « Ultime déjà portée »), la phrase entière restant lisible dans le détail. Je resserre aussi la fiche à ces hauteurs pour garder le pied dans la fenêtre. La marge des tuiles, qui touche toutes les pages à tuiles, je la laisse telle quelle. » ; la réponse de l'opérateur : « Oui, corrige ».

### La mesure avant — [KO] confirmé, plus large que dit à PV4
- `tools/catalogue-sizes.mjs` (qui gagne `sheet-ult`, la fiche avec le Coup de grâce porté à la place de l'Estoc, et `--detail`) sur le code de PV4, en français : 18 échecs sur 24. Le détail tombe à 10 px et le pied sort aussi à 1101 × 801 et à 1001 × 960, pas seulement à 1280 de large ; avec une autre ultime, une seule rangée à 1366 × 768, 1440 × 900 et 1920 × 1080.

### La correction — [OK]
- **Le refus** (`src/ui/skills.ts`, `ui.sk.rankShort`) : la tuile dit « Ultime déjà portée » / « Ultimate taken » (et « Super… ») ; la phrase entière (« Une ultime au plus : Coup de grâce est à la place 3. ») est sous le nom dans le détail. La page des compétences (K) a la même tuile : elle change aussi.
- **La fiche se replie** (`fold`, `src/ui/skills.ts` ; `.sk-tight`, `src/ui/style.ts`) : quand le détail ferait moins de 56 px avec encore à lire, ou que le pied sortirait de la carte. La longue ligne des places part (le détail la dit), le fondu du détail raccourcit (22 px), et au-dessus de 800 px de haut la ligne des rangs part aussi (comme sous 760). Mesuré par la page, à chaque changement de fenêtre : cela dépend de la largeur, de la langue et de la fiche.
- **Écarté** : des règles de taille en CSS (une par largeur, langue et fiche, fragiles).

### Preuves
- **[OK]** Balayage après (`--pages=sheet,sheet-ult,challenge`, huit largeurs de 1001 à 1920, quinze hauteurs de 600 à 1080, en français et en anglais, 720 mesures) : à partir de 720 px de haut, deux rangées entières partout, aucun contrôle hors de la carte, aucun détail sous le seuil (au plus bas 37 px, la fiche d'un défi en français à 1366 × 768, valeur qu'elle avait déjà).
- **[?]** À 600 px de haut le détail reste à 27 px (fiche d'un défi) et 29 px (`sheet-ult`) à partir de 1280 de large, pied dans la fenêtre. Mêmes valeurs avec l'ancien code (comparé en remettant les deux fichiers de PV4), qui n'y montrait même aucune rangée entière avec une autre ultime. L'outil les imprime sans les compter en échec (seuil au-dessus de 600).
- **[OK]** Voisins (Chrome muet) : `catalogue-sizes.mjs` entier, `ui-text.mjs` (les trois fiches, six fenêtres, deux langues), `interfaces-proof.mjs`, `interfaces2-proof.mjs`, `interfaces5-proof.mjs`, `pad-proof.mjs`, `modes-proof.mjs` (anglais et français), `small-screen.mjs` (anglais et français).
- **[KO → OK]** `modes-proof.mjs` en français s'arrêtait au défi : il cherchait le bouton par le mot anglais « sand » (avant ce changement) ; il cherche aussi « sable ».
- **[OK]** Le test de IA-05 tient le repli, celui de SK-2 le refus court et sa phrase dans le détail. `typecheck`, `build`, `art:validate` (0 erreur), `npm test` : 958 sur 958.

### Relevés, d'avant, non corrigés — [?]
- **Une place de moins de 120 px de large** (fiche de match) : le nom passe sous sa touche, et sous 900 de large le bouton « Remplacer » sort de la place. Mesuré en français à 900 de haut : à 701, 800 et 900 de large, et de 1001 à 1020 ; rien à 980, 1000, 1024 et au-delà. Identique avec et sans le repli.
- Les tuiles du catalogue sans marge sur les côtés (laissé, comme annoncé).
- Sous 1001 de large et plus de 800 de haut, une seule rangée (PV4).

### Pensée
- Quand la place manque pour des raisons de texte (langue, longueur d'une ligne), mesurer dans la page tient mieux qu'une liste de seuils.

