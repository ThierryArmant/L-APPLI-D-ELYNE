# V24 — Prononciation réactive dans les jeux de langues

**Retour tablette du 27/12 :** le mot arrive trop longtemps après le toucher.
En V23 le clic utilise le moteur Piper de dialogue : un chargement ou changement
de modèle (français ↔ anglais/espagnol) et une inférence en cours peuvent
retarder la parole. Le toucher d'un pictogramme sans lettres ne produisait pas
toujours le mot associé. Le délai de 300 ms concerne uniquement le survol
souris/stylet, pas le toucher ; il est conservé contre les déclenchements accidentels.

## Changement ciblé

- Les huit jeux Anglais/Espagnol utilisent un petit catalogue de voix déjà
  calculées à la **construction de l'APK** : mots, pictogrammes, phrases,
  consignes bilingues, retours et boutons de lecture lente pertinents.
- Le catalogue est extrait du code réellement embarqué (254 extraits en V23).
  Piper Alba en-GB, Sharvard es-ES (locutrice F) et SIWIS fr-FR, mêmes
  modèles que V23, paramètres proches ; phonétisation de la version Python
  susceptible de différer légèrement du moteur WASM. Aucune voix en ligne.
- Le manifeste est lu depuis appassets (fichiers embarqués). Quand le mot
  est connu, la lecture passe directement par Web Audio, sans attendre le
  worker ni vérifier le pack B3. Les extraits décodés récents restent en
  RAM (8 MiB / 64 extraits maximum). Même contrôles de profil, d'écoute,
  d'annulation et de reprise de veille de Lilo. Si un extrait manque,
  retour au moteur Piper habituel, sans changer l'accent. Pas de nouvelle
  permission, de connexion ni de donnée enregistrée.
- Un toucher sur un pictogramme prononce son mot dans sa langue ; le
  survol ne dévoile pas une carte masquée du jeu mémoire. On garde le
  principe de sélection des paires et leur score. Le nouveau toucher
  annule la lecture précédente pour éviter une file de mots tardifs.
- Pour les dialogues libres, les autres disciplines et les accents
  sélectionnés dans les ateliers, aucune modification du moteur.

## Intégration

Base V23 Famille bad8c36. Reprendre le diff limité dans tess-sound.js,
english-course.js, les quatre raccords de paires dans stitch-knowledge.js
(attention à la branche piano de Claude), et le générateur, ses tests et
l'étape de build-android36.sh après les téléchargements de modèles.
Les extraits WAV et manifeste sont générés dans les assets Android avant
assemblage, pas stockés dans le dépôt. Le contrôle final APK doit vérifier
leur présence. Budget maximal 64 MiB compressibles. Aucun changement de
signature ni de version installée, aucun déploiement.

## Recette
- Test Node de logique : images des quatre jeux illustrés, mémoire masquée,
  lecture directe malgré un worker occupé, absence d'inférence/contrôle de
  pack pour un mot connu, enchaînement bilingue, répétition, clics successifs,
  masquage de l'application, fallback dans la bonne langue.
- CI indépendante : synthétiser les clips avec les vrais modèles et vérifier
  chaque fichier et clé de catalogue. Le test simulé n'est pas une mesure
  acoustique. La compétence réelle de la voix, l'APK signé et la vitesse
  sur Lenovo restent à vérifier.
- Cible terrain : début audible en moins de 300 ms pour une carte connue,
  y compris premier clic au milieu d'une consigne ; tester mode avion,
  anglais/espagnol, appuis rapides, écoute lente, correction et réveil.
  Mesurer au moins 10 clics (premier, répétitions et changement de langue)
  et noter médiane/pire cas. Ne pas annoncer une latence mesurée avant essai.
