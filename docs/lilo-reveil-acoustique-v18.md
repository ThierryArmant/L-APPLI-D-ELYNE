# Réveil de Lilo — candidat acoustique V18 (expérimental)

Base V17 assemblée : `3f791ebc086d1dd96b833ba293f755ee58903a92`. Ne pas fusionner dans V17 et ne pas installer ce candidat avant d'avoir mesuré V17.

## Changements et limites

- Zipformer FR Sherpa-ONNX v2.0.4 : utiliser `modified_beam_search`, 4 chemins, score contextuel initial modéré 1,2. Seuls les flux d'écoute de réveil reçoivent les trois expressions pré-tokenisées « Lilo », « Lilou », « Coucou Lilo ». Les dialogues ne reçoivent pas de biais lexical, mais passent eux aussi au décodage beam (un seul modèle résident en RAM) : contrôler précision, CPU, latence, autonomie. Les exercices de langues restent inchangés.
- Générer les mots-clés uniquement lors de la compilation, depuis le [tokenizer d'origine](https://huggingface.co/shaojieli/icefall-asr-commonvoice-fr-pruned-transducer-stateless7-streaming-2023-04-02/tree/fc345f5daa9e07fcf588e845b0d964b49dc11124/data/lang_bpe_500) et le [vocabulaire de l'export](https://huggingface.co/shaojieli/sherpa-onnx-streaming-zipformer-fr-2023-04-14/blob/main/tokens.txt). Empreinte SHA-256 épinglée et validation de chaque ID du tokenizer. Runtime : asset absent/invalide => greedy sans biais. Aucun téléchargement, aucun enregistrement, aucune transcription conservée par ce changement.
- Tampon AudioRecord d'au moins 16 000 octets (~500 ms), lecture de 1 600 échantillons (~100 ms). Toutes les trames arrivent au décodeur ; l'indication de parole ne filtre pas l'audio. Cela évite de perdre des trames pendant des retards modérés, sans prétendre capter du son émis avant l'ouverture du micro.
- Conserver sans modification le filtre texte V17 et son arrêt/anti-auto-réveil : « test », « thèse », « Lilo et Stitch » restent des tests négatifs. Le modèle peut néanmoins transcrire incorrectement une phrase ; seule une mesure acoustique permet de vérifier les faux positifs.
- Diagnostics locaux `StitchWake` : délais d'ouverture/première lecture, intervalle maximal entre lectures, nombre de trames, trames audibles/saturées, RMS crête, temps de décodage. Aucun extrait ni texte reconnu dans ces nouveaux journaux. Ne pas publier de journal contenant des données personnelles. Effacer les buffers temporaires ; aucune écriture audio.
- Identifiant d'application, stockage privé `filesDir/lilo-data-v1`, progression, répertoires, règles de sécurité, modèle IA, réponses longues, contenu et filtres V17 conservés. Version candidate : 2.0.4-natif18-experimental. Aucun désinstall/clear ; vérifier compatibilité de signature avant mise à jour.

## Protocole comparatif (sur tablette, hors ligne)

D'abord V17, puis V18 une fois compilée et vérifiée. Même tablette, endroit, orientation, bruit ambiant et niveau de volume. Tester une voix adulte et celle d'un enfant séparément, sans enregistrer. Laisser l'indicateur confirmer la veille entre appels, ne répéter le mot qu'au début de l'essai suivant. Pour chaque série de 20 : 10 « Lilo », 5 « Lilou », 5 « Coucou Lilo », dans le même ordre sur les deux versions. Compter succès si réveil sans répétition avant 5 secondes ; noter séparément toute activation tardive. Réaliser aussi quelques appels après une réponse parlée terminée, une fois la veille visiblement rétablie; contrôler qu'aucune réouverture ne se produit pendant la lecture de Lilo.

| Version | Voix | 1 m /20 | 3 m /20 | Faux réveils /10 min | Reprise après parole /5 |
|---|---|---:|---:|---:|---:|
| V17 | Adulte | | | | |
| V17 | Enfant | | | | |
| V18 | Adulte | | | | |
| V18 | Enfant | | | | |

Pour chaque voix, 10 min de conversation normale (sans vouloir appeler l'assistant) : insérer « test », « thèse » et « Lilo et Stitch », compter toute activation, et noter les auto-réveils pendant la synthèse vocale. Essayer aussi les demandes « Lilo explique Saturne », arrêt par bouton, exercice en anglais, conversation française en plusieurs tours, mise en arrière-plan et réouverture. Si le biais dégrade la précision du dialogue, ralentit fortement l'appareil ou augmente les faux réveils, ne pas promouvoir V18 ; ajuster le score ou revoir l'isolation du décodeur.

Optionnel : observer *uniquement* les agrégats techniques à l'aide d'ADB avec `adb logcat -s StitchWake`, sans partager de traces personnelles. Ne pas conserver d'audio. Le résultat pertinent est le taux de réveil par voix/distance, pas le seul succès des tests Node/Python.

## Validation avant diffusion

Les six tests synthétiques du générateur de mots-clés et les tests du filtre texte V17 ne prouvent pas la reconnaissance acoustique. La compilation Android doit encore vérifier le vrai tokenizer, l'API native Kotlin/JNI, le contenu de l'APK, les tests de régression hérités et l'absence de permission INTERNET. La fiche de mesures est à remplir après installation sécurisée sur tablette. Ne pas déduire une amélioration réelle tant que ces mesures ne sont pas faites.
