# Transmission V31.5 — 1er janvier 2027

Base V31.4 : 74f29981cd55f5960467f3154c1622547dcdeb90 (gpt-v31-retours-tablette).
Branche de travail : gpt-v31-r5-ministral ; package fr.carnet.elyne ; version 2.1.5-natif31-famille, code 20261255. Ne pas désinstaller l'application ni recréer la clé de signature.

## Observations sur la tablette
- 65 relevés en 5 min 41 s : RAM totale 7,62 Go, disponible moyenne 3,98 Go, pic application 2 450 Mo, occupation système maximum 50,6 %.
- V31.4 : resident_ms=20021 first_delta_ms=-1 chunks=0 ; réponse de secours.
- Moteur autonome llama.cpp b13709, modèle Q4_K Medium de 2 Go, contexte 1024, 4 threads CPU : 18,4 tokens/s en préremplissage, 3,0 tokens/s en génération ; 17 × 12 = 204, explication correcte en CM2. Le test autonome ne prouve pas l'égalité des configurations du moteur intégré.

## Corrections
- Temporisation conversation naturelle : 90 s au total, 30 s maximum entre fragments, annulation et conservation éventuelle des seules phrases complètes. Retour visuel dès la génération, validation intégrale avant lecture enfant ; pas de diffusion de texte non contrôlé.
- Consigne native raccourcie, deux sources maximum en conversation, deux derniers échanges complets (quatre messages), pas de sources inutiles en culture/causerie.
- Vérification de l'état résident à chaque vraie question, attente de préparation jusqu'à 45 s, sans pénaliser les salutations.
- C++ : suppression du seuil erroné de 32 tokens pour les choix courts (8/12) ; logs avant/après préremplissage et code de génération, aucun texte de l'enfant journalisé.
- Calcul libre et relances sur un sujet : priorité à la conversation, quiz et commandes explicites protégés. Secours arithmétique limité aux opérations binaires entières reconnues exactement, provenance distincte.
- Pont natif, modèle, applicationId et données inchangés ; nouveau cache et bootstrap, code de version augmenté.

## Vérification
Tests locaux : régression V31.5 avec moteur simulé, pont conversation historique et pilote, catalogue maths, migration cache/données, rotation, syntaxe JavaScript et shell. Les autres contrôles et la compilation native sont déclenchés par le workflow. Aucun test sur tablette de la V31.5 à ce stade.

Recette tablette : 17 fois 12 (écrit puis oral), pourquoi la Lune brille, quelle est sa taille, je n'ai pas compris, éléphant violet ; contrôler les logs StitchAI resident begin/prefill/result, first_delta_ms et chunks. Comparer les temps et la RAM à la V31.4. Ne pas réimporter les modèles si déjà présents.
