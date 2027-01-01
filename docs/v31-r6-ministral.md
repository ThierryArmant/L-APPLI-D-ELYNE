# Transmission V31.6 — optimisation de Ministral (Lenovo)

Base : V31.5 / 2.1.5-natif31-famille, commit 36a92fbb8060dee411a04def533f1a2178904b00.
Nouvelle version : 2.1.6-natif31-famille, code 20261256 ; applicationId, stockage et modèles inchangés.

## Mesure réelle V31.5
resident_ms=52995 ; first_delta_ms=16571 ; chunks=109 ; code=0.
Préremplissage : 243 tokens, 152 déjà en cache, 16 556 ms.
La génération fonctionne mais le délai est inadapté à un échange ordinaire. Dot Product confirmé par /proc/cpuinfo (asimddp) sur la tablette cible.

## Modifications
- Cible GGML armv8-a+dotprod, contrôle du flag de compilation et vérification HWCAP avant chargement du moteur. Ne pas utiliser cette variante IA sur une tablette sans ASIMDDP. Aucune hypothèse i8mm, SVE ou GPU.
- Réponses courtes : 48 tokens pour calcul libre, 60 pour une demande ordinaire, 80 pour une explication ou histoire explicite ; résultat essentiel en premier. Prompt raccourci.
- Lecture dès qu'une phrase complète atteint le filtre local, avec contrôle du cumul. Pas de fragments bruts prononcés ; annulation et arrêt en cas de réponse non conforme, pas de répétition des phrases déjà lues. Les filtres restent limités et ne remplacent pas la supervision parentale.
- Suppression du Markdown avant affichage et synthèse ; opérations numériques prononcées (fois, égale, plus, moins, divisé par).
- Exercices : les calculs explicites ne déclenchent plus de recherche documentaire approximative ; une fiche hors sujet doit avoir un mot de sujet pertinent en commun. Le tuteur revient au raisonnement sans donner le corrigé en cours.
- Cache 31r6, mise à jour sans désinstallation. Pour ouvrir directement le carnet : adb shell am start -n fr.carnet.elyne/com.k2fsa.sherpa.onnx.MainActivity.

## Recette
Tests de régression locaux réussis sur le pont simulé. Le workflow compile et exécute les contrôles complets. La vitesse réelle doit être mesurée après installation. Garder la V31.5 en secours.
Sur tablette : comparer resident prefill_done ms, first_delta_ms, chunks et délai jusqu'à première parole pour 17 fois 12 puis question sur la Lune ; vérifier absence d'astérisques, maintien du contexte et exercice en cours.
