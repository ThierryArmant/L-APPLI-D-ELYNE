# Lilo — laboratoire de la chaîne vocale V18 (hors ligne)

Parent : candidat phonétique `f67461ec7f4e51d3de0655896e6c1def3df61bed`. Ne pas fusionner dans V17. Le laboratoire ne modifie ni le stockage scolaire, ni les filtres de réveil, ni les échanges Ministral, ni les exercices de langues. Aucun nouvel accès réseau ou droit Android ; aucun enregistrement, transcription conservée, audio exporté ou identification vocale. Ne jamais écouter pendant la synthèse de Lilo : conserver la suspension existante et le bouton d'arrêt. Le traitement d'écho ne remplace jamais cette protection.

## Diagnostic de départ

- Le matériel Lenovo fixe la sensibilité physique. Le système peut choisir une source, une configuration et un prétraitement distincts. Le modèle ASR ne reçoit pas des données audio avant l'ouverture du micro.
- Candidat précédent : AudioRecord MIC 16 kHz mono, tampon ≥0,5 s ; mesure RMS toutes les 100 ms. VAD de timing fixe 0,008 (environ -42 dBFS RMS), 4000 échantillons de calme (~250 ms, quantification par trame). Sherpa règle 2 = 0,85 s, distincte du délai de secours JS 850 ms après speechend. VAD ne coupe jamais les échantillons.
- Le navigateur/JS suspend déjà l'écoute quand la synthèse l'exige et renouvelle la veille périodiquement. Si le début d'un mot est perdu lors de cette transition, comparer les événements de démarrage et le délai jusqu'à la première lecture ; ne pas supposer que le gain est en cause. Un défaut de reconnaissance phonétique chez l'enfant peut résulter de la modélisation acoustique, de la prononciation ou du bruit : ne pas appliquer un pitch-shift. Un modèle mieux adapté à la parole d'enfant serait une étape séparée avec évaluations locales et licence vérifiée.

## Profils de test réversibles (aucun gain imposé)

| Profil | Seule option explicitement modifiée par rapport à V18 | Question à vérifier |
|---|---|---|
| baseline | MIC, 0,008, 0,85 s, aucun effet explicitement demandé | Référence |
| speech | VOICE_RECOGNITION | La source dédiée donne-t-elle un meilleur signal ? |
| communication | VOICE_COMMUNICATION, sans changer AudioManager.mode | Le constructeur propose-t-il une meilleure chaîne pour la voix ? Peut activer certains traitements automatiquement. |
| noise | NoiseSuppressor demandé sur MIC | Bruit de pièce, voix faible conservée ? |
| gain | AutomaticGainControl demandé sur MIC | Voix faible/à distance, bruit ou saturation accrus ? |
| echo | AcousticEchoCanceler demandé sur MIC | Écho résiduel ; pas de barge-in, pas de capture pendant TTS. |
| soft | Seuil de timing 0,004 (~-48 dBFS), sans amplifier l'audio | Détection de parole douce; ne modifie pas les trames ASR. |
| fast | Sherpa règle2 0,65 s (contre 0,85) | Délai réel, mots finaux, pauses de l'enfant ? |

L'APK démarre toujours en **baseline** si le choix n'existe pas. Au lieu de supposer que les effets existent sur Lenovo, vérifier `available`, `previously_enabled`, `control`, code de retour et `enabled` ; si indisponible, l'effet n'est pas appliqué. Un effet présent par défaut via le constructeur n'est pas désactivé arbitrairement. Repli MIC si une source alternative ne s'initialise pas ; un échec au démarrage effectif reste pris en charge par le mécanisme de récupération V18. Les journaux indiquent le profil demandé et la source obtenue. La sensibilité matérielle en dBFS à 94 dB SPL peut être inconnue ; ne pas l'interpréter comme mesure du niveau de la voix. RMS est mesuré **après** éventuel traitement Android, pas en SPL.

### Choisir un profil (réservé au parent/testeur avec ADB)

Cette APK de laboratoire est une compilation debug, distincte de la V18 initiale, même identifiant d'application. Avant toute installation, vérifier signature et mise à jour non destructive. Ne jamais désinstaller ni effacer les données. Ne pas utiliser ceci dans une version de production ; pas de menu pour l'enfant. Fermer correctement l'échange en cours, arrêter le micro, quitter l'application et s'assurer que les progrès sont sauvegardés, puis avec PowerShell dans le dossier platform-tools :

```powershell
.\adb.exe shell "run-as fr.carnet.elyne sh -c 'printf %s speech > files/lilo-audio-lab-profile'"
.\adb.exe shell am force-stop fr.carnet.elyne
# Puis rouvrir l'application sur la tablette ; modifier speech par le profil souhaité.
.\adb.exe logcat -s LiloAudioLab StitchWake
```

Pour revenir à la référence, remplacer `speech` par `baseline` et relancer l'application. Les autres données restent intactes. Si `run-as` échoue, ne pas contourner ni désinstaller. Le seul fichier supplémentaire ne contient que l'identifiant du profil. Ne publier que les agrégats, jamais les paroles, identifiants de périphérique ou audio. Le journal rapporte route/type (pas d'adresse), nombre de microphones et sensibilité déclarée si disponible ; chaque session française rapporte RMS faible/fond approximatif, saturation, délais/temps de décodage, avec distinction veille/dialogue. Un niveau de fond moyen sur trames sous seuil n'est qu'un proxy et dépend du profil.

## Plan d'essais progressif (hors ligne)

1. V17 puis V18 initiale : protocole de référence, 20 appels à 1 m et 20 à 3 m par voix adulte et enfant, 10 min de conversation normale (négatifs « test », « thèse », « Lilo et Stitch »), 5 appels après synthèse, porte fermée et ambiance normale. Garder mêmes conditions.
2. Sur laboratoire : passage court 5 appels doux à 1 m + 5 à 3 m, adulte/enfant, puis 5 phrases (avec pause médiane et mots finaux) par voix. Commencer baseline, speech, noise et gain ; garder uniquement les candidats dont effet est actif et sans régression. Essayer soft séparément et fast séparément. Écho : comparer echo et communication, en particulier après fin de synthèse et musique de fond, sans réactiver le micro pendant que Lilo parle. Refaire 5 appels juste après indicateur de veille. L'absence de faux réveils et le bouton arrêt sont non négociables.
3. Refaire le protocole complet uniquement sur le ou les deux profils prometteurs, dans une pièce calme puis avec bruit normal. Noter compte de réveils, faux réveils, phrases intégrales (compte, aucune transcription), latence perçue/mesurée, et coupures de fins/pauses. Les conditions (volume, position, orientation) restent identiques. Une voix aiguë n'est pas nécessairement faible : mesurer les deux situations séparément.
4. Promouvoir uniquement des gains reproductibles sans dégrader les voix douces, l'autonomie, la stabilité ni le dialogue. Les effets peuvent amplifier le bruit, supprimer des consonnes ou ne rien faire : aucun réglage combiné ou définitif avant les résultats. Si nécessaire, envisager une estimation de bruit adaptative ou un modèle enfant-local plus tard. Ne modifier ni le volume global ni la fréquence de l'entrée par supposition.

| Profil / voix | Faible 1 m /5 | Faible 3 m /5 | Phrases intégrales /5 | Fin coupée /5 | Faux réveils /10 min | Reprise après TTS /5 |
|---|---:|---:|---:|---:|---:|---:|
| baseline adulte | | | | | | |
| baseline enfant | | | | | | |
| candidat adulte | | | | | | |
| candidat enfant | | | | | | |

Sources techniques : [AudioSource](https://developer.android.com/reference/android/media/MediaRecorder.AudioSource), [NoiseSuppressor](https://developer.android.com/reference/android/media/audiofx/NoiseSuppressor), [AutomaticGainControl](https://developer.android.com/reference/android/media/audiofx/AutomaticGainControl), [AcousticEchoCanceler](https://developer.android.com/reference/android/media/audiofx/AcousticEchoCanceler), [AudioRecord](https://developer.android.com/reference/android/media/AudioRecord), [MicrophoneInfo](https://developer.android.com/reference/android/media/MicrophoneInfo).
