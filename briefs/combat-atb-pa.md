# Le combat consolidé : une monnaie, une horloge, un état

Spécification v0, passe CC1 (14/12/2026), **ajustée le 15/12/2026 sur sa fiche 2 (passe CC2, § 0 bis), puis sur ses trois corrections (passe CC3, § 0 ter) et leur suite (passes CC4 à CC7, §§ 0 quater à 0 septies)**. **Rien n'est construit** : ce document est le plan de bout en bout que l'opérateur a demandé (« je veux vraiment un projet
complet et structuré de bout en bout afin de maîtriser chaque recoin du gameplay », « finaliser définitivement ce qui est nécessaire afin de boucher enfin toutes
les inconnues »). Sa fiche 2 (https://claude.ai/artifact/GesmvUiyxY1cRUM9c89d2z, `briefs/fiche-combat-consolide-2.html`) est **lue** (15/12/2026, § 0 bis) ; ce document ne change aucune règle du jeu tant que
le banc d'essai n'a pas rendu sa fiche courte et que les décisions A3 qu'il liste ne sont pas citées mot pour mot.

Sources : sa fiche du 14/12 (https://claude.ai/artifact/He7yxn69kvJLd87sdUrv5c, `briefs/fiche-combat-consolide.html`, dix-sept cartes, citée ci-dessous « F1-xx »), ses messages de la même séance (cités mot pour mot dans le journal), les mesures de
cette passe (`tools/auto-pa-economy.mjs`, `tools/auto-pa-catalogue.mjs`, 84 duels de la poule), `briefs/combat-auto.md` §§ 27 à 50, `src/combat/auto.ts`,
`src/combat/autoData.ts`. Le catalogue complet est dans `briefs/combat-atb-pa-catalogue.md`.

## 0. Comment lire ce document

- Chaque règle est une **fiche de règle** à six champs : qui décide, quand elle se résout, ce qu'elle coûte, ce qui la contre, la statistique qui la module, ce que
  le joueur en voit. Une règle qui n'a pas ses six champs n'est pas finie.
- Chaque inconnue du § 14 est **fermée** (par son choix de la fiche 1 ou de la fiche 2, par une mesure de cette passe ou par une proposition à confirmer) ou **à
  mesurer** (un essai précis : protocole, seuil d'acceptation, repli). Il ne reste aucune inconnue sans l'un des deux.
- Les nombres du modèle d'économie (§ 4) sont des **indications** : le modèle prend les durées mesurées sur le duel actuel (84 duels de poule, sept rivaux) et
  suppose un joueur qui alterne attaques simples et compétences. Les essais T1 à T12 (§ 14) les confirment sur le vrai duel avant toute construction.

## 0 bis. Les décisions de la fiche 2 (lue le 15/12/2026)

Quinze cartes, quinze réponses ; `decisions/A1` à `E1` de l'artefact. Ses choix mot pour mot, et ce qui en découle ici. Aucune décision A3 n'est appliquée (E1 « D'abord discuter encore : rien ne se lance »).

| Carte | Son choix (mot pour mot) | Ce qui en découle |
|---|---|---|
| A1 Plafond et départ | « Plafond 4, départ 1 PA » | tel quel (U-02, U-08) |
| A2 Le rythme | « Attaque simple 20 % plus rapide pour tous » | **retirée** (sa réponse du 15/12 : « Oui, la retirer », § 0 sexies) : l'attaque simple ne prend pas ×0,8 (**mais sa cible est 1 à 1,5 s, § 0 septies**) ; sa raison (cinq compétences par minute) est tombée avec « un PA par coup réussi » et à ×0,8 elle faisait passer deux compétences d'Ouvrir sous leur plancher (U-05) |
| A3 Les prix | « Compétences 25 à 1 PA, 16 à 2, 5 à 3 ; garde 1, esquive 2, parade 2 » | **la parade à 2 PA n'existe plus** : voir B1, B2 (U-03) |
| B1 Quelles réactions | « Garde et Esquive seulement ; la parade reste une compétence » ; sa note : « garde devient parade a 1 AP et 100% si dans les 0,4s dernières secondes seulement, ouvre l’attaquant 6 s et coupe sa charge » | deux réactions, la garde à 1 PA devient une parade dans les 0,4 dernières secondes (§ 5.1) ; le Renvoi n'est pas une réaction ; la compétence Garde de riposte reste (U-14) |
| B2 La parade | « Pas de bouton : la garde prise dans les 0,4 s est une parade » | pas de bouton de parade (§ 5.1) ; **le remboursement de précision de la fiche 1 est retiré** (sa réponse du 15/12 : « Oui, le retirer », U-42) |
| B3 Riposte et coup familier | (case non cochée) sa note : « oui faisons plus simple : après une réaction réussie, ta prochaine attaque simple se charge à moitié (environ 1 s gagnée) et rapporte son PA comme toute attaque qui touche » | lu comme la **première option** (riposte en tempo, sans PA ; le coup familier est l'arme) : U-13, U-15 |
| B4 Le tirage de fond | « Lancer l'essai T1 (quatre variantes) et décider sur ses chiffres » | T1 reste au banc (U-24) |
| B5 Qui réagit en automatique | « Le fond de tirage seul : aucune réaction payée en automatique » | **sans objet depuis sa correction du 15/12** : plus de mode automatique pour le joueur (§ 0 ter, U-31) |
| C1 Les verbes | « Trois familles et six verbes (14 / 15 / 5 / 5 / 3 / 4) » | tel quel (U-28) |
| C2 Le plancher | « Par seconde occupée ; Ouvrir ≥ ×1,0, Punir ≥ ×1,5 dans son moment ; deux retouches » ; sa note : « Ouvrir > x1,2 plutot et punir > x1,6 ... A valider par des tests pour pas briser » | **contrats relevés : Ouvrir ≥ ×1,2, Punir ≥ ×1,6** ; trois retouches au lieu de deux ; à valider par T2 et T3 avant de toucher une valeur (§ 7.3, U-19) |
| C3 Limite d'ultimes | « Retirer la limite : le plafond de PA la tient (essai T7) » | tel quel (U-30) |
| C4 La mise en scène | « Palier 3 : vide noir ; palier 2 : arène ; palier 1 : aucune » | tel quel (U-32) |
| D1 Les rivaux | « Mêmes règles ; revenu et taux de réaction par style, réglés par l'essai T8 » | tel quel (U-25) |
| D2 Les boutons | « Autre disposition » ; sa note : « la croix (haut, bas, gauche, droite) lance les quatre compétences, dans l’ordre que tu as choisi ; A esquive, B garde car garde parfaite = parade et Y est vraiment optionnel (car ça pourrait te faire perdre des AP et finalement annuler une charge par une esquive ou garde fait plus perdre des AP de la charge car on dépense des AP pour l'action de charge/esquive déjà » | croix : compétences ; A esquive ; B garde ; **ni bouton de parade ni bouton d'annulation** (§ 8, U-46) ; X et Y restent libres |
| E1 Le banc | « D'abord discuter encore : rien ne se lance » | le banc **n'est pas lancé** |

## 0 ter. Ses trois corrections du 15/12/2026 (passe CC3)

Après le résumé du gameplay (« donc resumons le gameplay de combat ? »), trois corrections, mot pour mot, et ce qu'elles font aux règles. Elles se lisent comme des **décisions de sa part** (état F3 : réponse dans la conversation) ; ce qu'elles entraînent et qu'il n'a pas dit est marqué « proposé » et listé au registre (U-47 à U-51). Rien ne se lance (E1 tient toujours).

| Sa phrase (mot pour mot) | Ce qui en découle |
|---|---|
| « oublions ca car ca perturbe le gameplay » (à propos de : « Hors tournoi, l'ordinateur peut jouer à ta place et se défend alors par le tirage de fond, sans dépenser de PA ») | **Plus de mode automatique pour le joueur** : tout combat du joueur se joue à la main, tournoi ou non (défi, vol attrapé, coup de force, représailles, événement). Le plan reste l'intelligence des rivaux, du laboratoire, de la répétition de maître Corvin et des combats hors écran, **pas un réglage du joueur** (§ 8, U-47, U-48). La carte B5 devient sans objet (U-31). |
| « on devrait se tenir a une attaque simple avec possibilite de multi-coup ( qui donne des PA a chaque coup reussi ) » (à propos de : « l'attaque simple (celle de ton arme, charge ×0,8) et l'attaque puissante (par le plan) ») | **Une seule action de base : l'attaque simple**, à un ou plusieurs coups selon l'arme (la lame importée deux, le sabre trois), et **chaque coup qui touche rapporte 1 PA** (U-04, § 4). L'attaque puissante disparaît comme action de base (proposé : § 8.2, U-49). |
| « finalement elle perd pas de PA dans la charge ne finit par s'executer car la consommation de PA se fait au moment de l'execution de l'action et non sa charge » (à propos de : « Une charge annulée ou coupée perd son PA ») | **Le prix se vérifie à l'appui et se paie à la sortie** : une charge annulée ou coupée ne coûte aucun PA, seulement le temps déjà chargé (§ 4.3, § 5.3). Cela remplace « Toujours perdus » (F1) : U-16, U-23. |
| « sa devient de plus en plus structure... continue encore a peaufiner » | le document est resserré en conséquence ; les questions qui restent sont au § 14.4 ter. |

## 0 quater. Sa suite du 15/12/2026 (passe CC4)

Ses réponses aux trois points laissés ouverts par la passe CC3, mot pour mot.

| Sa phrase (mot pour mot) | Ce qui en découle |
|---|---|
| « bien entendu on integre la possibilite de critique » (à propos de : « chaque coup qui touche te donne 1 PA ») | un coup de l'attaque simple peut être **critique** (§ 4.4, U-52) ; il rapporte son PA comme un autre coup |
| « Oui » (à propos de : « les réactions payées visent-elles seulement les attaques chargées autres que l'attaque simple ? ») | **U-43 fermée** (F3) : une réaction payée ne vise que les attaques chargées autres que l'attaque simple, qui reste au tirage de fond (§ 5.1) |
| « tu peux retirer l'attaque puissante, ce serait plutot un coup critique de l'attaque simple comme ca tu peux utiliser l'effet, motion de coup puissant lorsqu'il y a un critique... » | **U-49 fermée** (F3) : l'attaque puissante est retirée ; **le coup critique en est l'héritier** : le geste, l'effet et le son du coup puissant jouent sur le coup critique (§ 4.4, § 8.2) ; la blessure suit le critique (U-50) |
| « On avance continuons » | le critique est écrit (§ 4.4) et mesuré là où il touche le reste (le plancher, § 7.3) ; les points qui restent ouverts sont au § 14.4 ter et 14.4 quater |

## 0 quinquies. Sa suite du 15/12/2026 (passe CC5)

| Sa phrase (mot pour mot) | Ce qui en découle |
|---|---|
| « peut etre plus necessaire » (à propos de : « Passer » le combat, le dernier endroit où l'ordinateur joue pour lui) | lue comme « **plus nécessaire** » : **« Passer » est retiré** (U-48, F3) ; la pause garde « Reprendre », la manette, les réglages et « Abandonner » (une défaite, MA1). **L'ordinateur ne joue plus jamais à la place du joueur dans un combat.** S'il voulait dire « peut-être pas retiré », il le dit : il suffit de rouvrir U-48. |
| « exactement continue la planification de la conception » (à propos de : le banc T1 à T14 ne se lance pas, la conception continue) | le banc reste **non lancé** ; cette passe comble les trous de la conception : §§ 2 bis, 3 bis, 7.6, 9, 13 bis, 13 ter, 13 quater |
| « on avance correctement et de maniere coherente structure » | chaque règle a ses six champs, chaque inconnue son état ; § 14.4 quinquies (U-53 à U-56) |

## 0 sexies. Sa réponse sur A2 (15/12/2026, passe CC6)

| Question | Sa réponse (mot pour mot) | Ce qui en découle |
|---|---|---|
| Retire-t-on la vitesse ×0,8 de l'attaque simple (A2) ? | « Oui, la retirer » | **A2 retirée** (U-05 F3) : l'attaque simple garde sa charge d'aujourd'hui (2,16 s) ; le modèle (§ 4.2 bis), le plancher des compétences (§ 7.3) et les essais (T4) sont refaits à cette vitesse. Aucune règle de vitesse de l'attaque simple n'est plus à écrire : un changement de moins. |

## 0 septies. Sa précision sur la vitesse de l'attaque simple (15/12/2026, passe CC7)

| Sa phrase (mot pour mot) | Ce qui en découle |
|---|---|
| « on devrait viser 1-1.5s » (à propos de : « l'attaque simple garde sa charge d'aujourd'hui (2,16 s) ») | la charge de l'attaque simple **vise 1 à 1,5 s** (2,16 s aujourd'hui) ; valeur de travail **1,25 s** ; **le coup garde sa valeur par seconde** (le poids de chaque coup et sa jauge baissent du facteur du cycle : § 4.2 ter, U-58) ; l'essai T4 mesure 1,0 / 1,25 / 1,5 s |

## 1. Les principes

1. **Une monnaie** : le point d'action (PA). Tout ce qui est plus qu'une attaque simple se paie en PA : compétences et réactions.
2. **Une horloge** : la charge. Toute action se charge ; ce qui se charge peut être vu, donc contré. Seules les réactions sont instantanées.
3. **Un état** : la faille. La cible est dans un état (normal, en charge, ouverte, rompue) et chaque compétence se lit par rapport à cet état.
4. **Le joueur est le chef d'orchestre** : il choisit quand lancer chaque compétence et quand réagir ; l'attaque simple est la seule action qui part seule (F1-A1, sa phrase « j'aime l'orientation vers chef d'orchestre »). **L'ordinateur ne joue jamais à sa place** (sa correction du 15/12 : « oublions ca car ca perturbe le gameplay »).
5. **Mêmes règles pour tous** (F1-C3, avec son « attention à ce que ça ne soit pas trop strict pour les rivaux » : § 9) : Ren et les rivaux ont des PA, des
   prix, des réactions ; ce sont les statistiques, l'équipement et le plan qui font l'écart.
6. **Simple d'abord** (ses mots : « le jeu doit aussi être simple et cohérent dans son utilisation », « je ne veux pas tomber dans une sur-config ») : pas de
   règle par type de compétence, pas de modificateur de PA par l'équipement (le nombre de coups d'une arme est une donnée de l'arme, pas un modificateur), pas de seconde monnaie.
7. **Rien de caché** (AU-04) : tout nombre qui décide d'un coup se lit à l'écran (§ 10).

## 2. Les entités

| Entité | Ce qu'elle porte | Où c'est déjà dans le code |
|---|---|---|
| Combattant | vie, cinq statistiques, jauge de rupture, **PA (nouveau)**, kit de quatre compétences, plan (les rivaux seulement) | `AutoFighter`, `src/combat/stats.ts` |
| Action de base | **l'attaque simple**, seule action automatique : un ou plusieurs coups selon l'arme, **1 PA par coup qui touche** ; **un coup peut être critique** (§ 4.4) ; plus d'attaque puissante (U-49, § 8.2) | `autoLight` (`autoHeavy` retirée) |
| Compétence | famille, verbe, prix en PA, charge, effet, moment | `AUTO_SKILLS`, `AUTO_ROLES` |
| Réaction | garde, esquive, parade ; prix en PA ; fenêtre = la charge de l'attaque reçue | **nouveau** (aujourd'hui un tirage) |
| État de la cible | normal, en charge, ouvert (faille), rompu (rupture) | `exposed`, `open`, rupture : `src/combat/auto.ts` |

### 2 bis. Ce que chaque statistique règle (le champ « statistique » de chaque règle)

| Statistique | Ce qu'elle règle | Ce qu'elle ne règle pas |
|---|---|---|
| Santé | combien de coups avant le K.O. | — |
| Attaque | les dégâts de tout coup (puissance × 2·A/(A+D)) ; avec la Défense de la cible, la part qu'une garde retient (0,3 à 0,7) | le prix en PA, le plafond, le revenu |
| Défense | les dégâts reçus ; la part qu'une garde retient | la fenêtre d'une réaction |
| Endurance | la jauge de rupture (×10/E par coup) | — |
| Vivacité | la vitesse de charge (×10/V ; le tempo d'un rival) ; **la chance d'un coup critique** (1,5 % par point, § 4.4) | la fenêtre de la parade, la durée des ouvertures |
| *(aucune)* | **la fenêtre de la parade (0,4 s), la durée des ouvertures (2,5 / 4 / 6 s), les prix, le plafond, le revenu d'un coup, les prix des réactions** | rien de caché, rien d'inégal entre le joueur et un rival |

## 3. L'horloge : la charge

- Toute action commence par une charge ; l'action part à la fin de la charge. Les durées sont celles du duel actuel (cadence ×3 : `AUTO_CADENCE` charge 1,8,
  puissante 3,2 *(retirée avec l'attaque puissante, § 8.2)*, pause 3, effet 3) : attaque simple 2,16 s, compétences 2,5 à 8,3 s selon le niveau, ultimes 2,5 à 8,3 s.
- Un combattant fait **une action à la fois** (inchangé). Pendant sa charge il est *exposé* s'il charge autre chose qu'une attaque simple : ni garde ni
  esquive de sa part, et un coup rapide le punit ×1,7 (`punish`).
- **Aucune compétence n'est instantanée** (sa question « comment s'exécutent les compétences : avec un léger temps de chargement ou instantanément ? » ; réponse proposée : la charge, c'est ce qui
  donne la fenêtre aux réactions). Le « lancer tout de suite » qu'il évoquait est une **réaction** (instantanée), pas une compétence.
- **Pas de pause par compétence** (la pause de 8 / 16 / 28 s et le stock d'usages disparaissent : § 13) : le seul frein est le prix en PA. Une compétence ne peut
  pas être relancée tant que sa propre charge n'est pas finie (règle naturelle) ; l'écart avec « la même deux fois de suite » se règle par les PA.
- **Vitesse de l'attaque simple : 1 à 1,5 s de charge** (sa réponse du 15/12 : « on devrait viser 1-1.5s » ; 2,16 s aujourd'hui ; **valeur de travail 1,25 s**, T4 mesure 1,0 / 1,25 / 1,5 s). A2 (« 20 % plus rapide pour tous », ×0,8 = 1,73 s) avait été retirée ; sa cible est plus ambitieuse. **Le coup garde sa valeur par seconde** : son poids de base et sa jauge baissent du facteur du cycle, sinon le plancher des compétences casse (§ 4.2 ter) ; ce qui change est la **texture** (plus de coups, plus petits, plus de PA par minute), pas l'équilibre. Mêmes règles pour les rivaux.
- **Le prix d'une compétence se paie à sa sortie, pas à sa charge** (sa correction du 15/12, § 4.3).

### 3 bis. La boucle du combattant et ses cas limites (U-54)

1. **Par défaut** le combattant enchaîne les attaques simples (charge, coups, temps mort, charge...) : c'est tout ce qui part seul.
2. **Un appui de compétence** (1 à 4, la croix) **vérifie le prix à l'appui** (refus : bouton grisé, signal, rien ne se passe) puis est **mis en attente** : la charge commence **à la fin de l'attaque simple en cours**, jamais au milieu de ses coups ; un second appui remplace le premier (une attente à la fois, comme le mode manuel d'aujourd'hui) ; si, entre l'appui et le début de la charge, une réaction a dépensé les PA, le prix est vérifié de nouveau et l'attente tombe (un signal).
3. **Une réaction est immédiate** : elle **annule l'action en cours** (une charge de compétence ou une attaque simple ; les coups d'une attaque simple qui n'ont pas touché sont perdus), sans PA perdu ; elle **se tient jusqu'à l'impact** (le combattant ne fait rien d'autre : appuyer tôt, c'est renoncer à son action pour le temps qui reste ; appuyer dans les 0,4 dernières secondes, c'est la parade) ; après l'impact il reprend la boucle (avec le tempo de la riposte, § 5.4) ; la compétence en attente reste en attente.
4. **Refus** (PA insuffisants, aucune attaque chargée à contrer, déjà réagi à cette attaque, étourdi, figé, rompu) : rien n'est dépensé, rien ne bouge, un signal le dit.
5. **Rupture et étourdissement** : la charge en cours est **mise en pause** (elle repart ensuite, rien n'est perdu), aucune réaction possible.
6. **K.O.** : fin du duel, les PA ne comptent plus. **Pause** (arène) : l'horloge d'entrée est gelée ; le temps ne s'arrête jamais autrement.

## 4. La monnaie : les PA

| Règle | Valeur | Origine |
|---|---|---|
| Revenu | **+1 par coup qui touche** de l'attaque simple (un coup gardé, esquivé, paré ou manqué ne rapporte rien : proposé, U-04 ; un coup critique rapporte comme un autre) ; rien d'autre ne rapporte | sa correction du 15/12 « qui donne des PA a chaque coup reussi » (remplace F1-B2 « +1 par attaque simple qui touche au moins une fois ») |
| Prix | compétence 1, 2 ou 3 ; réaction 1 (la garde, qui devient parade dans les 0,4 dernières secondes) ou 2 (l'esquive) ; **vérifié à l'appui, payé à la sortie** (§ 4.3) | F1-B3 « 1, 2 et 3 PA », ses « Oui ok » sur les prix, A3 de la fiche 2 |
| Plafond | **4** (un ultime à 3 et une garde à 1 tiennent ensemble) | A1 « Plafond 4, départ 1 PA » ; avec un PA par coup le plafond est atteint 41 % du temps (§ 4.2 bis) : repli 5 (T4) |
| Départ | 1 PA au début d'un combat | A1 |
| Perte | un PA gagné au plafond est perdu ; **une charge annulée ou coupée ne perd rien** (le prix se paie à la sortie) | sa correction du 15/12 (remplace F1-C4 « Toujours perdus ») |
| Équipement | **aucun** modificateur de PA : l'équipement joue sur la charge et les statistiques ; **la seule porte de l'arme vers les PA est son nombre de coups** (la lame importée 2, le sabre 3, une arme lente 1), donnée qui existe déjà (§ 8.3) | principe 6 |

### 4.1 Ce que le duel actuel dit

84 duels (sept rivaux × douze graines, étape 1 de la poule, Ren au kit de départ, plan automatique ; Ren gagne 94 %, 100 s en moyenne) :

- par minute, Ren lance 7,15 attaques simples (5,95 touchent au moins une fois), 1,0 attaque puissante et 6,7 compétences ; un rival lance 4,8 simples, 0,83
  puissantes et 5,0 compétences (dont deux offensives environ) ;
- les attaques chargées qui atteignent Ren : 2,8 par minute (67 % touchent, 28 % sont gardées, 5 % esquivées) ; elles font 51 à 86 % (environ 70 %) des dégâts
  qu'il subit ; une attaque chargée qui touche ôte 7 à 24 % de sa vie (Marek 24, Ilse 19, Cassius 16, Vessa 10, Orla 9, Rhosk 7, Tobin 7) ; au plus 40 % par
  action (CO-5) ;
- le revenu de PA de Ren est stable d'un rival à l'autre (5,25 attaques simples touchantes par minute contre Vessa, 6,81 contre Ilse : ±15 %) : **pas de
  spirale** dans la poule ;
- **sans l'attaque puissante du rival** (U-49), les attaques chargées reçues tombent d'environ 2,8 à 2,0 par minute (ses puissantes en étaient 0,83) : c'est sur ce chiffre que se lit le critère de réactions (§ 12).

### 4.2 L'économie modélisée (passe CC1 : un PA par attaque qui touche, gardée pour mémoire)

`node tools/auto-pa-economy.mjs --runs=500` : un joueur qui alterne attaques simples et compétences (kit : une technique, un super, une garde, un ultime), des
attaques chargées de 2,8 par minute, des failles de 0,8 par minute (durées 2,5 / 4 / 6 / 10 s), un joueur « patient » (il garde de quoi payer l'ultime et dépense
au plafond), il réagit à 70 % des attaques qui arrivent et peut annuler sa charge pour le faire dans 40 % des cas.

| Configuration | Comp./min | Ultimes/min | Réactions/min | PA perdus/min | % du temps à 0 PA | PA moyens |
|---|---|---|---|---|---|---|
| Prix 1/2/3, plafond 4, revenu par simple qui touche, gourmand (il dépense tout de suite) | 6,7 | 0 | 1,4 | 0 | 7 | 0,9 |
| **Idem, patient** | 4,5 | 0,56 | 1,5 | 0 | 8 | 2,2 |
| Patient, plafond 3 | 4,8 | 0,38 | 1,4 | 0 | 11 | 1,5 |
| Patient, plafond 5 | 5,5 | 0,62 | 1,5 | 0 | 7 | 2,4 |
| Patient, attaque simple 20 % plus rapide | 5,0 | 0,58 | 1,5 | 0 | 7 | 2,2 |
| **Patient, attaque simple 30 % plus rapide** | **5,3** | 0,57 | 1,5 | 0 | 7 | 2,3 |
| 30 % plus rapide, plafond 3 | 5,5 | 0,44 | 1,3 | 0 | 10 | 1,5 |
| 30 % plus rapide, plafond 5 | 6,5 | 0,65 | 1,4 | 0 | 7 | 2,5 |
| 30 % plus rapide + riposte en tempo (§ 5.4) | 5,4 | 0,59 | 1,4 | 0 | 7 | 2,3 |
| 30 % plus rapide, prix 1/1/2 | 6,2 | 0,84 | 1,4 | 0 | 5 | 2,5 |
| Revenu par coup qui touche, simple 20 % plus rapide | 6,5 | 0,66 | 1,3 | 2,8 | 6 | 2,3 |
| Idem, plafond 5 | 8,3 | 0,73 | 1,2 | 0 | 6 | 2,8 |
| Il réagit à tout (100 %), simple 30 % plus rapide | 4,7 | 0,57 | 2,2 | 0 | 8 | 2,2 |
| Kit de départ (Estoc, Poussée, Rempart, Ferveur), patient, 30 % plus rapide | 6,2 | 0,65 | 1,4 | 0 | 7 | 2,5 |

Lectures :

1. **Le revenu est le limiteur, pas le plafond** : sous « +1 par simple qui touche », aucun PA n'est perdu au plafond (0 dans toutes les lignes), et passer du
   plafond 4 au plafond 5 ajoute environ un PA moyen mais peu de compétences. Le plafond est donc une règle de **structure**, pas de débit : 4 permet
   « ultime (3) + garde (1) », 3 interdit de tenir les deux. **Fermé : 4** (U-02).
2. **Le critère « au moins 5 compétences par minute » est atteint avec une attaque simple 20 à 30 % plus rapide** (5,0 à 5,3) ; sans, 4,5 (patient). Le revenu
   par coup qui touche fait 6,0 à 6,5 mais perd 2,6 à 2,8 PA par minute au plafond 4 : il faut alors le plafond 5. Le choix de la fiche 1 (+1 par simple qui
   touche, F1-B2) est gardé.
3. **Le critère « au moins 2 réactions par minute » n'est pas atteint** (1,3 à 1,5) : il n'est pas limité par les PA mais par le **nombre d'attaques
   dangereuses qui arrivent** (2,8 par minute ; 2,2 réactions seulement si le joueur réagit à toutes). C'est une question de rythme des rivaux : essai T5
   (cadence des rivaux ×0,8 et mêmes règles de PA pour eux, § 9).
4. **Le prix 1/1/2** donne le plus d'ultimes (0,84 par minute) ; le 1/2/3 retenu en donne 0,57. Un ultime toutes les 105 s est rare mais pas un événement :
   fermé, 1/2/3 (U-03).
5. **La riposte en tempo ne change presque rien à l'économie** (5,4 contre 5,3) : c'est une récompense de rythme, pas de monnaie, ce qui est le but (§ 5.4).
6. Le joueur gourmand dépense plus (6,7) mais ne lance jamais d'ultime (0 par minute) : **le jeu récompense la patience**, ce que le plan automatique doit
   imiter (§ 8).

### 4.2 bis L'économie sous ses trois règles du 15/12 (passe CC3)

`node tools/auto-pa-economy.mjs --runs=600 --set=final` : le même joueur, mais **un PA par coup qui touche** (chaque coup touche à 74 %, mesuré : 10,6 coups réussis sur 14,3) et **le prix payé à la sortie** (une réaction annule la charge sans rien perdre). L'attaque simple de la lame importée fait deux coups, celle du sabre trois.

| Configuration (patient, prix 1/2/3, départ 1, simple ×1,0) | Comp./min | Ultimes/min | Réactions/min | PA gagnés/min | PA perdus/min | % du temps au plafond | % à 0 PA |
|---|---|---|---|---|---|---|---|
| **Lame à 2 coups, plafond 4 (ses règles, A1)** | **6,0** | 0,59 | 1,3 | 11,2 | **2,6** | 41 | 3 |
| Une arme à 1 coup | 5,4 | 0,58 | 1,4 | 10,3 | 0 | 36 | 3 |
| Le sabre à 3 coups | 6,4 | 0,61 | 1,3 | 11,7 | 6,1 | 44 | 3 |
| Lame, plafond 5 | 7,7 | 0,67 | 1,3 | 12,1 | 0 | 21 | 3 |
| Sabre, plafond 5 | 8,4 | 0,69 | 1,2 | 12,9 | 1,9 | 29 | 2 |
| Lame, plafond 6, prix 2/3/4 | 5,6 | 0,53 | 1,5 | 15,4 | 0 | 12 | 2 |
| Lame, plafond 4, ultime à 4 PA | 5,9 | 0,44 | 1,3 | 11,2 | 2,8 | 43 | 4 |
| Lame, réactions à 2 et 3 PA | 5,9 | 0,60 | 1,1 | 11,6 | 2,6 | 40 | 4 |
| Pour mémoire : un PA par attaque dont un coup au moins touche | 5,0 | 0,56 | 1,4 | 9,8 | 0 | 34 | 3 |
| Pour mémoire : simple ×0,8 (A2 retirée) | 6,6 | 0,63 | 1,3 | 11,9 | 2,9 | 45 | 3 |
| Joueur gourmand (il lance dès que le prix est payé) | 8,5 | 0,28 | 0,8 | 11,2 | 0 | 0 | 4 |

Lectures :

1. **Le rythme est proche de celui d'aujourd'hui** (6,0 compétences par minute au modèle, 6,7 mesurées sur Ren) et il est **tenu par la charge, pas par les PA** : changer les prix (ultime à 4, techniques à 2), le prix des réactions ou le départ ne déplace presque rien (5,6 à 6,0) ; seul un plafond plus haut le fait (plafond 5 : 7,7). Les PA règlent **le choix** (un ultime, une réaction ou une compétence courante), pas le débit.
2. **La bourse est large** : la lame laisse perdre 2,6 PA par minute au plafond (19 % de ce qu'elle produit), le sabre 6,1 (34 %), une arme à un coup rien ; 36 à 44 % du temps au plafond. Un PA par coup récompense les armes à coups multiples, **mais le plafond les rattrape** : le sabre remplit plus vite (une dépense revient en deux attaques) sans rien ajouter au-delà. Ce n'est pas un défaut en soi (« dépense ou perds » pousse à jouer) ; c'est **le seul levier de calage** de la règle : T4 mesure plafond 4 / 5 ; repli : plafond 5.
3. **A2 est retirée** (sa réponse du 15/12) : elle visait cinq compétences par minute, la vitesse d'aujourd'hui en donne 6,0 ; à ×0,8 elle ajoutait 0,6 compétence par minute, 0,3 PA perdu, et deux compétences d'Ouvrir sous leur plancher (§ 7.3).
4. **La patience paie encore** : le gourmand lance 8,5 compétences par minute mais 0,28 ultime ; le patient 0,59, au prix de 2,5 compétences par minute de moins (U-10).
5. **Les réactions** : 1,3 par minute pour 2,8 attaques chargées reçues, 0,9 pour 2,0 (sans l'attaque puissante du rival, U-49) ; elles sont limitées par ce qui arrive, pas par la bourse. Le critère « au moins deux réactions par minute » était le mien, pas le sien : il est remplacé (§ 12).
6. **Une attaque qui touche une cible en charge, ouverte ou rompue touche toujours** (elle ne peut ni garder ni esquiver) : c'est là que les PA arrivent le plus vite, donc **punir fait le plein** et la boucle ouvrir, punir, refaire le plein se ferme sans règle de plus (le modèle ne l'inclut pas : T4 le mesure).

### 4.2 ter La charge de l'attaque simple à 1 à 1,5 s (passe CC7)

Sa phrase : « on devrait viser 1-1.5s ». Deux mesures : le **plancher** des compétences (`node tools/auto-pa-catalogue.mjs --lightF=<charge / 2,16>`) et l'**économie** (`node tools/auto-pa-economy.mjs --runs=500 --set=vite`, la lame à deux coups, un PA par coup réussi, patient).

**Le plancher, si chaque coup garde ses dégâts d'aujourd'hui** (le cycle de l'attaque simple raccourcit, sa valeur par seconde monte : **sans la règle ci-dessous, la charge de 1,25 s casse le plancher**) :

| Charge | Valeur de l'attaque simple par seconde occupée | Ouvrir ≥ ×1,2 tenu | Punir ≥ ×1,6 tenu |
|---|---|---|---|
| 2,16 s (aujourd'hui) | 15,4 | 13 / 14 | 13 / 15 |
| 1,5 s | 18,9 | 10 / 14 | 13 / 15 |
| 1,25 s | 20,8 | **4 / 14** | 13 / 15 |
| 1,0 s | 23,0 | **4 / 14** | 13 / 15 |

**Règle** : le poids de base de chaque coup de l'attaque simple baisse du **facteur du cycle** = (charge + 1,34 s) / 3,5 s (0,81 à 1,5 s, **0,74 à 1,25 s**, 0,67 à 1,0 s), et sa jauge de rupture du même facteur (sinon la rupture arrive 35 % plus vite à 1,25 s). Avec le facteur du critique (§ 4.4) : **1,75 × 0,74 ÷ 1,225 ≈ 1,06** à 1,25 s. L'attaque simple vaut alors **la même chose par seconde qu'aujourd'hui, mesuré** (`node tools/auto-pa-catalogue.mjs --lightF=0.579 --lightW=auto` : 15,36 par seconde occupée à 1,5 s, 1,25 s et 1,0 s ; avec le critique `--critp=0.15 --critm=2.5` et le poids divisé par 1,225 : 15,27) : le plancher reste celui du § 7.3 (**26 / 29 à chaque charge** : Ouvrir 13 / 14, Punir 13 / 15), le duel garde son équilibre ; rien ne change que la texture (environ 35 % de coups en plus par minute, chacun plus petit : à surveiller, T4 compte les coups par minute).

**L'économie** (le revenu de PA monte avec le nombre de coups) :

| Configuration (lame à 2 coups, patient) | Comp./min | Ultimes/min | Réactions/min | PA gagnés/min | PA perdus/min | % au plafond |
|---|---|---|---|---|---|---|
| 2,16 s, plafond 4, prix 1/2/3 | 6,0 | 0,60 | 1,3 | 11,2 | 2,6 | 41 |
| 1,5 s, plafond 4, prix 1/2/3 | 6,8 | 0,64 | 1,3 | 12,2 | 3,1 | 47 |
| **1,25 s, plafond 4, prix 1/2/3** | **7,2** | 0,67 | 1,3 | 12,9 | **3,2** | 50 |
| 1,0 s, plafond 4, prix 1/2/3 | 7,6 | 0,66 | 1,2 | 13,2 | 3,4 | 52 |
| 1,25 s, plafond 5, prix 1/2/3 | 9,1 | 0,74 | 1,2 | 13,7 | 0 | 25 |
| 1,25 s, plafond 6, prix 2/3/4 | 6,9 | 0,60 | 1,4 | 18,3 | 0 | 15 |
| 1,25 s, plafond 4, prix 2/3/4 | 6,1 | 0,46 | 1,3 | 17,0 | 2,0 | 44 |
| 1,25 s, une arme à 1 coup | 7,1 | 0,65 | 1,3 | 12,7 | 0 | 48 |
| 1,25 s, le sabre à 3 coups | 7,4 | 0,68 | 1,3 | 13,1 | 7,2 | 51 |
| 1,25 s, un PA par attaque dont un coup touche (fiche 1) | 6,3 | 0,60 | 1,3 | 11,6 | 0 | 43 |
| 1,25 s, gourmand | 9,7 | 0,31 | 0,8 | 12,7 | 0 | 0 |

Lectures : **(1)** à 1,25 s la configuration décidée (plafond 4, prix 1/2/3) donne **7,2 compétences par minute** (6,7 mesurées aujourd'hui, +8 %) et perd 3,2 PA par minute (20 % de ce qu'elle produit, la même part qu'à 2,16 s) : **rien à rouvrir** (A1, A3) ; le rythme monte un peu. **(2)** Si l'essai la trouve trop généreuse, le repli est **plafond 6 et prix 2/3/4** (6,9 compétences par minute, rien de perdu, 15 % au plafond : les PA redeviennent rares), qui rouvre A1 et A3 et **n'est proposé que si T4 le demande**. **(3)** Les réactions ne bougent pas (1,3 par minute : limitées par ce qui arrive). **(4)** La vitesse de l'attaque simple règle le revenu, pas le rythme des compétences, qui reste tenu par leur charge (2,5 à 8,3 s : une compétence dure deux attaques simples ou plus).

### 4.3 Quand le PA se paie : à la sortie (sa correction du 15/12)

Sa phrase : « la consommation de PA se fait au moment de l'execution de l'action et non sa charge ».

- **À l'appui** : le prix est **vérifié** ; faute de PA le bouton est grisé et l'appui refusé, rien ne se passe (un signal le dit).
- **Pendant la charge** : aucun PA n'est retiré ni réservé ; les pastilles restent pleines, et la barre montre en filigrane celles qui partiront (§ 10).
- **À la sortie du coup** : le prix est **payé**. Une charge annulée (par sa propre réaction), coupée (interruption, Feinte, parade) ou finie par le K.O. ne coûte **aucun PA** (une rupture ou un étourdissement la met seulement en pause : elle repart, § 3 bis) : elle coûte le **temps** déjà chargé (le modèle : 0,36 annulation par minute, environ 0,7 s perdue par minute) et, si l'adversaire l'a coupée, l'ouverture de 6 s qu'il en tire.
- **Les PA ne peuvent pas manquer à la sortie** : un seul acte à la fois, et les PA ne baissent que par un acte du joueur (une réaction, qui annule la charge en cours) ; à la sortie ils sont ceux de l'appui. Aucun état « sortie ratée » à écrire dans cette version (§ 11, invariant 6).
- **Une réaction se paie à l'appui** : son exécution est l'appui (instantanée, principe 2) ; le prix est le même prise tôt (garde) ou dans les 0,4 dernières secondes (parade).
- **Ce que cela change** : annuler ne coûte plus que du temps, donc **la Feinte et la parade valent par leur ouverture** et non par un PA de moins pour l'adversaire ; et le bouton d'annulation (retiré par sa note sur D2 : « pourrait te faire perdre des AP ») n'a plus cette raison de l'être (U-46).

### 4.4 Le coup critique (sa phrase du 15/12 : « bien entendu on integre la possibilite de critique »)

Le critique est l'**héritier de l'attaque puissante** : son geste, son effet et son son jouent quand un coup de l'attaque simple est critique (§ 8.2). Fiche de règle :

| Champ | Règle (proposée, U-52 ; les nombres sont ceux de l'essai T14) |
|---|---|
| Qui décide | le tirage du duel : **un tirage par coup**, clé le frappeur, le rang de l'action et le rang du coup (comme les autres tirages : le duel reste une fonction pure) |
| Quand | à chaque coup de **l'attaque simple qui touche** (ni gardé, ni esquivé, ni paré, ni manqué : la garde absorbe un critique, comme elle absorbait la puissante) ; **une compétence n'est jamais critique** (« un coup critique de l'attaque simple ») |
| Effet | les dégâts du coup ×**2,5** ; le coup compte pour **deux coups** sur la jauge de rupture, comme une compétence (RY-3) ; les états se multiplient (faille ×1,25, rupture ×1,4) ; **le plafond de 40 % de la vie par action tient** (CO-5) ; son PA : 1, comme tout coup qui touche |
| Coût | aucun |
| Ce qui le contre | la garde et l'esquive, par le tirage de fond (U-43) : un critique est un coup de l'attaque simple, il n'a pas de réaction payée |
| Statistique | la chance est de **1,5 % par point de Vivacité** (15 % à Vivacité 10, celle de Ren au départ) ; le multiplicateur ne bouge pas ; aucune statistique de plus, aucun objet de plus (principe 6) |
| Ce que le joueur voit | le **geste du coup puissant** sur ce coup (son frame de frappe, son effet « L'éclat », son son), « Critique ! » sur le nombre ; le replay lit le script d'avance : le début du geste est joué avant le contact, comme les trois attaques à annonce (`FxRecipe.lead`). Présentation seulement : le script ne change pas |

**Neutre en moyenne** : le critique rend l'attaque simple **irrégulière, pas plus forte**. Le poids de base de l'attaque simple baisse du facteur 1 + 0,15 × (2,5 − 1) = 1,225 (BE1 « simple ×1,75 » devient environ ×1,43 de base) pour que sa valeur moyenne reste celle d'aujourd'hui. Sans cela le plancher des compétences casse : mesuré (`node tools/auto-pa-catalogue.mjs --critp=0.15 --critm=2.5`), la valeur de l'attaque simple passerait de 15,4 à 18,8 par seconde occupée et **10 compétences d'Ouvrir sur 14** tiendraient encore leur contrat de ×1,2 (13 sur 14 sans critique). Même règle pour les rivaux (leur Vivacité).

**La blessure** (V2B1-1 : « K.O. par un coup puissant ») devient : **un K.O. par un coup critique blesse** ; ni l'attaque simple ordinaire ni une compétence ne blessent (U-50). Le taux de blessures par partie est comparé à celui d'aujourd'hui à l'essai T14.

## 5. Les réactions

### 5.1 Deux réactions ; la parade est la garde au bon moment

Une réaction est **un appui dans la fenêtre = toute la charge de l'attaque reçue** (F1-C4), résolu à l'impact. Un seul appui par attaque ; il se paie quand il est
pris ; faute de PA il est refusé (rien n'est dépensé, un signal le dit). **Une réaction se tient jusqu'à l'impact** (§ 3 bis) : appuyer tôt, c'est payer son PA et renoncer à son action pour le temps qui reste ; appuyer dans les 0,4 dernières secondes ne coûte presque aucun temps : le risque de la parade est le prix de sa gratuité.

| Réaction | Prix | Effet | Ouvre | Se joue |
|---|---|---|---|---|
| **Garde** (appui avant les 0,4 dernières secondes) | 1 PA | −50 % environ (0,3 à 0,7 selon Défense et Attaque), la jauge de rupture de l'attaquant ×0,5 de ce qu'elle aurait pris | rien | à tout moment de la fenêtre |
| **Parade** (la même garde, dans les 0,4 dernières secondes) | 1 PA | −100 %, **la charge de l'attaquant est coupée** (du temps perdu pour lui, aucun PA : § 4.3) | l'attaquant 6 s | seulement dans les 0,4 dernières secondes ; le même bouton |
| **Esquive** | 2 PA | −100 % (refusée contre une attaque qui ne s'esquive pas : Tourbillon, Coup sauvage, Taille du Nord, Jarret tranché) | l'attaquant 2,5 s | à tout moment de la fenêtre |

- **La parade n'est pas un bouton** (fiche 2, B2 « Pas de bouton : la garde prise dans les 0,4 s est une parade » ; B1, sa note : « garde devient parade à 1 AP et 100 % si dans
  les 0,4 dernières secondes seulement, ouvre l'attaquant 6 s et coupe sa charge »). Le même appui est une garde ou une parade selon le moment. La compétence **Garde
  de riposte** (`k_parry`) reste une compétence (B1 « la parade reste une compétence »), de la famille Tenir : une posture de 3 s où toute attaque reçue est une
  parade **sans précision** (U-45).
- **Contre une attaque qui ne se pare pas** (le Désarmement) ou qui traverse la garde (la Feinte), la garde reste une garde ordinaire : les règles actuelles
  (`unparry`, `pierce`) gardent leur sens (U-44).
- **Le remboursement de précision** (F1-C4 : 1 PA rendu à une réaction prise dans les 0,4 dernières secondes) **entre en conflit avec ses cartes B1 et B2** : la
  garde-parade à 1 PA serait alors rendue, soit gratuite, avec 100 % de protection, la charge de l'adversaire coupée et 6 s d'ouverture : la réaction la plus forte
  du jeu sans le moindre coût. **Retiré** (sa réponse dans la conversation du 15/12/2026, à la question « Retirer le remboursement de précision, la parade étant déjà la récompense ? » : « Oui, le retirer ») ; la parade est elle-même la récompense de la précision (U-42). Sa note sur
  D2 va dans le même sens : on dépense déjà des PA pour l'action de charge ou d'esquive.
- **Renvoi** (F1-C1) : fermé par B1 : ce n'est pas une réaction ; il existe comme compétence, la Garde d'épines (15 s, renvoie autant à l'attaquant) (U-14).
- **Interception** (F1-C1, avec l'équipe) : gardée pour plus tard (§ 11).
- **Contre quelles attaques ?** **Fermé** (sa réponse du 15/12 : « Oui ») : une réaction payée ne vise que les attaques **chargées** autres que l'attaque simple (les compétences, ultimes compris ; il n'y a plus d'attaque puissante) ; l'attaque simple, à un coup ou à plusieurs, critique ou non, reste au **fond de tirage** : y réagir ferait un appui toutes les 2,6 s pour un coup léger, et une réaction couvre une action entière (U-20, U-43).

### 5.2 Ce que les réactions font en pratique

Raisonnement sur le prix : **la sûreté se paie en PA, la précision en risque**. L'esquive (2 PA) évite tout coup esquivable sans précision ; la garde (1 PA) évite
la moitié sans précision, et tout, avec 6 s d'ouverture et la charge coupée en plus, si l'appui tombe dans les 0,4 dernières secondes. Un PA vaut environ 4,7 s de
combat (le modèle produit 0,21 PA par seconde à 1,25 s) : parer un coup qui ôte 10 à 24 % de la vie pour 4 s d'attaques simples est un très bon marché ; une garde
sur un coup qui ôte 7 % est à sa place seulement si le joueur a des PA de reste (le plafond 4 le garantit à 7 % près : « % du temps à 0 PA » ci-dessus).

**Le risque de cette règle est la fenêtre** : à 1 PA, la parade est la réaction la plus forte, donc il n'y a aucune raison de ne pas viser les 0,4 dernières
secondes. Trop large elle écrase tout (le joueur pare tout) ; trop étroite elle est un réflexe injouable à la manette. D'où **T6** (0,3 / 0,4 / 0,5 s contre trois
mains) et **T12** (la latence réelle). Un rival qui pare (Orla) le fait par un **taux**, jamais par un réflexe (§ 9).

### 5.3 Pendant sa propre charge : l'annulation, sans perte de PA

Réagir pendant sa propre charge est permis **en annulant cette charge** (F1 « Permis en annulant »). Depuis sa correction du 15/12 (« la consommation de PA se fait au moment de l'execution de l'action et non sa charge »), **la charge annulée ne coûte aucun PA** : le PA de la réaction est le seul payé, à l'appui ; ce que la charge annulée coûte est le temps déjà chargé. C'est la réaction elle-même qui annule : **il n'y a pas de bouton d'annulation** (D2 ; sa raison, « pourrait te faire perdre des AP », tombe avec la règle du prix à la sortie : le bouton reste supprimé faute d'usage que la réaction ne remplisse déjà, mais il peut le reprendre : U-46).
Une charge coupée par l'adversaire (interruption, Feinte, parade) ne coûte pas non plus de PA : **ce que l'adversaire inflige, c'est du temps et l'ouverture de 6 s**, d'où la valeur de la Feinte (U-23). Modèle : 0,3 à 0,4 annulation par minute ; environ 0,7 s perdue par minute.

### 5.4 La riposte, résolue : une récompense de tempo, pas de monnaie

Problème posé par l'opérateur (« c'est pour que je veux des choix cohérents ») : si la riposte automatique rend un PA, une garde à 1 PA est un échange nul et la
règle de prix perd son sens. **Résolution** : après une réaction réussie, la prochaine attaque simple du joueur **se charge à moitié** (≈ 1 s gagnée) ; elle
rapporte son PA comme toute attaque simple qui touche, **sans PA en prime**. La riposte récompense le rythme (on repart plus vite), pas la bourse. Le modèle
(5,4 compétences par minute contre 5,3 sans) confirme qu'elle ne déplace pas l'économie. Fermé par sa fiche 2 (B3, « oui faisons plus simple » : la case n'est pas cochée, sa note reprend mot pour mot la première option) (U-15).

### 5.5 Le tirage de fond

Aujourd'hui toute attaque a une chance d'être esquivée (12 %) ou gardée (35 %, ×2 contre une action qui n'est pas simple, plafonnée à 90 %), tirée sans le joueur
(`AUTO_RULES.react`). Dans le jeu actuel c'est la défense du joueur. Dans le jeu à réactions, c'est ce qui **dilue** la réaction : le joueur paie 2 PA pour une
esquive qu'un tirage lui aurait peut-être donnée gratuite (en moyenne le fond lui économise 19 % des dégâts chargés qu'il subit et en retire 16 % à ses coups
chargés sur les rivaux, parce que Ren est exposé la moitié du temps). Sa remarque : « attention à ce que le tirage par les stats ne soit pas déséquilibrant car ce
n'est plus l'élément principal » et sa réponse « hummm... à tester dans ce cas ». **À mesurer, essai T1** (quatre variantes) :

| Variante | Règle |
|---|---|
| V0 | le fond actuel (témoin) |
| V1 | le fond sur les attaques simples seulement ; aucun tirage sur une attaque chargée |
| V2 | le fond partout, réduit de moitié (esquive 6 %, garde 18 %) |
| V3 | aucun fond |

Le fond n'est plus qu'une dilution de la réaction du joueur : il n'existe plus de mode automatique qui s'en servirait seul (§ 8).

Dans toutes les variantes, la **statistique règle la qualité d'une réaction** (le pourcentage de garde, la durée de l'ouverture, la fenêtre de parade), pas sa
chance. Seuils d'acceptation de T1 : § 14.

## 6. Les états de la cible

Les compétences se lisent par l'état de la cible (F1-A1 « Adopter la lecture par l'état de la cible », F1-A2 « Ni garde ni esquive par un effet subi (deux moitiés
comprises) »). Quatre états :

| État | Condition | Effet sur la cible | Durée |
|---|---|---|---|
| Normal | rien | garde et esquive possibles | — |
| En charge | elle charge autre chose qu'une attaque simple | ni garde ni esquive ; punie ×1,7 par une frappe rapide | la charge |
| Ouvert (faille) | esquive manquée de l'attaquant 2,5 s ; ouverture 4 s ; interruption 6 s ; parade 6 s | ni garde ni esquive ; coups ×1,25 ; l'ultime ×2 | 2,5 à 6 s |
| Rompu | jauge de rupture à 70 (quatorze coups) | ni garde ni esquive ; coups ×1,4 ; l'ultime ×2 ; la cible est étourdie | 10 s |

Règles d'empilement (fermées, U-17) : deux ouvertures ne s'additionnent pas, la plus longue l'emporte ; la rupture englobe une ouverture ; un état subi (figé, plus
de garde, plus d'esquive, Défense −50 %) est indépendant et se cumule avec la faille ; au plus 40 % de la vie par action (CO-5).

## 7. Les compétences

### 7.1 Trois familles, six verbes, quatre phases

La boucle du duel a quatre phases : **préparer, ouvrir, punir, tenir**. Chaque verbe appartient à une phase, chaque phase a son contrat.

| Famille | Verbe | Phase | Nombre | Contrat (ce qu'une compétence de ce verbe doit être) |
|---|---|---|---|---|
| Attaque | **Ouvrir** | ouvrir | 14 | des dégâts d'au moins ×1,2 l'attaque simple par seconde occupée (C2) **et** un effet qui met la cible dans un état pire : jauge, faille, protection ôtée, garde ou esquive ôtée, compétences retardées |
| Attaque | **Punir** | punir | 15 | des dégâts d'au moins ×1,6 l'attaque simple par seconde occupée (C2) **dans son moment** (cible en charge, ouverte, rompue, sous la moitié de sa vie, etc.) ; hors moment elle peut valoir moins |
| Défense | **Tenir** | tenir | 5 | une protection ou une posture pour une durée ; ne fait pas de dégâts ; vaut plus qu'une garde pour la durée qu'elle couvre (§ 5.2) |
| Soutien | **Renforcer** | préparer | 5 | améliore son propre tempo ou sa propre attaque pour une durée |
| Soutien | **Soigner** | préparer | 3 | rend de la vie, de la jauge ou guérit un état |
| Soutien | **Entraver** | préparer | 4 | change l'état de la cible sans dégâts : ralentissement, aveuglement, malédiction, paralysie |

Tout rôle du jeu a un verbe (`VERB` dans `tools/auto-pa-catalogue.mjs` : trente-six rôles, six verbes). **Le verbe détermine la famille** : une compétence n'a pas
deux étiquettes à choisir, seulement un verbe, et un nouveau rôle doit entrer dans un verbe ou ne pas exister. (Le rang « technique, super, ultime » est remplacé par
le **palier de prix** : F1-A3.)

### 7.2 Le prix

**Palier de prix = ancien rang** : ultime 3 PA, super 2 PA, technique 1 PA, mais une technique de **pause longue** (son effet pèse : Ferveur, Cri de guerre,
Concentration, Ralliement, Second souffle...) coûte 2. Résultat : 25 compétences à 1 PA, 16 à 2, 5 à 3 ; prix moyen 1,57 (si la règle « technique de pause longue = 2 » n'existait pas :
1,39). Le palier fixe aussi la **mise en scène** (F1-A3 « Curseur à puissance constante » : le palier remplace le rang, la puissance par seconde reste celle du
contrat) : palier 3 → cinématique dans le vide noir quand elle touche en plein ; palier 2 → cinématique dans l'arène ; palier 1 → aucune (inchangé, CI-2 / SK-5 en
présentation seulement).

**Il n'y a plus de limite « un ultime et un super par kit »** (SK-2) : c'est le plafond de 4 PA qui la tient (§ 4.2 lecture 1), et un ultime reste cher : 3 PA, une charge de 2,5 à 8,3 s, et hors faille il vaut son dégât de base (déjà 1,4 à 3,0 fois la valeur par seconde d'une attaque simple, 4 à 6 fois dans son moment). Essai T7 : un kit de quatre ultimes, et la question de savoir si leur ×1 hors faille est trop bon.

### 7.3 Le plancher

Sa demande : « il faut tout de même que ce soit un minimum plus puissant que l'attaque de base car il y a utilisation de AP et chargement ». **Fermé** (U-19) avec
une correction de ma première proposition : le plancher se mesure **par seconde occupée** (charge de l'action + 1,34 s de temps mort, comme une attaque simple de
3,5 s), jamais en comptant le temps de gagner les PA, car les attaques simples qui les rapportent frappent pendant ce temps (compter ce temps deux fois faisait
échouer 18 attaques sur 29). Avec la bonne mesure et ses contrats de la fiche 2 (C2, sa note : « Ouvrir > x1,2 plutôt et punir > x1,6 ... à valider par des tests pour pas briser » : **Ouvrir ≥ ×1,2,
Punir ≥ ×1,6 dans son moment**), **26 des 29 compétences d'attaque tiennent leur contrat** (à la vitesse d'aujourd'hui de l'attaque simple, gardée : A2 retirée ; à ×0,8 ce seraient **24 sur 29**, Feinte et Concussion à ×1,18 passant sous ×1,2 ; le critique, neutre en moyenne, ne change rien : § 4.4) (`node tools/auto-pa-catalogue.mjs`, qui lit ces deux seuils par défaut ; à
×1,0 et ×1,5 : 27 sur 29) :

- **Brèche** (`k_sunder`, Ouvrir) vaut ×0,95 : +26 % de dégâts la mettent à ×1,2 (ou sa charge de 5,1 s ramenée à 4,2 s : à choisir au banc, la charge aide aussi le rythme) ;
- **Riposte dorée** (`m_riposte`, Punir, perce-protection) vaut ×1,46 : +10 % ;
- **Fente** (`t2`, Punir, perce-protection) vaut ×1,51 : +6 %.

Les trois retouches sont **proposées** et ne se font qu'après T2 (le cycle réel mesuré) et T3 (AC-12 par PA) : sa consigne est de ne rien briser, et un plancher plus haut
pèse sur la course (BE1, les compétences ×0,55). Le prix en PA ne règle pas la valeur : il règle la **fréquence**. La valeur est réglée par la charge (la puissance suit la
charge, DB5-1), le plancher la garde.

### 7.4 Ce qui reste à mesurer sur les prix

Valeur par PA (dégâts seulement, dans le moment) : palier 1 médiane ×2,5, palier 2 médiane ×0,8, palier 3 médiane ×1,75. Le palier 2 est le moins bien payé en
dégâts parce que ses compétences sont des **effets** (super d'ouverture, soutiens) : leur valeur ne se lit pas aux dégâts. **Essai T3** (AC-12 sur les prix en PA) :
le gain de points de victoire par PA de chaque compétence, contre les sept rivaux ; règle de décision : une compétence qui vaut moins de la moitié de la médiane de
son palier descend d'un palier, plus du double, monte d'un palier. Repli : tout le palier 2 à 1 PA (le modèle donne alors 6,2 compétences par minute, 0,84 ultime).

### 7.5 Niveaux, acquisition

Le **niveau** (1 à 5, plafond d'entraînement 3, leçons de maître Corvin au-delà) ne règle plus que la charge et la puissance (comme aujourd'hui : le stock
d'usages 2, 2, 3, 3, 4 disparaît, § 13). L'acquisition (départ, achat, entraînement, défi) est inchangée. Une compétence nouvelle entre au catalogue avec sa
**fiche d'identité** en huit champs : verbe, palier, charge, dégâts, plancher (valeur par seconde et dans son moment), moment, source, texte du joueur.

### 7.6 Les compétences qui lisaient les pauses et les usages (U-53)

Sans pause par compétence ni stock d'usages, quatre compétences et une règle de prix perdent leur appui (trouvé en relisant `src/combat/auto.ts` : l'attente d'un coup au poignet, le « plus d'usage » de Tout pour le tout, les « compétences prêtes » du Ralliement). Propositions, chacune mesurée à T3 :

| Compétence | Ce qu'elle faisait | Proposé |
|---|---|---|
| Coup au poignet (`n_wrist`, Ouvrir) | les compétences adverses attendent 15 s | les compétences de la cible se **chargent 50 % plus lentement pendant 15 s** (« compétences retardées », déjà dans le contrat d'Ouvrir) ; la mécanique du ralentissement du Cri de guerre, limitée aux compétences |
| Tout pour le tout (`c_allin`, Punir) | ×4 quand une autre de ses compétences n'a plus d'usage | ×4 **quand ce coup prend ton dernier PA** (il ne t'en reste plus après l'avoir payé) : le nom dit la règle |
| Ralliement (`q_rally`, Renforcer, 2 PA) | ses autres compétences sont prêtes, 6 s de hâte | 6 s de hâte **et la prochaine compétence ne coûte aucun PA** (un état en attente de la prochaine compétence, comme la charge de Concentration) ; à 2 PA il ne vaut que devant un ultime ; **repli : le retirer** du catalogue (45) si T3 le trouve mort |
| Dans la foulée (`c_chain`, Punir) | ×6 juste après son ultime ou sa super | **juste après une compétence de 2 ou 3 PA** : le rang suivait le rôle, le palier suit le prix, ce sont les mêmes compétences |
| Le prix « technique de pause longue = 2 » | lisait la pause (Ferveur, Cri de guerre, Concentration, Ralliement, Second souffle, Remède, Sursis, Fureur téméraire) | le palier devient **une donnée écrite de chaque compétence** dans sa fiche d'identité (§ 7.5), le même 25 / 16 / 5 ; plus aucune règle de pause |
| Rafale (l'attaque simple chargée en 30 % de son temps, 15 s) | — | gardée ; elle multiplie le revenu de PA d'environ 75 % pendant 15 s (le temps mort reste) : T3 la mesure |

Les conditions automatiques des rivaux qui lisaient les usages (« un ralliement quand deux de ses compétences attendent », « tout pour le tout quand elle est à sec ») sont réécrites sur les PA (le rival qui a ses PA au plafond ou à zéro).

## 8. La main, seule ; ce qui reste de l'automatique

### 8.1 Tout combat du joueur se joue à la main

Sa correction du 15/12 (« oublions ca car ca perturbe le gameplay ») : **il n'y a plus de mode automatique pour le joueur**, ni au tournoi (MS-2 : déjà à la main) ni hors tournoi (défis, vols attrapés, coups de force, représailles, événements) : le joueur lance ses compétences et réagit ; **l'attaque simple est la seule action qui part seule**. Il n'y a plus de réglage de plan par le joueur (conditions par compétence, plan par rival : BL2) ; l'**ordre des quatre** reste (c'est l'ordre de la croix de la manette, D2). Une partie qui avait confié ses combats à l'ordinateur (AU-1) reprend la main au chargement (U-47).

### 8.2 L'attaque puissante est retirée ; le coup critique en est l'héritier (U-49, fermée)

Sa phrase du 15/12 : « tu peux retirer l'attaque puissante, ce serait plutot un coup critique de l'attaque simple comme ca tu peux utiliser l'effet, motion de coup puissant lorsqu'il y a un critique ». L'attaque puissante n'est plus une action de base (SY-02, A3 : « une attaque de base pour tous, avec sa recharge »), **pour le joueur et pour les rivaux** ; son geste, son effet et son son passent au **coup critique** de l'attaque simple (§ 4.4). Pour les rivaux, leurs attaques chargées sont leurs compétences (signature comprise) : les attaques chargées reçues passent de 2,8 à 2,0 par minute (T5, U-38). Ce que cela touche : la blessure (V2B1-1, § 4.4), le poids BE1 « puissante ×1,5 » (sort de la course ; le poids de base de la simple baisse du facteur du critique), la cadence « puissante 3,2 », la pause DB5-3 de la puissante, le rôle et les conditions « heavy », l'exposition pendant sa charge (plus de charge de puissante) ; ses sons et ses gestes sont **réutilisés**, pas jetés.

### 8.3 L'arme, c'est l'attaque simple

(« Coup familier » fermé, U-13.) L'attaque simple est celle de l'arme : le sabre fait trois coups légers (trois PA possibles par attaque), la lame importée deux, une arme lente un seul coup lourd (un PA) ; **aucun nombre de plus** : `AUTO_WEAPONS` porte déjà les coups et leur écart. C'est la variété par l'équipement, et la seule porte de l'équipement vers les PA (principe 6).

### 8.4 Ce que l'automatique fait encore (jamais pour le joueur)

| Usage | Qui décide | Proposition |
|---|---|---|
| Les rivaux | le plan de leur style (trois plans par rival, GP-15) | gardé ; ils dépensent des PA et réagissent par un taux (§ 9) |
| Le laboratoire (planner, référence, curieux) | le plan patient, les « mains » modélisées | gardé : c'est le banc (T9, T10) ; **ce n'est plus ce que le joueur voit** |
| Les combats hors écran (les autres matchs du tournoi) | le plan des deux côtés | gardé |
| La répétition de maître Corvin (BL3, trente duels) | le plan par défaut du kit du joueur | gardée comme **estimation** (« un joueur moyen au plan par défaut aurait ... »), dite comme telle sur la fiche (U-48) |
| « Passer » le combat (MA1 / MA2) | — | **retiré** (sa réponse du 15/12 : « peut etre plus necessaire », lue « plus nécessaire », U-48) ; restent la pause (Reprendre, réglages) et « Abandonner » (une défaite, MA1) |

### 8.5 Manette et clavier

**Manette** (sa fiche 2, D2, sa note) : la croix (haut, bas, gauche, droite) lance les quatre compétences, dans l'ordre qu'il a choisi ; **A esquive, B garde**. Ni bouton de parade (la garde parfaite est la parade) ni bouton d'annulation (U-46) ; X et Y restent libres, **« Y vraiment optionnel »** : réservés, sans fonction dans cette version. Clavier : 1 à 4 les compétences, les actions existantes `guard` et `dodge` ; **aucune action nouvelle** ; remappage par `src/settings/keys.ts`.

## 9. Les rivaux

Mêmes règles, pas trop strictes (F1-C3). Le rival a des PA, le même plafond, les mêmes prix, les mêmes réactions et **le même revenu : un PA par coup qui touche** (ses armes ont leurs coups, `AUTO_FOES`). Un rival qui compte sur ses compétences (Rhosk 1,9 attaques simples touchantes par minute, Tobin 1,5) en gagnerait peu : son style lui donne donc un bonus de revenu réglé par la course (T8 : ses compétences par minute à ±15 % de ce qu'elles sont aujourd'hui, 5,0). **Il n'a plus d'attaque puissante** (§ 8.2) ; ses coups peuvent être critiques par sa Vivacité (§ 4.4).

**Le profil de chaque rival** (U-56 ; valeurs de départ tirées des multiplicateurs de fond d'aujourd'hui, `AUTO_STYLES`, que T8 cale) : un **taux de réaction** (la part des attaques chargées du joueur à laquelle il réagit) avec sa réaction préférée, et une **politique de dépense** (le patient garde de quoi payer son ultime ; le glouton lance dès que le prix est payé : c'est la lecture des rivaux qui avaient « la puissante dès qu'elle est prête », Tobin et Orla).

| Rival | Fond d'aujourd'hui (esquive ×, garde ×) | Réaction préférée et taux de départ | Dépense |
|---|---|---|---|
| Vessa Lark | 2,0 / 0,5 | esquive, 45 % | patiente |
| Cassius | 1,3 / 1,2 (pare par Rempart) | parade 30 %, garde 20 % | patient |
| Ilse | 0,5 / 1,6 | garde, 50 % | patiente |
| Marek | 0,3 / 1,3 | garde, 35 % | patient |
| Orla | 0,6 / 1,0 (la puissante dès qu'elle est prête ; 4,0 ouvertures par duel aujourd'hui) | parade, 30 % | gloutonne |
| Rhosk | 0,3 / 0,8 | garde, 20 % | glouton |
| Tobin | 0,8 / 0,4 (la puissante dès qu'elle est prête) | esquive 15 %, garde 10 % | glouton |

Un rival réagit **comme le joueur** : il paie son PA, annule sa charge, se tient jusqu'à l'impact ; le taux remplace son tirage de fond contre les attaques chargées du joueur (l'attaque simple du joueur reste au fond, U-43). Ses trois plans (GP-15) gardent leurs conditions de compétences réécrites sur les PA.
Chaque rival a un **taux de réaction** par style (de combien d'attaques chargées du joueur il pare, esquive ou garde) : Orla parade (4,0 ouvertures par duel
aujourd'hui), Ilse riposte, Marek encaisse. Ce taux remplace le fond des rivaux. **Fermé en principe, réglé par T8 et T9.**

## 10. Ce que le joueur voit

Aucun chiffre qui décide d'un coup ne doit être caché.

| Élément | Où | Contenu |
|---|---|---|
| Les PA | barre du joueur et du rival | pastilles jusqu'à 4, une pastille de plus pleine au plafond, le gain « +1 » à **chaque coup qui touche**, et, pendant la charge d'une compétence, son prix en **filigrane** sur les pastilles qui partiront (le prix se paie à la sortie : si la charge est coupée, le filigrane s'efface et rien n'est perdu) |
| Le prix | chaque touche de compétence | 1, 2 ou 3 PA ; grisé s'il manque des PA |
| L'état de la cible | au-dessus de la carte de l'adversaire | normal, en charge, ouvert, rompu, avec le temps qui reste |
| La fenêtre de réaction | sous la barre de charge de l'attaque reçue | une barre qui se remplit, une zone de 0,4 s « parade » à la fin, la réaction possible et son prix |
| « ×n » | touche d'une compétence à moment | déjà là (CS-10), gardé |
| Critique | sur le coup de l'attaque simple | le geste du coup puissant, « Critique ! », le nombre agrandi ; la jauge compte deux coups |
| Réaction | à l'impact | « Garde », « Esquive », « Parade ! » (précision) ; aucun PA rendu (U-42) |
| Tutoriel | première fois | une leçon des PA (un par coup, le prix payé à la sortie), une de la réaction, une de la parade, une de l'état ; le guide gagne un chapitre « Les réactions et les PA » |
| Son | réactions | la garde et l'esquive actuelles ; une parade a son signe (le son de la parade existante, joué à plein) |

## 11. Les extensions gardées ouvertes

Sa phrase : « pour plus tard... juste retenir que ce sera la continuité » (équipe, plusieurs adversaires, jeu en ligne ; F1-D2 « PA personnels... mais faire cela plus
tard », F1-D3 « appel à la demande seulement », F1-D4 « cible verrouillée ; zone à moitié de jauge et un palier de plus », F1-E1 « asynchrone d'abord... mais faire cela
plus tard »). Rien de cela n'est construit ; **les invariants qui laissent la porte ouverte** sont :

1. Toute règle s'écrit avec un **acteur** et une **cible** (jamais « l'adversaire » au singulier).
2. Les PA sont **personnels** (un par combattant) : une équipe n'a pas de cagnotte.
3. Une fenêtre de réaction est tenue par l'**identifiant de l'attaque** (pas par « la dernière attaque »).
4. La cible est un **champ** de l'action, verrouillable.
5. Le duel est une **fonction pure** de (état, entrées datées) : c'est ce qui permet le jeu asynchrone.
6. Le prix se **vérifie à l'appui et se paie à la sortie** : si un effet futur (équipe, en ligne) retirait des PA entre les deux, l'action ne sortirait pas et ne coûterait rien.

## 12. La méthode d'équilibrage

Le banc est le laboratoire (`tools/`, Node seul, rien dans `src/`) : `auto-lab.mjs` (AC-12, la course), `auto-pa-economy.mjs` (le modèle, cette passe),
`auto-pa-catalogue.mjs` (le catalogue). Trois mains modélisées : **parfaite** (réagit toujours, au bon moment), **à l'heure** (réagit à 70 %, au bon moment dans
la fenêtre), **tardive** (réagit à 40 %, souvent trop tard). Trois critères de santé :

1. aucune compétence ne domine à son prix, aucune n'est morte (AC-12 sur les paliers) ;
2. le rythme : au moins 5 compétences par minute pour la main à l'heure (son critère) ; **au moins 1 réaction par minute** (le critère de 2 était le mien, il comptait l'attaque puissante des rivaux : U-38) ; PA perdus au plafond ≤ 20 % des PA gagnés pour l'arme de départ (la bourse est large sous « un PA par coup », § 4.2 bis ; repli : plafond 5) ; temps à 0 PA ≤ 10 % ;
3. la course : la poule d'environ 1 min 21, les tableaux de 2 à 4 min et la finale de 3 à 4 min (SL1-2, NK-24), le planner à 25 % de titres, la référence à 21 %
   (à ±3 points), la main à l'heure au-dessus du plan de +10 points et la main tardive à moins de −8 points.

## 13. Ce que cela remplace (décisions A3 à citer sur la fiche courte de résultats, après le banc)

| Décision | Ce qui change |
|---|---|
| PB-1 (les compétences ont des usages par duel) | remplacée par les PA |
| PB-2 (2, 2, 3, 3, 4 usages selon le niveau) | le niveau ne règle plus que la charge et la puissance |
| NK-20 (un stock d'usages qui reviennent un à un, ×1,3) | remplacée par les PA |
| SK-2 (au plus un ultime et un super par kit) | remplacée par le plafond de 4 PA |
| SK-5 / SK-6 (cinématique par rang) | la mise en scène suit le palier de prix ; la règle de présentation est gardée |
| CM-07 (deux modes), AU-1 (la case « Laisser l'ordinateur »), MS-1 (nouvelle partie à la main) | **remplacées** : plus de mode automatique pour le joueur (sa correction du 15/12) ; la main seule pour toute partie ; le réglage de plan (BL2 : conditions par compétence, plan par rival) quitte l'interface du joueur (U-47) |
| SY-02 (« une attaque de base pour tous, avec sa recharge ») | **remplacée** (« tu peux retirer l'attaque puissante » : U-49) : l'attaque simple seule, multi-coups, critique ; BE-2 perd son terme « puissante ×1,5 » et le poids de base de la simple baisse du facteur du critique |
| V2B1-1 (« K.O. par un coup puissant » : la blessure) | **relue** : un K.O. par un coup critique blesse (U-50) |
| MA2 (« Passer » : l'ordinateur finit un combat du tournoi) | **remplacée** (« peut etre plus necessaire » : U-48) : « Passer » est retiré ; « Abandonner » (une défaite) et la pause restent |
| Contrat du projet, § 6.1 | à amender : « les compétences se paient en points d'action, les réactions sont du joueur » |
| PB-3 (la course calée sur le planner) | refaite après construction (T9) |

Gardées : DB5-1 (la puissance suit la charge), BE1 (poids : simple ×1,75, compétences ×0,55 ; la puissante ×1,5 sort avec elle), CO-5 (40 % par action), MS-2 (le tournoi à la main, généralisé), AU-2, SL1-2 / NK-24
(durées), NK-25 (les protections se jugent à son essai), la cadence ×3 (RY-1).

## 13 bis. Le contrat technique du duel (pour le constructeur ; U-55)

- **Une fonction pure** : `autoDuel(état initial, entrées datées)` ; les entrées sont les seuls actes du joueur : `{ t, kind: 'skill', slot }` (l'attente d'une compétence) et `{ t, kind: 'react', how: 'guard' | 'dodge' }` ; les décisions d'un rival, du laboratoire et de la répétition sont calculées **dans** la simulation par le plan (une fonction de l'état). Aucun appel à `Math.random` : les tirages (le fond, le critique, le ratage) restent **à clé** (frappeur, rang de l'action, rang du coup).
- **Le replay** lit le script d'avance, comme aujourd'hui (le mode manuel : « le duel rejoué à partir de l'appui »). Une entrée nouvelle **rejoue** le duel depuis le dernier instant sûr ; ce qui est connu d'avance est affiché : chaque **fenêtre de réaction** (début, fin, début de la zone de parade) est publiée par la simulation dès que la charge de l'attaque reçue commence, pour la barre du HUD et pour la latence (T12).
- **Une liste d'entrées datées est un duel rejouable** : c'est la preuve des essais (les mains modélisées de T1 à T14 sont des listes d'entrées), la répétition de maître Corvin et la porte du jeu asynchrone (invariant 5, § 11).
- **Les tests d'identité** du laboratoire (plan contre plan, événement par événement) sont **refaits** : ils couvrent l'IA des rivaux et du laboratoire, pas un mode du joueur.
- **Les sauvegardes** : une partie d'avant n'a ni PA ni entrées ; `kit.mode` et `kit.tactic` sont ignorés, `kit.plans` aussi ; les PA commencent à 1 à chaque combat ; l'empreinte du duel (`V2_SIM_HASH`) change et les tests d'empreinte sont refaits avec le lot L1.

## 13 ter. Les autres systèmes touchés (U-57, un registre de travail)

| Système | Ce qui change | Traitement proposé |
|---|---|---|
| Repérage (paliers : style, plan, noyau) | le rival a un taux de réaction et une politique de dépense | le palier 1 dit sa réaction préférée (« il pare », « il esquive ») ; le palier 2 son plan, comme aujourd'hui |
| Répétition de maître Corvin (BL3) | plus de plan du joueur | une **estimation** : trente duels du plan par défaut du kit contre l'ombre du prochain adversaire, dite comme telle sur la fiche |
| Cahier de maître Corvin (`autoNotes`) | les notes lisaient les usages et la puissante | notes nouvelles : les PA laissés au plafond, les parades manquées et réussies, les critiques ; « jamais de compétence prête » (usages) sort |
| Panache (CV2) | un geste compté sur le script : exploitation, interruption, parade | la **parade** (garde pressée dans les 0,4 s) vaut 2 points comme aujourd'hui ; **un critique ne donne pas de panache** (le hasard ne se célèbre pas, proposé) |
| Cartes du vainqueur (CL-2) | « un niveau de plus pour une compétence » | inchangées ; le niveau règle charge et puissance (§ 7.5) |
| Entraînement et leçons de maître Corvin | niveaux 4 et 5 à 30 et 60 pièces | inchangés |
| Équipement | les armes ont 2 coups (lame importée, entraînement, états, grande lame) ou 3 (sabre) : aucune à 1 coup aujourd'hui ; les retards de pause de l'équipement (`gfx.cd`, « pause ×0,9 ») n'ont plus d'objet | le nombre de coups devient une ligne de la page d'équipement (« 2 coups : 1 PA chacun ») ; la mesure de T4 range les armes ; `gfx.cd` retiré |
| Sabotage (sangle ×1,15, lame émoussée −20 % d'Attaque) | statistiques et dégâts seulement | inchangé |
| États néfastes (poison, brûlure, aveuglement, saignement, malédiction, paralysie) | un coup manqué par aveuglement ne rapporte pas de PA | inchangé, cohérent avec « un coup qui touche » |
| Forme du jour (±5 % des statistiques) | — | inchangée |
| Défis, vols attrapés, coups de force, représailles, événements | tous à la main | **T13** les compte ; aucune limite décidée avant son compte |
| Combat d'entraînement (EN1) | déjà à la main, Corvin à ×1,2 | Corvin a ses PA, ses réactions (un taux), ses critiques ; les leçons de la liste ci-dessous |
| Tutoriel du premier duel et guide | neuf leçons du duel qui se joue seul | réécrites : (1) tes quatre compétences et le prix en PA, (2) un PA par coup qui touche, (3) le prix se paie à la sortie, (4) la fenêtre d'une attaque reçue, (5) la garde et l'esquive, (6) la parade dans les 0,4 dernières secondes, (7) l'état de l'adversaire (en charge, ouvert, rompu), (8) le critique, (9) l'ultime dans une faille ; le guide gagne le chapitre « Les réactions et les PA » |
| Sons, effets, cinématiques | la puissante n'existe plus | son geste, son effet et son son jouent sur le critique ; la cinématique suit le palier (C4) |
| La course (PB-3) | tout le rythme change | refaite à T9 |
| Laboratoire (TournamentLab, `tools/auto-lab.mjs`) | les joueurs du labo sont le plan | inchangés dans leur principe ; refaits sur les PA ; leurs tests d'identité refaits (§ 13 bis) |

## 13 quater. Un extrait de duel (illustration écrite à la main avec les règles de ce document : **ce n'est pas une mesure**)

Ren (lame importée : deux coups, **charge de l'attaque simple 1,25 s**, coups à +1,25 s et +1,57 s, cycle de 2,59 s) contre Marek ; Ren a 2 PA, Marek 2 ; plafond 4.

| Temps | Ren | PA de Ren | Marek | PA de Marek |
|---|---|---|---|---|
| 20,0 | charge une attaque simple | 2 | **commence** Chute de fer (2 PA, charge 5,0 s : le prix est vérifié, pas payé) ; fenêtre de réaction 20,0 à 25,0 ; zone de parade 24,6 à 25,0 | 2 |
| 21,25 | coup 1 touche | 3 | — | 2 |
| 21,57 | coup 2 touche | 4 | — | 2 |
| 22,59 | l'attaque simple suivante commence | 4 | charge toujours | 2 |
| 23,84 et 24,16 | ses deux coups touchent ; **au plafond le PA gagné est perdu** (le HUD le signale) | 4 | — | 2 |
| 24,7 | **appuie sur la garde dans les 0,4 dernières secondes** : 1 PA payé à l'appui, le temps mort de son attaque est écourté (0,5 s, aucun PA) | 3 | — | 2 |
| 25,0 | tenu jusqu'à l'impact : c'est une **parade** | 3 | **sa charge est coupée** (aucun PA perdu pour lui), il est **ouvert 6 s** (jusqu'à 31,0) | 2 |
| 25,0 | riposte en tempo : l'attaque simple suivante se charge à moitié (0,63 s) | 3 | ouvert | 2 |
| 25,63 | coup 1 touche (cible ouverte : ×1,25, aucune garde possible) | 4 | ouvert | 2 |
| 25,95 | coup 2 touche ; plafond : le PA est perdu | 4 | ouvert | 2 |
| 26,0 | **appuie sur un super (2 PA, charge 3,8 s)** : prix vérifié (4 ≥ 2) ; la charge commence à la fin de l'attaque en cours (26,97) et sortira à 30,77, **avant la fin de l'ouverture (31,0)** | 4 | ouvert | 2 |
| 30,77 | le coup **sort** : le prix est **payé**, le coup touche ×1,25 sur une cible ouverte | 2 | ouvert | 2 |

Ce que l'extrait montre

## 14. Le registre des inconnues (58)

États : **F1** fermée par sa fiche 1 ; **F2** fermée par sa fiche 2 (15/12/2026) ; **F3** fermée par sa réponse dans la conversation (15/12/2026) ; **M** fermée par une mesure de cette passe ; **P** fermée sur proposition, à confirmer ; **T** à mesurer, avec son essai.

### 14.1 Économie

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-01 | La monnaie du jeu | F1 | PA moteur (F1-B1) ; ses mots « les AP sont essentiels comme base moteur » |
| U-02 | Le plafond | F2 / M | **4** (A1 « Plafond 4, départ 1 PA » ; § 4.2 : le plafond est structurel, 4 = ultime + garde) |
| U-03 | Les prix | F2 / M | compétences 1, 2, 3 (25 / 16 / 5) (A3) ; garde 1 (parade au dernier moment), esquive 2 ; contrôle par T3 |
| U-04 | Le revenu | F3 | **+1 par coup qui touche** de l'attaque simple (sa correction du 15/12 : « qui donne des PA a chaque coup reussi ») ; remplace F1-B2 ; un coup gardé, esquivé, paré ou manqué ne rapporte rien (proposé) ; rien d'autre ne rapporte ; **T4** |
| U-05 | Le rythme (« au moins 5 compétences par minute ») | F3 | **A2 retirée** (sa réponse du 15/12 : « Oui, la retirer ») ; sa cible de charge pour l'attaque simple est **1 à 1,5 s** (U-58) ; 7,2 compétences par minute au modèle à 1,25 s ; **T4** mesure le plafond 4 / 5 |
| U-06 | PA perdus au plafond | M | sous un PA par coup : **2,6 par minute** (la lame, 19 % de ce qu'elle produit), 6,1 (le sabre, 34 %), 0 (arme à un coup) ; seuil ≤ 20 % du gagné ; repli plafond 5 (**T4**) |
| U-07 | Temps à 0 PA | M | 3 % (patient, un PA par coup) ; seuil ≤ 10 % |
| U-08 | PA au départ | F2 | **1** (A1) |
| U-09 | Équipement et PA | P | **aucun modificateur de PA** ; l'équipement joue sur la charge et les statistiques (principe 6) |
| U-10 | Politique du joueur patient | M | l'ultime n'est lancé qu'à moitié par le gourmand (0,28 / min contre 0,59 pour le patient) : le plan par défaut doit imiter le patient (U-29) |

### 14.2 Réactions

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-11 | Fenêtre d'une réaction | F1 | toute la charge de l'attaque (F1-C4) |
| U-12 | Remboursement | F3 | **retiré** (sa réponse du 15/12 : « Oui, le retirer ») : la garde-parade à 1 PA serait gratuite avec le remboursement de la fiche 1 ; la parade est la récompense de la précision (§ 5.1, U-42) |
| U-13 | Le coup familier | F2 | supprimé comme choix : l'arme porte l'attaque simple (B3 « faisons plus simple », § 8) |
| U-14 | Renvoi | F2 | pas une réaction (B1) : c'est la Garde d'épines ; pas de bouton d'annulation (D2, U-46) |
| U-15 | La riposte | F2 | tempo (prochaine attaque simple à moitié de charge), jamais de PA (B3, § 5.4) |
| U-16 | Réagir pendant sa charge | F3 | permis en annulant ; **aucun PA perdu** (sa correction du 15/12 : le prix se paie à la sortie) ; remplace F1 « Toujours perdus » |
| U-17 | Empilement des états | P | la plus longue ouverture l'emporte ; la rupture englobe ; les états subis se cumulent (§ 6) |
| U-18 | Attaque qui ne s'esquive pas | P | l'esquive est refusée, la garde reste (Tourbillon, Coup sauvage, Taille du Nord, Jarret tranché) |
| U-19 | Plancher | F2 / T | par seconde occupée ; **Ouvrir ≥ ×1,2 ; Punir ≥ ×1,6 dans son moment** (C2) ; 26 / 29 le tiennent ; retouches Brèche +26 %, Riposte dorée +10 %, Fente +6 % ; **à valider par T2 et T3 avant toute retouche** (§ 7.3) |
| U-20 | Réaction en enchaînement | P | **une réaction couvre une action entière** (tous ses coups), pas un coup |
| U-21 | Réaction étourdi / figé | P | impossible |
| U-22 | Appui trop tôt, plusieurs appuis | P | un appui par attaque ; un second appui sur la même attaque est ignoré ; l'appui avant le début de la charge ne compte pas |
| U-23 | La charge coupée | F3 | ne coûte aucun PA à celui qu'on coupe ; elle lui coûte le temps chargé et l'ouverture de 6 s ; la Feinte vaut par l'ouverture (§ 4.3, § 5.3) |
| U-24 | Le tirage de fond | F2 / T | **T1** : quatre variantes V0 à V3 (§ 5.5) ; B4 : « Lancer l'essai T1 et décider sur ses chiffres » ; rien ne se lance (E1) |
| U-25 | Le taux de réaction des rivaux | F2 / T | **T8** : par style, bonus de revenu et taux, compétences par minute à ±15 % de 5,0 (D1) |
| U-26 | La fenêtre de la parade | T | **T6** : la fenêtre de la garde-parade, 0,3 / 0,4 / 0,5 s (B1, B2 : 0,4 s à l'essai) |
| U-27 | La parade et la manette (appui précis) | T | **T12** : latence mesurée au clavier et à la manette, fenêtre ≥ 0,4 s ou assistance (U-36) |

### 14.3 Compétences, automatique et main

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-28 | Familles et verbes | F2 | 3 familles, 6 verbes (14 / 15 / 5 / 5 / 3 / 4) (C1) ; le verbe détermine la famille (§ 7.1) |
| U-29 | Le plan et la politique patiente | T | **T4** : le plan par défaut (rivaux, laboratoire, répétition) ne dépense pas sous 3 PA s'il porte un ultime, sauf au plafond ; réglé sur la main à l'heure |
| U-30 | Un ultime ou un super de plus dans un kit | F2 / T | limite retirée (C3) ; **T7** : quatre ultimes dans un kit, le plafond tient (≤ 1 ultime / 12 s) |
| U-31 | Qui réagit en mode auto | F3 | **sans objet** : plus de mode automatique pour le joueur (sa correction du 15/12) ; les rivaux réagissent par un taux (U-25) |
| U-32 | La cinématique | F2 | suit le palier (3 : vide noir ; 2 : arène ; 1 : aucune) (C4) |
| U-33 | Anti-spam d'une même compétence | P | aucune pause ; le prix et la charge suffisent ; une compétence ne se relance pas pendant sa charge |
| U-34 | Pas de règle par type | F1 | un seul prix, un seul plancher par verbe (sa règle de cohérence globale, NK-20) |
| U-35 | La valeur des prix | T | **T3** : AC-12 par PA ; règle de décision § 7.4 |

### 14.4 Accessibilité, lisibilité, calage

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-36 | Assistance à la réaction (fenêtre ×1,5, option) | P | à garder pour plus tard, hors cette version ; décision de principe : non |
| U-37 | Lisibilité des nombres cachés (AU-04) | T | **T11** : une liste de contrôle à lire sur le premier combat (PA, état, fenêtre, prix visibles) |
| U-38 | Le rythme des rivaux (critère « au moins 1 réaction par minute ») | T | **T5** : cadence des rivaux ×1 / ×0,8, sans leur attaque puissante (2,0 attaques chargées reçues par minute) ; critère sur la main à l'heure |
| U-39 | La course après construction | T | **T9** : PB-3 refait |
| U-40 | La main contre le plan | T | **T10** : à l'heure ≥ plan +10 points de titres ; tardive ≥ plan −8 |
| U-41 | Équipe, plusieurs cibles, en ligne | F1 | gardés pour plus tard ; les cinq invariants du § 11 |

### 14.4 bis Nées de la fiche 2

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-42 | Le remboursement de précision (F1-C4) avec la garde-parade à 1 PA | F3 | **retiré** (sa réponse du 15/12 : « Oui, le retirer ») : sinon la garde-parade serait gratuite ; la parade coûte 1 PA net, sans remboursement, pour toute réaction (l'esquive aussi : 2 PA, sans précision) |
| U-43 | Contre quelles attaques une réaction payée | F3 | les attaques chargées autres que l'attaque simple (multi-coups, critique ou non) ; l'attaque simple reste au tirage de fond (sa réponse du 15/12 : « Oui ») ; sans l'attaque puissante, environ 2,0 attaques chargées reçues par minute (T5) |
| U-44 | La garde-parade contre une attaque qui ne se pare pas ou qui traverse la garde | P | garde ordinaire (−50 %), pas de parade ; les règles actuelles `unparry` et `pierce` |
| U-45 | La compétence Garde de riposte (`k_parry`) | P | reste (B1) : posture de 3 s, 1 PA, toute attaque reçue est une parade sans précision ; vaut son prix par T3 |
| U-46 | Le bouton d'annulation | F2 / P | supprimé (D2) : la réaction annule la charge ; **sa raison (« perdre des AP ») tombe** avec le prix payé à la sortie ; il reste supprimé faute d'usage que la réaction ne remplisse ; X et Y réservés, « Y vraiment optionnel » ; il peut le reprendre |

### 14.4 ter Nées de ses corrections du 15/12 (passe CC3)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-47 | Le réglage de plan du joueur (conditions par compétence, plan par rival) | P | sans mode automatique il n'a plus d'objet ; le plan reste l'intelligence des rivaux, du laboratoire, de la répétition et des combats hors écran ; **l'écran de réglage (BL2) est retiré** ; l'ordre des quatre reste (croix de la manette) ; une partie qui avait confié ses combats à l'ordinateur reprend la main |
| U-48 | « Passer » le combat ; la répétition de maître Corvin | F3 / P | **« Passer » retiré** (sa réponse du 15/12 : « peut etre plus necessaire », lue « plus nécessaire » ; remplace MA2) ; « Abandonner » et la pause restent ; la répétition devient une **estimation** d'un joueur moyen au plan par défaut, dite comme telle (proposé) |
| U-49 | L'attaque puissante | F3 | **retirée** (sa réponse du 15/12 : « tu peux retirer l'attaque puissante, ce serait plutot un coup critique de l'attaque simple ») ; son geste, son effet et son son jouent sur le coup critique ; les rivaux n'attaquent plus que par leurs compétences (2,0 attaques chargées par minute reçues au lieu de 2,8) ; remplace SY-02 (A3) |
| U-50 | La blessure | P | V2B1-1 la lisait au « coup puissant » qui achève : proposé, **un K.O. par un coup critique blesse** (l'héritier du coup puissant), ni l'attaque simple ordinaire ni une compétence ; remplace V2B1-1 ; taux de blessures par partie comparé à aujourd'hui (T14) |
| U-51 | Combien de combats à la main par partie | T | **T13** : compter, sur les parties du laboratoire, les combats que le joueur devra jouer à la main (tournoi, défis, vols attrapés, coups de force, événements) ; c'est ce qui lui permettra de fixer « les limites pour les combats hors tournoi » (sa phrase du 30/11) |

### 14.4 quater Nées de sa suite du 15/12 (passe CC4)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-52 | Le coup critique : chance, multiplicateur, jauge, garde, statistique | P / T | proposé : 1,5 % par point de Vivacité (15 % au départ), ×2,5, deux coups sur la jauge, la garde l'absorbe, neutre en moyenne par le poids de base de la simple (§ 4.4) ; **T14** : chance 10 / 15 / 20 %, multiplicateur ×2 / ×2,5 / ×3, chance fixe contre Vivacité |

### 14.4 quinquies Nées de sa suite du 15/12 (passe CC5)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-53 | Les compétences qui lisaient les pauses et les usages | P / T | Coup au poignet : compétences de la cible 50 % plus lentes 15 s ; Tout pour le tout : ×4 quand elle prend ton dernier PA ; Ralliement : hâte 6 s et la prochaine compétence gratuite (repli : le retirer) ; Dans la foulée : après une compétence de 2 ou 3 PA ; le palier de prix devient une donnée (§ 7.6) ; **T3** |
| U-54 | La boucle par défaut et les cas limites | P | § 3 bis : attente d'une compétence à la fin de l'attaque en cours, réaction immédiate qui annule l'action en cours, **tenue jusqu'à l'impact**, refus sans effet, rupture en pause, une attente à la fois ; **T6 et T12** mesurent ce que la tenue coûte à la main tardive |
| U-55 | Le contrat technique du duel | P | entrées datées, fonction pure, replay à partir de l'appui, fenêtres publiées d'avance, identité refaite, sauvegardes d'avant lues (§ 13 bis) |
| U-56 | Le profil de réaction et la politique de dépense de chaque rival | P / T | le tableau du § 9 (taux de départ et patient / glouton) ; **T8** les cale |
| U-57 | Les autres systèmes touchés | P | le registre de travail du § 13 ter : chaque système a son traitement ; rien n'est laissé implicite |

### 14.4 sexies Née de sa précision du 15/12 (passe CC7)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-58 | La charge de l'attaque simple (« on devrait viser 1-1.5s ») et sa neutralité | F3 / T | cible 1 à 1,5 s, valeur de travail 1,25 s ; le poids de chaque coup et sa jauge baissent du facteur du cycle (0,74 à 1,25 s) pour garder sa valeur par seconde ; **T4** mesure 1,0 / 1,25 / 1,5 s : valeur moyenne à ±3 %, coups par minute (≤ 55), rupture au même rythme, PA perdus ≤ 20 % ; repli plafond 6 et prix 2/3/4 |

### 14.5 Les essais

| Essai | Protocole | Acceptation | Repli |
|---|---|---|---|
| **T1** Le fond | V0 à V3 (§ 5.5) ; mains parfaite / à l'heure / tardive ; planner, référence, curieux ; 200 parties | la main à l'heure gagne au moins +10 points de titres sur le plan ; la tardive perd au plus 8 ; les dégâts chargés encaissés par la main à l'heure baissent d'au moins 25 % par rapport à la tardive | V1, sinon V2 |
| **T2** Le plancher mesuré | cycle réel d'une compétence relevé sur les 84 duels (charge + temps mort) à la place des 1,34 s supposées | les contrats Ouvrir ≥ ×1,2 et Punir ≥ ×1,6 tiennent à ±5 % ; sinon retouches par verbe (Brèche, Riposte dorée, Fente) | retouches de dégâts, ou charge raccourcie |
| **T3** AC-12 par PA | chaque compétence remplace la compétence de même verbe du kit de départ ; gain de victoire par PA, sept rivaux, trois étapes | aucune compétence au-dessus du double ni sous la moitié de la médiane de son palier | monter / descendre d'un palier |
| **T4** Le rythme | **charge de l'attaque simple 1,0 / 1,25 / 1,5 s** (poids et jauge neutres, § 4.2 ter) ; plafond 4 / 5 / 6 ; **un PA par coup réussi** ; armes à 1, 2 et 3 coups ; plan patient et gourmand ; prix payé à la sortie ; sur le vrai duel avec PA | ≥ 5 compétences et ≥ 0,4 ultime par minute ; PA perdus ≤ 20 % des PA gagnés pour l'arme de départ ; temps à 0 PA ≤ 10 % ; poule ≥ 1 min 21 | plafond 5 ; prix 1/1/2 |
| **T5** Le rythme des rivaux | cadence des rivaux ×1 / ×0,8 ; mêmes règles de PA pour eux | ≥ 1 réaction par minute pour la main à l'heure sans que la main tardive passe sous −8 | la cadence ×0,8 reste |
| **T6** La fenêtre de la garde-parade | 0,3 / 0,4 / 0,5 s contre trois mains | la main à l'heure pare 50 %, la tardive au plus 15 % | 0,5 s |
| **T7** Kits d'ultimes | un kit de quatre palier 3 contre un kit mêlé | ≤ 1 ultime par 12 s ; le kit d'ultimes ne gagne pas plus de 5 points | palier 3 à 4 PA |
| **T8** La parité des rivaux | chaque rival a ses PA, sa politique de dépense (patient / glouton) et son taux de réaction (tableau du § 9) | ses compétences par minute à ±15 % de ce qu'elles sont (5,0 en moyenne) et son duel dans la course | bonus de revenu |
| **T9** La course | PB-3 refait sur le planner après T1 à T8 | planner 25 % ± 3, référence 21 % ± 3 ; poule 1 min 21 ; tableaux 2 à 4 min ; finale 3 à 4 min | refit des facteurs |
| **T10** La main et le plan | trois mains contre le plan par défaut (mesure du laboratoire, plus un mode du joueur) | § 12, critère 3 | dosage de T1 |
| **T11** La lisibilité | contrôle à la main des PA, de l'état, de la fenêtre et du prix sur le premier combat, en anglais et en français, à 1280 × 720 et 568 × 320 | tout lisible, aucun chiffre caché | ajout d'un élément |
| **T12** La latence | appui dans la fenêtre de la garde-parade au clavier et à la manette (un navigateur piloté) | le 0,4 s est tenable à 90 % au clavier | fenêtre 0,5 s |
| **T13** Les combats à la main | par partie du laboratoire : combats du tournoi, défis, vols attrapés, coups de force, représailles, événements ; planner, référence, curieux ; 200 parties | un compte, lu avec lui (aucun seuil : il fixe les limites hors tournoi) | — |
| **T14** Le critique | chance 10 / 15 / 20 % × multiplicateur ×2 / ×2,5 / ×3, la chance par Vivacité ou fixe ; poids de base de la simple rendu neutre ; sept rivaux, trois étapes ; planner, référence, curieux | valeur moyenne de l'attaque simple à ±3 % de celle d'aujourd'hui ; durée des duels à ±5 % ; **taux de blessures par partie à ±30 % de celui d'aujourd'hui** ; aucun dépassement du plafond de 40 % ; la course de T9 | multiplicateur ×2 ; chance fixe |

## 15. Le plan de construction (fiche 2 lue ; après le banc et la fiche courte de résultats)

| Lot | Contenu | Prouvé par |
|---|---|---|
| **L0** | le banc : T1 à T12 dans `tools/` (rien dans `src/`), ce que le modèle indique confirmé sur le vrai duel | les tableaux d'essais ci-dessus, la fiche 3 de résultats |
| **L1** | les PA dans `src/combat/auto.ts` : revenu **par coup réussi**, plafond, prix **vérifié à l'appui et payé à la sortie**, refus, le plan patient ; la pause par compétence et le stock d'usages retirés | `tests/combat-pa.test.mjs`, les tests d'identité du laboratoire |
| **L1 bis** | la main seule : le mode automatique du joueur et l'écran de réglage de plan retirés (U-47), l'attaque puissante retirée et le **coup critique construit à sa place** (U-49, § 4.4, U-52), la blessure relue (U-50), « Passer » retiré et la répétition adaptée (U-48), les quatre compétences réécrites (U-53) | tests contre un oracle écrit de ses trois corrections, les tests d'identité du laboratoire refaits |
| **L2** | les réactions : l'appui, la fenêtre, l'annulation sans perte de PA, la riposte en tempo, le fond choisi par T1 | tests contre un oracle écrit de la décision |
| **L3** | le catalogue : verbes, paliers de prix, retouches (Brèche, Riposte dorée), textes en anglais et en français | `tests/catalogue-pa.test.mjs` (le contrat de chaque verbe) |
| **L4** | les rivaux : revenu de style, taux de réaction, la course refaite (PB-3) | T8, T9 |
| **L5** | la lisibilité (et le geste du coup puissant joué sur le critique, avec son début avant le contact) : la barre des PA, l'état de la cible, la fenêtre, les prix, le tutoriel et le guide, les sons, la manette | T11, T12, `tools/` de preuve en navigateur |
| **L6** | la fiche de réception et l'essai de l'opérateur | sa fiche |

Un lot après l'autre, un seul branche de travail, fusion après la preuve du lot (règles du projet) ; **rien ne se fusionne avant son accord**.
