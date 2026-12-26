# V20 — Deux voix dans les jeux et ateliers de langues

**Décision demandée par Thierry :** expliquer la règle en français, puis la
traduire dans la langue du jeu ; faire entendre le mot choisi et sa traduction
au survol du stylet/souris (ou au toucher de la carte). La voix française
existante reste inchangée. Les modèles déjà prévus sont Alba en-GB et
Sharvard es-ES locutrice F, sans ajout de poids. Les accents choisis dans les
ateliers restent disponibles ; les jeux utilisent par défaut Royaume-Uni et
Espagne.

## Intégration sans écraser les autres chantiers

Le lot est constitué de deux scripts ciblés, à lancer **après** avoir repris
Claude a090cc2 et le correctif d'index de GPT Pro :
```sh
python3 tests-sherpa/route-language-voices.py .
python3 tests-sherpa/bilingual-game-voices.py .
node tests-sherpa/test-language-voices.cjs .
```
Chaque script vérifie les ancres et prépare tous ses fichiers avant écriture.
Si une ancre a changé (par exemple si GPT intégration a déjà ajouté
l'événement), ne pas forcer : adapter le raccord ciblé à la dernière version,
pas de remplacement intégral de index/college/knowledge. Réexécuter le test
sur les ressources réellement copiées dans l'APK. Ne pas compiler sans accord.

## Comportement

- Les huit jeux étrangers : consigne française puis titre et consigne
  en anglais/espagnol, bouton « Consigne » pour réécouter.
- Pronoms (he, she, it, they) : le survol de la carte ou du panier,
  après 300 ms, montre sa traduction sans choisir de réponse et prononce
  le mot affiché. Le toucher de la carte fait de même. Le toucher du panier
  est la réponse : le pronom choisi est prononcé même lorsqu'il est incorrect.
- Paires : mot prononcé et traduit ; aucun survol d'une carte mémoire masquée.
  Remise en ordre : les mots touchés sont prononcés, puis la phrase complète.
  Traductions locales, données explicites ; ne pas inventer un sens absent.
- Ralentissement (bouton tortue), voix de correction dans la langue cible,
  réponse de traduction marquée par Claude sans passage par Ministral.
- Relecture du tuteur : segments français et étrangers du mot visible ;
  les réponses cachées des exercices d'écoute ne sont pas révélées.
- Une séquence est un seul travail audio annulable, avec suspension de veille
  jusqu'à la fin des deux voix. Le worker libère la session précédente avant
  de charger la nouvelle ; pas de double résidence, ni de fallback français
  quand la langue demandée est absente. Aucun service en ligne.

## Validation

Tests de logique sur PC, DOM et backend audio simulés : huit introductions,
survol, sélection, traductions, profil verrouillé, écoute cachée, options de
langue, chargement des trois modèles et phonèmes associés, locutrice espagnole
et annulation. Six suites Claude et test-pilot complet passent aussi.
La Lenovo reste en V19. La vitesse réelle des changements de modèle, le
style phonétique effectif, le survol disponible avec le stylet Lenovo et
l'écoute en mode avion restent à vérifier sur la tablette. Un toucher reste
possible quand le stylet n'offre pas de survol.
