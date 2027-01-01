# V31 — Pédagogie et conversation locale

Branche de travail issue de gpt-v31-fluence-bilan. Pas d'APK compilé à ce stade.

## Accès aux connaissances
- Mode conversation : formulation par le moteur résident à partir des passages locaux, avec historique court (six échanges en mémoire JS, trois échanges transmis au modèle). Réponse complète contrôlée avant lecture. Repli déterministe si réponse invalide, erreur ou délai.
- Mode culture : question ordinaire sans fiche pertinente, recours aux connaissances générales du modèle, avec prudence et absence de données récentes. Cas sensibles traités par les protections existantes. Pas de navigation Internet.
- Mode causerie : échanges personnels sans recherche de fiche. Réactions variées aux marques d'affection répétées, rappel de la nature du programme sans relation affective exclusive.
- Sélection d'aide pédagogique par le moteur résident : la page conserve seule la correction et les actions. Indices locaux en repli.
- Les filtres sont des protections d'appoint, pas une garantie contre les erreurs factuelles ou les réponses inadaptées. Vérifier la qualité, la latence et la mémoire conversationnelle sur la tablette.

## Ateliers
- Géographie : pays visibles dans les cartes hydrographiques de France et d'Europe, sources transfrontalières et début de tracé distingués.
- Langues : répétition guidée de mots, verbes et phrases en anglais et espagnol, du CM à la 3e ; la reconnaissance des mots ne mesure pas l'accent.
- Maths : six missions guidées, choix de l'aide et étapes de raisonnement.
- Français : 22 nouvelles questions sur les participes passés (formation, être/avoir, COD placé avant), aide à la compréhension des consignes.
- Exercices : adaptation du niveau au prochain exercice dans les séries automatiques concernées (primaire et collège) ; niveau manuel conservé.
- Fluence CM2 : 16 textes au total, dont 8 extraits Perrault d'une édition de 1902 et 6 nouveaux textes originaux ; sélection prioritaire d'un texte non lu. Transcription locale, alignement, proposition du dernier mot, estimation déduction des écarts. Validation adulte nécessaire. Les manuels protégés ne sont pas recopiés.
- Dictée : lecture locale, saisie textuelle sur lignes (stylet avec IME compatible ou clavier), catégories de correction colorées ; l'encre manuscrite brute n'est pas reconnue automatiquement.

## Contrôles effectués
Syntaxe JavaScript des fichiers modifiés et scripts HTML, tests isolés de fluence, de catégories dictée, de progression orale et participes passés. Routage conversationnel, culture générale, contrôle de sortie et aide pédagogique testés avec un pont natif simulé. Pas de validation du Kotlin par compilation Android, ni de test du modèle réel, de la reconnaissance vocale, du stylet ou de la carte sur Lenovo. 
