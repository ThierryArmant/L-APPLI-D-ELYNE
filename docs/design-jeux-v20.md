# V20 — Présentation des jeux, repères géographiques

Thierry demande de quitter les tuiles emoji et de soigner aussi les écrans de
jeu. Catalogue photo moderne, cartes blanches, titres lisibles, accents de
matière, en-têtes illustrés sobres ; accueil par matière illustré. Les zones
de travail, gestes du stylet, boutons, scores, validations et données restent
identiques. Les pictogrammes qui constituent une réponse pédagogique restent
présents : ils ne sont pas remplacés par des photos génériques.

Géographie : 16 jeux répartis **France (8), Europe (5), Monde (3)**. Le
territoire est annoncé dans l'en-tête des cartes, en plus du titre. Aucune
coordonnée, frontière, règle de zoom ou donnée géographique modifiée.
Les images générées sont des illustrations décoratives, jamais des cartes
de référence : les deux vignettes générées de limites administratives ont
été écartées au profit de paysages. Les cartes de jeu existantes restent la
source pédagogique.

Trois sprites WebP (48 vignettes thématiques, certaines réutilisées sur les
jeux apparentés), total 365 368 octets. Aucun trafic externe, modèle ou
dépendance audio supplémentaire. Le build Android copie déjà les WebP et JS
situés à la racine ; les trois ressources sont ajoutées au manifeste SW.

## Pour intégration
Importer en racine `lilo-game-design.js`, `lilo-jeux-geo.webp`,
`lilo-jeux-matieres.webp`, `lilo-jeux-themes.webp`.
Après les lots Claude et langues :
```sh
python3 tests-sherpa/modern-game-design.py .
node tests-sherpa/test-game-design-logic.cjs .
node tests-sherpa/test-language-voices.cjs .
```
Le script fait des changements ciblés (pages, catalogue, accueil, cache) ;
ne pas remplacer les fichiers d'intégration complets. Si ancres modifiées,
adapter la modification à la version récente. Réviser le numéro de cache
par le mécanisme de version habituel d'intégration.

## Validation
94 tuiles (77 jeux, 16 cartes, voyage des problèmes), 3 territoires,
types/classes de tuiles et ressources locales contrôlés en DOM simulé.
Huit jeux de langues et leurs voix toujours OK ; six suites Claude passent,
dont 296 emplacements et 26 000 histoires. Syntaxe JS OK.
Le vrai navigateur Chromium n'est pas installé dans ce banc : le test
Playwright `test-game-design.cjs` est fourni mais n'a pas pu être exécuté.
Vérifier sur Lenovo la lisibilité à ses dimensions, le zoom de carte, le
stylet, les titres et les défilements, en mode avion. Pas de compilation ni
installation sans accord.
