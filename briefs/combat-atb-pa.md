# Le combat consolidé : une monnaie, une horloge, un état

Spécification v0, passe CC1 (14/12/2026), **ajustée le 15/12/2026 sur sa fiche 2 (passe CC2, § 0 bis)**. **Rien n'est construit** : ce document est le plan de bout en bout que l'opérateur a demandé (« je veux vraiment un projet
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
| A2 Le rythme | « Attaque simple 20 % plus rapide pour tous » | charge ×0,8 (2,16 s → 1,73 s), pas ×0,7 : le modèle donne 5,0 compétences par minute, **juste au critère** ; T4 mesure ×0,8 et ×0,7 (U-05) |
| A3 Les prix | « Compétences 25 à 1 PA, 16 à 2, 5 à 3 ; garde 1, esquive 2, parade 2 » | **la parade à 2 PA n'existe plus** : voir B1, B2 (U-03) |
| B1 Quelles réactions | « Garde et Esquive seulement ; la parade reste une compétence » ; sa note : « garde devient parade a 1 AP et 100% si dans les 0,4s dernières secondes seulement, ouvre l’attaquant 6 s et coupe sa charge » | deux réactions, la garde à 1 PA devient une parade dans les 0,4 dernières secondes (§ 5.1) ; le Renvoi n'est pas une réaction ; la compétence Garde de riposte reste (U-14) |
| B2 La parade | « Pas de bouton : la garde prise dans les 0,4 s est une parade » | pas de bouton de parade (§ 5.1) ; **le remboursement de précision de la fiche 1 est retiré** (sa réponse du 15/12 : « Oui, le retirer », U-42) |
| B3 Riposte et coup familier | (case non cochée) sa note : « oui faisons plus simple : après une réaction réussie, ta prochaine attaque simple se charge à moitié (environ 1 s gagnée) et rapporte son PA comme toute attaque qui touche » | lu comme la **première option** (riposte en tempo, sans PA ; le coup familier est l'arme) : U-13, U-15 |
| B4 Le tirage de fond | « Lancer l'essai T1 (quatre variantes) et décider sur ses chiffres » | T1 reste au banc (U-24) |
| B5 Qui réagit en automatique | « Le fond de tirage seul : aucune réaction payée en automatique » | tel quel (U-31) |
| C1 Les verbes | « Trois familles et six verbes (14 / 15 / 5 / 5 / 3 / 4) » | tel quel (U-28) |
| C2 Le plancher | « Par seconde occupée ; Ouvrir ≥ ×1,0, Punir ≥ ×1,5 dans son moment ; deux retouches » ; sa note : « Ouvrir > x1,2 plutot et punir > x1,6 ... A valider par des tests pour pas briser » | **contrats relevés : Ouvrir ≥ ×1,2, Punir ≥ ×1,6** ; trois retouches au lieu de deux ; à valider par T2 et T3 avant de toucher une valeur (§ 7.3, U-19) |
| C3 Limite d'ultimes | « Retirer la limite : le plafond de PA la tient (essai T7) » | tel quel (U-30) |
| C4 La mise en scène | « Palier 3 : vide noir ; palier 2 : arène ; palier 1 : aucune » | tel quel (U-32) |
| D1 Les rivaux | « Mêmes règles ; revenu et taux de réaction par style, réglés par l'essai T8 » | tel quel (U-25) |
| D2 Les boutons | « Autre disposition » ; sa note : « la croix (haut, bas, gauche, droite) lance les quatre compétences, dans l’ordre que tu as choisi ; A esquive, B garde car garde parfaite = parade et Y est vraiment optionnel (car ça pourrait te faire perdre des AP et finalement annuler une charge par une esquive ou garde fait plus perdre des AP de la charge car on dépense des AP pour l'action de charge/esquive déjà » | croix : compétences ; A esquive ; B garde ; **ni bouton de parade ni bouton d'annulation** (§ 8, U-46) ; X et Y restent libres |
| E1 Le banc | « D'abord discuter encore : rien ne se lance » | le banc **n'est pas lancé** |

## 1. Les principes

1. **Une monnaie** : le point d'action (PA). Tout ce qui est plus qu'une attaque simple se paie en PA : compétences et réactions.
2. **Une horloge** : la charge. Toute action se charge ; ce qui se charge peut être vu, donc contré. Seules les réactions sont instantanées.
3. **Un état** : la faille. La cible est dans un état (normal, en charge, ouverte, rompue) et chaque compétence se lit par rapport à cet état.
4. **Le joueur est le chef d'orchestre** : il choisit quand lancer chaque compétence et quand réagir ; l'attaque simple et l'attaque puissante partent seules,
   par le plan (F1-A1, sa phrase « j'aime l'orientation vers chef d'orchestre »).
5. **Mêmes règles pour tous** (F1-C3, avec son « attention à ce que ça ne soit pas trop strict pour les rivaux » : § 9) : Ren et les rivaux ont des PA, des
   prix, des réactions ; ce sont les statistiques, l'équipement et le plan qui font l'écart.
6. **Simple d'abord** (ses mots : « le jeu doit aussi être simple et cohérent dans son utilisation », « je ne veux pas tomber dans une sur-config ») : pas de
   règle par type de compétence, pas de modificateur de PA par l'équipement, pas de seconde monnaie.
7. **Rien de caché** (AU-04) : tout nombre qui décide d'un coup se lit à l'écran (§ 10).

## 2. Les entités

| Entité | Ce qu'elle porte | Où c'est déjà dans le code |
|---|---|---|
| Combattant | vie, cinq statistiques, jauge de rupture, **PA (nouveau)**, kit de quatre compétences, plan | `AutoFighter`, `src/combat/stats.ts` |
| Action de base | l'attaque simple (automatique, rapporte 1 PA si elle touche), l'attaque puissante (automatique par le plan, ne rapporte rien, ne coûte rien) | `autoLight`, `autoHeavy` |
| Compétence | famille, verbe, prix en PA, charge, effet, moment | `AUTO_SKILLS`, `AUTO_ROLES` |
| Réaction | garde, esquive, parade ; prix en PA ; fenêtre = la charge de l'attaque reçue | **nouveau** (aujourd'hui un tirage) |
| État de la cible | normal, en charge, ouvert (faille), rompu (rupture) | `exposed`, `open`, rupture : `src/combat/auto.ts` |

## 3. L'horloge : la charge

- Toute action commence par une charge ; l'action part à la fin de la charge. Les durées sont celles du duel actuel (cadence ×3 : `AUTO_CADENCE` charge 1,8,
  puissante 3,2, pause 3, effet 3) : attaque simple 2,16 s, compétences 2,5 à 8,3 s selon le niveau, ultimes 2,5 à 8,3 s.
- Un combattant fait **une action à la fois** (inchangé). Pendant sa charge il est *exposé* s'il charge autre chose qu'une attaque simple : ni garde ni
  esquive de sa part, et un coup rapide le punit ×1,7 (`punish`).
- **Aucune compétence n'est instantanée** (sa question « comment s'exécutent les compétences : avec un léger temps de chargement ou instantanément ? » ; réponse proposée : la charge, c'est ce qui
  donne la fenêtre aux réactions). Le « lancer tout de suite » qu'il évoquait est une **réaction** (instantanée), pas une compétence.
- **Pas de pause par compétence** (la pause de 8 / 16 / 28 s et le stock d'usages disparaissent : § 13) : le seul frein est le prix en PA. Une compétence ne peut
  pas être relancée tant que sa propre charge n'est pas finie (règle naturelle) ; l'écart avec « la même deux fois de suite » se règle par les PA.
- **Vitesse de l'attaque simple** : le modèle (§ 4) montre qu'une attaque simple plus rapide est le levier le plus sûr pour atteindre « au moins cinq
  compétences par minute » (son critère « intéressant ») sans toucher aux prix. Décidé sur la fiche 2 (A2) : **20 % plus rapide pour tous** (charge ×0,8 : 2,16 s → 1,73 s), 5,0 compétences par minute au modèle, juste au critère ; l'essai T4 mesure ×0,8 et ×0,7.

## 4. La monnaie : les PA

| Règle | Valeur | Origine |
|---|---|---|
| Revenu | +1 par attaque simple qui touche au moins une fois ; rien d'autre ne rapporte | F1-B2 |
| Prix | compétence 1, 2 ou 3 ; réaction 1 (la garde, qui devient parade dans les 0,4 dernières secondes) ou 2 (l'esquive) | F1-B3 « 1, 2 et 3 PA », ses « Oui ok » sur les prix |
| Plafond | **4** (un ultime à 3 et une garde à 1 tiennent ensemble) | F1-B3 disait 5, puis sa phrase « max 3-4 AP cumulable » ; fermé par le § 4.2 |
| Départ | 1 PA au début d'un combat | proposé (§ 14, U-08) |
| Perte | un PA gagné au plafond est perdu ; une charge coupée perd son PA | F1-C4 et sa réponse « Toujours perdus » |
| Équipement | **aucun** modificateur de PA : l'équipement joue sur la charge et les statistiques | principe 6 |

### 4.1 Ce que le duel actuel dit

84 duels (sept rivaux × douze graines, étape 1 de la poule, Ren au kit de départ, plan automatique ; Ren gagne 94 %, 100 s en moyenne) :

- par minute, Ren lance 7,15 attaques simples (5,95 touchent au moins une fois), 1,0 attaque puissante et 6,7 compétences ; un rival lance 4,8 simples, 0,83
  puissantes et 5,0 compétences (dont deux offensives environ) ;
- les attaques chargées qui atteignent Ren : 2,8 par minute (67 % touchent, 28 % sont gardées, 5 % esquivées) ; elles font 51 à 86 % (environ 70 %) des dégâts
  qu'il subit ; une attaque chargée qui touche ôte 7 à 24 % de sa vie (Marek 24, Ilse 19, Cassius 16, Vessa 10, Orla 9, Rhosk 7, Tobin 7) ; au plus 40 % par
  action (CO-5) ;
- le revenu de PA de Ren est stable d'un rival à l'autre (5,25 attaques simples touchantes par minute contre Vessa, 6,81 contre Ilse : ±15 %) : **pas de
  spirale** dans la poule.

### 4.2 L'économie modélisée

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

## 5. Les réactions

### 5.1 Deux réactions ; la parade est la garde au bon moment

Une réaction est **un appui dans la fenêtre = toute la charge de l'attaque reçue** (F1-C4), résolu à l'impact. Un seul appui par attaque ; il se paie quand il est
pris ; faute de PA il est refusé (rien n'est dépensé, un signal le dit).

| Réaction | Prix | Effet | Ouvre | Se joue |
|---|---|---|---|---|
| **Garde** (appui avant les 0,4 dernières secondes) | 1 PA | −50 % environ (0,3 à 0,7 selon Défense et Attaque), la jauge de rupture de l'attaquant ×0,5 de ce qu'elle aurait pris | rien | à tout moment de la fenêtre |
| **Parade** (la même garde, dans les 0,4 dernières secondes) | 1 PA | −100 %, **la charge de l'attaquant est coupée** (son PA de charge est perdu) | l'attaquant 6 s | seulement dans les 0,4 dernières secondes ; le même bouton |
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
- **Contre quelles attaques ?** Proposé : une réaction payée ne vise que les attaques **chargées** autres que l'attaque simple (compétences, attaque puissante,
  ultimes) ; l'attaque simple (1,7 s de charge à ×0,8) reste au **fond de tirage** : y réagir à la main ferait un appui toutes les deux secondes (U-43, à confirmer).

### 5.2 Ce que les réactions font en pratique

Raisonnement sur le prix : **la sûreté se paie en PA, la précision en risque**. L'esquive (2 PA) évite tout coup esquivable sans précision ; la garde (1 PA) évite
la moitié sans précision, et tout, avec 6 s d'ouverture et la charge coupée en plus, si l'appui tombe dans les 0,4 dernières secondes. Un PA vaut environ 4,2 s de
combat (le temps de gagner une attaque simple qui touche) : parer un coup qui ôte 10 à 24 % de la vie pour 4 s d'attaques simples est un très bon marché ; une garde
sur un coup qui ôte 7 % est à sa place seulement si le joueur a des PA de reste (le plafond 4 le garantit à 7 % près : « % du temps à 0 PA » ci-dessus).

**Le risque de cette règle est la fenêtre** : à 1 PA, la parade est la réaction la plus forte, donc il n'y a aucune raison de ne pas viser les 0,4 dernières
secondes. Trop large elle écrase tout (le joueur pare tout) ; trop étroite elle est un réflexe injouable à la manette. D'où **T6** (0,3 / 0,4 / 0,5 s contre trois
mains) et **T12** (la latence réelle). Un rival qui pare (Orla) le fait par un **taux**, jamais par un réflexe (§ 9).

### 5.3 Pendant sa propre charge, l'annulation

(F1 sa réponse « Permis en annulant », « Toujours perdus ») Réagir pendant sa propre charge est permis **en annulant cette charge** ; le PA de la charge annulée est
perdu, le PA de la réaction est payé en plus. C'est la réaction elle-même qui annule : **il n'y a pas de bouton d'annulation** (sa note sur D2 : un bouton d'annulation
« pourrait te faire perdre des AP » sans rien rapporter ; U-46).
Une charge coupée par l'adversaire (interruption, Feinte, parade) perd aussi son PA : **un coût que l'adversaire inflige**, d'où la valeur de Feinte (U-23).
Modèle : 0,23 à 0,28 annulations par minute ; coût moyen environ 0,35 PA par minute.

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
Punir ≥ ×1,6 dans son moment**), **26 des 29 compétences d'attaque tiennent leur contrat** (`node tools/auto-pa-catalogue.mjs`, qui lit ces deux seuils par défaut ; à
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

## 8. Automatique et main

- **Un combat du tournoi se joue à la main** (MS-2, gardé) : le joueur lance ses compétences et réagit ; l'attaque simple et l'attaque puissante partent
  seules.
- **Hors tournoi** (défis, vols, événements) le joueur peut laisser l'ordinateur jouer (AU-1) : le plan lance les compétences, et **les réactions sont le tirage de
  fond** (aucun PA n'est dépensé en réaction : fermé, U-31). Le plan applique la politique « patiente » du modèle : il ne dépense pas sous 3 PA s'il porte un ultime,
  sauf au plafond (U-29, à régler au banc).
- « Passer » (la pause) donne le reste du combat au plan (MA1 / MA2, gardé).
- **Le coup familier** (« soit coup puissant ou coup multiple, coup contre bref... ça peut être bien ? », puis « le but est de garder simple la structure ») :
  **fermé en le supprimant comme choix** (U-13) : il n'y a pas de coup à choisir. Le « coup familier » est **l'arme** : le sabre fait trois coups légers, la lame
  importée deux, la masse un coup lent ; l'attaque simple est celle de l'arme, l'attaque puissante est la sienne par le plan. Rien à configurer, aucune règle
  nouvelle, de la variété par l'équipement.
- **Manette** (sa fiche 2, D2, sa note) : la croix (haut, bas, gauche, droite) lance les quatre compétences, dans l'ordre qu'il a choisi ; **A esquive, B garde**. Ni bouton
  de parade (la garde parfaite est la parade) ni bouton d'annulation (U-46) ; X et Y restent libres, **« Y vraiment optionnel »** : réservés, sans fonction dans cette
  version. Clavier : 1 à 4 les compétences, les actions existantes `guard` et `dodge` ; **aucune action nouvelle** ; remappage par `src/settings/keys.ts`.

## 9. Les rivaux

Mêmes règles, pas trop strictes (F1-C3). Le rival a des PA, le même plafond, les mêmes prix, les mêmes réactions ; **son revenu est celui de son style** : un rival
qui compte sur ses compétences (Rhosk 1,9 attaques simples touchantes par minute, Tobin 1,5) se retrouverait sans PA sous la règle brute et ne jouerait plus ses
compétences ; son style lui donne donc un bonus de revenu réglé par la course (T8 : ses compétences par minute à ±15 % de ce qu'elles sont aujourd'hui, 5,0).
Chaque rival a un **taux de réaction** par style (de combien d'attaques chargées du joueur il pare, esquive ou garde) : Orla parade (4,0 ouvertures par duel
aujourd'hui), Ilse riposte, Marek encaisse. Ce taux remplace le fond des rivaux. **Fermé en principe, réglé par T8 et T9.**

## 10. Ce que le joueur voit

Aucun chiffre qui décide d'un coup ne doit être caché.

| Élément | Où | Contenu |
|---|---|---|
| Les PA | barre du joueur et du rival | pastilles jusqu'à 4, une pastille de plus pleine au plafond, le gain « +1 » à chaque attaque simple qui touche |
| Le prix | chaque touche de compétence | 1, 2 ou 3 PA ; grisé s'il manque des PA |
| L'état de la cible | au-dessus de la carte de l'adversaire | normal, en charge, ouvert, rompu, avec le temps qui reste |
| La fenêtre de réaction | sous la barre de charge de l'attaque reçue | une barre qui se remplit, une zone de 0,4 s « parade » à la fin, la réaction possible et son prix |
| « ×n » | touche d'une compétence à moment | déjà là (CS-10), gardé |
| Réaction | à l'impact | « Garde », « Esquive », « Parade ! » (précision), « PA rendu » |
| Tutoriel | première fois | une leçon des PA, une de la réaction, une de la parade, une de l'état ; le guide gagne un chapitre « Les réactions et les PA » |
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

## 12. La méthode d'équilibrage

Le banc est le laboratoire (`tools/`, Node seul, rien dans `src/`) : `auto-lab.mjs` (AC-12, la course), `auto-pa-economy.mjs` (le modèle, cette passe),
`auto-pa-catalogue.mjs` (le catalogue). Trois mains modélisées : **parfaite** (réagit toujours, au bon moment), **à l'heure** (réagit à 70 %, au bon moment dans
la fenêtre), **tardive** (réagit à 40 %, souvent trop tard). Trois critères de santé :

1. aucune compétence ne domine à son prix, aucune n'est morte (AC-12 sur les paliers) ;
2. le rythme : au moins 5 compétences et 2 réactions par minute pour la main à l'heure ; PA perdus au plafond ≤ 0,5 par minute ; temps à 0 PA ≤ 10 % ;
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
| CM-07 (deux modes) | gardée : les deux modes existent, le mode auto ne lance pas de réaction |
| Contrat du projet, § 6.1 | à amender : « les compétences se paient en points d'action, les réactions sont du joueur » |
| PB-3 (la course calée sur le planner) | refaite après construction (T9) |

Gardées : DB5-1 (la puissance suit la charge), BE1 (poids : simple ×1,75, puissante ×1,5, compétences ×0,55), CO-5 (40 % par action), MS-2, AU-1, AU-2, SL1-2 / NK-24
(durées), NK-25 (les protections se jugent à son essai), la cadence ×3 (RY-1).

## 14. Le registre des inconnues (46)

États : **F1** fermée par sa fiche 1 ; **F2** fermée par sa fiche 2 (15/12/2026) ; **F3** fermée par sa réponse dans la conversation (15/12/2026) ; **M** fermée par une mesure de cette passe ; **P** fermée sur proposition, à confirmer ; **T** à mesurer, avec son essai.

### 14.1 Économie

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-01 | La monnaie du jeu | F1 | PA moteur (F1-B1) ; ses mots « les AP sont essentiels comme base moteur » |
| U-02 | Le plafond | F2 / M | **4** (A1 « Plafond 4, départ 1 PA » ; § 4.2 : le plafond est structurel, 4 = ultime + garde) |
| U-03 | Les prix | F2 / M | compétences 1, 2, 3 (25 / 16 / 5) (A3) ; garde 1 (parade au dernier moment), esquive 2 ; contrôle par T3 |
| U-04 | Le revenu | F1 | +1 par attaque simple qui touche (F1-B2), rien d'autre |
| U-05 | Le rythme (« au moins 5 compétences par minute ») | F2 / T | attaque simple 20 % plus rapide (A2) : 5,0 / min au modèle, juste au critère ; **T4** mesure ×0,8 et ×0,7 sur le vrai duel |
| U-06 | PA perdus au plafond | M | 0 par minute sous B2 ; seuil ≤ 0,5 |
| U-07 | Temps à 0 PA | M | 7 % (patient) ; seuil ≤ 10 % |
| U-08 | PA au départ | F2 | **1** (A1) |
| U-09 | Équipement et PA | P | **aucun modificateur de PA** ; l'équipement joue sur la charge et les statistiques (principe 6) |
| U-10 | Politique du joueur patient | M | l'ultime n'est lancé que par le patient (0,56 / min contre 0 pour le gourmand) : le plan doit l'imiter (U-29) |

### 14.2 Réactions

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-11 | Fenêtre d'une réaction | F1 | toute la charge de l'attaque (F1-C4) |
| U-12 | Remboursement | F3 | **retiré** (sa réponse du 15/12 : « Oui, le retirer ») : la garde-parade à 1 PA serait gratuite avec le remboursement de la fiche 1 ; la parade est la récompense de la précision (§ 5.1, U-42) |
| U-13 | Le coup familier | F2 | supprimé comme choix : l'arme porte l'attaque simple (B3 « faisons plus simple », § 8) |
| U-14 | Renvoi | F2 | pas une réaction (B1) : c'est la Garde d'épines ; pas de bouton d'annulation (D2, U-46) |
| U-15 | La riposte | F2 | tempo (prochaine attaque simple à moitié de charge), jamais de PA (B3, § 5.4) |
| U-16 | Réagir pendant sa charge | F1 | permis en annulant, PA toujours perdus |
| U-17 | Empilement des états | P | la plus longue ouverture l'emporte ; la rupture englobe ; les états subis se cumulent (§ 6) |
| U-18 | Attaque qui ne s'esquive pas | P | l'esquive est refusée, la garde reste (Tourbillon, Coup sauvage, Taille du Nord, Jarret tranché) |
| U-19 | Plancher | F2 / T | par seconde occupée ; **Ouvrir ≥ ×1,2 ; Punir ≥ ×1,6 dans son moment** (C2) ; 26 / 29 le tiennent ; retouches Brèche +26 %, Riposte dorée +10 %, Fente +6 % ; **à valider par T2 et T3 avant toute retouche** (§ 7.3) |
| U-20 | Réaction en enchaînement | P | **une réaction couvre une action entière** (tous ses coups), pas un coup |
| U-21 | Réaction étourdi / figé | P | impossible |
| U-22 | Appui trop tôt, plusieurs appuis | P | un appui par attaque ; un second appui sur la même attaque est ignoré ; l'appui avant le début de la charge ne compte pas |
| U-23 | La charge coupée | P | le PA de la compétence coupée est perdu ; la Feinte vaut aussi cela (modèle : 0,25 annulation par minute) |
| U-24 | Le tirage de fond | F2 / T | **T1** : quatre variantes V0 à V3 (§ 5.5) ; B4 : « Lancer l'essai T1 et décider sur ses chiffres » ; rien ne se lance (E1) |
| U-25 | Le taux de réaction des rivaux | F2 / T | **T8** : par style, bonus de revenu et taux, compétences par minute à ±15 % de 5,0 (D1) |
| U-26 | La fenêtre de la parade | T | **T6** : la fenêtre de la garde-parade, 0,3 / 0,4 / 0,5 s (B1, B2 : 0,4 s à l'essai) |
| U-27 | La parade et la manette (appui précis) | T | **T12** : latence mesurée au clavier et à la manette, fenêtre ≥ 0,4 s ou assistance (U-36) |

### 14.3 Compétences, automatique et main

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-28 | Familles et verbes | F2 | 3 familles, 6 verbes (14 / 15 / 5 / 5 / 3 / 4) (C1) ; le verbe détermine la famille (§ 7.1) |
| U-29 | Le plan et la politique patiente | T | **T4** : le plan ne dépense pas sous 3 PA s'il porte un ultime, sauf au plafond ; réglé sur la main à l'heure |
| U-30 | Un ultime ou un super de plus dans un kit | F2 / T | limite retirée (C3) ; **T7** : quatre ultimes dans un kit, le plafond tient (≤ 1 ultime / 12 s) |
| U-31 | Qui réagit en mode auto | F2 | le tirage de fond seul, jamais de PA pour une réaction (B5) |
| U-32 | La cinématique | F2 | suit le palier (3 : vide noir ; 2 : arène ; 1 : aucune) (C4) |
| U-33 | Anti-spam d'une même compétence | P | aucune pause ; le prix et la charge suffisent ; une compétence ne se relance pas pendant sa charge |
| U-34 | Pas de règle par type | F1 | un seul prix, un seul plancher par verbe (sa règle de cohérence globale, NK-20) |
| U-35 | La valeur des prix | T | **T3** : AC-12 par PA ; règle de décision § 7.4 |

### 14.4 Accessibilité, lisibilité, calage

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-36 | Assistance à la réaction (fenêtre ×1,5, option) | P | à garder pour plus tard, hors cette version ; décision de principe : non |
| U-37 | Lisibilité des nombres cachés (AU-04) | T | **T11** : une liste de contrôle à lire sur le premier combat (PA, état, fenêtre, prix visibles) |
| U-38 | Le rythme des rivaux (critère « au moins 2 réactions par minute ») | T | **T5** : cadence des rivaux ×0,8 ; critère sur la main à l'heure |
| U-39 | La course après construction | T | **T9** : PB-3 refait |
| U-40 | La main contre le plan | T | **T10** : à l'heure ≥ plan +10 points de titres ; tardive ≥ plan −8 |
| U-41 | Équipe, plusieurs cibles, en ligne | F1 | gardés pour plus tard ; les cinq invariants du § 11 |

### 14.4 bis Nées de la fiche 2

| Id | Question | État | Décision ou essai |
|---|---|---|---|
| U-42 | Le remboursement de précision (F1-C4) avec la garde-parade à 1 PA | F3 | **retiré** (sa réponse du 15/12 : « Oui, le retirer ») : sinon la garde-parade serait gratuite ; la parade coûte 1 PA net, sans remboursement, pour toute réaction (l'esquive aussi : 2 PA, sans précision) |
| U-43 | Contre quelles attaques une réaction payée | P | les attaques chargées autres que l'attaque simple ; l'attaque simple reste au tirage de fond ; à confirmer, mesuré par T5 (réactions par minute) |
| U-44 | La garde-parade contre une attaque qui ne se pare pas ou qui traverse la garde | P | garde ordinaire (−50 %), pas de parade ; les règles actuelles `unparry` et `pierce` |
| U-45 | La compétence Garde de riposte (`k_parry`) | P | reste (B1) : posture de 3 s, 1 PA, toute attaque reçue est une parade sans précision ; vaut son prix par T3 |
| U-46 | Le bouton d'annulation | F2 | **supprimé** (D2) : la réaction annule la charge ; X et Y réservés, « Y vraiment optionnel » |

### 14.5 Les essais

| Essai | Protocole | Acceptation | Repli |
|---|---|---|---|
| **T1** Le fond | V0 à V3 (§ 5.5) ; mains parfaite / à l'heure / tardive ; planner, référence, curieux ; 200 parties | la main à l'heure gagne au moins +10 points de titres sur le plan ; la tardive perd au plus 8 ; les dégâts chargés encaissés par la main à l'heure baissent d'au moins 25 % par rapport à la tardive | V1, sinon V2 |
| **T2** Le plancher mesuré | cycle réel d'une compétence relevé sur les 84 duels (charge + temps mort) à la place des 1,34 s supposées | les contrats Ouvrir ≥ ×1,2 et Punir ≥ ×1,6 tiennent à ±5 % ; sinon retouches par verbe (Brèche, Riposte dorée, Fente) | retouches de dégâts, ou charge raccourcie |
| **T3** AC-12 par PA | chaque compétence remplace la compétence de même verbe du kit de départ ; gain de victoire par PA, sept rivaux, trois étapes | aucune compétence au-dessus du double ni sous la moitié de la médiane de son palier | monter / descendre d'un palier |
| **T4** Le rythme | attaque simple ×1 / ×0,8 / ×0,7 ; plafond 3 / 4 / 5 ; revenu par simple ou par coup ; plan patient ; sur le vrai duel avec PA | ≥ 5 compétences et ≥ 0,4 ultime par minute ; PA perdus ≤ 0,5 ; temps à 0 PA ≤ 10 % ; poule ≥ 1 min 21 | prix 1/1/2 ; plafond 5 |
| **T5** Le rythme des rivaux | cadence des rivaux ×1 / ×0,8 ; mêmes règles de PA pour eux | ≥ 2 réactions par minute pour la main à l'heure sans que la main tardive passe sous −8 | la cadence ×0,8 reste |
| **T6** La fenêtre de la garde-parade | 0,3 / 0,4 / 0,5 s contre trois mains | la main à l'heure pare 50 %, la tardive au plus 15 % | 0,5 s |
| **T7** Kits d'ultimes | un kit de quatre palier 3 contre un kit mêlé | ≤ 1 ultime par 12 s ; le kit d'ultimes ne gagne pas plus de 5 points | palier 3 à 4 PA |
| **T8** La parité des rivaux | chaque rival a ses PA, son revenu de style et son taux de réaction | ses compétences par minute à ±15 % de ce qu'elles sont (5,0 en moyenne) et son duel dans la course | bonus de revenu |
| **T9** La course | PB-3 refait sur le planner après T1 à T8 | planner 25 % ± 3, référence 21 % ± 3 ; poule 1 min 21 ; tableaux 2 à 4 min ; finale 3 à 4 min | refit des facteurs |
| **T10** La main et le plan | trois mains contre le plan automatique | § 12, critère 3 | dosage de T1 |
| **T11** La lisibilité | contrôle à la main des PA, de l'état, de la fenêtre et du prix sur le premier combat, en anglais et en français, à 1280 × 720 et 568 × 320 | tout lisible, aucun chiffre caché | ajout d'un élément |
| **T12** La latence | appui dans la fenêtre de la garde-parade au clavier et à la manette (un navigateur piloté) | le 0,4 s est tenable à 90 % au clavier | fenêtre 0,5 s |

## 15. Le plan de construction (fiche 2 lue ; après le banc et la fiche courte de résultats)

| Lot | Contenu | Prouvé par |
|---|---|---|
| **L0** | le banc : T1 à T12 dans `tools/` (rien dans `src/`), ce que le modèle indique confirmé sur le vrai duel | les tableaux d'essais ci-dessus, la fiche 3 de résultats |
| **L1** | les PA dans `src/combat/auto.ts` : revenu, plafond, prix, refus, le plan patient ; la pause par compétence et le stock d'usages retirés | `tests/combat-pa.test.mjs`, les tests d'identité du laboratoire |
| **L2** | les réactions : l'appui, la fenêtre, le remboursement, l'annulation, la riposte en tempo, le fond choisi par T1 | tests contre un oracle écrit de la décision |
| **L3** | le catalogue : verbes, paliers de prix, retouches (Brèche, Riposte dorée), textes en anglais et en français | `tests/catalogue-pa.test.mjs` (le contrat de chaque verbe) |
| **L4** | les rivaux : revenu de style, taux de réaction, la course refaite (PB-3) | T8, T9 |
| **L5** | la lisibilité : la barre des PA, l'état de la cible, la fenêtre, les prix, le tutoriel et le guide, les sons, la manette | T11, T12, `tools/` de preuve en navigateur |
| **L6** | la fiche de réception et l'essai de l'opérateur | sa fiche |

Un lot après l'autre, un seul branche de travail, fusion après la preuve du lot (règles du projet) ; **rien ne se fusionne avant son accord**.
