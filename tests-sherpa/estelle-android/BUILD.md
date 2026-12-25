# Estelle 24L FP32 — raccordement bêta V18

Le moteur Rust de la branche voix a déjà passé les tests Linux privés de réseau et compilation ARM64. Le nouveau répertoire `tests-sherpa/estelle-android/` apporte le raccordement. Ne **pas** écraser `PilotActivity.kt`, `LiloStore.kt`, les travaux de réveil/audio ou les données pédagogiques. Le patch est appliqué aux fichiers copiés dans le projet de compilation, avec ancres strictes. Les éventuels conflits d'ancrage font échouer le build plutôt que perdre les modifications.

## Assemblage par GPT intégration

1. Importer les répertoires `tests-sherpa/estelle-native/` et `tests-sherpa/estelle-android/` de la branche voix. Ne pas importer les anciens workflows laboratoire dans le build final si inutiles.
2. Dans `tests-sherpa/build-android36.sh`, après copie de `PilotActivity.kt` vers `MainActivity.kt` et des assets carnet, avant les tests et Gradle, appeler :
   ```bash
   bash "$ROOT/tests-sherpa/estelle-android/install-android.sh" "$ROOT"
   ```
   Conserver l'ensemble des modifications des autres branches. Conserver SIWIS/Piper et le pack B3 existant, ainsi que l'applicationId, les données privées et la signature habituelle. Le patch de Gradle conserve le PIE ARM64. Le build télécharge les poids et vérifie leur digest ; **aucun téléchargement à l'exécution**.
3. Après compilation, le contrôle APK doit vérifier les entrées `lib/arm64-v8a/liblilo_estelle.so`, `assets/estelle-24l/model.safetensors`, `tokenizer.json`, `estelle.safetensors`, `notices/NOTICE.txt`. Exécuter le test `test-native-sound.cjs` contre le JS final (déjà appelé par le script). Vérifier que la permission INTERNET reste absente. La page de démarrage et le versionCode V18 relèvent de l'intégration.

## Fonctionnement

- Uniquement français FR : Estelle FP32 24L, même poids et preset public que l'audition. Les autres langues et le moteur Piper de secours restent inchangés. Nouveau bridge Android `StitchVoice` limité à l'origine locale, page principale ; UI reste compatible avec `tessSound.speak`, `.stop`, `.prepare`. Le pont ne conserve aucun texte, audio ou donnée personnelle. Pas de service réseau. Les métriques sont numériques (état, délais, compte d'échantillons/underruns).
- Modèles en assets de l'APK, environ 703 Mo supplémentaires. Copie atomique vérifiée vers un dossier app-private propre à Estelle, sans effacement de données ni accès aux vidéos/musique. Prévoir environ 1,4 Go supplémentaires à l'installation et première préparation (APK + copie). Cache existant vérifié, aucune écriture audio. Modèle natif chargé à la demande et gardé 45 s au maximum après la dernière lecture ; libération pause, arrêt explicite, pression mémoire ou erreur. Réserve prudente : mémoire disponible au-dessus du seuil Android + 2 150 Mio avant démarrage (à calibrer sur la vraie tablette, pic Linux ~1,90 Gio). Ne pas contourner en cas de mémoire basse.
- Flux PCM 24 kHz mono via AudioTrack ; un bloc à la fois, sans écriture sur disque. Le callback `done` est émis après consommation des trames par AudioTrack, non à la fin de génération. `stop` pause/flush puis détruit le processus pour interdire tout son périmé ; la prochaine requête recharge alors le modèle. Le micro natif ne démarre pas pendant la lecture, et l'ancienne capture est libérée avant le premier PCM. Pas de barge-in vocal. `slow` explicite via vitesse 0,82 et hauteur inchangée.
- Repli SIWIS/Piper explicite si panne **avant** le début sonore (le pack B3 préexistant est nécessaire au worker). Pas de répétition automatique si panne après début de lecture. Le mode de secours est identifiable dans l'indication de voix. Les expressions mathématiques courantes sont verbalisées uniquement pour la synthèse, le texte affiché reste intact. Prononciation à évaluer.

## Essai Lenovo (mode avion) après assemblage

Mise à jour **sans désinstallation ni effacement**, vérifier espace libre, puis ouvrir le carnet, attendre « Estelle FP32 · prête hors connexion ». Faire une conversation, une phrase longue, une dictée, expressions mathématiques, anglais, commande arrêter / répéter plus lentement, changer de page/profil, interrompre et reprendre, relancer après mise en arrière-plan. Contrôler que les vidéos, livres, musiques et progrès sont conservés. Comparer avec V17, relever `adb logcat -s LiloEstelle` (métriques uniquement) et mémoire de l'app sans exposer de données. Le premier démarrage peut être nettement plus lent (copie et vérification 703 Mo) ; le débit et la mémoire ARM64 doivent être mesurés. Si Estelle bascule au secours pour manque de mémoire, ne pas annoncer un succès de la voix sur Lenovo.
