# Journal de bord — archive : passes VX1 à VX3 (2026-12-07)

> Déplacée mot pour mot de `JOURNAL.md` le 2026-12-08 (Passe VX14) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe VX1 — L'étude du dépôt glsl-studies pour les effets et le rendu (2026-12-07)

### La demande
- L'opérateur : « tu peux profiter pour etudier ce repo https://github.com/gokayfem/glsl-studies qui pourra nous aider a ameliorer nos vfx de competences par exemple et notre design de maniere generrale ». Étude seule : aucun fichier de `src/` ne change.

### Lu et fait — [OK]
- Le dépôt au commit `1191447`, en lecture seule, hors du projet, **aucun de ses programmes exécuté** : licence **MIT** (© 2026 Gökay Aydoğan), aides tierces MIT / CC0, aucune licence restrictive trouvée ; 547 études GLSL autonomes, des scènes complètes tracées par rayons : rien ne se colle tel quel.
- Côté jeu : le moteur d'effets, ses recettes et palettes, les cinématiques, `PostFX.ts`, `ShaderChunks.ts`, `GroundShaders.ts` ; du journal : l'en-tête, les passes OV3 / OV4, « À reprendre » et les principes sur le rendu (pas les passes RT1 à SK5 en entier).
- Le rapport : `briefs/etude-glsl-studies.md` (pistes classées, une fiche de cinq cartes proposée, **non publiée** : à publier après sa relecture).

### Trouvé : de nuit, la discipline de palette efface les couleurs froides des effets — [?] à décider
- `PostFX` réduit l'écart rouge / vert hors de l'ambre (`palette` 0,85 la nuit, 0 le jour) : cela s'applique aux effets du duel, que l'exception de la Passe FX4 devait garder dans leurs couleurs.
- Observé (captures de l'arène de nuit, `palette` 0,85 contre 0) : le Tourbillon, vert turquoise, sort blanc crème ; les bleus de la Taille éclair, de la Fente et de la Fente de la Lame-Vive virent à la pervenche. Image : `screenshots/calibration/known-issues/vx1-couleurs-effets-nuit.jpg`.
- Calculé (sans lueur ni mélange) : la saturation qui reste au bord, vent 44 %, soin 52 %, nature 68 %, poison et éclair 69 %, glace 79 % ; or, feu, sang, sacré, terre inchangés. Les palettes soin, poison, nature, arcane et ombre ne servent à aucune recette.
- Rien n'est corrigé : un écart entre une décision et le rendu est à l'opérateur (carte 1 de la fiche proposée). Mettre `palette` à 0 change aussi le décor : ce n'est pas le correctif.

### [KO → corrigé] Une capture sans son effet
- La première prise d'une page (`HOLD=1`) n'avait aucun effet : probablement `engine.settle()`, au premier `present`, qui efface ce qui vient d'être joué. Une prise à blanc d'abord.

### Restes
- L'archivage du journal (passes gardées ≈ 78 Ko, au-delà des 60 Ko, déjà avant cette passe) est laissé à la passe suivante : la branche `claude/sk6-souffle`, en cours, écrit dans le même fichier.

### Pensée
- Une exception d'art décidée « on garde la couleur » se vérifie sur l'image finale, après l'étalonnage, pas sur la palette de la recette.

## Passe SK6 — Le souffle : des charges qui reviennent une à une, pour toutes (2026-12-07)

**Décisions** (la fiche SK5, mot pour mot, aucune note) : NK-20 « Des charges qui reviennent une à une, ×1,3, pour toutes (décision A3 : remplace SF-1 et SF-2, la course recalée) » (**A3**), NK-21 « Raccourcir les durées pour que rien ne couvre plus de 60 % du duel (valeurs mesurées à la construction) », NK-22 « Garder 15 s, comme mesuré ». Le détail et les tables : `briefs/combat-auto.md` § 49.

**Construit** (jeu par défaut, anglais et français) :
- [OK] La réserve d'usages qui reviennent un à un (`AUTO_BRUTE.regen = 1,3`) pour toutes les compétences de tous les combattants ; l'ancienne règle devient l'interrupteur de laboratoire `regen = 0`.
- [OK] La rejouée de l'arène, la barre, les pages des compétences, le guide, la première leçon, l'entraînement et la table française.
- [OK] Maléfice et Toucher engourdissant à 12 s, à la force adoptée ; Poudre inchangée ; Garde d'épines à 15 s.
- [OK] La course recalée (PB-3) : tableau ×1,623, finale ×2,281, facteurs de poule vessa 1,047 / tobin 1,182 / cassius 1,039 / orla 0,824 / ilse 0,808 / marek 0,723 / rhosk 1,112.

**Mesures** (200 parties tenues à part) : titres planificateur 25 %, référence 21 %, curieux 47 % ; durées du planificateur 81 / 180 / 210 s ; les trois sorts pèsent 56 / 55 / 54 % d'un duel du jour 10.

**Tests** : 995 verts, `npm run typecheck`, `npm run build` et `npm run art:validate` sans erreur. Nouveau : `tests/souffle-stock.test.mjs`. Ce qui a changé de nombres : `new-skills-sk5`, `souffle-main` (l'ancienne règle sous l'interrupteur), `brute-lot2` (l'oracle des usages restants), `cinematics` (moments relus, Orla 14), `tutorial` (la phrase du guide), `v2-coherence` (graine 42 pour l'attaque contre l'équipement), `v2-injury` (blessures et victoires des joueurs du laboratoire), `v2-rivals` (graines du signe de Rhosk).

**Preuves dans le navigateur** (serveur de développement, Chrome muet) : `auto-arena-proof`, `gauge-proof`, `tutorial-proof` (anglais ; français avec le mouvement réduit du jeu ; mouvement réduit du système), `prep-proof` (français), `challenge-flow challenge win`, `play-flow win 9`, `pad-proof`, `modes-proof` (anglais et français), `catalogue-sizes` (page des compétences et fiches, anglais et français) : tout passe, aucune erreur de page. Sur la page de l'arène, une compétence vide dit « 0 usage sur 2 » et décompte « 13 s ».

**Écarts consignés, non résolus** :
- La poule dure 1 min 21 contre « environ 2min » (SL1-2, A3) ; elle était à 1 min 42.
- À 12 s et à force égale, le Maléfice et le Toucher engourdissant répondent peu au test « chaque adversaire a ses réponses » (§ 49.3).
- Les protections (Rempart, Peau de fer) pèsent 74 à 77 % d'un duel quand on les relance dès qu'elles sont prêtes ; NK-21 portait sur les sorts.
- Le joueur appliqué du laboratoire gagne 57 % de ses combats (34 % avant) et passe la poule 96 fois sur 100 (62 avant) : la course n'est calée que sur le planificateur.

**Ce qui a échoué et pourquoi** :
- [KO, corrigé avant fusion] J'avais monté la force du Maléfice (×3) et du Toucher (×2) pour qu'ils tiennent au test. La carte approuvée disait « la force reste celle que tu as adoptée » : c'était hors de l'accord. Revenu à la force adoptée ; la question de la force est à lui poser.
- Les compétences fabriquées à la main des tests reprenaient `regen` de la compétence du catalogue : leurs effets revenaient en cours de test. `regen: 0` dans la fabrique.

**Pensée** : le libellé d'une option ne suffit pas à dire ce qui est approuvé ; il faut relire la carte entière (son contexte et sa recommandation) avant de construire des nombres « mesurés à la construction ».

## Passe VX2 — La fiche des effets de combat publiée (2026-12-07)

### Fait — [OK]
- La fiche proposée à la Passe VX1, publiée en privé à la demande « Publier la fiche » : https://claude.ai/artifact/K5vCE9hjWDMQpGkJcjD6gX (« Les effets de combat », source `briefs/fiche-etude-glsl.html`, captures dans `briefs/fiche-etude-glsl/`). Cinq cartes, VX-1 à VX-5, avec nos captures et des aperçus de glsl-studies (MIT, la licence jointe à la page ; ils ne sont pas dans le dépôt). Aucune décision A3. Sa base `decisions` est vide à la publication.
- `main` portait SK6 entre-temps : ni les effets, ni l'étalonnage, ni le son ne changent, la fiche reste juste.
- Journal : OV3 à PV5 archivées mot pour mot dans `journal/128-passes-OV3-PV5.md` (l'archivage reporté à la Passe VX1), le déplacement prouvé à l'octet.

### Reste
- Attendre que la fiche soit remplie, la relire (`decisions`), consigner mot pour mot avant toute construction.

## Passe SK7 — Après le souffle : ses trois réponses (2026-12-07)

**Ses réponses** (fiche https://claude.ai/artifact/QyLe5ba79jtPoQ6CFKUFXF, mot pour mot, aucune note) : NK-23 « Monter la force : Maléfice −75 %, Toucher 60 % » (à la recommandation), NK-24 « Garder 1 min 21 » (contre la recommandation), NK-25 « Les laisser, je juge à mon essai » (à la recommandation).

- [OK] NK-23 construit : le Maléfice ×3 la force de l'état (Attaque −75 %), le Toucher engourdissant ×2 (60 % d'actions figées), 12 s chacun ; 78 / 60 / 54 et 76 / 56 / 49 au test « chaque adversaire a ses réponses ». La course n'est pas recalée : les joueurs du laboratoire ne portent pas ces sorts (60 parties aux mêmes empreintes, Passe SK6).
- NK-24 : la poule reste à 1 min 21. La carte nommait sa décision SL1-2 (« la poule environ 2min ») ; l'écart est désormais accepté par lui, rien ne change dans le jeu.
- NK-25 : le Rempart et la Peau de fer ne changent pas ; à juger à son essai.

**Validation** : 995 tests, `npm run typecheck`, `npm run build`, `npm run art:validate`. La description des deux sorts n'a pas été revue à l'écran : ses nombres viennent des données du duel (`skillFigures`, tenus par `tests/new-skills-sk5.test.mjs`).

## Passe VX3 — Apprendre à fabriquer les effets : la méthode, et un effet à nous (2026-12-07)

Sa demande, mot pour mot : « il ne suffit pas de recopier mais apprendre comment le repo fait pour creer ces vfx aussi detaillle afin de pouvoir recreer notre propre visuel via un skill plus tard ».

### Fait — [OK]
- Lus en entier ou par pans : leurs règles de fabrication, une rafale de taillades (sans marche de rayon), une entaille façon dessin animé, la coque du bouclier à hexagones, une boule de feu volumétrique.
- La méthode écrite : `art-lab/vfx/README.md` (le temps, huit couches, la composition, les volumes, les contrôles, les défauts à rejeter, le passage au jeu, la marche à suivre). Elle est la base d'un skill **à créer plus tard** : le skill n'existe pas.
- Éprouvée sur un effet écrit de zéro, « Couperet d'ambre » (`art-lab/vfx/couperet.mjs`), avec son banc (`art-lab/vfx/lab.html`) et son outil (`tools/vfx-lab.mjs`) : planche couche par couche, douze instants, gris et gros plan, puis posé dans l'arène du jeu de nuit et à midi **sans rien changer au jeu** (la page importe le module et ajoute son quad à la scène, avec `maskSafeBlending`), et un film.
- Bornes sur 41 instants : noir pur 0,00 %, blanc au plus 2,1 %.
- `src/` inchangé ; aucune compétence ne porte l'effet.

### Ce que la fabrication a montré
- Le premier rendu avait huit défauts, tous nommés et corrigés (tableau du § 7 de la méthode) : l'onde « élastique », les étincelles « allumettes », la fumée « cailloux empilés » (des positions au hasard : les grandes formes se posent à la main), les anneaux concentriques d'une lueur, la boule molle de la pointe, la lame de lumière en rayure, la fin délavée, la flaque en zigzag au sol.
- L'ambre et l'ivoire traversent l'étalonnage de nuit sans perte visible.
- L'avertissement de compilation `X3595` vu à l'ouverture de l'arène vient du démarrage du jeu, avant l'effet d'essai (sonde) ; non traité.

### Pas fait — [?]
- Le sol reste la couche la plus faible (la poussière se lit comme des gravats, les fissures comme une traînée orange).
- Coût GPU non mesuré ; pas de lumière sur l'arène, pas de secousse, pas de son ; jugé sur un duel figé. Les volumes ne sont pas essayés.
- Pas encore vu par le responsable.

**Pensée** : le détail est une pile de couches simples jugées une à une, pas un shader plus long. La planche « couche par couche » est ce qui permet de le refaire.

