# Énigme « mot de passe » — design

## Intention
Page web statique hébergée sur GitHub Pages. Le joueur crée un mot de passe ; des règles
apparaissent une à une (mécanique inspirée de The Password Game, règles originales).
À la fin, une réponse s'affiche ; le joueur la transmet à l'organisateur pour valider sa
participation. La réponse dépend de l'isotope choisi dans le mot de passe.

## Objectifs / non-objectifs
- 10 règles, révélées quand toutes les règles affichées sont respectées ; les anciennes restent actives.
- Règle respectée = vert, non respectée = rouge. Règle la plus récente en haut.
- 4 fins possibles selon l'isotope (règle 7).
- Non-objectif : sécurité forte des réponses (impossible en statique) — simple brouillage.
- Anti-objectif : copier les règles / visuels de The Password Game.

## Approche
HTML/CSS/JS vanilla, sans build, servi tel quel par GitHub Pages.
Écarté : framework + build CI (aucun bénéfice, déploiement plus complexe).

## Règles
1. Au moins 8 caractères.
2. Au moins une majuscule.
3. Au moins un chiffre.
4. Au moins un caractère spécial.
5. Contient votre année de naissance : 4 chiffres consécutifs formant une année entre 1950 et 2009 inclus.
6. Contient le nom d'un rayonnement (insensible à la casse et aux accents) : alpha, bêta, gamma,
   neutron, proton, positron, électron, muon, ou « rayonX ».
7. Exactement un isotope parmi U235, Pu239, Co60, Cs137 (insensible à la casse) → détermine la fin.
8. La somme des chiffres vaut 42. Tous les chiffres comptent.
9. Contient le numéro atomique de l'isotope choisi (92, 94, 27, 55).
10. La longueur totale est un nombre premier.

## Fichiers
- `index.html`, `style.css`, `rules.js` (règles), `game.js` (logique/affichage),
  `config.js` (réponses par isotope, brouillées en base64, placeholders à remplacer).

## Laissé au constructeur
Style visuel (thème sobre « nucléaire »), formulation exacte des règles, message de fin.

## Mise à jour
- Règle 7 : 21 isotopes radioactifs connus acceptés (notation chimique exacte, sensible à la casse), voir `rules.js`.
- Réponse finale = `<année>-<isotope>-<longueur>` (plus de fichier de réponses / config.js).
