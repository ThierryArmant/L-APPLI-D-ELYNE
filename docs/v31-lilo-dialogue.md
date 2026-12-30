# V31 — Lilo : dialogue continu (30 décembre 2026)

Base : V31 confort karaoké, commit 40a600c32ab47761f70412e21be8f6f14f1fa620.
Branche réservée : gpt-v31-lilo-dialogue. Aucun changement de répertoire musical ni des données locales.

## Incident constaté sur la tablette
- « Je t’aime » aboutissait à une réponse documentaire sans fiche.
- « Qu'elle est le dinausore le plus d’angere » aboutissait à la cathédrale d'Angers.
- Le dialogue devait rester utilisable même pendant le démarrage ou l'absence du modèle natif.

## Corrections
- Priorité aux échanges du quotidien avant la recherche de fiche, hors exercice et après les contrôles de sécurité.
- Session en mémoire vive, relances et prise d'initiative adaptée aux réponses et aux sujets choisis.
- Traitement local immédiat, utilisation du moteur Ministral seulement s'il est prêt ; faits tirés des passages relus.
- Corrections phonétiques locales ciblées et réponse prudente sur les dinosaures, sans transformer les vraies requêtes sur Angers.
- Préservation des commandes musicales, du micro, des exercices, des codes et du soutien par un adulte.
- Pas de stockage permanent des confidences ; le carnet de questions non résolues reste réservé aux questions.

## Vérification
- Syntaxe JS, scripts HTML principaux, ancien test V16 du pont vocal et nouveau test V31 de dialogue : réussis localement.
- Recette complète et compilation Android : à exécuter par GitHub Actions.
- Test réel requis sur Lenovo, notamment conversation vocale durant plusieurs tours et changement de sujet.
- La génération de phrases conversationnelles reste encadrée ; aucun accès Internet ni service payant supplémentaire.
