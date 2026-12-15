# Le catalogue des compétences avec les PA

Passe CC1 (14/12/2026), ajustée le 15/12/2026 sur sa fiche 2 (passe CC2), annexe de `briefs/combat-atb-pa.md` (§ 7). Généré par `node tools/auto-pa-catalogue.mjs --md=<fichier>` à partir des tables du jeu
(`AUTO_SKILLS`, `AUTO_ROLES`, `autoSkill(id, 1)`, `autoLight('imported-blade')`) : **rien n'est modifié dans le jeu**. Les quarante-six compétences, le niveau 1,
rangées par verbe, puis par prix, puis par charge.

Lecture des colonnes :

- **PA** : le palier de prix proposé. Ultime 3, super 2, technique 1 ; une technique de pause longue (Ferveur, Cri de guerre, Concentration, Ralliement, Second
  souffle, Remède, Sursis, Fureur téméraire) coûte 2.
- **Valeur / s** : les dégâts de base divisés par la seconde occupée (la charge plus 1,34 s de temps mort), rapportés à l'attaque simple de la lame importée
  (53,8 de dégâts en 3,5 s = 15,4 par seconde = 1,00).
- **Dans son moment** : la même valeur multipliée par le multiplicateur du rôle quand son moment est là (×1,7 sur une cible qui charge pour une frappe rapide ; ×2 à ×6
  pour les exploits et les conditionnelles).
- **Contrat du verbe** : Ouvrir ≥ ×1,2 (avant son effet) ; Punir ≥ ×1,6 dans son moment (ses seuils de la fiche 2, carte C2 ; `--ouvrir=` et `--punir=` les changent). Les verbes sans dégâts (Tenir, Renforcer, Soigner, Entraver) se jugent par
  l'essai T3 (gain de victoire par PA), pas par une colonne.

| Compétence | Famille | Verbe | PA | Charge (s) | Dégâts | Valeur / s (simple = 1) | Dans son moment | Contrat du verbe | Source | Ce qu’elle fait |
|---|---|---|---|---|---|---|---|---|---|---|
| Feinte (`k_feint`) | Attaque | Ouvrir | 1 | 2.8 | 84 | 1.34 | — | tenu | train | coupe la charge adverse et l’ouvre 6 s |
| Désarmement (`n_disarm`) | Attaque | Ouvrir | 1 | 3.7 | 169 | 2.19 | — | tenu | challenge | retire protection, charge et élan de la cible ; ne se pare pas |
| Coup au poignet (`n_wrist`) | Attaque | Ouvrir | 1 | 3.7 | 113 | 1.46 | — | tenu | challenge | les compétences adverses attendent 15 s |
| Coup d’épaule des docks (`m_shoulder`) | Attaque | Ouvrir | 1 | 4.0 | 123 | 1.50 | — | tenu | challenge | ouvre l’adversaire 4 s (ni garde ni esquive) |
| Bascule (`c_topple`) | Attaque | Ouvrir | 1 | 4.2 | 77 | 0.91 | 4.53 | tenu | buy 45 p | ×5 (dégâts et jauge) quand la jauge adverse est à moitié ou plus |
| Brèche (`k_sunder`) | Attaque | Ouvrir | 1 | 5.1 | 93 | 0.95 | — | **sous ×1.2** | buy 40 p | ouvre l’adversaire 4 s (ni garde ni esquive) |
| Coup sauvage (`m_wild`) | Attaque | Ouvrir | 2 | 4.2 | 129 | 1.52 | — | tenu | challenge | gros poids sur la jauge de rupture (×1,5), ne s’esquive pas |
| Jarret tranché (`b_hobble`) | Attaque | Ouvrir | 2 | 4.3 | 133 | 1.52 | — | tenu | buy 60 p | plus d’esquive pendant 14 s |
| Souffle coupé (`b_wind`) | Attaque | Ouvrir | 2 | 4.5 | 139 | 1.54 | — | tenu | buy 55 p | Endurance adverse −40 % pendant 12 s |
| Taille du Nord (`m_cleave`) | Attaque | Ouvrir | 2 | 4.8 | 146 | 1.56 | — | tenu | challenge | gros poids sur la jauge de rupture (×1,5), ne s’esquive pas |
| Brise-garde (`b_crack`) | Attaque | Ouvrir | 2 | 4.8 | 146 | 1.56 | — | tenu | buy 60 p | plus de garde pendant 14 s |
| Fend-armure (`b_rend`) | Attaque | Ouvrir | 2 | 5.0 | 198 | 2.04 | — | tenu | buy 55 p | Défense adverse −50 % pendant 12 s |
| Tourbillon (`t3`) | Attaque | Ouvrir | 2 | 5.5 | 328 | 3.12 | — | tenu | buy 45 p | gros poids sur la jauge de rupture (×1,5), ne s’esquive pas |
| Assommoir (`b_daze`) | Attaque | Ouvrir | 2 | 7.1 | 175 | 1.34 | — | tenu | buy 70 p | figé 5,5 s, sans garde ni esquive |
| Fente de la Lame-Vive (`m_lunge`) | Attaque | Punir | 1 | 3.2 | 99 | 1.41 | 2.40 | tenu | challenge | frappe rapide, ×1,7 sur un adversaire qui charge une grosse action |
| Taille éclair (`t1`) | Attaque | Punir | 1 | 3.7 | 113 | 1.46 | 2.49 | tenu | start | frappe rapide, ×1,7 sur un adversaire qui charge une grosse action |
| Riposte dorée (`m_riposte`) | Attaque | Punir | 1 | 3.7 | 113 | 1.46 | — | **sous ×1.6** | challenge | frappe qui traverse la protection de la cible |
| Contre-pied (`c_counter`) | Attaque | Punir | 1 | 3.7 | 68 | 0.88 | 3.51 | tenu | buy 40 p | ×4 dans les 7 s après un coup esquivé, gardé ou paré |
| Détonation (`c_burst`) | Attaque | Punir | 1 | 3.7 | 68 | 0.88 | 3.95 | tenu | buy 40 p | ×4,5 sur une cible empoisonnée, ralentie ou récemment désarmée |
| Dans la foulée (`c_chain`) | Attaque | Punir | 1 | 3.7 | 68 | 0.88 | 5.27 | tenu | buy 35 p | ×6 juste après son ultime ou son super |
| Fente (`t2`) | Attaque | Punir | 1 | 4.2 | 128 | 1.51 | — | **sous ×1.6** | train | frappe qui traverse la protection de la cible |
| Tout pour le tout (`c_allin`) | Attaque | Punir | 1 | 4.2 | 77 | 0.91 | 3.62 | tenu | buy 45 p | ×4 quand une autre de ses compétences n’a plus d’usage |
| Choc du rempart (`c_bash`) | Attaque | Punir | 1 | 4.2 | 77 | 0.91 | 3.17 | tenu | buy 35 p | ×3,5 (jauge ×1,5) sous sa propre protection |
| Premier sang (`c_first`) | Attaque | Punir | 1 | 4.2 | 77 | 0.91 | 5.44 | tenu | buy 30 p | ×6 tant que la cible a plus de 70 % de vie |
| Frappe du Temple (`m_smite`) | Attaque | Punir | 3 | 2.5 | 176 | 3.02 | 6.04 | tenu | challenge | ×2 en faille, en rupture ou sur une cible qui charge ; ×1 sinon |
| Chute de Fer (`m_ironfall`) | Attaque | Punir | 3 | 2.8 | 171 | 2.70 | 5.39 | tenu | challenge | ×2 en faille, en rupture ou sur une cible qui charge ; ×1 sinon |
| Estoc (`t4`) | Attaque | Punir | 3 | 5.0 | 203 | 2.10 | 4.19 | tenu | start | ×2 en faille, en rupture ou sur une cible qui charge ; ×1 sinon |
| Coup de grâce (`n_grace`) | Attaque | Punir | 3 | 5.0 | 203 | 2.10 | 5.24 | tenu | challenge | ×2,5 sur une cible sous la moitié de sa vie |
| Dernier sursaut (`q_last`) | Attaque | Punir | 3 | 8.3 | 203 | 1.37 | 4.12 | tenu | challenge | ×3 quand on est sous 45 % de sa propre vie |
| Garde de riposte (`k_parry`) | Défense | Tenir | 1 | 2.6 | — | — | — | — | challenge | fenêtre de parade 3 s ; la parade ouvre le lanceur 6 s |
| Rempart (`d1`) | Défense | Tenir | 1 | 3.2 | — | — | — | — | start | protection : moins de dégâts sur les coups pendant sa durée |
| Pas de côté (`n_sidestep`) | Défense | Tenir | 1 | 3.2 | — | — | — | — | challenge | pose d’esquive 6 s : tout ce qui s’esquive est esquivé, même en chargeant |
| Garde d’épines (`q_thorns`) | Défense | Tenir | 1 | 3.2 | — | — | — | — | buy 40 p | protection 15 s qui renvoie autant à l’attaquant |
| Peau de fer (`k_iron`) | Défense | Tenir | 1 | 4.2 | — | — | — | — | buy 35 p | protection : moins de dégâts sur les coups pendant sa durée |
| Rafale (`q_flurry`) | Soutien | Renforcer | 1 | 3.2 | — | — | — | — | train | l’attaque simple se charge en 30 % du temps pendant 15 s |
| Ferveur (`s1`) | Soutien | Renforcer | 2 | 4.6 | — | — | — | — | start | charges raccourcies un temps |
| Fureur téméraire (`q_fury`) | Soutien | Renforcer | 2 | 4.6 | — | — | — | — | train | ×1,75 infligés, ×1,25 subis pendant 15 s |
| Ralliement (`q_rally`) | Soutien | Renforcer | 2 | 4.6 | — | — | — | — | buy 50 p | ses autres compétences sont prêtes, 6 s de hâte |
| Concentration (`k_focus`) | Soutien | Renforcer | 2 | 6.0 | — | — | — | — | challenge | renforce la prochaine action offensive |
| Second souffle (`n_wind`) | Soutien | Soigner | 2 | 4.6 | — | — | — | — | challenge | vide 35 % de sa jauge de rupture |
| Remède (`q_remedy`) | Soutien | Soigner | 2 | 4.6 | — | — | — | — | buy 40 p | 5 % de vie rendus, états guéris |
| Sursis (`c_brink`) | Soutien | Soigner | 2 | 4.6 | — | — | — | — | buy 40 p | 2 % de vie rendus, 6 % sous 35 % |
| Poudre aveuglante (`q_dust`) | Soutien | Entraver | 1 | 3.2 | — | — | — | — | buy 30 p | pose un état néfaste (aveuglement, malédiction, paralysie) |
| Toucher engourdissant (`q_palsy`) | Soutien | Entraver | 1 | 3.2 | — | — | — | — | buy 35 p | pose un état néfaste (aveuglement, malédiction, paralysie) |
| Maléfice (`q_hex`) | Soutien | Entraver | 1 | 3.7 | — | — | — | — | buy 35 p | pose un état néfaste (aveuglement, malédiction, paralysie) |
| Cri de guerre (`k_cry`) | Soutien | Entraver | 2 | 3.8 | — | — | — | — | challenge | ralentit les charges de l’adversaire |

## Ce que le tableau dit

- **Quarante-six compétences** : Ouvrir 14, Punir 15, Tenir 5, Renforcer 5, Soigner 3, Entraver 4. Palier 1 : 25, palier 2 : 16, palier 3 : 5 ; prix moyen 1,57.
- **Le contrat tient pour 26 des 29 compétences d'attaque** (27 aux seuils ×1,0 et ×1,5 de la fiche 1). Brèche (×0,95, Ouvrir), Riposte dorée (×1,46, Punir) et Fente (×1,51, Punir) sont à retoucher (+26 %, +10 % et +6 % de dégâts ; pour Brèche, une charge de 4,2 s au lieu de 5,1 s revient au même), **seulement après les essais T2 et T3** : sa consigne est de ne rien briser.
- **Les conditionnelles** (Contre-pied, Détonation, Dans la foulée, Tout pour le tout, Choc du rempart, Premier sang, Bascule) valent ×0,9 sans leur moment et ×3,2
  à ×5,4 dedans : c'est voulu (CS-1), le plancher les juge dans leur moment.
- **Valeur par PA** (dégâts seulement) : palier 1, médiane ×2,5 (de ×0,95 à ×5,4) ; palier 2, médiane ×0,8 (de ×0,7 à ×1,6) ; palier 3, médiane ×1,75 (de ×1,4 à
  ×2,0). Le palier 2 est le moins payé aux dégâts parce que c'est le palier des **effets** (les cinq supers, les soutiens) : à juger par T3, pas par ce tableau.
- **Les ultimes** (palier 3) valent ×1,4 à ×3,0 sans leur moment : le ×1 hors faille n'est pas une punition. Question de l'essai T7.
- **Les dix-sept compétences sans dégâts** (Tenir, Renforcer, Soigner, Entraver, dont Rafale, Fureur téméraire et Ralliement) n'ont pas de colonne : leur contrat est
  celui de leur verbe (§ 7.1) et se mesure en gain de victoire par PA (T3).
