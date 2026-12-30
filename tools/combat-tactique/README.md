# Le petit modèle du combat tactique (Passes TM4 et TM5)
Node seul, rien dans `src/` ne le lit, nombres inventés. Il compare des règles, il ne règle pas le jeu. Résultats et limites : `briefs/combat-tactique.md` § 4.
- `modele.mjs` : les règles (`R`), les actions (`A`, `F`), les combattants, `fight` / `advance` / `options` / `apply` / `play`, les joueurs simulés (`POL`, `thinker`).
- `SET="wait=1,feint=1,feintCost=1" node tools/combat-tactique/duel.mjs 60 1.3 1.45 lecteur,reflechi` : combats par rival, vie et dégâts adverses, façons de jouer.
- `SET="tagIn=0.6" ONLY="relais + appel" node tools/combat-tactique/equipe.mjs 16 3c3 0.5 1.4` : les combats d'équipe (`OFF=100` change les graines).
- `SET` : `wait` attendre, `feint` changer d'avis quand l'adversaire se garde, `feintCost` son prix, `tagIn` l'équipier qui entre en frappant (part de sa préparation).

# La maquette jouable (Passe TM7)
La page `/combat-tactique.html` (serveur de développement), à part du jeu et de son build ; ses sources : `maquettes/combat-tactique/` (`rules.ts` et `data.ts` les règles, pures ;
`bots.ts` les joueurs simulés ; `stage.ts` l'arène, `view.ts` ce qui se joue entre deux arrêts, `hud.ts`, `input.ts`, `texts.ts`, `main.ts`). Elle lit `src/` et n'y change rien.
Adresse : `essai=duel|equipe`, `reperage=0|1|2`, `graine=<n>`, `calme=1`, `son=0`. Types : `npx tsc -p maquettes/combat-tactique`. Tests : `tests/tactical-mockup.test.mjs`.
- `node tools/combat-tactique/maquette.mjs --trials=duel --bots=lecteur,martele --games=40 --scout=1` : les joueurs simulés sur les règles de la maquette.
- `node tools/combat-tactique/page.mjs play <dossier> duel|equipe keys|pad [graine] [repérage]` : un combat entier dans un navigateur, vraies touches ou fausse manette
  (`W`, `H`, `CALME=1`, `BASE_URL`) ; `page.mjs shots <dossier> "<adresse>" "nom|js"` : des images.
- `node tools/combat-tactique/publish-page.mjs <dossier>` : la page à publier ; `bundle-check.mjs <dossier>` : la même jouée depuis ses seuls fichiers.

# Les enchaînements (Passe TM8)
Les secondes règles de la page, celles qu'elle ouvre : `chain.ts`, `chain-bots.ts`, `chain-hud.ts` (`regles=ligne` : le premier essai). Tests : `tests/tactical-chain.test.mjs`.
- `maquette.mjs --regles=enchainements [--set=TUNE.duel.hp=2.2,CHAIN.link=1.25]` : leurs joueurs simulés ; `page.mjs play` joue ces règles, `REGLES=ligne` les premières.
- `page.mjs shots <dossier> "essai=duel" "nom|x('attaque','garde')"` : un échange ; `one('attaque')` : la 1re action seule.
