# Laboratoire V18 — suivi pédagogique et classe illustrée

Base : intégration V17 3f791eb. Ne modifie pas les connaissances de Claude ni les moteurs vocaux.
- La mémoire locale par profil utilise les réponses évaluées existantes. Aucun texte libre ni audio.
- Révisions à J+1, 3, 7, 14 et 30 après réussites autonomes à des jours distincts. Aide/erreur remet la notion en priorité. Une série réussie le même jour ne valide pas plusieurs paliers. L'historique ancien sert de point de départ, mais ne compte pas dans le nouveau bilan hebdomadaire.
- Le carnet reste maître de ses niveaux et récompenses. Aucune inférence diagnostique.
- `stitch:progress:v1` et `lilo:learning:v1:0..3` sont protégés par le coffre local V17 ; restauration seulement si la copie active manque. Les remises à zéro volontaires continuent de fonctionner.
- Les exports CM2/collège existants utilisent désormais ACTION_CREATE_DOCUMENT sur Android : le parent choisit l'emplacement, puis peut copier le JSON sur PC. Export séparé de la mémoire de révision; pas encore d'import de ce nouveau format. Les morceaux audio ne sont pas inclus dans ces JSON.
- Assistant illustré : écran large, support à gauche, explication à droite ; en portrait, une colonne. En présence d'un support, le lecteur musical est masqué, sans supprimer son DOM ni sa bibliothèque. Les contrôles d'écoute/arrêt sont conservés.
- Tests Node : toutes les suites V17 et nouvelle suite test-lilo-learning. Pas de compilation Android ni de test visuel réel sur cette branche. Chromium local indisponible. Vérifier la lisibilité, zoom, arrêt, accès musique, sauvegarde vers fichier et maintien du profil sur Lenovo.
- Pour intégration : conserver les modifications de GPT Pro dans PilotActivity.kt ; changements de ce lot limités à EXPORT_PICK, variable exportRequest, traitement exportJson et résultat de sélection. Conserver LiloStore/whitelist, scripts et tests, choisir le cache/version définitifs V18. Ne pas déclencher un nouvel APK intermédiaire.

## Pages d'exercices (retour photo tablette)
- Sur CM2 et collège, largeur utile augmentée en paysage; deux zones réelles, question/consigne/réponses/correction à gauche, tuteur existant et outils à droite. En portrait une colonne. Les identifiants, callbacks et données pédagogiques restent inchangés.
- Niveau compact dans la barre de question, progression de la série juste après; trois choix de difficulté de hauteur égale et texte lisible, une colonne sur petit écran. Corrections ordonnées en étapes numérotées. L'indice écrit est distinct de l'indice de Lilo.
- Aucun indice visuel n'est ajouté automatiquement à une question si cela risque d'en révéler la réponse. Les illustrations pédagogiques restent disponibles dans Lilo et les leçons.
- test-lilo-classroom simule les sorties HTML des deux fonctions d'exercice et vérifie structure, emplacement des aides et syntaxe. Toutes les suites Node passent. Aspect réel à valider sur Lenovo, notamment petits écrans et opérations posées.

## Catalogue de mathématiques
- Fondamentaux en premier : addition, soustraction, multiplication, division (série adaptée de 5 questions), tables 2–12. Choix manuel du niveau et opérations posées conservés dans des blocs dédiés. Au collège, les raccourcis renvoient explicitement aux exercices de base CM2 du même profil : les résultats restent dans le carnet primaire, pas artificiellement attribués au niveau collège.
- Couleurs fixes : bleu automatismes, violet nombres/algèbre, turquoise géométrie, orange grandeurs/mesures, vert problèmes/proportionnalité, rose données/probabilités, jaune logique/algorithmique. Les couleurs ne représentent pas le niveau ou une note. Titres explicites, boutons contrastés, tailles adaptées au paysage et au portrait.
- Conserve les identifiants, fiches, données et parcours existants. Classement des ateliers CM2 et collège testé sans perte ni doublon pour le corpus actuel. Le regroupement des nouveaux titres possède une catégorie de secours. Pas de test visuel réel ni de compilation intermédiaire.
