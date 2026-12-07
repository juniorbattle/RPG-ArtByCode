# Journal de bord — archive : passes MA1 à DA3 (2026-12-04 → 2026-12-06)

> Déplacées mot pour mot de `JOURNAL.md` le 2026-12-07 (Passe SC4) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe MA1 — L'essai à la manette : rien ne part sans le dire, plus aucun appui ne passe un combat (2026-12-04)

### La demande
Séance annexe. Les mots de l'opérateur, tels quels, après son essai à la manette PlayStation : « globalement c'est interessant mais il y a des bugs.... deja lorsque nous interragissons avec les pnjs il y a des actions/evenements qui s'activent automatiquement sans meme confirmer , il y a clairement un probleme de panel UI et activaation d'event . pareil pour les combats la touche croix de la manettre fait skip le combat alors que ca devrait se faire avec start puis skip ou non ou plutot abandonner , ce sont les deux choses a corriger correctement »

### Les causes — [OK] reproduites au navigateur (fausse manette et clavier) avant correction
- **Parler prenait la quête** : `onTalk` appelait `offerQuest`. Un ✕ pour saluer Tam acceptait la sienne.
- **Un seul appui exécutait** une ligne d'un dialogue, de la liste [Q], d'un événement ou d'un vol pris sur le fait ; seule la vente demandait (IA-07), et la ligne qui avait le focus était souvent une ligne qui coûte.
- **Un panneau venu de lui-même** (réponse d'un événement, nouvelles, porte de l'arène, résultat) recevait aussitôt l'appui destiné à ce qu'il y avait avant.
- **Entrée tenue** : le navigateur répète le clic du bouton en focus ; E tenu reparlait.
- **✕ passait le combat** : dans le duel joué à l'écran, la touche d'esquive (✕) appelait directement `beginSkip`.
- **Non reproduit, couvert par prudence** : une manette virtuelle (Steam Input, DS4Windows) posée sur la vraie donnerait chaque appui deux fois.

### La correction — [OK]
- **Confirmer** (`src/ui/confirm.ts`) : tout demande, sauf `ONE_PRESS` (marcher, parler, porter, retirer, les quatre compétences et leur ordre, les conditions du plan, la façon de décider, une scène vue). Créneau, pièces, combat, vol, défi, travail, repos, entraînement, quête acceptée ou avancée, réponse à un événement, amende ou combat d'un vol pris, carte du vainqueur, achat, marchandage, forge, vente, avance : la question remplace les lignes, dit ce que oui fait (créneau, pièces, gain, risque d'être vu, échéance, sinon « on ne revient pas dessus »). « Oui » a le focus et reste sourd 0,4 s ; « Non », Échap ou ○ rendent la ligne.
- **La quête** : saluer la tient (`talk` avec `hold: true`) ; le dialogue dit son texte et ajoute la ligne « Accepter la quête », qui demande.
- **Les panneaux** (`src/input/press.ts`) : ceux qui viennent d'eux-mêmes ne prennent aucun appui pendant 0,4 s ; Entrée tenue sur un bouton ne compte qu'une fois ; le E tenu aussi ; un même bouton vu sur deux manettes à moins de 150 ms ne compte qu'une fois (`ownPresses`).
- **Le duel** : l'esquive ne fait plus que couper une cinématique (CI-7). Start / Options (la touche de pause) ouvre la pause : Reprendre, les quatre compétences en manuel (CM-10, un appui est pris aussi en pause), Passer le combat, Abandonner, Réglages (Échap, RG-2 ; △ à la manette). Passer (menu ou bouton de la barre, qui n'a plus de touche) et Abandonner demandent, « Non » en focus, avec la conséquence : passer joue la fin sans le joueur (en manuel l'ordinateur finit) ; abandonner est une défaite (CM-13, `leftOutcome`, sans note de maître Corvin). À l'entraînement l'abandon rend à la Cité sans rien écrire ; un combat revu rend au terrain ; la page de l'arène seule montre la défaite jusqu'à son redémarrage. Ferme le manque A-19. Espace sur la porte presse « Combattre » au lieu de lancer le duel derrière.
- Textes en anglais et en français, tutoriel, leçons du premier duel et guide accordés.
- Le jeu d'aujourd'hui (`v2=0`) n'a pas de confirmations.

### Preuves
- **[OK]** `tests/press-confirm.test.mjs`, 11 tests. **Contrôle négatif** : sur 2fba247 les 11 échouent (« a greeting took the quest », « one press did wait », « Cross skipped the bout »).
- **[OK]** `typecheck`, `build`, `art:validate` (0 erreur), `npm test` : 969 sur 969.
- **[OK]** Navigateur (Chrome muet, serveur de développement) : `pad-proof`, `modes-proof`, `training-flow` (offre, plus tard, Corvin, manette, ancienne sauvegarde), `auto-arena-proof`, `cards-flow` (clavier, plus tard, manette), `challenge-flow` (défi, riposte), `play-flow`, `prep-proof`, `remap-proof`, `tutorial-proof`, `hooks-proof`, `interfaces-proof` (lots 1, 2, 4 et 5), `small-screen` (568 × 320), `gear-proof`, `play-day`, `quest-flow` (cargaison, tricheurs, réponse, combat), `sabotage-flow`, `npc-duel-flow` (pris), `town-flow`, `rivals-flow`, `festival-flow`, `settings-proof`, `default-proof`, `curtain-proof` ; `ui-text` sur la pause et ses deux questions (anglais et français, 1280 × 720 et 568 × 320). Les échecs du premier passage venaient des outils (un seul appui, l'ancienne touche « L », un appui pendant le souffle d'un panneau), sauf les deux ci-dessous.

- **[KO → OK]** La série des preuves a trouvé un défaut de ce changement : le menu de pause, marqué en permanence `role="dialog"`, faisait croire au son (`src/audio/hooks.ts`) qu'un écran était toujours ouvert dans l'arène (un son d'ouverture au chargement, plus aucun ensuite). Le rôle n'est posé que pendant que la pause est affichée.

### Relevés — [?]
- « Passer » dans un combat de tournoi laisse l'ordinateur finir : à lire à côté de MS-2 (« les combats du tournoi à la main »). Construit comme demandé, à confirmer par l'opérateur.
- Les questions de la ville mettent le focus sur « Oui » (comme la vente), celles du duel sur « Non ». À retourner si l'opérateur le préfère.
- D'avant, non corrigé : le guide, au chapitre des événements, écrit `[J]` pour le journal, mais ce jeton dessine la touche d'attaque du duel (la même sur un clavier d'origine ; le mauvais bouton à la manette ou après remappage).
- D'avant, non corrigé : au sable, le nom « Nell Marrow's champion » tient sur deux lignes à 1280 × 720 (55 px pour 25) et `tools/npc-duel-flow.mjs … seize win` le compte en échec ; même résultat sur 2fba247 servi à part.
- Reste à vérifier à la vraie manette : Options ouvre la pause, ✕ ne passe rien, aucun appui double.

### Pensée
- Un appui n'a pas de destinataire : il va à ce qui a le focus au moment où il arrive. Tout panneau qui apparaît de lui-même doit donc se taire un instant, et rien qui coûte ne doit tenir à un seul appui.
- Une preuve qui presse une fois puis lit l'état valide l'ancien défaut : après ce changement il a fallu faire demander puis répondre dans une vingtaine d'outils.

## Passe MA2 — « Passer » reste dans les combats du tournoi (2026-12-04)

### La demande
La question laissée par la Passe MA1, posée à l'opérateur : « Garder « Passer » dans les combats du tournoi, où l'ordinateur finit alors à votre place ? » Sa réponse, telle quelle : « Oui, garder ».

### La décision — [OK]
- Rien ne change dans le jeu : « Passer », sur question, reste offert dans un combat du tournoi ; en manuel, l'ordinateur finit le combat à partir de ce moment.
- Elle se lit à côté de MS-2 (« les combats du tournoi à la main ») : le combat du tournoi se joue à la main, et le joueur peut le passer en le confirmant. Consigné aussi dans `AGENTS.md`.
- Non tranché : le focus des questions (« Oui » en ville, « Non » dans le duel). Pas d'essai à la vraie manette signalé.

## Passe DA1 — Deux défauts d'affichage relevés à la Passe MA1 : la touche du journal au guide, le nom au sable (2026-12-04)

### La demande
Séance annexe : vérifier puis corriger les deux défauts d'avant relevés à la Passe MA1, en français et en anglais.

### Reproduits d'abord — [OK]
- **Le guide, chapitre des événements** : « le journal [J] » dessinait la touche d'attaque du duel (`data-bind="attack"`). Sur un clavier d'origine la lettre est la même, d'où le défaut caché : à la manette le bouton **X**, et la touche du journal remappée sur U montrait encore **J** (quatre cas sur quatre, anglais et français, au navigateur).
- **Le nom au sable** (l'arène, duel contre le champion d'une passante) : à 1280 × 720, « Nell Marrow's champion » sur deux lignes (55 px pour une police de 25), en français « La championne de Nell Marrow » aussi (44 px pour 19,8) ; `tools/npc-duel-flow.mjs … seize win` le compte en échec dans les deux langues.
- **Plus large que dit** : la taille se choisissait au nombre de lettres (`long`, `xlong`), jamais à la mesure. À 1280 × 720 : un nom anglais (à 1 px) et quatre français ; à 1024 × 768 : neuf anglais et quatorze français.

### La correction — [OK]
- **Guide** : un jeton `[Journal]` (`src/ui/tutorial.ts`) pour la touche du journal, dans les deux tables ; il suit le remappage. À la manette il est masqué (`body.pm-pad kbd.kb`), comme les autres raccourcis que le menu atteint : la phrase se lit sans touche. `[J]`, `[K]`, `[L]` restent au duel, un test le tient pour les deux langues.
- **Nom** (`src/arena/AutoHud.ts`, `nameSize` / `fitName`) : mesuré sur sa carte, contre le chiffre de santé le plus large ; réduit juste assez pour une ligne, jamais sous 16 px (14 au téléphone) ; refait quand la largeur de la carte change et quand les polices sont là. Les deux cartes. Les tailles au nombre de lettres restent le point de départ.

### Preuves
- **[OK]** Guide au navigateur (Chrome muet, serveur sur 5431) : anglais et français, touches d'origine et journal sur U, puis fausse manette.
- **[OK]** Balayage des noms des quinze qui combattent pour la ville, en anglais et en français, onze fenêtres : à partir de 1280 × 720, un nom par ligne partout ; aucun débordement.
- **[OK]** `npc-duel-flow` après la correction : `seize win` (Nell Marrow, Maud Fairweather) et `caught win` (maître Corvin), anglais et français, tous contrôles passés ; `npm test` 971 sur 971 ; `npm run build` (typecheck compris) ; `art:validate` 0 erreur.
- **[?]** Sous 1280 de large, un nom que le plancher ne tient pas passe encore à la ligne : à 1241 × 700 un français (Maud Fairweather), à 1024 × 768 aucun en anglais et quatre en français (trois à 1 ou 10 px près, avec un chiffre de santé à quatre chiffres), davantage à 800 × 600 et au téléphone (jusqu'à quatre lignes à 568 × 320, comme avant). Mettre le chiffre de santé sous le nom les ferait presque tous tenir : un choix de mise en page, non fait.

### Relevé, non corrigé — [?]
- Sur la capture du duel à 1280 × 720 en français, la barre d'un combat laissé à l'ordinateur coupe « Comme l'automatique », « deux fois plus vite » et « le combat attend » au bord des boutons.

### Pensée
- **Une lettre juste sur le clavier d'origine peut être la mauvaise action** : un jeton nomme une action, pas une lettre.
- Une taille choisie au nombre de lettres ne dit rien de la largeur : la mesurer dans la page (déjà la leçon de PV5).

## Passe DA2 — « Non » partout : toute question qui engage présélectionne le refus (2026-12-04)

### La décision
Question posée à l'opérateur par la séance de coordination : « En ville, quel bouton présélectionner dans les confirmations ? » (réponses proposées : « « Non » partout » / « Garder « Oui » »). Sa réponse, mot pour mot : « « Non » partout ». Reçue ici par cette séance, avec la tâche. Elle clôt le point laissé ouvert aux Passes MA1 et MA2 (« Oui » en ville, « Non » dans le duel) et, étant la plus récente, remplace « Enter sells, Esc keeps » (PE-6) et le « Enter sells » d'IA-07.

### Ce qui présélectionnait « Oui » — [OK]
- La confirmation de ville (`src/ui/confirm.ts` : actions, quête acceptée, carte du vainqueur) : un second appui sur ✕ après les 0,4 s validait.
- La vente dans le dialogue de Mara (`TownUi.askSale`).
- La page d'équipement : la vente et l'achat n'avaient pas de boutons à focus, Entrée valait « Oui » où que fût le clavier.
- « Nouvelle partie » par-dessus une sauvegarde (`src/ui/title.ts`) : le bouton « Oui, remplacer » gardait le focus.
- Déjà sur le refus : les questions de la pause du duel (Passe MA1).

### La correction — [OK]
- Une règle pour les trois premiers (`armQuestion`) : le focus au refus ; les quatre flèches (la croix de la manette) vont d'une réponse à l'autre ; Échap (○) refuse aussitôt ; les deux réponses sont sourdes 0,4 s (« Non » aussi, désormais : sinon un double appui fermait la question sans qu'on l'ait lue). « Oui » ne porte plus la couleur du bouton principal : l'accent dit celui qui a le focus.
- Page d'équipement : les deux réponses sont au pied (« Vendre » / « Garder la pièce », « Oui » / « Non »), le focus au refus, qui rend le clavier à la ligne d'où venait la question ; Entrée presse la réponse qui a le focus, plus rien d'autre ne vend ni n'achète ; le pointeur qui va vers une réponse ne déplace plus le focus.
- Titre : après la question, le focus va à « Retour » (sourd 0,4 s lui aussi), « Oui, remplacer » une flèche au-dessus.
- Aucun texte du jeu ni du guide ne disait qu'Entrée confirme : rien à changer.
- Laissé tel quel : l'offre de l'entraînement (EN-4 « Entrée commence, Échap remet » : rien n'est en jeu, EN-3) ; la fiche courte avant le sable et la fiche de match (Entrée y entre au sable : ce ne sont pas des questions oui / non, et le combat a déjà été confirmé ou programmé).

### Preuves
- **[OK]** `tests/press-confirm.test.mjs` : trois tests ajoutés (la question de ville et ses gardes, jouées sur un faux document ; la vente du dialogue ; la page d'équipement et le titre lus dans leur source) ; quatre contrôles anciens qui figeaient « Entrée vend » ou le focus sur « Oui » récrits.
- **[OK]** Navigateur (Chrome muet, serveur sur 5431), preuves adaptées pour valider d'abord sans bouger (rien ne se fait) puis par une flèche : `gear-proof` (1280 × 720, français, 568 × 320), `interfaces-proof` et `interfaces2-proof` (anglais et français), `interfaces4-proof`, `pad-proof` (fausse manette : ✕ sans bouger n'achète ni ne vend), `cards-flow` (clavier, manette, plus tard), `play-day`, `npc-duel-flow`, `quest-flow`, `sabotage-flow` : tous contrôles passés.
- **[?]** Non essayé : une vraie manette. Les autres preuves de la Passe MA1 qui cliquent « Oui » à la souris n'ont pas été rejouées toutes.
- **[OK]** `npm test` 974 sur 974 ; `npm run build` (typecheck compris) ; `art:validate` 0 erreur.

### Pensée
- Le focus d'une question est la réponse de qui n'a pas lu : il doit être celle qui ne fait rien.
- Deux boutons de la même couleur ne disent pas lequel a le focus : une seule marque, celle du focus.

## Passe DA3 — La barre du duel laissé à l'ordinateur ne coupe plus ses libellés (2026-12-06)

### Le défaut (laissé ouvert aux Passes MA1 et DA1) — [OK] reproduit
Mesuré dans la page de l'arène (`?scene=arena&vis=0`), pour chaque bouton de la barre le texte le plus large contre le bord de son bouton et contre toute boîte qui le coupe :
- **Français, 1280 × 720** : sept boutons sur sept coupés (« Comme l'automatique » de 15 px, « deux fois plus vi », « le combat atte », les capuchons de touche de 25 à 30 px) ; de 1241 à 1500 px de large, jusqu'à 37 px ; rien de coupé à 1500 et au-dessus ni à 1240 et en dessous (la disposition empilée tient).
- Anglais : 2 à 10 px à 1280 et 1241.
- Cause : la rangée unique porte la ligne du bas des quatre compétences (la condition, jusqu'à 15 em) et les phrases des trois commandes (« deux fois plus vite », « au résultat », « le combat attend ») ; la barre est plafonnée à la largeur de la fenêtre moins 32 px, les boutons se rétrécissent (`overflow:hidden`) et le texte sort.

### La correction — [OK]
Une règle de `src/arena/AutoHud.ts`, pour 1241 à 1500 px de large seulement (aucune autre disposition touchée) : les commandes ne gardent que leur touche et leur nom (la phrase est au guide et au tutoriel, ses clés inchangées), les boutons se resserrent (écart 8 px, marge 4 / 8 px). Les compétences gardent leur condition. Aucun texte sous le plancher du système (16 px).

### Preuves
- **[OK]** Nouvel outil `tools/arena-bar-proof.mjs` (serveur DEV, Chrome muet) : onze tailles de 1920 × 1080 à 568 × 320, anglais et français, 22 contrôles ; tous passent, la barre à 66-1214 sur 1280 en français (16-1264, coupée, avant). **Contrôle négatif** : sur la base (la règle retirée) il échoue à 1280 × 720 et à 1366 × 768 en français.
- **[OK]** `tools/auto-arena-proof.mjs` en anglais et en français (le duel de Marek : HUD, ×2, « Passer », pause, rejeu = Node, aucune erreur de page).
- **[OK]** `tests/press-confirm.test.mjs` : un test (la règle n'existe que pour la bande 1241-1500, jamais pour la disposition empilée ; les phrases restent dans les tables).
- **[OK]** `npm run typecheck`, `npm test`, `npm run build`, `art:validate`.
- **[?]** Non couvert : un combat joué à la main (la barre y est plus étroite, non mesurée) ; une vraie manette.

### Pensée
- Une rangée qui porte deux lignes secondaires doit être mesurée à la plus étroite des fenêtres où elle reste une rangée : la mesure du texte contre son bouton a trouvé en dix secondes ce que des captures regardées une à une avaient laissé passer.

