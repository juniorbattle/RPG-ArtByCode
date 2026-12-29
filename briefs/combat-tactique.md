# Le combat tactique, du duel à l'équipe (proposition, Passe TM4, 2026-12-29)

**Statut : proposition. Rien n'est décidé, rien n'est construit.** Sa fiche : `briefs/fiche-combat-tactique.html` (lien au journal, Passe TM4).
Le combat du jeu reste celui de `briefs/combat-atb-pa.md`. Le § 6.1 du contrat projet ne change que sur la décision A3 écrite de l'opérateur (carte T1).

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

## 3. L'équipe
1. **Un combattant au front**, deux en réserve ; les adversaires agissent tous, trois au plus.
2. **Relais** : l'arrivant reçoit le coup annoncé à sa manière ; une courte attente entre deux relais.
3. **Appel** : un allié en réserve lance une compétence, avec ses propres PA, pendant que le front continue.
4. **Réserve** : on y regagne des PA et on y vide sa jauge.
5. **Cible** choisie à chaque action. Deux gros coups adverses ne tombent jamais au même instant.
6. **Les recrues sont des réponses** : qui garde, qui brise, qui va vite. La progression reste celle du contrat : 1 contre 1, puis de petits formats, puis 3 contre 3.

## 4. Ce que dit le petit modèle
Modèle à part, hors du dépôt : trois types de rivaux, six actions, nombres inventés, joueurs simulés. Il compare des règles, il ne règle pas le jeu.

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

Pièges trouvés : une garde gratuite avec une parade facile faisait gagner « frapper, garder » à 100 % (d'où la garde payante qui remplit la jauge). Défauts qui
restent : l'attaque et l'élan font 50 à 60 % des choix ; les adversaires n'y combinent pas leurs coups ; ni les 46 compétences, ni les états, ni
les statistiques du jeu n'y sont ; « trois alliés qui jouent en même temps » n'a pas été mesuré.

## 5. Ce que cela change dans le jeu
- **Gardé** : la ville, la préparation, l'équipement, les compétences et leurs PA, la jauge, les états, les personnages, les effets, les cinématiques, le son.
- **Transformé** : `src/combat/auto.ts` range déjà les actions par instant ; il s'arrêterait au choix au lieu de jouer l'attaque seule.
- **À refaire** : l'affichage du combat, les choix des rivaux, l'équilibrage et la course, le tutoriel et l'entraînement, le moteur pour plus de deux combattants
  (il en tient exactement deux).
- **La phase d'équipe reste après la première version** (AU-05). Seule la maquette l'essaie plus tôt, pour vérifier que les règles tiennent.

## 6. À trancher (la fiche)
T1 le temps (décision A3, § 6.1) ; T2 la parade sans réflexe ; T3 le hasard ; T4 un au front, relais et appel ; T5 ce que contient la maquette.
