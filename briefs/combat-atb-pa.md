# Le combat consolidé : une monnaie, une horloge, un état

Spécification v0, passe CC1 (14/12/2026), **ajustée le 15/12/2026 sur sa fiche 2 (passe CC2, § 0 bis), puis sur ses trois corrections (passe CC3, § 0 ter) et leur suite (passes CC4 à CC7, §§ 0 quater à 0 septies), puis mesurée sur le vrai duel au banc d'essai le 15/12/2026 (passe CC8, § 16)**. **Rien n'est construit dans le jeu** (le banc est dans `tools/auto-pa/`) : ce document est le plan de bout en bout que l'opérateur a demandé (« je veux vraiment un projet
complet et structuré de bout en bout afin de maîtriser chaque recoin du gameplay », « finaliser définitivement ce qui est nécessaire afin de boucher enfin toutes
les inconnues »). Sa fiche 2 (https://claude.ai/artifact/GesmvUiyxY1cRUM9c89d2z, `briefs/fiche-combat-consolide-2.html`) est **lue** (15/12/2026, § 0 bis) ; ce document ne change aucune règle du jeu tant que
la fiche courte de résultats du banc (§ 16.9) n'est pas lue et que les décisions A3 qu'il liste ne sont pas citées mot pour mot.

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

## 0 octies. Son feu vert au banc (15/12/2026, passe CC8)

| Sa phrase (mot pour mot) | Ce qui en découle |
|---|---|
| « Oui, lance le banc » (à : « Lance-t-on le banc d'essai, en commençant par T4 ? ») | le banc L0 est **construit et lancé** (`tools/auto-pa/`, § 16) ; la règle E1 « rien ne se lance » est levée pour `tools/` seulement, **rien dans `src/`** ; ses résultats corrigent le modèle (§ 16.1) et mettent sept décisions à la fiche 3 (§ 16.9) |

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
- **Vitesse de l'attaque simple : 1 à 1,5 s de charge** (sa réponse du 15/12 : « on devrait viser 1-1.5s » ; 2,16 s aujourd'hui ; **valeur de travail 1,25 s**, T4 mesure 1,0 / 1,25 / 1,5 s). A2 (« 20 % plus rapide pour tous », ×0,8 = 1,73 s) avait été retirée ; sa cible est plus ambitieuse. **Le coup garde sa valeur par seconde** : son poids de base et sa jauge baissent du facteur du cycle, sinon le plancher des compétences casse (§ 4.2 ter) ; ce qui change est la **texture** (plus de coups, plus petits, plus de PA par minute), pas l'équilibre. Mêmes règles pour les rivaux. **Correction du banc (passe CC8, § 16.1)** : la charge d'aujourd'hui est **2,92 s réelles à Vivacité 10** (2,16 s est la valeur de la table avant `lightCharge` ×1,35) ; la cible « 1-1.5s » se lit en secondes de la barre et le facteur du poids neutre est le rapport des cycles réels (0,57 à 1,25 s).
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

> **Corrigé par le banc (passe CC8, § 16.1)** : les durées de cette section partent de 2,16 s de charge et 3,5 s de cycle, valeurs de la table ; le duel les porte à 2,92 s à Vivacité 10 et à 3,9 à 4,5 s de cycle. Le principe (garder la valeur par seconde) tient, ses facteurs (0,74 à 1,25 s) sont ceux du modèle : le banc applique le rapport des cycles réels (0,57), et les tables ci-dessous sont à lire comme une illustration.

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
| Rompu | jauge de rupture à 70 (douze attaques simples, une compétence en vaut huit, § 17.20 ; elle baisse de 0,3 × 10 / Endurance par seconde, § 17.19) | ni garde ni esquive ; coups ×1,4 ; l'ultime ×2 ; la cible est étourdie | 10 s |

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
| Contrat du projet, § 6.1 | **amendé le 15/12/2026** (sa réponse PQ-17 « Oui, amender avec ce texte », § 17.11) : « les compétences se paient en points d'action, à l'exécution, et se lancent à la main ; la garde, la parade et l'esquive sont des réactions du joueur » |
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

> Ses durées sont celles du modèle (§ 16.1) : à refaire quand le prix, le plafond et la charge en secondes réelles seront décidés (§ 16.9, décisions 1 et 2).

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

## 14. Le registre des inconnues (68)

États : **F1** fermée par sa fiche 1 ; **F2** fermée par sa fiche 2 (15/12/2026) ; **F3** fermée par sa réponse dans la conversation (15/12/2026) ; **M** fermée par une mesure de cette passe ; **P** fermée sur proposition, à confirmer ; **T** à mesurer, avec son essai ; **F4** fermée par sa fiche 4 (15/12/2026, § 17.7) ; **F5** fermée par sa fiche 5 (15/12/2026, § 17.11), « F5 / T » avec sa mesure encore à faire.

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
| U-09 | Équipement et PA | F5 | **aucun modificateur de PA** ; l'équipement joue sur la charge et les statistiques (principe 6) |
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
| U-17 | Empilement des états | F5 | la plus longue ouverture l'emporte ; la rupture englobe ; les états subis se cumulent (§ 6) |
| U-18 | Attaque qui ne s'esquive pas | F5 | l'esquive est refusée, la garde reste (Tourbillon, Coup sauvage, Taille du Nord, Jarret tranché) |
| U-19 | Plancher | F2 / T | par seconde occupée ; **Ouvrir ≥ ×1,2 ; Punir ≥ ×1,6 dans son moment** (C2) ; 26 / 29 le tiennent ; retouches Brèche +26 %, Riposte dorée +10 %, Fente +6 % ; **à valider par T2 et T3 avant toute retouche** (§ 7.3) |
| U-20 | Réaction en enchaînement | F5 | **une réaction couvre une action entière** (tous ses coups), pas un coup |
| U-21 | Réaction étourdi / figé | F5 | impossible |
| U-22 | Appui trop tôt, plusieurs appuis | F5 | un appui par attaque ; un second appui sur la même attaque est ignoré ; l'appui avant le début de la charge ne compte pas |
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
| U-33 | Anti-spam d'une même compétence | F5 | aucune pause ; le prix et la charge suffisent ; une compétence ne se relance pas pendant sa charge |
| U-34 | Pas de règle par type | F1 | un seul prix, un seul plancher par verbe (sa règle de cohérence globale, NK-20) |
| U-35 | La valeur des prix | T | **T3** : AC-12 par PA ; règle de décision § 7.4 |

### 14.4 Accessibilité, lisibilité, calage

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-36 | Assistance à la réaction (fenêtre ×1,5, option) | F5 | à garder pour plus tard, hors cette version ; décision de principe : non |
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
| U-44 | La garde-parade contre une attaque qui ne se pare pas ou qui traverse la garde | F5 | garde ordinaire (−50 %), pas de parade ; les règles actuelles `unparry` et `pierce` |
| U-45 | La compétence Garde de riposte (`k_parry`) | F5 | reste (B1) : posture de 3 s, 1 PA, toute attaque reçue est une parade sans précision ; vaut son prix par T3 ; **confirmée à 2 PA (technique) sur la fiche 5 (PQ-4), avec sa note : durée à augmenter pour qu'elle riposte à toutes les attaques, surtout les simples : à mesurer à L1 (§ 17.11)** |
| U-46 | Le bouton d'annulation | F2 / P | supprimé (D2) : la réaction annule la charge ; **sa raison (« perdre des AP ») tombe** avec le prix payé à la sortie ; il reste supprimé faute d'usage que la réaction ne remplisse ; X et Y réservés, « Y vraiment optionnel » ; il peut le reprendre |

### 14.4 ter Nées de ses corrections du 15/12 (passe CC3)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-47 | Le réglage de plan du joueur (conditions par compétence, plan par rival) | F5 | sans mode automatique il n'a plus d'objet ; le plan reste l'intelligence des rivaux, du laboratoire, de la répétition et des combats hors écran ; **l'écran de réglage (BL2) est retiré** ; l'ordre des quatre reste (croix de la manette) ; une partie qui avait confié ses combats à l'ordinateur reprend la main |
| U-48 | « Passer » le combat ; la répétition de maître Corvin | F3 / P | **« Passer » retiré** (sa réponse du 15/12 : « peut etre plus necessaire », lue « plus nécessaire » ; remplace MA2) ; « Abandonner » et la pause restent ; la répétition devient une **estimation** d'un joueur moyen au plan par défaut, dite comme telle (proposé) |
| U-49 | L'attaque puissante | F3 | **retirée** (sa réponse du 15/12 : « tu peux retirer l'attaque puissante, ce serait plutot un coup critique de l'attaque simple ») ; son geste, son effet et son son jouent sur le coup critique ; les rivaux n'attaquent plus que par leurs compétences (2,0 attaques chargées par minute reçues au lieu de 2,8) ; remplace SY-02 (A3) |
| U-50 | La blessure | F4 | V2B1-1 la lisait au « coup puissant » qui achève : proposé, **un K.O. par un coup critique blesse** (l'héritier du coup puissant), ni l'attaque simple ordinaire ni une compétence ; remplace V2B1-1 ; taux de blessures par partie comparé à aujourd'hui (T14) |
| U-51 | Combien de combats à la main par partie | T | **T13** : compter, sur les parties du laboratoire, les combats que le joueur devra jouer à la main (tournoi, défis, vols attrapés, coups de force, événements) ; c'est ce qui lui permettra de fixer « les limites pour les combats hors tournoi » (sa phrase du 30/11) |

### 14.4 quater Nées de sa suite du 15/12 (passe CC4)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-52 | Le coup critique : chance, multiplicateur, jauge, garde, statistique | F5 / T | proposé : 1,5 % par point de Vivacité (15 % au départ), ×2,5, deux coups sur la jauge, la garde l'absorbe, neutre en moyenne par le poids de base de la simple (§ 4.4) ; **T14** : chance 10 / 15 / 20 %, multiplicateur ×2 / ×2,5 / ×3, chance fixe contre Vivacité |

### 14.4 quinquies Nées de sa suite du 15/12 (passe CC5)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-53 | Les compétences qui lisaient les pauses et les usages | F5 / T | Coup au poignet : compétences de la cible 50 % plus lentes 15 s ; Tout pour le tout : ×4 quand elle prend ton dernier PA ; Ralliement : hâte 6 s et la prochaine compétence gratuite (repli : le retirer) ; Dans la foulée : après une compétence de 2 ou 3 PA ; le palier de prix devient une donnée (§ 7.6) ; **T3** |
| U-54 | La boucle par défaut et les cas limites | F5 | § 3 bis : attente d'une compétence à la fin de l'attaque en cours, réaction immédiate qui annule l'action en cours, **tenue jusqu'à l'impact**, refus sans effet, rupture en pause, une attente à la fois ; **T6 et T12** mesurent ce que la tenue coûte à la main tardive |
| U-55 | Le contrat technique du duel | F5 | entrées datées, fonction pure, replay à partir de l'appui, fenêtres publiées d'avance, identité refaite, sauvegardes d'avant lues (§ 13 bis) |
| U-56 | Le profil de réaction et la politique de dépense de chaque rival | F5 / T | le tableau du § 9 (taux de départ et patient / glouton) ; **T8** les cale |
| U-57 | Les autres systèmes touchés | F5 | le registre de travail du § 13 ter : chaque système a son traitement ; rien n'est laissé implicite |

### 14.4 sexies Née de sa précision du 15/12 (passe CC7)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-58 | La charge de l'attaque simple (« on devrait viser 1-1.5s ») et sa neutralité | F3 / T | cible 1 à 1,5 s, valeur de travail 1,25 s ; le poids de chaque coup et sa jauge baissent du facteur du cycle (0,74 à 1,25 s) pour garder sa valeur par seconde ; **T4** mesure 1,0 / 1,25 / 1,5 s : valeur moyenne à ±3 %, coups par minute (≤ 55), rupture au même rythme, PA perdus ≤ 20 % ; repli plafond 6 et prix 2/3/4 |

### 14.4 septies Nées du banc d'essai (passe CC8)

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-59 | Le revenu de PA par arme (un PA par coup réussi : 9,1 / 15,0 / 21,8 PA par minute pour une arme à un, deux et trois coups) | T → P | mesuré (§ 16.2) ; proposé un revenu égal par cycle, ou « un PA par coup » gardé mot pour mot et l'arme à trois coups rendue chère ; **à décider** |
| U-60 | La charge de l'attaque simple en secondes de la barre : 2,16 s dans ce document, 2,92 s réelles à Vivacité 10 (environ 3,6 s pour Ren au jour 4) | M | corrigée (§ 16.1) ; « 1-1.5s » à confirmer en secondes réelles ; le banc règle `lightSec` en secondes réelles |
| U-61 | La blessure (U-50 rouverte) : le critique ne finit que 3 à 5 % des défaites de Ren, l'attaque puissante en finissait 17 à 19 % | M → P | proposé : un K.O. par un ultime blesse (+8 à +13 %) ; critique ou ultime donne +23 à +36 % (§ 16.3) |
| U-62 | Les prix et les valeurs mesurés par T3 : Coup au poignet, Feinte (1 → 2 PA), Concussion (2 → 3 PA) ; Brèche, Remède, Tout pour le tout, la Détonation, Maléfice à reprendre | M → P | § 16.5 |
| U-63 | Le plafond et les prix (A1 et A3 de la fiche 2) : à plafond 4 et prix 1 / 2 / 3, 29 % des PA perdus et la poule à 1 min 09 | M → P | proposé : plafond 4, prix 2 / 3 / 4 ; alternatives plafond 6 et prix 2 / 3 / 4, ou plafond 5 et prix 1 / 2 / 3 (§ 16.2) ; **à décider** |
| U-64 | Le revenu des rivaux : à prix 1 / 2 / 3 Vessa +102 %, Cassius +42 %, Orla +41 % ; à prix 2 / 3 / 4 cinq sur sept à ±15 % | M | § 16.6 ; ajuster Tobin (−26 %) et Vessa (+17 %) à la construction |
| U-65 | Le compte des combats à la main hors duels du laboratoire (vols attrapés, coups de force, représailles, événements) | T | à relever dans un navigateur (T13) |
| U-66 | La limite d'ultimes (C3) : le plafond de PA ne la tient pas (trois ultimes et une défense : +7 / +16 points sur le kit de départ) | M → P | proposé : rétablir SK-2 (§ 16.6) ; **à décider** |
| U-67 | Le joueur curieux sous les prix 2 / 3 / 4 : 17 % de titres contre 47 % aujourd'hui (49 % à prix 1 / 2 / 3) ; la référence au-dessus du planner (28 à 30 % contre 21 %) | T | § 16.7 ; à examiner avant de fixer les prix (ses défis, ses compétences achetées, la blessure) |
| U-68 | Le fit de la poule rejoue la banque et surestime les parties entières (90 % rejoués contre 80 % en parties sur les mêmes combats du jour 2) | T | `tools/auto-pa/probe-pool.mjs` ; à reprendre à L4 avec la course |

### 14.5 Les essais

**Résultats du banc : § 16.8** (passe CC8).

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
| **L0** | le banc : T1 à T12 dans `tools/` (rien dans `src/`), ce que le modèle indique confirmé sur le vrai duel — **fait (passe CC8, § 16)** : T1 à T10, T13 (partiel) et T14 ; T11 et T12 après L2 et L5 | les tableaux d'essais ci-dessus, la fiche 3 de résultats |
| **L1** | les PA dans `src/combat/auto.ts` : revenu **par coup réussi**, plafond, prix **vérifié à l'appui et payé à la sortie**, refus, le plan patient ; la pause par compétence et le stock d'usages retirés | `tests/combat-pa.test.mjs`, les tests d'identité du laboratoire |
| **L1 bis** | la main seule : le mode automatique du joueur et l'écran de réglage de plan retirés (U-47), l'attaque puissante retirée et le **coup critique construit à sa place** (U-49, § 4.4, U-52), la blessure relue (U-50), « Passer » retiré et la répétition adaptée (U-48), les quatre compétences réécrites (U-53) | tests contre un oracle écrit de ses trois corrections, les tests d'identité du laboratoire refaits |
| **L2** | les réactions : l'appui, la fenêtre, l'annulation sans perte de PA, la riposte en tempo, le fond choisi par T1 | tests contre un oracle écrit de la décision |
| **L3** | le catalogue : verbes, paliers de prix, retouches (Brèche, Riposte dorée), textes en anglais et en français | `tests/catalogue-pa.test.mjs` (le contrat de chaque verbe) |
| **L4** | les rivaux : revenu de style, taux de réaction, la course refaite (PB-3) | T8, T9 |
| **L5** | la lisibilité (et le geste du coup puissant joué sur le critique, avec son début avant le contact) : la barre des PA, l'état de la cible, la fenêtre, les prix, le tutoriel et le guide, les sons, la manette | T11, T12, `tools/` de preuve en navigateur |
| **L6** | la fiche de réception et l'essai de l'opérateur | sa fiche |

Un lot après l'autre, un seul branche de travail, fusion après la preuve du lot (règles du projet) ; **rien ne se fusionne avant son accord**.

## 16. Ce que le banc d'essai a mesuré (passe CC8, lot L0)

**Le banc est construit** (`tools/auto-pa/`, rien dans `src/`) : le vrai duel (`src/combat/auto.ts`), chargé par le laboratoire (`tools/auto-lab.mjs` en bibliothèque), avec les règles de ce document posées par une transformation du texte de la source au chargement (`pa-plugin.mjs` ; `node tools/auto-pa/bench.mjs <commande>`). Toute règle est derrière `globalThis.__PA` : sans lui, le duel est celui du jeu. **Preuves** : l'identité (`identity` : 1 120 duels, 0 différent, événement pour événement, contre le duel chargé sans transformation) ; les invariants (`check` : quatre réglages × trois jours × 20 graines, 140 duels chacun : jamais un PA sous un prix payé, les PA gagnés = les coups simples qui touchent, les PA perdus ≤ les gagnés, des appuis, parades, annulations et critiques là où il en faut). Ce que le banc joue : **un PA par coup de l'attaque simple qui touche**, plafond et départ réglables, prix vérifié au choix et payé à la sortie, aucune pause ni stock d'usages sur les compétences, l'attaque puissante désactivée pour tous (§ 8.2), les réactions comme des appuis planifiés (payés, annulant la charge propre, tenus jusqu'à l'impact, la garde dans les 0,4 dernières secondes = parade avec 6 s d'ouverture, l'esquive, la riposte = tempo ×0,5), le critique (poids neutre, § 4.4), les quatre compétences réécrites du § 7.6, le plan patient (garde 3 PA pour un ultime) et glouton (les rivaux de style « brute »), trois mains modélisées (parfaite : voit tout, appui à 0,2 s de l'impact ; à l'heure : voit 85 %, appui à 0,05 à 0,75 s ; tardive : voit 70 %, appui à 0,3 à 1,2 s) et le tableau des taux de réaction des rivaux (§ 9). Commandes : `identity`, `check`, `t1`, `t1games`, `t2`, `t3`, `t4`, `t5`, `t6`, `t7`, `t8`, `t9`, `t13`, `t14`, `ko`. **Limites** : Node seul (T11 et T12 demandent l'écran et les touches : ils ne se mesurent qu'avec les lots L2 et L5) ; les mains sont des modèles, jamais un joueur ; les rivaux réagissent par un tableau, pas par un jugement.

### 16.1 Une correction du modèle : la charge réelle de l'attaque simple

Ce document (§ 3, § 4.2 ter, § 13 quater, la formule du poids neutre) comptait **2,16 s de charge** et **3,5 s de cycle** pour l'attaque simple d'aujourd'hui : ce sont les valeurs de la table (`AUTO_CADENCE`, 1,8 × 1,2). Le duel les multiplie par `AUTO_RULES.lightCharge` (1,35) et les divise par la Vivacité : **la charge réelle est 2,92 s à Vivacité 10 (environ 3,6 s pour Ren au jour 4, sa Vivacité étant plus basse), et le cycle de la lame à deux coups 3,9 à 4,5 s** (la charge et le temps mort de 0,96 s entre les deux coups ; le sabre à trois coups 0,66 s). `T2` le relève sur les duels d'aujourd'hui (jours 4, 6 et 10, 40 graines × sept rivaux, plus de 30 000 actions) : temps mort médian de l'attaque simple de Ren 0,96 s (celle d'un rival 1,98 s), de la compétence `t1` (deux coups) 0,75 s, d'une défense, d'un support ou d'un ultime 0 s ; le catalogue en supposait 1,34 s pour toutes. **Conséquence** : la cible de l'opérateur (« 1-1.5s ») se lit sur la barre qu'il voit : **en secondes réelles à Vivacité 10, 1,25 s est 2,3 fois plus rapide qu'aujourd'hui (2,92 s), pas 1,7 fois** ; le banc la règle en secondes réelles (`lightSec`). Les poids neutres du § 4.2 ter (facteur du cycle 0,74 à 1,25 s) sont donc faux dans leur valeur (le facteur réel est le rapport des cycles réels : 0,57 à 1,25 s pour la lame à deux coups, (1,25 + 0,96) / (2,92 + 0,96)) mais justes dans leur principe ; **le banc applique le facteur réel**, et c'est lui qui fait foi. Les nombres du § 13 quater (un extrait écrit à la main) sont à refaire quand le prix et le plafond seront décidés.

### 16.2 T4, le rythme (réf. : le jeu d'aujourd'hui, § 14.5 ; 40 graines × sept rivaux, plan patient, sans réaction ; jours 4 / 6 / 10)

Le jeu d'aujourd'hui, mesuré de la même manière : **6,1 / 6,4 / 7,4 compétences par minute, 0,91 / 0,76 / 0,69 ultime par minute, 33 à 36 coups par minute**, la poule en 1 min 30, un tableau en 2 min 42, la finale en 2 min 44 (la référence gagne 100 / 42 / 9 % de ces duels).

| Charge de l'attaque simple (réelle, plafond 4, prix 1 / 2 / 3, lame à deux coups) | comp./min (j6) | ultimes/min (j6) | coups/min (j6) | PA perdus | au plafond | à 0 PA | poule (j4) |
|---|---|---|---|---|---|---|---|
| 2,92 s (aujourd'hui) | 5,4 | 1,03 | 34 | 26 % | 40 % | 5 % | 1 min 29 |
| 2,0 s | 6,4 | 1,20 | 40 | 27 % | 47 % | 3 % | 1 min 15 |
| 1,5 s | 6,9 | 1,27 | 43 | 28 % | 51 % | 2 % | 1 min 15 |
| **1,25 s** | **7,3** | **1,29** | **45** | **29 %** | **55 %** | **2 %** | **1 min 09** |
| 1,0 s | 7,7 | 1,36 | 48 | 29 % | 58 % | 2 % | 1 min 07 |

Lectures : **(1)** la charge de l'attaque simple règle **le nombre de coups, pas le nombre de compétences** (de 34 à 48 coups par minute, de 5,4 à 7,7 compétences) ; aucune de ces vitesses ne casse le duel ; le critère du nombre de coups (≤ 55) tient partout. **(2)** Le **gaspillage est le même à toutes les vitesses (26 à 33 %)** : il ne vient pas de la vitesse mais du couple plafond 4 / prix 1 / 2 / 3 avec le plan patient (il garde 3 PA pour l'ultime, donc il flotte au plafond 40 à 58 % du temps). **T4 échoue donc sur deux critères pour la configuration décidée** (PA perdus ≤ 20 % : 26 à 33 % ; poule ≥ 1 min 21 : 1 min 09 à 1,25 s) ; il tient sur les autres (≥ 5 compétences et ≥ 0,4 ultime par minute, ≤ 10 % du temps à 0 PA). **(3)** La dépense : le plan glouton (lance dès que le prix est payé) fait 9,4 à 10 compétences par minute, **aucun ultime**, et reste 22 à 25 % du temps à 0 PA (sans PA pour réagir) ; le patient fait 1,3 ultime par minute : la tension entre les deux est le cœur de l'économie et elle existe.

| Plafond / prix (technique, longue, super, ultime) à 1,25 s | comp./min (j6) | ultimes/min (j6) | PA perdus | au plafond | poule (j4) | réactions/min, main à l'heure (j6) | victoires, main à l'heure (j6 / j10) |
|---|---|---|---|---|---|---|---|
| 4 / 1-2-2-3 (fiche 2 : A1, A3) | 7,3 | 1,29 | 29 % | 55 % | 1 min 09 | 1,65 | 53 / 33 % |
| 5 / 1-2-2-3 | 8,3 | 1,52 | 0 % | 24 % | 1 min 05 | — | — |
| **4 / 2-3-3-4** | **6,4** | **0,80** | **8 %** | 48 % | **1 min 29** | **0,98** | **53 / 20 %** |
| 5 / 2-3-3-4 | 6,4 | 0,97 | 5 % | 38 % | 1 min 26 | 0,91 | 50 / 21 % |
| 6 / 2-3-3-4 (le repli de U-58) | 6,6 | 0,95 | 0 % | 13 % | 1 min 21 | 0,99 | 57 / 29 % |

**Le plafond 5 à prix 1 / 2 / 3 donne de 22 à 41 % de compétences de plus qu'aujourd'hui** (8,3 contre 6,4 au jour 6, 8,6 contre 6,1 au jour 4) : il règle le gaspillage en laissant filer le rythme. **Les prix 2 / 3 / 4 règlent le gaspillage en gardant le rythme d'aujourd'hui** (6,4 compétences, 0,8 ultime par minute), mais la main à l'heure n'a plus que **un appui par minute** (contre 1,65), faute de PA. Les **trois derniers réglages (prix 2 / 3 / 4) passent tous les critères de T4** ; ils ne diffèrent que par le nombre d'appuis et le temps passé au plafond ; le plafond 5 à prix 1 / 2 / 3 règle le gaspillage mais pas la poule (1 min 05). **Les armes** (plafond 4, 1,25 s) : le PA suit les coups, donc l'arme : à prix 1 / 2 / 3 (jour 4), **un coup** gagne 9,1 PA par minute (aucun perdu, 7,2 compétences), **deux coups** 15,0 (32 % perdus, 7,4 compétences), **trois coups** 21,8 (51 % perdus, 8,3 compétences) ; à prix 2 / 3 / 4, l'arme à un coup n'a que 5,0 compétences et 0,4 à 0,8 ultime par minute et ses duels durent **3 min 41 au jour 6 et 4 min 34 au jour 10** (le haut du cadre de 2 à 5 minutes de l'opérateur) ; le sabre perd 26 %. **Un PA par coup donne à l'arme à trois coups 2,4 fois le revenu de l'arme à un coup** : c'est une décision de l'opérateur (U-59, § 16.9).

### 16.3 T14, le critique (60 graines × sept rivaux, 1,25 s)

- **Le poids neutre tient** : les dégâts de l'attaque simple par minute sont **277 / 237 / 239 (jours 4 / 6 / 10) sans critique et 271 à 282 / 235 à 241 / 234 à 240 avec toute chance de 10 à 20 % et tout multiplicateur de 2 à 3** (±3 % : ✓). **Le contrôle négatif (poids non compensé) donne 624 / 500 / 484, soit +103 à +125 %** et des duels de 1 min 02 : sans la règle du § 4.4, le critique double l'attaque simple.
- **La durée des duels** reste à ±5 % du témoin (1 min 08 à 1 min 10 au jour 4 pour 1 min 09 ; 2 min 18 à 2 min 22 au jour 10 pour 2 min 18) ✓. **Le plus gros coup vaut 40,0 %** de la vie dans toutes les lignes : le plafond de CO-5 tient ✓. La part de critiques parmi les coups qui touchent : 10 à 22 % pour une chance demandée de 10 à 20 %.
- **La blessure échoue** : **le critique ne finit que 3 à 5 % des défaites de Ren** (jour 6 : 4 % ; jour 10 : 3 %) alors que **l'attaque puissante d'aujourd'hui en finit 19 % (jour 6) et 17 % (jour 10)** (`node tools/auto-pa/bench.mjs ko`, jours 2 / 4 / 6 / 10, 60 graines) : un critique ne tombe que rarement sur le dernier coup. Ce qui finit les défaites du banc : une compétence (45 à 51 %), un ultime (19 à 20 %), une super (10 à 18 %), l'attaque simple (14 à 16 %). **Un K.O. par ultime seul donne 53 / 70 blessures pour 60 graines × sept rivaux aux jours 6 / 10, contre 47 / 65 aujourd'hui : +13 % et +8 %, dans le ±30 % ; « critique ou ultime » : 64 / 80, +36 % et +23 %** (le jour 6 dépasse la limite). U-50 est rouverte (U-61, § 16.9).

### 16.4 T1, T5, T6, T10 : la main, le fond, la fenêtre (40 graines × sept rivaux, plafond 4, prix 1 / 2 / 3, 1,25 s, critique 15 % × 2,5)

| Fond V0 | victoires j4 / j6 / j10 | réactions/min | parades | dégâts chargés subis (j6) | dégâts chargés infligés (j6) |
|---|---|---|---|---|---|
| plan (aucun appui) | 88 / 30 / 13 % | 0 | — | 1 081 | 2 049 |
| main parfaite | 98 / 58 / 47 % | 1,7 à 1,9 | 100 % | 820 | 2 537 |
| main à l'heure | 94 / 53 / 33 % | 1,6 à 1,7 | 49 à 51 % | 939 | 2 407 |
| main tardive | 93 / 40 / 19 % | 1,3 à 1,5 | 13 à 17 % | 1 034 | 2 217 |

- **La main compte beaucoup** : à l'heure, elle ajoute **23 points de victoires au jour 6 et 20 au jour 10** par rapport au plan ; la parfaite, 28 et 34. La tardive en perd 13 et 14 par rapport à l'heure. **Ce n'est pas par les dégâts évités** (la main à l'heure subit 9 % de dégâts chargés de moins que la tardive : le critère « −25 % » de T1 est **raté**) mais **par les ouvertures** : une parade coupe la charge du frappeur et ouvre 6 s, le joueur inflige 9 % de plus (à l'heure) et 14 % de plus (parfaite) que la tardive. La valeur d'une réaction est dans la parade, pas dans la garde ni l'esquive.
- **Le fond ne change presque rien** : V1, V2 et V3 sont à moins de 6 points de V0 sur toutes les mains et tous les jours, dans le bruit de la mesure (280 duels par case, environ 3 points ; jour 6, main à l'heure : 53 / 56 / 53 / 54 % ; la main parfaite, la plus écartée : 58 / 64 / 61 / 59 %). **Recommandation : V0**, la règle la plus simple (§ 5.5).
- **T6, la fenêtre de la parade** (jours 6 et 10) : à **0,3 s** la main à l'heure pare **35 %** et la tardive 3 % ; à **0,4 s** 48 % et 13 % ; à **0,5 s** 64 % et 24 %. **0,4 s tient le critère** (la main à l'heure à environ 50 %, la tardive à 15 % au plus) ✓ ; 0,5 s le dépasse pour la tardive.
- **T5, la cadence des rivaux** (×1 et ×0,8, c'est-à-dire leur charge 1,25 fois plus longue) : la main à l'heure fait **1,6 à 1,75 réaction par minute à ×1** (≥ 1 ✓) et 1,4 à 1,6 à ×0,8 ; ralentir les rivaux les rend seulement plus faibles (le plan, au jour 6 : 32 → 43 %). **Garder ×1.**
- **T1 sur des parties entières** (200 graines tenues à part, 101 à 300, fond V0, la course d'aujourd'hui **non refaite**) : aujourd'hui, le planner gagne **25 %** des titres et la référence **21 %** ; au banc, le plan seul **7 % et 7 %**, la main à l'heure **12 % et 17 %**, la tardive **10 % et 14 %**, la parfaite **19 % et 21 %** ; le jour 2 (la poule) est gagné à 52 % par le plan, 86 % à l'heure, 78 % tardive, 99 % parfaite (100 % aujourd'hui) ; durées de la poule, d'un tableau et de la finale à l'heure : 62 / 151 / 176 s (81 / 180 / 210 s aujourd'hui). La course d'aujourd'hui, réglée sur d'autres règles, donne un banc plus dur que le jeu : c'est ce que T9 corrige (§ 16.7).
- **T1, critère « +10 points de titres pour la main à l'heure contre le plan »** : la main à l'heure gagne **+5 points de titres sur le plan pour le planner (12 contre 7 %) et +10 pour la référence (17 contre 7 %)** : tenu pour la référence, raté pour le planner ; la tardive perd 2 et 3 points sur l'heure (≤ 8 : ✓). Mesuré avant le refit de la course : la comparaison utile est celle de T9.

### 16.5 T2 et T3 : le plancher et le prix par PA

- **T2** : avec les temps morts réels (une attaque simple 2,92 s de charge + 0,96 s, une compétence ses écarts entre coups : 0 à 0,75 s) **les 14 contrats d'Ouvrir (≥ ×1,2) et les 15 de Punir (≥ ×1,6) tiennent** ; avec les valeurs supposées du catalogue (2,16 s, 1,34 s), trois compétences sous le contrat (`t2` 1,51, Brèche 0,95, Riposte dorée 1,46). **Le catalogue était prudent** : les retouches de Brèche, de la Riposte dorée et de la Fente ne sont pas demandées par le banc ; elles restent à confirmer quand l'attaque simple sera à 1,25 s (le poids neutre garde le rapport).
- **T3** (jour 6, 80 graines × sept rivaux, chaque compétence à la place de celle du kit de départ de sa famille, la main plan ; le kit de départ gagne 29 %) : à 1 PA, **Coup au poignet (+25,9 points) et Feinte (+20,7) sont à plus du double de la médiane** (+2,5 points par PA), suivis de la Contre-attaque `c_counter` (+9,3), du Premier sang `c_first` (+8,2), du Désarmement `n_disarm` (+5,7) et du Point de bascule `c_topple` (+5,5) ; **Brèche `k_sunder` (−17,5), Tout pour le tout `c_allin` et la Détonation `c_burst` (−10,2), Maléfice `q_hex` (−8,0) sont sous la moitié** ; à 2 PA **Concussion `b_daze` (+23,9) tient le premier rang** devant Ralliement `q_rally` (+6,4), et le **Remède `q_remedy` (−23,9)** le dernier ; à 3 PA le Coup de grâce `n_grace` (+9,3) et la Dernière résistance `q_last` (−5,9). Le jour 4 est au plafond (le kit de départ gagne 87 %). **La mesure est grossière** (la main plan, un seul emplacement, 560 duels par compétence : ±2 points) mais elle désigne **Coup au poignet et Feinte (1 → 2 PA) et Concussion (2 → 3 PA) comme les trois à repricer**, et Brèche, Remède, Tout pour le tout, la Détonation et Maléfice comme ceux à retoucher ou à reprendre (U-62) ; la règle « plus du double de la médiane de son palier » est mal définie quand la médiane est négative (palier de 2 et de 3 PA) : la mesure sert à désigner, pas à trancher.

### 16.6 T7, T8, T13 : les kits d'ultimes, les rivaux, le compte des combats

- **T7, la limite d'ultimes** (la décision C3 « Retirer la limite : le plafond de PA la tient », fiche 2) : à prix 1 / 2 / 3 le kit de quatre ultimes lance 2,6 ultimes par minute (un toutes les 23 s ; ≤ 1 par 12 s ✓) mais **perd 62 % de ses PA, ne fait que 2,6 compétences par minute et gagne autant que le kit de départ** (53 / 36 % contre 53 / 33 %) ; **le kit de trois ultimes et d'une défense gagne 60 / 49 % (+7 / +16 points : ✗)** et celui de deux ultimes et deux techniques 59 / 40 % (+6 / +7). À prix 2 / 3 / 4 l'écart grandit (trois ultimes et une défense : 67 / 38 % contre 53 / 20 %). **Le plafond de PA ne tient pas les ultimes : la prémisse de C3 est démentie par son propre essai** ; le repli du § 14.5 (« palier 3 à 4 PA ») ne la rétablit pas (U-66, § 16.9).
- **T8, la parité des rivaux** (grosses actions par minute : compétences et, aujourd'hui, attaques puissantes ; jour 6, 40 graines) : à plafond 4 et prix 1 / 2 / 3 les rivaux font **7,7 grosses actions par minute contre 5,8 aujourd'hui (+33 %)** : Vessa 16,2 contre 8,0 (+102 %), Cassius 7,7 contre 5,5 (+42 %) et Orla 9,1 contre 6,5 (+41 %) sortent de la limite de ±15 % (des rivaux à techniques légères d'un PA, qui ne perdent rien), Cassius +42 % le dépasse aussi, et Ilse et Marek perdent 54 et 61 % de leur revenu. **À plafond 4 et prix 2 / 3 / 4 la moyenne est 5,7 contre 5,8 (−2 %)** avec Cassius (0 %), Ilse (−4 %), Marek (+6 %), Orla (+8 %), Vessa (+17 %), Rhosk (−14 %), Tobin (−26 %) : cinq rivaux sur sept à ±15 % ; à plafond 6 la moyenne est 5,9 et cinq sur sept encore (Vessa +25 %, Tobin −26 %). **Les prix 2 / 3 / 4 rendent la parité aux rivaux ; les prix 1 / 2 / 3 donnent aux rivaux à technique légère un rythme au-dessus de celui d'aujourd'hui** (bonus ou malus de revenu par rival : U-64).
- **T13, les combats à la main par partie** (60 parties, graines 101 à 160, à prix 1 / 2 / 3, la main à l'heure) : le planner et la référence font **5,0 combats du tournoi et 8,6 à 8,9 minutes à la main** ; le joueur curieux **5,0 combats et 7,8 défis par partie (95 % gagnés), 17,9 minutes**. Les vols attrapés, les coups de force, les représailles et les combats d'événement ne sont pas des duels du laboratoire (la ville les règle sans duel) : **leur compte reste à relever dans un navigateur** (U-65).

### 16.7 T9, la course (PB-3) refaite sous les règles du banc

Le banc refait la course (PB-3, `fitRace` du laboratoire) sur le planner (graines 1 à 100 et 301 à 400 ; la main à l'heure, le critique 15 % × 2,5, 1,25 s), pour deux réglages, puis lit des parties tenues à part (graines 101 à 300). **Les facteurs sont imprimés, jamais écrits dans `src/`.**

| | plafond 4, prix 1 / 2 / 3 | plafond 4, prix 2 / 3 / 4 | le jeu d'aujourd'hui |
|---|---|---|---|
| facteurs de la poule (Vessa, Tobin, Cassius, Orla, Ilse, Marek, Rhosk) | 1,122 · 1,327 · 1,081 · 0,945 · 0,819 · 0,816 · 1,256 | 1,140 · 1,367 · 1,122 · 0,958 · 0,904 · 0,843 · 1,281 | 1,047 · 1,182 · 1,039 · 0,824 · 0,808 · 0,723 · 1,112 |
| tableau / finale | ×1,515 / ×1,88 | ×1,642 / ×1,969 | ×1,623 / ×2,281 |
| titres : planner / référence / curieux | 29 / 28 / 49 % | 22 / 30 / 17 % | 25 / 21 / 47 % |
| durées du planner : poule / tableau / finale | 70 / 138 / 152 s | 108 / 213 / 227 s | 81 / 180 / 210 s |
| jour 2 gagné par le planner | 76 % | 69 % | 100 % |

- **La course se refait près de celle d'aujourd'hui** : les facteurs de la poule montent de 1 à 16 % (Ilse +1 %, Marek +13 à +17 %), le tableau change de −7 à +1 %, la finale baisse de 14 à 18 %. Rien de démesuré : le critère de refit (« refit des facteurs ») est tenu.
- **Les durées départagent les deux réglages** : à prix 1 / 2 / 3 les duels sont trop courts (poule 1 min 10 pour 1 min 21 demandée, finale 2 min 32 pour 3 à 4 minutes : ✗) ; **à prix 2 / 3 / 4 elles tombent dans le cadre** (poule 1 min 48, tableau 3 min 33, finale 3 min 47 : ✓), plus longues qu'aujourd'hui.
- **Les titres** : le planner à 22 % à prix 2 / 3 / 4 (25 ± 3 : ✓) et 29 % à prix 1 / 2 / 3 (✗ d'un point) ; **la référence est à 28 et 30 % (21 ± 3 : ✗ aux deux)**, elle dépasse le planner alors qu'elle lui est inférieure aujourd'hui (21 contre 25 %) ; **le joueur curieux s'effondre à prix 2 / 3 / 4 (17 % contre 47 % aujourd'hui, 49 % à prix 1 / 2 / 3)** : à examiner (U-67).
- **Le jour 2 n'est pas à 95 %** (76 % et 69 % au lieu de 100 % aujourd'hui) : le « fit de la poule » rejoue la banque des combats du jour 2 par un duel direct, et ce rejeu surestime les parties entières (60 combats du jour 2, graines 101 à 160, facteurs du premier réglage : **90 % gagnés au rejeu, 80 % dans les parties, sur les mêmes combats** : `tools/auto-pa/probe-pool.mjs`) ; cause non trouvée (U-68), à reprendre quand la course sera fixée à L4.

### 16.8 Où en sont les essais

| Essai | Résultat |
|---|---|
| T1 le fond | V0 ; la main à l'heure +23 / +20 points (j6 / j10) sur le plan ; le critère sur les dégâts chargés (−25 %) **raté** (−9 %) : la valeur est dans les ouvertures ; critère de titres de titres : +5 (planner) / +10 (référence) pour la main à l'heure, la tardive −2 / −3 : mi-tenu, mi-raté ; le jour 2 est gagné à 86 % seulement (la course non refaite) |
| T2 le plancher | ✓ avec les temps morts réels ; le catalogue supposé en avait 3 sous le contrat |
| T3 AC-12 par PA | **raté** : trois compétences à plus du double (Coup au poignet, Feinte, Concussion), quatre sous la moitié (U-62) |
| T4 le rythme | ✓ sur le nombre de compétences, d'ultimes, de coups et de temps à 0 PA ; **raté** sur les PA perdus (29 %) et la poule (1 min 09) à plafond 4 et prix 1 / 2 / 3 ; ✓ à plafond 4, 5 ou 6 avec les prix 2 / 3 / 4 |
| T5 la cadence des rivaux | ✓ garder ×1 |
| T6 la fenêtre | ✓ 0,4 s |
| T7 les kits d'ultimes | **raté** : le plafond ne tient pas les ultimes (C3 démentie) |
| T8 la parité des rivaux | ✓ à prix 2 / 3 / 4 (cinq sur sept à ±15 %) ; ✗ à prix 1 / 2 / 3 |
| T9 la course | refit fait (§ 16.7) : à prix 2 / 3 / 4 durées 1 min 48 / 3 min 33 / 3 min 47 ✓, planner 22 % ✓, référence 30 % ✗, curieux 17 % ✗ ; à prix 1 / 2 / 3 duels trop courts (1 min 10 / 2 min 18 / 2 min 32) ✗, planner 29 % |
| T10 la main et le plan | lu avec T1 |
| T11 la lisibilité, T12 la latence | **non mesurables sans écran** : après L2 et L5 |
| T13 le compte des combats | partiel : duels du tournoi et défis ; le reste dans un navigateur |
| T14 le critique | ✓ poids neutre, durée, plafond ; **raté** sur la blessure (3 à 5 % contre 17 à 19 %) |

### 16.9 Ce que le banc met à la décision de l'opérateur (la fiche 3)

**Lue le 15/12/2026 : ses réponses sont au § 17.** **La fiche 3 est publiée** : https://claude.ai/artifact/H1QwTPu4GWgpEBic5SDrk6 (`briefs/fiche-combat-consolide-3.html`), cartes BN-1 à BN-8 (les sept décisions ci-dessous dans l'ordre BN-1 charge, BN-2 plafond et prix, BN-3 revenu par arme, BN-4 blessure, BN-5 limite d'ultimes, BN-6 prix des compétences, BN-7 rivaux, et BN-8 la suite).

Quatre décisions changent une règle déjà décidée (elles se citent mot pour mot comme A3 quand il y répond) ; les autres ajustent des nombres.

1. **(U-60) La charge de l'attaque simple en secondes de la barre.** Recommandation : **1,25 s réelles à Vivacité 10** (2,3 fois plus vite qu'aujourd'hui, 2,92 s) ; à confirmer : lit-il « 1-1.5s » sur la barre du duel, ou comme le 2,16 s que ce document lui donnait ? Alternative : le même rapport que 2,16 → 1,25 (×0,58), soit environ 1,7 s réelles.
2. **(U-63 ; A1, A3 de la fiche 2) Le plafond et les prix.** Recommandation : **plafond 4 (A1 gardé), prix 2 / 3 / 4 (A3 révisé : 2 PA une technique, 3 PA une technique longue ou une super, 4 PA un ultime ; la garde 1 PA et l'esquive 2 PA restent)** : 8 % des PA perdus, 6,4 compétences et 0,8 ultime par minute (le rythme d'aujourd'hui), la poule à 1 min 29, les rivaux à parité ; contre-partie : un appui par minute à l'heure, et le joueur curieux tombe à 17 % de titres après le refit (47 % aujourd'hui : U-67). **Le refit (T9) donne à ces prix des durées dans le cadre** (poule 1 min 48, tableau 3 min 33, finale 3 min 47) ; à prix 1 / 2 / 3 les duels sont trop courts (1 min 10 / 2 min 18 / 2 min 32). Alternatives : plafond 6 et prix 2 / 3 / 4 (aucun PA perdu, la poule à 1 min 21, un appui par minute) ; ou plafond 5 et prix 1 / 2 / 3 (aucun PA perdu, 8,3 compétences par minute au jour 6 : 30 % de plus qu'aujourd'hui, la poule à 1 min 05).
3. **(U-61 ; V2B1-1) La blessure.** Recommandation : **un K.O. par un ultime blesse** (+8 à +13 % de blessures par partie, dans le ±30 %) ; le critique ne blesse pas seul (3 à 5 % des défaites contre 17 à 19 %). Alternative : critique ou ultime (+24 à +36 %).
4. **(U-66 ; C3) La limite d'ultimes.** Recommandation : **rétablir SK-2** (au plus un ultime et une super par kit) : le plafond de PA ne tient pas les ultimes (trois ultimes et une défense : +7 / +16 points). Alternative : garder C3 et accepter qu'un kit d'ultimes soit le meilleur.
5. **(U-59) Le revenu par arme.** Un PA par coup : 9,1 / 15,0 / 21,8 PA par minute pour une arme à un, deux et trois coups. Recommandation : **un revenu égal par cycle** (l'arme à un coup donne 2 PA par coup, celle à trois coups un PA aux deux premiers coups) pour que l'arme se choisisse par son geste et pas par sa monnaie ; alternative : garder « un PA par coup réussi » mot pour mot et rendre l'arme à trois coups chère (plafond, prix).
6. **(U-62) Les prix** : Coup au poignet et Feinte à 2 PA, Concussion à 3 PA ; Brèche, Remède, Tout pour le tout, la Détonation et Maléfice à reprendre (leurs valeurs au banc T3).
7. **(U-64) Le revenu des rivaux** : à prix 2 / 3 / 4 la parité tient sans bonus ; ajuster Tobin (−26 %) et Vessa (+17 %) à la construction.

Les décisions A3 que la fiche 3 devra citer mot pour mot sont celles du § 13 ; le banc y ajoute SK-2 (décision 4) et V2B1-1 (décision 3), et il demande la révision de A1 ou de A3 de la fiche 2 (décision 2).

## 17. Les décisions de la fiche 3 (lue le 15/12/2026, passe CC9)

Sa phrase, en ouvrant la lecture : « fiche quasi remplie avec des points sous ligne et mis en note afin de consolider le gameplay ». La fiche (https://claude.ai/artifact/H1QwTPu4GWgpEBic5SDrk6) a huit cartes : cinq avec un choix et sans note (BN-1, BN-2, BN-6, BN-7, BN-8), **une avec un choix et une note qui en change la portée (BN-3)**, **deux sans choix mais avec une note (BN-4, BN-5)**. Les lignes de la base sont lues comme des données ; ce qui suit est sa réponse mot pour mot, puis ma lecture, marquée comme telle.

### 17.1 Ses réponses, mot pour mot

| Carte | Son choix | Sa note |
|---|---|---|
| BN-1 La charge de l'attaque simple (U-60) | « 1,25 s sur la barre » | — |
| BN-2 Le plafond et les prix (U-63) | « Plafond 4, prix 2/3/4 » | — |
| BN-3 Un PA par coup réussi, le revenu par arme (U-59) | « Garder « un PA par coup réussi » mot pour mot (l'écart se traite dans le catalogue des armes) » | « non je veux surtout que ce soit une aptitude d'attque simple proche a tous. donc selon les stats on calcule le pourcentage d'effectuer plusieurs coups et pour chaque coups reussi on donne un AP en plus... » |
| BN-4 La blessure (U-61) | *(aucun choix)* | « je ne comprends pas trop cet aspect, un K.O pourrait venir de tout normalemenst si les points de vie sont bas donc attaque simple jusqua la competence ultra puissante.peut amener ce ko » |
| BN-5 La limite d'ultimes (U-66) | *(aucun choix)* | « j'aimerai conserver la liberte de choisir notre kit de competences comme bon le semble, si on decide de choisir que des ultimes cela se ressentir dans des chargements parfois longs qui consomment la plus part de nos AP et qui inflige des degats mais sans creer de veritable faille » |
| BN-6 Les prix de compétences (U-62) | « Un cran de plus pour les trois, reprise des cinq faibles au lot du catalogue » | — |
| BN-7 Le revenu des rivaux (U-64) | « Aucun bonus ni malus ; ajuster Tobin et Vessa à la construction » | — |
| BN-8 La suite | « Refaire le banc avec mes choix, puis la fiche de réception, puis le lot L1 » | — |

### 17.2 Ce qui est décidé (A3 : citées mot pour mot)

- **BN-1 (U-60)** : « 1,25 s sur la barre ». La charge de l'attaque simple est de 1,25 s lues sur la barre du duel à Vivacité 10 (2,3 fois plus vite que les 2,92 s d'aujourd'hui), le poids de chaque coup ramené à sa valeur par seconde (§ 4.2 ter, § 16.1).
- **BN-2 (U-63)** : « Plafond 4, prix 2/3/4 ». **A1 est gardée** (plafond 4, départ 1 PA) ; **l'A3 de la fiche 2 (prix 1, 2 et 3) est révisée** : une technique 2 PA, une technique longue ou une super 3 PA, un ultime 4 PA ; la garde 1 PA et l'esquive 2 PA ne bougent pas (§ 16.2, § 16.7).
- **BN-3 (U-59)** : « Garder « un PA par coup réussi » mot pour mot ». La règle de la passe CC3 est gardée ; sa note retire le nombre de coups à l'arme (§ 17.3).
- **BN-6 (U-62)** : « Un cran de plus pour les trois, reprise des cinq faibles au lot du catalogue ». Coup au poignet, Feinte et Concussion montent d'un palier de prix (aux prix 2 / 3 / 4 : 3, 3 et 4 PA), Brèche, Remède, Tout pour le tout, la Détonation et Maléfice sont repris au lot du catalogue.
- **BN-7 (U-64)** : « Aucun bonus ni malus ; ajuster Tobin et Vessa à la construction ».
- **BN-8** : « Refaire le banc avec mes choix, puis la fiche de réception, puis le lot L1 ». C'est l'autorisation de refaire les essais (§ 17.4) ; elle ne lance aucun lot de construction avant la fiche de réception.

### 17.3 Ce que ses notes demandent (lecture : à confirmer sur la fiche de réception)

**BN-3, un seul geste pour tous, tiré des statistiques.** Lecture : le nombre de coups d'une attaque simple n'est plus une donnée de l'arme (la lame importée 2, le sabre 3, les rivaux 3 ou 4, § 4 « Équipement ») mais **une aptitude de l'attaque simple, la même pour tout combattant** : à chaque attaque simple, le premier coup est acquis, et les **statistiques du combattant donnent la chance d'enchaîner un coup de plus** (puis un troisième) ; **chaque coup réussi rapporte 1 PA** (« un PA par coup réussi » mot pour mot). L'arme garde ses dégâts, son rythme et ses effets, mais plus son nombre de coups, ce qui ferme l'écart de revenu mesuré (9,1 / 15,0 / 21,8 PA par minute pour 1, 2 et 3 coups, § 16.2). **Pas encore décidé** : quelle statistique (je propose la Vivacité, celle du critique, § 4.4 : même place, même échelle), le plafond de coups (3, comme le sabre), la chance par point. Proposition mesurée à L0 : chance d'un coup de plus = 6 % par point de Vivacité (60 % à Vivacité 10, le chiffre qui donne en moyenne 1,96 coup, comme la lame importée d'aujourd'hui), le poids du coup divisé par le nombre moyen de coups pour que la valeur d'une attaque reste celle d'aujourd'hui (comme le critique, § 4.4). Le mot « proche à tous » de sa note est lu « propre à tous » (commun à tous).

**BN-4, la blessure : non tranchée, à reformuler.** Sa note : un K.O. peut venir de tout quand la vie est basse, de l'attaque simple à la compétence la plus forte. Lecture : la question posée (quel coup blesse) lui paraît artificielle ; elle ne lui dit rien du *pourquoi* d'une blessure. **Rien ne change** : V2B1-1 (« K.O. par un coup puissant ») reste la règle du jeu d'aujourd'hui, et la ligne « un K.O. par un coup critique blesse » du § 4.4 reste une proposition non adoptée (U-50, U-61 ouvertes). La carte est reformulée pour la fiche de réception avec ce que chaque règle coûte en blessures par partie (par exemple : toute défaite d'un combat du tournoi blesse, ou une défaite sur un coup qui ôte plus d'une part de la vie).

**BN-5, la limite d'ultimes : la liberté du kit est gardée, le prix doit se sentir dans le duel.** Sa note : il veut garder la liberté de choisir son kit comme il l'entend ; un kit d'ultimes seuls doit « se ressentir » : des chargements parfois longs qui consomment la plupart des PA et qui infligent des dégâts **sans créer de véritable faille**. Lecture : **SK-2 n'est pas rétablie** (aucune limite par kit) ; l'ultime est un coup qui **profite** d'une faille, il n'en **crée** pas, et un kit sans technique qui ouvre doit lancer ses ultimes sans faille, donc plus faibles. L'essai T7 (§ 16.6) a montré que ce n'est pas le cas aujourd'hui : un ultime lancé hors faille garde son plein effet (SK-6 : « un ultime à pleine puissance au moins »), donc trois ultimes et une défense battent le kit de départ de 7 à 16 points. Ce que la construction doit donc mesurer, **sans toucher à une décision déjà prise** : combien perd un ultime lancé hors faille si sa valeur hors faille baisse (SK-6 serait alors à rouvrir : sa décision, pas la mienne), et si un prix de 4 PA et une charge longue suffisent à eux seuls.

### 17.4 La suite (BN-8) : ce que l'essai refait

Aux réglages décidés (charge 1,25 s, plafond 4, prix 2 / 3 / 4, trois compétences montées d'un cran, aucun bonus de rival) : **E1** le rythme (T4) avec l'enchaînement tiré des statistiques en place du nombre de coups de l'arme ; **E2** les kits d'ultimes (T7) avec les prix des compétences montés, puis avec un ultime hors faille plus faible (candidat) ; **E3** ce que chaque règle de blessure coûte (les nombres de défaites et de blessures du jeu et de l'essai) ; **E4** la course refaite (T9) et les durées ; **E5** la parité des rivaux (T8). Les résultats vont dans ce paragraphe et sur la fiche courte de réception.

### 17.5 Ce que l'essai refait a mesuré (passe CC9, aux réglages décidés)

Réglages : charge 1,25 s, plafond 4, départ 1 PA, prix 2 / 3 / 4 (garde 1, esquive 2), Coup au poignet et Feinte à 3 PA, Concussion à 4 PA (BN-6), critique 1,5 % par point × 2,5 à poids neutre, aucun bonus de rival (BN-7). Le banc gagne trois commandes (`chain`, `kits`, `ko2`) et deux réglages (`chainPerViv=`, `--priceid=`) ; `identity` (560 duels, 0 différent) et `check` (quinze réglages dont la chaîne : jamais un PA sous un prix payé, les PA gagnés égaux aux coups réussis) passent. Brut : `node tools/auto-pa/bench.mjs chain --days=4,6,10 --seeds=1..40`, `kits --seeds=1..40 [--lo=] [--charge=] [--hand=]`, `ko2 --seeds=1..60`, `t8`, `t9`.

**E1, la chaîne tirée de la Vivacité** (40 graines × sept rivaux, plan, sans réaction ; chance d'un coup de plus à chaque étape = k × Vivacité, au plus trois coups ; le poids du coup divisé par le nombre moyen de coups) :

| Réglage | Compétences / min (j6) | PA gagnés / min (j6) | PA perdus (j6) | Durée j4 / j6 / j10 | Victoires j4 / j6 / j10 |
|---|---|---|---|---|---|
| Le jeu d'aujourd'hui | 6,4 | — | — | 1:30 / 2:42 / 2:44 | 100 / 42 / 9 |
| Lame importée, 2 coups fixes | 6,4 | 16,6 | 8 % | 1:29 / 2:25 / 2:49 | 96 / 34 / 16 |
| Une arme à 1 coup | 4,9 | 11,5 | 0 % | 2:06 / 3:41 / 4:34 | 88 / 55 / 24 |
| Chaîne 4 % par point (1,56 coup à Vivacité 10) | 5,5 | 14,9 | 12 % | 1:54 / 3:05 / 3:37 | 90 / 37 / 14 |
| Chaîne 5 % (1,75 coup) | 5,5 | 15,4 | 14 % | 1:51 / 3:01 / 3:33 | 93 / 36 / 8 |
| **Chaîne 6 % (1,96 coup : la lame d'aujourd'hui)** | **5,6** | **16,3** | **17 %** | 1:50 / 2:57 / 3:18 | 92 / 33 / 6 |
| Chaîne 7 % (2,2 coups) | 5,7 | 16,9 | 19 % | 1:48 / 2:54 / 3:10 | 92 / 29 / 5 |
| Chaîne 6 %, sabre du duelliste | 7,2 | 21,0 | 19 % | 1:27 / 2:25 / 3:04 | 94 / 54 / 25 |
| Chaîne 6 %, épée d'entraînement | 5,9 | 17,0 | 16 % | 1:59 / 2:59 / 3:12 | 89 / 21 / 6 |

Lectures. **(1)** À 6 % la chaîne rapporte **autant que la lame d'aujourd'hui** (16,3 contre 16,6 PA par minute) et **les rivaux en gagnent autant que Ren** (16,5 PA par minute au jour 6 : la parité de D1 tient, ils enchaînent selon leur Vivacité). **(2)** L'écart entre armes tombe de **2,4 fois** (9,1 / 15,0 / 21,8) à **1,29 fois** (16,3 / 17,0 / 21,0) ; ce qui reste est le sabre (+2 Vivacité, un rythme plus court) : **la Vivacité fait désormais trois choses** (la vitesse de charge, la chance de critique à 1,5 % le point, la chaîne à 6 % le point) et le sabre gagne 54 % des duels du jour 6 contre 33 % pour la lame : le catalogue d'armes (le test d'AC-12, EQ-2) est à rééquilibrer à la construction ; si la Vivacité pèse trop, c'est le point à rouvrir (une autre statistique, ou la chance rapportée à la Vivacité de l'adversaire). **(3)** **Le tirage coûte** : les PA arrivent par paquets et le plafond de 4 en perd 17 % contre 8 % pour deux coups fixes, d'où 5,6 compétences par minute contre 6,4 (−12 %) à revenu égal ; A1 (plafond 4) est décidé et n'est pas rouvert, mais c'est le prix de la chaîne et c'est dit. **(4)** Les durées s'allongent de 15 à 35 secondes (la course n'est pas refaite, voir E4).

**E2, les kits d'ultimes** (BN-5 ; main à l'heure : la parade ouvre une faille de 6 s ; 40 graines × sept rivaux ; victoires jours 6 / 10) :

| Kit | Main à l'heure | Marge sur le kit de départ | Sans main (le plan seul) | Marge |
|---|---|---|---|---|
| Départ (1 ultime) | 51 / 27 | — | 32 / 10 | — |
| 4 ultimes | 65 / 38 | +14 / +11 | 28 / 6 | −4 / −4 |
| 3 ultimes + une défense | 67 / 46 | +16 / +19 | 40 / 17 | +8 / +7 |
| 2 ultimes + 2 techniques | 61 / 42 | +10 / +15 | 44 / 22 | +12 / +12 |

Lectures. **(1)** **Sa note se vérifie sans la main** : un kit de quatre ultimes, sans rien qui ouvre une faille, perd contre le kit de départ (28 contre 32 %, 6 contre 10 %) : il lance 1,3 à 1,4 ultime par minute, perd 76 à 78 % de ses PA (ce ne sont pas les PA qui le limitent, ce sont les failles) et ne frappe pas plus fort hors faille. **(2)** **Avec la main, c'est l'inverse** : la parade, la Feinte et la rupture créent les failles et le kit d'ultimes y frappe à plein : +14 / +11 points (quatre ultimes), +16 / +19 (trois et une défense). Le coût que sa note décrit n'existe pas pour un joueur qui ouvre lui-même. **(3)** **Un ultime hors faille plus faible n'y change rien** : l'exploit hors faille × 0,8, × 0,6 ou × 0,4 (SK-6 : × 1) bouge les victoires de deux points au plus, car l'ultime est lancé en faille presque à chaque fois ; SK-6 n'a donc pas à être rouverte pour cela. **(4)** **Ce qui coûte, c'est la charge** : en faisant charger les exploits et le coup de grâce comme une compétence ordinaire (× 1,0 au lieu de × 0,6 : « des chargements parfois longs »), à la main à l'heure : départ 48 / 23 (−3 / −4 points), quatre ultimes 52 / 24 (+4 / +1), trois et une défense 51 / 31 (+3 / +8), deux et deux 51 / 37 (+3 / +14) : **toutes les marges retombent entre +1 et +14 points**, sans rien limiter, la liberté du kit intacte. À × 1,4, tous les kits perdent (départ 45 / 22, quatre ultimes 36 / 12 : trop). C'est un candidat qui change un nombre décidé (la charge des exploits : BE1, NC-3) : il revient à lui, avec cette mesure, sur la fiche de réception.

**E3, la blessure** (BN-4 ; 60 graines × sept rivaux, soit 420 duels par jour ; combien de duels blesseraient selon la règle) :

| Jour | Défaites de Ren (plan / main à l'heure) | Si toute défaite blesse | Si un K.O. par un ultime blesse | Si un K.O. par un critique blesse | Ultime ou critique | Aujourd'hui (attaque puissante) |
|---|---|---|---|---|---|---|
| 2 | 54 / 29 | 54 / 29 | 0 / 0 | 3 / 2 | 3 / 2 | 1 |
| 4 | 57 / 33 | 57 / 33 | 1 / 1 | 6 / 0 | 7 / 1 | 2 |
| 6 | 288 / 203 | 288 / 203 | 44 / 35 | 11 / 10 | 55 / 45 | 46 (11 % des duels) |
| 10 | 377 / 308 | 377 / 308 | 61 / 53 | 20 / 18 | 81 / 71 | 65 (15 % des duels) |

Lecture. **« Un K.O. peut venir de tout » est vrai** (une compétence 45 à 51 % des défaites, un ultime 19 %, une super 10 à 18 %, l'attaque simple 14 à 16 %), mais **si toute défaite blessait, les blessures seraient 6 fois celles d'aujourd'hui** (288 contre 46 au jour 6, 377 contre 65 au jour 10 : sept duels sur dix, puis neuf sur dix, pour le Ren de référence) : la règle actuelle choisit le coup qui blesse justement pour que la blessure reste rare. La question de fond à lui poser est donc **combien de défaites doivent blesser** (aujourd'hui environ une sur six), puis quelle règle donne ce nombre : le coup qui finit (ultime : 10 % et 15 % des duels, soit le niveau d'aujourd'hui), la part de vie ôtée par le dernier coup, ou une chance par défaite. Rien n'est changé en attendant ; V2B1-1 reste la règle.

**E4, la course refaite** (T9 : la chaîne à 6 %, plafond 4, prix 2 / 3 / 4, les trois compétences d'un cran de plus ; le planner à 50 % au tableau et en finale, les normes de la poule à 95 % le jour 2 ; graines de réglage 1 à 100 et 301 à 400, tenues à part 101 à 300). **Facteurs trouvés (jamais écrits dans `src/`)** : normes de la poule Vessa 1,051, Tobin 1,533, Cassius 1,152, Orla 0,981, Ilse 0,900, Marek 0,851, Rhosk 1,319, pente de la poule 1 / 1,075 / 1,15, tableau × 1,476, finale × 1,821 (aujourd'hui : 1,047 / 1,182 / 1,039 / 0,824 / 0,808 / 0,723 / 1,112, × 1,623, × 2,281). Sur les graines tenues à part :

| Joueur | Titres (aujourd'hui) | Jour 2 gagné | Poule / tableau / finale |
|---|---|---|---|
| Planner | **29 %** (25 ± 3 : un point au-dessus) | 75 % | **2:07 / 3:50 / 3:59** (aujourd'hui 1:21 / 3:00 / 3:30) |
| Référence | **28 %** (21 : au-dessus) | 75 % | 2:09 / 4:01 / 4:11 |
| Curieux | **30 %** (47 : très en dessous) | 52 % | 1:56 / 3:35 / 3:15 |

Lectures. **(1)** **Les durées entrent dans le cadre de 2 à 5 minutes** (« un combat basique dure en 2 et 5 min », DB5) : la poule à 2:07, le tableau à 3:50, la finale à 3:59. **(2)** La référence passe encore devant le planner (28 contre 21 % aujourd'hui) et le joueur curieux, qui défie et vole, perd 17 points de titres (U-67, ouverte) mais moins qu'à prix 2 / 3 / 4 sans chaîne (17 %). **(3)** Le jour 2 est gagné à 75 % (100 % aujourd'hui) : le défaut du calage de la poule déjà noté (U-68, § 16.7) ; la course se refait pour de bon à L4.

**E5, la parité des rivaux** (T8, jour 6, 60 graines : les grosses actions par minute, compétences et attaques puissantes d'aujourd'hui ; aujourd'hui 5,8 en moyenne, le banc 5,3, −9 %) : Vessa **+21 %** (9,6 contre 8,0), Cassius −10 %, Ilse −11 %, Marek +2 %, Orla −2 %, Rhosk **−27 %** (3,8 contre 5,1), Tobin **−37 %** (4,3 contre 6,8) : **quatre rivaux sur sept à ±15 %** (cinq sans la chaîne). Rhosk (Vivacité 5) et Tobin (6) ont la Vivacité la plus basse, Vessa (10) la plus haute : la chaîne, qui suit la Vivacité, prive les deux premiers de PA et en donne à la troisième. Conformément à BN-7 (« Aucun bonus ni malus ; ajuster Tobin et Vessa à la construction ») ils sont ajustés à L4 par leur taux de réaction et leur kit, pas par un revenu de PA ; **Rhosk s'ajoute à Tobin et Vessa**.

**E6, le plafond sous la chaîne** (40 graines, jours 4 / 6 / 10, plafond 5 au lieu de 4, chaîne 6 %) : PA perdus 15 / 14 / 15 % (17 % au plafond 4, 5 % pour deux coups fixes au plafond 5), compétences par minute 5,6 / 5,6 / 6,0 **inchangées** : **le plafond 5 ne rend rien**. Le coût de la chaîne (−12 % de compétences par minute) vient des paquets de PA, pas du plafond ; A1 reste tel que décidé.

**Ce que ces essais laissent à sa décision (fiche de réception)** : la chaîne (statistique, chance par point : ses réserves E1) ; la règle de blessure (E3) ; le prix d'un kit d'ultimes (E2 : la charge des exploits × 1,0) ; le lancement du lot L1.

### 17.6 La fiche 4, la réception (publiée le 15/12/2026)

https://claude.ai/artifact/RpHomgcGwyCK6jXUGNgNuT (`briefs/fiche-combat-consolide-4.html`, la base `decisions` vide à la publication) : cinq cartes. **RC-1** (sa note sur BN-3) la statistique et la chance de la chaîne (recommandé : Vivacité, 6 % par point, au plus trois coups ; autres : 5 %, l'Attaque ou l'Endurance, le nombre de coups de l'arme) ; **RC-2** (sa note sur BN-4) combien de défaites blessent et lesquelles (recommandé : un K.O. par un ultime ; autres : ultime ou critique, une défaite sur six quel que soit le coup, toute défaite avec une blessure plus légère à concevoir) ; **RC-3** (sa note sur BN-5) le prix d'un kit d'ultimes (recommandé : les exploits et le coup de grâce chargent comme une compétence ordinaire, × 1,0 ; autres : ne rien changer, rétablir SK-2) ; **RC-4** la réception des essais E4 à E6 ; **RC-5** le lancement du lot L1. À sa réponse : relire la collection, consigner mot pour mot ce qui change une règle (le nombre de coups, V2B1-1, la charge des exploits ou SK-2), puis seulement construire L1 sur la branche.

### 17.7 La fiche 4 lue (15/12/2026) : ses réponses

Sa phrase : « fiche remplie. il reste encore quelque point a finaliser ». Cinq cartes (https://claude.ai/artifact/RpHomgcGwyCK6jXUGNgNuT) : trois décidées, une non tranchée avec une question, une remise.

| Carte | Son choix | Sa note |
|---|---|---|
| RC-1 La chaîne de coups | « Vivacité, 6 % par point, au plus trois coups » | — |
| RC-2 La blessure | « Un K.O. par un ultime blesse » | — |
| RC-3 Le prix d'un kit d'ultimes | « Autre prix (je précise en note) » | « je ne comprends pas totalement ton point qu'entends tu par charge comme une competence ordinaire ? » |
| RC-4 La réception des essais | « Reçu » | — |
| RC-5 Le lot L1 | « Pas encore : je relis d'abord (je précise en note) » | *(vide)* |

**Décidé (A3, citées mot pour mot).**
- **RC-1** : « Vivacité, 6 % par point, au plus trois coups ». Règle : à chaque attaque simple le premier coup est acquis ; chaque coup de plus a une chance de 6 % × la Vivacité du combattant (au plus 90 %), jusqu'à trois coups ; **le nombre de coups n'est plus une donnée de l'arme** (§ 4 « Équipement », § 8.3 à réécrire à L1) ; chaque coup qui touche rapporte 1 PA ; le poids de chaque coup est divisé par le nombre moyen de coups pour que la valeur d'une attaque reste celle d'aujourd'hui (§ 4.4) ; la même règle pour Ren et les rivaux. **Ferme U-59.** Restent à la construction : le sabre (+23 à +29 % de PA) et le catalogue d'armes à rééquilibrer ; le coût de 12 % de compétences par minute (§ 17.5, E1).
- **RC-2** : « Un K.O. par un ultime blesse ». **Remplace V2B1-1** (« K.O. par un coup puissant », l'attaque puissante étant retirée) : la fréquence est celle d'aujourd'hui (10 % et 15 % des duels du Ren de référence aux jours 6 et 10) ; **le critique ne blesse pas seul** (la ligne du § 4.4 « un K.O. par un coup critique blesse » est retirée). **Ferme U-50 et U-61.**
- **RC-4** : « Reçu ». Les mesures E4 à E6 sont reçues ; les facteurs de course, des rivaux, des armes et du catalogue se refont à la construction (L3, L4).

**Non tranché : RC-3.** Sa question est légitime : mon texte disait « charger comme une compétence ordinaire », ce qui laisse croire à un temps de compétence ordinaire (3,2 à 4,6 s à Vivacité 10). **Ce que le candidat faisait réellement** : retirer la remise de 40 % que les exploits et le coup de grâce ont sur leur charge (`AUTO_BRUTE.roleCharge`, × 0,6, BE1) : l'Estoc et le Coup de grâce passeraient de 5,0 s à **8,3 s** sur la barre (comme le Dernier rempart), soit 1,67 fois plus long, **plus long que n'importe quelle compétence ordinaire**. Mesuré au banc (main à l'heure ; victoires aux jours 6 / 10 ; marge sur le kit de départ) :

| Charge de l'Estoc et du Coup de grâce | Kit de départ | 4 ultimes | 3 ultimes + une défense | 2 ultimes + 2 techniques |
|---|---|---|---|---|
| 5,0 s (aujourd'hui, × 0,6) | 51 / 27 | 65 / 38 (+14 / +11) | 67 / 46 (+16 / +19) | 61 / 42 (+10 / +15) |
| 6,6 s (× 0,8) | 49 / 25 | 60 / 35 (+11 / +10) | 60 / 34 (+11 / +9) | 60 / 35 (+11 / +10) |
| 8,3 s (× 1,0, le candidat) | 48 / 23 | 52 / 24 (+4 / +1) | 51 / 31 (+3 / +8) | 51 / 37 (+3 / +14) |
| 11,6 s (× 1,4) | 45 / 22 | 36 / 12 (−9 / −10) | 39 / 19 (−6 / −3) | 42 / 28 (−3 / +6) |

Pour comparaison, à Vivacité 10 : une compétence ordinaire charge 3,2 à 4,6 s, une super 4,2 à 7,1 s, le Dernier rempart 8,3 s (inchangé, sa charge est la sienne), l'attaque simple 1,25 s. La carte est reposée (§ 17.8).

**Remise : RC-5.** « Pas encore : je relis d'abord », sans note : L1 n'est pas lancé ; rien n'est construit.

### 17.8 Les points encore à finaliser (état au 15/12/2026, avant la fiche 5 : la liste d'après est au § 17.11)

1. ~~**RC-3** : le prix d'un kit d'ultimes~~ **tranchée le 15/12/2026** (§ 17.9).
2. **RC-5** : le lancement de L1, quand il aura relu.
3. **Les propositions encore à confirmer** (registre § 14, état « P » ou « P / T », quinze et trois ; portées sur la fiche 5, § 17.10, le 15/12/2026) : U-09 équipement et PA, U-17 empilement des états, U-18 attaque qui ne s'esquive pas, U-20 réaction en enchaînement, U-21 réaction étourdi ou figé, U-22 appui trop tôt, U-33 anti-spam, U-36 assistance à la réaction, U-44 garde-parade contre une attaque qui ne se pare pas, U-45 la compétence Garde de riposte, U-47 le réglage de plan du joueur, U-54 la boucle par défaut, U-55 le contrat technique, U-57 les autres systèmes touchés, U-52 le critique, U-53 les compétences qui lisaient les pauses, U-56 le profil des rivaux.
4. **À mesurer à la construction** : U-65 le compte des combats à la main, U-67 le joueur curieux (30 % de titres, 47 % aujourd'hui), U-68 le calage de la poule, la lisibilité (T11) et la latence (T12).

### 17.9 RC-3 tranchée (15/12/2026) : l'ultime garde sa charge d'aujourd'hui

Question reposée dans la conversation, en secondes de la barre (une compétence ordinaire charge 3,2 à 4,6 s, une super 4,2 à 7,1 s ; l'Estoc et le Coup de grâce 5,0 s aujourd'hui, 6,6 s à × 0,8, 8,3 s à × 1,0 comme le Dernier rempart ; ou rétablir SK-2, un ultime et une super au plus par kit). **Sa réponse, mot pour mot : « 5,0 s, comme aujourd'hui ».**

**Décidé.** Les exploits et le coup de grâce **gardent leur remise de 40 % sur la charge** (`AUTO_BRUTE.roleCharge` × 0,6, BE1) : l'Estoc et le Coup de grâce chargent 5,0 s à Vivacité 10, le Dernier rempart 8,3 s, rien ne change. **Aucune limite par kit** (SK-2 reste remplacée, § 13) et aucun coût de charge de plus : le prix d'un ultime est ses 4 PA (§ 4) et sa faille à ouvrir (SK-6, l'ultime ×2 dans une faille, ×1 hors d'une faille). **Ferme U-66** (la limite d'ultimes) et la carte RC-3.

**Ce que cela donne, mesuré (§ 17.7, main à l'heure ; victoires aux jours 6 / 10 ; marge sur le kit de départ 51 / 27)** : quatre ultimes 65 / 38 (+14 / +11), trois ultimes et une défense 67 / 46 (+16 / +19), deux ultimes et deux techniques 61 / 42 (+10 / +15). **Avec la main du plan** (qui n'ouvre aucune faille, kit de départ 32 / 10) : quatre ultimes 28 / 6 (−4 / −4), trois ultimes et une défense 40 / 17 (+8 / +7), deux et deux 44 / 22 (+12 / +12). L'ultime récompense donc qui ouvre ses failles et punit qui ne le fait pas ; la liberté de composer son kit (sa note sur BN-5) est gardée sans limite ni coût de charge.

**À surveiller, sans le trancher à sa place** : à la main à l'heure, le kit de trois ultimes et une défense est le meilleur du jour 10 (46 % contre 27 % pour le kit de départ). Si le banc du lot L1 (T3, les kits) trouve qu'un kit domine à son prix, c'est une carte rouverte sur une fiche, jamais une retouche d'un agent. **RC-5** reste : « Pas encore : je relis d'abord » ; L1 n'est pas lancé.

### 17.10 La fiche 5 : les propositions du registre (publiée le 15/12/2026)

À la question « lesquels voulais-tu traiter en premier ? » (sa phrase : « il reste encore quelque point a finaliser »), sa réponse, mot pour mot : **« Les quinze propositions du registre (Recommended) »** (l'autre choix était de lancer L1 sans attendre).

https://claude.ai/artifact/BNzDBq67PegSN9i7htdbPC (`briefs/fiche-combat-consolide-5.html`, la base `decisions` vide à la publication) : dix-sept cartes, chacune en mots simples avec une recommandation en première option. **PQ-1** (U-20, U-22) un appui couvre toute l'attaque reçue ; **PQ-2** (U-21) aucune réaction étourdi, figé ou rompu ; **PQ-3** (U-18, U-44) les attaques qui ne s'esquivent pas ou ne se parent pas ; **PQ-4** (U-45) la Garde de riposte reste une compétence, au prix d'une technique (2 PA) ; **PQ-5** (U-33) aucune pause anti-spam ; **PQ-6** (U-36) pas d'aide à la parade dans cette version ; **PQ-7** (U-17) l'empilement des états ; **PQ-8** (U-09) l'équipement ne donne aucun PA ; **PQ-9** (U-47) plus de mode automatique pour le joueur ni d'écran de réglage du plan (change CM-07, AU-1, MS-1) ; **PQ-10** (U-52) le critique, 1,5 % par point de Vivacité et × 2,5 ; **PQ-11** (U-53) les quatre compétences qui lisaient les pauses ; **PQ-12** (U-56) le profil de réaction et la dépense de chaque rival ; **PQ-13** (U-54) la boucle du combattant ; **PQ-14** (U-55) le contrat technique ; **PQ-15** (U-57) les autres systèmes touchés ; **PQ-16** les anciennes décisions que le nouveau combat remplace (PB-1, PB-2, NK-20, SK-2, SK-5, SK-6, SY-02, V2B1-1, MA2), citées pour être confirmées ; **PQ-17** le texte proposé du § 6.1 du contrat du projet. Les réponses seront lues, consignées mot pour mot ici et au journal, et les propositions du registre fermées ; rien n'est construit.

### 17.11 La fiche 5 lue (15/12/2026) : ses réponses, mot pour mot

Sa phrase : « Fiche remplie ». Dix-sept cartes répondues, **toutes à la recommandation**, une seule note (PQ-4).

| Carte | Sa réponse | Sa note |
|---|---|---|
| PQ-1 Un appui couvre toute l'attaque reçue (U-20, U-22) | « Oui : un seul appui couvre toute l'attaque » | |
| PQ-2 Aucune réaction étourdi, figé ou rompu (U-21) | « Non : aucune réaction, l'appui est refusé sans rien coûter » | |
| PQ-3 Les attaques qui ne s'esquivent pas ou ne se parent pas (U-18, U-44) | « Oui : garder ces règles » | |
| PQ-4 La Garde de riposte (U-45) | « Oui : elle reste, au prix d'une technique » | « mais peut etre augmenter la duree afin qu'elle riposte a toutes les attaques surtout les attaques simples » |
| PQ-5 Aucune pause anti-spam (U-33) | « Aucune pause » | |
| PQ-6 Pas d'aide à la parade dans cette version (U-36) | « Pas dans cette version, à revoir à L5 » | |
| PQ-7 L'empilement des états (U-17) | « Oui » | |
| PQ-8 L'équipement ne donne aucun PA (U-09) | « Oui : aucun bonus de PA propre aux objets » | |
| PQ-9 Plus de mode automatique pour le joueur (U-47) | « Oui, retirer » | |
| PQ-10 Le critique, 1,5 % par point de Vivacité, × 2,5 (U-52) | « Oui : 1,5 % par point de Vivacité, × 2,5 » | |
| PQ-11 Les quatre compétences qui lisaient les pauses (U-53) | « Oui, comme proposé (Ralliement retiré si le banc le trouve mort) » | |
| PQ-12 Le profil de réaction de chaque rival (U-56) | « Oui : ces profils comme point de départ » | |
| PQ-13 La boucle du combattant (U-54) | « Oui, valider ce texte » | |
| PQ-14 Le contrat technique du duel (U-55) | « Oui, valider ce texte » | |
| PQ-15 Les autres systèmes touchés (U-57) | « Oui, valider ce registre » | |
| PQ-16 Les anciennes décisions remplacées | « Oui : le nouveau combat remplace toutes ces décisions » | |
| PQ-17 L'article 6.1 du contrat du projet | « Oui, amender avec ce texte » | |

**Décidé (A3, citées mot pour mot).**
- **PQ-9** : « Oui, retirer ». Plus de mode automatique pour le joueur, ni au tournoi ni hors tournoi ; la case « Laisser l'ordinateur combattre » (AU-1) et l'écran de réglage des conditions et des plans (BL2) sont retirés ; l'ordre des quatre reste ; une partie qui avait confié ses combats à l'ordinateur reprend la main. **Remplace CM-07, AU-1 et MS-1** ; sa correction du 15/12 était « oublions ca car ca perturbe le gameplay ». Ferme U-47.
- **PQ-16** : « Oui : le nouveau combat remplace toutes ces décisions » : PB-1, PB-2, NK-20, SK-2, SK-5 et SK-6 (la présentation gardée), SY-02, V2B1-1 (relue par RC-2), MA2 ; PB-3 est refaite à la construction. Ferme la table du § 13.
- **PQ-17** : « Oui, amender avec ce texte ». **Le § 6.1 du contrat du projet est amendé le jour même** (`contracts/PROJECT_MASTER_CONTRACT.md`, la note du 2026-12-15 en en-tête avec le texte d'avant, le texte du corps celui de la carte mot pour mot). Le jeu par défaut garde le duel d'avant jusqu'au lot L1 : **écart consigné au journal (Passe CC9), non résolu par un agent** (règle C3).
- **PQ-5** : « Aucune pause » : il n'y a plus de pause par compétence ni de stock d'usages (le délai de 5 × le temps de charge de chaque compétence, DB5-3, déjà remplacé par PB-1 puis par les PA) ; une compétence ne se relance pas pendant sa propre charge.

**Confirmées** (le registre passe de « P » à « F5 », § 14) : U-09 (PQ-8, avec le retrait de la remise de pause des objets, `gfx.cd`, et de la ligne « nombre de coups » de la page d'équipement : le nombre de coups vient de la Vivacité, RC-1), U-17 (PQ-7), U-18 et U-44 (PQ-3), U-20 et U-22 (PQ-1), U-21 (PQ-2), U-33 (PQ-5), U-36 (PQ-6, à rouvrir à L5 avec T11 et T12), U-45 (PQ-4), U-47 (PQ-9), U-52 (PQ-10, le critique ne blesse pas seul, RC-2), U-53 (PQ-11 : Coup au poignet, Tout pour le tout, Ralliement, Dans la foulée, le palier de prix en donnée ; le Ralliement retiré si le banc le trouve mort), U-54, U-55, U-56 (PQ-12, les taux de départ du § 9, sans bonus de revenu, BN-7), U-57 ; U-50 est fermée par RC-2 (F4).

**Sa note sur PQ-4** : « mais peut etre augmenter la duree afin qu'elle riposte a toutes les attaques surtout les attaques simples ». Lecture : la posture dure aujourd'hui 3 s et le rival envoie une attaque simple environ toutes les 2,6 s, donc la posture n'en rencontre qu'une ou deux ; il veut qu'elle dure assez pour parer plusieurs attaques, **les simples d'abord**. **Non décidée comme nombre** : une parade ouvre l'attaquant 6 s et coupe sa charge, donc une posture longue sur des attaques simples le tiendrait ouvert presque tout le temps, pour 2 PA. À mesurer au banc de L1 (T3) : la durée à 3, 5 et 8 s, et ce qu'ouvre la parade d'une attaque simple (6 s, ou moins) ; **proposée sur la fiche de lancement de L1, en secondes, jamais retouchée par un agent**.

**Points restants** : **RC-5** (le lancement de L1 : « Pas encore : je relis d'abord ») ; la durée de la Garde de riposte (sa note) ; à surveiller au banc de L1 le kit de trois ultimes et une défense (§ 17.9) ; à mesurer à la construction : U-65, U-67, U-68, T11 et T12 ; à rééquilibrer à L3 et L4 : le sabre et le catalogue d'armes, la course, Vessa, Rhosk et Tobin. **Plus aucune proposition du registre n'est ouverte.**

### 17.12 La Garde de riposte mesurée et la fiche 6, le lancement de L1 (publiée le 15/12/2026)

**Un fait corrigé d'abord** : la posture dure bien 3 s sur la barre (le banc le lit sur le vrai duel) et **ne pare aujourd'hui que les gros coups** (`a.kind !== 'light'` dans `src/combat/auto.ts`), jamais l'attaque simple. Le § 5.1 et U-45 disaient « toute attaque reçue » : c'est ce que sa note demande de rendre vrai, pas ce que le jeu fait.

**E7, la mesure de sa note sur PQ-4** (`tools/auto-pa/bench.mjs posture`, rien dans `src/` ; le plugin gagne cinq réglages du banc : la posture pare aussi l'attaque simple, ce que cette parade ouvre, un nombre de parades au plus, sa durée, son lancer dès qu'elle est prête ; identité 840 duels, 0 différent ; 40 graines × 7 rivaux, main à l'heure, prix 2 / 3 / 4, le kit de départ avec la Riposte à la place du Rempart ; **la main modélisée la lance dès qu'elle est prête, sans finesse : les chiffres comparent les durées entre elles, ils ne disent pas ce qu'un joueur fin en tirerait**). Victoires aux jours 6 / 10 :

| Posture | Victoires j6 / j10 | Lancers par duel (j6) | Parades par duel (j6) |
|---|---|---|---|
| le Rempart du kit de départ | 51 / 27 % | — | 1,5 |
| la Riposte d'aujourd'hui (3 s, gros coups seuls, lancée à l'approche d'un gros coup) | 58 / 34 % | 2,7 | 2,3 |
| 3 s, simples comprises, lancée dès qu'elle est prête | 16 / 8 % | 21,5 | 14,2 |
| 4 s, simples comprises, 2 PA | 49 / 30 % | 15,8 | 14,7 |
| 4,5 s, 2 PA | 66 / 45 % | 14,1 | 16,3 |
| 5 s, 2 PA | 74 / 60 % | 13,0 | 17,2 |
| 8 s, 2 PA | 91 / 91 % | 10,9 | 26,2 |
| 5 s, 3 PA | 53 / 30 % | 20,8 | 24,2 |
| 6 s, 3 PA | 75 / 69 % | 17,6 | 26,7 |
| 8 s, 3 PA | 90 / 87 % | 12,9 | 29,5 |
| 8 s, 4 PA | 85 / 82 % | 12,3 | 27,1 |
| 5 s, deux parades au plus, 2 PA | 66 / 47 % | 15,9 | 18,0 |
| 8 s, deux parades au plus, 3 PA | 85 / 79 % | 17,9 | 27,9 |
| 8 s, la parade d'une simple ouvre 3 s au lieu de 6 | 89 / 85 % | 12,7 | 30,6 |

**Ce que cela dit** : dès que la posture pare les attaques simples, chaque seconde de plus la rend beaucoup plus forte (de 4 s à 5 s, + 25 et + 30 points de victoires) ; à 3 s elle coûte plus de PA qu'elle n'en rend (21 lancers, 14 parades) ; limiter les parades ou raccourcir l'ouverture d'une parade de simple ne suffit pas à 8 s. À 4 s elle est au niveau du Rempart, à 4,5 s au niveau du meilleur kit d'ultimes mesuré (67 / 46). Le résumé est la carte **LP-4** de la fiche 6 ; le chiffre final se recale au lot L3 par le test « aucune compétence ne domine à son prix ».

**La fiche 6** (`briefs/fiche-combat-consolide-6.html`, https://claude.ai/artifact/29GXu6ATaCUWg1Y8dACNj2, la base `decisions` vide à la publication) : **LP-1** (RC-5) lancer L1 puis L1 bis, l'un après l'autre, avec un compte rendu à chaque lot (l'ordre complet L1, L1 bis, L2 à L6 et ce qu'il verra : presque rien à l'écran avant L2) ; **LP-2** quand fusionner (rien dans `main` avant son essai L6, ou chaque lot prouvé : entre deux lots le jeu par défaut serait à moitié refait) ; **LP-3** un essai à la main dès L2 avec une barre de PA et une barre de fenêtre minimales, sur la page d'essai de l'arène (sa latence et sa lisibilité, T11 et T12, ne se mesurent que sur un écran) ; **LP-4** la Garde de riposte : 4 s et simples comprises (recommandé), 4,5 s, 5 s et deux parades au plus, 3 s et gros coups seuls comme aujourd'hui, ou autre.

### 17.13 La fiche 6 lue (15/12/2026) : le lancement de L1, ses réponses mot pour mot

Sa phrase : « Fiche remplie ». Quatre cartes répondues (https://claude.ai/artifact/29GXu6ATaCUWg1Y8dACNj2).

| Carte | Sa réponse | Sa note |
|---|---|---|
| LP-1 Lancer L1 puis L1 bis (RC-5) | « Oui : L1 puis L1 bis, l'un après l'autre, un compte rendu à chaque lot » | |
| LP-2 Quand fusionner | « Fusionner chaque lot prouvé dans main (le jeu par défaut est à moitié refait entre deux lots) » | |
| LP-3 Un essai à la main dès L2 | « Non : attendre L5 et sa lisibilité complète » | |
| LP-4 La Garde de riposte | « 4 s, elle pare aussi les attaques simples, 2 PA (au niveau du Rempart, 49 / 30 %) » | « mais si tu juges que cette competences n'est plus necessaire car, le gameplay globale prend deja en charge suffisamment de chose, on peut passer 'a autre chose et on peut faire de meme pour d'autres competences » |

**Décidé.**
- **LP-1 : L1 puis L1 bis sont lancés** (ferme RC-5, « je relis d'abord » levé). Un lot après l'autre, un compte rendu à chaque lot, dans la séance de construction.
- **LP-2, contre ma recommandation (« rien dans main avant ton essai ») : chaque lot prouvé est fusionné dans `main`**, selon le flux git du projet (la validation du lot passée : vérification de types, tests, construction, preuves du lot ; fusion en avance rapide, `main` poussé, la branche fusionnée supprimée, la suivante créée). **Conséquence, dite sur la fiche et choisie** : entre deux lots le jeu par défaut est à moitié refait. **Condition que je pose, pour que ce choix ne casse pas le jeu** : à chaque fusion une nouvelle partie démarre, un combat du tournoi peut être lancé à la main et mené à son terme, les combats hors écran et la partie de dix jours se résolvent (le laboratoire), et le duel montre au minimum les PA du joueur et le prix sur chaque touche de compétence, grisé quand il manque des PA (le lot L1 pose ces pastilles et ces prix sans soin : sans cela la main du joueur n'a plus de repère entre L1 et L5) ; la lisibilité complète reste L5.
- **LP-3 : pas d'essai intermédiaire** ; l'essai à la main attend L5 (T11 et T12 : la lisibilité et la latence, mesurées sur écran à L5).
- **LP-4 : la Garde de riposte dure 4 s, pare aussi les attaques simples, coûte 2 PA** (valeur de départ ; au niveau du Rempart à 49 / 30 % de victoires aux jours 6 / 10) ; recalée au lot L3 par le test « aucune compétence ne domine à son prix ».
- **Sa note sur LP-4, lue** : si le jeu d'ensemble couvre déjà assez de choses, une compétence peut être écartée, et de même pour d'autres. **Lecture** : une autorisation de retirer, au lot L3, une compétence que le banc (AC-12, « aucune n'est morte ») trouve morte ou redondante avec le reste du combat, la Garde de riposte comprise ; **chaque retrait est dit avec ses mesures dans le compte rendu du lot L3, jamais en silence**, et le catalogue garde son compte (le Ralliement est déjà dans ce cas, PQ-11).

**Points restants.** Plus aucune carte ouverte. À mesurer à la construction : U-65, U-67, U-68, T11 et T12 (à L5). À rééquilibrer à L3 et L4 : le sabre et le catalogue d'armes, la course, Vessa, Rhosk et Tobin, la durée de la Garde de riposte. À surveiller : le kit de trois ultimes et une défense (§ 17.9).

### 17.14 L2 construit : les réactions du joueur (20/12/2026, passe CC12)

Le lot L2 (branche `combat-atb-pa-l2`, depuis `4e957a1`) construit ce que les §§ 3 bis, 5, 6 et 14.2 décident, sans rien rouvrir ; sa décision de lancement est « Lancer L2 » (20/12/2026, après LP-1 « Oui : L1 puis L1 bis, l'un après l'autre, un compte rendu à chaque lot » et LP-2). Le moteur : `src/combat/auto.ts` (`AUTO_RULES.reaction` = garde 1 PA, esquive 2 PA, fenêtre de la parade 0,4 s, riposte à la moitié de la charge ; `autoDuel(…, { reactions })`, `AutoReact`, `AutoHold`) ; l'arène : `ArenaApp.react`, `AutoReplay` (`react`, la zone de la parade, `AutoReactView`), `AutoHud` (la zone sur la barre de charge adverse, deux commandes sous le nom de Ren) ; le labo : `LAB_REACT` et `tournament-lab.mjs --hand=perfect|ontime|late` (les trois mains du banc, § 16.4, jamais dans le jeu).

**Ce qui est construit comme le § 5 le dit.** Un appui pendant que l'adversaire charge une **compétence qui frappe** (une garde, un soutien, une attaque simple ne sont jamais visés : U-43) est validé à l'instant où il arrive, payé tout de suite et refusé sans rien coûter s'il ne peut pas être pris (`refuse` avec `how` et `why` : `pa` les points manquent, `down` ouvert, rompu, figé, sans jarret ou sans garde, `none` rien à contrer, `done` déjà répondu à cette action, `cant` un coup qui ne s'esquive pas ou qui passe la garde) ; une réaction couvre l'action entière (tous ses coups, U-20) ; une garde pressée dans les 0,4 dernières secondes de la charge est une **parade** (rien ne touche, la charge est coupée sans PA pour son auteur, il reste ouvert 6 s), plus tôt une garde ordinaire (la coupe de la garde, la moitié de la jauge, rien d'ouvert) ; une esquive esquive tout (l'auteur ouvert 2,5 s) ; le Désarmement (`unparry`) n'est pas paré, la Feinte (`pierce`) refuse la garde ; l'action de celui qui réagit est coupée **sans perte de PA** (une compétence ne paie qu'en partant : `cancel` sur la ligne), il tient jusqu'à l'impact, puis son prochain coup léger se charge à moitié (la riposte : du tempo, jamais un point). Sans appui, le duel est le duel de `4e957a1` événement pour événement (1 008 duels, avec et sans journal, 0 écart ; la preuve est écrite en test sur les sept rivaux à trois étapes).

**Lectures retenues, confirmées au § 17.16 (L3-2 et L3-3).** (1) La riposte suit toute réaction résolue, la garde ordinaire comprise (la lecture du banc, `pa-plugin.mjs`) ; si « réaction réussie » veut dire parade ou esquive seulement, c'est une ligne à changer. (2) Le banc payait le prix de l'attaquant même sur une parade ; ici, comme le § 5.2 le dit (« charge coupée, aucun PA »), une parade ne lui coûte rien. (3) Une réaction ne se prend pas dans la pause du duel (une parade est une affaire de temps ; les appuis de compétences y restent permis, CM-10). (4) La touche d'esquive coupe toujours une cinématique quand il en joue une (CI-7), sinon elle esquive.

**Ce qui n'est pas fait (lots suivants, § 3).** La Garde de riposte (`k_parry`), le catalogue et le retrait de `gfx.cd` avec ses deux textes (L3) ; les taux de réaction des rivaux et la course refaite pour un joueur qui réagit (L4) ; la lisibilité complète, le tutoriel, les sons, la latence (T11 et T12) et l'essai à la main (L5, LP-3). Les joueurs du laboratoire ne réagissent pas (la course de L1 bis tient) ; la répétition de maître Corvin ne simule pas les réactions du joueur (un écart à reprendre à L4).

**Mesuré sans refaire la course** (200 parties tenues à part, graines 101 à 300, `tournament-lab.mjs --policy=… --hand=…`) : titres du planificateur / de la référence / du curieux : sans main 21,5 / 24 / 43 % ; main tardive 44 / 54 / 52,5 % ; main à l'heure 77,5 / 84 / 83 % ; main parfaite 84,5 / 94,5 / 92,5 %. Le critère du banc (« +10 points de titres pour la main à l'heure ») est dépassé de loin : la course de L1 bis est faite pour un joueur qui ne réagit pas, elle est trop facile pour celui qui réagit (L4).

### 17.15 L3 construit : la Garde de riposte, le catalogue mesuré, la fin des effets de pause (20/12/2026, passe CC13)

Le lot L3 (branche `combat-atb-pa-l3`, depuis `e1bf956`) construit ce que LP-4 et BN-6 décident ; rien d'autre n'est tranché par un agent, ce qui reste est sur la fiche https://claude.ai/artifact/Dh4iFUFnCTosNcMFWJDN9N (`briefs/fiche-catalogue-l3.html`, dix cartes).

**Construit.** (1) **La Garde de riposte** (LP-4) : la posture dure **4 s** (`AUTO_RULES.parry.dur`, 3 s avant), **pare toute attaque qui l’atteint, l’attaque simple comprise** (le premier coup, la chaîne perdue, le rival ouvert 6 s ; Désarmement ne se pare pas), 2 PA (le prix de `AUTO_PRICE.k_parry`). (2) **Brèche ×0,6 → ×1,6** et **Remède 5 % → 15 %** de la vie : deux des cinq « faibles » de BN-6, mesurés au banc ; Maléfice, Tout pour le tout et la Détonation ne sont pas retouchés (Maléfice : ses nombres sont NK-21 et NK-23 ; les deux autres : le banc du plan ne peut pas les mesurer). (3) **`gfx.cd` retiré** : le champ, les valeurs du Ruban, du Jeton et de la Ceinture, `allyCd` / `ORLA_CD`, les textes `gear.fx.cd` et `v2.sheet.ally` (EN et FR) et la ligne de la fiche de combat qui portait le second ; le conseil d'Orla n'a plus d'effet (à décider).

**Le banc** (`tools/auto-catalogue.mjs`, T3 du § 14.2) : chaque compétence à la place de celle du kit de départ de son genre (une attaque ou un super : la place 0 **et** la 3 ; un ultime : 1 ; une défense : 2 ; un soutien : 3), chaque rival à son niveau, la main plan ; **un témoin par place** : le kit de départ du plan n'est pas un sol neutre (retirer Ferveur : +8 / +17 / +22 points ; retirer la Fente : +1 / −5 / −18), le gain net est le gain moins celui de la place laissée vide. Sans lui, huit compétences qui ne partent pas en place 3 affichaient le même gain. Le critère « au plus le double, au moins la moitié de la médiane de son palier » tient mal : la moitié du palier de 2 PA ne part pas et sa médiane tombe à 0.

**Mesuré** (60 à 100 graines, sept rivaux, étapes 0 / 1 / 2, gain net) : Garde de riposte à 3 / 4 / 5 s +9 / +11 / +13, **+10 / +15 / +19**, +11 / +18 / +24 (aucun kit ne domine partout à 2 à 4 s : 4 s gardée) ; Brèche ×0,6 −27 / −28 / −15, **×1,6 +5 / +19 / +32** (la Fente +5 / +17 / +30) ; Remède à 5 % −71 / −62 / −55, **à 15 % +5 / +15 / +25** ; Maléfice −24 / −38 / −46, à −100 % et 14 s +3 / +7 / +13 ; Feinte (3 PA) +9 / +27 / +46 et Concussion (4 PA) +1 / +17 / +18 (3 PA : +4 / +22 / +31). Les armes (étapes 1 / 2) : sabre +39 / +39 (50 pièces), rapière de torpeur +39 / +35 (30 pièces). Limite d'ultimes (U-66) : aucun kit ne domine partout, rien à rouvrir. **La course n'est pas refaite** (L4) : titres du planificateur 22 %, de la référence 23 %, du curieux 55 % (48 %), graines 101 à 200.

**Écarts consignés.** Le joueur préparé du laboratoire : 0,38 blessure par partie (0,36) et 0,502 de ses bouts (0,492), cause non isolée ; les armes sont reportées à la course de L4 ; `ORLA_AP` / `allyAp` ne sont lus nulle part dans le duel d'aujourd'hui.

### 17.16 La fiche de L3 lue dix sur dix à la recommandation (20/12/2026, passe CC14)

La fiche du lot L3 (https://claude.ai/artifact/Dh4iFUFnCTosNcMFWJDN9N, `briefs/fiche-catalogue-l3.html`) est remplie : dix réponses, **toutes à la recommandation, aucune note** ; l'opérateur : « rempli ». Mot pour mot : L3-1 « Reçu » ; L3-2 « Toute réaction (garde ordinaire comprise) » ; L3-3 « Rien à payer » ; L3-4 « Garder 4 s » ; L3-5 « −100 % et 14 s » ; L3-6 « Les garder, juger à mon essai » ; L3-7 « Garder 3 PA » ; L3-8 « Garder 4 PA » ; L3-9 « Reporter au lot L4 » ; L3-10 « Aucun effet, une couleur du récit ». Aucune n'est une décision A3 (NK-21 et NK-23, que L3-5 change pour Maléfice, n'en étaient pas).

**Ce qui est décidé.** (1) Les deux lectures du § 17.14 sont **confirmées** : la riposte suit toute réaction résolue, la garde ordinaire comprise (L3-2), et une parade ne coûte rien à celui dont l'action est coupée, qui reste ouvert 6 s (L3-3). (2) La Garde de riposte reste à 4 s, 2 PA, simples comprises (L3-4, LP-4) ; Brèche ×1,6 et Remède 15 % sont reçus (L3-1). (3) **Maléfice : l'Attaque du maudit −100 % pendant 14 s** (L3-5) : `AUTO_SKILL_STATES.q_hex` `dur` 1,5 → 1,75 et `mul` 3 → 4, NK-21 (12 s) et NK-23 (−75 %) changés pour lui seul ; mesuré +1 / +9 / +13 points contre une place vide (−24 / −38 / −46 avant) ; un coup ne faisant jamais moins d'un point, le rival maudit frappe pour 1. (4) Tout pour le tout et la Détonation ne sont pas retouchés, à juger à son essai (L3-6) ; la Feinte reste à 3 PA (L3-7) et la Concussion à 4 PA (L3-8). (5) Les armes sont reportées au lot L4 (L3-9) : la rapière de torpeur vaut le sabre pour 30 pièces au lieu de 50. (6) Le conseil d'Orla n'a aucun effet, il reste une couleur du récit (L3-10).

**Écart consigné.** NK-21 (« rien ne couvre plus de 60 % du duel ») avait été mesuré sous le stock d'usages de NK-20, que les points d'action ont remplacé (§ 13 : le stock d'usages disparaît) : la part du duel que Maléfice couvre à 14 s n'est pas remesurée, elle se juge à l'essai.

### 17.17 Le rattrapage de L4, temps 1 : profils des rivaux, états, armes (22/12/2026, passe CC26)

Préparé et mesuré sur la branche `claude/combat-rattrapage-f8bd2c`, **pas dans le jeu** ; quatre questions sur la fiche https://claude.ai/artifact/CZZthbnGXn3weUR3Ga1sY5 (`briefs/fiche-rattrapage-combat.html`, RB-1 à RB-4).

- **§ 9 construit tel quel** : les taux du tableau, Rhosk glouton. Avances d'un rival sur l'impact : parade 0,2 s, garde 0,8 s, esquive 0,5 s (celles du banc). Une réaction impossible (PA, attaque imparable ou inesquivable, rival ouvert) n'a simplement pas lieu.
- **T8** : cinq rivaux sur sept à ±15 % ; Tobin à −4 % sur ses compétences seules (son écart était la puissante retirée) ; Rhosk à −22 %, laissé ainsi.
- **U-68** : un défaut du banc, corrigé (le Ren du calage de la poule ne lançait aucune compétence).
- **U-67** : à relire sur la course finale (le curieux, visé tardif et vie ×0,7 non mesuré ; 16 / 20 / 41 % à `hpScale` 2,9).
- Les nombres et les mesures : JOURNAL, Passe CC26.

### 17.18 Le rattrapage, temps 2 : ses réponses et ce qui est construit (22/12/2026, journal Passe CC26)

Fiche `briefs/fiche-rattrapage-combat.html`, quatre sur quatre à la recommandation, sans note : RB-1 « A · Je confirme le retrait, et les cinq phrases changent comme écrit (décision A3) » ;
RB-2 « A · Un joueur qui réagit tard » ; RB-3 « A · Baisser la vie de tous les combattants (× 0,7), pour revenir aux durées demandées » ; RB-4 « A · Revoir prix et force, comme dans le tableau ».

Construit : ET-1 à ET-3, PQ-12 avec BN-7 et L3-9 (§ 17.17), le retrait de la blessure (BL-1, BL-3), `hpScale` 2,5, la course calée une fois sur un planificateur à la main tardive
(`src/combat/hands.ts`), la même main dans la répétition de maître Corvin, l'entraînement à × 1,27. Mesures sur les graines 101 à 200 : journal Passe CC26.

### 17.19 La jauge de rupture égale pour tous et le Corvin de l'entraînement (26/12/2026, journal Passes JR1 et JR2)

Son premier constat d'essai (JR1) : le héros rompt, l'adversaire presque jamais, et ses compétences sont arrêtées. Deux corrections proposées avec leurs mesures ; sa réponse, mot pour
mot : « Oui, les deux ». La première est une **décision A3** : elle change le « 0,3/s » de BL1-9.

- **La décrue** : 0,3 point par seconde à Endurance 10, × 10 / l'Endurance du combattant (`autoGaugeDecay`), comme le remplissage : chacun perd la même part d'un coup par seconde. L'Endurance ne
  compte plus deux fois. Souffle coupé (Endurance abaissée) remplit plus vite la jauge et ne la vide pas plus vite.
- **La course recalée** (PB-3 et RB-2 inchangés) : tableau ×1,313, finale ×1,639.
- **L'entraînement** : `TRAIN_STRENGTH` et `TRAIN_REACT` (`src/ui/trainingBout.ts`) en place du facteur unique ×1,27.
- Les mesures : journal Passe JR2.

### 17.20 Deux à trois ruptures par combat, selon ce que fait le joueur (27/12/2026, journal Passe JR3)

Son message, mot pour mot : « Oui voila on devra avoir 2-3 ruptures par combat selon nos actions et etc... ». **Décision A3** : elle change le « rupture à 14 » de BL1-9 et le poids d'une compétence (deux coups, RY-3).

- **Les poids** : la jauge se remplit en 12 coups (`AUTO_RULES.gauge.blows`), une compétence en vaut 8 (`GAUGE_SKILL`), un casseur ×1,4 (`BREAKER`), une technique d'habitant la moitié (`TOWN_GAUGE`). Gardé ×0,5, 10 s
  et ×1,4 inchangés ; mêmes nombres pour tous.
- **Une garde rompue ne garde plus** : une réaction couvre tous les coups de l'action (U-20) tant que son combattant est debout.
- **La course recalée** (PB-3 et RB-2 inchangés) : tableau ×1,279, finale ×1,535. **L'entraînement** : Corvin PV ×2,7, Attaque ×2,2.
- Les mesures et les deux écarts (Ren rompt un peu plus s'il ne répond pas ; les soutiens valent moins) : journal Passe JR3.

### 17.21 Jamais plus de trois fois les PV de Ren (27/12/2026, journal Passes JR4 et JR5)

- **Sa décision** (A3), mot pour mot : « ×3 au plus » (à « Quel écart de PV maximum entre vous et les rivaux ? »).
- **La règle** (`autoGap`) : un adversaire de Ren a au plus `AUTO_RACE.gap` = 3 fois ses PV du combat ; ce que la limite retire à sa barre, ses coups le rendent en entier (`AUTO_RACE.blow` = 1 : dégâts × PV de sa fiche / PV gardés, `dealt`).
  Rien d'autre de sa fiche ne bouge ; une blessure de rival se compte après ; deux rivaux hors écran gardent leurs fiches.
- **La course** : les facteurs du § 17.20 restent (demi 53 %, finale 50 % sur 400 parties) ; finale 167 s, 1,9 à 2,2 ruptures du rival.
- Les mesures et les écarts : journal Passe JR5.
