# ☢ Le mot de passe radioactif

Énigme web : le joueur construit un mot de passe soumis à 10 règles qui apparaissent au fur et à mesure
(vert = respectée, rouge = non respectée). Une fois les 10 règles validées, une réponse s'affiche :

    <année de naissance>-<isotope>-<longueur du mot de passe>   ex : 2000-U235-23

Le joueur transmet cette réponse à l'organisateur, qui peut la vérifier (année plausible,
isotope de la liste, longueur = nombre premier).

## Publier sur GitHub Pages
1. Pousser ces fichiers à la racine d'un repo GitHub (branche `main`).
2. Settings → Pages → Source : *Deploy from a branch* → `main` / `(root)` → Save.
3. La page est servie sur `https://<utilisateur>.github.io/<repo>/`.

## Modifier les règles
Tout est dans `rules.js` : liste des isotopes (`ISOTOPES`), rayonnements (`RADIATIONS`),
bornes d'année, somme des chiffres (`DIGIT_SUM`), textes des règles.

## Tests
Ouvrir `tests.html` dans un navigateur : doit afficher `PASS <n>`.
