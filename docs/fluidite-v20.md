# Fluidité V20 sans dégrader les modèles — GPT Pro, 26 décembre

Ce lot complète la veille continue de 1beffb9. Aucune quantification, aucun
changement de modèle, voix SIWIS, température de Ministral, budget de 220/260
jetons, contexte, règles de classement ou protections. Aucun APK produit.

## 1. Recherche pédagogique, accélération exacte

Le classement précédent parcourait toutes les fiches à chaque question.
Dans `note`, un titre ne peut obtenir un score positif que s'il partage au
moins un jeton de titre/alias avec la question, ou si une phrase sans jeton
significatif (plusieurs mots) apparaît littéralement. `classe` écarte ensuite
les scores de titre inférieurs à 0,4. Le nouvel index inverse retient exactement
les candidats possibles ; il ne décide pas du classement. Les candidats sont
traités dans l'ordre initial, par index entier, puis l'ancien score et l'ancien
tri sont utilisés sans changement. Les titres sans jeton sont toujours examinés.
Le coût mémoire ajouté est celui de petites listes d'indices, pas une seconde
copie des fiches, ni un modèle supplémentaire.

Le chargeur Vikidia normalise chaque titre une fois au lieu de trois. Il garde
strictement la priorité : titres exacts, titres sans article, redirections,
variantes de pluriel. Aucune donnée n'est enlevée ; textes, restrictions,
illustrations, attribution, recherche et interrupteur parental restent.

**À l'intégration :** après la dernière livraison Claude (testée sur e4b7e26),
ne jamais importer une ancienne version de stitch-knowledge.js. Appliquer le
script aux nouvelles sources, après sauvegarde de la source originale :
```sh
cp stitch-knowledge.js /tmp/lilo-knowledge-before.js
python3 tests-sherpa/optimize-knowledge-search.py stitch-knowledge.js --in-place
node tests-sherpa/test-knowledge-fluidity.cjs . /tmp/lilo-knowledge-before.js stitch-knowledge.js
```
Le script refuse les ancres ambiguës et une modification des fonctions de
score originales. Rejouer les tests pédagogiques après chaque évolution du
score ou du corpus ; ne pas adapter les ancres aveuglément.

**Mesures Node locales sur la branche Claude e4b7e26 :**
- 1 893 fiches ; 16 362 requêtes construites à partir des titres, alias et
  questions existants et des cas ambigus ; 32 724 comparaisons de classements
  complets (toutes fiches et fiches nouvelles) strictement identiques.
- 15 068 ms de classement cumulé avant, 4 067 ms après (3,70×). Pas une
  mesure du dialogue complet ni de la Lenovo. L'index est construit une fois.
- Fixture Vikidia synthétique de 38 579 articles avec collisions, accents,
  articles et redirections : mêmes clés, même ordre, mêmes articles ; 405 ms
  contre 273 ms pour le chargement dans ce run, pas le corpus réel ni Android.
- Tests Claude savoirs, Vikidia, jeux, outils et problèmes réussis (26 000
  histoires, 8 000 dessins, 77 jeux). Aucun changement du contenu de Claude.

## 2. Microphone — réduire le travail du ramasse-miettes

`LiloPcmFrame.java` est une classe confinée au worker français. Une seule
allocation FloatArray de 1600 valeurs par capture ; les lectures courtes
conservent exactement leur taille et ne sont jamais complétées avec des zéros.
La conversion PCM, la somme et la détection d'écrêtage font un seul parcours.
Intrants numériques et seuils identiques ; les échantillons sont toujours
effacés après passage à Sherpa. Le buffer est également nettoyé en finally.
Si les lectures sont complètes à 16 kHz, cela évite environ 64 ko/s
d'allocations temporaires (~230 Mo/h de churn, pas 230 Mo de RAM résidente).
Le modèle, ses hotwords, le gain et le silence ne changent pas.

**Intégration :** importer la classe et le test JVM, ainsi que les quatre
petits ajouts de PilotActivity.kt (garder les changements des autres agents)
et la ligne de copie Java du build-android36.sh. Test reproductible :
```sh
mkdir -p /tmp/lilo-pcm-test
javac -d /tmp/lilo-pcm-test tests-sherpa/LiloPcmFrame.java tests-sherpa/TestLiloPcmFrame.java
java -cp /tmp/lilo-pcm-test com.k2fsa.sherpa.onnx.TestLiloPcmFrame
```
Test JVM local réussi : les 65 536 valeurs PCM signées, 10 000 blocs aléatoires
complets/courts, comparaison bit à bit du PCM et du RMS, écrêtage,
identité du buffer réutilisé et effacement. Intégration Android et mesures
physiques restent à valider.

## 3. Décision : pas de changement Piper

Tests des fichiers SIWIS/Piper exacts de la tablette en local : la réutilisation
d'une instance eSpeak mutable finit par produire une erreur WASM après 138
appels dans le test. Le regroupement de phrases réduit les initialisations,
mais les essais de synthèse complète ne prouvent pas de gain global ; la mise
en cache du module WASM compilé n'en démontre pas non plus. Ces variantes ne
sont donc PAS intégrées. Le worker et tous les paramètres de voix restent
inchangés.

## Contrôle terrain reporté

La Lenovo est utilisée par Élyne. Ne pas interrompre la V19. À la prochaine
installation autorisée par Thierry, mesurer temps fin de question → premier
son et mémoire Android (PSS), avec et sans Vikidia, en conservant les mêmes
réglages et les mêmes scénarios. Vérifier session vocale 10 min, langues,
jeu, explication longue et retour de veille. Ne collecter que métriques et
catégories techniques ; aucune voix ni transcription. Une amélioration sur PC
n'est pas une garantie du résultat sur la tablette.

## Revalidation du lot pédagogique a090cc2 (26 décembre 2026)

Le même script s'applique sans adaptation du moteur sur le fichier Claude
`a090cc2f03daa473dc73b3650a246c4b025b3d4b`. Six suites Claude passent avec
le correctif : savoirs (1 893 fiches, 232 formulations, 19 commandes,
10 questions sans source), Vikidia, jeux, outils, problèmes et cartes.
Comparaison exhaustive avec les dépendances exactes de ce commit :
16 362 requêtes, 32 724 classements identiques, 14 166 ms → 3 730 ms
(×3,80 sur le banc local). Chargement de 38 579 articles SYNTHÉTIQUES :
486 ms → 339 ms ; démarrage 367 ms → 361 ms. Le corpus réel prévu par Claude
est de 7 938 articles. Le test différentiel vérifie désormais également
l'interdiction par défaut, le résultat après accord explicite et le retrait
immédiat de l'accord parental. Ces mesures ne sont pas celles de la Lenovo.
Aucun APK compilé ni installation ; voix et langues à confirmer sur tablette.
