# V31 — Langues, 31 décembre 2026

Demande de Thierry : reconnaître les mots sans pénaliser leur ponctuation. La correction commune anglais/espagnol, traduction et reconnaissance orale ignore les signes et tolère les apostrophes/traits d’union omis. Les mots, leur ordre et les accents restent contrôlés. Les exercices de français (hors traduction), de mathématiques et la dictée gardent leur fonctionnement. Le cache est actualisé. 17 cas de test unitaires vérifient les deux modes. La recette Android et l’installation sur tablette restent à vérifier.

Base : V31 français/clavier/réflexion, commit 6d28451e91a443e208761b81d7b04ed1678bc486.

Correctif jeux de phrases : les jeux « Construye la frase », « Build the sentence » et « Remets la phrase en ordre » ne génèrent plus de tuiles de ponctuation. La phrase modèle complète reste affichée et lue. Le moteur de jeu a été testé sur 27 phrases du catalogue, sept cas ciblés et une erreur d’ordre. Les dictées et exercices spécifiques d’orthographe ne changent pas.
