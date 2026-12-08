# Journal de bord — archive : passes SC1 à SC4, avec VX4 (2026-12-07)

> Déplacée mot pour mot de `JOURNAL.md` le 2026-12-08 (Passe VX18) ; index en tête de `JOURNAL.md`. Ne rien modifier ici : une
> correction ou un complément va dans une nouvelle passe de `JOURNAL.md`.

---

## Passe SC1 — Des compétences sous conditions : l'atelier mesuré, la fiche publiée (2026-12-07)

**Sa demande** (note sur NK-1 de la fiche des nouvelles compétences, mot pour mot) : « si tu en as d'autres en tete continue a proposer surtout les competences sous conditions ... ».

### Fait — [OK]
- Inventaire : le catalogue lit aujourd'hui la faille, la rupture ou l'adversaire à découvert (Estoc), la charge adverse (Taille éclair), la santé adverse sous 50 % (Coup de grâce), la sienne sous 45 % (Dernier sursaut). Aucune compétence ne lit : un état néfaste porté par l'adversaire, une défense réussie à l'instant, sa propre protection levée, la jauge adverse, une autre de ses compétences à sec ou venant de toucher.
- Laboratoire `tools/auto-cond.mjs` : huit candidates, mises dans le duel par une transformation de `src/combat/auto.ts` au chargement (arrêt si une ligne n'est pas trouvée une fois) ; `tools/auto-lab.mjs` reçoit ces greffons (une ligne) ; `src/` inchangé.
- Test AC-12 (chaque rival au niveau où le kit de départ gagne 86 / 65 / 51 %, graines 1 à 100 ; la candidate à la place de la compétence de sa famille). Aucune ne domine.

| Candidate | Condition lue quand le coup arrive | Dégâts hors / dans (niveau 1) | Poule / tableau / finale, dans sa condition | à l'aveugle | Avis |
|---|---|---|---|---|---|
| Contre-pied | esquivé, gardé ou paré dans les 7 s | 68 / 270 | 90 / 63 / 55 | 72 / 43 / 32 | adopter |
| Bascule | jauge de l'adversaire à moitié ou plus | 77 / 383 (jauge ×5) | 95 / 79 / 57 | 88 / 64 / 44 | adopter |
| Tout pour le tout | une autre compétence à sec | 77 / 421 | 86 / 68 / 56 | 79 / 53 / 41 | adopter |
| Détonation (avec la Poudre) | l'adversaire porte un état néfaste | 68 / 304 | 85 / 74 / 74 | 78 / 62 / 70 | adopter |
| Dans la foulée | une autre compétence a touché dans les 15 s | 68 / 406 | 90 / 67 / 47 | 82 / 57 / 40 | adopter |
| Sursis (soin) | sa santé sous 35 % | 2 % / 6 % de santé | 86 / 67 / 59 | 59 / 35 / 32 | adopter |
| Choc du rempart | sa protection levée (≈ 9 lancers sur 10) | 77 / 268 | 87 / 68 / 54 | 83 / 57 / 48 | écarter |
| Premier sang | adversaire au-dessus de 70 % | 77 / 459 | 92 / 67 / 54 | 89 / 66 / 50 | écarter |

Kit de départ : 86 / 65 / 51. La Détonation sans aucune source d'état : 71 / 34 / 13 ; avec la seule lame à poison : 83 / 58 / 50 ; la Poudre avec la Taille éclair : 77 / 53 / 57.
- Fiche privée : https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv (`briefs/fiche-competences-conditions.html`), CS-1 à CS-12 : la forme (lançables à tout moment, plus fortes dans la condition, sans seconde règle d'usage), les huit, une marque sur le bouton quand la condition est là, qui les enseigne, les noms et les effets empruntés. Aucune décision A3. Base `decisions` vide à la publication.

### Ce qui n'a pas tenu avant les nombres retenus — [KO]
- Avec une puissance de base ordinaire (k ≈ 1,2), lancer à l'aveugle valait autant ou mieux qu'attendre : la condition ne compte qu'avec une base faible (k 0,6) et un grand multiplicateur.
- Sursis à 18 % de soin dominait (92 %) → 6 % / 2 %.
- Tout pour le tout « un bonus par compétence vide » ou « deux vides » : instable ou morte → ×5,5 dès qu'une autre est à sec.
- Contre-pied sur 8 s : dominant → 7 s, ×4.
- La part des lancers où la condition est là, comptée tous kits mêlés, était fausse → un kit à la fois.

**Validation** : 995 tests, `npm run typecheck`, `npm run build`, `npm run art:validate`. Les mesures relancées sur `main` du jour (`1a8e0ed`) redonnent les chiffres de la fiche ; la fiche relue à l’écran (12 cartes, aucune erreur de console).

### Reste
- Attendre que la fiche soit remplie, la relire (`decisions`), consigner mot pour mot, puis construire ce qu'elle retient et vérifier que la course PB-3 ne bouge pas.
- [?] Aucune candidate n'existe dans le jeu (ni page, ni bouton, ni son) ; aucune partie entière jouée avec elles ; le joueur à la main modélisé (`tools/auto-manual.mjs`) non mesuré avec elles.

**Pensée** : une condition n'est un choix de joueur que si elle se voit et se prépare ; l'écart entre « dans sa condition » et « à l'aveugle » le mesure.

## Passe SC2 — Les compétences sous conditions : ses réponses, puis la construction (2026-12-07)

**Son message** (mot pour mot) : « fiche presque remplie, il y a des notes a prendre en compte et cela peut donc nous permettre de peaufiner nos competences de manieres general en y integrand combinaison et synergie ».

**Ses réponses** (fiche https://claude.ai/artifact/6kVqu7s34ZK5JTTaAgwrHv, lue le 07/12, mot pour mot) :
- CS-1 « Elles se lancent quand je veux, plus fortes dans la condition »
- CS-2, CS-3, CS-4, CS-5, CS-7 « L’adopter avec ces nombres » ; CS-6 « L’adopter à ×6 »
- CS-8 (Choc du rempart) : aucune case, la note « Cela peut etre une bonne combinaison de competences a avoir dans son set-up, c'est une direction qui peut etre tres interessante de maniere generale, on va s'y concentrer... »
- CS-9 (Premier sang) : aucune case, la note « ca peut etre interessant car c'est une competences utile en debut de combat mais qui devient inutile en fin de combat donc cela peut etre un choix strategique »
- CS-10 « Oui, pour toutes les compétences sous condition » ; CS-11 « Maître Corvin les vend, 30 à 50 pièces » ; CS-12 « Ces noms et ces emprunts »

**Ma lecture, dite à lui** : les deux notes gardent le Choc du rempart et le Premier sang, construits avec les nombres de la fiche : huit compétences. Le Choc du rempart avait été jugé sur le seul instant du combat ; son intérêt est dans le choix du kit. La direction « combinaison et synergie » est un atelier à part, après la construction (fiche avant tout changement). Aucune décision A3.

### Construit — [OK]
- Huit compétences `c_*`, huit rôles : `AUTO_RULES.when` / `reprieve` / `lastResort` et `autoWhen` (`src/combat/auto.ts`), lus quand le coup arrive ; le duel garde la dernière défense réussie et la dernière compétence qui a touché. Mêmes nombres que la fiche, même règle d'usage que toutes (NK-20). L'automatique garde chacune pour son moment, ou la lance sous 30 % de sa santé.
- Maître Corvin les vend, sans créneau : Contre-pied 40, Bascule 45, Tout pour le tout 45, Détonation 40, Dans la foulée 35, Sursis 40, Choc du rempart 35, Premier sang 30 pièces. Effets, sons et charges empruntés. Catalogue : 41 compétences et le coup puissant.
- La marque (CS-10) : « ×n » sur le bouton d'une compétence qui peut partir et dont le moment serait là à l'arrivée (`momentOf`, `src/arena/autoView.ts`), aussi pour l'Estoc, la Taille éclair, le Coup de grâce et le Dernier sursaut. La Feinte et le Désarmement, sans multiplicateur, ne la portent pas.
- La boutique de Corvin dit désormais ce que fait chaque compétence vendue (avant : la charge seule). Le guide en deux langues ; sa phrase « avant un souffle », oubliée par SK6, dit « en réserve ».

### Preuves
- Test AC-12 rejoué sur le jeu construit (graines 1 à 100) : 54 lignes × 7 rivaux, **0 écart** avec la fiche, en attendant le moment et à l'aveugle ; les dégâts dans / hors du moment sont ceux de SC1.
- Course : `tournament-lab` graines 101 à 160, planner, reference et curious **identiques à `main`** (aucun joueur du laboratoire n'achète les huit).
- `tests/new-skills-sc2.test.mjs` (14) ; quatre tests d'avant suivent le catalogue (comptes, prix, rôles).
- Navigateur (français, 1280 × 720) : « ×6 » sur Premier sang, « ×4,5 » sur Détonation sous le poison ; les huit chez Corvin avec prix et condition ; aucune erreur de console.
- Barre du duel (`tools/arena-bar-proof.mjs`) : avec le kit par défaut, onze tailles et deux langues passent ; avec les nouveaux noms les plus longs, dix passent.

### [KO] relevé, antérieur, non corrigé
La barre du duel coupe les noms longs sur petit écran avec des compétences **déjà dans `main`** : à 667 × 375 et 568 × 320, jusqu'à 54 px (« Toucher engourdissant »). Les nouveaux noms ne coupent qu'à 568 × 320, au plus 17 px.

### [?] Non vérifié
Aucune partie entière avec les huit ; le joueur à la main modélisé (`tools/auto-manual.mjs`) non mesuré avec elles ; pas d'essai à la manette ni de son propre ; son essai en jeu à venir.

**Validation** : `npm run typecheck`, `npm test` (1009 / 1009), `npm run build`, `npm run art:validate` (0 erreur).

**Pensée** : deux cartes sans case mais avec une note ne sont pas deux refus ; le dire à voix haute a laissé à l'opérateur le moyen de me corriger.

## Passe SC3 — Combinaisons et synergies : l'atelier mesuré, la fiche publiée (2026-12-07)

**Sa demande** (note sur CS-8, puis son message, mot pour mot) : « cela peut donc nous permettre de peaufiner nos competences de manieres general en y integrand combinaison et synergie ».

### Fait — [OK]
- Laboratoire `tools/auto-synergy.mjs` (`tools/auto-lab.mjs` exporte en plus `GE` et `STAGE_DAY` ; `src/` inchangé) : les paires « ce qui prépare / ce qui profite » sur le test AC-12 en quatre kits (sans, l'une, l'autre, les deux ; graines 1 à 120), `--stacks` (le plus gros coup quand les amplificateurs s'empilent), `--candidates` (les réglages de la fiche, mis dans le duel au chargement).
- Gain ensemble, en points de combats gagnés : un sort + Détonation **+43 à +55** (la seule vraie combinaison), une arme à état + Détonation +19 à +46, Coup sauvage + Bascule +12, Pas de côté + Contre-pied +10, Feinte / Brèche / parade + Estoc +3 à +9 ; Ralliement + Tout pour le tout **−17** (il remplit les réserves), Concentration −10 à −14. Protection → Choc du rempart, autre compétence → Foulée / Tout : rien à monter, tout kit les nourrit. Personne ne lit le ralentissement, la sape ni le désarmement.
- Un seul coup : kit de départ au plus 32 à 33 % de la vie adverse ; avec Fureur et Concentration, jusqu'à **82 %** (kits qui gagnent bien moins).

### [KO] Mon erreur, déjà dans le jeu
La mesure de SC1 et SC2 n'essayait chaque compétence qu'à la place de celle de sa famille. À la **quatrième place d'un kit de trois attaques** (les quatre au niveau 1, kit de départ 48 %) : Dans la foulée **86 %**, Tout pour le tout **82 %**, contre 63 % pour la Lame vive et 76 % pour la Frappe au poignet, la meilleure d'avant. Les deux sont fusionnées (`3864bec`) ; rien n'est changé sans sa réponse (CO-1, CO-2).

| Candidat | 4e place | à la place de la Taille éclair |
|---|---|---|
| Foulée après une ultime ou une super | 57 | 57 |
| Foulée ×4 / Tout ×4 | 74 / 72 | 50 / 52 |
| Tout : deux autres à sec | 60 | 39 |

Détonation élargie au ralenti et au désarmé : 24 → 44 et 43 → 60 % ; au sapé aussi : 89 % avec la Frappe au poignet (écarté). Plafond de 40 % de la vie par coup, pour tous : résultats presque inchangés (kit de départ 59 → 60).

### Ce qui n'a pas tenu dans la mesure — [KO]
- Quand la compétence d'une paire était déjà dans le kit de départ, « sans elle » la contenait encore : un bouche-trou à sa place.
- Une condition que tout kit remplit (une protection, une autre compétence) ne se mesure pas en échangeant une source contre une autre.

### La fiche
https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53 (`briefs/fiche-combinaisons.html`), CO-1 à CO-5, privée ; base `decisions` vide à la publication ; relue à l'écran (5 cartes, aucune erreur de console). Aucune décision A3.

### Reste
Attendre ses réponses, les consigner mot pour mot, construire. [?] Aucune partie entière ; le joueur à la main non modélisé ; la course PB-3 à revérifier si un plafond ou un réglage est retenu.

**Pensée** : j'ai déclaré « aucune ne domine » sur une seule place du kit. Une compétence se juge à chaque place où le joueur peut la mettre, avec le kit qui nourrit le mieux sa condition.

## Passe VX4 — Le skill « effet-vfx » (2026-12-07)

Sa demande : à la question « Je transforme maintenant la méthode en skill ? », « Oui, créer le skill ».

### Fait — [OK]
- Le skill `effet-vfx` : son texte `art-lab/vfx/SKILL.md` (versionné), installé en copie dans `.claude/skills/effet-vfx/` du dossier principal, hors du dépôt (rien de `.claude/` n'est committé ; `.claude/skills/` ajouté à `.git/info/exclude`). Une séance ouverte dans une copie de travail le voit : vérifié avec `claude -p` (2.1.301). La marche à suivre est au § 9 de la méthode ; le skill n'en est que la porte d'entrée.
- Le banc devient réutilisable : `lib.mjs` (le socle), `gabarit.mjs` (le point de départ), un effet = un module ; `lab.html?fx=`, `tools/vfx-lab.mjs --fx=`. Le couperet découpé reste identique au pixel (0 px sur les cinq planches).
- Essai par un agent neuf, avec le seul skill, sur un autre genre d'effet (une garde) : « Rempart d'ivoire » (`art-lab/vfx/rempart.mjs`), cinq tours de planches.
- Ses manques corrigés : le placement (`STAGE.x`, `pose`, `key`), les cotes de l'arène et le sol (`uGround`), le retournement au banc (F), la consigne du serveur, le sens des couches quand l'effet n'est pas un coup, trois défauts de plus au tableau des rejets.

### Trouvé en chemin — [KO, corrigé]
- L'outil de la Passe VX3 demandait à l'arène la pose `strike`, qui n'existe pas dans le duel joué par l'ordinateur : l'appel rendait `false` sans un mot et les images montraient la garde d'ouverture. Une pose inconnue est maintenant refusée à voix haute.
- L'application a arrêté le serveur de développement pendant l'essai de l'agent ; relancé.

### Pas fait — [?]
- Rempart : la lame adverse se lit comme un croissant détaché, le flash cache les fissures, la poussière fait des grumeaux ; le mur recouvre une partie des combattants (le banc dessine par-dessus tout).
- Un seul essai, sans comparaison avec un agent privé du skill. Rien dans le jeu, coût non mesuré, pas de son. Le jugement de l'opérateur sur les deux effets n'est pas donné.
- La branche `competences-conditions-jeu` d'une autre séance était ouverte au début de cette passe et a été fusionnée avant elle : celle-ci s'est rebasée sur ce `main` et a été revalidée.

**Pensée** : un skill se juge à ce qu'un agent qui ne sait rien en tire. Les manques trouvés sont ceux que l'auteur ne voyait plus : une cote non dite, un instant figé non dit, un appel qui échoue en silence.

## Passe SC4 — Les combinaisons : ses réponses, puis la construction (2026-12-07)

Fiche https://claude.ai/artifact/E4YhcruVLTTe2XrgLbiD53 (Passe SC3), relue sur « Fiche remplie ». Cinq sur cinq, aucune note, aucune décision A3. Mot pour mot :
- CO-1 « Après une ultime ou une super » ;
- CO-2 « ×4 » ;
- CO-3 « Rien : au joueur de découvrir » (contre ma recommandation : aucune ligne « Va avec ») ;
- CO-4 « Aussi ralenti ou désarmé » ;
- CO-5 « Un coup ôte au plus 40 % de la vie ».

### Avant de construire — deux lectures de CO-1
- « La dernière compétence à avoir touché est une ultime ou une super » (les nombres de la fiche) contre « une ultime ou une super a touché depuis 15 s » : à la quatrième place, niveau 1, 57 contre 66 %. **[OK]** La première, celle de la fiche et du nom de la compétence.

### Ce qui est construit, dans le jeu par défaut
- **[OK]** Dans la foulée : ×6 si la dernière compétence à avoir touché est une ultime ou une super, depuis 15 s (`AUTO_BIG_ROLES`, `skillRole`) ; Tout pour le tout ×4 ; Détonation aussi sur un adversaire ralenti, ou 12 s après un désarmement qui a ôté quelque chose (jamais la sape).
- **[OK]** `AUTO_RULES.cap` = 0,4 : **une action** (ses coups additionnés) ôte au plus 40 % de la vie maximale de la cible, pour tous ; le renvoi des épines est borné de même. La fiche l'avait mesuré coup par coup : « par action » est ma lecture, pour qu'une action à trois coups ne le dépasse pas. Un coup suivant d'une action déjà au plafond ôte 0 : le nombre affiché reste le total de l'action.
- **[OK]** Les textes (page des compétences, plan, repérage) en anglais et en français, et une phrase au guide « Le duel » sur le plafond. La marque « ×n » suit les mêmes règles.

### Preuves
- **[OK]** Le jeu construit rejoué (`tools/auto-synergy.mjs --built`, 80 graines) retombe sur la fiche à 2 points près. Niveau 1 / 3, à la quatrième place : départ 47/87, Lame vive 62/96, Frappe au poignet 75/98, **Dans la foulée 57/93** (86/99 avant), **Tout pour le tout 71/97** (82/98 avant). La Détonation : Cri de guerre 44/84 (24/56 avant), Désarmement 60/86 (43/78), Frappe au poignet 65/95, Maléfice 72/99.
- **[OK]** La course ne bouge pas, 200 parties tenues à l'écart, avec le plafond et sans (= `main`) : planificateur 25 et 25 % de titres, référence 21 et 21, curieux 47 et 47 ; durées à 4 s près. Rien à recaler.
- **[OK]** `tests/combos-sc4.test.mjs` (neuf) ; 1017 tests, typecheck, build, art:validate. Deux tests anciens mettent le plafond à zéro (leurs combattants faits à la main ont 50 points de vie, ou comparent à une copie de laboratoire sans plafond).
- **[OK]** Dans le navigateur, en français : « ×6 » sur Dans la foulée après l'Estoc, « ×4,5 » sur la Détonation contre Marek ralenti par le Cri de guerre, la phrase du guide ; aucune erreur dans la console.

### Reste
- Son essai en jeu.
- La barre du duel coupe les noms longs sous 667 de large (antérieur, Passe SC2).
- Journal : MA1 à DA3 archivées mot pour mot dans `journal/129-passes-MA1-DA3.md`, le déplacement prouvé à l'octet.

**Pensée** : un multiplicateur « après une autre compétence » est presque toujours vrai dans un kit d'attaques ; demander une compétence précise (ici le rang) rend la combinaison choisie au lieu de subie.

