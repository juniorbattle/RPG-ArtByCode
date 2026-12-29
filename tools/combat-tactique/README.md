# Le petit modèle du combat tactique (Passes TM4 et TM5)
Node seul, rien dans `src/` ne le lit, nombres inventés. Il compare des règles, il ne règle pas le jeu. Résultats et limites : `briefs/combat-tactique.md` § 4.
- `modele.mjs` : les règles (`R`), les actions (`A`, `F`), les combattants, `fight` / `advance` / `options` / `apply` / `play`, les joueurs simulés (`POL`, `thinker`).
- `SET="wait=1,feint=1,feintCost=1" node tools/combat-tactique/duel.mjs 60 1.3 1.45 lecteur,reflechi` : combats par rival, vie et dégâts adverses, façons de jouer.
- `SET="tagIn=0.6" ONLY="relais + appel" node tools/combat-tactique/equipe.mjs 16 3c3 0.5 1.4` : les combats d'équipe (`OFF=100` change les graines).
- `SET` : `wait` attendre, `feint` changer d'avis quand l'adversaire se garde, `feintCost` son prix, `tagIn` l'équipier qui entre en frappant (part de sa préparation).
