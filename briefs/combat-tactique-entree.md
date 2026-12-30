# L'entrée du combat tactique dans le jeu (plan, Passe TM24, 2026-12-30)

**Statut : approuvé par l'opérateur (fiche https://claude.ai/artifact/Vks68QujW45r4JPdyNM4Rw, relue neuf sur neuf, Passe TM25 ; ses choix mot pour mot au § 7). Le lot E1 est fait (Passe TM26, § 8) ; E2 vient.**
La fiche : `briefs/fiche-combat-tactique-entree.html`. Les règles : `briefs/combat-tactique.md` §§ 9 et 10 ; la maquette : `maquettes/combat-tactique/`.

## 1. Ce qui passe tel quel
- **Le repérage** : ses trois paliers (`src/simulation/v2scout.ts`) sont ceux de la maquette : inconnus, observés, bien connus.
- **Les règles**, pures, écrites pour N combattants : elles tiennent à 1 contre 1, 3 contre 3 et 3 contre 1 sans exception.
- **Les feuilles de combat, les effets, les cinématiques, les sons** : la maquette les prend déjà au jeu, sans image nouvelle.
- **Le sabotage** (sangle ×1,15, lame −20 %), les niveaux des compétences (×1 / ×1,15 / ×1,3), les cartes du vainqueur, l'entraînement, les tirages du tournoi.

## 2. Ce qui se transforme
| Dans le jeu | Ce qu'il devient | Difficulté |
|---|---|---|
| Attaque, Défense, Endurance, vie | dégâts, part retenue par la garde, poids sur la jauge, vie | réglage |
| Vivacité (charge, chaîne, critique) | **plus aucun rôle** dans des échanges sans secondes | choix EN-3 |
| 46 compétences | chacune réécrite en places, PA et échanges ; une dizaine reposaient sur le temps (Tempo, Rafale, Ralliement, Frappe au poignet, Concentration...) et changent de sens | gros |
| États néfastes (15 à 20 s) | des échanges ; la paralysie et la cécité, tirées au hasard, à repenser sans hasard | moyen |
| Le catalogue d’équipement | leurs points passent ; leurs effets sur les délais et la charge non | moyen |
| Un seul adversaire décidé par un style | des **habitudes** écrites : 3 rivaux faits (Vessa, Rhosk, Marek), 4 à écrire, puis 6 combattants de la ville, les passants par arme, les événements | gros |
| Plan qui change après une défaite (GP-15) | des habitudes de rechange par rival | moyen |
| Blessure des rivaux, forme du jour | la première reste ; la seconde est du hasard : retirée (carte T3) | petit |

## 3. Ce qui se refait
- **La page du combat** : `ArenaApp` tient un script joué en temps réel ; la nouvelle page joue des échanges. À reprendre de la maquette : la passe d'armes (Passe TM24), la bande
  des places, le sac, l'alerte des grands coups. À y ajouter : français et anglais, états du jour, météo, look et arme de Ren, seconde silhouette, maîtres au bord des lices, touches réglables, manette.
- **La préparation** : page des compétences, fiche du match, fiche courte d'un défi, répétition et carnet de maître Corvin, combat d'entraînement, les leçons du premier duel et trois chapitres du guide.
- **L'équilibre** : le laboratoire des tournois entiers avec un joueur simulé qui réfléchit, la course des rivaux recalée une seule fois.
- **Les duels entre rivaux, hors écran** : gardent le calcul actuel. Le joueur ne les voit pas ; les refaire n'apporterait rien.

32 fichiers de `src/` lisent le duel actuel, environ 11 700 lignes en comptant l'arène.

## 4. Les lots, chacun fusionné après ses preuves
1. **E1, les règles dans le jeu.** Un module pur `src/combat/tactique/`, nourri par l'état du jeu : statistiques, équipement, niveaux, repérage. Un duel contre Rhosk, Vessa et Marek,
   derrière un paramètre ; aucun écran changé. Mesures : 1 contre 1 à chaque étape.
2. **E2, la page du combat.** Le duel joué dans l'arène du jeu, en deux langues, au clavier et à la manette. **Premier essai de l'opérateur dans le jeu.**
3. **E3, tous les adversaires et toutes les compétences.** Les habitudes, les 46 compétences, les états, l'équipement, les objets et leur vente.
4. **E4, la préparation et l'apprentissage.** Les pages, la répétition, le carnet, l'entraînement, le guide.
5. **E5, l'équilibre et la bascule.** Parties entières, course recalée, le nouveau combat devient celui du jeu, l'ancien est retiré. **Second essai.**
6. **E6, l'équipe.** Recrutement, 3 contre 3, boss : sur une fiche à part, après E5 (contrat du tournoi, phase d'équipe ; verrou « le recrutement précède les formats d'équipe »).

## 5. Les décisions que l'entrée remplace
À noter mot pour mot avant tout code : l'écart de vie ×3 (JR5), la jauge à 12 coups et une compétence à 8 (JR3), le critique au hasard (PQ-10), les réactions au réflexe (PQ-1 à PQ-3),
la durée des combats (SL1-2), « les mêmes règles pour tous » (SY-01 et suivants : dans la maquette, un adversaire suit ses habitudes et ne paie pas de PA). Les six places (KT-1) : carte EN-4.
Une partie déjà commencée reste jouable : ses compétences, ses niveaux et son or sont gardés.

## 6. Le risque principal
E3 est le plus gros morceau, et c'est là que l'équilibre peut casser : 46 compétences dans des règles où la suite de coups multiplie tout. La mesure « aucune compétence ne domine à son prix » se fait par vagues d'une dizaine, pas à la fin.

## 7. Ses choix (Passe TM25, relus le 2026-12-31, sans note)
- EN-1 « Oui, amender avec ce texte (décision A3 : change le § 6.1 du contrat) » : fait.
- EN-2 « ×1,2 à ×1,5, plus pour la finale et les boss (décision A3 : remplace « ×3 au plus ») ».
- EN-3 « Plus vif que l’adversaire : une action de plus, tous les quelques échanges selon l’écart » : sa fréquence se mesure à E1 ; un point de Vivacité ne doit pas valoir plus qu'un point d'une autre statistique (VIV-1).
- EN-4 « Six : quatre techniques, une super, une ultime » : KT-1 tient ; à mesurer à E1, revenir vers lui avec les chiffres si l'écran est trop chargé ou le combat trop facile.
- EN-5 « Achetés chez Mara, dépensés quand on s’en sert, le premier sac offert ».
- EN-6 « Maître Corvin, avec les autres compétences ».
- EN-7 « Comme ton duel partout, 20 à 25 » (contre la recommandation, qui montait de 10 à 25 selon l'étape) : **20 à 25 échanges à chaque combat**, soit environ 10 minutes à son rythme (27 s par échange), et environ une heure pour les six combats du tournoi. Remplace les durées de DB5 et de SL1-2.
- EN-8 « Le duel d’abord, puis l’équipe et ses boss sur une fiche à part ».
- EN-9 « Le nouveau par une adresse à part, puis il remplace l’ancien d’un coup ».

**Ce que EN-2 et EN-7 demandent ensemble** : 20 à 25 échanges avec une vie de ×1,2 à ×1,5 seulement ; la longueur se règle donc sur les dégâts des deux côtés, jamais sur la vie des rivaux.

## 8. Le lot E1, fait (Passe TM26)
`src/combat/tactique/` : `rules.ts` (le moteur, partagé avec la maquette), `data.ts` (actions, habitudes), `match.ts` (`tactiqueBoutOf`, `tactiqueStart` : le combat du jour depuis une partie), `players.ts`. Aucune page ne le lit.
- **Pour E2** : `tactiqueBoutOf(st)` rend `null` contre un adversaire sans habitudes (Orla, Cassius, Ilse, Tobin, la ville) ; la page doit alors garder le combat actuel. L'action de la Vivacité est une place marquée `swift` : à montrer. La vie est au dixième : l'afficher arrondie, jamais 0 tant que le combattant est debout. Les noms des actions viennent des tables du jeu.
- **Pour E3** : 28 compétences, les effets de l'équipement, les états, les objets possédés, quatre rivaux, la ville, les plans de rechange ; le Rempart à renforcer.
- **Pour E5** : la course (`TACTIQUE.race`) est calée sur le kit de départ et un adversaire observé une fois ; un joueur qui calcule loin gagne presque toujours.
