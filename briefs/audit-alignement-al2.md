# Audit d'alignement (Passe AL2, 22/12/2026)

Demande de l'opérateur, mot pour mot : « Profitions pour une analyse poussee afin de nous assurer que le projet est a present bien aligne ». Base : `main` = `2e0f8f3` (lot L5). Aucun code du jeu changé. Ce rapport ne tranche rien : les choix restent à l'opérateur.

## Verdict

Le code est sain et ce qui est construit marche. **Le projet n'est pas encore aligné sur les décisions** : dix réponses écrites de l'opérateur ne sont appliquées ni dans le jeu ni dans les contrats, une partie du lot L4 n'a pas été faite, et le combat est réglé pour un joueur qui ne pare ni n'esquive.

## A. Décidé, absent du jeu

| Décision | Ce qu'il a répondu | Ce que fait le jeu | Preuve |
|---|---|---|---|
| ET-1 (CC16) | « A · 20 s (poison, saignement, malédiction, paralysie) et 15 s (brûlure, cécité) » | 10, 10, 8, 8, 6 et 6 s | `AUTO_RULES.states`, `src/combat/auto.ts:225` |
| ET-2 (CC16) | « A · Même présence qu’aujourd’hui, par des poses rares et longues » | 12, 12, 40, 40, 8 et 15 % (les chances d'avant) | `STATE_WEAPON_FAMILIES`, `src/combat/autoData.ts:260` |
| ET-3 (CC16) | « A · 15 s au moins pour les sorts, force recalée à la construction » | Poudre 12 s, Maléfice 14 s, Toucher 12 s | `AUTO_SKILL_STATES`, `src/combat/autoData.ts:361` |
| BL-1, BL-3 (CC16) | « A · La retirer : plus aucune blessure du joueur » ; « A · Les retirer » | la blessure (−20 % de vie par niveau), le repos, la pommade et les soins sont là | `src/simulation/v2gear.ts:26`, `v2town.ts:363` |
| PQ-12 (CC9) | « Oui : ces profils comme point de départ » | les rivaux ne paient aucune réaction : le tirage de fond seul | la politique de réaction ne vaut que pour Ren, `auto.ts:466` |
| L3-9 (CC14) | « Reporter au lot L4 » (les armes) | rien au lot L4 : la rapière de torpeur est toujours à 30 pièces, le sabre à 50 | `src/simulation/gear.ts:74`, `:81` |
| AU-06 (AU2) | « Corriger les deux (graine tirée et montrée ; la version 2 gardée, le défaut dit) » | **chaque « Nouvelle partie » a la graine 1842** : mêmes rumeurs, mêmes événements, mêmes tirages | `src/ui/title.ts:156` sans graine, `src/ui/play.ts:72` |
| AU-05, AU-12 (AU2, A3) | « La sortir de cette version : amender les contrats (A3)… » ; « L’écrire maintenant (A3)… » | les trois contrats disent encore la phase d'équipe, et Blender comme source | `contracts/` |

**Comment ET-1 à ET-3 se sont perdues.** La Passe CC17 les mettait dans la course du lot L4. La demande de L4 (CC22) ne parlait que de la Vivacité, de la tisane et de la course ; elles ne sont ni dans « Décidé, pas fait » ni dans le compte rendu de CC23. La course a donc été recalée sans elles, sans les armes et sans les réactions des rivaux.

BL-1 et BL-3 attendent seulement sa confirmation dans la conversation, parce que le contrat de gameplay cite la blessure (§ 2 et § 11).

## B. L'équilibre ne vise pas le joueur réel

La course (PB-3, « Caler sur le joueur moyen ») vise 50 % de victoires en demi-finale et en finale. Elle est calée sur un joueur qui n'appuie jamais sur la garde ni sur l'esquive. Mesuré sur 100 parties (graines 101 à 200, ± 4 à 5 points), titres :

| Joueur du laboratoire | sans réaction | réactions tardives | réactions à l'heure |
|---|---|---|---|
| planificateur | 26 % | 47 % | 68 % |
| référence | 33 % | 56 % | 79 % |
| curieux | 23 % | 31 % | 68 % |

Le planificateur à l'heure gagne 72 % de ses demi-finales et 94 % de ses finales. Ces mains sont des modèles, pas l'opérateur. L'écart était annoncé en CC12 et renvoyé à L4 ; il n'y a pas été traité.

## C. Textes faux dans le jeu

- **Le nombre de coups d'une arme** : le guide (« une arme, qui fixe le nombre de coups de votre attaque simple ») et la page d'équipement (« attaque simple : 3 coups de 47 % de sa puissance » pour le sabre) disent le contraire de RC-1, où seule la Vivacité donne les coups de plus. PQ-8 demandait déjà le retrait de cette ligne. Anglais et français : `ui.wares.blows`, `tut.ch.prepare.body`.

## D. Outils de preuve et documents

- **Quatre outils périmés, aucun défaut du jeu trouvé derrière** : `interfaces2-proof` cherche un texte disparu et s'arrête à mi-parcours ; `challenge-flow` attend « with these four » et sa graine 1 perd ; `training-flow` attend 10 leçons (il y en a 12) ; `auto-arena-proof` date d'avant les six places. `play-flow lose` : les graines 2 et 7 gagnent, aucune graine perdante n'a été cherchée.
- **Le rideau noir** : `curtain-proof` échoue de peu (dernière image lue entre 0,99898 et 1, l'outil veut trois images à 0,999), et une image à 0,92 a été lue sous charge. Hypothèse : la page part 380 ms après la pose du rideau, le fondu de 350 ms ne commence que deux images plus tard. À peine visible.
- **`AGENTS.md`** : 409 Ko, chargé en entier dans chaque séance ; AU-09 (l'alléger) est décidé, pas fait. **`JOURNAL.md`** : 355 Ko pour une règle d'archivage à 60 Ko.

## E. Ce qui est aligné, vérifié ici

- `main`, `origin/main` et le dossier principal au même commit ; aucune branche en attente ; les trois anciennes copies de travail sont propres et déjà dans `main`.
- `typecheck`, `build`, `art:validate` : 0 erreur. Tests : 1 194 sur 1 195 dans la copie de travail ; le fichier manquant (`arena-day`, qui demande un `node_modules` local) passe 4 sur 4 dans le dossier principal, soit les 1 198.
- Le § 6.1 du contrat projet correspond au duel construit (points, main, garde, parade, esquive, critique).
- Dans le navigateur, sans erreur : réactions, main seule, premier combat gagné, cartes, deux quêtes, festival, rivalités, guet, sabotage, voleur pris, sorties, manette factice, équipement. Les défis gagné et perdu vont au bout (seul le texte attendu par l'outil est faux).

**Non couvert** : une vraie manette, le tactile, l'écoute, le rendu en mouvement, l'ouverture et la page d'accueil dans un vrai navigateur, le GPU.

## Ordre proposé

1. **Lot de rattrapage** : ET-1 à ET-3, les réactions des rivaux (PQ-12), les armes (L3-9), BL-1 et BL-3 s'il confirme, puis la course recalée **une fois**, avec le joueur visé qu'il choisit.
2. **Petites corrections** : la graine tirée (AU-06), les deux textes, les quatre outils, le rideau.
3. **Contrats** (AU-05, AU-12) et allègement d'`AGENTS.md` et du journal.
4. **Son essai et la réception (L6)**, après 1 et 2 : jouer avant, c'est juger un équilibre qui va changer.
