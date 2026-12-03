# Journal de bord — archive : passe EN1 (2026-11-29)

> Déplacée mot pour mot de `JOURNAL.md` le 2026-12-03 (Passe RT2) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe EN1 — Le combat d'entraînement guidé, avant le tournoi (2026-11-29)

### La demande — mot pour mot
- L'opérateur : « Excellent je pense qu'il serait interessant t'integrer un combat entrainement tutorial au debut du jeu avant de commencer le tournoi ou defi contre quelqu'un ».
- Avant : un nouveau jeu s'ouvrait sur la visite de six bandes, le guide (H) et les conseils ; le tutoriel du duel (neuf leçons figées sur la relecture, `src/ui/duelTutorial.ts`) ne se jouait qu'au premier vrai combat du tournoi (jour 2) ou au premier défi. Rien ne laissait essayer un duel sans enjeu.
- Sa fiche courte https://claude.ai/artifact/LByUYWzPcTk4Rf8kV23vAf (`briefs/fiche-entrainement.html`, EN-1 à EN-9, une recommandation par carte, la base vide au départ) **relue : neuf sur neuf à la recommandation, aucune note, aucune décision A3** : EN-1 « Maître Corvin lui-même », EN-2 « Réglé : une graine où tout arrive, perdable, sans suite », EN-3 « Aucun enjeu », EN-4 « Proposé à la fin de la visite, passable », EN-5 « Trois temps : la fiche et le plan, le duel seul, une manche à la main », EN-6 « S’ajoutent : vues à l’entraînement, plus redites au vrai combat », EN-7 « À volonté chez Corvin, sans créneau », EN-8 « Une ligne sur la fiche et le conseil de la veille », EN-9 « L’entraînement dit tout, toujours ».
- **Lecture d'EN-6, confirmée par l'opérateur le 29/11 (« Oui, ainsi »)** : le texte de la carte disait « ce que l'entraînement a déjà dit est marqué vu : après l'entraînement, le premier vrai combat se joue sans interruption ; sans entraînement il enseigne comme aujourd'hui » ; l'intitulé de l'option, mal écrit, peut se lire « redites au vrai combat ». Construit selon le texte de la carte (ce que l'entraînement a dit n'est plus redit au vrai combat ; ce qu'il n'a pas atteint, ou qu'un joueur a passé avec Échap, l'est). (Si l'opérateur voulait un jour la redite : un seul indicateur à changer, `mark` dans `DuelCoach.next`.)

### Construit — [OK], dans le jeu par défaut, anglais et français, clavier et manette
- `src/ui/trainingBout.ts` (nouveau, pur) : l'adversaire (`TRAIN_FOE` = maître Corvin sur son gabarit de ville approuvé, épée, aucune image neuve ; ses cinq nombres sont ceux de Ren × 1,2, `TRAIN_MIRROR`, ses arme et kit les siens), le choix de la graine (`pickTrainingSeed` : sur 200 graines à soi, la première où les dix leçons du duel seul arrivent ; l'oracle du script `lessonsInScript`, repris de celui des tests de la Passe LC5), la graine de la manche à la main (`handSeed`), le kit de la fiche gardé pour l'onglet (`keepTrainKit`, `trainingState` : une copie, jamais la sauvegarde).
- **Trois temps, chacun passable** (EN-5) : (1) `TownUi.openTraining` : la fiche de match du combat contre maître Corvin, cinq bandes sur sa table, ses quatre places, son catalogue et son interrupteur de mode (`TRAIN_STEPS`, sur un fond plein `tu-solid` : voir le défaut plus bas), la page travaillant sur une **copie** de la partie (`advance` sur la copie : l'ordre, le plan, le mode réglés là ne valent que pour l'entraînement) ; (2) `?scene=arena&train=1` (`startTraining`, `src/ui/playArena.ts`) : le duel qui se joue seul sur les lices vides, au jour du créneau de la partie, le coach disant les dix leçons quoi que le navigateur ait vu (`CoachOptions.always`, EN-9) ; (3) `train=2` : « Maintenant à la main », un combat en mode manuel, la première leçon et la manuelle seules (`CoachOptions.only`).
- **Proposé** à la fin de la visite, quel que soit son sort (Échap la quitte aussi) : une bande, Entrée s'entraîner, Échap plus tard (`offerTraining`, EN-4) ; **à volonté** dans le dialogue de maître Corvin aux lices : une ligne « Train on the lists », sans créneau, jamais une action du jeu (EN-7) ; **rappelé** par une ligne sur la fiche de match du premier combat et d'un défi, et par le conseil de la veille du jour 2, tant que l'entraînement n'est pas fait et qu'aucun combat n'est joué (EN-8) ; le guide (« Préparer un combat ») dit où il est.
- **Aucun enjeu, rien dans l'empreinte** (EN-3) : aucune action n'est appliquée, ni santé, blessure, vigueur, carte, pièce, créneau, ligne du tournoi, du journal ou du carnet ; la seule trace est `V2State.$trained`, une clé « $ » écrite à la fin du premier temps (hors empreinte : `hash` identique avant et après tout l'entraînement, prouvé), absente d'une sauvegarde d'avant, qui n'est jamais bloquée.
- `noteLines(note, name)` : maître Corvin se nomme lui-même sur ses lignes de carnet du résultat (une défi avec lui reste « son champion » dans la partie).
- Tests : `tests/training.test.mjs` (11) ; `tests/tutorial.test.mjs` (la visite suivie de l'offre) ; `tools/training-flow.mjs` (offer, later, corvin, pad, old) ; `tools/training-lab.mjs` ; `tools/tutorial-proof.mjs` et `tools/default-proof.mjs` réparés (l'offre après la visite).

### Mesures — [OK]
- `tools/training-lab.mjs`, cinq parties : Ren au plan contre maître Corvin à ses nombres × 1,2 gagne 46 à 58 % des combats, en 110 s environ ; **le choix de la graine atteint les dix leçons sur dix dans chaque partie** (16 à 31 graines sur 120 les atteignent toutes ; « une faille », la plus rare, 12 à 32 sur 120). Avec un Ren 1,5 fois plus fort il gagne 92 à 100 % : c'est un combat de l'élève, jamais un mannequin ni un combat sans risque de perte au début.
- Navigateur (`tools/training-flow.mjs offer 9`, avec `tutorial=1`) : l'offre, les cinq bandes, le mode changé sur la fiche (la partie intacte, empreinte inchangée), la porte, les dix leçons dites, le résultat (« rien en jeu »), les dix leçons marquées vues, la manche à la main (deux leçons), le retour à la ville : même empreinte qu'avant, pas de visite rejouée ; en anglais, en français avec le mouvement réduit du jeu, avec `MOTION=reduce` du système (ignoré), à la manette (A / B, les caps de la manette), à 568 × 320 ; le **rideau noir** entièrement baissé avant chaque changement de page (opacité ≥ 0,9997 aux trois changements) ; `later` (rien de marqué, le rappel sur la fiche), `corvin` (sa ligne, la fiche, Échap deux fois), `old` (une partie sans marque joue).
- `npm test`, typecheck, build, `art:validate` : voir la fusion plus bas.

### Défauts trouvés en chemin, corrigés — [KO → OK]
- **Les bandes se mêlaient au texte de la fiche** (le retour de l'opérateur, capture à l'appui : « les informations ne sont elles pas entremêlées ? ») : la bande de la visite est un voile en dégradé, lisible sur la ville, pas sur une page qui a son texte. Une bande sur une page a un fond plein et un filet (`tu-solid`, option de `runTour`) ; la visite sur la ville garde son voile.
- Maître Corvin était nommé « son champion » dans la HUD et le résultat de l'entraînement (le nom d'un combat avec lui sur le sable, `masterOf`) : il se nomme lui-même.
- La majuscule d'un nom en tête de phrase en français (« maître Corvin vous affronte » → « Maître Corvin ») : `{corvin|cap}` dans les textes français ; l'anglais, dont le nom en a déjà une, ne l'utilise pas.
- Les tests de la visite attendaient qu'elle finisse sur « rien » : ils attendent l'offre et la laissent pour plus tard.

### Limites, non résolu — [?]
- Le combat d'entraînement n'a pas de sortie du duel avant sa fin (« Passer » mène au résultat) : l'écart A-19 de la Passe IA6 vaut ici aussi.
- Une partie d'avant, sans marque, n'est offerte l'entraînement que par maître Corvin et les rappels ; jamais proposée seule (la visite n'est pas rejouée).
- L'essai en jeu de l'opérateur, une vraie manette : à venir.

### Pensée
- **Un tutoriel qui ne touche pas au jeu se prouve par l'empreinte, pas par les actes** : une page qui ne fait aucune action et dont la trace est une clé « $ » se vérifie par l'égalité des empreintes avant et après, et par l'absence de toute action dans sa source.
- **Régler le hasard plutôt que le couvrir** : chercher une graine où tout arrive (déterministe, hors règles) vaut mieux qu'un script gagné d'avance ou un tirage qui peut taire la leçon la plus rare.
- **Un voile de visite n'est pas un fond de page** : un élément posé sur du texte a besoin d'un fond ; le dire d'un coup d'œil sur la capture de l'opérateur a coûté moins que de le deviner.

