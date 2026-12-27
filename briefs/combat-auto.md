# Le combat joué par l'ordinateur — spécification (atelier de refonte du combat, 11/11/2026)

**Statut : approuvée par l'opérateur le 11/11/2026 ; le lot 1 construit le 12/11/2026 (§ 18), sa fiche relue le même jour (§ 19) ; le lot 2 construit le même jour, le duel dans le jeu par défaut (§ 20), sa fiche d'essai relue le même jour, dix sur dix à la recommandation, et la relecture de l'arène rendue fluide (§ 21) ; le lot 3 construit le même jour, le guide et le tutoriel du premier duel (§ 22) ; le lot 4 construit le même jour, le son et les effets des nouveaux moments (§ 23), sa fiche d'écoute relue le même jour, huit sur huit à la recommandation, le signe de la forme du jour branché et la jauge prouvée au coup même (§ 24) ; ensuite l'essai en jeu de l'opérateur et le lot 5 (le retrait de l'ancien duel) ; puis la seconde refonte, ouverte par les directions de l'opérateur du 12/11 (les mêmes règles pour Ren et les rivaux ; les compétences automatiques, à la tactique ou à la main) : l'atelier SY1 mesuré et sa fiche publiée (§ 25), relue le même soir, quatorze sur quatorze à la recommandation, trois décisions A3 (§ 26) ; le lot 1 construit le 13/11/2026, les règles communes (§ 27), sa fiche publiée ; la première partie du lot 2 fusionnée (§§ 29, 30) ; puis l'atelier du système de combat final, mesuré au laboratoire, sa fiche publiée le 13/11/2026 (§ 31) ; puis, à sa demande, la proposition « La Brute », mesurée au laboratoire et publiée le même jour, qui remplace cette fiche (§ 32) ; relue le même jour, six sur six à la recommandation, le modèle approuvé et sa construction en cinq lots, le lot 1 lancé (§ 33) ; le lot 1 construit le même jour, le duel « La Brute » dans le jeu par défaut, sa fiche courte relue le même jour, neuf sur neuf à la recommandation, l'entrechoc et la jauge réglés, le § 6.1 du contrat projet amendé (§ 34) ; la passe d'équilibre faite, le poids des coups, les protections, les armes et la faille réglés, sa fiche courte relue six sur six à la recommandation (§ 35) ; le lot 2, ce qui se voit, construit le 14/11/2026 (§ 36) ; le lot 3, la préparation, construit le même jour, sa fiche courte pour l'essai en jeu de l'opérateur (§ 37) ; les cinématiques des coups d'éclat construites le 15/11/2026 (§ 38) ; la structure des compétences, ses rangs, la règle du kit et les signatures des rivaux, construite le même jour (§ 39) ; les nouvelles compétences des combattants de la ville et les leçons de maître Corvin, construites le même jour (§ 40)** (fiche de l'atelier, AC-20 « Approuvée avec mes choix ; en lots, dans le jeu par défaut, mon essai
après le lot 2 » ; vingt choix sur vingt à la recommandation, journal Passe AC4). **Ce qui s'applique : le § 17**, qui l'emporte sur les §§ 1 à 16 là
où ils diffèrent. Brouillon des Passes AC1 à AC3 avant cela.

**Version 3 (journal Passe AC3) : le modèle complet.** Après la direction de l'opérateur (« match de chevaux », la poule au même niveau, les rivaux
qui grandissent « grandement en phase finale », des enchaînements, une préparation diversifiée), les propositions sont celles du **§ 16** ; elles
remplacent, là où elles diffèrent, celles des §§ 2 à 11 (écrites pour les Passes AC1 et AC2, dont les mesures restent aux §§ 12.1 à 12.7). La fiche
(version 4, vingt cartes AC-01 à AC-20, renumérotées) ne parle que du modèle complet.
Rien n'est construit. Le jeu garde le duel d'aujourd'hui (`briefs/combat-system.md`) jusqu'au lot 2 (§ 17.3).

**La demande.** L'opérateur, le 11/11/2026, mot pour mot (journal Passes AU3 et AU5 ; le texte entier en annexe A) :
- « je pense que nous devons partir du principe que les duels seront des combats auto par ordinateur ou nous les joueurs nous allons surtout nous
  focus sur la preparation du combat ( equipement, skills, etc...) » ;
- « le vrai changement sera d'integrer un zone de charge/attente avant d'agir peut etre que voir comment adapter cela avec AP » ;
- « Il faudrait une ligne de temps mais les PA sont essentiels pour l'usage des competences sauf si on a un meilleur choix, et la defense et esquive
  comment cela sera gere ? on a deja defini 5 stats » ;
- « un system semi-auto permettrait de determiner quand lancer les competences par exemple » ;
- « il faut determiner un temps de simulation suffisamment bon a profiter du duel » ;
- le problème à résoudre : « le joueur perd trop souvent face au ennemie avance/expert par exemple, ce qui est la problematique ».

**L'inspiration** (Passe AU4) : *La Brute*, lue dans le code de son remake. On en garde deux principes de genre, une ligne de temps d'initiative et
une préparation qui décide. On n'en reprend ni les armes, ni les noms, ni les animaux, ni l'art, ni le code.

**Les règles de l'atelier.** Le § 6.1 du contrat projet et les décisions A3 du duel (DB5 et sa durée, DB5-3, DB5-4, DB-2, DB7-1 à DB7-6, DB11-2,
DB11-5, DB11-6) restent en vigueur tant que l'opérateur ne les change pas par une décision citée mot pour mot et datée au journal. Ce texte dit pour
chaque règle si elle garde une décision A3 ou si elle demande la sienne (marque **A3**). Les nombres sont « proposé », mesurés au § 12.

**Le prototype.** `tools/auto-duel/sim.mjs` (la simulation), `tools/auto-duel/kits.mjs` (les combattants tirés des données du jeu) et
`tools/auto-duel-lab.mjs` (les mesures, sur duels isolés et sur parties entières du TournamentLab). Ce n'est pas le jeu : rien dans `src/` ne le lit.

---

## 1. Le modèle : une ligne de temps, la charge avant d'agir

- Chaque combattant suit la même boucle, Ren comme ses rivaux : **il choisit une action, il la charge, elle part, puis il choisit la suivante.**
- **La charge est la zone d'attente** voulue par l'opérateur : le temps qu'il faut avant que l'action parte. On la voit : une barre par combattant,
  côte à côte, sur une même ligne de temps.
- **La Vivacité règle la charge** (DB7-1 gardée) : pour Ren, le temps de charge × 10 / Vivacité ; pour un rival, le temps de son kit × la Vivacité de
  son kit / sa Vivacité.
- Le temps ne s'arrête pas : les deux charges courent en même temps. Ce n'est pas un tour par tour à l'arrêt ; c'est le « tour par tour dynamique »
  de l'atelier CB1, sans commande en direct.
- **Rien ne coupe une charge** (V2-2 gardée). **La rupture la met en pause** : le combattant étourdi reprend sa charge où elle en était quand il se relève.
- Le duel finit au K.O., et seulement au K.O. (G4 gardée).
- Comme aujourd'hui, la simulation est déterministe : la même graine donne le même duel. Elle est calculée en entier avant d'être montrée, ou pas à pas
  en semi-automatique.

## 2. Les actions et les PA

- **L'attaque simple** : 1,2 s de charge à Vivacité 10 ; puissance 6 pour Ren (DB5-5 gardée). Quand elle touche (gardée ou non), elle donne **+1 PA**
  (DB-3 gardée).
- **Les compétences** : celles du catalogue d'aujourd'hui, l'attaque puissante comprise (CH1), quatre emportées. Chacune garde :
  - son temps de charge à son niveau (CH-1 gardée) ;
  - son coût en PA (de 1 à 4) ;
  - sa puissance (l'Estoc 120, les autres au prorata de leur temps de charge, DB5-1 gardée) ;
  - **sa recharge, 5 × son temps de charge** (DB5-3 gardée).
- **Les PA** : 1 au départ (CB-5), 5 au plus (C2-3) ; l'attaque simple les gagne, les compétences les paient. C'est le choix proposé : les PA
  disent *quoi* lancer, la ligne de temps dit *quand* (proposition 1 de la Passe AU5). Les deux autres voies mesurées (§ 12.2) : pas de PA, les
  compétences limitées par leur seule recharge ; ou +1 PA toutes les 3 s.
- **La défense et le soutien** (Rempart, Ferveur et les autres) gardent leurs effets : moins de dégâts et de jauge reçus, ou plus de dégâts et de jauge
  donnés, pendant leur durée.

## 3. La garde et l'esquive : des réactions données par les stats

- **Aucune sixième stat.** Les cinq stats gardent leur rôle (DB7-1) et deux en prennent un second, visible (proposition 2 de la Passe AU5) :
  - **l'esquive vient de la Vivacité** : 12 % × 2·Viv du défenseur / (Viv du défenseur + Viv de l'attaquant), soit 12 % à Vivacité égale, de 0 à 24 % ;
  - **la garde vient de la Défense** : 35 % × 2·Déf du défenseur / (Déf du défenseur + Atq de l'attaquant), soit 35 % à égalité, de 0 à 70 %.
- Les deux formules ont la forme de celle des dégâts (DB7-1) : un rapport, sans seuil caché. **La fiche de match montre les deux chances.**
- Un coup esquivé ne fait rien. Un coup gardé perd 80 % de ses dégâts (DB5-2) et ajoute deux fois sa part à la jauge de celui qui garde (DB9).
- **La zone de charge expose** : pendant la charge d'une compétence (tout sauf l'attaque simple), on ne garde ni n'esquive. Une longue charge coûte
  donc quelque chose, et le bon moment pour lancer une grosse compétence se lit sur la ligne de temps : quand l'adversaire charge la sienne, ou quand il
  est rompu.
- **Proposé : la garde ×2 contre une compétence que l'on voit venir** (sa barre de charge l'annonce ; tout sauf l'attaque simple ; 90 % au plus).
  C'est la « légère alerte surtout pour les compétences » de l'atelier CB1 (G5, CB-6) devenue une règle, et c'est elle qui donne un sens au
  semi-automatique (§ 6) : sans elle, choisir le moment ne rapporte rien (mesuré, § 12.3).
- Les autres voies mesurées (§ 12.2, § 12.3) : les mêmes chances contre tous les coups ; les compétences vues venir toujours gardées, sans esquive (le
  bon moment rapporte alors tout) ; aucune réaction, seules les compétences défensives et l'équipement protégeant.
- Un rival qui esquive aujourd'hui (Vessa 35 %, Cassius 20 %, C3) peut garder ce trait, ajouté à sa chance et dit sur la fiche de match.

## 4. La jauge et la rupture

- **Une seule règle pour les deux** (G3 gardée). Chaque coup qui porte remplit la jauge de la cible : un dixième de sa puissance pour l'attaque simple,
  un quart pour une compétence (les compétences d'abord, DB-5 gardée ; Tourbillon et Fracas ×2,5) ; × 10 / Endurance de la cible (DB7-1 gardée).
- **La rupture reste celle de DB5-4** (gardée) : une jauge de 70, l'étourdi 10 s, les dégâts reçus ×2 ; la jauge se vide lentement avec le temps,
  deux fois moins vite qu'avant DB11-1.
- **La riposte au 3e coup (DB-2) n'a plus de raison d'être** : elle répondait au martelage de l'attaque simple d'un joueur qui jouait au clavier. Un
  duel joué par l'ordinateur ne martèle pas. La retirer est une décision **A3**.

## 5. Les rivaux

- Ils suivent la même boucle (§ 1). **Leur kit fait leur identité** : leur attaque simple (son temps de charge vient de leur niveau d'aujourd'hui,
  Tobin lent, Vessa vive), leur coup puissant, leurs deux ou trois compétences de C3 (Chute de Fer, Coup d’épaule des docks… ; une compétence offensive charge
  d'autant plus longtemps qu'elle frappe fort).
- Ils n'ont pas de PA : leurs compétences reviennent par leur recharge, comme aujourd'hui (CB-1).
- Leur IA garde les habitudes de C3 : une compétence prête une fois sur trois environ, leur coup puissant dans la part qu'il a aujourd'hui, leur
  défensive quand leur jauge passe la moitié.
- Leurs fiches de stats restent celles de DB7-5 (gardée). Leur croissance au fil du tournoi est l'objet du § 9.

## 6. Trois façons de décider, une seule simulation

- **L'IA** joue les rivaux et les combats hors écran.
- **L'automatique** joue Ren selon sa préparation, dans l'ordre du bot d'aujourd'hui : la défensive quand sa jauge passe la moitié, le soutien
  quand il n'en a pas, la compétence offensive la plus forte qu'il peut payer, sinon l'attaque simple.
- **Le semi-automatique** : le joueur choisit quand lancer chaque compétence (une touche par compétence, ou un clic) ; elle part au prochain choix de
  Ren, c'est-à-dire dès que sa charge en cours est partie. Le reste est automatique. Il ne demande pas de refaire la simulation.
- Mesuré (§ 12.3) : avec la garde ×2 contre une compétence vue venir, un semi-automatique attentif (les compétences quand l'adversaire est rompu ou
  charge la sienne) gagne 75 % des titres contre 43 % pour l'automatique ; joué au hasard, 10 %. Avec les mêmes chances contre tous les coups,
  l'attentif fait moins bien que l'automatique (23 % contre 37 %) : le bon moment ne rapporte que si la défense le récompense.
- Proposé : l'automatique par défaut, le semi-automatique au choix.

## 7. Ce que le joueur prépare

- **Le kit** : les quatre compétences emportées et leur ordre de priorité, que l'automatique suit (il lance la première qu'il peut payer quand elle
  est prête).
- **Aucun kit ne doit écraser les autres.** Mesuré (§ 12.6), comme dans le duel d'aujourd'hui : quatre offensives battent nettement le kit de départ
  (99 / 100 / 99 % contre 74 / 74 / 38 % de la poule à la finale), Rempart et Ferveur valent moins qu'une offensive. Proposé : à la construction, les
  compétences se recalent pour que les kits restent dans une bande d'une dizaine de points sur des parties entières (les défensives et le soutien
  valent une offensive ; le coût en PA suit ce que la compétence rapporte).
- **L'équipement en points** (DB7-2 gardée), **l'entraînement** (+1 à la stat choisie pour le prochain combat, ou +20 PV, DB7-3 et DB11-5 gardées),
  **la vigueur** (+24 PV par victoire, DB7-4 et DB11-6 gardées), **les niveaux des compétences** (l'exercice au sable).
- **L'information** : le style et les compétences de l'adversaire, sa forme, sa préparation, sur la fiche de match.
- **La fiche de match** dit tout ce qui décide : les stats des deux, les chances de garde et d'esquive, la préparation du rival, sa forme du jour.

## 8. La durée et la façon de regarder

- Le duel se montre en entier à ×1, avec **×2** et **« Passer au résultat »**.
- La durée naît des PV : plus ils sont hauts, plus le duel laisse voir la préparation agir (des compétences, une rupture, un retournement). Mesuré
  (§ 12.4) : les PV de chacun ×1,5 (la courbe B) donnent 98 / 118 / 143 s de médiane en poule, au tableau et en finale ; ×2 donne 133 / 157 / 186 s,
  près de vingt compétences et une ou deux ruptures par duel.
- **Proposé : PV ×2**, soit DB5 (« en 2 et 5 min », A3) tenue sans la changer, la finale la plus longue (l'épique de DB5-7). Plus court change DB5.

## 9. La courbe : partir du joueur que l'on peut être

Le problème de l'opérateur vient de là (journal Passe AU5) : les rivaux grandissent par multiplicateurs (PV ×1,7 puis ×3,5, +3 aux stats, la
Vivacité rendue au tableau) et par leur préparation cachée (×1,09 à ×1,25 sur leurs coups) ; Ren grandit par petits ajouts ; la courbe d'aujourd'hui
supposait ses compétences au niveau 3, qu'aucun joueur du laboratoire n'atteint.

**Mesuré dans le prototype (§ 12.1) : la même croissance donne la même falaise**, quelle que soit la façon de combattre. La refonte refait donc la
courbe, dans cet ordre :
1. **Le joueur de référence** : celui qui prépare normalement, mesuré dans des parties entières (le planificateur du laboratoire, qui fait aussi
   vérifier son équipement par Hilde et exerce les compétences qu'il emporte). Ses stats à chaque étape sont au § 12.1.
2. **Les chances visées** pour lui (proposé : poule 85 %, demi-finale 65 %, finale 50 %, soit un titre sur trois environ ; un joueur qui ne prépare
   pas perd presque toujours au tableau).
3. **Les rivaux calés dessus, sur des parties entières** (graines de calage, puis graines tenues à part), leur préparation comprise.
4. **Leur croissance dite simplement** :
   - **leur Vivacité ne saute plus au jour 6** : celle de la poule (DB11-2) est gardée tout le tournoi (sinon leur rythme bondit de 43 % au tableau,
     et il faudrait leur retirer des PV pour compenser : mesuré) ; **A3** (DB11-2 et DB7-6) ;
   - **leur préparation devient des points visibles** sur la fiche de match (+1 en Attaque par 25 de préparation au-dessus de 20), au lieu d'un
     multiplicateur caché ;
   - **leurs PV** : inchangés au tableau, ×1,4 en finale (la courbe B, § 12.1) ; la finale reste le plus long des combats.
5. **Mesuré sur graines tenues à part** (§ 12.1) : le joueur de référence gagne 35 à 37 % des titres, l'inactif 0 %, le diligent 3 %, le curieux
   18 %, le planificateur sans ses deux habitudes 13 %.

**La direction de l'opérateur après la première version de la fiche** (11/11/2026, mot pour mot, journal Passe AC2) : « Oui mais donc il faut faire un
travail concret pour augmenter les chances... deja avec la preparation et l'augmentation des equipements donc des stats cela doit ameliorer les
chances... donc si il y a probleme on doit donner des equipements plus impactant favorisant les chances au joueur que ce sooit les PV ou les 5 stats puis
le jeu doit aussi etre suffisamment structure comme un rpg pour mettre en place les bons adversaires aux bons endroits/moments pour que le defi soit
reelle mais toujours controle ». Deux propositions en sortent (§ 12.7) :

6. **Des équipements qui pèsent** (fiche AC-19) : les points de chaque pièce et de la forge doublés (DB7-2, A3), puis la courbe recalée sur la cible
   choisie. Mesuré : avec la croissance d'aujourd'hui, même ×6 ne donne aucun titre ; avec la courbe B sans recalage, ×1,5 donne 58 % de titres à la
   référence, ×2 75 %, ×3 92 % ; recalée sur ×2, la courbe laisse les rivaux grandir davantage (PV ×1,14 au tableau, ×1,65 en finale) pour la même cible,
   et le joueur qui s'équipe peu perd plus.
7. **Une marche par combat** (fiche AC-20) : chaque adversaire a la force du moment où le joueur le rencontre (la poule du plus faible au plus fort, puis
   la demi-finale, puis la finale), chacun garde son style (kit, rythme, forme de stats) et son rang parmi les autres à ±10 points de la marche ; les
   fiches de DB7-5 (A3) deviennent des formes, la force venant du moment. Mesuré sur parties entières (§ 12.7) : la référence 98 / 92 / 88 / 73 / 77 %
   du jour 2 à la finale, 55 % de titres ; le diligent 97 / 58 / 67 / 34 % jusqu'à la demi-finale ; l'inactif 90 / 33 / 23 / 8 %. Ranger seulement la
   poule ne suffit pas (Vessa devient la quatrième, la demi-finale devient facile même pour l'inactif). Dans le prototype la marche ne règle que les
   PV, ce qui rend les fiches illisibles (Tobin 1 094 PV en poule, Marek 497) : à la construction, elle se répartit sur toutes les stats.

## 10. La part du hasard

- Sur ~100 actions, les chances de garde et d'esquive se moyennent : le prototype sans autre hasard rend les combats entre rivaux presque joués
  d'avance (le moins fort gagne 2 % du temps, contre 7 % dans la course hors écran d'aujourd'hui ; § 12.5).
- Proposé : **une forme du jour**, tirée avant chaque combat pour chacun (ses coups ×1 ± 15 %), **dite sur la fiche de match**. Elle rend des
  surprises au niveau d'aujourd'hui (7 %), sans point caché. Un coup critique, mesuré, ne change rien : il se moyenne aussi.

## 11. Les combats hors écran

- **La même simulation** que les combats vus, l'IA des deux côtés (contrat tournoi § 6 : « du même modèle de stats/règles »). La course d'aujourd'hui
  (`V2_RACERS`, calibrée à part) disparaît.
- Coût mesuré : 0,08 ms par duel dans Node (§ 12.5) ; les quatre combats hors écran d'une journée se calculent sans délai visible.

## 12. Les mesures (prototype, Node ; `node tools/auto-duel-lab.mjs …`)

Mesuré par la Passe AC1 (les commandes exactes au journal). « Parties entières » : la boucle d'`autoplay` de `src/tournament/lab.ts`, les combats du
joueur et ses défis joués dans le prototype, les combats hors écran par la course d'aujourd'hui ; graines de calage 1 à 40, **graines tenues à part 101
à 160**. « La référence » : le planificateur du laboratoire, qui fait aussi vérifier son équipement par Hilde (le matin d'un combat du tableau, ou après
un signe) et exerce les compétences qu'il emporte. **La courbe B** : `hpScale=1.5`, les rivaux à leur Vivacité de poule tout le tournoi, leur
préparation en points d'Attaque (+1 par 25 au-dessus de 20), leur puissance ×0,988, leurs PV ×1,015 au tableau et ×1,384 en finale, sans point de plus
par étape. Les nombres sont ceux d'un prototype ; un bot n'est pas une personne.

### 12.1 La courbe

Les joueurs que le laboratoire est vraiment (`refs`, graines 1 à 30, le duel d'aujourd'hui décidant des victoires) :

| Politique | Poule | Tableau | Finale |
|---|---|---|---|
| inactif | 300 PV, 10 / 10 / 10 / 10 | 278 PV (blessé) | — |
| diligent | 324 PV, Atq 11, Déf 12 | 372 PV, 11 / 11 | 396 PV (1 finaliste) |
| curieux | 372 PV, Atq 10, Déf 12, End 12 | 478 PV, Déf 13,5 | 550 PV |
| planificateur | 324 PV, Atq 14, Déf 13, End 10, Viv 9,5 | 390 PV | 414 PV, 16,5 / 14 / 12 / 9,5 |

Les compétences restent au niveau 1 (le planificateur finaliste a la sienne au niveau 3). La préparation des rivaux rencontrés : 51 à 57 en poule (coups
×1,13), 88 à 91 au tableau (×1,22), 100 en finale (×1,25).

La même croissance qu'aujourd'hui dans le prototype (duels isolés, la puissance des rivaux réglée pour la poule) : le planificateur 66 / 0 / 0 % en poule,
au tableau et en finale ; même la puissance des rivaux à moitié ne rend que 17 % au tableau et 2 % en finale. **La falaise est dans la courbe.**

Calages (`fit`, sur parties entières de la référence) :

| Croissance (et préparation) | Puissance | Tableau | Finale | Référence : titres / demi / finale (101-160) |
|---|---|---|---|---|
| A : Vivacité de poule gardée, +1 au tableau, +2 en finale, préparation en points | ×0,988 | PV ×0,868 | PV ×1,195 | 45 % / 84 % / 55 % |
| **B : Vivacité de poule gardée, aucun point par étape, préparation en points** | ×0,988 | **PV ×1,015** | **PV ×1,384** | **35 % / 67 % / 54 %** |

A et B tiennent la poule ; B tient aussi la demi-finale sur les graines tenues à part, et sa croissance se dit en une phrase. Avec la Vivacité rendue au
tableau (DB11-2 telle quelle), un calage sur duels isolés demande au contraire des PV ×0,58 à ×0,68 au tableau, des rivaux plus faibles qu'en poule.

Sur la courbe B, graines 101 à 160 :

| Politique | Titres | Poule | Demi-finale | 3e place | Finale | Durées méd. poule / tableau / finale |
|---|---|---|---|---|---|---|
| inactif | 0 % | 48 % | 2 % | 11 % | 0 sur 1 | 102 / 84 / 122 s |
| diligent | 3 % | 68 % | 18 % | 49 % | 20 % (10) | 104 / 115 / 126 s |
| curieux | 18 % | 78 % | 47 % | 79 % | 42 % (26) | 104 / 127 / 190 s |
| planificateur | 13 % | 85 % | 42 % | 94 % | 32 % (25) | 97 / 111 / 148 s |
| **référence** | **35 %** | 85 % | 67 % | 74 % | 54 % (39) | 97 / 118 / 143 s |

Dans ces parties, la demi-finale du joueur se joue surtout contre Orla (35 fois sur 50 pour le planificateur sur la courbe A), et non contre Vessa comme
avec le duel d'aujourd'hui : un calage sur des duels isolés « contre Vessa » se trompait de sens (il disait les rivaux du tableau faciles).

### 12.2 Les règles (courbe B, avant recalage ; `variants`, la référence et l'inactif)

| Variante | Titres réf. / inactif | Durées poule / tableau / finale | Compétences de Ren | Ruptures adv. / Ren | Retournements |
|---|---|---|---|---|---|
| R0 (la base des variantes : mêmes chances contre tous les coups) | 37 / 0 % | 98 / 118 / 143 s | 14 | 1,10 / 0,09 | 5,92 |
| compétences vues venir toujours gardées | 37 / 0 % | 110 / 131 / 167 s | 15 | 1,76 / 0,44 | 6,04 |
| aucune réaction | 37 / 0 % | 88 / 106 / 114 s | 11 | 0,99 / 0 | 6,91 |
| la charge n'expose pas | 27 / 0 % | 127 / 149 / 173 s | 17 | 1,49 / 0,38 | 4,67 |
| sans PA (recharges seules) | 90 / 2 % | 88 / 103 / 120 s | 13 | 1,65 / 0,01 | 3,25 |
| +1 PA toutes les 3 s | 32 / 0 % | 103 / 124 / 144 s | 14 | 1,07 / 0,08 | 6,12 |
| sans recharge | 100 / 12 % | 72 / 83 / 107 s | 13 | 1,22 / 0 | 3,67 |
| rupture 6 s ×1,5 | 22 / 0 % | 102 / 120 / 134 s | 14 | 1,14 / 0,12 | 6,25 |
| sans rupture | 15 / 0 % | 99 / 111 / 126 s | 11 | 0 / 0 | 6,72 |
| forme du jour ±15 % | 42 / 0 % | 98 / 112 / 138 s | 13 | 1,13 / 0,08 | 5,72 |
| forme ±15 % et traits d'esquive (×0,7) | 38 / 0 % | 103 / 113 / 140 s | 14 | 1,10 / 0,09 | 5,69 |
| croissance d'aujourd'hui (préparation en multiplicateur) | 0 / 0 % | 99 / 73 / — s | 11 | 0,66 / 0,41 | 3,91 |
| Vivacité rendue au tableau (DB11-2 telle quelle) | 0 / 0 % | 98 / 92 / 105 s | 12 | 0,90 / 0,21 | 4,92 |
| préparation en multiplicateur caché | 7 / 0 % | 99 / 112 / 136 s | 13 | 0,96 / 0,31 | 5,51 |

Ren est rarement rompu (0,1 par duel) : son Rempart, lancé quand sa jauge passe la moitié, le protège.

### 12.3 Les façons de décider (courbe B, titres de la référence)

| Défense | Automatique | Semi, attend les fenêtres | Semi, jamais assis sur 5 PA | Semi, au hasard |
|---|---|---|---|---|
| mêmes chances contre tous les coups | 37 % | 23 % | 27 % | 12 % |
| **garde ×2 contre une compétence vue venir** | **43 %** | **75 %** | 32 % | **10 %** |
| garde ×2,5 | 53 % | 93 % | 45 % | 23 % |
| compétences vues venir toujours gardées | 37 % | 100 % | 48 % | 15 % |
| aucune réaction | 37 % | 0 % | — | 5 % |

« Attend les fenêtres » : une compétence seulement quand l'adversaire est rompu ou charge la sienne (exposé). « Jamais assis sur 5 PA » : la même chose,
et il lance la plus forte dès que ses PA sont pleins. « Au hasard » : une compétence prête sur trois lancée sans regarder. [KO de modèle, corrigé] Le
premier modèle du semi-automatique attentif ne lançait rien hors des fenêtres : le rival n'était jamais rompu, les fenêtres ne venaient pas (18 % de
titres sur la courbe A) ; il reste mesuré sous le nom « wait ».

### 12.4 La durée (courbe B, la référence)

| PV de chacun | Durées méd. poule / tableau / finale | Compétences de Ren par duel | Ruptures adv. | Retournements | Titres réf. |
|---|---|---|---|---|---|
| ×1 | 67 / 74 / 86 s | 8 | 0,59 | 5,27 | 33 % |
| ×1,5 | 98 / 118 / 143 s | 14 | 1,10 | 5,92 | 37 % |
| ×2 | 133 / 157 / 186 s | 18 | 1,55 | 6,53 | 30 % |

### 12.5 Le hasard et les combats hors écran (`offscreen`, toutes les paires de rivaux aux trois étapes, 30 à 40 graines)

| Variante | Chance moyenne du moins fort | Même favori que la course |
|---|---|---|
| les stats seules | 2,3 % | 96 / 126 |
| coup critique 10 %, ×1,5 | 2,4 % | 96 / 126 |
| forme du jour ±10 % | 3,7 % | 96 / 126 |
| forme du jour ±20 % | 7,8 % | 97 / 126 |
| forme ±15 % et traits d'esquive | 7,1 % | 98 / 126 |
| la course d'aujourd'hui | 7,4 % | — |

Coût : 0,08 à 0,10 ms par combat dans Node.

### 12.6 Les kits (duels isolés, la référence de chaque étape, contre les adversaires réellement rencontrés : Vessa, Orla, Cassius ; Orla surtout en demi-finale ; Marek en finale ; courbe B, 60 graines)

| Kit | Automatique : poule / tableau / finale | Semi attentif |
|---|---|---|
| départ : Taille éclair, Estoc, Rempart, Ferveur | 74 / 74 / 38 % | 72 / 64 / 33 % |
| Attaque puissante, Taille éclair, Estoc, Ferveur | 96 / 97 / 71 % | 94 / 96 / 69 % |
| quatre offensives : Taille éclair, Fente, Tourbillon, Estoc | 99 / 100 / 99 % | 99 / 100 / 100 % |
| Fracas, Taille éclair, Estoc, Rempart | 100 / 100 / 100 % | 100 / 100 / 100 % |
| défensif : Taille éclair, Rempart, Peau de fer, Ferveur | 64 / 34 / 25 % | 62 / 38 / 25 % |
| Feinte, Taille éclair, Estoc, Ferveur | 98 / 99 / 73 % | 98 / 96 / 78 % |

### 12.7 L'équipement et les marches (Passe AC2 ; parties entières, graines 101 à 160)

L'équipement (`KIT.gearK` : les points de chaque pièce et de la forge multipliés), titres :

| Points de l'équipement | Courbe | Référence | Diligent | Inactif |
|---|---|---|---|---|
| ×1 à ×6 | croissance d'aujourd'hui | 0 % (demi-finale 0 %) | 0 % | — |
| ×1 | B | 37 % | 3 % | 0 % |
| ×1,5 | B | 58 % | 3 % | 0 % |
| ×2 | B | 75 % | 5 % | 0 % |
| ×3 | B | 92 % | 8 % | 0 % |
| ×2 | C : recalée sur ×2 (puissance ×1,038, tableau PV ×1,142, finale ×1,653) | 25 % | 2 % | 0 % |

Sur la courbe C : le curieux 10 % (18 % sur la courbe B), le planificateur 13 %.

Le niveau des compétences pèse lourd : contre Orla au jour 4 (courbe B), 60 états du planificateur rejoués sur 40 graines chacun : Taille éclair au
niveau 1, 19 % ; au niveau 2, 56 %. C'est ce qui sépare le duel isolé (au niveau 1) des parties entières (où le planificateur l'exerce parfois avant le
jour 4). [?] Sur ces 60 états, la graine du jeu donne 50 % de victoires contre 35 % en moyenne sur 40 autres graines : à la limite du hasard sur 60
parties, non expliqué.

Les marches (`stairs` puis `games --band`) :

| Structure | Référence : j2 / j4 / j5 / demi / finale | Titres réf. | Diligent : j2 / j4 / j5 / demi | Inactif : j2 / j4 / j5 / demi |
|---|---|---|---|---|
| fiches et ordre d'aujourd'hui (courbe B) | 100 / 55 / 100 / 68 / 55 % | 37 % | 100 / 12 / 92 / 18 % | 97 / 5 / 43 / 2 % |
| la poule du plus faible au plus fort, fiches gardées | 100 / 100 / 65 / 95 / 51 % | 48 % | 100 / 100 / 23 / 85 % | 97 / 85 / 5 / 59 % |
| une marche par combat sans écart (ordre d'aujourd'hui) | 98 / 98 / 83 / 65 / 85 % | 55 % | 97 / 78 / 43 / 25 % | 90 / 58 / 15 / 2 % |
| **une marche par combat, ±10 points, la poule rangée** | **98 / 92 / 88 / 73 / 77 %** | **55 %** | **97 / 58 / 67 / 34 %** | **90 / 33 / 23 / 8 %** |

Les marches sont calées sur des duels isolés (la référence au niveau 1 des compétences) pour viser 95 / 85 / 75 / 65 / 50 % ; les parties entières tombent
au-dessus (des compétences montent). En poule, sans les marches, la référence bat Tobin 100 %, Vessa et Cassius 99 %, Ilse 88 %, Rhosk 78 %, Orla 26 %,
Marek 13 % (duels isolés, niveau 1).

## 13. Ce que la refonte remplace, garde et retire

- **Remplacés** : la commande à trois touches et sa charge (`src/combat/charge.ts`, `v2duel.ts`), le bot du duel (`bot.ts`), la course hors écran
  (`profiles.ts`, `V2_RACERS`), le HUD du duel (`DynamicHud.ts`), la fiche de match, la page des compétences, le guide « Le duel » et « Préparer un
  combat », le tutoriel du premier duel (TU4), les touches du duel au remappage (RM3) et à la manette (MN2), les couches musicales qui suivent le
  joueur (règle F, SN14), les effets par action (FX, gardés mais rattachés aux nouveaux moments), les outils `duel-balance`, `arena-scene-check`,
  `attack-spam-proof`, la politique des bots du laboratoire, les paramètres d'essai du duel (`input=keys`, `dyn=`, `fx=off`, `combat=dynamic`).
- **Gardés** : les cinq stats et leurs formules, les fiches des rivaux, l'équipement en points, l'entraînement, la vigueur, les compétences et leurs
  niveaux, les PA, les recharges, la rupture, les feuilles de combat cuites des combattants et leurs animations, l'arène et ses gradins, le son des
  coups et de la foule.
- **Retirés** : la riposte (DB-2, A3), la garde à 90 % des rivaux dans leurs pauses (DB5-2), la priorité de l'adversaire pendant sa séquence (G3,
  CB-4 : il n'y a plus de séquence jouée contre le joueur), le « repoussé » (CB-3).

## 14. Les contrats et les décisions A3 touchées

- **Contrat projet § 6.1** (déjà amendé par CB-8, AV-5, CH1) : sa première phrase décrit la commande à trois touches. Texte proposé (décision **A3**) :
  « Le combat est un « tour par tour dynamique » dont le format de départ est 1 contre 1, joué par l'ordinateur : le temps ne s'arrête pas ; chaque
  combattant choisit une action et la charge sur une ligne de temps, puis elle part, la Vivacité réglant la charge ; les compétences sont payées en
  points d'action et réglées par leur niveau ; la garde et l'esquive sont des réactions que donnent la Défense et la Vivacité ; le joueur prépare le
  duel et, en semi-automatique, choisit quand lancer ses compétences (spécification : briefs/combat-auto.md). » Version 3 (fiche AC-19) : « … joué par
  l'ordinateur selon la préparation du joueur : … puis elle part, en un coup ou en enchaînement, la Vivacité réglant la charge ; … la garde et l'esquive
  sont des réactions que donnent la Défense et la Vivacité (spécification : briefs/combat-auto.md). », sans le semi-automatique tant qu'il n'est pas retenu. Le second alinéa (« lisible,
  tactique, rapide à comprendre, suffisamment profond pour valoriser la préparation… ») ne change pas.
- **Contrat tournoi § 6** : tenu mieux qu'aujourd'hui (la même simulation hors écran).
- **Décisions A3 gardées** : DB5-3 (la recharge), DB5-4 (la rupture), DB7-1 (les cinq stats et les formules), DB7-3 et DB11-5 (l'entraînement),
  DB7-4 et DB11-6 (la vigueur, Ren 300) ; DB7-2 (l'équipement en points) et DB7-5 (les fiches des rivaux) dans leur principe.
- **Décisions A3 que la refonte demande à changer** (chacune sur la fiche) : DB-2 (la riposte retirée), DB7-6 et DB11-2 (la croissance des rivaux,
  leur Vivacité de poule gardée tout le tournoi), le § 6.1 ; et, depuis la direction de l'opérateur (Passe AC2), DB7-2 (les points de l'équipement doublés, AC-19) et DB7-5 (les fiches
  devenues des formes, la force venant du moment, AC-20) ; DB5 (la durée) seulement si l'opérateur veut un autre temps que « 2 et 5 min ».

## 15. L'ordre de construction (après la fiche)

1. **La simulation** dans `src/combat/` (pure, testée contre des oracles), son IA, les combats hors écran, le laboratoire et la courbe calée sur des
   parties entières.
2. **L'arène montre le duel** : la ligne de temps (deux barres de charge), les PV, les jauges, les PA, les quatre compétences et leurs recharges,
   ×2 et « Passer » ; la fiche de match (les deux fiches, les chances, la préparation, la forme).
3. **Le semi-automatique** (touches, manette, remappage), le guide et le tutoriel du premier duel.
4. **Le son et les effets** sur les nouveaux moments.
5. **Le retrait** de l'ancien duel et de ses outils.

Chaque lot se prouve (tests, laboratoire, preuves dans le navigateur) et se fusionne ; l'essai de l'opérateur suit le lot 2 ou le lot 3, selon la fiche.

---

## 16. Le modèle complet (version 3, journal Passe AC3)

**Les mots de l'opérateur** (11/11/2026, mot pour mot, journal Passe AC3) : « cela semble deja plus prometteur car finalement on est similaire a un
match de chevaux ou nous devons prepaprer nos joker le mieux possible pour maximiser ces chances de victoires et chaque courses il jouerai contre les
meilleurs au fur et a mesure. dans notre cas on peut faire en sorte que les matchs de poules donnent des adversaires au niveau similaire meme si ils ont
des stats propres a leur specifite. » ; « les rivaux grsndissent surtout petit a petit en phase de groupe mais grandement en phase finale, ce qui est
coherent au jeu » ; « mais dans nos actions de combats on peut tres bien dans une simulation avoir des choregraphies/combos d'attaques ou on enchaine 2-3
coups par exemple bref il faut vraiment que notre simulation de combat soit diversifier et que cela se repercute dans notre preparation avec nos
equipements accessoires competences> » ; « Met totalement a jour la fiche pour soumettre des infos coherentes ».

### 16.1 Les règles du modèle complet

- **La ligne de temps** (§ 1), inchangée.
- **Les enchaînements** : une action peut porter plusieurs coups, chacun gardé ou esquivé à part, `gap` secondes l'un après l'autre ; une rupture coupe
  l'enchaînement de celui qui est rompu. L'attaque simple de Ren dépend de son arme (l'épée d'entraînement 2 coups de 0,55, la lame importée 2 coups
  de 0,62, le sabre de duelliste 3 coups de 0,42 plus rapides) ; Taille éclair frappe 2 fois, Tourbillon 3 fois ; les rivaux retrouvent leurs combos
  d'aujourd'hui (`DYN_PROFILES` : 2 à 5 coups, chacun trois quarts d'un coup simple, dans leur part d'aujourd'hui). +1 PA une fois par attaque simple.
- **La défense** (§ 3) : les stats, la garde ×2 contre une compétence vue venir, la charge qui expose (et son propre enchaînement aussi), les traits des
  rivaux d'aujourd'hui (`V2_FOES` : l'esquive de Vessa et de Cassius ajoutée à leur chance, la moitié de la garde de Marek, Ilse, Cassius, Orla, Rhosk).
- **Les PA, les recharges (DB5-3), la rupture (DB5-4)** gardés ; la riposte (DB-2) retirée ; une forme du jour ±15 % dite sur la fiche.
- **L'automatique qui place ses soutiens** (`autoSmartDecider`) : la défensive quand l'adversaire charge un gros coup qu'elle couvrira, ou quand sa
  jauge passe les deux tiers ; le soutien seulement quand une compétence offensive peut suivre (ses PA, sa recharge) ou quand l'adversaire est rompu ;
  sinon la plus forte compétence offensive qu'il peut payer, sinon l'attaque simple. Le joueur règle ses quatre compétences et leur ordre.
- **L'équipement ×2** : chaque point de chaque pièce et de la forge doublé (DB7-2, A3).
- **La course** : chaque rival garde la forme de sa fiche (DB7-5), ramenée à un niveau commun en poule (PV, Attaque, Défense, Endurance du même facteur,
  calé pour que le joueur de référence du jour 2 batte chacun 92 fois sur 100), sa Vivacité de poule gardée tout le tournoi ; puis +10 % à chaque tour
  de poule, ×1,267 au tableau, ×1,533 en finale ; sa préparation en points d'Attaque visibles (+1 par 25 au-dessus de 20).
- **La durée** : les PV de chacun ×2 (DB5 tenue).
- **Le calage** (`level`) : les facteurs de poule sur duels isolés contre la référence du jour 2 (300 PV, Atq 17, Déf 11 : l'équipement ×2), le tableau
  et la finale sur parties entières de la référence (graines 1 à 80 ; demi-finale 65 %, finale 50 %), vérifiés sur les graines 101 à 160.

| Rival | facteur | poule (tour 1 → 3) | tableau | finale |
|---|---|---|---|---|
| Vessa | ×0,974 | 487 PV, Atq 6,8 → 584, 8,2 | 617, 8,6 | 747, 10,5 |
| Tobin | ×1,333 | 693, 12,0 → 832, 14,4 | 878, 15,2 | 1 063, 18,4 |
| Cassius | ×1,084 | 607, 11,9 → 728, 14,3 | 769, 15,1 | 931, 18,3 |
| Orla | ×0,877 | 526, 10,5 → 631, 12,6 | 667, 13,3 | 807, 16,1 |
| Ilse | ×0,987 | 612, 9,9 → 734, 11,8 | 775, 12,5 | 938, 15,1 |
| Marek | ×0,826 | 537, 10,7 → 644, 12,9 | 680, 13,6 | 823, 16,5 |
| Rhosk | ×0,948 | 664, 11,4 → 796, 13,7 | 841, 14,4 | 1 017, 17,4 |

(Les PV avant le ×2 de la durée ; chaque Défense et Endurance du même facteur que l'Attaque.)

### 16.2 Les mesures du modèle complet (parties entières, graines 101 à 160)

Les joueurs :

| Politique | Jour 2 | Jour 4 | Jour 5 | Demi-finale | 3e place | Finale | Titres | Durées poule / tableau / finale |
|---|---|---|---|---|---|---|---|---|
| référence | 92 % | 92 % | 65 % | 73 % | 94 % | 51 % (43) | **37 %** | 161 / 190 / 213 s |
| planificateur | 92 % | 92 % | 65 % | 47 % | 87 % | 21 % (28) | 10 % | 161 / 175 / 231 s |
| curieux | 87 % | 65 % | 15 % | 12 % | 19 % | 0 sur 5 | 0 % | 189 / 213 / 282 s |
| diligent | 88 % | 42 % | 2 % | 0 % | 2 % | — | 0 % | 172 / 171 / — s |
| inactif | 57 % | 13 % | 2 % | 0 % | 0 % | — | 0 % | 153 / 126 / — s |

Un duel de la référence : 19 compétences, 172 coups portés (les deux), 1,52 rupture du rival et 0,29 de Ren, 7,3 retournements.

Les règles (`variants`, une règle changée, avant recalage ; titres référence / inactif) : le modèle 37 / 0 % ; mêmes chances de garde partout 18 ;
garde toujours sur alerte 48 ; aucune réaction 13 ; la charge n'expose pas 5 (duels de 244 / 287 / 321 s) ; sans PA 43 (4,9 retournements) ; PA par le
temps 47 ; sans recharge 70 ; rupture 6 s ×1,5 10 ; sans rupture 5 ; sans forme du jour 25 ; sans enchaînements 70 (108 coups, 6,2 retournements) ; sans
les traits des rivaux 62 ; l'automatique d'aujourd'hui 2 % ; PV ×1 27 % (80 / 93 / 110 s) ; PV ×1,5 33 % (122 / 138 / 157 s) ; l'équipement ×1 0 %
(poule 56 %), ×1,5 7 %, ×3 72 % ; la croissance d'aujourd'hui 0 % ; la courbe B des Passes AC1-AC2 85 % ; la montée de poule à +5 % 45 % (poule du
diligent 63 %, de l'inactif 30 %) ; la préparation des rivaux en multiplicateur caché 0 %.

Le semi-automatique construit sur l'automatique qui place ses soutiens (`semiSmartDecider`) : attentif 2 %, distrait 3 % (l'automatique 37 %) ; avec la
garde toujours sur alerte, 12 et 8 % (l'automatique 48 %). [?] Garder une compétence pour un bon moment coûte plus que le moment ne rapporte dans ce
modèle ; ce n'est pas un verdict sur le mode, seulement sur ces deux façons de le jouer.

L'écart de rang entre rivaux (`--spread=8`, la poule seule recalée) : la référence 25 % de titres (98 / 85 / 68 / 71 / 37 %), le curieux 0 %,
l'inactif 82 / 5 / 0 % en poule ; entre rivaux, le moins fort gagne 21,8 % (32,4 % sans écart, 24,8 % sans forme du jour, 7,4 % dans la course
d'aujourd'hui) ; le même favori que la course dans 82 paires sur 126 (49 sans écart).

La préparation contre chaque rival (duels isolés, la référence de chaque étape, 60 graines) : au tableau, le kit de départ fait 5 à 27 % avec
l'automatique d'aujourd'hui, 52 à 88 % avec celui qui place ses soutiens. À la finale :

| Préparation | Tobin | Vessa | Cassius | Ilse | Rhosk | Orla | Marek |
|---|---|---|---|---|---|---|---|
| kit de départ | 30 | 27 | 25 | 25 | 57 | 42 | 38 |
| Attaque puissante, Taille éclair, Estoc, Ferveur | 12 | 37 | 13 | 7 | 15 | 18 | 8 |
| quatre offensives | 98 | 98 | 95 | 95 | 95 | 98 | 95 |
| Fracas, Taille éclair, Estoc, Rempart | 88 | 88 | 80 | 82 | 92 | 95 | 98 |
| Feinte, Fente, Estoc, Ferveur | 58 | 50 | 38 | 57 | 67 | 60 | 68 |
| défensif | 2 | 2 | 2 | 0 | 7 | 3 | 0 |
| épée d'entraînement / lame importée / sabre | 8 / 30 / 55 | 13 / 27 / 65 | 5 / 25 / 43 | 5 / 25 / 45 | 23 / 57 / 65 | 18 / 42 / 72 | 10 / 38 / 58 |

[KO de l'équilibre, à construire] Le meilleur choix ne change pas d'un rival à l'autre : quatre offensives et le sabre dominent. La construction équilibre
les compétences et les armes avec ce tableau comme test (fiche AC-12).

Les combats hors écran : 0,10 ms par combat.

## 17. Les décisions de la fiche (11/11/2026, journal Passe AC4)

La fiche https://claude.ai/artifact/6ksgfzxv8F3zSHhPhyh4PV (`briefs/fiche-combat-auto.html`, version 4), relue le 11/11/2026 : **vingt choix sur vingt
à la recommandation**, une note. Les choix et la note mot pour mot, et les décisions A3 citées et datées : journal Passe AC4. Ce paragraphe dit ce qui
s'applique ; là où les §§ 1 à 16 diffèrent, il l'emporte.

| Carte | Le choix, mot pour mot | Ce qui s'applique |
|---|---|---|
| AC-01 | « La ligne de temps : choisir, charger, partir » ; note : « mais il faut s'assurer que cela soit rythme, dynamique » | § 1 et § 16.1 ; le rythme, un critère de la construction (§ 17.2) |
| AC-02 | « Les enchaînements : l’arme de Ren, deux compétences, les combos des rivaux » | § 16.1 |
| AC-03 | « Les garder : +1 par attaque simple qui touche, les compétences les paient » | § 2 |
| AC-04 | « Garder DB5-3 (5 × le temps de charge) » | DB5-3 gardée (A3) |
| AC-05 | « Les stats, garde ×2 contre une compétence vue venir, la charge qui expose, les traits » | § 3 et § 16.1 |
| AC-06 | « Garder DB5-4 (10 s, ×2, jauge de 70) » | DB5-4 gardée (A3) |
| AC-07 | « La retirer (décision A3 : change DB-2) » | la riposte retirée (A3) |
| AC-08 | « Une forme du jour ±15 %, dite sur la fiche de match » | § 10 |
| AC-09 | « L’automatique qui place ses soutiens ; le joueur règle ses quatre compétences et leur ordre » | § 16.1 |
| AC-10 | « L’automatique d’abord ; le semi-automatique revu après mon essai » | le semi-automatique hors des lots |
| AC-11 | « Doubler les points de l’équipement (décision A3 : change DB7-2) » | chaque point ×2, malus compris (A3) |
| AC-12 | « Équilibrer avec ce test : chaque adversaire a ses réponses, rien ne domine » | le tableau du § 16.2 comme test du lot 1 |
| AC-13 | « Garder DB5 : PV ×2, avec ×2 et Passer » | DB5 tenue (A3) ; § 8 |
| AC-14 | « Le planificateur, avec la vérification de Hilde et l’exercice de son kit » | § 9 |
| AC-15 | « Un titre sur trois (95, 85, 75, 65, 50 %) » | la cible de la course |
| AC-16 | « La course, niveau commun en poule, +10 % par tour (décision A3 : change DB7-5, DB7-6, DB11-2) » | § 16.1, recalée à la construction (A3) ; la pente changée par LC1-1 : +15 % par tour (A3, § 19) |
| AC-17 | « Des points d’Attaque visibles sur la fiche de match » | § 16.1 |
| AC-18 | « La même simulation, l’IA des deux côtés » | § 11 |
| AC-19 | « L’amender maintenant avec ce texte, ajusté à mes choix » | contrat projet § 6.1 amendé le 11/11/2026 (A3) |
| AC-20 | « Approuvée avec mes choix ; en lots, dans le jeu par défaut, mon essai après le lot 2 » | cette spécification approuvée ; § 17.3 |

### 17.1 Les décisions A3

- **Changées** : DB-2 (la riposte, retirée, AC-07) ; DB7-2 (les points de l'équipement doublés, AC-11 ; le principe des points gardé) ; DB7-5, DB7-6 et
  DB11-2 (AC-16 : les fiches des rivaux deviennent des formes ramenées à un niveau commun en poule, la Vivacité de poule gardée tout le tournoi, +10 %
  par tour de poule, ×1,27 au tableau, ×1,53 en finale ; la croissance de DB13, ×1,7 et ×3,5, remplacée) ; le § 6.1 du contrat projet (AC-19). Puis AC-16
  elle-même, sur sa pente : +15 % par tour de poule (LC1-1, 12/11/2026, § 19).
- **Gardées** : DB5 (la durée, tenue par les PV ×2), DB5-3 (la recharge), DB5-4 (la rupture), DB7-1 (les cinq stats et leurs formules), DB7-3 et DB11-5
  (l'entraînement), DB7-4 et DB11-6 (la vigueur, Ren 300).
- **Retirés sans être des décisions A3** (§ 13) : la garde à 90 % des rivaux dans leurs pauses (DB5-2), la priorité de l'adversaire pendant sa séquence
  (G3, CB-4), le « repoussé » (CB-3).

### 17.2 Le rythme (la note de AC-01)

Le prototype (modèle complet, la référence du jour 4 contre les sept rivaux, 140 duels) donne 59 coups par minute, mais groupés :
- entre deux coups, 0,33 s en médiane et 2,8 s au 90e centile ;
- le plus long silence d'un duel, 6,8 s en médiane ;
- 41 % du temps dans des silences de plus de 3 s ;
- entre deux grosses actions, 6,1 s en médiane et 14,6 s au 90e centile.

La construction en fait un critère. Le lot 1 mesure ces nombres au laboratoire et cherche des silences plus courts sans toucher aux chances (AC-15)
ni à la durée (DB5). Le lot 2 donne à voir ce qui reste (les charges, les annonces, la caméra). L'essai de l'opérateur juge. Aucune cible n'est fixée
avant d'avoir été mesurée et montrée à l'opérateur.

### 17.3 Les lots (AC-20 ; à la place du § 15)

Chaque lot est construit dans sa séance, dans le jeu par défaut (VD-8), et fusionné après ses preuves.
1. **La simulation** dans `src/combat/`, pure et testée contre des oracles :
   - son IA (l'automatique qui place ses soutiens, l'ordre des quatre compétences), les enchaînements, la forme du jour ;
   - les combats hors écran par la même simulation ;
   - la course recalée sur parties entières aux chances de AC-15 (graines de calage et graines tenues à part) ;
   - les compétences et les armes équilibrées au test de AC-12, et le rythme (§ 17.2).

   Rien ne change à l'écran.
2. **L'arène montre le duel** : deux barres de charge, les PV, les jauges, les PA, les quatre compétences et leurs recharges, ×2 et « Passer ». La fiche
   de match donne les deux fiches, la forme du jour, la préparation des rivaux en points et les chances ; le joueur y règle l'ordre de ses compétences.
   **L'essai de l'opérateur suit ce lot.**
3. **Le guide et le tutoriel** du premier duel.
4. **Le son et les effets** sur les nouveaux moments.
5. **Le retrait** de l'ancien duel et de ses outils (§ 13).

Le semi-automatique n'est dans aucun lot ; il est revu après l'essai (AC-10).

## 18. Le lot 1 construit (12/11/2026, journal Passe LC1)

Le lot 1 est dans `src/combat/` : `auto.ts` (la simulation, l'automatique dans l'ordre du joueur, l'IA des rivaux), `autoData.ts` (ses tables, la course,
un combat hors écran), `autoMatch.ts` (le combat d'une partie, l'équipement ×2). Seules les parties du laboratoire le jouent (`flags.autoDuel`, le
TournamentLab `--rules=auto`) ; le duel d'aujourd'hui reste à l'écran jusqu'au lot 2. Prouvé contre le prototype exécuté à côté (§ 16, les mêmes duels
événement par événement sur ses tables, `tests/auto-prototype.json`), puis chaque règle contre un oracle (`tests/combat-auto.test.mjs`). Ce que la
construction a changé aux nombres du § 16, sans toucher aux règles décidées :

- **Le rythme** (§ 17.2) : la cadence des rivaux ×0,5 (leurs temps de charge et leur puissance du même facteur, leurs dégâts par seconde gardés). La
  référence du jour 4 contre les sept rivaux : 70 coups par minute, le plus long silence d'un duel 4,8 s en médiane, 12 % du temps en silences de plus
  de 3 s (le prototype : 57, 6,4 s, 41 %), à durée égale ; dans des parties entières, 73 coups par minute et 11 %. Aucune cible n'est fixée : l'essai
  de l'opérateur juge (fiche LC1-2).
- **L'automatique** : une protection longue (Rempart, Peau de fer, `cover`) se lève aussi pour couvrir, dès que les PA laissés paient une offensive ;
  l'ordre par défaut quand le joueur n'en règle pas : les protections, les soutiens, puis les offensives de la plus forte.
- **L'équilibre** (AC-12) : les briseurs ×1,5 (×2,5 avant) ; Rempart −60 % / jauge ×0,3 pendant 9 s ; Peau de fer −70 % / ×0,15, 11,2 s ; Posture de
  riposte −95 %, 6,5 s ; Ferveur ×1,8 / ×2, 12 s, 2 PA ; Cri de guerre ×2,3 ; Concentration ×1,5 / ×4 ; les gros coups des bagarreurs remplissent la
  jauge de Ren (Orla, Rhosk ×2 ; Marek, Tobin ×1,6) ; le sabre 3 × 0,23. Rival par rival, à force égale pour le kit de départ, le test de AC-12 tient au
  tableau et en finale sur les graines tenues à part ; en poule il bute sur le plafond ; le catalogue entier garde des écarts (Peau de fer en poule,
  Rempart en finale) : fiche LC1-3.
- **La course** (AC-16), recalée sur parties entières : les facteurs de poule de 0,84 (Orla) à 1,38 (Tobin), +10 % par tour (A3), ×1,305 au tableau,
  ×1,586 en finale. Graines tenues à part 101 à 160 : la référence 98 / 98 / 100 / 68 / 49 % du jour 2 à la finale, **33 % de titres** ; le planificateur
  17 %, le curieux 3 %, le diligent et l'inactif 0 % ; des combats de 143 / 226 / 250 s en médiane (poule, tableau, finale). La poule est plus facile que les
  85 et 75 % visés aux jours 4 et 5 : à +15 % par tour, 98 / 97 / 75 / 66 / 45 % et 28 % de titres (fiche LC1-1, A3). La pente est passée à +15 % (§ 19).
- **Les combats hors écran** : 0,16 ms par duel dans Node ; entre rivaux, le moins fort gagne 25 % du temps.

La fiche du lot : https://claude.ai/artifact/WpWZvn9TyYa7dbGnY8t89y (`briefs/fiche-combat-auto-lot1.html`), quatre cartes, relue le 12/11/2026 (§ 19).

## 19. La fiche du lot 1 (12/11/2026, journal Passe LC2)

Les choix de l'opérateur, mot pour mot :

| Carte | Choix | Ce qui s'applique |
|---|---|---|
| LC1-1 | « +15 % par tour (décision A3 : change AC-16) » | la poule à +15 % par tour (`AUTO_RACE.pool` 1, 1,15, 1,3) ; le reste d'AC-16 inchangé |
| LC1-2 | « Garder ×0,5 et juger à mon essai » ; sa note : « il faut peut etre penser a baisser le temps de charge pour une competences car elle etait adapter a notre systeme de combat premier avec l'inspiration de Cyn de FF6 » | la cadence des rivaux ×0,5 gardée ; la note au lot 2 |
| LC1-3 | « Reprendre au lot 2, avant mon essai » | l'équilibre du catalogue entier au lot 2 |
| LC1-4 | « Bien ainsi » | les ajouts de la construction gardés |

- **La course à +15 % par tour** : les facteurs de poule de chaque rival gardés (calés au premier tour), le tableau ×1,305 et la finale ×1,586 gardés
  (le tableau ne dépasse plus le troisième tour de poule, ×1,3, que d'un rien). Graines tenues à part 101 à 300 (200 parties) : la référence 96 / 95 / 75 /
  70 / 52 % du jour 2 à la finale, **34 % de titres** ; le planificateur 14 % ; des combats de 153 / 228 / 247 s. Un recalage des paliers (`level --keep-norm`)
  les déplaçait de moins de 1 %, sous la résolution du calage, et rendait le tableau plus facile (76 %, 37 % de titres) : non gardé.
- **Le lot 2, avant l'essai** : l'équilibre du catalogue entier (LC1-3 : Peau de fer en poule, Rempart en finale, le sabre au tableau, le test de AC-12
  étendu aux 715 kits) et les temps de charge des compétences de Ren (la note de LC1-2 : au niveau 1, la Taille éclair 3,4 s, le Tourbillon 5,1 s, l'Estoc
  7,65 s, Rempart 3,0 s, Ferveur 4,25 s, l'attaque simple 1,2 s, quand les gros coups des rivaux chargent 1,5 à 2,2 s à la cadence ×0,5), mesurés ensemble,
  puis la course relue sur 200 parties tenues à part.

## 20. Le lot 2 construit (12/11/2026, journal Passe LC3)

Le duel joué par l'ordinateur est le duel du jeu par défaut : chaque partie de la version 2 y joue le combat du jour, les défis et les représailles, et ses
combats hors écran (AC-18) ; `flags.autoDuel` n'existe plus. Le jeu par défaut rejoue au JSON près les parties `--rules=auto` du lot 1 (cinq politiques,
graines 1 à 30). Le jeu d'aujourd'hui (`v2=0`) garde son duel.

- **AC-11 dans la table de l'équipement** : chaque point de chaque pièce, de la forge et de la pierre à aiguiser doublé dans `GEAR` (malus compris ; les PA
  et la durée des effets gardés) : la page de l'équipement, la fiche de match et le duel disent le même nombre.
- **L'arène joue le script** (`src/arena/autoView.ts`, `AutoHud.ts`) : le duel décidé avant (le résultat du jeu), son déroulé montré sur les feuilles de combat
  approuvées sans image nouvelle (la charge de Ren sur ses images de charge, le télégraphe du rival qui charge un gros coup, l'élan et le coup à l'instant du
  script, l'esquive, la garde, l'étourdi, les effets, le K.O.) ; les cartes portent chacune la charge en cours sur la ligne de temps, la jauge de rupture, les
  effets ; le pied, les quatre compétences de Ren dans son ordre avec leurs recharges, puis ×2 et « Passer » (sur les touches de l'attaque et de l'esquive) ;
  la pause et ses réglages. `?scene=arena` seul joue ce duel ; l'ancien duel à trois touches reste derrière `?duel=charge` pour ses preuves jusqu'au lot 5.
- **La fiche de match** : les deux combattants comme le duel les construit (la santé du combat, les quatre stats, la forme du jour de chacun, l'esquive et la
  garde de chacun contre l'autre), l'entraînement du rival en points d'Attaque (AC-17), l'ordre des quatre que le joueur règle (AC-09 : `kit.order`, l'action
  `setOrder`, les touches gauche et droite sur une compétence emportée, dans la fiche comme dans la page des compétences). Elle ne montre pas de chances de
  victoire (aucune décision ne les demande : carte LC3-7).
- **Les deux réglages de LC1-3, mesurés ensemble** (temps de charge de Ren, la note de LC1-2 ; le catalogue entier, 715 kits) : raccourcir les charges divise
  presque par deux les silences, mais avec la pente de poule décidée (+15 %, A3) le jour 5 tombe de 75 % à 19-47 % ; calée autrement, la course sort de DB5
  (A3) ; les retouches du catalogue cassent le test de AC-12 ou la course. **Aucun nombre ne change** ; trois cartes pour l'opérateur (LC3-3 à LC3-5).
- **La course relue** sur 200 parties tenues à part (101 à 300) : la référence 96 / 95 / 75 / 70 / 52 %, 34 % de titres (le planificateur 14 %, le curieux 5 %) ;
  des combats de 153 / 228 / 247 s en médiane ; 10,5 % du temps en silences de plus de 3 s.
- **Les écarts jusqu'aux lots suivants** : le tutoriel du premier duel (TU-11) ne s'affiche plus et le guide décrit l'ancien duel (lot 3) ; le son n'a pas de
  moments neufs (lot 4) ; les touches et les outils de l'ancien duel (lot 5).

La fiche de l'essai : https://claude.ai/artifact/7j6XSZttdz2Q8HoPgR6SkT (`briefs/fiche-combat-auto-lot2.html`), dix cartes LC3-1 à LC3-10, à remplir après
l'essai de l'opérateur.

## 21. La fiche d'essai du lot 2 et la relecture fluide (12/11/2026, journal Passe LC4)

La fiche relue le 12/11/2026 (choix cliqués de 17 h 47 à 17 h 49 UTC, aucune note), dix sur dix à la recommandation, aucune décision A3 :
LC3-1 « Reçu », LC3-2 « Le rythme convient », LC3-3 « Les garder pour l’essai, juger en jouant », LC3-4 « Garder les tables du lot 1 pour l’essai »,
LC3-5 « Le garder tel quel », LC3-6 « Bien ainsi », LC3-7 « Rien de plus pour l’instant », LC3-8 « Garder ainsi ; renommer au lot 5 », LC3-9 « Bien
ainsi : lots 3 puis 4 », LC3-10 « Bien ainsi ». Rien des règles, des tables ni de la course ne change ; la fiche de match ne montre pas de chances ;
×2 et « Passer » restent sur les touches d'attaque et d'esquive, les actions du duel renommées au remappage au lot 5 ; le guide et le tutoriel (lot 3)
avant le son (lot 4).

Puis, à la demande de l'opérateur (« Assurons nous que notre systeme est coherent avec tout le reste du jeu et que visuellement tout est bien amorce
et fluide »), la relecture de l'arène :
- elle lit tout le script avant que le duel se joue (`windowsOf`, `src/arena/autoView.ts`) : chaque coup est dessiné depuis son élan, qui finit sur
  la ligne du coup (le premier coup d'une action dans 60 % au plus de sa charge, le coup suivant d'un enchaînement dans 80 % au plus de l'écart avec le
  précédent, jamais pendant l'étourdissement de celui qui frappe ; une esquive 0,1 s avant le coup évité) ; un coup est dessiné jusqu'à son impact avant
  toute réaction de celui qui le porte ;
- dans l'arène de ce duel seul : un élan ne ramène jamais le corps en arrière (le coup suivant, un coup après un recul gardent l'avancée), le corps
  revient pendant que l'élan n'a pas commencé (l'avertissement du rival), et un mouvement plus rapide que le pic de l'élan (27 m/s) est fait à cette
  vitesse plutôt qu'en un saut ; les autres duels (`v2=0`, `duel=charge`, `combat=dynamic`) sont inchangés ;
- « Passer » descend au noir en 0,22 s, le duel atteint son K.O. sous le noir, le noir se lève en 0,3 s (l'horloge de l'arène) ;
- mesuré sur trois duels entiers à 60 images/s (Marek, Vessa, Orla) : sur `main` 0dfeeb8, 49 à 114 sauts de plus de 0,6 m par combattant et par duel,
  jusqu'à 3,45 m d'une image à l'autre, et des coups portés le corps chez lui ou en esquive ; après, aucun saut, 0,45 m au plus par image (0,53 m avec
  le recul d'un coup reçu), chaque coup porté dessiné, l'élan à l'impact de 1,48 m au moins (1,88 m en médiane pour Ren, son élan entier).

## 22. Le lot 3 construit : le guide et le tutoriel du premier duel (12/11/2026, journal Passe LC5)

Le tutoriel du premier duel (TU-11 « Pendant le premier duel, figé à chaque première fois », la fiche TU de l'opérateur) écrit pour le duel joué par
l'ordinateur ; le guide (H) avec lui. Aucune règle, aucune table, aucun temps de charge ni la course ne changent ; le jeu d'aujourd'hui (`v2=0`) et le duel
à trois touches (`?duel=charge`) n'ont rien de neuf.

- **Neuf leçons** (`src/ui/duelTutorial.ts`), chacune la première fois que son moment arrive dans le script du duel, la relecture tenue sur le pas qui
  l'ouvre (plus aucun pas après lui ; ni ×2 ni « Passer » pendant la lecture) : le duel qui se joue seul et l'ordre des quatre (au « Combattre ») ; une
  charge et sa barre (Ren charge une compétence) ; un enchaînement (un coup qui n'est pas le premier de son action) ; les PA (la première attaque simple de
  Ren qui touche) ; la garde et l'esquive (un coup gardé ou esquivé : les chances de ce combat, celles de la fiche de match) ; la forme du jour (une
  compétence ou un gros coup qui touche : la forme de chacun, celle de la fiche) ; la jauge (la jauge d'une cible au tiers) ; la rupture ; ×2 et « Passer »
  (après 20 s de duel). Une bande au-dessus du pied du HUD les dit, l'élément du HUD dont elle parle éclairé comme la visite éclaire le sien ; Entrée
  continue, Échap saute le reste ; chacune une fois par navigateur (`cite-du-tournoi.auto-lessons`), jamais au K.O. ni sous le noir de « Passer ».
- **Les nombres** sont ceux du combat : `AUTO_RULES` (les PA, la garde ×2, −80 %, la rupture 10 s ×2, la forme ±15 %, la jauge d'un coup gardé ×2),
  `AUTO_COOLDOWN`, l'arme de Ren (ses coups), sa Vivacité (sa charge), ses PA de départ, les chances de `autoReactions` des deux combattants, les formes
  tirées avant le combat. Aucun chiffre n'est écrit dans les textes.
- **Le guide** : « Le duel » (le combat joué par l'ordinateur, la charge, l'ordre des quatre, les PA et les recharges, les enchaînements, la garde et
  l'esquive par les stats, la jauge et la rupture, la forme du jour, ×2 et « Passer » ; l'ordre des quatre dessiné d'après la partie) et « Préparer un
  combat » (l'ordre réglé sur la fiche de match et dans la page des compétences, les PV multipliés au combat, l'arme qui fixe les coups de l'attaque
  simple, la fiche de match et l'entraînement du rival en points d'Attaque). Les points de l'équipement : le guide dit que la page les montre tels que le
  duel les joue (ils sont déjà doublés dans la table depuis le lot 2, AC-11) ; dire « ×2 » les ferait doubler deux fois. « Me réapprendre » (Espace dans
  « Le duel ») refait ces leçons au combat suivant. Les touches du duel dans « Touches » : ×2 sur l'attaque, « Passer » sur l'esquive, la pause (LC3-8).
- **Les écarts jusqu'aux lots suivants** : le son des nouveaux moments (lot 4) ; le retrait de l'ancien duel et le renommage de ses actions au remappage
  (lot 5) ; la fiche de match sur téléphone en paysage ; AU-06.

## 23. Le lot 4 construit : le son et les effets des nouveaux moments (12/11/2026, journal Passe LC6)

Les sons du lot S3 et les recettes d'effets de FX2 à FX5, tous approuvés, placés sur les moments du duel joué par l'ordinateur ; rien de cuit. Aucune règle,
aucune table, aucun temps de charge ni la course ne changent ; le jeu d'aujourd'hui (`v2=0`) reste muet, le duel à trois touches (`?duel=charge`) garde les siens.

- **La charge de Ren** : sa charge d'une compétence est dite comme le palier de l'ancien duel (son rang parmi ses quatre par temps de charge) : la note de ce
  palier au début de la barre, un souffle toutes les 0,6 s tant qu'elle se remplit (repris après un étourdissement), le fouet et l'éclat quand l'action part ;
  son attaque simple charge sans rien, comme avant. Environ 8 charges par minute, 3,4 s en médiane.
- **Les coups d'un enchaînement** : le son et la recette propres d'une action sur son premier coup ; les suivants, le coup simple de leur camp, sans la foule.
- **La garde, l'esquive, la rupture et le K.O.** : inchangés (lot S3). La jauge qui monte n'a pas de son à elle.
- **La règle F** (CQ-REGLE) lue dans ce duel : la séquence de l'adversaire est sa charge d'un gros coup ou d'une compétence jusqu'à son coup (8 par minute, 2,9 s
  en médiane) ; la tension monte aussi pendant que Ren charge une compétence, sur un étourdissement et sous 30 % des PV.
- **×2** donne le clic de l'interface ; **« Passer »** fait descendre la musique avec son fondu au noir, le K.O. sous le noir, puis le jingle.
- **La jauge du HUD** au coup même (la relecture la remplit à la ligne du coup, comme le duel) : le relevé de la Passe LC5 corrigé sans toucher au script.
- **La forme du jour** : un candidat, hors du jeu jusqu'à la décision de l'opérateur : au début du combat, pour un combattant à ±5 % ou plus, deux notes du
  vibraphone qui montent (bonne forme) ou descendent (forme basse), calculées dans la page, et des particules de sa couleur qui s'élèvent ou tombent.

La fiche d'écoute : https://claude.ai/artifact/4brjscrgkqpYEvxnU8kz8f (`briefs/fiche-combat-auto-lot4.html`), huit cartes LC6-1 à LC6-8, à relire quand
l'opérateur la dit remplie.

## 24. La fiche d'écoute du lot 4 relue (12/11/2026, journal Passe LC7)

Huit choix sur huit à la recommandation, aucune note, aucune décision A3 : LC6-1 à LC6-6 « Bien ainsi », LC6-7 « Les deux signes », LC6-8 « Brancher ce que je
valide, puis mon essai en jeu ». Le signe de la forme du jour entre dans le jeu par défaut : une fois par combattant au début du combat (Ren à 0,35 s, l'adversaire à
0,75 s), à ×1,05 et plus ou ×0,95 et moins, ses deux notes calculées dans la page, ses particules de sa couleur ; rien sous « Passer ».

La jauge de rupture, mise en tête par l'opérateur (« apparemment on a la jauge de break qui semble avoir du retard lors des actions/coups executes surtout lorsqu'il y a
des combos »), est prouvée au coup même dans le navigateur, image par image : sur huit duels entiers (77 424 images à 60 images/s, quatre rivaux, Ren à l'épée
d'entraînement puis au sabre et avec Tourbillon), chaque barre montre la jauge du script à chaque image, et chaque coup qui doit la bouger la bouge sur sa propre image
(325 sur 325 : 90 coups suivants d'un enchaînement, 57 derniers de deux, 17 derniers de trois, 80 sur une protection, 75 sous un soutien) ; la base d'avant le lot 4
échoue (`tools/gauge-proof.mjs`).

## 25. La seconde refonte : les mêmes règles pour Ren et les rivaux, les compétences automatiques, à la tactique ou à la main (atelier SY1, 12/11/2026, journal Passe SY1)

**La demande.** L'opérateur, le 12/11/2026, mot pour mot (dans la séance de l'audit final, relayé par elle) :
- sur l'option D du semi-automatique : « Oui il faut bien optimiser le process... car l'idee est de soit tout tout automatiser, sinon rend auto les coups leger et
  puissant, mais activer manuellement ou de maniere planifier via gambit/tactique l'activation des competences pendant le combat » ;
- sur les mesures du semi-automatique : « ce n<est pas bon car cela veut dire que naturellement sans prendre en compte, les stats et etc... le joueur est
  desavantage par ses adversaires a cause de son gameplay et donc il y a des diferences d'actions, ce qui ne devrait pas car ils ont la meme logique de combat en
  soit des attaques simple et puissantes, des competences, et des blocages et esquives. l,equipement et l'entrainement permet de reduire la difference de force
  face a un ennemie naturellement plus fort de base bref une logique de RPG ».

**Statut** : un atelier ; rien du jeu n'est changé ; une fiche d'arbitrages publiée (§ 25.6), en attente de l'opérateur. Le prototype : `tools/auto-sym/`
(une copie du duel avec ses deux différences en interrupteurs, prouvée identique au jeu : 2 800 duels sur 2 800 événement par événement et 60 parties
entières sur 60, `identity.mjs`).

### 25.1 L'inventaire des écarts entre Ren et les rivaux

| Écart | Ren | Les rivaux | Source |
|---|---|---|---|
| E1 Les PA | paie 1 à 4 PA par compétence, gagnés par ses attaques simples qui touchent | ne paient rien (`ap: 0`) ; leurs PA montent sans servir | CB-1, § 5 (« Ils n'ont pas de PA ») ; AC-03 pour Ren |
| E2 L'attaque simple | l'enchaînement de son arme (2 ou 3 coups) | un coup simple, et une action « combo » de plus (3 ou 4 coups, 1,4 × la charge, 0,75 × un coup simple chacun ; elle compte comme attaque simple : elle n'expose pas pendant sa charge et n'est gardée qu'à ×1) | AC-02 (Passe AC3, `DYN_PROFILES`) |
| E3 Les tables | le catalogue (attaque simple 1,2 s, compétences 2,5 à 7,65 s au niveau 1 ; puissance DB5-1) ; charge × 10 / Vivacité | leurs propres tables (la fiche DB7 ×2), la cadence ×0,5 (charges et puissance), la charge × la Vivacité de leur kit / leur Vivacité ; gros coups 2,86 s en médiane | DB7, DB10, DB8 ; LC1, LC1-2 |
| E4 Les recharges | 5 × la charge au niveau 1 (DB5-3, A3) | fixes, 16 à 40 s ; leur coup lourd sans recharge | C3 |
| E5 Les traits | aucun | esquive de Vessa +35 %, de Cassius +20 % ; garde +5 à +17,5 % | AC-05 |
| E6 Qui décide | l'automatique dans l'ordre de ses quatre compétences, sans hasard | une IA à poids : une compétence prête une fois sur trois environ, leur coup lourd et leur combo par leur part | § 5, C3 |
| E7 Le hasard | un seul tirage pour tout le duel (réactions et IA) | le même | `autoDuel` |
| E8 Les égalités | Ren agit le premier à temps égal | — | `autoDuel` (négligeable) |

Chaque écart ramené seul à la règle de Ren, la course d'aujourd'hui gardée (parties entières de la référence, graines tenues à part 101 à 300 ; aujourd'hui
34 % de titres) :

| Variante | Titres | Lecture |
|---|---|---|
| le jeu | 34 % | — |
| tirages séparés par action (E7) | 32 % | neutre en moyenne |
| E1 les rivaux paient leurs PA (lourd 1, compétences 2) | 34 % | neutre (demi-finale 78 %, finale 44 %) |
| E2 pas de combo : leur attaque simple, l'enchaînement d'une arme | 81 % | le combo vaut environ 47 points aux rivaux |
| E3 leur cadence ×1 | 49 % | la demi-cadence leur vaut 15 points |
| E3 les tables de Ren (sans E4) | 0 % | inséparable de E4 : leur coup lourd au tableau de Ren, sans recharge |
| E4 la recharge de DB5-3 (le coup lourd compris) | 12 % | leurs longues recharges fixes leur coûtent 22 points |
| E5 sans traits | 53 % | les traits leur valent 19 points |
| E6 l'automatique de Ren, PA gratuits | 2 % | leur IA au hasard leur coûte 32 points |
| E6 et E1 ensemble | 64 % | — |
| tout ramené à Ren (avant de recaler la course) | 7 à 9 % | — |

Les écarts jouent dans les deux sens et la course les compense en moyenne ; mais ils décident de la façon de gagner : aujourd'hui, 79 % des dégâts d'un rival
tombent pendant que Ren charge une compétence (exposé, sans garde ni esquive), 53 % avec les mêmes règles.

**Un choix changé** (`branch.mjs` : Ren d'une partie neuve contre les sept rivaux de la poule, 30 graines ; une offensive de l'automatique remplacée par une
attaque simple après la mi-duel) : avec un seul tirage, le vainqueur change dans 17,6 % des duels et les vingt actions suivantes du rival restent les mêmes à
34 % ; avec des tirages séparés, 7,1 % et 76 %. Avec les mêmes règles (l'IA des rivaux devenue l'automatique, qui répond à ce qu'il voit), 14,3 % et 56 % : un
choix y a un effet réel sur la réponse de l'adversaire, plus seulement sur les tirages.
### 25.2 Le modèle des mêmes règles (proposé, mesuré au laboratoire)

Chaque combattant, Ren comme un rival, a :
- **une attaque simple** : l'enchaînement de son arme (Ren : ses trois armes ; un rival : son combo d'aujourd'hui devenu son arme, ses coups au total de l'épée
  d'entraînement, 2 × 0,55) ; la charge du catalogue (1,2 s) × 10 / Vivacité ; +1 PA quand elle touche ;
- **un coup puissant**, attaque de base hors des quatre, sans PA : celui du catalogue (1,7 s au niveau 1 ; sa puissance par sa charge, DB5-1) ; l'automatique
  le lance quand l'adversaire ne peut pas se défendre (rompu assez longtemps, ou en charge d'un gros coup qui part après lui) ou quand les PA sont pleins ;
  **avec sa recharge de DB5-3** (5 × sa charge) — sans elle il domine (§ 25.4) ;
- **ses compétences** : Ren ses quatre, un rival celles de son kit (C3) ; payées en PA (celles des rivaux 2 PA, comme Rempart et Ferveur), la recharge de
  DB5-3, la puissance d'une offensive par sa charge (DB5-1), les protections et soutiens des rivaux avec leurs effets d'aujourd'hui ;
- **la garde et l'esquive par les stats seules** (AC-05 sans les traits) ;
- **le même automatique** (celui de Ren, AC-09), chacun dans l'ordre de son kit (les protections, les soutiens, puis les offensives de la plus forte) ;
- **des tirages séparés par action** ;
- **une cadence commune** : toutes les charges et puissances × c (les dégâts par seconde gardés, les recharges avec les charges, la durée des effets gardée).

La cadence (avant recalage, la référence contre les sept rivaux, jour 4 et finale, 40 graines) :

| Cadence | Coups par minute | Plus long silence (méd.) | Silences > 3 s | Entre deux grosses actions | Durée méd. j4 / finale |
|---|---|---|---|---|---|
| aujourd'hui | 70 / 73 | 4,9 / 6,1 s | 11,9 / 11,5 % | 3,4 / 3,2 s | 182 / 230 s |
| ×1 (le catalogue) | 75 / 78 | 6,0 s | 18,1 / 17,6 % | 2,1 s | 148 / 202 s |
| **×0,75** | 96 / 101 | 4,5 / 5,0 s | 9,3 / 10,9 % | 1,7 s | 148 / 199 s |
| ×0,6 | 119 / 123 | 4,4 / 4,0 s | 6,8 / 7,7 % | 1,4 s | 150 / 204 s |
| ×0,5 | 138 / 144 | 3,4 / 3,2 s | 2,2 / 1,5 % | 1,1 s | 154 / 206 s |
### 25.3 La course et l'équilibre sur ces règles

La course recalée comme AC-16 le prévoit (`fit.mjs` : chaque rival au niveau où la référence du jour 2 le bat 95 fois sur 100 en duels isolés ; le tableau et
la finale sur les parties entières de la référence, graines 1 à 80, pour 65 et 50 % ; graines tenues à part 101 à 300), cadence ×0,75 :

| Modèle | Pente de poule | Facteurs (poule, de Vessa à Rhosk ; tableau ; finale) | Référence : j2 / j4 / j5 / demi / finale | Titres | Durées méd. (p10, p90) | Silences > 3 s |
|---|---|---|---|---|---|---|
| coup puissant sans recharge | +15 % (LC1-1) | 1,17 / 1,52 / 1,18 / 0,80 / 1,04 / 0,89 / 1,12 ; ×1,235 ; ×1,633 | 97 / 80 / 66 / 70 / 47 % | 28 % | 166 s (87, 239) | 9,5 % |
| coup puissant sans recharge | +10 % | les mêmes ; ×1,249 ; ×1,644 | 97 / 81 / 83 / 64 / 53 % | 31 % | 168 s | 9,6 % |
| coup puissant sans recharge | +5 % | les mêmes ; ×1,262 ; ×1,633 | 97 / 91 / 95 / 65 / 47 % | 30 % | 162 s | 9,4 % |
| **coup puissant rechargé** | +15 % (LC1-1) | 1,19 / 1,51 / 1,19 / 0,86 / 1,02 / 0,91 / 1,12 ; ×1,194 ; ×1,601 | 100 / 74 / 39 / 73 / 35 % | 20 % | 201 s (126, 268) | 15,7 % |
| **coup puissant rechargé** | **+10 %** | les mêmes ; ×1,228 ; ×1,58 | **100 / 90 / 75 / 72 / 51 %** | **34 %** | 202 s (125, 269) | 15,8 % |
| coup puissant rechargé | +20 % | les mêmes ; ×1,194 ; ×1,537 | 100 / 61 / 7 / 70 / 46 % | 18 % | 194 s (127, 263) | — |

Les autres joueurs, coup puissant rechargé, +15 % : le planificateur 16 %, le curieux 21 %, le diligent et l'inactif 0 %. Le coup puissant rechargé à la
cadence ×0,75 laisse 15,7 % du temps en silences de plus de 3 s ; à ×0,6, 9 à 11 % (duels isolés, avant recalage ; la cadence ne change pas les dégâts par
seconde).

**L'équilibre (AC-12)** ne tient plus avec ces règles (`kits.mjs`, coup puissant sans recharge, chaque rival au niveau où le kit de départ fait la cible de
l'étape) : au tableau et en finale, le sabre 85 à 88 % en moyenne, la lame 51 à 65 % ; les quatre offensives 8 à 16 % ; le kit défensif et Fracas font les
bonnes réponses ; aucun kit ne domine partout, mais plusieurs rivaux n'ont qu'une bonne réponse. À refaire à la construction, avec le même test (comme LC1).
### 25.4 Les façons de décider : ce qu'elles rapportent (`modes.mjs`)

Parties entières de la référence, graines 101 à 300, la décision de Ren remplacée ; « aujourd'hui » : le jeu avec des tirages séparés et sa course ;
« mêmes règles » : le coup puissant rechargé, cadence ×0,75, sa course recalée à +15 %. Une tactique : une condition par compétence (`deciders.mjs`) ; les
signaux : l'adversaire rompu assez longtemps, ou en charge d'un gros coup qui part après la compétence. Le coup d'avance : à chaque choix où une compétence peut
partir, chaque possibilité est jouée jusqu'au bout, l'automatique ensuite, et la meilleure fin gardée ; jugée sur six avenirs dont les tirages (ceux de ses
actions à venir, celle du rival en cours, les choix futurs du rival) lui sont inconnus ; 60 parties, l'automatique sur les mêmes.

| Façon de décider | Aujourd'hui | Mêmes règles |
|---|---|---|
| l'automatique | 32 % | 20 % |
| tactique : les offensives aux signaux, la première à PA pleins | 1 % | 17 % |
| tactique : les offensives aux signaux seulement | 0 % | 27 % |
| tactique : aux signaux, la moins chère à PA pleins | — | 28 % |
| tactique : la plus forte gardée pour la rupture | 29 % | 36 % |
| tactique : la plus forte gardée pour finir | 31 % | 30 % |
| tactique : les protections dès qu'elles sont prêtes | 15 % | 7 % |
| tactique : les soutiens jamais | 36 % | 12 % |
| appuis au hasard, un choix sur quatre | 20 % | 31 % |
| appuis au hasard, un choix sur deux | 14 % | 26 % |
| un coup d'avance (l'automatique sur les mêmes parties) | 62 % (25 %) | 98 % (17 %) |
| un coup d'avance qui connaît les tirages | 95 % (25 %) | — |

Avec le coup puissant sans recharge (sa course) : l'automatique 28 %, aux signaux seulement 53 %, la plus forte à la rupture 49 %, pour finir 46 %, appuis au
hasard 38 et 43 %, un coup d'avance 100 % (60 parties sur 60).

**Lecture.** Aujourd'hui, la mécanique récompense le bon choix (62 % au coup d'avance) mais pas celui que l'arène montre : suivre les signaux est puni (1 %).
Avec les mêmes règles, les tactiques lisibles valent l'automatique ou mieux, et les mauvais choix perdent ; mais des appuis au hasard battent l'automatique : il
lance ses offensives dès qu'il peut, dans la garde ×2 de l'adversaire. Deux critères pour la construction : l'automatique au moins aussi bon que les tactiques
simples et que des appuis au hasard ; aucune tactique lisible sous l'automatique. Le coup d'avance montre que l'automatique des rivaux, sans hasard, se laisse
battre par qui calcule tout : un joueur ne calcule pas ainsi, mais une tactique trop forte se verrait au laboratoire avant la fiche suivante.
### 25.5 La tactique et la main : la proposition (rien n’est construit)

**La tactique** (sur la fiche de match et dans la page des compétences, à côté de l'ordre des quatre, AC-09) : chacune des quatre compétences emportées
porte **une condition**, choisie dans une liste courte ; l'ordre des quatre reste la priorité. À chaque choix de Ren, la première compétence dont la
condition tient et qu'il peut lancer (ses PA, sa recharge) part ; sinon les attaques de base (le coup puissant quand l'adversaire ne peut pas se défendre,
sinon l'attaque simple). Les conditions proposées, chacune lisible sur la ligne de temps de l'arène :
- « Dès qu'elle est prête » (la règle des offensives de l'automatique d'aujourd'hui) ;
- « Quand l'adversaire est rompu » (et qu'elle part avant qu'il se relève) ;
- « Quand il charge un gros coup » (une protection : elle le couvre ; une offensive : elle frappe pendant qu'il est exposé) ;
- « Quand ma jauge passe les deux tiers » ;
- « Quand mes PV passent sous la moitié » ;
- « Quand ses PV passent sous le tiers » (pour finir) ;
- « Quand une offensive peut suivre » (un soutien) ;
- « Jamais » (la compétence gardée pour la main).
L'automatique est une tactique parmi les autres, celle qu'une partie neuve porte (ses protections et soutiens placés comme aujourd'hui, ses offensives
« dès qu'elle est prête »). La tactique est dans la partie, comme l'ordre (`kit.tactic`, une action `setTactic` comme `setOrder`) : elle entre dans
l'empreinte, puisqu'elle décide du duel.

**La main** : pendant le combat, une touche par compétence (1 à 4 au clavier, des actions du remappage RM3 ; la croix de la manette, MN2 ; un clic sur la
compétence au pied du HUD). La compétence appuyée part **au prochain choix de Ren** (dès que sa charge en cours est partie), si ses PA et sa recharge le
permettent ; sinon elle attend qu'ils le permettent, et la ligne du HUD le dit. Une seule attend à la fois (un autre appui la remplace). La tactique décide
du reste.

**Le duel refait** : le duel est déjà pur et déterministe (`autoDuel`, 0,16 ms) ; avec les tirages séparés, un appui ne change que ce qui suit l'instant où il
part (prouvé au laboratoire : le script avant l'appui est le même). L'arène garde le script tant que rien n'est appuyé ; à un appui, elle refait le duel avec la
liste des appuis (`o.commands` : l'instant et la compétence) et remplace la suite du script à partir de l'instant présent ; la relecture (`AutoReplay`) prend
la suite comme elle prend déjà tout le script d'avance (Passe LC4).

**La sauvegarde** : à l'ouverture de l'arène, le résultat que donne la tactique seule est écrit dans la sauvegarde comme résultat en attente ; quitter la page
pendant le combat applique ce résultat (un combat quitté ne se rejoue pas pour chercher un meilleur appui) ; le combat fini, son résultat remplace celui
d'attente, comme aujourd'hui. Les appuis ne sont pas gardés : le résultat l'est.

**×2 et « Passer »** : ×2 inchangé ; « Passer » joue la suite par la tactique, sans appui, sous le noir (Passe LC4).

**Les combats hors écran** : la même simulation, l'automatique des deux côtés (AC-18) ; chaque rival a sa tactique (son ordre et les conditions par défaut).

**Le tutoriel et le guide** : une bande de la fiche de match la première fois (la tactique, une condition par compétence) ; une leçon du premier combat (la
main : la touche, le prochain choix) ; « Le duel » et « Préparer un combat » du guide complétés ; les nombres lus dans les données, comme au lot 3.

**Le son et les effets** : rien de neuf (un appui donne le clic de l'interface ; la charge de la compétence a déjà sa note, Passe LC6).
### 25.6 La fiche d'arbitrages

https://claude.ai/artifact/J99g6BKC3Fku2x6ZMvdPXF (`briefs/fiche-combat-sym.html`), quatorze cartes, publiée le 12/11/2026, à remplir par l'opérateur. Les décisions
A3 marquées : SY-02 (le coup puissant, change CH1, CH-3, CH-4), SY-05 (+10 % par tour, change LC1-1 ; « Garder +15 % » la laisse), SY-13 (le § 6.1 du contrat
projet). Gardées : DB5 (la durée), DB5-3 (étendue aux rivaux et au coup puissant), DB5-4, DB7-1, AC-07, AC-11, AC-16 (son principe ; ses facteurs recalés
comme elle le prévoit).

| Carte | Sujet | Recommandation |
|---|---|---|
| SY-01 | Ramener les rivaux aux règles de Ren | les six changements (PA, l'arme, les mêmes tables, DB5-3, sans traits, le même automatique) |
| SY-02 | Le coup puissant (A3) | une attaque de base pour tous, automatique, avec sa recharge de DB5-3 |
| SY-03 | La cadence commune | ×0,6 pour tous |
| SY-04 | Le hasard | un tirage par coup |
| SY-05 | La course (A3 si +10 %) | +10 % par tour (change LC1-1) |
| SY-06 | L'équilibre (AC-12) | le refaire au premier lot, avec le test de AC-12 |
| SY-07 | Les façons de décider | les trois : l'automatique, la tactique, la main ; deux critères pour l'automatique |
| SY-08 | La forme de la tactique | une condition par compétence, l'ordre gardé |
| SY-09 | La main | au prochain choix de Ren, une compétence en attente |
| SY-10 | La sauvegarde, la relecture | le résultat de la tactique écrit à l'ouverture de l'arène |
| SY-11 | Les combats hors écran | l'automatique des deux côtés, la tactique de chaque rival |
| SY-12 | Le tutoriel et le guide | une bande de la fiche de match, une leçon au premier combat |
| SY-13 | Le § 6.1 (A3) | l'amender avec le texte de la carte, ajusté aux choix |
| SY-14 | La construction | en lots, l'essai de l'opérateur après le lot 2 |

### 25.7 Ce qui reste ouvert

- Le modèle recommandé (le coup puissant rechargé, cadence ×0,6, course à +10 %) n'a pas été mesuré tout ensemble : la course à +10 % l'a été à la cadence
  ×0,75 (la cadence ne change pas les dégâts par seconde ; à recaler à la construction de toute façon).
- L'automatique est sous les appuis au hasard dans ce modèle : à revoir à la construction, avec les deux critères de SY-07, puis la course recalée.
- L'équilibre des compétences et des armes (SY-06).
- Le coup d'avance gagne presque tout contre l'automatique des rivaux, qui n'a pas de hasard : une borne, pas un joueur ; à surveiller quand la tactique sera
  construite (une tactique lisible trop forte se mesure au laboratoire).

## 26. Les décisions de la fiche SY1 (12/11/2026, journal Passe SY2)

La fiche https://claude.ai/artifact/J99g6BKC3Fku2x6ZMvdPXF (`briefs/fiche-combat-sym.html`), relue le 12/11/2026 au soir (choix cliqués le 13/11 de 02 h 50 à
02 h 52 UTC) : **quatorze choix sur quatorze à la recommandation**, aucune note. Les choix mot pour mot et les décisions A3 citées et datées : journal Passe
SY2. Ce paragraphe dit ce qui s'applique ; là où le § 17 et les §§ 18 à 24 diffèrent, il l'emporte pour la construction à venir. Rien n'est encore construit :
jusqu'au lot 1 ci-dessous, le jeu garde le duel des lots 1 à 4 (le lot 1 construit : § 27).

| Carte | Le choix, mot pour mot | Ce qui s'applique |
|---|---|---|
| SY-01 | « Les six changements : les mêmes règles pour tous » | les rivaux paient leurs compétences en PA (2 PA), leur combo devient l'enchaînement de leur arme, les mêmes tables pour tous (la charge × 10 / Vivacité, la puissance par la charge, DB5-1), DB5-3 pour tous, plus de traits (AC-05 sans eux), le même automatique pour tous dans l'ordre de leur kit (§ 25.2) ; remplace, pour les rivaux, AC-02 (leurs combos), AC-05 (leurs traits), CB-1 (sans PA) et LC1-2 (la cadence ×0,5) |
| SY-02 | « Une attaque de base pour tous, avec sa recharge (décision A3 : change CH1, CH-3, CH-4) » | le coup puissant hors des quatre, sans PA, lancé par l'automatique quand l'adversaire ne peut pas se défendre ou que les PA sont pleins, avec sa recharge de DB5-3 (A3) |
| SY-03 | « ×0,6 pour tous » | toutes les charges et puissances × 0,6, pour Ren et les rivaux (les dégâts par seconde, les recharges avec les charges, la durée des effets gardée) |
| SY-04 | « Un tirage par coup » | un tirage par coup (le frappeur, le rang de son action, le rang du coup) |
| SY-05 | « +10 % par tour (décision A3 : change LC1-1) » | la poule à +10 % par tour ; le reste d'AC-16 gardé, ses facteurs recalés sur ces règles (A3) |
| SY-06 | « Le refaire au premier lot, avec le test de AC-12 » | l'équilibre des compétences et des armes au lot 1 |
| SY-07 | « Les trois : l’automatique, la tactique, la main » | l'automatique par défaut, la tactique, la main ; deux critères pour l'automatique (au moins aussi bon que les tactiques simples et que des appuis au hasard ; aucune tactique lisible sous lui) ; remplace AC-10 |
| SY-08 | « Une condition par compétence, l’ordre gardé » | les huit conditions du § 25.5, l'ordre des quatre gardé (AC-09) |
| SY-09 | « Au prochain choix de Ren, une compétence en attente » | § 25.5 ; rien ne coupe une charge (V2-2) |
| SY-10 | « Le résultat de la tactique écrit à l’ouverture » | § 25.5 |
| SY-11 | « Ainsi » | l'automatique des deux côtés hors écran, chaque rival sa tactique (AC-18) |
| SY-12 | « Ainsi » | une bande de la fiche de match, une leçon au premier combat, le guide complété (TU-11) |
| SY-13 | « L’amender avec ce texte, ajusté à mes choix (décision A3) » | le § 6.1 du contrat projet amendé le 12/11/2026 (A3) |
| SY-14 | « Approuvée avec mes choix ; en lots, mon essai après le lot 2 » | la construction ci-dessous |

### 26.1 Les décisions A3

- **Changées** : CH1, CH-3 et CH-4 (le coup puissant, une attaque de base pour tous, avec sa recharge : SY-02) ; LC1-1 (la poule à +10 % par tour : SY-05) ; le
  § 6.1 du contrat projet (SY-13).
- **Gardées** : DB5 (la durée), DB5-3 (étendue aux rivaux et au coup puissant), DB5-4 (la rupture), DB7-1 (les cinq stats et leurs formules), DB7-3 et DB11-5,
  DB7-4 et DB11-6, AC-07 (pas de riposte), AC-11 (l'équipement ×2), AC-16 (la course, son niveau commun en poule, sa Vivacité de poule ; ses facteurs recalés
  comme elle le prévoit, sa pente changée par SY-05).

### 26.2 Les lots (SY-14)

Chaque lot dans sa séance, dans le jeu par défaut (VD-8), fusionné après ses preuves :
1. **Les règles communes** dans la simulation (`src/combat/auto.ts`, `autoData.ts`) : les six changements de SY-01, le coup puissant de SY-02, la cadence ×0,6,
   le tirage par coup ; l'automatique revu pour les deux critères de SY-07 ; l'équilibre des compétences et des armes au test de AC-12 (SY-06) ; la course recalée
   à +10 % par tour sur parties entières (graines de calage, puis graines tenues à part), visée AC-15. La relecture de l'arène et le tutoriel suivent le script
   comme aujourd'hui ; leurs preuves relancées.
2. **La tactique** sur la fiche de match et dans la page des compétences (une condition par compétence, `setTactic`), **la main** dans l'arène (le duel refait
   depuis l'appui), **la sauvegarde** (le résultat de la tactique écrit à l'ouverture). **L'essai de l'opérateur suit ce lot.**
3. **Le tutoriel et le guide** (SY-12).
4. **Le retrait de l'ancien duel** et de ses outils (le lot 5 de la première refonte, § 17.3).

Le prototype du laboratoire (`tools/auto-sym/`) en donne les points de départ ; ses nombres se recalent à la construction.

## 27. Le lot 1 de la seconde refonte construit : les règles communes (13/11/2026, journal Passe SL1)

Dans le jeu par défaut (VD-8), branche `claude/combat-sym-lot1`. Ce qui s'applique depuis ce lot ; le § 26 reste la décision, ce paragraphe dit ce qui est
construit et mesuré. Les points sans décision sont sur la fiche du lot (§ 27.7).

### 27.1 Ce qui est construit

- `src/combat/auto.ts` : la même boucle pour tous (SY-01). `AutoFighter` n'a plus de combo, d'IA à poids ni de traits ; chaque combattant a son attaque simple,
  son **coup puissant de base** (`heavy`, SY-02 : hors des quatre, sans PA, avec sa recharge de DB5-3) et ses compétences. **Un tirage par coup** (SY-04,
  `autoDraw` : la graine du duel, le frappeur, le rang de son action, le rang du coup dans l'action, le but : l'esquive, la garde, l'initiative, le choix) :
  un coup garde ses tirages quoi qu'il arrive avant lui. **Un seul automatique** (`autoDecider`, `DECIDERS.player === DECIDERS.rival`) : ses compétences
  (`autoSkillChoice`), sinon son coup puissant (`heavyWhen` : l'adversaire rompu assez longtemps pour qu'il arrive, ou en charge d'une grosse action qui
  l'expose jusque-là, ou les PA pleins), sinon l'attaque simple, qui rapporte les PA.
- `src/combat/autoData.ts` : **la cadence ×0,6 pour tous** (`AUTO_CADENCE.all`, SY-03 : les charges, les puissances et les jauges ; les recharges suivent les
  charges ; la durée des effets gardée) ; `autoHeavy` (le coup puissant du catalogue, au niveau de l'exercice du sable pour Ren, 1 pour les rivaux) ; les
  rivaux : leur combo devenu leur arme (`AUTO_FOES.weapon`, ses coups au total de l'épée d'entraînement), la Vivacité 10 de leurs tables, leurs compétences à
  2 PA avec DB5-3, la puissance par la charge comme celles de Ren, leur ordre (protections, soutiens, offensives de la plus forte) ; plus de traits.
- `src/combat/autoMatch.ts` : la garde et l'esquive tirées des seules stats (AC-05 sans traits).
- La relecture de l'arène (`src/arena/autoView.ts`), le HUD (`AutoHud.ts`) et les textes suivent le script comme avant : le coup puissant hors des quatre
  cases, plus de ligne « combo » du rival ; l'élan d'un coup tient dans le temps libre devant lui (`free`), jamais dans l'étourdissement de son frappeur. Les
  phrases du guide et du tutoriel disent que les rivaux suivent les mêmes règles, le soutien dès qu'il est prêt et le coup puissant quand l'adversaire ne
  peut pas se défendre ou que les PA sont pleins (anglais et français).
- Le laboratoire : `tools/auto-lab.mjs` (`modes`, `--auto=` un autre automatique pour tous, `kits --norm=rival`, `level`), `tools/auto-tactics.mjs` (les
  tactiques d'une condition par compétence et les appuis au hasard, sur l'automatique du jeu), `tools/auto-balance.mjs` (la recherche de l'équilibre au test de
  AC-12) ; `tools/auto-sym/` reste le laboratoire de l'atelier, juste contre le jeu d'avant ce lot (`d8b7a9f`).

### 27.2 L'identité avec le modèle de l'atelier

Avant l'automatique revu, le duel du jeu rend le modèle « mêmes règles » mesuré en Passe SY1 (cadence ×0,6, coup puissant rechargé, `tools/auto-sym/sim.mjs`) :
**168 combattants sur 168 et 168 duels sur 168 identiques, événement par événement** ; `tests/combat-auto.test.mjs` garde ce portage (le modèle de l'atelier
tourne à côté, sur les mêmes tables).

### 27.3 L'automatique (SY-07)

Sur la course d'avant le recalage, 200 parties de la référence (graines 101 à 300), la décision de Ren seule remplacée : l'automatique de l'atelier (le
soutien gardé jusqu'à ce qu'une offensive puisse suivre) 36 % de titres ; les soutiens dès qu'ils sont prêts 90 % ; des appuis au hasard 64 à 65 % (69 % sur
les seuls soutiens) ; aux signaux 54 à 79 %. Quatre automatiques candidats joués par tous : seul « les soutiens dès qu'ils sont prêts » n'avait aucune façon
de décider au-dessus de lui. **Retenu : un soutien dès qu'il est prêt** (un à la fois), les protections et les offensives comme avant.

Après l'équilibre et la course recalée (les mêmes 200 parties, l'automatique de tous celui du jeu) :

| Façon de décider (Ren) | Titres | j2 / j4 / j5 | Demi | 3e | Finale |
|---|---|---|---|---|---|
| l'automatique | 22 % | 97 / 80 / 59 | 62 % | 86 % | 41 % |
| tactique : la plus forte gardée pour la rupture | 29 % | 100 / 82 / 67 | 71 % | 84 % | 46 % |
| tactique : la plus forte gardée pour finir | 28 % | 98 / 80 / 64 | 70 % | 88 % | 47 % |
| tactique : aux signaux, la moins chère à PA pleins | 11 % | 100 / 90 / 72 | 50 % | 80 % | 22 % |
| tactique : aux signaux, la première à PA pleins | 0 % | 72 / 25 / 8 | 17 % | 40 % | 0 % |
| tactique : aux signaux seulement | 0 % | 73 / 67 / 26 | 21 % | 52 % | — |
| tactique : les protections dès qu'elles sont prêtes | 2 % | 99 / 78 / 27 | 45 % | 54 % | 4 % |
| tactique : les soutiens jamais | 0 % | 71 / 20 / 2 | 0 % | 13 % | — |
| appuis au hasard, un choix sur quatre / sur deux | 7 / 5 % | 99 / 73-77 / 37-38 | 40-49 % | 65 % | 15-17 % |
| appuis au hasard, soutiens seuls / offensives seules | 12 / 6 % | 97-98 / 56-82 / 35-49 | 33-57 % | 48-77 % | 24-27 % |

**Lecture.** Le premier critère tient contre les appuis au hasard et les mauvais choix (protections dès que prêtes, soutiens jamais) ; deux tactiques simples
le dépassent de six à sept points (garder la plus forte pour la rupture ou pour finir). Le second ne tient pas : les tactiques aux signaux sont sous lui. La
cause, mesurée sur 60 duels isolés du jour 4 (le kit t1, t4, d1, s1) : les signaux sont rares, la compétence bon marché (t1) gardée perd ses passages, et
« à PA pleins » lance alors la plus chère et la plus faible (t4 : 183 fois contre 24 pour l'automatique, t1 166 contre 406) ; « la plus forte à la rupture »
gagne surtout en ne lançant presque jamais t4 (3 fois).

« La plus forte gardée pour la rupture » mesurée comme automatique de tous (les rivaux aussi ; la course pas recalée pour lui) : la référence 41 % de titres, et aucune
façon de décider mesurée au-dessus (pour finir 39 %, les soutiens dès que prêts 36 %, aux signaux 0, 3 et 36 %, les protections dès que prêtes 19 %, des appuis
au hasard 15 à 34 %) : le premier critère tiendrait, pas le second. La suite : la fiche du lot (§ 27.7).

### 27.4 L'équilibre des compétences et des armes (SY-06, AC-12)

Recherche par coordonnées sur les seules données des compétences et des armes (`tools/auto-balance.mjs`, graines de calage 1 à 40), chaque rival à son
niveau (le kit de départ à 85 / 65 / 50 % contre lui), le test de AC-12 (chaque rival au moins deux bonnes réponses à 10 points de la meilleure ; aucun kit à 3
points du meilleur contre tous ; chaque arme la meilleure contre trois rivaux au moins). Retenu : l'épée d'entraînement deux coups de 0,85 (0,55 avant), la
lame importée deux de 0,70 (0,62), le sabre du duelliste trois de 0,17 (0,23) ; Tourbillon (t3) ×1,8 de puissance, Estoc (t4) ×0,8 ; Fracas (k_sunder) ×2 à la
jauge ; Cri de guerre (k_cry) ×1,9 aux dégâts (2,3). Sur des graines tenues à part (60) :

| Étape (la référence du jour) | Bonnes réponses | Domine partout | Test |
|---|---|---|---|
| poule (jour 4) | deux ou trois pour chaque rival | aucun | **tenu** |
| tableau (jour 6) | Cassius et Marek une seule (défensif) ; les autres deux ou trois | aucun | non tenu |
| finale (jour 10) | Vessa une seule (feinte) ; les autres deux (départ, défensif) | aucun | non tenu |

En finale, les kits autres que le départ et le défensif tombent sous 30 % contre six rivaux sur sept (tous sauf Vessa). Les armes, en poule : la lame
importée la meilleure (à 3 points) contre six rivaux, le sabre contre trois (Tobin, Cassius, Orla), l'épée contre un (Orla) ; le test de AC-12 juge les kits.

### 27.5 La course (SY-05, A3)

AC-16 recalée sur ces règles : le facteur de poule de chaque rival pour que la référence du jour 2 le batte 95 % du temps sur duels isolés, **la poule à +10 %
par tour** (A3), les facteurs du tableau et de la finale sur parties entières (graines de calage 1 à 80) pour la demi-finale et la finale visées. Les facteurs :
Vessa 1,487, Tobin 1,815, Cassius 1,54, Orla 1,004, Ilse 1,425, Marek 1,206, Rhosk 1,647 ; la poule 1 / 1,1 / 1,2 ; le tableau ×1,249, la finale ×1,561
(`AUTO_RACE`). Sur 200 parties tenues à part (graines 101 à 300) :

| Joueur | Titres | j2 / j4 / j5 | Demi | 3e | Finale | Durées poule / tableau / finale |
|---|---|---|---|---|---|---|
| la référence (AC-14) | 22 % | 97 / 80 / 59 | 62 % | 86 % | 41 % (104) | 177 / 287 / 334 s |
| le planificateur | 20 % | 97 / 80 / 58 | 45 % | 84 % | 51 % (77) | 177 / 278 / 326 s |
| visée AC-15 | — | 95 / 85 / 75 | 65 % | — | 50 % | DB5 : 2 à 5 min |

À +10 % par tour, le dernier tour de poule manque sa visée de seize points (59 contre 75) : la pente rend la poule plus dure que AC-15 ne le veut. Deux pentes
mesurées à côté, les facteurs du tableau et de la finale recalés pour chacune, les mêmes graines tenues à part :

| Pente de poule | Titres (réf.) | j2 / j4 / j5 | Demi | 3e | Finale | Le planificateur | Le curieux |
|---|---|---|---|---|---|---|---|
| +10 % (A3, dans le jeu) | 22 % | 97 / 80 / 59 | 62 % | 86 % | 41 % | 20 % | 8 % |
| +7,5 % (tableau ×1,232, finale ×1,576) | 29 % | 97 / 85 / 80 | 68 % | 88 % | 45 % | 28 % | 11 % |
| +5 % (tableau et finale recalés) | 29 % | 97 / 91 / 95 | 66 % | 79 % | 45 % | 18 % | 8 % |

### 27.6 Le rythme

La référence du jour 4 contre les sept rivaux (140 duels) : durée médiane 236 s (Orla 170 s, Rhosk 330 s), 118 coups par minute, 0,32 s entre deux coups
(p90 1,13), le plus long silence médian 4,7 s (au plus 5,3), 11,3 % du temps en silences de plus de 3 s (10,5 % au lot 2), 3,7 s entre deux grosses actions ;
sans aucun événement au plus 4,4 s. Le jour 10 : 314 s médianes (Rhosk 435 s), 122 coups par minute, 10,0 % en silences de plus de 3 s.

### 27.7 Les preuves et la fiche du lot

`npm run typecheck`, `npm test` (653 sur 653), `npm run build`, `npm run art:validate`. Dans le navigateur, sur les données finales : `tools/auto-arena-proof.mjs`
pour les sept rivaux (chaque pas en images cuites ; l'animation de l'étourdissement ne commence plus sous 0, ce qui laissait une image −1 chez Tobin et Ilse),
`tools/gauge-proof.mjs`, `tools/tutorial-proof.mjs`, `tools/audio/hooks-proof.mjs`, `tools/play-flow.mjs` (une partie qui attend gagne le jour 2 avec la
graine 1842 et perd avec la graine 1, l'inverse avant), `tools/challenge-flow.mjs` (défi et représailles), `tools/rivals-flow.mjs sand` (la graine 6 de nouveau
pour le sable de Rhosk). Les blessures d'une partie mesurées à nouveau (`tests/v2-injury.test.mjs` : 0,56 pour le joueur préparé et pour l'oisif, 0,32 pour la
référence).

La fiche du lot : https://claude.ai/artifact/5HR1Eqhsr3ZKoN81hfWwLb (`briefs/fiche-combat-sym-lot1.html`), huit cartes : SL1-1 la pente de la poule (A3 : +7,5 %
recommandé), SL1-2 la durée de la finale, SL1-3 l'automatique et les deux tactiques qui le dépassent (la plus forte gardée pour la rupture recommandée, au
lot 2), SL1-4 les tactiques aux signaux (au lot 2), SL1-5 l'équilibre au tableau et en finale (au lot 2), SL1-6 la charge du coup puissant de Ren au premier
palier du son, SL1-7 une sauvegarde qui emportait le coup puissant, SL1-8 la réception et la suite. Jusqu'à sa relecture, le jeu garde ce que ce lot construit.

---

## 28. La fiche du lot 1 relue (13/11/2026, journal Passe SL2)

La fiche https://claude.ai/artifact/5HR1Eqhsr3ZKoN81hfWwLb (`briefs/fiche-combat-sym-lot1.html`), relue le 13/11/2026 (choix cliqués de 04 h 21 à 05 h 08 UTC) :
**sept choix sur huit à la recommandation** ; SL1-2 à l'autre option, avec la note de l'opérateur. Les choix mot pour mot, la note et les décisions A3 citées et
datées : journal Passe SL2. Ce paragraphe dit ce qui s'applique au lot 2 ; là où les §§ 26 et 27 diffèrent, il l'emporte.

| Carte | Le choix, mot pour mot | Ce qui s'applique |
|---|---|---|
| SL1-1 | « +7,5 % par tour (décision A3 : change SY-05) » | la poule à +7,5 % par tour (A3) ; le tableau et la finale recalés sur cette pente |
| SL1-2 | « La raccourcir (les rivaux de finale, la course recalée) », et la note | les durées médianes de la référence : la poule environ 2 min, le tableau 2 à 4 min, la finale 3 à 4 min au plus (A3, elles précisent DB5) ; un rythme bien moins vif que 118 coups par minute, « une scene de theatre » |
| SL1-3 | « L’automatique garde la plus forte pour la rupture (au lot 2, la course recalée) » | l'automatique de tous garde sa plus forte offensive pour la rupture |
| SL1-4 | « Le reprendre au lot 2, avant mon essai » | les tactiques aux signaux mesurées telles que la page les offre ; le second critère de SY-07 tenu avant l'essai |
| SL1-5 | « Le reprendre au lot 2, avec la tactique » | le test de AC-12 au tableau et en finale repris avec la tactique |
| SL1-6 | « Sa charge au premier palier (au lot 2) » | la charge du coup puissant de Ren entendue au premier palier, comme une compétence |
| SL1-7 | « La suivante possédée prend la place (au lot 2) » | une sauvegarde qui emportait le coup puissant : la compétence possédée suivante prend sa place, dans l'ordre de la page |
| SL1-8 | « Reçu ; le lot 2 ensuite » | le lot 1 reçu ; le lot 2, puis l'essai de l'opérateur (SY-14) |

### 28.1 Le lot 2, dans l'ordre

1. **La durée et le rythme d'abord** (SL1-2, A3). La note de l'opérateur, mot pour mot : « selon ce que tu evoques il faut que tu baises la duree : Les durées
   médianes de la référence : la poule environ 2min, le tableau 2-4min , la finale 3-4min max. et Le rythme vif : 118 coups par minute, est trop intense c'est a
   peine si nous pouvons apprecier le combat et faire une action,... apres tout on doit rester attentif a ce qui se passe et voir cela comme une scene de
   theatre ». Plus court et plus lent à la fois, c'est beaucoup moins de coups par duel : chaque coup pèse plus (la santé ou la puissance), et ce qui se compte
   en secondes suit la cadence (la jauge et sa décroissance, les PA, les recharges). DB5-3 (5 × la charge) et DB5-4 (« 10 s, ×2, jauge de 70 ») sont des A3,
   gardées sauf décision de l'opérateur. La note ne chiffre pas le rythme : ses candidats mesurés (coups par minute, temps entre deux coups, silences) lui
   sont soumis avant de recaler la course.
2. **L'automatique** de SL1-3 pour tous.
3. **La course recalée une fois**, sur ces règles : la poule à +7,5 % par tour (SL1-1, A3), le tableau et la finale visés par AC-15, graines de calage puis
   graines tenues à part.
4. **La tactique** (SY-08 à SY-10) et ses signaux (SL1-4), **l'équilibre** repris avec elle (SL1-5).
5. **La main** dans l'arène, **la sauvegarde** (SL1-7), **la charge du coup puissant entendue** (SL1-6).
6. **L'essai de l'opérateur** (SL1-8, SY-14).


## 29. Le lot 2 en cours (13/11/2026, journal Passe SL3)

Branche `claude/combat-sym-lot2-017fdf`, non fusionnée. **Le rythme** : mesuré et soumis à l'opérateur, https://claude.ai/artifact/LxbnwW9Q3vq7f8BqcETVk2 (`briefs/fiche-combat-sym-lot2-rythme.html`) : un candidat ralentit tout le temps du duel d'un facteur s (les charges et leurs recharges, les écarts d'un enchaînement, les protections et les soutiens) et alourdit chaque coup (puissance et jauge) pour tenir les durées de l'opérateur, la décroissance de la jauge ×k/s ; la rupture garde ses 10 s (DB5-4, A3). Les candidats : ×1,5 (81 coups par minute), ×2 (61, recommandé), ×2,5 (49), ×3 (40) contre 120 aujourd'hui ; leurs nombres : journal Passe SL3. `AUTO_CADENCE` = { charge, power, gap, effect }.

**Construit** (sans fusion) : l'automatique de SL1-3 comme la tactique de quatre lignes « comme l'automatique » (`tacticChoice`) ; la tactique (§ 25.5 : les conditions de chaque famille, `AUTO_CONDS_OF` ; `kit.tactic`, `setTactic` ; C sur la page des compétences et la fiche de match) ; la main (`autoDuel(..., { commands })`, `AutoReplay.replace`, `ArenaApp.press` ; les touches 1 à 4, la croix de la manette, le clic) ; SY-10 (`V2State.$pending`, `settlePending`) ; SL1-6 (le coup puissant au premier palier) ; SL1-7 (`heavyOutOfFour`, `setLoadout` refuse le coup puissant) ; les textes du guide et de la première leçon.

**SL1-4** : les tactiques aux signaux, telles que la page les offre, restent loin sous l'automatique (0 à 15 % contre 41 % de titres au rythme d'aujourd'hui) ; une règle à PA pleins ne sauve pas un soutien retenu (0 à 2 %). La question va à la fiche d'essai, après le rythme.

**Reste** : le rythme appliqué, la course recalée une fois (+7,5 %, AC-15), deux nombres épinglés remesurés, SL1-4 et AC-12 refaits avec la tactique (SL1-5), les preuves du navigateur, la fiche d'essai.


## 30. La fiche du rythme relue, la première partie du lot 2 fusionnée (13/11/2026, journal Passe SL4)

La fiche https://claude.ai/artifact/LxbnwW9Q3vq7f8BqcETVk2 relue : RY-1 « ×3 plus lent : environ 40 coups par minute » (pas la recommandation), RY-2 « Étirés avec le reste », RY-3 « Garder 10 s (DB5-4) » avec sa note (décision A3, mot pour mot au journal : la rupture après le même nombre de coups par défaut pour chacun, environ 20 à 25, les dégâts ×1,4 pendant 10 s, des valeurs par défaut que les stats et les compétences modulent), RY-4 « Fusionner la première partie dès ses preuves ». Ce qui s'applique :

- **Le rythme** : `AUTO_CADENCE` = { charge 1,8, power 3,2, gap 3, effect 3 } ; les recharges suivent les charges (DB5-3) ; le premier tirage 1,8 s.
- **La rupture** : `AUTO_RULES.gauge` = { max 70, blows 22,5, decay 0,16, guardMul 2 }, `brk` = { stun 10, dmg 1,4 } ; un coup d'attaque simple un coup de la jauge, une compétence ou un coup puissant deux (un casseur × son gaugeK), partagés sur ses coups, × 10 / Endurance, la garde ×2, la protection et le renfort (`autoGaugeHit`).
- **La course** : recalée une fois, la poule à +7,5 % (SL1-1), le tableau ×1,335 et la finale ×1,749 sur 200 parties de calage, tenue à part sur les graines 101 à 300.

Mesuré sur les 200 parties tenues à part : 39 coups par minute ; la rupture en 25 coups pour Ren et 20 pour les rivaux (médianes) ; 1 min 51, 3 min 08, 3 min 50 ; la référence 92 / 93 / 100 en poule, 66 % en demi-finale, 48 % en finale, 31 % de titres. La poule trop facile à ses deux derniers tours tient à la pente A3 de SL1-1 : à soumettre à l'opérateur.

Ensuite, à sa demande, l'atelier du système de combat final, dans une séance neuve : `briefs/atelier-combat-final-brief.md`. Les lots 3 et 4 du § 26.2 attendent sa fiche.

## 31. L'atelier du système de combat final (13/11/2026, journal Passe CF1)

**La demande** : `briefs/atelier-combat-final-brief.md` (ses mots du 13/11 cités). Les mots de l'opérateur du 13/11 qui le complètent, mot pour mot : sur les PA, « Oui voila si les recharges gerent deja l'usage de competences a les PA ne sont plus necessaire. dans tout dependamment de niveau/puissance/type de la competences, la recharge sera rapide,moyen,longue puis le gambit tactique permet aussi de determiner a quel moment on veut rendre actif une competence » ; sur le reste du brief (la garde et l'esquive par les stats, la garde à −80 % à revoir, une cote lisible des deux fiches pour des paris plus tard, cette fiche à la place de la fiche d'essai du lot 2) : « sinon les autres points sont valides ».

**Statut** : un atelier ; rien du jeu n'est changé ; une fiche d'arbitrages publiée (§ 31.6), en attente de l'opérateur.

### 31.1 Le laboratoire

`tools/auto-final/` : une copie du duel du jeu (`sim.mjs`, `src/combat/auto.ts` à `9e2bc1f`) dont chaque mécanique est un interrupteur, branchée sur les parties entières par deux transformations du chargeur de Vite (`lab.mjs` : `autoDuel` passe par la copie ; `autoBoutOf` laisse la fiche de match choisir le kit et la tactique d'un joueur du laboratoire, et pose sur les combattants l'équipement de Ren et le kit du rival). **Prouvée identique au jeu** (`identity.mjs`) : 2 240 duels sur 2 240 événement par événement, trace comprise, et 120 parties entières sur 120 (cinq politiques, état final et empreinte). Les outils : `diag.mjs` (le diagnostic), `bank.mjs` (les combats d'une politique gardés pour être rejoués en millisecondes), `level.mjs` (un jeu de règles à niveau égal : ses rivaux ramenés étape par étape là où l'automatique de la référence gagne 85 / 65 / 50 %, puis l'automatique, la meilleure tactique unique, la meilleure tactique par rival et des appuis au hasard sur des combats tenus à part), `search.mjs` et `kits.mjs` (chaque kit d'un répertoire de sept compétences avec sa meilleure tactique contre chaque rival, chaque rival à son niveau, le test de AC-12), `gearfx.mjs` (chaque pièce portée à la place de celle de Ren), `final.mjs` et `measure.mjs` (la course recalée comme AC-16 le prévoit, puis toutes les politiques sur 200 parties tenues à part, les joueurs adaptés compris), `modes.mjs` (les tactiques de la page sur parties entières), `adapt-bank.mjs` (une tactique par rival apprise à la course du jeu de règles), `pool.mjs` (la pente de la poule), `odds.mjs` et `odds-run.mjs` (la cote).

### 31.2 Le diagnostic (le jeu d'aujourd'hui ; 200 parties tenues à part, graines 101 à 300)

| Mesure | Résultat |
|---|---|
| Les politiques | la référence 31 % de titres (92 / 93 / 100 en poule, demi 66 %, finale 48 %), le planificateur 18 %, le curieux 21 %, le diligent et l'oisif 0 % |
| Les dégâts de Ren (poule / tableau / finale) | attaque simple 37 / 37 / 35 %, coup puissant 21 / 22 / 23 %, compétences 43 / 41 / 42 % ; pendant une rupture 27 / 14 / 8 % ; les coups gardés 3 à 4 % |
| Les dégâts du rival | attaque simple 45 / 54 / 56 %, coup puissant 40 / 35 / 27 %, compétences 15 / 11 / 18 % |
| Les couches (les combats de la référence rejoués, une couche retirée) | tel quel 95 / 73 / 48 % ; sans les points de l'équipement 83 / 21 / 0 % ; sans la vigueur 94 / 48 / 13 % ; compétences au niveau 1 94 / 67 / 18 % ; sans l'entraînement 92 / 72 / 39 % ; Ren de départ 73 / 6 / 0 % |
| Les PA | l'automatique ne reste jamais aux PA pleins (il dépense à 5) ; l'Estoc (4 PA) prête à 2 à 5 % des choix de Ren ; retirés sans recalage, la finale de la référence passe de 48 à 84 % |
| Les tactiques de la page au rythme ×3 (SL1-4 de nouveau) | l'automatique 31 % ; offensives à la rupture **41 %** (0 % en Passe SL3) ; la plus forte pour finir 33 % ; quand il charge 32 % ; dès que prêtes 26 % ; protections retenues 5 à 7 % ; soutiens retenus 0 à 6 % ; appuis au hasard 21 à 24 % |
| Une tactique par rival (ses quatre compétences, apprise sur les graines de calage) | **52 % de titres** (100 / 97 / 100, demi 93 %, finale 56 %) contre 31 % ; avec Fente apprise, Tourbillon et Fracas achetés et le kit choisi par rival : 41 % |
| L'équipement | le sabre et les bottes (+2 de Vivacité, AC-11) la meilleure pièce de leur emplacement contre six ou sept rivaux sur sept |
| La cote | une formule des fiches suit les combats entre rivaux (Brier 0,193, le favori gagne 71 %) mais pas ceux de Ren (0,545) ; 60 combats d'essai, les formes du jour connues : 0,106 et 0,099, le favori gagne 84 et 86 % |

**Lecture** : les statistiques pèsent lourd, la tactique par rival aussi, mais pour une raison cachée : les PA sont un budget commun que l'automatique dépense mal, et c'est l'allocation de ce budget qu'une tactique améliore. Les réponses qu'elle trouve sont opaques (« Rempart dès qu'il est prêt » contre Vessa).

### 31.3 Les mécaniques mesurées, à niveau égal (`level.mjs`, 999 combats tenus à part)

| Jeu de règles (poule / tableau / finale) | Automatique | Une tactique pour tous | Une tactique par rival | Appuis au hasard |
|---|---|---|---|---|
| le jeu (avec les PA) | 85 / 66 / 48 | 97 / 79 / 46 | 97 / 88 / 57 | 81 / 68 / 40 |
| sans PA, DB5-3 (G1, les styles des rivaux) | 85 / 62 / 43 | 85 / 62 / 43 | 94 / 77 / 47 | 67 / 41 / 31 |
| G1, la recharge à son niveau (G2) | 87 / 62 / 45 | 94 / 61 / 33 | 95 / 72 / 46 | 70 / 43 / 36 |
| G1, trois classes 15 / 30 / 50 s (G3) | 82 / 65 / 50 | 91 / 68 / 51 | 91 / 72 / 86 | 61 / 43 / 44 |
| G1, les terrains (G4) | 85 / 62 / 44 | 85 / 62 / 44 | 90 / 67 / 55 | 74 / 41 / 42 |
| G4, la parade 4 coups (G5) | 87 / 61 / 45 | 87 / 61 / 45 | 91 / 67 / 50 | 63 / 48 / 33 |
| G5, la garde par les stats (G6) | 87 / 67 / 43 | 85 / 68 / 40 | 90 / 73 / 51 | 67 / 52 / 37 |
| G1, la garde par les stats (G8) | 86 / 59 / 48 | 86 / 59 / 48 | 92 / 68 / 52 | 72 / 46 / 39 |
| le prototype PF | 84 / 69 / 49 | 91 / 64 / 43 | 92 / 77 / 46 | 72 / 56 / 35 |
| PF, Ferveur sur la prochaine action ×2,2 (P2, avant les réglages de PF) | 87 / 64 / 43 | 90 / 72 / 46 | 93 / 78 / 59 | 82 / 58 / 36 |

Les PA gardés avec un surplus non perdu (plafond 8) ne changent rien ; un PA par garde ou esquive réussie affaiblit Ren de 16 à 21 points avant recalage. Les trois classes nommées vident la finale de ses ruptures (0,4 par combat, 27 coups par minute).

### 31.4 Les prototypes et leurs mesures sur parties entières

**PF, sans PA** (`variants.mjs`) : sans PA, les recharges de DB5-3 ; le coup puissant quand l'adversaire ne peut se défendre ; l'automatique de SL1-3, sa plus forte offensive partant aussi sur son terrain ; chaque rival son style (`STYLE_TACTIC`) ; les terrains (la Taille éclair et l'élan de Vessa punissent une charge ×1,5 ; la Fente, la Feinte et la riposte de Cassius percent la garde et la moitié d'une protection ; l'Estoc, le châtiment d'Ilse et la chute de Marek achèvent ×1,5 un adversaire rompu ou sous le tiers) ; la parade (2 coups à la jauge du frappeur) ; la garde de −30 à −70 % selon la Défense contre l'Attaque ; les effets d'équipement (`GEAR_FX`) ; la Vivacité des pièces à moitié ; Tourbillon ×0,8 (sans PA il dominait les kits). Sa course recalée sur 200 parties de calage (graines 1 à 100 et 301 à 400) : Vessa 1,286, Tobin 1,815, Cassius 1,326, Orla 1,132, Ilse 1,257, Marek 1,333, Rhosk 1,552 ; la poule à +7,5 % ; le tableau ×1,506, la finale ×1,732.

| PF (sans PA), 200 parties tenues à part | Titres | j2 / j4 / j5 | Demi | Finale | Durées poule / tableau / finale |
|---|---|---|---|---|---|
| la référence | 36 % | 92 / 99 / 98 | 71 % | 52 % | 91 / 144 / 220 s |
| la référence, une tactique par rival (apprise à cette course) | 36 % | 92 / 99 / 98 | 70 % | 53 % | 91 / 146 / 225 s |
| le curieux | 30 % | 98 / 97 / 91 | 57 % | 53 % | 102 / 193 / 363 s |
| le planificateur | 24 % | 92 / 99 / 98 | 54 % | 45 % | 91 / 137 / 224 s |
| le diligent | 0 % | 95 / 83 / 78 | 13 % | 0 % | 98 / 154 / 190 s |
| l'oisif | 0 % | 84 / 52 / 44 | 1 % | 0 % | 100 / 122 / 220 s |

Le rythme de la référence : 36,5 coups par minute ; la rupture en 38 coups pour Ren (son Endurance), 16 pour les rivaux (RY-3 : 20 à 25 par défaut, modulés par les stats et les compétences) ; 1,44 rupture par combat. Avec l'automatique de SL1-3 tel quel (PG, sa course recalée) : la référence 31 %, 40,2 coups par minute, la finale à 4 min 22 s (au-delà des 3 à 4 min de SL1-2).

**Les tactiques de la page dans PF** (`modes.mjs`) : l'automatique 36 % ; « protections dès que prêtes », « soutiens quand une offensive peut suivre », « la plus forte pour finir » 36 à 37 % (ses propres règles) ; offensives quand il charge 19 %, à la rupture 13 %, dès que prêtes 13 %, quand il se protège 3 % ; protections retenues 2 % ; soutiens à la rupture 5 %, jamais 4 % ; appuis au hasard 20 à 24 %. Une tactique par rival apprise à la course de PF ne gagne rien (36 %) ; dans PG, +4 points (35 contre 31 %).

**La tension centrale.** Avec les PA, chaque compétence se paie sur un budget commun : la tactique répartit ce budget, et attendre ne coûte rien tant que les PA ne plafonnent pas. Sans PA, chaque compétence a sa propre horloge : la retenir perd du temps de recharge, et « dès qu'elle est prête » (ou sur son terrain, ce que l'automatique de PF fait déjà) devient presque toujours le meilleur choix. Ni des terrains ×2, ni deux utilisations gardées par compétence ne rendent l'attente payante (`modes.mjs` sur PF-T2, PG-T2, PF-C2, PG-C2, PG-C2T2 : les tactiques d'attente 2 à 34 % contre l'automatique 39 à 74 %). Un souffle commun (après une compétence, aucune autre pendant 10 s) semblait la rendre à la course de PF (PG-S10 : l'automatique 50 %, une tactique par rival 57 %) ; **recalé sur sa propre course** (Vessa 1,137, Tobin 1,862, Cassius 1,337, Orla 1,13, Ilse 1,411, Marek 1,443, Rhosk 1,796 ; tableau ×1,301, finale ×1,746), le gain disparaît : la référence 27 % (95 / 100 / 92, demi 66 %, finale 41 %, 1 min 36 / 3 min 21 / 4 min 10, 41 coups par minute), une tactique par rival 26 %, offensives à la rupture 10 %, appuis au hasard 11 à 12 % ; à 20 s, tout s'effondre.

**PK, les PA gardés** (le prototype recommandé) : l'automatique de SL1-3, les styles, les terrains, la parade à 2 coups, la garde par les stats, les effets d'équipement, la Vivacité des pièces à moitié. Sa course recalée sur 200 parties de calage : Vessa 1,288, Tobin 1,569, Cassius 1,228, Orla 0,884, Ilse 1,247, Marek 1,106, Rhosk 1,214 ; la poule +7,5 % ; le tableau ×1,437, la finale ×1,791.

| PK (les PA gardés), 200 parties tenues à part | Titres | j2 / j4 / j5 | Demi | Finale | Durées poule / tableau / finale |
|---|---|---|---|---|---|
| la référence adaptée (une tactique par rival, apprise sur les parties de calage) | 49 % | 96 / 100 / 99 | 85 % | 58 % | 87 / 175 / 152 s |
| le curieux | 51 % | 98 / 99 / 96 | 83 % | 63 % | 91 / 182 / 256 s |
| la référence | 34 % | 96 / 96 / 99 | 72 % | 48 % | 89 / 136 / 165 s |
| le planificateur | 25 % | 96 / 96 / 99 | 55 % | 46 % | 89 / 134 / 163 s |
| le diligent | 0 % | 100 / 99 / 87 | 23 % | 0 % | 84 / 136 / 131 s |
| l'oisif | 0 % | 89 / 94 / 64 | 4 % | 0 % | 88 / 106 / 120 s |

Le rythme de la référence : 39,9 coups par minute ; la rupture en 23 coups pour Ren, 16 pour les rivaux ; 2,39 ruptures par combat. Les durées de la poule et de la finale un peu courtes (SL1-2 : environ 2 min, 3 à 4 min) : à régler au premier lot par les PV, sans toucher aux chances. Les tactiques de la page : l'automatique 34 % ; offensives quand il charge 32 %, à la rupture 25 % ; protections retenues 12 à 13 %, dès que prêtes 24 % ; soutiens retenus 4 à 8 % ; appuis au hasard 32 % (un choix sur quatre) et 22 % (un sur deux). La cote par 60 combats d'essai : Brier 0,072 hors écran (le favori gagne 90 %), 0,086 pour Ren (88 %).

**Lecture.** Le budget commun des PA est ce qui donne du poids au moment de lancer : avec lui, une tactique adaptée au rival dépasse nettement l'automatique (52 contre 31 % dans le jeu, 49 contre 34 % dans PK) ; sans lui, l'automatique décide bien et la tactique ne rapporte plus (36 contre 36 % dans PF, 26 contre 27 % avec un souffle). C'est contraire à la direction de l'opérateur sur les PA : la fiche le dit et le lui soumet (CF-02).

**L'équipement dans PF** (`gearfx.mjs`, la référence de l'étape portant chaque pièce à la place de la sienne) : au tableau, aucune arme, armure ni accessoire ne domine ; en finale, la lame importée domine les armes, rien d'autre. À pleine Vivacité (AC-11), le sabre et les bottes dominent.

**La poule** (`pool.mjs`, la course de PF gardée) : +7,5 % → la référence 92 / 99 / 98 ; +10 % → 92 / 98 / 99 ; +12,5 % → 92 / 97 / 95 ; +15 % → 92 / 97 / 88 ; +20 % → 92 / 91 / 59 ; +25 % → 92 / 89 / 36 (AC-15 : 95 / 85 / 75). La pente bouge le dernier tour par marches ; le j4 reste au-dessus de sa visée.

**La cote dans PF** (`odds-run.mjs`) : 60 combats d'essai, les formes du jour connues : Brier 0,085 hors écran (le favori gagne 87 %) et 0,091 pour les combats de Ren (88 %), les dixièmes de la cote suivis ; la formule des fiches : 0,239 et 0,463.

### 31.5 Ce que l'atelier n'a pas fait

- L'équilibre du catalogue sans PA (AC-12) : les kits de la référence restent tenus en poule et au tableau, pas en finale (Vessa et Tobin, une seule bonne réponse) ; à refaire au premier lot, comme SY-06.
- Les films de l'arène : le prototype n'est pas dans le jeu (rien sous `src/`) ; ils viendront avec le lot 2.
- La table des kits par rival a été apprise sur P1 (la parade à 4 coups, la lame à ×1,25, la Vivacité entière), pas sur PF.

### 31.6 La fiche d'arbitrages

https://claude.ai/artifact/NVyUoTFKBigFFzzm1abjUz (`briefs/fiche-combat-final.html`), publiée le 13/11/2026, seize cartes, à remplir par l'opérateur ; elle remplace la fiche d'essai du lot 2 (son « sinon les autres points sont valides »). Les décisions A3 marquées : CF-03 (les recharges, change DB5-3), CF-11 (la Vivacité des pièces, change AC-11), CF-13 (la pente de la poule, si +15 % : change SL1-1), CF-15 (le § 6.1 du contrat projet). Gardées : DB5 et SL1-2 (les durées), RY-1, RY-3 (la rupture), DB7-1, AC-07 (pas de riposte : la parade n'en est pas une), AC-16 (son principe), SY-01 (les mêmes règles pour tous : les styles sont des tactiques, pas des règles).

| Carte | Sujet | Recommandation |
|---|---|---|
| CF-01 | Le diagnostic | reçu |
| CF-02 | Les PA | les garder, leur budget commun (contre la direction de l'opérateur, chiffres à l'appui) |
| CF-03 | Les recharges (DB5-3, A3) | 5 × la charge à son niveau, dite rapide / moyenne / longue |
| CF-04 | La garde (DB5-2) | −50 % à force égale, de −30 à −70 % selon la Défense contre l'Attaque |
| CF-05 | La parade | 2 coups à la jauge du frappeur |
| CF-06 | Les terrains | les terrains et deux conditions (« quand il se protège », « quand sa jauge passe les deux tiers ») |
| CF-07 | Les styles | chaque rival sa tactique, dite sur la fiche de match |
| CF-08 | Les soutiens | Ferveur sur la prochaine action, mesurée au premier lot |
| CF-09 | L'automatique | garder SL1-3 |
| CF-10 | Les effets d'équipement | ces effets, réglés au premier lot (AC-12 étendu aux pièces) |
| CF-11 | La Vivacité des pièces (AC-11, A3) | à moitié |
| CF-12 | La course | calée sur la référence (AC-14, AC-15) |
| CF-13 | La pente de la poule (SL1-1, A3) | garder +7,5 % |
| CF-14 | La cote | la part de combats d'essai, pour plus tard |
| CF-15 | Le § 6.1 (A3) | l'amender avec le texte ajusté aux choix |
| CF-16 | La construction | en quatre lots, l'essai après le lot 2 |

## 32. La proposition « La Brute » : le duel de La Brute, la préparation de la Cité (13/11/2026, journal Passe CF2)

Statut : la proposition de l'agent, faite à la demande de l'opérateur sans attendre son aval ; publiée le 13/11/2026 (§ 32.7), elle remplace la fiche de l'atelier CF1 (§ 31.6). Rien sous `src/` : tout au laboratoire `tools/auto-final/` (§ 31.1), sa copie toujours prouvée identique au jeu (2 240 duels, 120 parties entières). Les décisions A3 qu'elle toucherait restent à l'opérateur, mot pour mot, avant toute construction (§ 32.6).

### 32.1 La demande, mot pour mot (13/11/2026)

« je t'ai demande de proposer/implementer la solution la plus optimale selon toi qui allie strategie simulation et preparation ou la tactique par rival permet de maximiser les chances de gagner en plus de notre bon entrainement/preparation donc maintenant le gambit tactique permet de savoir quand nous voulons utiliser telle competences a tel moment et des actions en continue pour les attaques simples et lourdes + les gardes/esquives ... les competences doivent creer une difference pour changer le rythme du combat ou creer une faille. sachant que oui chaque rivaux ont leur propre maniere de combattre ... mais je pense vraiment que le jeu Brute doit etre une inspiration principale avec notre valeur ajoutee concrete,.
Donc analuyse le plus profondement possible et propose moi une solution optimale selon ta perception et sans forcement avoir mon aval. je veux que tu proposes toutes les idees concrete que tu as. et qui peuvent bonifier notre jeu »

### 32.2 Le modèle proposé (`BK5`)

- **Deux couches.** La couche continue, automatique : l'attaque simple et son enchaînement, le coup puissant et sa recharge (SY-02, DB5-3), la garde et l'esquive par les stats, la rupture de RY-3. La garde prend de 30 à 70 % des dégâts selon la Défense contre l'Attaque (50 % à égalité ; DB5-2 à revoir, la demande de l'opérateur). Les coups d'éclat : les quatre compétences, décidées par le plan de combat.
- **Les coups d'éclat comptés** (comme les super-compétences de La Brute) : 2, 2, 3, 3, 4 usages par combat du niveau 1 au niveau 5, et un délai entre deux usages, rapide (8 s), moyen (16 s) ou long (28 s) selon son type (la « recharge rapide, moyenne, longue » de l'opérateur). Plus de PA (AC-03). Les compétences chargent à ×0,6 de leur temps d'aujourd'hui, celles qui exploitent à ×0,4 (elles tiennent dans une faille). Un rival : le niveau 1, 2, 3 de ses compétences en poule, au tableau, en finale.
- **La faille** : un état visible d'un combattant, ni garde ni esquive, les dégâts subis +25 %. Créée par Fracas (8 s), la Feinte qui interrompt un gros coup en charge (6 s, l'usage adverse perdu, 1 s avant qu'il agisse de nouveau), la Garde de riposte qui pare un gros coup dans sa fenêtre de 3 s (6 s, sans contre-coup : AC-07), un gros coup esquivé (2,5 s). La rupture reste la grande faille (10 s, ×1,4).
- **Un rôle par compétence** (`BRUTE_ROLES`) : exploiter (l'Estoc ; la Chute de fer de Marek, le Châtiment d'Ilse : ×2 dans une faille, une rupture ou sur un adversaire qui charge, ×0,6 sinon), punir (la Taille éclair, la Fente de Vessa : ×1,7 sur un adversaire qui charge), percer (la Fente, la Riposte de Cassius : à travers la garde et la protection), casser (le Tourbillon, inesquivable ; le Coup sauvage de Tobin, la Taille du Nord de Rhosk), ouvrir (Fracas ; l'Épaule d'Orla), interrompre (la Feinte), protéger (le Rempart, la Peau de fer, les protections des rivaux), parer (la Garde de riposte ; la protection de Cassius), accélérer (la Ferveur ; le Tempo de Vessa : les charges ×0,7 pendant 15 s), ralentir (le Cri de guerre ; le Rugissement de Rhosk : les charges adverses ×1,4 pendant 12 s), charger (la Concentration et les soutiens des rivaux : la prochaine action offensive ×2).
- **Le plan de combat** : une condition par compétence parmi celles de son rôle (SY-08), l'ordre des quatre la priorité (AC-09) ; deux conditions nouvelles, « dans une faille » et « au début ». **L'automatique joue le plan général** mesuré : l'Estoc dans une faille ou à la rupture (ou pour finir), la Taille éclair dès qu'elle est prête, la Ferveur quand Ren est blessé ou à la rupture adverse, la Feinte sur un gros coup en charge, la protection quand un gros coup arrive, et passée la moitié d'une santé, plus rien de gardé.
- **Les styles des rivaux** (`BRUTE_STYLES`), sous les mêmes règles (SY-01) : leurs pièces (le cuir léger de Vessa, esquive ×2 ; le bouclier d'Ilse, garde ×1,6 ; Marek et Rhosk lourds, esquive ×0,3), leur coup puissant (Tobin et Orla dès qu'il est prêt), leur plan ; la protection de Cassius pare.
- **Les effets d'équipement** de CF1 (`GEAR_FX`) et la Vivacité des pièces à moitié (CF-11).
- Le rythme et les durées : l'attaque simple charge ×1,35 (moins de compétences, l'attaque simple remplit le temps ; RY-1 gardé), les santés ×1,2.

### 32.3 Le laboratoire

- `sim.mjs` : l'interrupteur `brute` (`BRUTE` ses nombres, `BRUTE_ROLES`, `BRUTE_STYLES`) : les usages par combat et le délai, la faille (`openUntil`), le coup esquivé qui ouvre, la parade, l'interruption, l'accélération et le ralentissement des charges, chaque rôle son automatique (`autoRole` ; `plan: 'general'` l'automatique du modèle proposé ; `late` : passée la moitié d'une santé, rien n'est gardé), les conditions « dans une faille » et « au début ». Sans lui, la copie reste le jeu : `identity.mjs` repassé après le dernier interrupteur, 2 240 duels sur 2 240 et 120 parties sur 120.
- `lab.mjs` : `bruteOf` (le rôle, les usages selon le niveau, ou selon l'étape pour un rival, le délai, la puissance et la charge, le style d'un rival) ; l'étape d'un combat posée sur ses combattants (les combats du joueur et ceux hors écran).
- `brute.mjs` : un jeu de règles à niveau égal (les rivaux de chaque étape réglés pour que l'automatique gagne 85 / 65 / 50 % sur les combats de calage, deux passes), puis sur les combats tenus à part : l'automatique, la meilleure tactique unique, la meilleure tactique par rival, le meilleur kit par rival parmi quatorze archétypes, des appuis au hasard (un choix sur quatre, sur deux) ; un choix par rival gardé seulement s'il bat l'automatique de 3 points sur 25 combats de calage au moins, chaque kit dans l'ordre des quatre du jeu.
- `brute-games.mjs` : la course recalée comme AC-16 (ou sur le planificateur, `--fitPolicy=planner --target=0.5,0.5`), puis sur 200 parties tenues à part : les cinq politiques, une tactique pour tous, un plan par rival (`adapte-tactique`), la référence qui apprend la Feinte, achète Fracas et choisit un kit et un plan par rival (`adapte`), des appuis au hasard.
- Les jeux de règles : `BU` (les usages seuls), `BC` (les recharges seules, rapide 15 s, moyenne 30 s, longue 50 s, avec rôles, failles et styles), `BF`, `BS`, `BK`, `BK2` (l'Estoc rapide), `BK3` (usages 2, 2, 3, 3, 4), `BK4`, **`BK5` le modèle proposé**.

### 32.4 Les mesures à niveau égal (200 parties de calage, graines 1 à 100 et 301 à 400 ; 200 tenues à part, 101 à 300)

| Poule / tableau / finale (%) | Automatique | Une tactique pour tous | Plan par rival | Kit par rival | Hasard 1 sur 4 | Hasard 1 sur 2 |
|---|---|---|---|---|---|---|
| Le jeu d'aujourd'hui (PA) | 85 / 62 / 47 | 94 / 91 / 59 | 98 / 89 / 50 | 93 / 89 / 52 | 81 / 62 / 31 | 80 / 63 / 29 |
| BC : sans PA, recharges seules, rôles, failles, styles | 85 / 62 / 32 | — | 97 / 94 / 63 | 98 / 90 / 56 | 72 / 69 / 66 | 74 / 75 / 78 |
| BU : sans PA, usages comptés seuls | 85 / 66 / 49 | — | 95 / 74 / 49 | 94 / 85 / 49 | 58 / 55 / 31 | 51 / 56 / 36 |
| BS : usages, rôles, failles, styles | 83 / 61 / 39 | — | 89 / 79 / 74 | 92 / 77 / 85 | 32 / 39 / 16 | 24 / 42 / 12 |
| BK2 : et la garde par les stats, l'équipement, l'Estoc rapide | 89 / 67 / 62 | 96 / 84 / 94 | 98 / 93 / 62 | 96 / 85 / 62 | 31 / 44 / 46 | 28 / 37 / 38 |
| **BK5 : le modèle proposé** | **81 / 65 / 54** | 75 / 75 / 51 | **99 / 75 / 73** | **83 / 89 / 77** | **67 / 46 / 41** | **60 / 45 / 36** |

- Les recharges seules : le hasard bat l'automatique au tableau et en finale. Les usages comptés : le hasard tombe sous l'automatique.
- Dans le jeu d'aujourd'hui et dans BK2, une tactique unique pour tous les rivaux bat l'automatique de loin (+9 / +29 / +12 ; +7 / +17 / +32) : c'est un défaut de l'automatique (la Taille éclair gardée pour un instant rare, la Ferveur lancée trop tôt, des usages jamais dépensés), pas une adaptation au rival. Dans BK5, l'automatique joue le plan général et aucune tactique unique ne le dépasse partout ; le plan par rival et le kit par rival le dépassent.
- Le modèle proposé, avec le kit par rival : 1,3 à 1,7 faille et 0,7 à 1,1 interruption par combat au tableau et en finale, deux ruptures ; Ren lance 6 à 9 coups d'éclat par combat, son rival 4 à 7 ; 41 à 44 coups par minute.
- Les choix par rival (BK5) : la Feinte et l'Estoc contre Vessa et Rhosk ; Fracas, la Taille éclair, l'Estoc et le Cri contre Cassius ; Fracas et l'Estoc contre Ilse au tableau, Fracas, la Feinte, l'Estoc et la Concentration en finale ; la Peau de fer, le Rempart, l'Estoc et le Cri contre Ilse sur les parties de calage ; Fracas et l'Estoc contre Marek en finale (de 53 % à 88 % sur le calage) ; l'Estoc gardé pour la rupture contre Vessa et Cassius.

### 32.5 Sur parties entières (200 parties tenues à part)

| Titres | Le jeu d'aujourd'hui | BK5, course AC-16 | BK5, course sur le joueur moyen |
|---|---|---|---|
| La référence (l'automatique) | 31 % | 33 % | 40 % |
| La référence, une tactique pour tous | — | 42 % | 56 % |
| La référence, un plan par rival | 52 % | 54 % | 63 % |
| La référence qui apprend la Feinte, achète Fracas, un kit et un plan par rival | — | 46 % (demi 96 %) | 56 % |
| Le planificateur | 18 % | 17 % | 22 % |
| Le curieux | 21 % | 0 % | 1 % |
| Le diligent, l'oisif | 0 % | 0 % | 0 % |
| Des appuis au hasard, 1 sur 4 / 1 sur 2 | 21 à 24 % | 16 % / 9 % | 27 % / 18 % |

- La course de BK5 (AC-16) : `{"norm":{"vessa":1.075,"tobin":1.432,"cassius":1.078,"orla":1.043,"ilse":0.858,"marek":0.95,"rhosk":1.222},"pool":[1,1.075,1.15],"stage":{"1":1.428,"2":1.939}}` ; sur le joueur moyen, l'étape 1 à 1,408, la finale à 1,85.
- Le rythme : 43,6 coups par minute, la rupture en 28 coups pour Ren et 27 pour les rivaux, 1,7 par combat ; les durées médianes 1 min 13 / 3 min 25 / 2 min 27 (la poule trop courte, la finale un peu courte : à régler au lot 1 par la santé).
- **[?] Le curieux** : 0 à 2 % dans tous les jeux de règles à usages (21 % aujourd'hui) ; il garde l'épée d'entraînement et ne monte pas ses compétences : le modèle convertit cet écart de build en défaite en finale. Avec les usages 2, 2, 3, 3, 4 et l'automatique d'avant (BK3) : 7 à 13 %. À corriger au lot 1 (la ville qui nourrit le build, la finale recalée).
- Les étapes intermédiaires (à la course AC-16) : BK la référence 24 %, un plan par rival 28 % ; BK2 31 % et 87 % (l'écart venait surtout du défaut de l'automatique) ; BK3 46 % et 87 %, le hasard 27 % et 16 % ; BK4 31 % (sur le joueur moyen 63 %).

### 32.6 Les décisions que la proposition toucherait

AC-03 (« Les garder : +1 par attaque simple qui touche, les compétences les paient » : retirés, les usages comptés les remplacent) ; DB5-3 (« 5 × le temps de charge », A3 : gardée pour le coup puissant, SY-02 ; pour les compétences, le délai entre deux usages) ; DB5-2 (la garde à −80 % : par les stats, de −30 à −70 %) ; SL1-3 (l'automatique : le plan général) ; SY-08 (gardée, les conditions par rôle) ; AC-16 (A3 : la course calée sur le joueur moyen, si l'opérateur le choisit) ; le § 6.1 du contrat projet (les coups d'éclat comptés et la faille). Gardées : SY-01, SY-02, RY-1, RY-3, SL1-2, AC-07, AC-11.

### 32.7 La proposition publiée

https://claude.ai/artifact/VgiYmopbSiyd2Ks8MfoHzv (`briefs/proposition-combat-brute.html`), publiée le 13/11/2026 avec `{db:{}}`, `decisions` vide à la publication : ce que la proposition prend de La Brute et ce qu'elle y ajoute, le duel, les rivaux, les mesures, la préparation, toutes les idées (priorités 1 à 3), les décisions touchées, la construction en cinq lots ; six cartes de réponse facultatives. Elle remplace la fiche de l'atelier CF1 (§ 31.6).

| Carte | Sujet | Recommandation |
|---|---|---|
| PB-1 | Le modèle du duel | le construire |
| PB-2 | Les usages par combat | 2, 2, 3, 3, 4 selon le niveau |
| PB-3 | La course | calée sur le joueur moyen |
| PB-4 | La préparation (priorité 1) | la répétition, le carnet du maître d'armes, le repérage par paliers |
| PB-5 | Le build à la La Brute (priorité 2) | le choix du vainqueur, les talents, les armes à propriété, les défis de l'arène, après la préparation |
| PB-6 | La suite | lancer le lot 1 dans une séance à part |

## 33. La proposition relue : six sur six à la recommandation (13/11/2026, journal Passe CF3)

Statut : **le modèle du § 32.2 est approuvé par l'opérateur** et se construit en cinq lots, chacun dans sa séance (§ 33.5). Ce paragraphe l'emporte sur le § 32 là où ils diffèrent. Le jeu garde son duel d'aujourd'hui (§§ 27 à 30) jusqu'à la fusion du lot 1.

### 33.1 Les choix, mot pour mot

L'opérateur a dit « Fiche remplie » le 13/11/2026 ; les six cartes de https://claude.ai/artifact/VgiYmopbSiyd2Ks8MfoHzv, relues par `ArtifactData list decisions`, toutes à la recommandation, sans note :

| Carte | Choix, mot pour mot | Ce que cela fait |
|---|---|---|
| PB-1 | « Construire ce modèle » | le modèle du § 32.2 se construit dans le jeu par défaut (A3, § 33.2) |
| PB-2 | « 2, 2, 3, 3, 4 selon le niveau » | les usages par combat d'une compétence, du niveau 1 au niveau 5 |
| PB-3 | « Caler sur le joueur moyen » | la course des rivaux calée sur le planificateur à l'équilibre, et non plus sur la référence (A3, change AC-16) |
| PB-4 | « Toutes » | la répétition, le carnet du maître d'armes et le repérage par paliers, au lot 3 |
| PB-5 | « Les construire après la préparation » | le choix du vainqueur, les talents, les armes à propriété (lot 4), les défis de l'arène (lot 5) |
| PB-6 | « Lancer le lot 1 » | le lot 1, le duel, dans une séance à part, son brief `briefs/combat-brute-lot1-brief.md` |

### 33.2 Les décisions changées

- **PB-1 « Construire ce modèle »**, décision A3 de l'opérateur du 13/11/2026 au sens de E11 (sa décision citée mot pour mot au journal, Passe CF3) : elle change **DB5-3** (« 5 × le temps de charge » reste la recharge du coup puissant, SY-02 ; une compétence a un nombre d'usages par combat et un délai entre deux, rapide, moyen ou long), et avec elle **AC-03** (les PA retirés), **DB5-2** (la garde par les stats, de −30 à −70 %, au lieu de −80 %) et **SL1-3** (l'automatique joue le plan général). SY-08 reste, ses conditions par rôle, avec « dans une faille » et « au début ».
- **PB-3 « Caler sur le joueur moyen »**, décision A3 de l'opérateur du 13/11/2026 : elle change **AC-16** (la course n'est plus calée sur la référence, mais sur le planificateur, la demi-finale et la finale à 50 %, `--fitPolicy=planner --target=0.5,0.5` au laboratoire).
- Restent : SY-01, SY-02, RY-1, RY-3, SL1-2, AC-07, AC-11 (§ 32.6).
- À la différence des fiches AC et SY1, les options de cette page ne portaient pas la marque « décision A3 » ; la table « Les décisions que cela touche », juste au-dessus des cartes, nommait DB5-3 (A3) et AC-16 (A3) et disait « ces décisions restent les tiennes, mot pour mot, avant toute construction ». Les deux choix sont consignés comme ses décisions A3 sur cette table.

### 33.3 Ce que le lot 1 doit régler

Le modèle est approuvé ; ces points restent au lot 1, mesurés avant sa fusion :
- **Le curieux** : 0 à 1 % de titres avec le modèle, contre 21 % aujourd'hui. Explorer la ville ne doit pas condamner.
- **Les durées** : 1 min 13 / 3 min 25 / 2 min 27 au laboratoire ; la poule trop courte, la finale un peu courte. SL1-2 (la poule vers 2 min, le tableau de 2 à 4, la finale de 3 à 4 au plus) les règle par la santé.
- **La Ferveur de l'automatique** (« blessé » seul fait mieux de 9 points), **le prix d'une compétence nouvelle** face au niveau des siennes, **l'équilibre du catalogue** au test de AC-12.
- **La course** recalée sur parties entières, sur le joueur moyen (PB-3), contrôlée sur 200 parties tenues à part.

### 33.4 Le § 6.1 du contrat projet : le texte proposé

**Amendé le 13/11/2026** avec ce texte, sur la branche du lot 1 (la réponse de l'opérateur, mot pour mot : « Oui, l'amender » ; journal Passe BL1, § 34.4). Avec le modèle, la phrase « les compétences sont payées en points d'action » du § 6.1 ne serait plus vraie. Aucune carte ne portait de texte d'amendement : le § 6.1 n'était pas amendé (décision C3), le texte ci-dessous attendait la réponse de l'opérateur. Seule la partie sur les compétences change, plus la faille et le style des rivaux :

« Le combat est un « tour par tour dynamique » dont le format de départ est 1 contre 1, joué par l'ordinateur selon la préparation du joueur, avec les mêmes règles pour tous les combattants : le temps ne s'arrête pas ; chaque combattant choisit une action et la charge sur une ligne de temps, puis elle part, en un coup ou en enchaînement, la Vivacité réglant la charge ; l'attaque simple et le coup puissant sont automatiques ; les compétences sont des coups d'éclat comptés, un nombre d'usages par combat selon leur niveau et un délai entre deux, lancés selon le plan de combat préparé par le joueur, une condition par compétence et un plan par rival, ou à sa main pendant le combat ; certaines créent une faille, un court instant où l'adversaire ne garde ni n'esquive, d'autres en profitent ; la garde et l'esquive sont des réactions que donnent la Défense et la Vivacité, et chaque rival a son style ; les écarts de force viennent des statistiques, de l'équipement, de l'entraînement et de la course des rivaux (spécification : briefs/combat-auto.md). »

Si l'opérateur l'approuve, l'amendement se fait sur la branche du lot 1, avec sa note datée en tête du contrat ; sinon, le lot 1 consigne l'écart au journal.

### 33.5 La construction

1. **Lot 1, le duel** (PB-6) : les usages, les rôles, la faille, la garde par les stats, les styles des rivaux, l'automatique du plan général, les effets d'équipement ; la course recalée ; les durées et le rythme ; l'équilibre au test de AC-12 ; le portage prouvé identique au laboratoire (`tools/auto-final/`, `BK5`) ; les tests et les preuves dans le navigateur. Rien de nouveau à l'écran : l'arène et ses pages continuent de marcher.
2. **Lot 2, ce qui se voit** : la page du plan de combat (une condition par compétence, un plan par rival), la fiche de match (les styles, les usages), le HUD (les usages en pastilles, la faille), la relecture de l'arène (interruptions, parades, failles), le tutoriel et le guide.
3. **Lot 3, la préparation** (PB-4 « Toutes ») : la répétition, le carnet du maître d'armes, le repérage par paliers. L'essai en jeu de l'opérateur après ce lot.
4. **Lot 4, le build** (PB-5) : le choix du vainqueur, les talents, les armes à propriété. **Clos au § 43** (CL-4).
5. **Lot 5, l'arène et la foule** (PB-5) : les défis de l'arène, le panache ; les paris quand l'opérateur le décidera (ECO-5). **Clos au § 43** (CL-4).

Chaque lot dans sa séance, fusionné après ses preuves. Le son et les effets suivent les nouveaux moments (la faille, l'interruption, la parade) avec les recettes déjà approuvées. Les lots 3 et 4 de la seconde refonte sont fondus dans ceux-ci.

## 34. Le lot 1 construit : le duel « La Brute » dans le jeu par défaut (13/11/2026, journal Passe BL1)

Statut : **le duel du jeu par défaut est le modèle du § 32.2** (`BK5`), avec les réglages du § 34.2 et ceux de la fiche relue (§ 34.4) ; à l'écran, seul l'entrechoc est nouveau (le reste au lot 2). Ce paragraphe l'emporte sur les §§ 27 à 30 pour le duel. Sa fiche courte : https://claude.ai/artifact/FpHhMMWt2G45CEmoSuhxuu (`briefs/fiche-combat-brute-lot1.html`), relue le même jour, neuf sur neuf à la recommandation (§ 34.4).

### 34.1 Ce qui est construit

- `src/combat/auto.ts` : plus de PA ; chaque compétence a un rôle, des usages par combat et un délai entre deux ; la faille (ni garde ni esquive, ×1,25) par un ouvreur (5 s), une interruption (6 s, l'action coupée, son usage perdu, 1 s avant d'agir), une parade (une fenêtre de 3 s qui prend un gros coup, 6 s) ou un gros coup esquivé (2,5 s) ; l'accélération (×0,7, 15 s), le ralentissement (×1,4, 12 s), la charge (×2 et ×1,5 à la jauge sur la prochaine action offensive, 15 s) ; l'exploitation ×2 dans une faille, une rupture ou sur un combattant qui charge un gros coup (×0,6 sinon), la punition ×1,7 sur un combattant qui charge, la perceuse à travers la protection, Tourbillon inesquivable ; l'automatique du plan général par rôle (§ 32.2, la Ferveur « blessé » seul) ; les conditions de SY-08 avec « dans une faille » et « au début » ; le coup puissant sur une faille ou dès qu'il est prêt pour un bagarreur ; la garde de −30 à −70 % selon la Défense contre l'Attaque ; les effets d'équipement ; l'entrechoc (§ 34.4) ; les santés ×3,132 ; l'attaque simple ×1,35 de charge.
- `src/combat/autoData.ts` : `AUTO_BRUTE` (2, 2, 3, 3, 4 usages ; 8, 16, 28 s ; charges ×0,6, les exploitations ×0,4 ; puissance ×1,2 ; les rivaux au niveau 1, 2, 3 par étape), `AUTO_ROLES`, `AUTO_STYLES`, `AUTO_GEAR_FX`, `AUTO_PIECE_VIV` (½), `autoBrute`, Fracas ×0,6 ; la course `AUTO_RACE` calée sur le planificateur (PB-3), recalée avec la fiche.
- La trace : `s` les deux jauges, `g` la jauge de la cible juste après un coup, `dur` l'étourdissement d'une rupture ; trois événements nouveaux, `parry`, `interrupt` et `clash`.
- Les preuves du portage : `tools/auto-final/port-identity.mjs` (contre le laboratoire de `bd636ef`, 504 duels et 60 parties entières identiques, au commit du portage) ; `tests/combat-auto.test.mjs` (contre la copie sous `BL1`, `tools/auto-final/variants.mjs`, l'entrechoc compris). `tools/auto-final/lab.mjs` ne vaut plus que contre `bd636ef` ; son `kitOf` est corrigé (les combats hors écran de ses parties entières se jouaient au style de Marek).
- Le laboratoire du jeu : `tools/auto-lab.mjs fit` (la course de PB-3) et `judge` ; `kits` fait porter l'étape et l'arme au combat.

### 34.2 Les réglages du lot 1 (§ 33.3)

| Point | Réglage | Mesure (avant la fiche) |
|---|---|---|
| La Ferveur de l'automatique | « blessé » seul | le planificateur y gagne (facteurs ×1,014 et ×1,065 à taux égal) |
| Les durées (SL1-2, A3) | les santés ×1,45 de plus (×3,48 en tout ; ×3,132 depuis la fiche) | la référence 1 min 58 / 2 min 48 / 3 min 27 ; 45,5 coups par minute |
| L'équilibre (AC-12) | la faille d'un ouvreur 5 s ; Fracas ×0,6 | plus aucun kit ne domine ; Orla, Ilse, Marek une seule bonne réponse au tableau et en finale ; le sabre la plus faible des armes ; une protection au niveau 3 très forte |
| Le prix d'une compétence nouvelle | — | au niveau 1 elle a les deux usages du niveau 2 ; ce qui coûte, c'est le niveau 3 (la Peau de fer au niveau 3 : 71 → 94 % au tableau pour le planificateur) |
| Le curieux | — | 3 % de titres ; son build (Attaque 10, compétences au niveau 1) le condamne ; ses finales avec +12 d'Attaque et le niveau 3 : 72 % |
| La course (PB-3, A3) | poule +7,5 % ; recalée avec la fiche (§ 34.4) | le planificateur demi 58 %, finale 48 % ; la référence 34 % de titres, le planificateur 28 %, le curieux 3 %, le diligent et l'oisif 0 % (200 parties tenues à part) |

### 34.3 Ce qui reste

BL1-4 le curieux (1 % de titres après la fiche) : la ville qui nourrit le build, au lot 3 ; BL1-5 une passe d'équilibre à part, avant le lot 2 : les protections au niveau 3, le sabre, la paire Fracas et Estoc, et la poule de la référence à 1 min 27, sous l'« environ 2min » de SL1-2 (A3 ; écart consigné, § 34.4) ; BL1-10 la fiche de match du lot 2 dit ce qu'un coup prend de la barre de chacun. Puis le lot 2.

### 34.4 La fiche relue : neuf sur neuf à la recommandation (13/11/2026)

L'opérateur a regardé le duel dans le navigateur et fait trois remarques, ajoutées à la fiche avant qu'il la remplisse (BL1-8 à BL1-10 ; BL1-7, le § 6.1, retirée : déjà décidée). Ses choix, mot pour mot, sans note :

| Carte | Choix |
|---|---|
| BL1-1 La réception | « Reçu » |
| BL1-2 Les quatre réglages | « Les garder » |
| BL1-3 La Vivacité des pièces à moitié | « Confirmer la moitié (décision A3 : change AC-11) » — **décision A3** |
| BL1-4 Le curieux | « Au lot 3 : la ville nourrit le build » |
| BL1-5 L'équilibre au test de AC-12 | « Une passe à part, avant le lot 2 » |
| BL1-6 Le conseil d'Orla | « Son conseil : délais −10 % » |
| BL1-8 L'entrechoc | « Oui, comme recommandé (au lot 1) » |
| BL1-9 La jauge de rupture | « Garde ×0,5, 0,3/s, rupture à 14 (décision A3 : change le nombre de RY-3) » — **décision A3** |
| BL1-10 La santé des rivaux | « Garder ; le dire au lot 2 sur la fiche de match » |

Construit au lot 1 :

- **L'entrechoc** (`AUTO_RULES.clash`) : deux coups qui partent à 0,3 s près. Deux du même poids (deux attaques de base, ou deux compétences ou coups puissants) s'entrechoquent : aucun dégât, rien aux jauges, les deux actions dépensées (l'usage d'une compétence avec), chacun reprend après 0,4 s + 0,6 s × son propre tirage (un recul commun les remettait en phase : ils s'entrechoquaient sans fin). Une compétence ou un coup puissant l'emporte sur une attaque simple, qui est perdue. L'arène montre les deux coups qui se rencontrent, les étincelles et le son de la garde, « Entrechoc » au-dessus des deux. Les santés ×0,9 (×3,132).
- **La jauge** (A3) : un coup gardé compte moitié (×0,5 ; ×2 depuis DB9), elle baisse de 0,3 par seconde (0,16 ; depuis le 26/12/2026 × 10 / l'Endurance du combattant, décision A3 de l'opérateur, journal Passe JR2), et rompt à 14 coups par défaut (22,5 ; depuis le 27/12/2026 12 coups, une compétence en valant 8, décision A3 de l'opérateur, journal Passe JR3) : un combattant reçoit 28 coups (médiane) avant sa première rupture, 30 avant la fiche ; garder et esquiver éloignent de la rupture. Le gambison garde la moitié du poids de la règle (×0,25).
- **Le conseil d'Orla** : les délais et la recharge ×0,9 une fois Orla recrutée, dit sur la fiche de match.
- **La course recalée** (PB-3) : Vessa 1,228, Tobin 1,569, Cassius 1,17, Orla 1,165, Ilse 1,051, Marek 0,992, Rhosk 1,295 ; poule +7,5 % ; tableau ×1,252, finale ×1,554. Sur 200 parties tenues à part : le planificateur demi-finale 53 %, finale 45 % ; la référence 35 % de titres, le planificateur 24 %, le curieux 1 %, le diligent et l'oisif 0 % ; la référence 1 min 27 / 2 min 50 / 3 min 07 ; 41,6 coups par minute ; l'entrechoc 1 fois par minute (2 par combat en médiane).
- **Le § 6.1 du contrat projet** : amendé le 13/11/2026 avec le texte du § 33.4 (la réponse de l'opérateur, mot pour mot : « Oui, l'amender »), sa note datée en tête du contrat.

L'écart consigné (décision C3) : la poule de la référence à 1 min 27, sous « la poule environ 2min » de SL1-2 (A3). Les santés ×0,9 de BL1-8 rendaient les durées avec l'entrechoc seul ; avec la jauge de BL1-9 et la course recalée, la poule raccourcit. À reprendre dans la passe d'équilibre de BL1-5, avant le lot 2.

## 35. La passe d'équilibre : le poids des coups, les protections, les armes, la faille (13/11/2026, journal Passe BE1)

Statut : **le duel du jeu par défaut est celui du § 34 avec les réglages de ce paragraphe**, qui l'emporte sur le § 34 là où ils diffèrent. La passe décidée par l'opérateur avant le lot 2 (BL1-5 « Une passe à part, avant le lot 2 »), élargie à sa question du 13/11/2026, mot pour mot : « par contre comment cela se fait t-il que des competences peuvent infliger 300-400 degats quand les attaques simple et fortes font a peine 10-20 degats ? je pense que c'est cela qui fait que les match ne dure que 1min27 ... je pense qu'il faut corriger cela ». Sa fiche courte : https://claude.ai/artifact/EhdmkkCiFyxL3C4X9Q1EyD (`briefs/fiche-combat-brute-equilibre.html`).

### 35.1 La réponse (le jeu du § 34 ; les combats du planificateur, 200 parties tenues à part, graines 101 à 300)

- La puissance d'un coup part de la fiche DB5 (`POWER`) : l'attaque simple 1 % d'une barre de 600 (DB5-5), l'Estoc 20 % (DB5-1), les autres compétences au prorata de leur temps de charge ; ×3,2 pour tous (le rythme ×3, RY-1), ×1,2 pour les compétences (le modèle). À stats égales : l'attaque simple 19,2 en tout, partagée entre les coups de l'arme (16,3 par coup avec l'épée, 13,4 avec la lame, 3,3 avec le sabre) ; le coup puissant 85 ; l'Estoc 369, puis ×2 dans une faille ou une rupture, ×1,25 dans la faille, ×1,4 dans la rupture : 921 à 1 290.
- En poule, 80 % des dégâts de Ren viennent des compétences (l'Estoc seul 55 %), 14 % des attaques simples, 6 % du coup puissant ; au tableau 70-23-7, en finale 69-23-8. Un Estoc fait 1 119 en médiane, une attaque simple 14 par coup.
- Ses deux usages du niveau 1 font 95 % de la barre d'un rival de poule (2 353 en médiane) : la poule dure le temps de les placer dans une rupture ou une faille, 1 min 27.

### 35.2 Les réglages

| Réglage | Avant | Après | Ce qu'il corrige |
|---|---|---|---|
| L'attaque simple (`AUTO_WEIGHT.light`) | 1 % de la barre (DB5-5) | ×1,75 : 1,75 % | elle fait 38 / 47 / 47 % des dégâts de Ren au lieu de 14 / 23 / 23 |
| Le coup puissant (`AUTO_WEIGHT.heavy`) | 85 à stats égales | ×1,5 : 128 | 12 / 14 / 16 % au lieu de 6 / 7 / 8 |
| Chaque compétence (`AUTO_WEIGHT.skills`, `AUTO_BRUTE.usePower`) | ×1,2 (le modèle) | ×0,66 (×1,2 × 0,55) : l'Estoc 203, 11 % de la barre | 50 / 39 / 36 % au lieu de 80 / 70 / 69 ; un Estoc dans une faille vaut une dizaine d'attaques simples, et non plus une quarantaine |
| Les santés (`hpScale`) | ×3,132 | ×3,6 (×1,15) | la référence 1 min 58 / 2 min 58 / 3 min 19 (SL1-2) |
| Les protections (`AUTO_SKILLS.d1`, `k_iron`) | 27 s et 33,6 s au niveau 1 | deux fois plus courtes : 13,5 s et 16,8 s | la Peau de fer au niveau 3 +16 / +20 points au tableau et en finale, au lieu de +32 / +49 avec les coups rééquilibrés seuls |
| La lame, le sabre (`AUTO_WEAPONS`) | 0,7 + 0,7 ; 0,17 × 3 | 0,8 + 0,8 ; 0,47 × 3 | au test de AC-12 : l'épée 79 / 50 / 38, la lame 86 / 66 / 51, le sabre 89 / 67 / 53 (le sabre à 10 % avant) |
| La faille d'un ouvreur (`AUTO_RULES.opener`), la charge des exploits (`roleCharge.exploit`) | 5 s ; ×0,4 | 4 s ; ×0,36 | en finale, Orla, Ilse, Vessa et Tobin ont plusieurs bonnes réponses ; Marek, Cassius et Rhosk une seule |
| La course (PB-3) | `AUTO_RACE` du § 34.4 | Vessa 1,094, Tobin 1,416, Cassius 1,245, Orla 0,952, Ilse 0,937, Marek 0,92, Rhosk 1,235 ; tableau ×1,242, finale ×1,568 | le planificateur 54 % en demi-finale, 50 % en finale |

`POWER` (la fiche DB5) reste tel quel : l'ancien duel derrière `?duel=charge` le lit encore. Les options écartées et leurs mesures : journal Passe BE1.

### 35.3 Sur 200 parties tenues à part (graines 101 à 300)

- Les titres : la référence 41 % (35 au § 34), le planificateur 27 % (24), le curieux 12 % (1), le diligent et l'oisif 0 %.
- Les durées de la référence : 1 min 58 / 2 min 58 / 3 min 19 ; le rythme 39 à 43 coups par minute ; 1,4 à 1,5 rupture par combat pour chacun ; 0,8 à 1 entrechoc par minute.
- Les dégâts des rivaux (simple, puissant, compétences) : 41-40-19, 40-38-22, 42-29-29.
- Les blessures d'une partie (graines 1 à 50) : le diligent 1,44, l'oisif 1,34, la référence 0,38 (un coup puissant plus lourd fait tomber plus souvent).

### 35.4 Ce qui reste

Au test de AC-12, une seule bonne réponse en finale contre Marek (Fracas), Cassius et Rhosk (la Feinte), et au tableau contre Tobin, Cassius et Rhosk (la Feinte) : au lot 4, avec les armes à propriété. Le curieux (12 % de titres) : BL1-4, au lot 3. Ensuite le lot 2 (la fiche de match dit ce qu'un coup prend de la barre de chacun, BL1-10 ; l'arène, le total d'une attaque simple et le coup puissant tombé dans une rupture, § 35.6).

### 35.5 La fiche relue : six sur six à la recommandation (13/11/2026)

L'opérateur a dit « fiche remplie » ; ses choix, mot pour mot, sans note : BE-1 « Reçu » ; BE-2 « Simple ×1,75, puissant ×1,5, compétences ×0,55 (change DB5-1 et DB5-5) » ; BE-3 « Deux fois plus courtes » ; BE-4 « La lame 0,8, le sabre 0,47 » ; BE-5 « La faille 4 s, l’Estoc un peu plus vif » ; BE-6 « Fusionner, puis le lot 2 ». DB5-1 et DB5-5 sont ses choix du 09/11 (Passe DB6), non A3 ; aucune décision A3 n'est changée (SL1-2, RY-1, RY-3, PB-3 tenus).


### 35.6 Le poids du coup puissant : la question de l'opérateur, gardé à ×1,5 (13/11/2026, journal Passe BE2)

Après la fusion, sur le tableau « Un coup en poule : Estoc / coup simple / coup puissant » (575 / 29 / 195), l'opérateur, mot pour mot : « ca reste enorme le coup puissant est environ x5.5 fois plus puissant que le coup simple??? » ; et sur la part des dégâts de Ren (38 / 12 / 50 %) : « les degats simple sont plus impact que les degats puissant ? ». Mesuré sur les combats du planificateur en poule (200 parties tenues à part, graines 101 à 300) :

- **Le « 29 » est un seul coup de l'attaque simple.** Avec l'épée ou la lame, une attaque simple frappe deux fois : une attaque entière fait 52 en médiane. 74 % des coups puissants de Ren tombent dans une rupture du rival (×1,4) et aucun n'est gardé (l'automatique ne le lance que si l'adversaire ne peut pas se défendre) ; les coups simples sont gardés 16 % du temps (−30 à −70 %). **À stats égales, hors rupture**, l'attaque simple fait 57 (2 × 28,6) et le coup puissant 128 : ×2,2.
- **Les attaques simples pèsent plus au total** : le coup puissant charge 3,1 s puis attend 15,3 s (DB5-3, « 5 × le temps de charge », A3), l'attaque simple charge 2,9 s et repart aussitôt. Par combat de poule : 18,9 attaques simples (35 coups), 904 dégâts ; 1,6 coup puissant, 296. C'est la règle du modèle : l'attaque simple est la couche continue, le coup puissant un coup ponctuel (déjà 14 % contre 6 % avant la passe).
- **Trois poids mesurés, la course recalée chaque fois** :

| Coup puissant (`AUTO_WEIGHT.heavy`) | Un coup puissant en poule (un coup simple : 29) | À stats égales, par attaque | Durées de la référence | Sa part des dégâts de Ren | Le planificateur, demi-finale / finale |
|---|---|---|---|---|---|
| ×1,5 (BE-2) | 195 | ×2,2 | 1 min 58 / 2 min 58 / 3 min 19 | 12 à 16 % | 54 / 50 % |
| ×1,25 | 162 | ×1,9 | 2 min 12 / 3 min 07 / 3 min 35 | 11 à 12 % | 54 / 52 % |
| ×1 (avant la passe) | 129 | ×1,5 | 2 min 25 / 3 min 25 / 3 min 45 | 9 à 10 % | 49 / 43 % |

  Même à ×1, l'écart affiché reste de 4,4 (129 contre 29) : il vient du compte par coup et de la rupture, pas du poids.
- **La réponse de l'opérateur**, mot pour mot, à la question « Garder le coup puissant à ×1,5 et l'expliquer à l'écran au lot 2 ? » (13/11/2026) : « Garder ×1,5 ». Rien du jeu ne change. Le lot 2 montre dans l'arène le total d'une attaque simple (52, et non 29 puis 23), dit quand un coup puissant tombe dans une rupture, et la fiche de match dit ce qu'un coup prend de la barre de chacun (BL1-10).

## 36. Le lot 2 construit : ce qui se voit du duel « La Brute » (14/11/2026, journal Passe BL2)

Statut : **le lot 2 du § 33.5 est construit et fusionné dans le jeu par défaut** ; les règles du duel ne changent pas (le § 35 et le § 35.6 tiennent). L'opérateur, par la séance « Cité du Tournoi Local », mot pour mot, après avoir choisi de garder la séance de l'atelier pour le lot 2 : « donne lui l'instruction ».

### 36.1 Le plan de combat

- **Une condition par compétence parmi celles de son rôle** (PB-1, § 32.2) : la page offre les conditions du rôle de la compétence (`AUTO_CONDS_BY_ROLE`, `autoCondsFor` dans `src/combat/autoData.ts`), la table du laboratoire telle que ses plans ont été mesurés (`CONDS_BY_ROLE` de `tools/auto-final/brute.mjs`, le test la compare) : « dans une faille » et « au début » parmi elles. Une condition de la famille, écrite avant le lot 2, joue encore.
- **Un plan par rival** : le plan réglé sur la fiche de match (l'ordre des quatre et la condition de chacune) est gardé pour ce rival (`kit.plans`, `setTactic` et `setOrder` avec `foe`) et repris quand on le retrouve, à son combat comme à un défi (`autoKitFor` dans `autoBoutOf`) ; il part du plan général la première fois. La page des compétences règle le plan général. La fiche le dit : « Votre plan général pour l'instant : ce que vous changez ici est gardé pour vos combats contre … », puis « Gardé pour vos combats contre … ».
- **La page** : le rôle de chaque compétence (« rôle : exploiter »), ses usages par combat et le délai entre deux, maintenant et au niveau suivant (`skillFigures`), et dans l'ordre des quatre ses usages et son délai à côté de sa condition (`autoOrderView`).

### 36.2 La relecture de l'arène et le HUD

- **Les failles** lues dans le script selon la règle du duel (`src/combat/auto.ts`, `hitOnce`) : le premier coup d'un ouvreur qui touche ouvre sa cible (Fracas, l'Épaule d'Orla : 4 s), une interruption ouvre l'interrompu (6 s), une parade ouvre l'auteur du coup paré (6 s), un gros coup esquivé ouvre son auteur (2,5 s). La carte du combattant montre « Faille 4 s » (« Open »), dans l'accent ; au-dessus de lui, « Faille ! » et ses secondes. Sur 42 combats, chaque faille dite correspond au compte du duel lui-même (`n.opened`).
- **L'interruption et la parade** : « Interrompu » au-dessus du combattant coupé, « Paré » au-dessus de l'auteur du coup paré, chacun avec sa faille ; la parade est dessinée : le gros coup de l'auteur atteint le paradeur, qui le bloque, avec la recette et le son de la garde d'un gros coup (les recettes approuvées). L'interruption et la faille n'ont pas de son propre : le coup qui interrompt garde le sien.
- **Les usages en carrés** sous le nom de chaque compétence, un carré plein par usage restant ; une compétence épuisée passe au gris.
- **Les coups** : les coups d'une même action en un seul nombre, leur total (§ 35.6 : « 52 », et non « 29 » puis « 23 ») ; un coup dans une rupture ou une faille le dit sous son nombre, avec le multiplicateur du duel (« dans la rupture ×1,4 », « dans la faille ×1,25 »).
- **Les moments de l'arène** : `open`, `interrupt`, `parry`, `clash` (`__arena.jump`), leur dernière demi-seconde dite pour que le HUD les montre.

### 36.3 La fiche de match

- **Le style du rival** : ses compétences et leur rôle, son coup puissant dès qu'il est prêt (Tobin, Orla) ; ses pièces sont dans l'esquive et la garde du tableau. Le lot 3 (le repérage par paliers) dira ce qu'on en sait avant de l'avoir vu.
- **BL1-10** (« Garder ; le dire au lot 2 sur la fiche de match ») : deux lignes au tableau, ce qu'une attaque simple et un coup puissant prennent à la barre de l'autre (nets, la forme du jour comprise), et la phrase : un rival a plus de santé que vous, c'est voulu, le tournoi rend ses rivaux plus forts par leur santé d'un tour à l'autre.
- La note de la santé corrigée : « multipliée par 3,6 » (elle disait encore « compte double », le DB5 d'avant le § 34).

### 36.4 Le tutoriel et le guide

- Deux leçons de plus au premier combat : **la faille** (à la première faille dite : qui, combien de secondes, ce qu'elle fait, les quatre façons de l'ouvrir, la rupture comme grande faille ; la carte du combattant éclairée) et **l'entrechoc** (au premier entrechoc). La leçon du départ dit les carrés des usages ; celle de la charge ne dit plus que « rien n'en coupe une » (une Feinte coupe un gros coup).
- Le guide : « Le duel » dit les usages, le nombre unique d'une action, la faille et ses quatre façons, l'entrechoc ; « Préparer un combat » dit les conditions par rôle, le plan gardé par rival, ce que la fiche montre (le style, ce qu'un coup prend à chaque barre).

### 36.5 Ce qui reste

- Le lot 3 : la préparation (la répétition, le carnet du maître d'armes, le repérage par paliers), la ville qui nourrit le build du curieux (BL1-4) ; puis l'essai en jeu de l'opérateur.
- Le lot 4 : au test de AC-12, Marek, Cassius et Rhosk n'ont qu'une bonne réponse en finale (§ 35.4).

## 37. Le lot 3 construit : la préparation (14/11/2026, journal Passe BL3)

Statut : **le lot 3 du § 33.5 est construit et fusionné dans le jeu par défaut** (PB-4 « Toutes », BL1-4 « Au lot 3 : la ville nourrit le build ») ; les règles du duel ne changent pas (le § 35 tient). L'essai en jeu de l'opérateur vient ensuite, préparé par une fiche courte : https://claude.ai/artifact/8vuJuzGe7AUUDQQuNQyNFC (`briefs/fiche-combat-brute-lot3.html`, six cartes BL3-1 à BL3-6).

### 37.1 Le repérage par paliers (`src/simulation/v2scout.ts`)

| Palier | Comment | Ce qu'on sait |
|---|---|---|
| 0 | rien vu | comment en savoir plus |
| 1, le style | une première observation à l'entraînement, ou un combat déjà livré contre lui (tournoi ou défi) | ses compétences et le rôle de chacune, son coup puissant s'il le lance dès qu'il est prêt, ses pièces |
| 2, le plan | une seconde observation, un autre jour | quand part chaque compétence : sa condition (`AUTO_STYLES`) ou la règle de son rôle |
| la rumeur | Lio ou l'inconnu, du prochain adversaire | son kit pour ce combat : ses compétences et les usages de chacune à l'étape |

La fiche de match, le tableau du tournoi et le carnet lisent le palier ; la ligne du style du lot 2 en est le palier 1. Le jeu d'aujourd'hui (`v2=0`) garde une seule observation.

### 37.2 La répétition (`src/simulation/v2prep.ts`)

- Maître Corvin, aux lices, le matin et l'après-midi : un créneau, sans pièce, une fois le style du prochain adversaire vu. Trente combats du duel lui-même sur des graines propres (jamais celle du vrai combat), avec le kit, l'équipement, l'entraînement et le plan gardé pour ce rival ; l'ombre joue chaque compétence selon son rôle au palier 1, son propre plan au palier 2 (au palier 2, l'ombre est le combat à venir, sa graine exceptée).
- Les chances dans le journal ; le détail hors de l'empreinte (`V2State.$rehearsals`) : une victoire et une défaite à revoir, avec les deux combattants tels que répétés (les rivaux s'entraînent hors écran à chaque créneau : on revoit le combat répété, et « avec ce plan » se lit sur le côté du joueur), la lecture du carnet sur les trente.
- Revoir : depuis le carnet, l'arène joue le combat répété (`?scene=arena&review=win|loss`) sur les gradins vides, puis retour aux lices ; rien de la partie ne change.
- La cote contre les vrais combats (`tools/auto-lab.mjs rehearsal`, 200 parties tenues à part) : le planificateur 81 % gagnés, 81 % dits au palier 2, 79 % au palier 1 ; la référence 84 / 83 / 81 % ; le curieux 81 / 81 / 80 % ; en finale, 50 / 53 / 49 %, 53 / 56 / 53 %, 30 / 36 / 37 %.

### 37.3 Le carnet du maître d'armes (`src/combat/autoNotes.ts`, `src/ui/notebook.ts`)

- Une note par combat et par défi, lue dans le script du duel joué : la durée, les dégâts par source de chacun, les failles et les ruptures, les dégâts de Ren dans une faille ou une rupture, les usages de chaque compétence et ceux qui n'ont rien donné, la compétence du rival qui a fait le plus de mal ; un conseil, le premier qui tient (une Feinte gâchée, une exploitation hors faille, de gros coups esquivés, une compétence du rival lourde, des usages jamais partis, aucune faille ; sinon garder le plan, ou répéter).
- Portée par le résultat (`DuelOutcome.note`), gardée hors de l'empreinte (`V2State.$notes`, les 24 dernières) ; lue sur l'écran de résultat, dans le carnet (le menu, maître Corvin), sur la fiche de match (le dernier conseil sur ce rival).

### 37.4 La ville nourrit le build (BL1-4)

La leçon du sable (`SAND_LESSON`, `src/simulation/v2skills.ts`) : un défi gagné en ville fait monter d'un niveau la première compétence offensive du plan général encore sous le niveau 3. Le curieux passe de 11,5 à 25,5 % de titres (le planificateur 26,5 %, la référence 41 %, inchangés : ils ne défient pas). Jusqu'au niveau 5, mesuré, il atteignait 47,5 % et dépassait la référence.

### 37.5 La fiche relue : six sur six à la recommandation (14/11/2026)

L'opérateur a dit « fiche remplie » ; ses choix, mot pour mot, sans note : BL3-1 « Reçu » ; BL3-2 « Garder ainsi » ; BL3-3 « Garder ainsi » ; BL3-4 « Garder ainsi » ; BL3-5 « Jusqu’au niveau 3, un niveau par défi » ; BL3-6 « Lancer mon essai maintenant ». Aucune décision A3 n'est touchée ; rien du jeu ne change (les réglages recommandés étaient construits).

### 37.6 Ce qui reste

- L'essai en jeu de l'opérateur, lancé (BL3-6) ; ses remarques sur une fiche, avant le lot 4.
- Le lot 4 (le build : le choix du vainqueur, les talents, les armes à propriété ; au test de AC-12, Marek, Cassius et Rhosk n'ont qu'une bonne réponse en finale, § 35.4), puis le lot 5.

## 38. Les cinématiques des coups d'éclat (14-15/11/2026, journal Passes CI1 et CI2)

Statut : **construites et fusionnées dans le jeu par défaut**, dans tout duel joué par l'ordinateur sur ses feuilles (les combats du tournoi, les défis, les représailles, une répétition revue, la page de l'arène seule). De la présentation : le duel, son script et son résultat ne changent pas. La demande de l'opérateur, mot pour mot (14/11/2026) : « dans notre combat, j'aimerai integrer animation runtime ( cinematics ) pour notre competences forts/ultimes qui touche totalement l'adversaire un peu comme un street fighter par exemple ou un tales of/trials of mana pour rester dans l'esprit rpg donc avec jun decor independant fond noire et des mouvements/effets intenses lors de l'animation de l'attaque hit&dash avec vfx claquants ».

### 38.1 La fiche relue (15/11/2026)

La fiche https://claude.ai/artifact/2Ut19phdR8vySTVzAU1a98 (`briefs/fiche-combat-cinematiques.html`), l'opérateur : « Sheet filled ». Ses choix, mot pour mot, et ses notes :

| Carte | Choix | Note |
|---|---|---|
| CI-1 la mise en scène | « Bonne direction, avec des retouches (en note) » | « le zoom in est un peu trop important ... on doit pouvoir garder une vue globale de la scene avec un leger zoom in eventuellement » |
| CI-1b les rivaux | « Reçu » | « je repete encore le zoom in est un peu trop important.. on doit pouvoir garder une vue globale de la scene avec un leger zoom in eventuellement » |
| CI-2 quelles compétences | « Les ultimes seules (les exploitations) » | « Mais on peut comme dans street fighter, utiliser nos cinematiques pour les super et les ultra, nous avons deja notre direction valide pour le ultime ( ultra ) et pour les super dans competences forts, ce serait des cinematiques legerement plus simple/soft tout en gardant la coherence generale, donc par exemple l'ecran noir ne serait pas integre lors du super mais l'animation plus simple serait tout de meme bien orchester ! » |
| CI-3 « touche totalement » | « Et seulement dans une faille ou une rupture » | « oui touche totalement donc dans le cas ou l'ennemie est le plus vulnerable... donc si un competences est tente mais echoue forceemnt onn aura pas notre cinematiques qui se lance » |
| CI-4 qui | « Les deux combattants » | — |
| CI-5 combien | « Au plus 3, 20 s entre deux, le K.O. toujours » | — |
| CI-6 la durée | « Complète à chaque fois » | — |
| CI-7 « Passer » et ×2 | « « Passer » coupe la cinématique, ×2 la joue deux fois plus vite » | — |
| CI-8 le mouvement réduit | « La version calme » | — |
| CI-9 où | « Partout où l’arène joue un duel » | — |
| CI-10 le fond noir et les couleurs | « En exception : la couleur de chaque compétence (comme FX4) » | — |
| CI-11 le son | « Les sons approuvés, la musique continue » | — |
| CI-12 l'art nouveau | « Aucun pour la construction » | — |
| CI-13 la construction | « Construire, prouver, fusionner » | — |

La question posée ensuite (la condition de CI-3 appliquée aux « super » de la note de CI-2 ? un casseur ne tombe jamais dans une faille ni une rupture, 0 par combat mesuré) ; sa réponse, mot pour mot : « Super : chaque coup touche (Recommended) ». Aucune décision A3 n'est touchée ; CI-10 change la direction artistique verrouillée d'`AGENTS.md` par une exception, comme FX4, avec son choix cité mot pour mot.

### 38.2 La règle (`src/arena/cineRule.ts`, `CINE_RULE` ; `src/arena/cine.ts`)

| Palier | Compétences (rôle) | Quand | Où |
|---|---|---|---|
| ultra | les exploitations : l'Estoc ; la Chute de fer de Marek, le Châtiment d'Ilse | chaque coup de l'action touche, dans une faille ou une rupture, ou le coup du K.O. | dans le vide noir |
| super | les casseurs : le Tourbillon ; la Taille du Nord de Rhosk, le Coup sauvage de Tobin | chaque coup de l'action touche | dans l'arène, sans noir |

Les deux combattants ; au plus 3 par combat, 20 s de duel entre deux, et toujours le coup du K.O. d'une compétence d'un palier. « Touche » : ni gardé, ni esquivé, ni paré, ni interrompu, ni perdu dans un entrechoc, pour chacun des coups de l'action. La lecture est celle de la relecture de l'arène (`replayEvents`), l'action suivie par combattant (un coup de l'autre peut tomber entre deux des siens).

Mesuré sur 200 parties tenues à part (graines 101 à 300), par combat du joueur, en poule / au tableau / en finale : le planificateur 1,27 / 1,57 / 1,61 (84 % à Ren, 11 % de super, 11 % sur un K.O.) ; la référence 1,27 / 1,58 / 1,86 ; le curieux 1,44 / 2,28 / 2,51. La première vers 68 s, une toutes les 40 s. Les super sont les casseurs des rivaux : aucun joueur du laboratoire ne porte le Tourbillon ; quand Ren le porte, 1,2 à 1,9 super par combat (duels isolés).

### 38.3 La mise en scène (`src/arena/cineDirector.ts`)

- **Une ultra** (3,46 s regardées) : le rideau à l'encre descend sur l'arène ; l'arène, son ciel, ses gradins, son sol et ses feux se cachent, l'in-scatter des lumières se coupe (le fond sans profondeur était lu comme le ciel lointain et doré) ; le vide à la couleur de la compétence (CI-10) ; les deux combattants vus en entier, la caméra à 11,4 m, 10,4 m au rassemblement, 9,9 m au coup (la note de CI-1 : un léger zoom) ; le rassemblement (la charge haute de Ren, la préparation d'un rival ; la recette de charge ; la bande, son visage et le nom de la compétence), la ruée et sa traînée, le coup tenu dans une image blanche (une seule par cinématique), la recette de la compétence, la projection au ralenti, le nombre et sa place ; le rideau redescend, le duel est joué sous lui jusqu'après l'action, l'arène reprend. Un K.O. : la cinématique finit sur la chute, l'arène reprend sur son propre K.O.
- **Une super** (2,2 s) : les mêmes temps dans l'arène, la caméra rapprochée de 2,2 m vers le frappeur ; ni noir, ni image blanche ; la bande plus basse et plus petite ; la ruée et sa traînée depuis la place du frappeur ; l'arène reprend les combattants où la super les a laissés (l'élan, le recul), sans saut.
- **La version calme** (le mouvement réduit, réglage du jeu, CI-8) : les fondus restent ; ni mouvement de caméra, ni ruée dans le vide (le frappeur déjà au contact), ni traînée, ni secousse, ni image blanche ; 2,55 s pour une ultra, 1,72 s pour une super.
- **« Passer »** pendant une cinématique la coupe (CI-7), le duel continue ; un second appui passe le combat. **×2** la joue deux fois plus vite. Après « Passer » vers le résultat, aucune. Une leçon du premier combat que le rattrapage atteint s'ouvre sur l'arène, la cinématique finit autour d'elle. « [L] Passer » dans le coin pendant la cinématique.
- **Le son** (CI-11) : les sons approuvés aux battements de la cinématique (la note de la charge ou la menace d'un rival, le fouet de la ruée, le son de la compétence à chaque coup, la foule), les coups de l'action non redits au retour ; la musique continue.
- **Aucun art nouveau** (CI-12) : les feuilles de combat approuvées (`CombatSheets.show`), les recettes (`CombatFx.play`, `palette`), le visage cuit du HUD.
- **Le guide** (« Le duel ») dit les cinématiques en une ligne, avec les nombres de la règle ; pas de leçon (CI-9).

## 39. La structure des compétences (15/11/2026, journal Passes SK1 et SK2)

Statut : **construite et fusionnée dans le jeu par défaut.** La demande de l'opérateur, mot pour mot : « il est clair que nous pouvons avoir des plusieurs competences super mais aussi des competences ulttra obtenable par nos adversaires et donc equipables sans oublier les competences de soutien ... il faut bien structurer cela c'est essentiel », « on doit bien configurer notre strategie avec les competences, la configuration de notre setup et donc la mise en scene de notre gameplay defini avec efficacite et coherence » ; sur l'ultime : « si c'est la competences ultime alors la cinematique doit se jouer en tout temps, des lors que'elle reussit » ; sur Fracas : « oui donc a toi de determiner ce qui est le plus coherent.... c;est toi qui a amener cette proposition j'attends de toi une coherence totale ».

### 39.1 La fiche relue : treize sur treize à la recommandation (15/11/2026)

La fiche https://claude.ai/artifact/2KKiD7u2rzxtWc6NE9CfVX (`briefs/fiche-structure-competences.html`), l'opérateur : « Fiche remplie ».

| Carte | Choix | Note |
|---|---|---|
| SK-1 les étiquettes | « Adopter ces trois étiquettes » | « il faudra prevoir d'autres competences tout ausi coherente pour apporter de la diversite et de la strategie » |
| SK-2 le kit | « Quatre places : une ultime au plus, une super au plus » | « et que penses tu de : Cinq places, une ultime au plus et une super au plus ; les trois autres libres » |
| SK-3 les usages | « Garder 2, 2, 3, 3, 4 » | — |
| SK-4 les pages | « Ainsi » | — |
| SK-5 l'ultime | « Sans plafond pour les ultimes ; les supers 3 au plus, 20 s entre deux » | — |
| SK-6 hors faille | « Une ultime frappe au moins à pleine force (×1 ailleurs) » | « et qu;est ce que ceka donne lorsqu'il manque par exemple... si rien est prevu. determine une solution coherente » |
| SK-7 qui enseigne | « Deux temps : le soutien au jour 1, la signature dès le jour 6 » | — |
| SK-8 leurs nombres | « Ces nombres » | — |
| SK-9 images et sons | « Ainsi, sans art nouveau » | — |
| SK-10 Brèche | « Reçu » | — |
| SK-11 les mots | « Ces mots » | — |
| SK-12 le catalogue | « La lever : dix-neuf compétences » | — |
| SK-13 la construction | « Construire, prouver, fusionner » | — |

### 39.2 Trois étiquettes par compétence

- **La famille** (ce qu'elle fait) : attaque, défense, soutien.
- **Le rang** (sa puissance et sa mise en scène), donné par le rôle, sans exception : exploiter fait une **ultime**, casser une **super**, toute autre compétence une **technique** ; une défense et un soutien sont toujours des techniques (`skillRank`, `src/combat/autoData.ts`).
- **Le rôle** (quand l'automatique la joue) : les onze de PB-1.

| Rang | Rôle | De Ren | Apprises des rivaux (dès le jour 6) |
|---|---|---|---|
| Ultime | exploiter | Estoc (au départ) | Chute de Fer (Marek), Frappe du Temple (Ilse) |
| Super | casser | Tourbillon (achat) | Coup sauvage (Tobin), Taille du Nord (Rhosk) |
| Technique | ouvrir | Brèche, l'ancien Fracas (achat) | Coup d'épaule des docks (Orla) |
| Technique | interrompre | Feinte (entraînement) | — |
| Technique | punir | Taille éclair (au départ) | Fente de la Lame-Vive (Vessa) |
| Technique | percer | Fente (entraînement) | Riposte dorée (Cassius) |
| Défense | protéger, parer | Rempart (au départ), Peau de fer (achat), Garde de riposte (Ilse, jours 1 à 5) | — |
| Soutien | accélérer, ralentir, charger | Ferveur (au départ), Cri de guerre (Orla, jours 1 à 5), Concentration (Vessa, jours 1 à 5) | — |

### 39.3 Le kit, les cinématiques, les signatures

- **Le kit** : quatre places, **une ultime au plus et une super au plus** (`KIT_RANK_MAX`, `kitRankFault` ; la page refuse et dit pourquoi). Deux ultimes : la finale du planificateur de 50 à 73 % ; deux supers : sa poule à 1 min 26 (journal Passe SK1).
- **Les cinématiques** (`CINE_RULE`) : une ultime joue la sienne, dans le vide noir, **chaque fois que tous ses coups touchent**, hors du plafond ; une super dans l'arène quand tous ses coups touchent, 3 par combat au plus, 20 s après toute cinématique ; le coup du K.O. toujours. Une ultime ratée (gardée, esquivée, parée, coupée, perdue dans un entrechoc) n'en joue aucune : l'arène le dit au-dessus de son frappeur, le carnet de maître Corvin en tire son conseil.
- **La force d'une ultime** : ×2 dans une faille, une rupture ou sur un adversaire qui charge un gros coup, ×1 ailleurs (`AUTO_RULES.exploit`, 0,6 avant).
- **La jauge** : seul un casseur pèse plus qu'une compétence ordinaire (Brèche, le Coup d'épaule d'Orla et la Chute de Fer de Marek ramenés à un poids ordinaire).
- **Les signatures** : chaque rival en a une ; avant le jour 6 un défi gagné apprend le soutien ou la défense d'Orla, d'Ilse ou de Vessa, à partir du jour 6 la signature de chaque rival (`challengeSkill`, `src/simulation/v2skills.ts`) ; aux nombres de leur rival au niveau 1, les niveaux sur le patron de la compétence de Ren du même rôle, les deux ultimes ×1,2 et ×1,4 pour la parité avec l'Estoc ; jouées par Ren avec ses propres images d'attaque, la recette d'effets et le son du rival. Une compétence ne monte plus au-delà du niveau 3 (l'entraînement) : les niveaux 4 et 5 ne sont plus atteignables par Ren.

### 39.4 Ce qui reste

- L'essai en jeu de l'opérateur, avec celui des cinématiques (§ 38).
- La note de SK-1 : d'autres compétences, cohérentes avec ces étiquettes, pour la diversité et la stratégie ; avec elles, ce que deviennent les niveaux 4 et 5 : un atelier et une fiche à part.


## 40. L'atelier de nouvelles compétences (15/11/2026, journal Passe SK3)

Statut : **la fiche relue douze sur douze à la recommandation, construite et fusionnée dans le jeu par défaut (journal Passe SK4, § 40.5).** L'atelier (journal Passe SK3) mesurait les candidates dans le laboratoire seul. La demande, mot pour mot (la note de l'opérateur sur SK-1) : « il faudra prevoir d'autres competences tout ausi coherente pour apporter de la diversite et de la strategie » ; avec elle, ce que deviennent les niveaux 4 et 5 (§ 39.3).

### 40.1 Les candidates

| Compétence | Rang | Rôle (nouveau) | Le levier | Enseignée par |
|---|---|---|---|---|
| Coup de grâce (Finishing Blow) | Ultime | finir : ×2,5 sous la moitié de la santé adverse, ×1 sinon | la fin du combat, sans faille | Lucan Rook |
| Désarmement (Disarm) | Technique | désarmer : un coup ×1,5 qui retire protection, accélération et charge ; imparable | ce que l'adversaire a levé | Ser Aldric Venn |
| Pas de côté (Sidestep) | Défense | esquiver : une posture de 6 s, toute esquive assurée, même en chargeant | sa propre esquive | Piers Calloway |
| Second souffle (Second Wind) | Soutien | reprendre son souffle : sa jauge vidée de 35 % | sa propre jauge | frère Ambrose |
| Coup au poignet (Wrist Strike) | Technique | saper : 15 s d'attente pour les compétences et le coup puissant adverses | le rythme adverse | Kell Barrow |

- Apprises par un défi gagné contre leur maître en première phase, montées d'un niveau en seconde ; l'entraînement jusqu'au niveau 3. « Finir » rejoint « exploiter » au rang Ultime (`RANK_OF_ROLE`) ; une défense ou un soutien reste une technique (SK-1).
- Mesurées et écartées : le Balayage (Corra), une seconde interruption inesquivable, joue exactement les combats de la Feinte (une interruption frappe un combattant qui charge, qui ne garde ni n'esquive).

### 40.2 Les mesures (journal Passe SK3)

| Poule / tableau / finale (%) | Test AC-12, à niveau égal | Planificateur, même niveau | Référence, même niveau |
|---|---|---|---|
| Kit de départ (la compétence remplacée) | 86 / 66 / 50 | — | — |
| Coup de grâce (pour l'Estoc, niv. 3) | 85 / 60 / 53 | 94 / 70 / 82 (Estoc 98 / 81 / 76) | 94 / 85 / 76 (98 / 91 / 71) |
| Désarmement (pour la Taille éclair, niv. 3) | 87 / 67 / 54 | 90 / 64 / 54 (94 / 76 / 54) | 90 / 78 / 47 (94 / 87 / 57) |
| Pas de côté (pour le Rempart, niv. 1) | 81 / 54 / 42 | 95 / 63 / 59 (93 / 63 / 54) | 96 / 73 / 60 (93 / 77 / 56) |
| Second souffle (pour la Ferveur, niv. 1) | 87 / 64 / 54 | 91 / 60 / 55 (93 / 63 / 54) | 92 / 80 / 62 (93 / 77 / 56) |
| Coup au poignet (pour la Taille éclair, niv. 3) | 87 / 65 / 45 | 94 / 73 / 56 (94 / 76 / 54) | 95 / 82 / 56 (94 / 87 / 57) |

- Le test de AC-12 avec les cinq : tenu en poule et en finale ; au tableau, Orla n'a qu'une réponse (Brèche au niveau 3), un fait du jeu d'aujourd'hui à niveau égal. Relevé : à niveau égal, la Feinte au niveau 3 fait 70 % de moyenne en finale à la place de la Taille éclair et le kit Feinte 78 %.
- Le curieux (qui porte tout ce qu'il apprend), avec la règle du même rang : 32 % de titres sans les cinq, 28 % avec (le Désarmement, compétence de spécialiste, porté contre tous).

### 40.3 Les niveaux 4 et 5

- Le niveau 4 vaut 2 à 8 points en finale pour une compétence, le niveau 5 (un quatrième usage) 16 à 23. Les leçons de maître Corvin (dès le jour 6, un créneau et 30 / 60 pièces, une compétence déjà au niveau 3) : les titres ne bougent pas (le planificateur 26 → 25 %, la référence 41 → 41 %), les créneaux libres limitent ; l'entraînement jusqu'au niveau 5 sans pièces : la référence 41 → 46 %, à recaler ; retirer les niveaux 4 et 5 ; un deuxième défi : incohérent.

### 40.4 La fiche

https://claude.ai/artifact/FJdfCEs4igBxqgtVeQj5pV (`briefs/fiche-nouvelles-competences.html`), douze cartes NC-1 à NC-12.

### 40.5 La fiche relue et la construction (15/11/2026, journal Passe SK4)

L'opérateur : « Fiche remplie ». Douze sur douze à la recommandation, sans note : NC-1 « Adopter ces cinq, enseignées par les combattants de la ville », NC-2 « L’écarter ; Corra n’enseigne rien », NC-3 à NC-7 « Ces nombres », NC-8 « Ainsi », NC-9 « Garder la règle », NC-10 « Ainsi », NC-11 « (a) Les leçons de maître Corvin, 30 / 60 pièces », NC-12 « Construire, prouver, fusionner ».

- Les cinq dans le jeu par défaut, aux nombres du § 40.1 ; le catalogue à 24 ; « finir » au rang Ultime (`RANK_OF_ROLE`), une ultime au plus parmi les quatre (le Coup de grâce compté), sa cinématique à chaque réussite (`CINE_RULE`).
- Les combattants de la ville enseignent dans les deux phases (apprise, puis montée d'un niveau) ; la ligne du défi nomme la compétence ; Corra n'enseigne rien.
- Les leçons de maître Corvin (`lessonSkill`) : à partir du jour 6, aux lices, de jour, un créneau ; une compétence au niveau 3 portée au niveau 4 pour 30 pièces, puis au niveau 5 pour 60 ; l'entraînement reste au niveau 3.
- Ce qui se voit : le rôle, le maître (« Apprise de Lucan Rook »), la leçon comme niveau suivant ; « Désarmé » et « Sapé » dans l'arène ; les recettes et les sons empruntés (l'or de l'Estoc, la fumée de la Feinte, la protection du Rempart, l'éclat de la Ferveur, l'éclair de la Taille éclair) ; le carnet (une ultime ratée, la jauge rompue) ; le guide.
- Le laboratoire : le curieux ne remplace une compétence que par une compétence de sa famille et de son rang ; la course n'est pas recalée (le planificateur 26 %, sa demi-finale 47 %, sa finale 54 % ; la référence 41 % ; le curieux 28 %).

## 41. L'atelier des états néfastes (15/11/2026, journal Passe GP4-1)

Statut : **la fiche relue treize sur treize à la recommandation, les quatre états construits dans le jeu par défaut (§ 41.6) ; trois états de plus en atelier, sur une fiche courte (§ 41.7).** Les §§ 41.1 à 41.5 décrivent l'atelier (journal Passe GP4-1). La demande, mot pour mot (la note de l'opérateur sur GP-21, journal Passe GP2) : « prevoit aussi un chantier d'optimisation concernant les stats d'etat nefastes comme poison, brulure, blind etc... qui peuvent etre utile dans un combat et devrait etre integre ainsi des competences mais surtout des armes equipes donnera des effets avantageux ou des armures/accessoires qui donnent des protections a ces effets ». Sa place : « Avant l'or et l'équipement (Recommandé) » (chantier 4 ; le chantier 5 prend ses familles de pièces).

### 41.1 L'inventaire

- Ce que le duel a déjà, sans le nom d'état : la faille (ni garde ni esquive, 4 à 6 s), la rupture (étourdi 10 s), la lenteur (la Clameur, le Rugissement de Rhosk : les charges ×1,4), l'accélération, la charge, la sape (le Coup au poignet : 15 s), le Désarmement (ce qui est levé tombe), les protections et les effets des pièces (`AUTO_GEAR_FX`).
- Ce qu'aucune règle ne fait : des dégâts hors d'un coup (ni la garde, ni l'esquive, ni une protection ne les arrêtent) ; ses propres coups qui manquent ; une action qui coûte à celui qui la lance.
- Écartés parce qu'ils existent déjà : le gel ou la paralysie (la lenteur), le silence (la sape), le brise-armure (la Fente, le Désarmement), l'étourdissement (la rupture).
- L'atelier du combat (CB1, `briefs/combat-system.md`) avait laissé de côté « les effets d'état » de l'ancien combat Unity de l'opérateur [G2] et les gardait « plus tard », « si l'arme ou les compétences en demandent » (§ 15) ; la note de GP-21 les demande. Le § 6.1 du contrat projet n'a pas à changer : les états viennent de l'équipement et des compétences.

### 41.2 Les candidats

| État | Règle | Cumul | Durée | La garde |
|---|---|---|---|---|
| Poison | 0,11 % de la santé max par seconde, par dose | 3 doses (une nouvelle relance la durée) | 10 s | l'arrête : seul un coup qui touche sans être gardé empoisonne |
| Brûlure | 0,33 % par seconde | non | 6 s | ne l'arrête pas |
| Aveuglement | 35 % de ses coups manquent ; un gros coup manqué ouvre son auteur 2,5 s (la règle de l'esquive) | non | 6 s | l'arrête |
| Saignement | chaque action lancée coûte 1 % de la santé max, par dose | 2 doses | 10 s | l'arrête |

- Un état n'achève pas (il laisse 1 point de santé ; `AUTO_RULES.states.lethal` faux) : le K.O. reste celui d'un coup (CI-5, V2B1-1). Mesuré : des états qui achèvent changent l'issue d'un point au plus sur les 999 combats du planificateur rejoués.
- **Les armes** : quatre familles, sur chaque coup de l'attaque simple et sur le coup puissant (pas sur les compétences) : envenimée (poison, 12 % par coup), ardente (brûlure, 8 %, même gardé), éblouissante (aveuglement, 15 %), dentelée (saignement, 12 %) ; une contrepartie d'environ −2 en Attaque contre la pièce nue de même prix.
- **Les compétences** : les signatures de quatre rivaux portent leur état chaque fois qu'elles touchent : la Chute de fer brûle (×1,5 la durée), la Frappe sainte aveugle (×1,5), la Taille du Nord fait saigner (une dose ; mesurée à deux, elle devenait la seule bonne réponse dans trois cas), la Riposte dorée empoisonne (deux doses). Le rival la joue ; Ren aussi, une fois apprise (SK-7).
- **Les rivaux** : Vessa (saignement, ses lames 4 %), Tobin (aveuglement, sa poussière 5 %), Cassius (poison, sa lame 6 % et la Riposte), Marek (brûlure, son fer 8 % même gardé et la Chute de fer), Ilse (aveuglement, la Frappe sainte), Rhosk (saignement, la Taille du Nord) ; Orla ne pose rien. Les résistances : Cassius au poison, Marek à la brûlure, Ilse à l'aveuglement, Rhosk au saignement, Tobin à l'aveuglement à moitié, Orla au saignement à moitié (sa maille), Vessa à rien. Les combattants de la ville prennent l'état et les résistances du rival dont ils empruntent le style.
- **Les protections** (la chance d'être atteint) : armures ×0,5, le cuir (poison), le matelassé (brûlure), la maille (saignement), aucune contre l'aveuglement (pas d'emplacement de casque) ; accessoires ×0, le bézoard (poison), le charme de salamandre (brûlure), la capuche (aveuglement), le garrot (saignement).
- **Ce qui se voit** (prototype DEV) : un mot au-dessus du combattant (« Poison », « Brûlure », « Aveuglé », « Saignement »), une étiquette qui décompte sur sa carte, un nombre à chaque perte ; les recettes empruntées : le poison les poussières du signe de la forme en baisse, la brûlure la Résolution de Marek, l'aveuglement la Prière d'Ilse, le saignement le Rugissement de Rhosk ; un coup manqué joue l'esquive (le prototype dit encore « Esquive »).

### 41.3 Les mesures (le duel du jeu ; `tools/auto-states.mjs`)

- **L'échelle** : le poison de départ (0,4 % par seconde et par dose, 30 % par coup) faisait 18 % de la barre adverse en finale et +37 points. Le repère : en finale, deux points d'Attaque valent 13 points de victoire ; une famille d'arme non résistée vaut à peu près autant (5 à 7 % de la barre adverse en finale, 4 à 5 % en poule). Les chances par coup sont basses pour que les doses ne saturent pas : saturées, elles ne distinguaient plus les rivaux.
- **Le test de AC-12 à niveau égal** (`ac12`, graines 1 à 60, rivaux armés et résistants, chaque rival à son niveau : le kit de départ à la lame importée gagne 85 / 65 / 50 % contre lui ; les ultimes au niveau de l'Estoc, les techniques offensives à celui de la Taille éclair) : **rien ne domine, à aucune étape**. Moyennes poule / tableau / finale : sans contrepartie, envenimée 91 / 78 / 63, ardente 91 / 77 / 65, éblouissante 92 / 76 / 62, dentelée 90 / 76 / 65 (la lame 86 / 67 / 51, Attaque +2 92 / 77 / 60) ; avec −2 en Attaque, chacune est une réponse contre deux ou trois rivaux et perd contre celui qui y résiste (finale : envenimée Rhosk 78, Cassius 28 ; ardente Rhosk 82, Marek 30 ; éblouissante Vessa 67, Ilse 33 ; dentelée Tobin, Vessa, Ilse 58 à 62, Rhosk 38). Chaque protection rend des points contre ses porteurs seuls : au tableau le bézoard +20 contre Cassius, la salamandre +19 contre Marek, le garrot +11 contre Rhosk ; en finale la salamandre +15 contre Marek, le garrot +12 contre Vessa et +8 contre Rhosk, la capuche +10 contre Tobin. Les signatures en finale : la Chute de fer brûlante 58, la Taille du Nord 57, la Riposte dorée 54, la Frappe sainte 51.
- **Les combats rejoués** (`price`, 200 parties tenues à part, graines 101 à 300 ; la course d'aujourd'hui) : le planificateur 93 / 63 / 54 % aujourd'hui, 89 / 58 / 41 avec les rivaux armés, 91 à 95 / 67 à 70 / 53 à 60 avec une famille d'arme sans contrepartie, 89 à 92 / 58 à 60 / 40 à 47 avec une protection ; la référence 93 / 77 / 56, 89 / 70 / 46, 91 à 95 / 77 à 82 / 58 à 67, 89 à 92 / 70 à 73 / 44 à 51.
- **Des parties entières** (`games`, 200 parties tenues à part) : aujourd'hui le planificateur 26 % de titres (sa finale 54 %), la référence 41 % (56 %), le curieux 28 % (39 %), les nombres de la Passe SK4 ; rivaux armés, sans recalage : 9 % (23 %), 28 % (46 %), 14 % (21 %). La course se recale à la construction (PB-3, appliquée).
- **Les durées** de la référence : 2 min 00 / 2 min 53 / 3 min 19 aujourd'hui, 1 min 59 / 3 min 01 / 3 min 03 rivaux armés : dans SL1-2.

### 41.4 Le code de l'atelier (neutre par défaut)

- `src/combat/auto.ts` : `AutoStateId`, `AutoInflict` (l'état, la chance, `on` 'hit' ou 'any', `dose`, `dur`), `AutoAction.inflict`, `AutoGearFx.inflict` / `resist`, `AUTO_RULES.states` (les nombres de l'atelier), l'état de chaque combattant (`sts`), le tirage par coup des clés `inflict` et `blind` (SY-04 : les autres tirages inchangés), les pertes du poison et de la brûlure à leur seconde (avant une action au même instant), le saignement au départ d'une action, le coup manqué de l'aveuglement dit comme esquivé (`miss`), les lignes `afflict` (avec sa durée) et `tick`, les comptes `sn` du résultat (seulement quand un état a pris) ; `finisher` 'state' seulement si les états achèvent.
- `src/combat/autoData.ts` : `autoGearFx` fusionne l'état de la première pièce qui en porte un et la plus haute résistance ; `AUTO_SKILL_STATES` (vide) recopié par `autoBrute` ; `AUTO_STYLES` accepte `inflict` et `resist`, que `autoFoe` met dans l'effet d'équipement du rival.
- La présentation, inerte sans ligne d'état : `src/arena/autoView.ts` (les états de chaque combattant, les événements `state`, `stateTick`, `stateEnd` ; `sceneAutoDuel` accepte `gear`), `AutoHud.ts` (les mots, l'étiquette `st` de la carte), `fx/combatFx.ts` (`STATE_LOOKS`), `ArenaApp.ts` et `src/main.ts` (DEV `states=`, `ward=`).
- `src/lab/states.ts` (laboratoire seulement) : les familles, les signatures, les rivaux, les résistances, `STATE_RULES`, `applyStates`, `installStatesTrial` ; `tools/auto-states.mjs` (`ac12`, `price`, `games`, `--rules`, `--chances`, `--rivalChances`, `--base=none`).

### 41.5 La fiche

https://claude.ai/artifact/DqsBjqLm1UQG4ChPC2EeRW (`briefs/fiche-etats-nefastes.html`), treize cartes GE-1 à GE-13 : le principe et les quatre états ; les nombres ; un état n'achève pas ; les armes ; les compétences ; les rivaux et leurs résistances ; les protections ; la lecture ; les images et les sons ; le plan de combat ; la course et les durées (une option « Ne pas recaler » marquée « décision A3 : change PB-3 ») ; le chantier 5 ; la construction. Quatre clips de l'arène (le prototype DEV) et deux images.

### 41.6 La fiche relue et la construction (15/11/2026, journal Passe GP4-2)

L'opérateur : « Fiche remplie ». Treize sur treize à la recommandation : GE-1 « Ces quatre » (sa note : « paralysie, baisse attaque ( malediction ), baisse defense ( affaiblissement ) peuvent etre des options aussi interessante »), GE-2 « Ces nombres », GE-3 « Un état n’achève pas », GE-4 « Ces familles, avec une contrepartie », GE-5 « Ces quatre signatures », GE-6 « Ces porteurs et ces résistances », GE-7 « Ces sept familles », GE-8 « Ainsi », GE-9 « Ces emprunts », GE-10 « Aucune condition nouvelle », GE-11 « Recaler la course à la construction », GE-12 « Ainsi », GE-13 « Construire, prouver, fusionner ». Aucune décision A3 n'est touchée. La note de GE-1, posée en question : « Les mesurer, fiche courte (Recommandé) » (§ 41.7).

- Les quatre états dans le jeu par défaut, aux nombres du § 41.2 (`AUTO_RULES.states`) ; les signatures (`AUTO_SKILL_STATES`), les armes et les résistances des rivaux (`AUTO_STYLES`) ; les familles nommées pour le chantier 5 (`STATE_WEAPON_FAMILIES`, `STATE_WEAPON_COUNTERPART`, `STATE_ARMOUR_FAMILIES`, `STATE_CHARM_FAMILIES`), aucune pièce n'en portant avant lui.
- Ce qui se lit : l'arène (le mot, l'étiquette de la carte, le nombre de chaque perte, « Manqué »), le repérage (le style au premier palier), la fiche de match (« États néfastes », « Résistances » ; l'adversaire « ? » avant son style), le carnet (une ligne, les conseils `state` et `resisted`), le guide (« Le duel ») ; ce qui se voit et s'entend : les recettes et les sons empruntés.
- La course : recalée en dernier, sur la base à jour (GE-11, PB-3).

### 41.7 Les trois états de la note sur GE-1 : la fiche courte (15/11/2026, journal Passe GP4-2)

La note de l'opérateur sur GE-1, mot pour mot : « paralysie, baisse attaque ( malediction ), baisse defense ( affaiblissement ) peuvent etre des options aussi interessante » ; sa réponse à la question posée : « Les mesurer, fiche courte (Recommandé) ».

| Candidat | Règle (crochets neutres : `AUTO_RULES.states.curse`, `weakness`, `paralysis`) | Arme (laboratoire : `CANDIDATE_FAMILIES`) |
|---|---|---|
| Malédiction | l'Attaque −25 % pendant 8 s (ses coups font moins mal, et sont gardés plus souvent) | « maudite », 40 % par coup |
| Affaiblissement | la Défense −25 % pendant 8 s | « mordante », 25 % par coup (à 30 % déjà toujours active) |
| Paralysie | 30 % des actions lancées se figent 1,5 s au lieu de partir, sans garde ni esquive le temps du gel (une compétence figée n'est pas dépensée), pendant 8 s : distincte de la lenteur (toutes les charges ×1,4) | « engourdissante », 40 % par coup |

- Le test de AC-12 à niveau égal (graines 1 à 60, le jeu avec ses quatre états, chaque rival à son niveau), moyennes poule / tableau / finale : la lame 86 / 67 / 51 ; sans contrepartie, maudite 92 / 81 / 67, mordante 91 / 76 / 61, engourdissante 93 / 80 / 64 ; avec −2 en Attaque, maudite 87 / 67 / 53 (forte contre Tobin, faible contre Cassius et Marek), mordante 82 / 62 / 49 (sous la lame à chaque étape), engourdissante 85 / 71 / 49 (forte contre Vessa, faible contre Cassius et Marek). Rien ne domine.
- Les combats du planificateur rejoués (200 parties tenues à part, la course d'aujourd'hui) : la finale 12 % avec la lame nue (36 % sans aucun état : les rivaux adaptent leurs plans depuis le chantier 2, la course n'est pas recalée), 21 % maudite, 25 % mordante, 36 % engourdissante (19 % envenimée).
- La fiche courte : https://claude.ai/artifact/VojskHCbRGGbZQSdEaGaoq (`briefs/fiche-etats-candidats.html`), six cartes GC-1 à GC-6 : la malédiction (recommandé : l'adopter), l'affaiblissement (recommandé : l'écarter), la paralysie (recommandé : l'adopter), qui les porte (recommandé : des familles d'armes seulement, aucun rival, pas de protection), leurs mots et leurs emprunts, construire puis fusionner.

### 41.8 La fiche courte relue et construite (15/11/2026, journal Passe GP4-2)

La fiche https://claude.ai/artifact/VojskHCbRGGbZQSdEaGaoq relue six sur six à la recommandation (les six lignes écrites le 15/11 à 18 h 20 UTC, sans note), mot pour mot : GC-1 « L’adopter » ; GC-2 « L’écarter » ; GC-3 « L’adopter » ; GC-4 « Des familles d’armes seulement » ; GC-5 « Ainsi » ; GC-6 « Construire, recaler, fusionner ». Aucune décision A3 n'est touchée.

- **Construit** : la malédiction (l'Attaque de la cible −25 % pendant 8 s, sans dose, une nouvelle la renouvelle) et la paralysie (30 % des actions que la cible lance se figent 1,5 s au lieu de partir, sans garde ni esquive le temps du gel, pendant 8 s) sont des états du duel (`AUTO_STATE_IDS`, `AUTO_RULES.states`) et deux familles d'armes de plus pour le chantier 5 (`STATE_WEAPON_FAMILIES` : `hex` « maudite » et `numb` « engourdissante », 40 % par coup, avec la contrepartie de −2 en Attaque de GE-4). Le crochet de l'affaiblissement est retiré (`AUTO_RULES.states.weakness`, `defOf`, la famille `rend` et le charme `brace` du laboratoire).
- **Ce qui se lit** (GC-5) : « Maudit » / « Paralysé » sur le combattant, « Figé » quand une action se fige (la ligne `freeze`, contée par l'arène), « Malédiction » / « Paralysie » dans les listes (le repérage, la fiche de match, le carnet) ; les emprunts : la malédiction le Cri de guerre (acier), la paralysie le Tempo de Vessa (glace), leurs sons `k_cry` et `m_tempo`. Aucun rival ne les porte et aucune protection ne les arrête (GC-4) : la course, recalée pour les quatre puis de nouveau sur la base qui porte les duels des PNJ et les quêtes (Passe GP4-2), ne bouge pas pour elles.
- **Preuves** : `tests/harmful-states.test.mjs` (dix-huit tests) : la malédiction (un coup de 10 000 devient 8 571 pendant ses 8 s, 2 × 7,5 / 17,5, redevient 10 000 ensuite, un renouvellement sans dose) ; la paralysie (sur vingt graines, 240 actions figées sur 814 lancées sous elle, 29,5 % ; aucune ne repart avant 1,5 s ; aucun gel hors de ses 8 s ; 174 coups sur 174 portés dans un gel contre 0 sur 239 hors d'un gel, quand l'adversaire garde ou esquive tout ce qu'il peut) ; les familles, les mots dans les deux langues, les sons et les recettes empruntés ; l'arène (le mot « Figé »). `tools/auto-states.mjs ac12` mesure les deux familles (`--rows=maudite,engourdissante`) sur les tables du jeu.

## 42. Les compétences intuitives et les deux modes de combat (16/11/2026, journal Passes CM1, CM2)

La demande de l'opérateur du 15/11/2026, mot pour mot : « Je veux aussi consolider certains aspects... deja je trouve que la configuration de nos equipements et surtout competences n'est pas optimale. j'ai eu du mal a activer/desactiver les competences possedees, il faut que ce soit intuitif, sinon que dans les combats on va proposer deux mode... mode auto ou les competences sont actifs automatiquement  tout en respectant le systeme de gambit mais l'autre mode serait manuelle ou les competences sont activable par le joueur ( seul les attaques simple/fort, garde/esquive reste automatique ) donc plus de semi-auto avec les competences qui se lance auto meme si on peut lancer aussi nous meme ». Le rapport : `briefs/audit-competences-modes-cm1.md` ; la fiche https://claude.ai/artifact/KKxYTXc7z2Tvm1rhwYwC6J (`briefs/fiche-competences-modes.html`, CM-01 à CM-15), relue le 16/11 : treize choix à la recommandation, CM-13 autrement ; **CM-07 est une décision A3**, le § 6.1 du contrat projet amendé.

### 42.1 Ce qui change et ce qui reste
- Les trois façons de décider d'avant (SY-07 : l'automatique, la tactique, la main ; la tactique et la main jouant ensemble) deviennent deux **modes**, l'un ou l'autre : **auto**, le plan (une condition par compétence, un plan par rival : SY-08, AC-09, BL2) lance les compétences et les touches 1 à 4, la croix, le clic ne font rien ; **manuel**, le plan n'est pas lu, le joueur lance les compétences (SY-09 : au prochain choix de Ren, une compétence en attente). L'attaque simple, le coup puissant, la garde et l'esquive restent automatiques dans les deux modes. Changés : SY-07, SY-09, SY-10 (par CM-13). Gardés : SY-08, AC-09, BL2, SL1-3, SL1-7, PB-3 (la course et l'automatique ne bougent pas : aucune règle du duel ne change, le mode ne change que qui lance les compétences).
- **Où** (CM-08) : `kit.mode`, absent = auto, `'manual'` seulement quand il l'est (l'empreinte d'une partie qui n'y touche pas ne bouge pas), par l'action `setMode` (`src/simulation/v2skills.ts`) ; une sauvegarde d'avant est en auto. **Quels combats** (CM-09) : tout duel où Ren est dans l'arène (`autoBoutOf`) ; la répétition de maître Corvin, les aperçus et le laboratoire jouent le plan (`autoFightersFor` sans `hand`).
- **Dans le duel** (`src/combat/auto.ts`) : `AutoFighter.hand` ; un combattant à la main ne lance aucune compétence de lui-même ; `autoDuel(..., { commands })` ne prend les appuis que d'un combattant à la main ; `o.handOff` (« Passer » en manuel, CM-10) : à partir de ce temps le plan décide, les lignes d'avant intactes.
- **Pause, « Passer », ×2** (CM-10) : un appui est pris aussi en pause (la pause tactique) ; « Passer » en manuel donne le reste du combat au plan (« l'auto finit le combat » : l'opérateur doutait du mot « rend ») ; ×2 permis.
- **Un combat quitté est perdu** (CM-13, sa note : « je pense que un combat quitte doit etre perdu qu'importe le mode »), dans les deux modes : le résultat écrit à l'ouverture (`$pending`, SY-10) est une défaite entière (`leftOutcome`, `src/combat/autoMatch.ts` : l'adversaire intact, sans coup qui achève, donc sans blessure) ; la porte de l'arène le dit. La répétition et le hors-écran ne se quittent pas.
- **Les plans en manuel** (CM-12) : gardés, cachés ; « Jamais » devient « Désactivée : jamais en auto ». La fiche de match dit, en manuel, que la répétition joue le plan, non la main.

### 42.2 La page des compétences (CM-01 à CM-05)
- Refaite d'après la maquette de la fiche (`src/ui/skills.ts`, `src/ui/style.ts`) : quatre places en une rangée de cartes dans l'ordre d'emploi (nom, famille, rang, niveau, usages et délai, la condition en une phrase avec la liste de celles du rôle, ← →, « La retirer »), l'interrupteur Auto / Manuel en haut à droite, un catalogue de tuiles avec des filtres par famille, chaque tuile disant « ✓ place n », « libre » ou pourquoi elle ne peut venir (une ultime et une super au plus, dit avant tout clic) ; le héros ne figure plus sur la page K (la largeur entière), la fiche de match garde la fiche du rival à gauche.
- Les gestes (CM-03) : un clic ou Entrée place ou retire (sur une fiche de match, Entrée entre dans l'arène et Espace place ou retire) ; Suppr retire la place choisie ; ← → avancent ou reculent une place ; C ouvre la liste des conditions ; Échap ferme d'abord la liste, une compétence qui attend sa place, une place vidée, puis la page. Une place vidée reste libre à l'écran, le jeu garde sa compétence (il exige quatre) : un remplacement est un seul coup (`setLoadout`, qui met la nouvelle compétence à la place de l'ancienne dans chaque ordre gardé, puis `setOrder`).
- **Défauts corrigés** (CM-01) : Espace sur les places (les écouteurs de `playPlaza.ts` et `playForecourt.ts` laissent le clavier à une page ouverte, `TownUi.pageOpen`) ; le coup puissant n'est plus dans la liste ; plus d'état « 3 sur 4 » perdu à la fermeture ; la liste n'est plus une fenêtre d'une ligne.
- **Un défaut plus ancien trouvé en construisant** : en partie réelle l'arène ne recevait pas la graine du duel (`playArena.ts` ne la passait pas), donc `ArenaApp.press` refusait toujours : la main n'a jamais marché dans le jeu, seulement sur la page de l'arène seule. Corrigé (`seed: ao.bout.seed`).

### 42.3 Lecture : le tutoriel, le guide, la manette
- Une **dixième leçon** (CM-14) à la première partie en manuel, après la première (`LESSON.hand`, `src/ui/duelTutorial.ts`) ; la première dit la main et non le plan dans un combat manuel ; « Le duel » et « Préparer un combat » du guide dits pour les deux modes ; les actions `skill1` à `skill4` du remappage s'appellent « (mode manuel) » ; la croix de la manette lance les compétences en manuel seulement.

### 42.4 Les mesures
- `tools/auto-manual.mjs` (laboratoire seul) : un joueur manuel modélisé, 200 parties tenues à part : à temps, le jugement du plan général fait l'automatique (24 / 33 % de titres) ; un choix en retard 10 / 16 % ; un appui oublié sur quatre 14 / 28 % ; aucun appui 0 %. CM-11 « Neutre, sans bonus », avec la pause tactique. Le détail : le rapport, § 5.
- Preuves : `tests/combat-modes.test.mjs` (neuf règles, deux langues), `tests/auto-hand.test.mjs` refait pour le manuel, `tools/modes-proof.mjs` (un navigateur : la page sur une place, le commutateur, les deux modes à la fiche, à la porte, à la barre, les touches, la pause, « Passer », le combat quitté), `tools/pad-proof.mjs` remis à jour.

## 43. Les lots 4 et 5 clos : ce qui est fait, ce qui est décidé (23/11/2026, journal Passe CL1)

Statut : **les lots 4 et 5 du § 33.5 sont clos** (CL-4 « Clore : lots 4 et 5 remplacés par ce qui est fait et décidé ici »). Aucun contrat ne change ; aucune décision A3.

### 43.1 Ce qui est fait, sous d'autres noms
| Prévu au § 33.5 | Ce qui existe |
|---|---|
| Lot 4, les armes à propriété | les 32 pièces de la Passe GP5-3 (six armes aux états néfastes, quatre charmes, les protections des armures, les retouches) et les états néfastes de la Passe GP4-1, § 41 |
| Lot 4, le build | les compétences à rangs Technique / Super / Ultime et leurs cinématiques (§§ 38, 39), les cinq compétences des combattants de la ville (§ 40), la page des compétences et les deux modes de combat, auto avec le plan et manuel (§ 42) |
| Lot 5, les défis de l'arène | les défis et les vols contre les passants, représentés par leurs champions (Passes PN1, CH-PNJ, CH-PNJ2) |
| Lot 5, les paris | gardés pour plus tard (ECO-5), inchangés |

### 43.2 Ce que l'opérateur a décidé (fiche https://claude.ai/artifact/3j8cNwctXgmVRB5BHK39td, mot pour mot)
- **CL-1 « Les abandonner : les pièces d’équipement suffisent »** : pas de talents (change PB-5).
- **CL-2 « Version légère : deux cartes par victoire (stat, niveau de compétence, bourse) »**, sa note : « mais a determiner si on se limite que a 2 par victoire ? pk pas + ? » : le nombre de cartes proposées et de choix par victoire est à mesurer à la construction, puis à montrer à l'opérateur.
- **CL-3 « Renommée seule, comptée sur le script du duel »** : pas de mécènes.
- **CL-4**, **CL-5 « Journal et AGENTS.md »** : voir le journal.

### 43.3 Ce qui reste à construire
Deux tâches à part, chacune dans sa séance, l'une après l'autre : le choix du vainqueur (CL-2) et la renommée du panache (CL-3). Le build des talents n'aura pas lieu.

### 43.4 Un écart consigné
Le joueur ne peut pas saboter un rival ; le sabotage du jeu est subi. Écart entre l'énoncé de l'opérateur et le jeu, jamais tranché par un agent : journal Passe CL1.

## 44. Le joueur saboteur : une forme décidée (23/11/2026, journal Passe CL2)

Statut : décidé (SB-1 à SB-3, puis la fiche des étapes SA-1 à SA-6, § 44.2) ; la force mesurée (§ 44.3), sa fiche SF-1 à SF-4 relue (§ 44.4) ; **construit** (§ 44.5, journal Passe SB5). Aucune décision A3 ; aucun contrat ne change. Il lève l'écart du § 43.4.

- **SB-1 « Oui, une forme : couper une sangle de l’adversaire la veille d’un combat de tableau »**, sa note : « Il faudrait que cela soit sophistique afin de pas rendre l'action facile et accessible pour tous... plus on avance dans les jours et donc le tournoi, plus le sabotage en devient plus dur ».
- **SB-2 « Plus dur que le vol : vu, c’est tout de suite l’avertissement du greffier et un point de la poule »**.
- **SB-3 « Le laboratoire mesure et te montre le chiffre avant de le fixer »**.

À construire dans une séance à part, après le choix du vainqueur et le panache (§ 43.3) : d'abord une fiche courte (les étapes de l'action, la courbe de difficulté par jour, la rancune du rival), puis la mesure de la force, puis la construction.

### 44.1 Ce que le code dit (journal Passe SB1)
- Une sangle coupée est déjà un effet du duel : `AutoFighter.taken` (les dégâts reçus ×), que `v2Mods` met à ×1,15 pour le joueur le jour d'une sangle coupée (`v2-gear-tamper`) et que `autoFoe` met à 1 pour un rival ; le +15 % n'a jamais été mesuré.
- **Les veilles** : le soir du jour 5 (combat du jour 6, demi-finale ou Porte), puis le 7 (3e place, jour 8) ou le 9 (finale, jour 10) ; deux ou trois par partie. Le tableau est tiré à la fin de l'après-midi du jour 5 : la cible n'est connue que ce soir-là.
- **« Un point de la poule » ne peut pas mordre** : une veille de tableau vient après la fin de la poule ; le jeu a déjà posé pour le vol la règle d'après la coupe (une amende de 15 pièces).

### 44.2 La fiche des étapes, relue (journal Passe SB2, https://claude.ai/artifact/W845NbXSg4bwzAaFVc87Tv, `briefs/fiche-sabotage-etapes.html`, six cartes, six à la recommandation, aucune note, mot pour mot)
- **SA-1 « A · Trois temps : repérer, s’équiper, la nuit »** : (1) repérer les casiers, un créneau de jour au parvis (la ronde des gardes, où le rival range son matériel) ; (2) s'équiper chez l'inconnu à capuche, le soir sur le quai, 8 pièces, un outil fin qui sert une fois ; (3) la nuit de la veille, le soir, au parvis, seul ou avec un complice payé (Corra Dunmere) qui fait le guet. Trois créneaux ; 8 pièces seul, une trentaine avec un complice (la somme sera fixée à la mesure).
- **SA-2 « A · Aussi le soir du 5 : on prépare sans nom, on nomme la cible ce soir-là »** : le repérage des casiers et l'outil valent pour n'importe quel rival ; la cible se nomme le soir de la veille.
- **SA-3 « A · Trois leviers : le guet, les rivaux qui se gardent, les prix »** : (1) la chance d'être vu suit le pouls de sécurité du soir et un palier de plus à chaque veille (soirs 5, 7, 9) ; (2) dès le jour 7 les plus prudents des rivaux rangent leur matériel à la salle forte d'Odo, au jour 9 les deux finalistes : on ne peut plus rien leur couper, et le repérage le dit d'avance ; (3) l'outil et le complice coûtent ×1,15 puis ×1,3 comme les boutiques.
- **SA-4 « B · L’avertissement, et la moitié de la bourse du combat de demain »** : elle remplace « un point de la poule » de SB-2 (qui ne peut pas mordre après la coupe) ; gagné 17 au lieu de 35 le jour 6, 22 au lieu de 45 le jour 8, 40 au lieu de 80 le jour 10 ; perdu la moitié de 10, 15 ou 30. Supposé et non contredit (aucune note) : pris sur le fait, rien n'est coupé, comme un vol pris sur le fait ne prend rien. Seul le joueur qui sabote et qui est vu la paie : la course n'est pas à recaler.
- **SA-5 « A · Il garde rancune : plus dur demain, la page du tournoi s’en souvient »** : la relation du rival avec le joueur tombe de 30 (hostile sous −25), la cause est écrite sur la page du tournoi, il se bat plus dur le lendemain (sa préparation +15, ses coups environ 4 % plus lourds : chiffre à mesurer) ; s'il était un ami, il ne l'est plus.
- **SA-6 « A · Un coup réussi reste secret »** : seul l'échec (être vu) a des suites.
- Aucune décision A3 : aucun verrou des contrats ne change. **Restent à mesurer, avant de les fixer (SB-3)** : la force de la sangle coupée (la part de dégâts reçus en plus, ou une autre forme), les trois paliers du guet, quels rivaux rangent leur matériel et à quel jour, le prix du complice, la préparation de la rancune.

### 44.3 La force mesurée (journal Passe SB3, `tools/auto-sabotage.mjs`, la fiche https://claude.ai/artifact/3BTGFGBe222cMi8LpTmJzj, `briefs/fiche-sabotage-force.html`, SF-1 à SF-4, en attente de l'opérateur)
- **Méthode** : des parties entières du TournamentLab (jeu par défaut, graines 101 à 300 tenues à part, le planificateur, la référence, le curieux) ; la sangle coupée est `AutoFighter.taken` ×(1 + k) sur le rival du combat de tableau du lendemain, posé par un greffon Vite qui n'écrit rien dans `src/` ; un coup raté (« vu ») : rien n'est coupé, la préparation du rival + `prep` (un point d'Attaque par 25 au-dessus de 20) et la moitié de la bourse ; `--costs=1` paie les trois temps de SA-1 (trois créneaux remplacés par une attente, 8 pièces l'outil, 20 le complice, × le prix de l'étape). L'unité est le point de titres, l'erreur d'une ligne d'environ 3 points.
- **Résultats** : (1) gratuite, ×1,15 à chaque veille ferait passer le planificateur de 27 à 60 % de titres et la référence de 30 à 67 % (quatre à cinq séances d'entraînement) : le +15 % de Cassius sur le joueur n'est pas repris tel quel ; (2) les trois temps coûtent, seuls, −12 / −7 / −11 points de titres le soir du 5 et −9 / −6 / 0 le soir du 9 (planificateur / référence / curieux) ; (3) **une seule veille rapporte : celle de la finale** : réussie à coup sûr et coûts payés, ×1,10 y rend +4 / +10 / +4, ×1,15 +8 / +16 / +5, ×1,20 +12 / +19 / +6 ; le soir du 5 coûte plus qu'il ne rend jusqu'à ×1,20 (−7 / −1 / −8 à ×1,15), le soir du 7 ne change aucun titre (la 3e place n'en donne pas) ; (4) un coup raté à la finale coûte −14 / −12 / −2, dont −5 / −6 / −2 de rancune à +2 Attaque ; la moitié de la bourse seule ne change aucun titre, la rancune de +15 est invisible, +100 coûte −5 / −9 / −4 ; (5) la chance de réussir qui fait payer à ×1,15 : 64 / 43 / 29 % ; (6) un complice à 20 pièces coûte au plus 1 à 2 points à la finale (les pièces du jour 9 ne servent plus) ; (7) « au jour 9, les deux finalistes » (SA-3) ferme la veille qui rapporte dans toutes les parties : le rival de la finale est Marek 51 à 68 %, Rhosk 7 à 21 %, Tobin 14 à 19 % ; (8) le curieux est un autre joueur depuis les cartes de défi (CV3 : 9 → 32 % de titres), remesuré sur la base fusionnée.
- **Proposé, sur la fiche (rien n'est fixé avant les réponses)** : SF-1 ×1,15 ; SF-2 être vu 15 / 35 / 55 % au pouls de 50 du soir, le complice −15 points pour 20 pièces (×1,15 le jour 7, ×1,3 le jour 9) ; SF-3 les riches (Cassius, Marek, Rhosk, fortune 60 ou plus) rangent leur matériel à la salle forte une partie sur deux dès le jour 7, le repérage le dit ; SF-4 la rancune +50 (+2 Attaque), la moitié de la bourse gardée. L'espérance d'une tentative à la veille du 9 y est de −4 / +1 / +1 seul, −1 / +4 / +2 avec le complice ; celle du soir du 5, de −9 / −3 / −9.
- Aucune décision A3, aucun contrat touché. Le jeu n'a pas changé : le sabotage reste à construire après les réponses.

### 44.4 La fiche de la force, relue (journal Passe SB4, https://claude.ai/artifact/3BTGFGBe222cMi8LpTmJzj, quatre cartes, quatre à la recommandation, aucune note, mot pour mot)
- **SF-1 « A · ×1,15, comme la sangle de Cassius »** : le rival prend 15 % de dégâts de plus le lendemain (`AutoFighter.taken` ×1,15).
- **SF-2 « A · 15 / 35 / 55 % d’être vu, un complice −15 points pour 20 pièces »** : seul, être vu 15 % le soir du 5, 35 % le soir du 7, 55 % le soir du 9, au pouls de sécurité de 50 du soir (chaque point de pouls en plus ajoute un point) ; le complice retire 15 points pour 20 pièces et l'outil coûte 8 pièces, × le prix de l'étape (×1,15 le jour 7, ×1,3 le jour 9).
- **SF-3 « C · Les riches, un jour sur deux (le repérage le dit) »** : **remplace le deuxième levier de SA-3** (« au jour 9, les deux finalistes » rangent leur matériel) : Cassius, Marek et Rhosk (fortune de 60 ou plus) rangent leur matériel à la salle forte d'Odo à partir du jour 7, une partie sur deux, tirée par la graine ; le repérage le dit avant l'achat de l'outil.
- **SF-4 « B · +50 : deux points d’Attaque de plus pour le rival »** : la rancune d'un sabotage vu (SA-5) : la préparation du rival + 50 pour son combat de demain ; la moitié de la bourse (SA-4) reste comme décidée.
- Aucune décision A3 : aucun verrou des contrats ne change. Statut : décidé, **à construire** (journal Passe SB4).

### 44.5 Construit (journal Passe SB5, `src/simulation/v2sabotage.ts`, `tests/v2-sabotage.test.mjs`, `tools/sabotage-flow.mjs`)
- **L'action** : trois temps, un créneau chacun, dans le jeu par défaut, anglais et français : `caseLockers` (de jour, au parvis, la veille elle-même ; il dit si le prochain adversaire range son matériel chez Odo), `buyTool` (l'inconnu à capuche, le soir sur le quai, avant la veille, dès le jour 3, 8 pièces), `cutStrap` (la nuit de la veille au parvis, seul ou avec Corra Dunmere, 20 pièces) ; les veilles sont les soirs des jours 5, 7 et 9 quand un combat du tableau suit ; prix × le palier des boutiques (×1,15 dès le jour 6, ×1,3 dès le jour 9). L'état `V2State.sabotage` est absent tant que le joueur n'a rien commencé.
- **Les chiffres** (`SAB`, un tableau) : la force ×1,15 (`AutoFighter.taken`) ; être vu 15 / 35 / 55 % au pouls de 50 du soir, un point par point de pouls, le complice −15 points, entre 5 et 95 % ; les riches (Cassius, Marek, Rhosk) à la salle forte dès le jour 7, une partie sur deux (la graine) ; la rancune +50 de préparation (deux points d'Attaque) et la relation −30 ; la bourse du combat de demain à moitié.
- **Ce que le lendemain lit** : `autoFightersFor(…, { day })` (le combat du jour, la fiche de l'avant-veille, la répétition), `boutPurse`, `memoryOf` (la cause sur la page du tournoi), la fiche de match (la sangle coupée, la rancune) ; un coup réussi ne laisse rien (SA-6).
- **Mesuré au jeu** : le soir des jours 5, 7 et 9 la sécurité vaut en moyenne 43, 47,5 et 47 dans les parties du laboratoire : seul, on y est vu en moyenne 8, 32 et 52 % du temps (la fiche : 15, 35, 55 % au pouls de 50) ; non ajusté (`SAB.pulse`), à régler à l'essai de l'opérateur.
- Aucune décision A3, aucun contrat touché. Les joueurs du laboratoire ne sabotent pas : la course n'est pas touchée.

### 44.6 Une seconde forme : la lame émoussée (journal Passe SB6, https://claude.ai/artifact/WdqDB6UeE8fRKUMtuojWpC, `briefs/fiche-sabotage-lame.html`, SG-1 à SG-3, en attente de l'opérateur)
- Proposée par l'opérateur le 24/11/2026 (« le sabotage peut aussi passer par l'arme afin de la rendre emousse et donc infliger moins de degats afin de proposer des variations de sabotage »), **mesurée, non construite** : `tools/auto-sabotage.mjs` (`--bladepct`, `--blades`, `--dull`, les lignes de `duel`). À −20 % d'Attaque du rival avec l'état de son arme retiré, elle vaut la sangle ×1,15 en moyenne (+32 / +26 points de victoire au tableau et à la finale contre +30 / +27 ; +10 / +15 / +4 points de titres la veille de la finale contre +8 / +16 / +5) ; sans l'état retiré +25 / +19 puis +6 / +7 / +3. Elle vaut plus que la sangle contre Vessa, Tobin, Cassius, moins contre Marek à la finale (+25 contre +37), Rhosk (+8 contre +17) et Ilse. Les deux gestes ensemble : +42 / +35 points de victoire, trop pour un prix.
- Proposé : SG-1 l'Attaque du rival −20 % et l'état de son arme retiré ; SG-2 le choix à la nuit, une seule main par nuit ; SG-3 le repérage des casiers dit ce que porte l'arme. Aucune décision A3, aucun contrat touché.

### 44.7 La fiche de la lame, relue (journal Passe SB7, https://claude.ai/artifact/WdqDB6UeE8fRKUMtuojWpC, trois cartes, trois à la recommandation, une note, mot pour mot)
- **SG-1 « A · L’Attaque du rival −20 %, l’état de son arme retiré »** : la lame émoussée retire 20 % de l'Attaque du rival pour son combat du lendemain, et son arme ne pose plus son état (saignement, aveuglement, poison, brûlure) ; **SG-2 « A · Le choix la nuit : la sangle ou la lame, une seule par nuit »** : quatre lignes la nuit de la veille (sangle ou lame, seul ou avec Corra Dunmere), la même lame fine ; **SG-3 « A · Le repérage des casiers dit ce que porte l’arme du rival »** : une ligne de plus au repérage (sa lame saigne, aveugle, empoisonne, brûle, ou ne porte aucun état).
- **La note de SG-2** : « pouvoir faire les 2 serait tres sophistiques mais permettrait d'assurer un avantage consequent et peut nosu eviter de devoir nous preparer avec des equipes optimales pour ce match et donc faire des economies pour la suite par exemple. donc c'est un cas a prendre en compte ». Le choix reste A ; la note est lue comme une demande de chiffrer « les deux » à un prix à sa mesure (à confirmer), non construite.
- Aucune décision A3 : aucun verrou des contrats ne change. Statut : décidé, **à construire** (journal Passe SB7).

### 44.8 Construit : la lame émoussée (journal Passe SB8, `src/simulation/v2sabotage.ts`, `tests/v2-sabotage.test.mjs`, `tools/sabotage-flow.mjs blade`)
- La nuit de la veille : quatre lignes (sangle ou lame, seul ou avec Corra Dunmere), une main par nuit, même lame fine, mêmes prix et même chance d'être vu ; `V2SabEve.gesture: 'blade'` seulement pour la lame. Le rival d'une lame émoussée : Attaque −20 % (`SAB.blade`) et l'état de son arme retiré (`gfx.inflict`), lu par `autoFightersFor` (le combat, la fiche de match, l'ombre de la répétition). La fiche de match le dit ; le repérage des casiers dit ce que porte l'arme. « Les deux gestes la même nuit » : non construit (la note de l'opérateur, § 44.7).

### 44.9 « Les deux gestes » mesurés à un prix (journal Passe SB9, https://claude.ai/artifact/9An4GqtYdbdsQUEzKz5Jii, `briefs/fiche-sabotage-deux.html`, SH-1, en attente de l'opérateur)
- La note de l'opérateur sur SG-2 (§ 44.7) lue comme une demande de chiffrage, **mesurée, non construite** : `tools/auto-sabotage.mjs` (`--both=1`, `--tool2`). La veille de la finale, les deux gestes valent +20 / +28 / +8 points de titres à coup sûr (planificateur / référence / curieux) contre +8 / +16 / +5 et +10 / +15 / +4 pour un geste ; la seconde lame ne coûte presque rien en titres ; à chance égale les deux valent +2 / +9 / +2 contre −3 / +2 / +1, ce qui écarterait les gestes seuls ; avec 15 points d'être vu en plus, −3 / +3 / +1, en moyenne un geste.
- Proposé : SH-1 A quinze points d'être vu en plus. Aucune décision A3, aucun contrat touché.

### 44.10 La fiche des deux gestes, relue (journal Passe SB10, https://claude.ai/artifact/9An4GqtYdbdsQUEzKz5Jii, un choix, mot pour mot)
- **SH-1 « A · Les deux gestes, avec quinze points d’être vu en plus »** (la réponse de l'opérateur dans la conversation, la base de la fiche étant vide) : la nuit de la veille gagne « les deux » (la sangle et la lame), seul ou avec Corra Dunmere ; deux lames fines en main (la seconde achetée comme la première) ; quinze points d'être vu en plus. Aucune décision A3 : aucun verrou des contrats ne change. Statut : décidé, **construit** (journal Passe SB11, § 44.11).

### 44.11 Les deux gestes la même nuit, construits (journal Passe SB11)
- **Deux lames fines** : `V2Sabotage.tool` est `true` (une) ou 2 (deux) ; la seconde s'achète comme la première chez l'inconnu à capuche (un créneau, le prix du jour), jamais une troisième ; un geste seul avec deux lames en laisse une.
- **La nuit** : avec deux lames six lignes (la sangle, la lame, les deux ; seul ou avec Corra Dunmere), avec une seule les quatre d'avant ; « les deux » (`cutStrap` `both`) demande deux lames. Le tirage est celui des gestes seuls, la chance d'être vu **15 points de plus** (`SAB.both`, bornée de 5 à 95 %, Corra Dunmere −15 points) ; les deux lames sont usées, vue ou non.
- **Le lendemain** : `V2SabEve.gesture` = `'both'` ; `foeCut` (×1,15 de dégâts reçus) et `foeBlunted` (Attaque −20 %, l'état de l'arme retiré) le lisent tous deux, la fiche de match, l'ombre de la répétition et le combat joué avec eux ; vu : rien n'est fait, la peine, la rancune et la bourse de la moitié sont celles des gestes seuls. Aucune décision A3, aucun contrat touché.
- Vérifié : `tests/v2-sabotage.test.mjs` (22), `tools/sabotage-flow.mjs both` (anglais et français, un rival dont l'arme porte un état : Marek, Vessa ; `cut`, `seen`, `blade` repassent).

## 45. Le choix du vainqueur : les cartes (23-24/11/2026, journal Passes CL1, CV1, CV3)

Statut : **construit** dans le jeu par défaut (anglais et français), **le nombre décidé** : l'opérateur a relu sa fiche courte https://claude.ai/artifact/ENhRjr3hsen9LYAni4wpFd (`briefs/fiche-cartes-vainqueur.html`, CV-1 à CV-5 ; journal Passe CV3) : trois cartes proposées, une prise, ces tailles, la course recalée, et **les défis gagnés en ville offrent trois cartes de statistique** (§ 45.6). Aucun contrat ne change ; aucune décision A3 ; aucun talent (CL-1).

### 45.1 Ce que dit l'opérateur
- **CL-2 « Version légère : deux cartes par victoire (stat, niveau de compétence, bourse) »**, sa note, mot pour mot : « mais a determiner si on se limite que a 2 par victoire ? pk pas + ? ». Deux lectures : *plus de cartes proposées* (le joueur choisit entre davantage) ou *plus de cartes prises* (la partie grandit plus vite).

### 45.2 Les règles construites (`src/simulation/v2cards.ts`, `CARD_RULES`, `CARD`)
- **Quand** : après un combat du tournoi gagné, sauf la finale ; un défi gagné en ville offre ses propres cartes de statistique (§ 45.6) ; jamais une défaite, jamais dans le jeu d'aujourd'hui (`v2=0`).
- **Les cartes** : un point de statistique pour de bon (Attaque, Défense, Endurance, Vivacité ; jamais la santé : la vigueur la donne), un niveau de plus à l'une des quatre compétences emportées (jusqu'au niveau 3, le plafond de l'entraînement, `TRAIN_CAP` ; les niveaux 4 et 5 restent les leçons de maître Corvin), la moitié de la bourse du combat (`purse` 0,5 : 10 pièces en poule).
- **Le tirage** : par la graine de la partie et son pas, un flux à part (`(graine, pas, « cards »)`) ; une carte de chaque famille d'abord, dans un ordre que le flux mélange, puis un second tour : `offered` 3 donne une de chaque, 2 deux familles sur trois, 4 une de chaque et une seconde ; une famille vide (aucune compétence sous le plafond) laisse la place à une seconde carte d'une autre. `picks` 1 : on en prend une.
- **L'état** : `V2State.cards` `{ offers, taken, stats }`, dans l'empreinte, **absent tant qu'aucun combat n'est gagné** (une partie qui n'en gagne aucun garde son empreinte, une sauvegarde d'avant se lit telle quelle). `takeCard` : aucun créneau ni pièce ; une offre attend autant qu'il faut ; une victoire de plus en empile une autre.
- **Les pages** : le résultat (une rangée de tuiles, les flèches et la croix, Entrée ou A, les touches 1 à 9, « Decide later » sur Échap ou B), la liste [Q] (l'offre en premier, son compteur, un conseil), le guide (chapitre « Preparing a bout »), la manette.

### 45.3 La mesure (`tools/auto-cards.mjs`, 200 parties tenues à part, graines 101 à 300)
Titres, 200 parties tenues à part, la course d'avant le recalage : aucune carte 22 / 37 / 16 % (planificateur, référence, curieux) ; 2 cartes, une prise, au hasard 47 / 66 / 24 %, éclairé 59 / 66 / 32 % ; **3 cartes**, au hasard 58 / 63 / 21 %, éclairé 62 / 65 / 35 % ; 4 cartes, au hasard 54 / 60 / 24 %, éclairé 64 / 76 / 37 % ; deux prises 76 à 83 % (planificateur), 84 à 88 % (référence), 32 à 42 % (curieux). Chaque famille seule (quatre cartes, le planificateur, témoin 22 %) : un point de statistique 52 %, un niveau 36 %, la moitié de la bourse 57 %, la bourse entière 66 % (un tiers 46 %, un demi-point de statistique 42 %). La durée d'un combat ne bouge pas (138 / 174 / 165 s au lieu de 142 / 180 / 173).

### 45.4 La course recalée (PB-3)
Le planificateur prenant ses cartes au hasard, les facteurs du tableau passent de ×1,164 à ×1,232 (demi-finale) et de ×1,464 à ×1,554 (finale) ; deux cartes ×1,232 / ×1,583, quatre ×1,242 / ×1,583 ; la poule et sa pente (SL1-1) ne bougent pas. Tenues à part : trois cartes, une prise, planificateur 27 % de titres (demi-finale 57 %, finale 48 %), référence 30 %, curieux 9 % ; le joueur éclairé 35 / 47 / 17 % ; le joueur qui ne prend aucune carte 5 / 9 / 6 %. L'écart éclairé − hasard : 6, 8 et 17 points (planificateur à 2, 3 et 4 cartes), 9, 17 et 8 (référence), 3, 8 et 6 (curieux).

### 45.5 Ce que l'opérateur a décidé sur la fiche (journal Passe CV3, lue le 24/11, mot pour mot)
- **CV-1 « Trois : une de chaque famille »** ; **CV-2 « Une seule »** ; **CV-4 « Garder ces tailles »** ; **CV-5 « Reçu »** (la course recalée) : le jeu les jouait déjà, rien à changer ; `CARD_RULES.offered` 3 et `.picks` 1 ne sont plus provisoires.
- **CV-3 « Aussi les défis gagnés en ville »**, sa note : « mais uniquement 3 cartes de la famille des stats » (contre la recommandation « le tournoi seulement »).

### 45.6 Les défis gagnés en ville : trois cartes de statistique
- **Deux questions de précision, ses réponses** : ce qu'un défi gagné offre → « Trois cartes de stat, on en prend une » ; quels défis comptent → « Les défis lancés à un combattant » (le défi volontaire à un rival ou à un champion de la ville ; **pas** le voleur pris, la pièce prise de force, la riposte, ni les combats des événements).
- **Construit** (`src/simulation/v2cards.ts` : `CARD_RULES.challengeOffered` 3, `drawStatCards`, `offerChallengeCards` ; `src/simulation/v2town.ts` `applyChallenge`) : dans la victoire du défi volontaire seulement, après la leçon du sable, donc après les quatre retours anticipés de l'action ; trois des quatre statistiques par le flux des cartes (un défi est un autre pas : un autre tirage), l'offre d'étape `challenge`, une prise ; même `takeCard`, même liste [Q], mêmes tuiles. La page de résultat montre les tuiles quand le résultat vient d'offrir (la ligne `cards:offered` est dans ses événements), la fiche courte avant le sable le dit (« A win also offers 3 cards of stats: you take one »).
- **Mesuré** (200 parties tenues à part, trois cartes, une prise, au hasard) : le planificateur 27 % et la référence 30 % de titres, **inchangés** (aucun des deux ne lance de défi : la course n'est pas à recaler) ; **le curieux, qui défie, de 9 à 32 %** de titres (environ cinq cartes de statistique de plus par partie ; éclairé 43 %).

### 45.7 Ce qui reste
- **À surveiller à l'essai de l'opérateur** : un joueur qui défie beaucoup grandit vite (le curieux de 9 à 32 %) parce que la course est calée sur le planificateur, qui ne défie pas ; les leviers, s'il le faut : `CARD_RULES.challengeOffered`, une seule carte de statistique par défi.
- Le laboratoire modélise le choix (au hasard, éclairé, un goût fixe) : le joueur réel n'est aucun des trois.

## 46. La renommée du panache (23/11/2026, journal Passes CL1, CV2)

Statut : **construit** dans le jeu par défaut (anglais et français). Aucun contrat ne change ; aucune décision A3 ; renommée seule (CL-3 « Renommée seule, comptée sur le script du duel » : pas de mécènes, pas de pièces).

- **Ce qui compte** (`BoutNote.flair`, `src/combat/autoNotes.ts`, lu dans le script comme le carnet) : les coups d'éclat de Ren (rôle « exploit ») qui touchent dans une faille, une rupture ou sur une action en charge, ses interruptions, ses parades.
- **Ce que ça donne** (`FLAIR`, `src/simulation/v2flair.ts`) : 1 de renommée par coup d'éclat, 2 par interruption, 2 par parade, 4 au plus par combat, gagné ou perdu ; au décalage `pulse:playerFame` du pouls (celui des événements et du défilé), que lisent les saluts et le défilé. Seul le combat du tournoi en version 2 en donne (`applyPlayerDuel`). Dit sur l'écran de résultat (une ligne du journal) et dans le guide.
- **La mesure** (`tools/auto-cards.mjs fame`, 200 parties tenues à part) : sans panache le planificateur est « connu » (55) au jour 6 et « célébré » (80) au jour 7 pour 52 % des parties ; avec 1 / 2 / 2 et le plafond 4, 6,7 de renommée par partie, « connu » au jour 5 pour 78 %, « célébré » au jour 7 pour 87 % ; 2 / 2 / 2 et le plafond 6 (13,5 par partie) faisait tomber les paliers un jour plus tôt pour presque tous : écarté. Le panache seul ne donne aucun palier (4 par combat, contre 25, 55, 80) ; la course est inchangée (planificateur 27 %, référence 30 %, curieux 9 % de titres).
- **Reste** : le panache des victoires seulement ou aussi des défaites ; un panache plus rare (à partir du second geste) ; l'essai de l'opérateur.

## 47. Le combat à la main par défaut et le souffle des compétences (30/11 – 01/12/2026, journal Passes SO1, SO2)

### 47.1 La demande de l'opérateur (30/11/2026, mot pour mot)
« j'aimerai privilegier les combats manuels et non auto par defaut, donc l'usage des competences se ferait manuellement par default puis on peut configurer par la suite des combats auto ( peut etre meme les limites pour les combats hors tournoi ), je veux aussi que nos competences ne se limitent plus a seulement 2 utilisations chaque par combat mais plutot qu'il y est un rechargement complet apres chaque 2 utilisations comme un nouveau soufle. »

### 47.2 Les décisions de sa fiche (https://claude.ai/artifact/VHm8aSYQkmZmWUswS71Hua, `briefs/fiche-souffle-manuel.html`, huit cartes, lues le 01/12/2026 à 05 h 09 UTC, aucune note), mot pour mot
- **MS-1** « A · Manuel pour toute partie neuve ; une partie déjà commencée garde son mode (décision A3 : change CM-08) » : **décision A3** (change CM-08, le départ en auto).
- **MS-2** « B · L’auto permis seulement hors tournoi (défis, vols, événements) ; les combats du tournoi à la main » : **contre la recommandation** (A, « un seul réglage de mode pour tous les combats »).
- **MS-3** « A · Neutre : aucun bonus, la course recalée sur le plan de l’auto ».
- **SF-1** « A · Par souffle : 2, 2, 3, 3, 4 selon le niveau (décision A3 : change PB-1 et PB-2) » : **décision A3** (change PB-1 et PB-2, le plafond d'usages par combat).
- **SF-2** « A · 30 secondes ».
- **SF-3** « A · Tous les combattants soufflent ».
- **SF-4** « A · Garder la puissance par usage (compétences : deux tiers des dégâts) » : **contre la recommandation** (B, ×0,8).
- **SF-5** « A · Inchangé : l’ultime souffle comme les autres ».

### 47.3 Lectures retenues à la construction
- **Le souffle** (SF-1 à SF-3) : après le dernier usage d'une série (autant d'usages que `AUTO_BRUTE.uses` par le niveau : 2, 2, 3, 3, 4 ; ceux d'un rival par son étape), la compétence revient entière 30 s plus tard (`AUTO_BRUTE.breath`, multiplié par l'effet de l'équipement et du conseil d'Orla sur les délais, comme l'écart) ; l'écart entre deux usages d'une même série reste (8, 16 ou 28 s : « le souffle remplace l'écart après le dernier usage », la mesure de la Passe SO1 : l'ajouter ne change rien). Tous les combattants, mêmes règles (SY-02). La puissance par usage ne change pas (SF-4 A : `AUTO_BRUTE.usePower` 0,66) ; la course est recalée (PB-3).
- **Le mode** (MS-1, MS-2) : une partie neuve est en manuel ; une partie d'avant garde son mode (absent = auto). **Les combats du tournoi** (le combat du jour du joueur : poule, tableau, finale) **sont toujours à la main**, quel que soit le réglage ; **hors tournoi** (un défi lancé en ville, un voleur pris, une pièce prise de force, une représaille, un combat d'événement) le réglage du mode s'applique, auto ou manuel. Le réglage reste où il est (la page des compétences, la fiche de match d'un défi, la porte de l'arène) ; pour un combat du tournoi, la fiche et la porte disent qu'il se joue à la main. La répétition de maître Corvin, les aperçus, les combats hors écran et le laboratoire jouent le plan, comme avant ; « Passer » donne le reste du combat au plan, comme avant (CM-10).
- **MS-3 A** : aucun bonus à la main, la course recalée sur le plan de l'auto avec le souffle (la course est calée sur le planificateur : PB-3).

### 47.4 Écarts consignés (non tranchés par un agent)
- Le contrat projet § 6.1 dit « un nombre d'usages par combat selon leur niveau et un délai entre deux » et « selon le mode choisi par le joueur » : le jeu joue maintenant des usages par souffle et, pour les combats du tournoi, la main sans choix. **Amendé le 01/12/2026** : le texte du contrat a été proposé à l'opérateur, qui a répondu « Oui, l'amender » (décision A3, citée mot pour mot dans l'en-tête du contrat) ; l'en-tête porte l'amendement et le texte d'avant, le § 6.1 dit maintenant « un nombre d'usages de suite selon leur niveau et un délai entre deux, puis un souffle après le dernier usage qui les rend entières », les compétences lancées à la main, toujours dans les combats du tournoi et, hors tournoi, selon le mode choisi.

## 48. D'autres compétences : neuf compétences sur sept leviers du duel, et la question du souffle (06-07/12/2026, journal Passe SK5)

### 48.1 La demande de l'opérateur (06/12/2026, mot pour mot)

> Je voudrais atteindre d'autres compétences afin d'avoir un large éventail et proposer une diversité dans le gameplay combat

### 48.2 Les décisions de sa fiche (https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, `briefs/fiche-competences-sk5.html`, NK-1 à NK-16, lues le 07/12/2026, seize sur seize à la recommandation), mot pour mot

NK-1 « Les neuf » (sa note : « si tu en as d'autres en tete continue a proposer surtout les competences sous conditions ... », un lot de plus à instruire) ; NK-2, NK-3, NK-4, NK-6, NK-7, NK-8, NK-9 et NK-10 « L’adopter avec ces nombres » ; NK-5 « L’adopter à 5 % » ; NK-11 « Cette répartition » ; NK-12 « Une ultime, la cinématique de l’Estoc » ; NK-13 « Ces noms et ces emprunts » ; NK-14 « Ne pas recaler » ; NK-15 « Ces conditions » ; NK-16 « Construire maintenant ». Aucune décision A3.

### 48.3 Ce qui est construit (jeu par défaut, anglais et français, clavier et manette)

Sept leviers du duel qu'aucune compétence ne touchait, neuf compétences `q_*` et sept rôles de plus (`hex`, `mend`, `thorns`, `frenzy`, `rally`, `flurry`, `laststand`) :

| Compétence | Rôle (famille, rang) | Ce qu'elle fait au niveau 1 | Charge de | Écart | Où |
|---|---|---|---|---|---|
| Poudre aveuglante | sort (soutien, technique) | 12 s, 49 % des coups de l'adversaire ratent (l'état « aveuglé » × 2 de durée, × 1,4 de force) | Pas de côté (3,0 s) | 16 s | maître Corvin, 30 pièces |
| Maléfice | sort | 28 s, l'Attaque de l'adversaire −37,5 % (la malédiction × 3,5, × 1,5) | Coup au poignet (3,4 s) | 16 s | maître Corvin, 35 pièces |
| Toucher engourdissant | sort | 17,6 s, 45 % des actions qu'il commence se figent 1,5 s (la paralysie × 2,2, × 1,5) | Pas de côté (3,0 s) | 16 s | maître Corvin, 35 pièces |
| Remède | soigner (soutien, technique) | 5 % de la santé maximale rendus d'un coup, tous ses états guéris | Second souffle (4,25 s) | 28 s | maître Corvin, 40 pièces |
| Garde d'épines | renvoyer (défense, technique) | une protection de 15 s (5 × le facteur de durée de la cadence, 3) : les coups ne prennent que 60 % de leur dégât et de leur jauge, celui qui frappe reçoit autant en retour | Pas de côté (3,0 s) | 16 s | maître Corvin, 40 pièces |
| Fureur téméraire | se déchaîner (soutien, technique) | 15 s, ses coups × 1,75, les coups reçus × 1,25 | Second souffle (4,25 s) | 28 s | le sable d'entraînement |
| Ralliement | rallier (soutien, technique) | met fin à l'attente de toutes ses autres compétences et de son coup puissant, rend leurs usages, ses charges 30 % plus courtes pendant 6 s | Second souffle (4,25 s) | 28 s | maître Corvin, 50 pièces |
| Rafale | faire une rafale (soutien, technique) | 15 s, son coup simple se charge à 30 % de son temps | Pas de côté (3,0 s) | 16 s | le sable d'entraînement |
| Dernier sursaut | dernier sursaut (attaque, **ultime**) | la charge et la puissance du Coup de grâce, × 3 quand sa santé est sous 45 %, × 1 sinon | Coup de grâce (7,65 s) | 28 s | Corra Dunmere (quai), un défi gagné |

- Le moteur : `src/combat/auto.ts` (`land`, `hitOnce`, `chargeFor`, `autoRole`, `AUTO_RULES.mend / thorns / frenzy / flurry / rally / laststand`, les événements `heal` et `reflect`), `src/combat/autoData.ts` (`AUTO_SKILLS`, `AUTO_ROLES`, `AUTO_SKILL_STATES` avec le champ `mul`, `AUTO_CONDS_BY_ROLE`), `skillbook.ts` (qui donne quoi : six à l'achat chez maître Corvin, deux au sable, la dernière par Corra, le catalogue à trente-trois compétences et le coup puissant), `skills.ts` (les charges). Chaque compétence emprunte les effets et le son d'une autre (NK-13, `looksOf`) : aucune image nouvelle.
- Le rang suit le rôle sans exception (`RANK_OF_ROLE`) : le Dernier sursaut est une ultime (une seule par kit, `kitRankFault`), sa cinématique se joue à chaque réussite, hors plafond, comme celle de l'Estoc (`CINE_RULE`), sa pastille de la barre est celle d'une ultime, le carnet de maître Corvin compte son échec.
- Les conditions du plan par rôle (NK-15, `AUTO_CONDS_BY_ROLE`) : la règle de l'automatique pour un sort est « tant que son état n'est pas déjà sur l'adversaire », pour Remède « une fois blessé (au-delà de 7,5 % de la santé) ou quand un état pèse », pour la Garde d'épines celle d'une protection, pour la Fureur « l'adversaire est touché (sous 70 %) et le joueur au-dessus de 40 % », pour le Ralliement « deux de ses autres compétences attendent », pour la Rafale « dès qu'elle est prête », pour le Dernier sursaut « sa santé sous 45 % ou l'adversaire sous un quart ».
- L'interface : les descriptions de la page des compétences viennent des chiffres du duel (`SkillFigures.hex` : l'état, sa durée, sa force), le chiffre « Épines » renvoyé et la santé rendue s'affichent au-dessus des combattants dans l'arène, les lignes du repérage (`scout.role.*`), le guide (deux phrases dans « Préparer un combat » et « Le duel »).
- Mesure (AC-12 au niveau égal, trois étapes, `tools/auto-lab.mjs kits --equal`, graines 1 à 60 ; le kit de départ fait 86 / 66 / 50) : Poudre 79 / 61 / 60, Maléfice 81 / 58 / 51, Toucher 75 / 51 / 54, Remède 78 / 59 / 49, Garde d'épines 85 / 66 / 51, Fureur 80 / 58 / 49, Ralliement 81 / 57 / 53, Rafale 85 / 67 / 50, Dernier sursaut 72 / 58 / 55 : aucune ne domine, aucune n'est morte, chacune est la bonne réponse contre un rival au moins. 200 parties tenues à part (graines 101 à 300) : planificateur 21 % des titres, référence 27 %, curieux 47 %, avec ou sans le Dernier sursaut de Corra : la course (PB-3) n'est pas recalée (NK-14).
- **Écart à signaler à l'opérateur (consigné, posé sur sa fiche en NK-22, non tranché)** : la carte NK-6 disait « 5 s » pour la Garde d'épines ; dans le duel elle dure **15 s**, `5 × 3` (le facteur de durée de la cadence, `AUTO_CADENCE.effect`, que toute protection porte : le Rempart 13,5 s, le Pas de côté 6 s). La mesure approuvée (85 / 66 / 51) a été prise à 15 s ; à 5 s réelles la compétence tombe à 58 / 32 / 13 (morte). Construite à 15 s ; si l'opérateur veut 5 s réelles, c'est une valeur à changer, avec ce que cela coûte.
- Tests : `tests/new-skills-sk5.test.mjs` (le catalogue, les chiffres, chaque règle contre un oracle sur des combattants faits main, les achats et l'entraînement, la cinématique, les mots dans les deux langues, les interrupteurs du souffle neutres) ; les tests de catalogue épinglés ont été corrigés (`tests/new-skills.test.mjs`, `skill-structure`, `cinematics`, `harmful-states`, `brute-lot2`, `v2-skills`, `cost-tags`).

### 48.4 Le souffle : la question de l'opérateur, ses réponses, et ce qui n'est pas construit

Sa question (06/12/2026, mot pour mot, après la première fiche) : « C"est tres interessant, je veux par ailleurs determiner si on traite toujours l'usage des competences en combat par 2 pour tous avant un temps d'attente avant recharge a nouveau pour reutiliser ... ou on re-adapte car certains comme utilisable par 2 avant recharge peuvent aussi priver le rythme... il faut revoir cela ». Elle touche SF-1 à SF-3 (§ 47, décisions A3).

Mesure (`tools/auto-breath.mjs`, Node seul ; interrupteurs neutres tant qu'ils valent 0 : `AUTO_BRUTE.lasting { usesCap, gapK, breathK, foeOnly }`, `ultUses`, `regen`, `autoEffectLen`) : sous la règle actuelle une main qui appuie dès qu'une compétence est prête garde un effet long presque en permanence (Maléfice 97-98 % du duel, Paralysie 75-83 %, Coup au poignet 64-69 %, Poudre 53-60 %, Cri de guerre 43-44 % ; Rempart 60-68 %, Peau de fer 73-81 %, Ralliement 23 %) et n'a rien à lancer 51 % du duel du jour 10 (creux de 17,8 s).

Ses réponses sur la fiche (7/12/2026, mot pour mot) :
- NK-17 « Adapter les effets qui retiennent l’adversaire (décision A3 : précise SF-1) », sa note « mais il est important d'avoir une coherence globale... pour nos competences » ;
- NK-18 « Garder la série puis 30 s », sa note « mais l'option "Des charges qui reviennent une à une, ×1,3" peut etre choix judicieux surtout si nous voulons une coherence globale » ;
- NK-19 « Ne rien changer ».

Puis son message (même jour, mot pour mot) : « la fiche est remplie avec des notes... c'est interesant cmais comme repete je veux une coherence globale pour l'usage des competences ( qu'importe le type ) en combat . sinon on va s'y perdre ».

**Rien du souffle n'était construit au moment de la fiche** : le choix NK-17 est une règle qui ne vaut que pour quelques compétences, ce que son message écarte ; ce désaccord entre deux de ses phrases n'est pas résolu par l'agent (contrat, décision C3) : il est posé sur la fiche. Le jeu garde SF-1 et SF-2 tels quels (`AUTO_BRUTE.lasting` à zéro, `ultUses` 0, `regen` 0, `breath` 30 ; le test `tests/new-skills-sk5.test.mjs` le tient).

Règles globales mesurées (aucune exception par type, les rivaux soufflent comme Ren, SF-3 ; le kit de référence du jour 10, 280 duels, une main qui appuie dès que prêt ; 200 parties tenues à part, graines 101 à 300) :

| Règle | Part du duel où un effet pèse | Main : rien à lancer / plus long creux | Ren gagne | Titres planificateur / référence / curieux | Durées poule / tableau / finale (planificateur) |
|---|---|---|---|---|---|
| Une série puis 30 s (SF-1, aujourd'hui) | 13 à 98 % | 51 % / 17,8 s | 85 % | 21 / 27 / 47 % | 102 / 158 / 237 s |
| Autant de repos que d'action (écart et souffle ≥ 2 × la durée de l'effet, `gapK=2, breathK=2`) | 13 à 53 %, aucun au-delà | 52 % / 20,3 s | 68 % | 13 / 14 / 36 % | 102 / 153 / 230 s |
| Idem à 1,5 × (`gapK=1.5, breathK=1.5`) | 13 à 69 % | 57 % / 13,2 s | 73 % | 17 / 17 / 41 % | 102 / 153 / 229 s |
| Des charges qui reviennent une à une, ×1,3 (`regen=1.3`) | non bornée (Maléfice 95 %, Rempart 78 %) | 42 % / 9,5 s | 83 % | 27 / 30 / non mesuré | 101 / 156 / 235 s |

Kits AC-12 en finale sous « autant de repos que d'action » : le Coup au poignet 72 → 42 (il était le meilleur kit de la finale), le Brèche 31 → 28, les casseurs 17 → 24 ; le kit de départ 51 (50) ; avec les charges : les casseurs 17 → 8, le Tourbillon 52 → 45, le Coup au poignet 72 → 79 (déjà noté à la Passe SK5). La course (PB-3) serait recalée dans les trois cas, les kits mesurés de nouveau.

La fiche (NK-20 à NK-22, republiée le 07/12/2026, ses choix déjà donnés conservés) : NK-20 la règle commune (recommandée : les charges qui reviennent une à une, ×1,3, parce qu'elle seule desserre le rythme de la main et que c'est l'option qu'il a notée ; les effets trop longs se règlent par des nombres, non par une exception de règle ; toute règle autre que SF-1 est une décision A3), NK-21 les durées des trois sorts (Maléfice et Paralysie raccourcis pour qu'aucun sort ne couvre plus de 60 % du duel, valeur mesurée à la construction ; un changement des nombres de NK-2 et NK-3), NK-22 la Garde d'épines à 15 s ou à 5 s réelles.

### 48.5 Sa réponse (07/12/2026, mot pour mot, aucune note) et ce qui reste

- NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) » : **décision A3**, elle remplace SF-1 et SF-2 (§ 47) ; SF-3 tient. NK-21 « Raccourcir les durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) » (un changement des nombres de NK-2 et NK-3, la durée seule). NK-22 « Garder 15 s, comme mesuré ». Les trois à la recommandation. NK-17 (l'exception) et NK-18 (garder la série) sont dépassés ; NK-19 tient.
- À construire (journal Passe SK6) : la réserve de charges qui reviennent une à une (`BRUTE.regen` du laboratoire, ×1,3 la cadence de la série), pour toutes les compétences de tous les combattants ; l'arène, la barre et les pages qui disent les usages et le souffle ; les durées des sorts de NK-21 ; la course recalée (PB-3) ; les kits remesurés ; les tests (`tests/new-skills-sk5.test.mjs`, `tests/souffle-main.test.mjs`) mis à jour.
- Un lot de compétences conditionnelles (sa note sur NK-1) à instruire.
- Son essai en jeu des neuf compétences.

## 49. La règle du souffle : des charges qui reviennent une à une, pour toutes les compétences (07/12/2026, journal Passe SK6)

### 49.1 Les décisions (mot pour mot, aucune note)

- NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) » (**A3**) ;
- NK-21 « Raccourcir les durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) » (la carte porte sur les trois sorts ; elle dit « la force reste celle que tu as adoptée ») ;
- NK-22 « Garder 15 s, comme mesuré ».

SF-3 (§ 47) tient : tous les combattants soufflent de la même façon.

### 49.2 La règle construite (jeu par défaut, anglais et français)

- Chaque compétence de chaque combattant a une réserve d'usages, ceux de PB-2 (2, 2, 3, 3, 4 selon son niveau). Un usage dépensé revient de lui-même : un pas après le retour précédent, ou après son propre lancement quand la réserve était pleine. L'écart entre deux usages reste. Plus de souffle après le dernier.
- Le pas est la cadence moyenne de l'ancienne série, ×1,3 (`AUTO_BRUTE.regen`) : `(écart × (usages − 1) + 30 s) / usages × 1,3`, multiplié par les délais de l'équipement et des conseils. Une compétence moyenne (écart 16 s) : 29,9 s au niveau 1, 26,9 s au niveau 3 ; rapide (8 s) : 24,7 s au niveau 1 ; longue (28 s) : 37,7 s au niveau 1, 37,1 s au niveau 5.
- Le Ralliement rend les usages et efface les retours en attente. Le coup puissant et l'attaque simple ne changent pas.
- Moteur : `src/combat/auto.ts` (`back`), `autoData.ts` (`autoBrute`). L'ancienne règle reste l'interrupteur de laboratoire `regen = 0` (`tests/souffle-main.test.mjs`).
- Ce qui se voit : les carrés d'une compétence sont ses usages en réserve ; vide, elle décompte les secondes jusqu'au prochain retour et refuse l'appui (`src/arena/autoView.ts`) ; la page des compétences et la fiche de match disent « Usages en réserve », « Un usage revient toutes les N s » ; le guide, la première leçon et l'entraînement sont réécrits.

### 49.3 Les trois sorts (NK-21) et la Garde d'épines (NK-22)

Le Maléfice passe de 28 à 12 s, le Toucher engourdissant de 17,6 à 12 s, la Poudre reste à 12 s. La force ne bouge pas (Maléfice −37,5 % d'Attaque, Toucher 45 % d'actions figées, Poudre 49 % de coups manqués). Mesure (`tools/auto-breath.mjs duels --kit=q_hex,q_palsy,q_dust,t4`, 280 duels du jour 10, main qui appuie dès que prêt) : 56 %, 55 % et 54 % du duel, sous les 60 % demandés. La Garde d'épines garde ses 15 s.

Au test « chaque adversaire a ses réponses » (AC-12, chaque rival à son niveau, 60 graines ; poule / tableau / finale, le kit de départ à 86 / 66 / 50) :

| À 12 s | Maléfice | Toucher engourdissant | Poudre |
|---|---|---|---|
| à la force d’abord adoptée (NK-3, NK-4) | 53 / 32 / 23 | 68 / 46 / 33 | 75 / 58 / 56 |
| à la force montée (NK-23, construite, § 49.6) : Maléfice −75 %, Toucher 60 % | 78 / 60 / 54 | 76 / 56 / 49 | 75 / 58 / 56 |

À la force d’abord adoptée le Maléfice raccourci ne répondait plus bien au tableau ni en finale : la question lui a été posée (NK-23, § 49.6).

### 49.4 La course recalée (PB-3)

`tools/auto-lab.mjs fit` : les rivaux lancent leurs compétences aussi souvent que Ren, les facteurs de poule baissent (vessa 1,153 → 1,047, tobin 1,487 → 1,182, cassius 1,145 → 1,039, orla 0,953 → 0,824, ilse 0,886 → 0,808, marek 0,885 → 0,723, rhosk 1,493 → 1,112), le tableau passe de ×1,349 à ×1,623, la finale de ×1,672 à ×2,281. Les joueurs du laboratoire ne portent aucun des deux sorts raccourcis : leurs parties sont identiques à la force d'avant ou d'après (60 parties, mêmes empreintes).

200 parties tenues à part (graines 101 à 300, `judge`) :

| Joueur | Titres | Demi-finale / finale gagnées | Durées médianes poule / tableau / finale |
|---|---|---|---|
| planificateur (la cible, 50 / 50) | 25 % | 55 % / 45 % | 81 / 180 / 210 s |
| référence | 21 % | 63 % / 33 % | 80 / 181 / 214 s |
| curieux | 47 % | 78 % / 61 % | 73 / 130 / 149 s |
| appliqué | 0 % | 5 % / 0 % | 95 / 171 / 147 s |
| oisif | 0 % | 1 % / 0 % | 98 / 125 / 102 s |

Rythme (référence, 1 000 duels) : 39 coups par minute (RY-1).

### 49.5 Ce qui s'écarte, consigné sans le résoudre

- **La poule dure 1 min 21** (médiane, planificateur ; 1 min 42 avant cette passe) contre « la poule environ 2min » de SL1-2 (A3) : l'écart consigné à la Passe SO2 s'agrandit. Tableau 3 min 00 et finale 3 min 30 restent dans les bornes.
- **Les protections couvrent plus de 60 % du duel** quand la main les relance dès qu'elles sont prêtes (Rempart 77 %, Peau de fer 74 %). La carte NK-21 portait sur les trois sorts : elles ne sont pas touchées.
- Le kit de référence n'a rien à lancer 44 % d'un duel du jour 10 (plus long creux moyen 10,6 s), contre 51 % et 17,8 s avec l'ancienne règle.

### 49.6 Ses réponses aux trois points (07/12/2026, mot pour mot, aucune note)

- NK-23 « Monter la force : Maléfice −75 %, Toucher 60 % » : construit (journal Passe SK7), les durées restant à 12 s ; la course ne bouge pas (les joueurs du laboratoire ne les portent pas). Les « ×3 » et « ×2 » de la force de l’état dans `AUTO_SKILL_STATES`. Les nombres du § 49.3 « La force ne bouge pas » valent pour la construction d’avant cette réponse.
- NK-24 « Garder 1 min 21 » : la poule reste plus courte que « la poule environ 2min » (SL1-2) ; la carte nommait cette décision, l’écart est accepté par lui.
- NK-25 « Les laisser, je juge à mon essai ».

## 50. Des compétences sous conditions : l'atelier et la fiche (07/12/2026, journal Passe SC1)

Sa note sur NK-1, mot pour mot : « si tu en as d'autres en tete continue a proposer surtout les competences sous conditions ... ».

**Rien n'est construit** : les candidates n'existent que dans le laboratoire (`tools/auto-cond.mjs`, graines 1 à 100, test AC-12). La règle d'usage reste la même pour toutes (§ 49) : la condition change la force, elle ne ferme pas le bouton. La riposte automatique retirée par AC-07 ne revient pas (le Contre-pied est lancé par qui joue ou par le plan).

| Candidate | Condition lue quand le coup arrive | Dégâts hors / dans (niveau 1) | Poule / tableau / finale, dans sa condition | à l'aveugle | Avis |
|---|---|---|---|---|---|
| Contre-pied | esquivé, gardé ou paré dans les 7 s | 68 / 270 | 90 / 63 / 55 | 72 / 43 / 32 | adopter |
| Bascule | jauge de l'adversaire à moitié ou plus | 77 / 383 (jauge ×5) | 95 / 79 / 57 | 88 / 64 / 44 | adopter |
| Tout pour le tout | une autre compétence à sec | 77 / 421 | 86 / 68 / 56 | 79 / 53 / 41 | adopter |
| Détonation (avec la Poudre) | l'adversaire porte un état néfaste | 68 / 304 | 85 / 74 / 74 | 78 / 62 / 70 | adopter |
| Dans la foulée | une autre compétence a touché dans les 15 s | 68 / 406 | 90 / 67 / 47 | 82 / 57 / 40 | adopter |
| Sursis (soin) | sa santé sous 35 % | 2 % / 6 % de santé | 86 / 67 / 59 | 59 / 35 / 32 | adopter |
| Choc du rempart | sa protection levée (≈ 9 lancers sur 10) | 77 / 268 | 87 / 68 / 54 | 83 / 57 / 48 | écarter |
| Premier sang | adversaire au-dessus de 70 % | 77 / 459 | 92 / 67 / 54 | 89 / 66 / 50 | écarter |

Kit de départ : 86 / 65 / 51. La Détonation sans aucune source d'état : 71 / 34 / 13 ; avec la seule lame à poison : 83 / 58 / 50 ; la Poudre avec la Taille éclair : 77 / 53 / 57.

La fiche : https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv (`briefs/fiche-competences-conditions.html`, CS-1 à CS-12), publiée en privé.

### 50.1 Ses réponses et la construction (07/12/2026, journal Passe SC2)

CS-1 « Elles se lancent quand je veux, plus fortes dans la condition » ; CS-2 à CS-5 et CS-7 « L’adopter avec ces nombres » ; CS-6 « L’adopter à ×6 » ; CS-8 et CS-9 sans case, mais une note chacune qui les garde (le Choc du rempart pour la combinaison dans un kit, le Premier sang comme choix de début de combat) ; CS-10 « Oui, pour toutes les compétences sous condition » ; CS-11 « Maître Corvin les vend, 30 à 50 pièces » ; CS-12 « Ces noms et ces emprunts ». Aucune décision A3.

Les huit sont dans le jeu par défaut (`c_*`, `AUTO_RULES.when`, `AUTO_RULES.reprieve`, `autoWhen`), avec les nombres de la table ci-dessus (la rangée « avis » ne vaut plus pour le Choc et le Premier sang) ; Corvin les vend : Contre-pied 40, Bascule 45, Tout pour le tout 45, Détonation 40, Dans la foulée 35, Sursis 40, Choc du rempart 35, Premier sang 30 pièces. La marque « ×n » du bouton vaut aussi pour l'Estoc (×2), la Taille éclair (×1,7), le Coup de grâce (×2,5) et le Dernier sursaut (×3) ; la Feinte et le Désarmement, qui ont un effet sous condition mais aucun multiplicateur, ne la portent pas. Le test AC-12 rejoué sur le jeu construit redonne la table à l'identique (54 lignes, sept rivaux, dans leur condition et à l'aveugle).

À venir, de sa note sur CS-8 : combinaisons et synergies sur tout le catalogue, un atelier et une fiche à part.

### 50.2 Les combinaisons : ses réponses et la construction (07/12/2026, journal Passes SC3 / SC4)

Fiche https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53 (`briefs/fiche-combinaisons.html`), relue le 07/12/2026, sans note, aucune décision A3. Ses réponses, mot pour mot : CO-1 « Après une ultime ou une super » ; CO-2 « ×4 » ; CO-3 « Rien : au joueur de découvrir » ; CO-4 « Aussi ralenti ou désarmé » ; CO-5 « Un coup ôte au plus 40 % de la vie ».

Construit dans le jeu par défaut (`src/combat/auto.ts`) :

| Règle | Dans le duel |
|---|---|
| Dans la foulée (CO-1) | ×6 quand la dernière de ses compétences à avoir touché est une ultime ou une super (`AUTO_BIG_ROLES`), depuis 15 s au plus. Une compétence manquée, esquivée ou parée ne change rien. |
| Tout pour le tout (CO-2) | ×4 au lieu de ×5,5. |
| Détonation (CO-4) | ×4,5 aussi sur un adversaire ralenti, ou 12 s après un désarmement qui a ôté quelque chose. La sape ne compte pas. |
| Le plafond (CO-5) | Une action ôte au plus 40 % de la vie maximale de sa cible, ses coups additionnés (`AUTO_RULES.cap`), pour tous les combattants ; le renvoi des épines est borné de même. La fiche avait mesuré le plafond coup par coup ; « par action » est la lecture retenue (une action à trois coups ne doit pas le dépasser). |
| Les écrans (CO-3) | Rien ne dit quelle compétence va avec quelle autre. Le guide « Le duel » dit le plafond. |

« Dans la foulée » avait deux lectures possibles, mesurées avant de construire : « la dernière compétence à avoir touché » (les nombres de la fiche) ou « une ultime ou une super depuis 15 s » (66 % au lieu de 57 à la quatrième place, au niveau 1). La première est construite.

Le jeu construit, rejoué (`tools/auto-synergy.mjs --built`, 80 graines, niveau 1 / niveau 3) :

| | À la place de la Taille éclair | À la quatrième place |
|---|---|---|
| kit de départ | 47 / 87 | 47 / 87 |
| Lame vive | 55 / 92 | 62 / 96 |
| Frappe au poignet | 65 / 95 | 75 / 98 |
| Dans la foulée | 58 / 84 | 57 / 93 |
| Tout pour le tout | 51 / 66 | 71 / 97 |

La Détonation : avec le Cri de guerre 44 / 84, le Désarmement 60 / 86, la Frappe au poignet 65 / 95, le Maléfice 72 / 99.

## Annexe A — Les mots de l'opérateur, mot pour mot (11/11/2026)

Passe AU3, en réponse au chantier n° 1 de la Passe AU2 :

> je pense que nous devons partir du principe que les duels seront des combats auto par ordinateur ou nous les joueurs nous allons surtout nous focus sur la preparation du combat ( equipement, skills, etc...) donc on doit bien adapter le systeme de combat avec des valeur coherente pour une simulation optimale puis par la suite on vera si on effectue un systeme semi-auto... le vrai changement sera d'integrer un zone de charge/attente avant d'agir peut etre que voir comment adapter cela avec AP bref il faut bien penser a ce la

> sinon les autres chantiers semblent bon mais comme je dis tout ce qu'il est lie au combat devra etre repenser donc

Passe AU4 : « voici une inspiration interessante : », suivi d'une présentation collée de *La Brute*.

Passe AU5, en réponse à la Passe AU4 :

> Il faudrait une ligne de temps mais les PA sont essentiels pour l'usage des competences sauf si on a un meilleur choix, et la defense et esquive comment cela sera gere ? on a deja defini 5 stats

> determinons le plus optimale mais comme j'ai dit un system semi-auto permettrait de determiner quand lancer les competences par exemple

> il faut determiner un temps de simulation suffisamment bon a profiter du duel

> oui on est sur une inspi car on a deja notre idee de base de ce que nous voulons mais il s'avere que ce n'est pas bien structure car le joueur perd trop souvent face au ennemie avance/expert par exemple, ce qui est la problematique
