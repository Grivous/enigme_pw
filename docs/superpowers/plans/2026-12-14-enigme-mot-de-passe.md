# Énigme mot de passe — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Page statique (GitHub Pages) où le joueur construit un mot de passe soumis à 10 règles révélées progressivement ; la réponse finale dépend de l'isotope choisi.

**Architecture:** Règles = fonctions pures dans `rules.js` (globales navigateur). `game.js` gère l'état (nombre de règles révélées) et l'affichage. `config.js` contient les 4 réponses brouillées en base64. Tests = page `tests.html` lancée en Edge headless.

**Tech Stack:** HTML/CSS/JS vanilla (ES2018+, pas de build, pas de dépendance). Node absent sur la machine : tests via `msedge --headless --dump-dom`.

**Spec:** `docs/superpowers/specs/2026-12-14-enigme-mot-de-passe-design.md`

## Global Constraints
- Interface et textes en français.
- Aucun build, aucune dépendance externe : le repo est servi tel quel.
- Règles textuelles insensibles à la casse et aux accents (normalisation NFD + suppression des diacritiques).
- Longueur mesurée en points de code (`[...pw].length`).
- Une règle révélée ne disparaît jamais, même si une règle antérieure redevient rouge.

## Review Focus
- Mot de passe vide ou effacé après progression : les règles révélées restent affichées, toutes rouges si non respectées.
- Deux isotopes différents (ou deux fois le même) : règle 7 rouge, pas de fin affichée.
- Une année « fusionnée » avec d'autres chiffres (`U2351985`) : la fenêtre glissante de 4 chiffres doit la trouver.
- Caractères accentués/emoji : une lettre accentuée n'est pas un caractère spécial ; un emoji en est un et compte pour 1 en longueur.
- La fin ne s'affiche que si les 10 règles sont vertes simultanément, et disparaît si l'une redevient rouge.

---

### Task 1: Règles (`rules.js`) + banc de tests

**Files:**
- Create: `rules.js`, `tests.html`

**Interfaces:**
- Produces (globales) :
  - `normalize(s: string) -> string` — minuscules, sans accents.
  - `findIsotopes(pw: string) -> string[]` — toutes les occurrences, clés canoniques parmi `"U235","Pu239","Co60","Cs137"`.
  - `ISOTOPES: {[key]: {atomic: string}}` — `U235: "92"`, `Pu239: "94"`, `Co60: "27"`, `Cs137: "55"`.
  - `RULES: Array<{id: number, text: string, check(pw: string) -> boolean}>` — 10 règles, ids 1..10, ordre de la spec.
  - `chosenIsotope(pw: string) -> string|null` — la clé si exactement une occurrence, sinon `null`.

- [ ] **Step 1: Écrire `tests.html`** : charge `rules.js`, exécute des assertions, écrit `PASS n` ou `FAIL: <détails>` dans `<pre id="out">`. Assertions minimales :
  - R1 : `"abcdefg"` false, `"abcdefgh"` true.
  - R2 : `"abc"` false, `"aBc"` true. R3 : `"abc"` false, `"a1"` true.
  - R4 : `"abcé"` false, `"ab!"` true, `"ab☢"` true.
  - R5 : `"1949"` false, `"2010"` false, `"1950"` true, `"2009"` true, `"U2351985"` true.
  - R6 : `"BÊTA"` true, `"beta"` true, `"Électron"` true, `"rayonx"` true, `"alph"` false.
  - R7 : `"u235"` true, `"U235Co60"` false, `"Co60Co60"` false, `""` false.
  - R8 : chiffres sommant à 60 true, 59 false.
  - R9 : `"Co60x27"` true, `"Co60x92"` false, `"27"` false (pas d'isotope).
  - R10 : longueur 23 true, 22 false, `"ab☢"` (3) true.
  - Mots de passe complets, les 10 règles vraies et `chosenIsotope` attendu :
    `"Alpha!1985U235x92x97abc"`→U235, `"Alpha!1985Pu239x94x91ab"`→Pu239,
    `"Alpha!1985Co60x27x994ab"`→Co60, `"Alpha!1985Cs137x55x97ab"`→Cs137.

- [ ] **Step 2: Lancer, constater l'échec**
  Run: `"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --allow-file-access-from-files --dump-dom "file:///C:/Users/aboucher/source/j_a/enigme_pw/tests.html"`
  Expected: `FAIL` (ou `RULES is not defined`).

- [ ] **Step 3: Implémenter `rules.js`** selon les interfaces. R4 : `/[^\p{L}\p{N}\s]/u`. R5 : fenêtre glissante sur toutes les sous-chaînes de 4 chiffres consécutifs. R7 : regex globale `/u235|pu239|co60|cs137/gi`.

- [ ] **Step 4: Relancer** — Expected: `PASS` avec le nombre d'assertions.

- [ ] **Step 5: Commit** — `git init` (si besoin), `git add rules.js tests.html docs`, `git commit -m "feat: règles de l'énigme et tests"`.

### Task 2: Page de jeu

**Files:**
- Create: `index.html`, `style.css`, `game.js`, `config.js`, `README.md`

**Interfaces:**
- Consumes: `RULES`, `chosenIsotope` (Task 1).
- Produces: `ANSWERS: {[isotopeKey]: base64String}` dans `config.js` (placeholders `"Réponse provisoire U235"` etc., encodés UTF-8 → base64) ; `revealedCount(prev: number, pw: string) -> number` et `isWon(revealed: number, pw: string) -> boolean`, `decodeAnswer(b64: string) -> string` dans `game.js`.

- [ ] **Step 1: Ajouter à `tests.html`** (charge aussi `game.js`, qui ne touche au DOM que si `#pw` existe) :
  - `revealedCount(0, "")` === 1 ; `revealedCount(0, "Alpha!1985U235x92x97abc")` === 10.
  - `revealedCount(5, "")` === 5 (ne recule jamais).
  - `isWon(10, "Alpha!1985U235x92x97abc")` true ; `isWon(9, …)` false ; `isWon(10, "Alpha!1985U235Co60")` false.
  - `decodeAnswer(ANSWERS.U235)` === `"Réponse provisoire U235"` (accents conservés).
- [ ] **Step 2: Lancer** — Expected: FAIL.
- [ ] **Step 3: Implémenter.** `revealedCount` : révèle la règle k+1 quand les règles 1..k passent, max avec `prev`, plafonné à 10. Rendu : règles révélées, la plus récente en haut, classe `ok` (vert) / `ko` (rouge), compteur de longueur sous le champ. Si `isWon` : encadré « Bravo » + `decodeAnswer(ANSWERS[chosenIsotope(pw)])` + consigne « Transmettez cette réponse à l'organisateur ». Thème sobre sombre, symbole ☢ en titre, responsive.
- [ ] **Step 4: Relancer** — Expected: PASS. Puis capture : `msedge --headless --screenshot=shot.png --window-size=500,900 file:///…/index.html` et vérifier visuellement (supprimer `shot.png` ensuite).
- [ ] **Step 5: `README.md`** : comment modifier les réponses (encoder via `btoa(unescape(encodeURIComponent("…")))` dans la console), et activer GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).
- [ ] **Step 6: Commit** — `git commit -m "feat: page de jeu"`.
