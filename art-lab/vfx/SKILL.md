---
name: effet-vfx
description: Fabrique un effet visuel détaillé par le code (VFX) pour la Cité du Tournoi - entaille, estoc, explosion, flamme, bouclier, aura, sceau au sol, impact d'une compétence ou d'un ultime. À utiliser dès qu'on demande de créer, refaire ou améliorer un effet, un VFX, le visuel d'une attaque ou d'une compétence, une animation d'impact ou des particules, ou de recréer à notre façon un effet vu ailleurs, même sans le mot « VFX ». Pas pour les sprites des personnages ni pour le son.
---

# Fabriquer un effet par le code

La méthode et la marche à suivre sont dans `art-lab/vfx/README.md` : **lis-le en entier avant de coder**, puis suis son § 9. Ce skill n'en
est que la porte d'entrée. Si `art-lab/vfx/` manque dans ta copie de travail, elle est en retard sur `main` : mets-la à jour d'abord.

## En bref

1. Écrire la commande : qui agit sur qui, la durée, le moment du contact, l'image clé, les couleurs.
2. Copier `art-lab/vfx/gabarit.mjs` sous le nom de l'effet (`art-lab/vfx/<nom>.mjs`).
3. La forme en blanc, puis le temps, puis les couches une à une, sur le banc `/art-lab/vfx/lab.html?fx=<nom>`.
4. `node tools/vfx-lab.mjs <dossier hors du dépôt> all --fx=<nom>`, puis **ouvrir et lire chaque image** : c'est là que les défauts se voient,
   pas dans le code.
5. `node tools/vfx-lab.mjs <dossier> clip --fx=<nom>`, envoyer le film et les planches, dire ce qui reste faible.

## Garde-fous

- **Un effet d'étude ne change rien au jeu** (rien dans `src/`). Le faire entrer dans le moteur est une tâche à part : le responsable juge
  d'abord en mouvement, et le jeu a ses règles de coût et de son (README § 8).
- **Notre propre dessin.** D'une référence on apprend la façon de faire ; on ne reprend ni son code ni son image.
- Si un serveur de développement t'est déjà donné, sers-t'en. Sinon lance-le par `preview_start` sur un port libre (le 5173 est souvent celui où
  le responsable joue) et arrête-le à la fin. L'application peut arrêter un serveur resté longtemps sans visite : si une capture échoue,
  vérifie qu'il tourne encore (`preview_list`). L'outil lance un Chrome muet.
