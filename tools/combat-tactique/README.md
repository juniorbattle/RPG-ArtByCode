# Le petit modèle du combat tactique (Passes TM4 et TM5)
Node seul, rien dans `src/` ne le lit, nombres inventés. Il compare des règles, il ne règle pas le jeu. Résultats et limites : `briefs/combat-tactique.md` § 4.
- `modele.mjs` : les règles (`R`), les actions (`A`, `F`), les combattants, `fight` / `advance` / `options` / `apply` / `play`, les joueurs simulés (`POL`, `thinker`).
- `SET="wait=1,feint=1,feintCost=1" node tools/combat-tactique/duel.mjs 60 1.3 1.45 lecteur,reflechi` : combats par rival, vie et dégâts adverses, façons de jouer.
- `SET="tagIn=0.6" ONLY="relais + appel" node tools/combat-tactique/equipe.mjs 16 3c3 0.5 1.4` : les combats d'équipe (`OFF=100` change les graines).
- `SET` : `wait` attendre, `feint` changer d'avis quand l'adversaire se garde, `feintCost` son prix, `tagIn` l'équipier qui entre en frappant (part de sa préparation).

# La maquette jouable (Passes TM7 à TM17)
La page `/combat-tactique.html` (serveur de développement), à part du jeu et de son build ; ses sources : `maquettes/combat-tactique/` (les règles et les joueurs simulés sont ceux du jeu, `src/combat/tactique/`, depuis la Passe TM26 ; `data.ts` ses mots, ses héros et ses essais ;
 `stage.ts` l'arène, `view.ts` ce qui se joue entre deux arrêts, `hud.ts`, `input.ts`, `texts.ts`, `main.ts`). Elle lit `src/` et n'y change rien.
Adresse : `essai=duel|equipe|boss`, `reperage=0|1|2`, `graine=<n>`, `calme=1`, `son=0`. Types : `npx tsc -p maquettes/combat-tactique`. Tests : `tests/tactical-mockup.test.mjs`.
- `node tools/combat-tactique/maquette.mjs --trials=duel --bots=repond,reflechi --games=40 --scout=1 [--moves] [--set=TRIALS.duel.dmg=6,RULES.link=0.25]` : les joueurs simulés sur ces règles ; `--load="ren:k_sunder+t4+q_remedy;ilse:m_aegis"` change ce que les héros emportent (Passe TM16 ; le joueur `soigne` se soigne dès qu'il peut).
- `node tools/combat-tactique/page.mjs play <dossier> duel|equipe|boss keys|pad [graine] [repérage]` : un combat entier dans un navigateur, vraies touches ou fausse manette
  (`W`, `H`, `CALME=1`, `BASE_URL`). Ne pas modifier les sources pendant ce temps : la page se recharge.
- `page.mjs shots <dossier> "<adresse>" "nom|js"` : des images ; `x('attaque','garde')` plusieurs actions, `one('garde')` une seule, `hero(1)` un autre héros, `auto(3)` trois échanges, `step(1.2)` le temps.
- `node tools/combat-tactique/publish-page.mjs <dossier>` : la page à publier ; `bundle-check.mjs <dossier>` : la même jouée depuis ses seuls fichiers.

# Le combat tactique dans le jeu (lot E1, Passe TM26)
`src/combat/tactique/`, nourri par de vraies parties du laboratoire. Tests : `tests/tactique-e1.test.mjs`.
- `node tools/combat-tactique/jeu.mjs capture --seeds=1..40 [--bank=<fichier>]` : l'état avant chaque combat du joueur.
- `jeu.mjs fights [--stages=0,1,2] [--foes=vessa,rhosk,marek] [--players=martele,garde,flou,reflechi] [--games=60] [--scout=0|1|2|jeu] [--kit=k_sunder+t4] [--level=2] [--more=viv:3] [--bag=none] [--set=RULES.swift.per=0.03]` : victoires, échanges, ruptures, vie gardée.
- `jeu.mjs fit --steps=6 --games=100 [--from=<course>] [--out=<course>]` : la course de chaque adversaire (ses coups, ceux de Ren) pour tant de victoires en tant d'échanges.
