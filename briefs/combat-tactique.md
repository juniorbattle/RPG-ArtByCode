# Le combat tactique, du duel à l'équipe (proposition, Passe TM4, 2026-12-29)

**Statut : validé pour l'essai par l'opérateur (Passe TM6, « Ok je trouve cela plutot captivant et prometteur on peut tester et adapter si besoin »). La maquette
est construite, à part du jeu (Passe TM7) ; ses règles, adaptées après deux essais, sont celles du § 9.** Sa fiche : `briefs/fiche-combat-tactique.html` (lien au journal, Passe TM4).
Le combat du jeu reste celui de `briefs/combat-atb-pa.md`. Le § 6.1 du contrat projet est amendé sur l'arrêt du temps (carte T1, décision A3, Passe TM6).

## 1. Ce que l'opérateur demande
- « je veux un jeu qui s'oriente strategie et bon choix avant tout » ; sa crainte : des combats « trop rapide et fouilli a comprendre entre les
  actions auto [...] et les actions manuelles » (Passe TM2).
- « face a face » (pas de grille) ; l'intention annoncée : « interessant developpe stp » (Passe TM3).
- « Interessant mais je veux que tu pousses davantage la reflexion et l'idee du systeme combat que je veux integrer surtout si prend aussi en compte
  qu'il peut avoir plusieurs combattants comme prevu » (Passe TM4).
- Déjà dit : un personnage actif changé d'un bouton, « je prefere tous les adversares max 3 » (`briefs/combat-system.md`, G4) ; l'appel d'un allié à la
  demande, les PA personnels, « chef d'orchestre », « le but est de garder simple la structure » (fiche du combat consolidé, D1 à D4).

## 2. Le duel
Question unique : « qu'est-ce que j'ai le temps de faire avant que ce coup tombe ? »
1. **Une ligne de temps commune.** Chaque action annoncée y a sa marque, à l'instant où elle tombera.
2. **Le temps s'arrête au choix** : quand le combattant a la main, et quand un nouveau coup annoncé tomberait avant le sien (continuer, ou renoncer pour se défendre).
   Rien ne part seul.
3. **Chaque action prend du temps.** Attaque (courte, +1 PA), élan (plus long, +2 PA, plus de dégâts), compétences et ultime (plus longs encore).
4. **Préparer découvre** : pas de garde pendant une préparation, des deux côtés.
5. **Vif, lourd, garde** : le vif arrive avant le lourd, la garde arrête le vif, le lourd enfonce la garde.
6. **Les PA d'aujourd'hui** : garde 1, esquive 2, compétences 2 à 4, plafond 4. Ils remplacent les « 3 points par tour » avancés en Passe TM2.
7. **La garde remplit sa propre jauge** (règle de l'opérateur, G1). Briser l'adversaire efface le coup qu'il préparait.
8. **La parade se calcule** : une garde prise juste avant un gros coup, parce que la suite d'actions finit au bon moment. Elle ouvre l'adversaire. Pas de réflexe.
9. **Peu de hasard** : le critique devient la récompense d'un coup sur un adversaire ouvert ; la forme du jour et le nombre de coups au hasard partent.
10. **Le repérage change l'annonce** : rien vu, un gros coup et son instant ; une observation, son nom et la réponse possible ; deux, ses dégâts et la suite habituelle.

## 2 bis. Tes propres initiatives (Passe TM5, validé pour l'essai)
Question de l'opérateur : « le temps s'arrete (avec ligne de temps) pour faire un choix lors de l'action adversaire mais concernant nos propres initiatives que se passe t-il ? »
Le temps s'arrête à trois moments, jamais ailleurs ; entre deux arrêts, l'action se joue à l'écran.
1. **À toi** : le combattant est libre, que l'adversaire prépare un coup ou non. L'aperçu montre où l'action tombera, ses dégâts, son prix. Pas de limite de temps.
2. **Il annonce** : un nouveau coup tomberait avant le sien. Continuer, ou renoncer pour se défendre.
3. **Il réagit** : l'adversaire voit venir le coup et se protège. Continuer, ou **changer** (retenir son coup, prendre une autre action) : 1 PA et le temps déjà passé.
- L'adversaire lit les coups du joueur comme le joueur lit les siens, selon son style.
- **Attendre** est possible (jusqu'à la prochaine annonce) et ne rapporte rien : seuls les coups qui touchent donnent des PA.
- Quand un coup touche, la main revient aussitôt : une autre action, ou un équipier (§ 3).

## 3. L'équipe
Demande de l'opérateur (Passe TM5) : « plutot des switch entre combattant d'equipe ( du moins pour lequipe du protagoniste ) un peu comme un dbfighterz ou naruto storm ».
Le changement est le geste central de l'équipe : un bouton par équipier, trois effets selon le moment, puis la même courte attente avant de rechanger.
- **Après un coup qui touche** : l'équipier entre en frappant, son premier coup part plus vite (60 % de sa préparation au modèle).
- **Sur un coup annoncé** : il entre en garde et le reçoit à la place du combattant au front.
- **Sinon** : il prend simplement la place, l'autre va souffler en réserve.
Un combattant K.O. est remplacé d'office ; le combat est perdu quand les trois sont à terre. Les adversaires ne changent pas : ils agissent tous, trois au plus.
Mis de côté pour après la maquette : un ultime enchaîné à plusieurs.

1. **Un combattant au front**, deux en réserve ; les adversaires agissent tous, trois au plus.
2. **Relais** : les trois effets ci-dessus.
3. **Appel** : un allié en réserve lance une compétence, avec ses propres PA, pendant que le front continue.
4. **Réserve** : on y regagne des PA et on y vide sa jauge.
5. **Cible** choisie à chaque action. Deux gros coups adverses ne tombent jamais au même instant.
6. **Les recrues sont des réponses** : qui garde, qui brise, qui va vite. La progression reste celle du contrat : 1 contre 1, puis de petits formats, puis 3 contre 3.

## 4. Ce que dit le petit modèle
Modèle à part (`tools/combat-tactique/`) : trois types de rivaux, six actions, nombres inventés, joueurs simulés. Il compare des règles, il ne règle pas le jeu.

| Duel difficile (200 par type de rival) | bretteur | brute | mur |
|---|---|---|---|
| au hasard, frapper sans arrêt, toujours garder, vider ses compétences | 0 % | 0 % | 0 % |
| répondre coup par coup, sans prévoir | 38 % | 7 % | 61 % |
| réfléchir, rival repéré | 88 % | 85 % | 94 % |
| réfléchir, rival inconnu | 45 % | 67 % | 78 % |

- Durée d'un joueur qui réfléchit : 25 à 44 choix et 59 à 100 s de ligne (duel facile et difficile). À 4 s par choix (hypothèse), 2 min 40 à 4 min 40.
- Le même gros coup, trois situations (48 combats chacune) : à 2 PA, « attaque, brèche, garde » gagne 96 % et « élan, garde » 75 % ; à 1 PA, 17 % et 63 % ;
  jauge adverse aux trois quarts, « retarder, élan, attaque » (qui le brise) 98 %, à égalité avec le premier plan (96 %).
- Équipe, joueur qui réfléchit (80 combats par ligne) : 3 contre 3, relais et appel 100 %, relais seul 96 %, appel seul 94 %, aucun 49 % ; 2 contre 2,
  89 / 50 / 80 / 43 %. Le 3 contre 3 demande 54 choix et 103 s de ligne : plus de 5 minutes, à raccourcir.

- Passe TM5 : attendre toujours l'adversaire pour contrer, 0 % ; changer d'avis quand il se garde, gratuit : 3,7 fois par duel (surtout « je retiens mon coup », le
  même geste répété) ; à 1 PA : 1,1 fois. Entrer en frappant ramène le 3 contre 3 de 54 à 43-50 choix et de 103 à 82-91 s (48 combats), toujours gagné : trop facile à
  ces nombres. Avec des adversaires bien plus forts (75 % de victoires, 16 combats), il remonte à 62 choix : la durée se règle par la vie des adversaires.

Pièges trouvés : une garde gratuite avec une parade facile faisait gagner « frapper, garder » à 100 % (d'où la garde payante qui remplit la jauge). Défauts qui
restent : l'attaque et l'élan font 50 à 60 % des choix ; les adversaires n'y combinent pas leurs coups ; ni les 46 compétences, ni les états, ni
les statistiques du jeu n'y sont ; « trois alliés qui jouent en même temps » n'a pas été mesuré.

## 5. Ce que cela change dans le jeu
- **Gardé** : la ville, la préparation, l'équipement, les compétences et leurs PA, la jauge, les états, les personnages, les effets, les cinématiques, le son.
- **Transformé** : `src/combat/auto.ts` range déjà les actions par instant ; il s'arrêterait au choix au lieu de jouer l'attaque seule.
- **À refaire** : l'affichage du combat, les choix des rivaux, l'équilibrage et la course, le tutoriel et l'entraînement, le moteur pour plus de deux combattants
  (il en tient exactement deux).
- **La phase d'équipe reste après la première version** (AU-05). Seule la maquette l'essaie plus tôt, pour vérifier que les règles tiennent.

## 6. Ses réponses (Passe TM5, sans note)
T1 « Oui, avec la ligne de temps (décision A3 : change le § 6.1 du contrat) » ; T2 « Par le calcul, sans réflexe » ; T3 « Presque aucun hasard, le critique se mérite » ;
T4 « Un au front, avec relais et appel » ; T5 « Un duel et un 3 contre 3 ». Il ajoute : « j'ai rempli la fiche mais validons definitivmement ».
Puis, sur les §§ 2 bis et 3 : « Ok je trouve cela plutot captivant et prometteur on peut tester et adapter si besoin » (Passe TM6).

## 7. La maquette (Passe TM7 ; ses règles, remplacées, ne sont plus dans la page)
Page : https://claude.ai/artifact/Uwj9cavmRP8r7EZ1YqCNLL (privée) ; au serveur de développement, `/combat-tactique.html`. Règles : `maquettes/combat-tactique/rules.ts` et `data.ts`.
Duel : Ren contre Rhosk. 3 contre 3 : Ren, Orla et Ilse contre Vessa, Rhosk et Marek. Noms et prix des compétences : ceux du jeu. « Élan » est le mot de cette
spécification, sans équivalent dans le jeu ; « Attaque » est l'attaque simple.

**Règles précisées ou ajoutées en construisant, à confirmer par son essai** (la raison à côté) :
- Un critique rapporte 1 PA de plus et pèse × 1,5 sur la jauge : sans cela, l'attaque et l'élan faisaient 50 à 60 % des choix.
- La rupture dure 6 s, la parade laisse à découvert 4 s, l'esquive 2 s ; la garde devient une parade dans les 0,7 s d'avant un gros coup.
- L'équipier qui entre en garde ne paie pas de PA, et sa garde peut être une parade. Il entre en garde si un coup tombe dans les 2,2 s. Attente : 3 s.
- L'appel est possible à « à toi » et à « il annonce ». Le Tourbillon de Ren touche tous les adversaires.
- « Attendre » n'est pas possible quand un coup est déjà annoncé : la parade doit venir de la suite d'actions, pas d'une attente jusqu'à la zone dorée.

**Joueurs simulés sur ces règles** (adversaires observés) :
- Duel : celui qui réfléchit gagne 96 % (83 % contre des inconnus, 100 % bien connus), avec un jugement flou 88 % ; répondre coup par coup 55 % ; frapper sans arrêt, toujours
  garder, toujours attendre, vider ses compétences : 0 %.
- 3 contre 3 : celui qui réfléchit 100 %, jugement flou 88 % ; répondre coup par coup 0 %, les quatre façons simples 0 %.
- Attaque et élan : 47 à 49 % des choix en duel, 37 à 40 % en équipe.
- Durée à 4 s par choix (hypothèse, pas une mesure sur une personne) : duel environ 3 min, 3 contre 3 de 3 min 30 à 5 min.

## 8. Les enchaînements (Passe TM8, après son premier essai ; repris au § 9)
Son retour : « Oui on doit trouver un bon milieu ... que ce soit dynamique et stratetique... mais que cela ne casse pas le rythme du combat ». Le reste, mot pour mot, est au journal, Passe TM8.

**Ce qui change, et pourquoi** (à confirmer par son essai) :
- Un arrêt par échange, deux actions données ensemble, sans retour une fois lancées : trois arrêts coupaient le mouvement (34 à 56 choix par combat, 17 à 22 échanges maintenant).
- L'ordre à la place des secondes : ta 1re action, le coup qui y répond, ta 2e, le coup qui finit. Chaque place dit son résultat avant de valider.
- Au plus un coup adverse par place, jamais deux gros, quel que soit le nombre d'adversaires. Le plus gros coup s'annonce un échange à l'avance.
- Les effets se comptent en coups et en échanges : ouvert 2 coups (Brèche, parade, Assommoir) ou 1 (esquive), rupture un échange perdu, protection deux échanges.
- Deux coups qui touchent sans coup reçu entre eux : le second + 25 %. Un gros coup reçu sans garde : la 2e action est perdue, sans coûter de PA.
- L'équipe agit un échange sur deux (relais ou appel) : sans cette attente, l'appel faisait un tiers des choix. L'équipier frappe s'il entre après un coup qui touche, se garde s'il entre avant un coup.
- Un PA revient à chaque combattant à la fin de l'échange. Élan, Taille éclair et « attendre » disparaissent : l'échange remplace le temps de préparation.

**Joueurs simulés** (40 combats, adversaires observés) : duel, réfléchir 98 %, répondre aux coups 57 % ; 3 contre 3, 100 % et 53 % ; les quatre façons simples 0 %. À 6 s par échange (hypothèse), environ 2 min en duel et 2 min 40 en équipe.

## 9. Des échanges qui varient (Passe TM9, après son second essai) 
(Le front, le relais, l'appel, les points de vie et les chiffres de cette section sont remplacés par le § 10.)

Son retour : « doit-on se limiter a 2 actions fixes ou cela peut il varier » ; l'ordre « pourrait aussis varie au lieu d'avoir un a la suite » ; les conséquences, « il faut le valoriser a fond » ; « on peut se debaresser de l'ancienne version » (le tout au journal, Passe TM9). Règles : `maquettes/combat-tactique/rules.ts`, nombres et habitudes : `data.ts`.

**Ce qui change, et pourquoi** (à confirmer par son essai) :
- **Le nombre d'actions n'est plus fixe** : une, deux ou trois places au départ, jusqu'à cinq avec celles qu'on gagne. Avant : toujours deux.
- **L'ordre n'est plus fixe** : l'habitude de l'adversaire qui mène l'échange le donne (deux actions puis un gros coup, ses deux coups d'affilée, trois actions pendant qu'il charge...). À plusieurs, chacun mène à son tour et un autre donne le second coup. Toujours au plus deux coups, un seul gros.
- **Les conséquences font la suite.** Parade, rupture ou K.O. : une action de plus, tout de suite, deux au plus par échange. Gros coup encaissé : la prochaine action est perdue, dans cet échange ou au suivant. Rupture de l'adversaire : son coup s'efface et l'échange d'après est à toi seul (trois actions).
- **La suite de coups monte** : ×1,25, ×1,5, ×1,75 tant que rien ne touche ; un coup reçu la coupe. Avant : + 25 % une fois.
- La garde vaut pour le coup qui vient juste après, et tient si deux coups se suivent ; l'esquive n'évite que le premier.
- Les places se remplissent une à une et se reprennent (Retour, Rond) ; la dernière lance tout.
- Plus de PA rendu à chaque échange (il rendait les PA sans valeur) : 1 PA au moins au début, le reste se gagne en touchant ; la réserve en reprend 1.
- Une surprise d'un adversaire inconnu ne se devine plus à l'écran ; elle peut faire perdre l'action prévue ensuite.

**Joueurs simulés** (40 duels, 24 combats d'équipe, adversaires observés) : duel, réfléchir 95 %, répondre aux coups 48 % ; 3 contre 3, 100 % et 88 % ; les quatre façons simples 0 %. Adversaires inconnus : réfléchir 68 % et 81 %. À 6 s par échange (hypothèse), environ 2 min 30 en duel, 2 min 20 à 4 min en équipe.

## 10. Trois héros, du doute, des forces proches (Passe TM10, après son troisième essai) : les règles d'aujourd'hui
Son retour, mot pour mot, est au journal (Passe TM10). Le § 9 reste vrai pour les places, l'ordre, les actions gagnées ou perdues et la suite de coups ; voici ce qui change.

- **En équipe, chaque place est à qui tu veux.** Plus de front, de réserve, de relais ni d'appel : les six combattants sont en ligne, tous peuvent être visés. Chaque héros a ses PA et ses compétences ; celui qui n'a rien fait regagne 1 PA.
- **La garde couvre l'équipe** : qui se garde s'interpose et prend le coup, à sa propre garde (Ilse arrête 80 %, Orla 55 %). L'esquive ne vaut que pour soi. L'Égide protège tout le monde trois échanges.
- **La garde rapporte** (Passe TM13, sa demande) : gratuite, elle donne 1 PA dès qu'elle arrête un coup, comme une attaque qui touche ; l'esquive coûte 2 PA (à 3, le brise-garde n'a plus de réponse). **Elle use** (Passe TM14, sa demande) : un coup gardé remplit la jauge de rupture deux fois plus que s'il était encaissé.
- **Trois défenses, une règle et une récompense chacune** (Passe TM22 ; ses mots : « consolide juste les regles de parades garde et esquive pour que tout soit coherent ») :
  - **Garde**, gratuite : retient une part du coup (le grand coup annoncé, les trois quarts), tient tous les coups jusqu'à la prochaine action, couvre l'équipe, **rend 1 PA** une fois, et use sa jauge, d'autant plus que le coup est lourd.
  - **Parade**, 2 PA : arrête un coup léger ou fort, couvre l'équipe, **donne une action**. Jamais une super ni une ultime.
  - **Esquive**, 2 PA : évite un coup qui vise ce héros, **laisse l'adversaire à découvert** pour un coup.
  - Une défense sans effet contre un coup certain est refusée et dit pourquoi ; dans le doute, elle dit « peut-être ».

| Coup adverse | Garde | Parade | Esquive |
|---|---|---|---|
| Attaque, Coup fort | oui | oui | oui |
| Fente (traverse la garde) | non | oui | oui |
| Brise-garde, Fend-armure (supers) | non | non | oui |
| Chute de Fer (ultime annoncée) | oui, un quart passe | non | oui |
| Taille du Nord (super annoncée) | oui, un quart passe | non | non |

- **Le coup adverse est incertain** : l'un de deux, montrés ensemble, révélé quand il part. L'écran ne promet que ce qui est sûr. Le très gros coup, lui, s'annonce un échange avant.
- **L'adversaire apprend** : après une garde il cherche à la traverser, après une esquive ou une parade il frappe vite, si rien ne couvrait il frappe fort.
- **Une parade réussie sur un coup incertain** arrête l'échange, le temps de choisir la riposte et la suite.
- **Le repérage** (Passe TM12, sa demande) : inconnus, rien n'est annoncé, seulement la place où un coup va tomber (« ? ») et la posture que son corps montre ; observés, les deux coups possibles, leurs dégâts, ce qui les arrête et le plus probable ; bien connus, le coup exact. Une rupture ou un K.O. possible est toujours annoncé (« rupture ? », « K.O. ? »), sauf contre des inconnus (Passe TM14). Des inconnus deviennent observés après 5 échanges, pour ce combat (Passe TM15, « Oui, construis-le »).
- **Les points de vie** : ×1,5 en duel, ×1,2 en 3 contre 3 (Passe TM14 ; à égalité avant). La difficulté vient des coups et du doute, plus des barres.
  **Sa règle (Passe TM11)** : « entre x1,2 - x1,5 environ sauf evenement speciaux ou on peut comprendre une vie consequente d'un ennemie ».

**La préparation, les soins et l'objet** (Passe TM16, sa demande) :
- **Quatre places par héros** : ses compétences ou des soins, autant qu'on veut (Passe TM17, « je veux pas trop fliquer la config » : le tout-soin perd plus souvent de lui-même).
- **Quatre soins**, 3 PA, ouverts à tous, en option (Passe TM23 : « on va les garder au cas ou, achetable chez le marchant » ; dans aucun équipement conseillé) : Remède (25 % de la vie d'un héros), Sursis (soi : 12 %, 40 % sous un tiers de la vie), Veillée d'armes (l'équipe, 3 × 6 %), Second souffle (la jauge −70, 8 % de vie). Impossible en rupture ; un soin prend une place, donc le coup qui suit tombe en entier.
- **Un sac commun** (Passe TM21), ouvert par l'action « Objets » : aucun PA, une place, **un objet de chaque, une seule fois par combat, à effet fort** (Passe TM23 : « il faut que cela donne un montant/effet gratifiant »). Baume (la moitié de la vie), Fiole d'élan (tous les PA), Sels (relève d'une rupture, vide la jauge, 20 % de vie), Huile de lame (coups × 2, deux échanges).
- **Coups annoncés destructeurs** : 70 % de la vie, un K.O. sur un héros entamé. Une parade n'y peut rien ; gardés, il en passe un quart (Passe TM18). Un encart les annonce pendant les deux échanges : nom, moment, PV en jeu, ce qui les arrête.

**L'échange se regarde** (Passe TM24, « donne cette sensation simulation avant de repartir a une nouvelle selection action ») : les commandes s'effacent, les combattants se rejoignent et restent au contact, celui qui frappe fait reculer l'autre, puis chacun bondit à sa place.

**3 contre 1** (Passe TM24, « face a un big boss ») : les mêmes règles ; deux coups par échange, sur des héros différents ; à mi-vie il enrage une fois, frappe jusqu'à trois fois et ne se garde plus.

À confirmer par son essai : l'écart entre un coup à lui et un coup à nous (il en donne moins, ils pèsent plus) ; si le doute se lit bien ; si trois héros sous la main gardent le rythme.
