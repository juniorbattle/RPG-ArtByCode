# Le combat tactique, du duel à l'équipe (proposition, Passe TM4, 2026-12-29)

**Statut : validé pour l'essai par l'opérateur (Passe TM6, « Ok je trouve cela plutot captivant et prometteur on peut tester et adapter si besoin »). À construire d'abord en
maquette, à part du jeu ; les règles s'adaptent après son essai.** Sa fiche : `briefs/fiche-combat-tactique.html` (lien au journal, Passe TM4).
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
