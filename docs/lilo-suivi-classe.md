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
