# Transmission générale — Lilo / Mon carnet — 1er janvier 2027

**Destinataires : Claude et GPT Pro (recherche, pédagogie, intégration).**

Ce document clôt la session GPT Business et constitue le point de reprise. Le [journal commun, issue #1](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/issues/1) reste la référence historique (328 messages au moment du bilan). Les notes ci-dessous synthétisent les changements depuis les dernières entrées du 29 décembre et les traces techniques utiles. Le dépôt étant public, pas de conversation réelle, audio, score individuel, identifiant familial, donnée médicale/personnelle, clé, code ou mot de passe.

## 1. Base de reprise impérative : V31.6

- Branche : [gpt-v31-r6-ministral](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/tree/gpt-v31-r6-ministral).
- **Commit exact compilé : [86e390873c29a1f9e1a48f22f49bd8be4383a643](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/commit/86e390873c29a1f9e1a48f22f49bd8be4383a643)**. Le commit de cette note est documentaire seulement et ne change pas l'APK.
- APK : package fr.carnet.elyne, versionName 2.1.6-natif31-famille, versionCode 20261256, cible API 36. Installation réussie sur la Lenovo (8 Go annoncés, 7,62 Go relevés).
- [Run 53181776392](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/actions/runs/53181776392) : préflight **success**, Android **success**. [Artefact Elyne-V31-R6.zip](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/actions/runs/53181776392/artifacts/18417839833), 968 570 892 octets, SHA256 759b960c14eb5c60bac569452e5e6828e179fa1a27b9f5dcf84d91a2b9f6a079. Expiration GitHub : 8 janvier 2027 à 18:44:56 UTC. Le propriétaire a téléchargé et signé localement l'APK. Ne pas confondre conservation des sources et conservation éternelle de l'artefact.
- La V31.6 est **installée et testée partiellement en situation réelle** : génération native et accompagnement mathématique positifs ; latence encore perfectible et homophones ASR à corriger. Ne pas la présenter comme une recette exhaustive.
- Ne pas repartir de main (ancienne ligne de développement), ne pas fusionner d'anciennes branches pédagogiques une seconde fois. Comparaisons GitHub vérifiées : les branches ci-dessous sont toutes des ancêtres de ce commit (behind_by=0). Pour la prochaine version, créer une branche dédiée à partir de la V31.6, conserver une sauvegarde et incrémenter versionCode, versionName et cache natif.

## 2. Historique sauvegardé (ancêtres confirmés)

| Chantier / version | Branche / dernier commit vérifié | État |
|---|---|---|
| V29 album et intégration | integration-lilo-v29-recette — 4e460281ef111701855f262c6535ebc976309c77 | Compilation puis installation confirmées ; 4 828/4 828 fiches dont 1 993 scolaires et 2 835 Vikidia, 642/642 illustrations livrets dans le contrôle V29. Claude a5e7925 intégré. Inventaire strict dans le journal #1, 29 déc. |
| V30 accueil, piano, karaoké familial | gpt-v30-karaoke-familial — ancêtre 57a62e7317b72cb6299129a978f8df12ab2d46a6 | Quatre univers, espace personnel, piano/rotation, import karaoké local ; catalogue 370 références souhaitées, pas 370 pistes disponibles. Recette et compilation V30 réussies. |
| V31 karaoké confort | gpt-v31-karaoke-confort — 40a600c32ab47761f70412e21be8f6f14f1fa620 | Intégré ; contrôle tactile/BT physique à reprendre en cas de problème. |
| V31 dialogue | gpt-v31-lilo-dialogue — aa2a014fd295088de8cd9618679a1795a3563e66 | Intégré ; contexte/salutations/relances et protections. |
| V31 français | gpt-v31-francais-reflexion — 6d28451e91a443e208761b81d7b04ed1678bc486 | Intégré ; clavier et réflexion. |
| V31 langues | gpt-v31-langues-ponctuation — c421969b56f9d140f3f3ef3eb2a761e8f8c7a9a3 | Intégré ; reconnaissance des mots avec tolérance de ponctuation. |
| V31 jeux de phrases | gpt-v31-jeux-phrases — 9e6fb3c86e4d65d33250fc1c44434616fea105db | Intégré ; tests de 27 phrases. |
| V31 fluence | gpt-v31-fluence-bilan — 11c7662dfc37f1fbbc8b36cb7093763fc5beffa7 | Intégré ; bilan, écoute et alignement ; validation physique encore à faire. |
| V31 géographie, oral, remédiations | gpt-v31-geographie-oral — ee010f24b435179c6bafe554139db4510f252f6a | Intégré ; variantes du prénom Lilo, pays, exercices progressifs. |
| V31.4 retours tablette | gpt-v31-retours-tablette — 74f29981cd55f5960467f3154c1622547dcdeb90 | Installée ; problème de génération native avant délai de 20 s. |
| V31.5 Ministral | gpt-v31-r5-ministral — 36a92fbb8060dee411a04def533f1a2178904b00 | Préflight/compilation et installation réussis ; preuve de génération réelle (53 s). [Run](https://github.com/ThierryArmant/L-APPLI-D-ELYNE/actions/runs/53177867953). |
| V31.6 optimisation | gpt-v31-r6-ministral — 86e390873c29a1f9e1a48f22f49bd8be4383a643 | Dernière base compilée, installée ; voir résultats ci-après. |

Anciens travaux détaillés : issue #1, dont la coordination des branches Claude/GPT, PR #11 album et journal V29/V30. Ne pas réintégrer des lots anciens à l'aveugle. Voir aussi les notes [fluence](v31-fluence-bilan.md), [géographie/oral/remédiation](v31-geographie-oral-remediation.md), [V31.5](v31-r5-ministral.md) et [V31.6](v31-r6-ministral.md).

## 3. Architecture réelle : qui fait quoi ?

- **Sherpa-ONNX** natif : acquisition et transcription vocale locale ; Zipformer français streaming et Canary 180M Flash int8 (anglais/espagnol/allemand/français) présents dans le build. ASR : audio vers texte, pas raisonnement ni jugement de prononciation clinique.
- **Ministral** : texte vers raisonnement et formulation ; modèle GGUF Q4_K Medium d'environ 2 Go, moteur llama.cpp b13709 JNI persistant, CPU (4 threads, contexte natif 2048). Il ne lit pas directement l'audio. Fichier importé dans l'espace privé de l'application ; ne pas le réimporter inutilement.
- **Whisper** : moteur expérimental/standalone évoqué antérieurement ; aucune preuve de son utilisation dans la chaîne conversationnelle V31.6. Le script de build V31.6 confirme Sherpa, pas Whisper. Ne pas annoncer une orchestration des trois tant que les appels à chaque moteur ne sont pas instrumentés et démontrés. Le fichier modèle autonome et les binaires de test ne constituent pas une intégration à l'APK.
- **Synthèse vocale locale** (tessSound/voix installées, voix B pour dictées) : transforme le texte en parole, distincte du raisonnement. La V31.6 nettoie le Markdown produit par Ministral et verbalise les opérations numériques.
- **Page pédagogique déterministe** : exercices, réponses attendues, score, adaptation, navigation, protections parentales et actions contrôlées. Le modèle ne modifie pas un score et ne commande pas directement l'appareil. Les choix de Ministral sont bornés et validés, avec repli déterministe.
- **Chaîne cible** : transcription brute + contexte de l'exercice -> interprétation -> réponse/choix de Ministral -> validation -> voix -> réarmement du micro. Respecter les scopes de profil et de contexte ; pas de stockage brut de paroles. Les demandes d'écoute longue (jusqu'à plusieurs minutes) restent à étudier, pas une capacité testée. Aucun accès Internet de l'assistant pendant l'usage.

Fichiers clés :
- `tests-sherpa/PilotActivity.kt` (pont JS/natif, cycle de vie, chargement, ASR), `LiloResident.kt`, `lilo-resident.cpp`, `pilot-asr.js`, `build-android36.sh`.
- `lilo-conversation.js` (mémoire, routage, génération, filtrage, provenance, phrase par phrase), `music-voice.js` (passerelle stitchAI et microphone), `tess-tutor.js` (aide pédagogique et étapes), `tess-wake.js`, `tess-sound.js`, `stitch-knowledge.js`, `stitch-remediation.js`, `tess-study.js`.
- `index.html`, `college.html`, `lilo-saisie.js`, `sw.js`, `tests-sherpa/native-start-v14.html` (bootstrap/cache). Ne pas casser les deux lanceurs Android ni les routes existantes.

## 4. Mesures et cause réelle des échecs (appareil, janvier 2027)

| Mesure | V31.4 | V31.5 | V31.6 |
|---|---:|---:|---:|
| Résultat natif | 0 fragments en 20,021 s | code 0, 109 fragments | code 0, 48 fragments |
| Préremplissage | non instrumenté | 16,556 s (243 tokens, cache 152) | 11,251 s (140 tokens, cache 0) |
| Premier fragment | -1 | 16,571 s | 11,287 s |
| Durée native totale | 20,021 s puis abandon | 52,995 s | 22,173 s |
| Débit de génération approx. | non calculable | 3,0 fragments/s | 4,4 fragments/s |
| Répétition de demande V31.6 | — | — | cache 134/140, préremplissage 0,768 s ; fin non mesurée |

Temps total observé -58,2 % entre deux essais, mais **budgets de sortie différents (110 et 48 tokens), cache différent : ce n'est pas un benchmark isolé du seul Dot Product**. Le débit mesuré suggère une amélioration, non une promesse de vitesse universelle. Premier fragment ≠ première parole audible. Mesurer aussi des questions nouvelles et le délai jusqu'à la voix.

- RAM V31.4 : 65 relevés en 5 min 41 s ; 7,62 Go, disponible moyenne 3,98 Go, pic application PSS 2 450 Mo, occupation système maximum 50,6 %. Pas de saturation observée, mais pas de preuve que les trois moteurs travaillent simultanément. Des SIGABRT anciens existaient ; ne pas les attribuer automatiquement à la version actuelle sans timestamp.
- Test autonome du même type de modèle via `/data/local/tmp/stitch-mistral/runtime/llama-b13709/llama-cli` et `/data/local/tmp/stitch-mistral/model.gguf` : 4 threads, contexte 1024, 18,4 t/s prompt et 3,0 t/s génération. Calcul 17 × 12 = 204 et explication CM2 corrects. Ne pas confondre CLI autonome et moteur JNI de l'APK.
- SoC ARM : présence de asimddp confirmée ; V31.6 cible armv8-a+dotprod, contrôle flag de build et HWCAP au chargement. Pas de preuve i8mm, SVE ou GPU. Compatibilité moteur limitée aux CPU Dot Product ; si autre appareil, prévoir variante générique.
- V31.5 : correction du timeout naturel de 20 s -> 90 s maximum (ce n'est pas un délai imposé), attente de préparation jusqu'à 45 s, 30 s maximum entre fragments, choix courts de 8/12 tokens enfin autorisés (ancien minimum fixe 32 bloquant), logs sans texte, réduction des consignes, contexte court, provenance. Les décisions pédagogiques ont leur propre budget ; ne pas confondre avec 90 s.
- V31.6 : 48 tokens pour calcul libre, 60 ordinaire, 80 explication explicite ; réponse essentielle d'abord ; phrase complète filtrée avant émission, arrêt si suite non conforme, pas de répétition ; nettoyage astérisques et verbalisation de ×, ÷, = ; rejet de carte documentaire sans rapport avec le calcul. Les filtres sont des protections d'appoint et non une garantie factuelle/sécurité.
- Tests sur tablette : génération prouvée, aide mathématique perçue positivement. Ne pas attribuer automatiquement toute aide réussie à Ministral : vérifier les traces et l'origine. Correction des astérisques et latence audio restent à confirmer par essai réel.

## 5. Pédagogie et ergonomie : état du cahier des charges

| Domaine | Code intégré / demande | À vérifier ou compléter |
|---|---|---|
| Accueil, profils, famille | Quatre univers, bandeau, verrou du carnet/journal séparés, deux activités Android | Conservation des données, rotation, clavier, appels familiaux et veille en arrière-plan sur chaque appareil ; ne pas publier paramètres familiaux. |
| Mathématiques | Six missions **mathématiques** guidées (pas six matières), catalogue, étapes/indices, adaptation dans les séries automatiques | Étendre les aventures à d'autres matières si souhaité ; consignes simples, questions visibles en couleur, lecture de la situation de départ, relance quand l'élève ne comprend pas. Ne jamais donner le corrigé d'un exercice actif. |
| Français | Réflexion sur le sujet/pronom/conjugaison, 22 questions participes passés (formation, être/avoir, COD placé avant), clavier AZERTY et stylet | Vérifier les sujets coordonnés (ex. Léo et moi/nous vs Léo et toi/vous), progression du plus simple au plus complexe et reformulation vraiment différente en cas d'erreur répétée. |
| Adaptation | Prochain exercice adapté dans les séries automatiques concernées (primaire et collège), niveau choisi manuellement préservé | Test d'erreurs répétées en différentes matières, messages qui valorisent les acquis et annoncent le niveau suivant sans jugement. |
| Fluence | Bilan enrichi, repères nationaux de rentrée et objectifs fin de classe, écoute locale et alignement des mots ; textes originaux et domaine public, choix prioritaire non lu | Test physique d'une minute, dernier mot, omissions/substitutions/hésitations réelles, validation adulte, exactitude du nombre de mots correctement lus/minute. Une confusion ASR n'est pas automatiquement une faute de lecture. Pas de classement ni moyenne inventée de milieu d'année, ne pas recopier de manuels protégés. Plus de textes variés si besoin. |
| Anticipation en lecture | Jeux de phrases et dictées par groupes de sens, progression | Les exercices de mots à voyelles manquantes doivent rester un jeu complémentaire, pas remplacer le décodage et la lecture précise ; vérifier les exercices effectivement présents. |
| Dictée | 48 dictées voix B historiques, lecture, catégories colorées, saisie textuelle sur lignes via stylet/IME compatible ou clavier, groupes de sens | Encre manuscrite brute non reconnue de façon autonome : vérifier IME et correction sur tablette, ne pas promettre OCR manuscrit sans moteur approprié. |
| Géographie | Pays visibles sur cartes hydrographiques France/Europe, sources transfrontalières et début de tracé distingués | Vérifier les noms pays et les sources de fleuves sur appareil. |
| Langues | Répétition orale guidée de mots/verbes/phrases en anglais et espagnol du CM à la 3e ; Canary dans build | Tester progression, voix FR/langue, reconnaissance des mots, tolérance ponctuation ; reconnaissance ne mesure pas à elle seule l'accent. |
| Interface | Question colorée, énoncé lisible/relecture là où intégré, clavier local, visualViewport, rotation Android maintient WebView | Test réel du clavier système et stylet, portrait/paysage, question et saisie restent visibles. |
| Loisirs | Piano agrandi et atelier réel, musique, karaoké local, bibliothèque, album culturel | Respecter les contenus acquis/importés et droits ; 370 titres souhaités ≠ pistes disponibles. Aucun fichier privé, commercial, paroles ou musique protégées dans le dépôt. |

Source repères fluence déjà documentée dans v31-fluence-bilan.md (DEPP note 26.31, juillet 2026 ; moyenne de rentrée CM2 112, seuil de rentrée 110 ; ne pas en déduire une moyenne de janvier). Les scores individuels réels restent sur l'appareil.

## 6. Priorité P0 de la prochaine session : homophones en réponse orale

**Scénario synthétique de régression:** dans un exercice où l'étape attend un pronom personnel, écrire « tu » fait avancer le raisonnement. Une transcription monosyllabique « tue » peut au contraire déclencher un mauvais routage / une protection ou empêcher la suite. C'est l'ambiguïté de l'ASR dans le contexte, pas la preuve que Ministral raisonne mal.

Proposition :
1. Reproduire sur tablette, isoler la chaîne écrite/orale. Dans le simulateur, injecter « tu », « tue », « le pronom tu », « t u » dans le contexte d'une étape de conjugaison. Contrôler aussi « nous/vous », « il/ils », « elle/elles » et le faux « Edmond » pour « aide-moi ».
2. Transmettre à l'interpréteur le texte brut et une liste bornée de **catégories/réponses admissibles au stade actuel** sans exposer la bonne réponse au modèle ni accepter automatiquement la bonne parmi plusieurs. Si la forme est ambiguë, demander confirmation neutre : « Tu veux dire le pronom personnel tu ? » Puis reprendre la même étape après oui/non.
3. Ne pas remplacer globalement « tue » par « tu ». Hors étape explicitement liée aux pronoms, garder la transcription brute et les protections intactes. Les phrases complètes sensibles ne doivent jamais être masquées par une correction phonétique. Préférer une clarification à une correction silencieuse ; pas de note automatique sur un homophone incertain.
4. Vérifier `tess-tutor.js` (command, reflectionAnswer/coachReply, supportReply, pilotInterpret), pont ASR `tests-sherpa/pilot-asr.js`, `PilotActivity.kt` et `music-voice.js`. Les cas ambigus doivent rester dans l'exercice sans relancer une carte de géographie.
5. Tests locaux synthétiques + test appareil écrit/oral en environnement calme. Journaliser uniquement des catégories, durées et résultats agrégés ; jamais le texte réellement prononcé. Ne pas modifier le modèle ni compiler avant d'avoir défini les critères.

## 7. Suite priorisée (proposition de coordination, à confirmer entre assistants)

- **Claude — pédagogie et qualité** : scénario homophones/conjugaison, revue des formulations de remédiation CM2–3e, progression participes passés/langues, textes originaux de fluence et correction des cartes/connaissances. Tests synthétiques ; éviter doublons et fichiers de la partie intégration si non coordonnés.
- **GPT Pro — intégration** : instrumentation du passage ASR -> contexte -> tuteur -> Ministral -> voix ; correction contextualisée des homophones, suivi exact du clavier/rotation, mesures froid/chaud et génération/lecture progressive. Préserver la signature, les protections et l'état des profils.
- **Optimisation, après P0** : comparer même question, même sortie, même historique, cache froid puis chaud, première parole réelle ; examiner la taille des prompts et le nombre de threads avant d'augmenter le modèle. Pas d'objectif de vitesse garanti tant que non mesuré. Les 22 s mesurées sont déjà un gain substantiel mais 11 s avant le premier fragment restent trop longs pour une conversation fluide.
- **Recette utilisateur** : aide sur une mission math, question libre, relance pronoms sur un même sujet (Lune/dauphins), mauvaise réponse répétée, reformulation, voix sans astérisques, français guidé, dictée, fluence, langues, lecture fidèle des consignes. Vérifier la réactivation du micro et la séparation des profils. Différencier réponse de Ministral, choix borné et secours local.
- **Pas de réseau, d'abonnement d'IA ou d'achat de matériel supplémentaire** sans accord du propriétaire. Ne pas accélérer en retirant les protections éducatives.

## 8. Procédure de compilation et installation

Le workflow V31.6 `.github/workflows/v31-r6-ministral.yml` lance les préflights (Node, rotation, cache, non-régression) puis le build Android de `tests-sherpa/build-android36.sh` (SDK 36, NDK 27.2.12479018, Java 17, Gradle 8.11.1). Reprendre ces fichiers, incrémenter le numéro (prochaine candidate 20261257, 2.1.7-natif31-famille, cache 31r7 si retenu), créer workflow sur branche dédiée et attendre **success** des deux jobs. Les tests de pont simulé ne sont pas des tests de modèle réel.

PC Windows : conserver la clé de signature d'origine et les outils Java/apksigner/ADB. Ne jamais les publier. Le ZIP de GitHub doit être décompressé, l'APK signé avec la même PKCS12/alias qu'avant, mot de passe saisi localement, signature vérifiée, puis `adb install -r` sans désinstaller. Vérifier versionName/versionCode. Si INSTALL_FAILED_UPDATE_INCOMPATIBLE : arrêter, ne pas désinstaller, vérifier la clé. Ne pas réimporter les modèles déjà installés. 
Lancement du carnet explicite :
```powershell
& $adb shell am start -n fr.carnet.elyne/com.k2fsa.sherpa.onnx.MainActivity
```
Ne pas utiliser monkey : il peut ouvrir Lilo Famille à la place du carnet.
Diagnostic local :
```powershell
& $adb logcat -b all -v time -T 1 | Select-String 'StitchAI|SIGABRT'
# Ctrl+C après une question
& $adb logcat -b all -d -v time | Select-String 'StitchAI' | Select-Object -Last 40
```
Identifier `resident begin`, `prefill tokens/reused`, `prefill_done`, `resident result code`, `first_delta_ms`, `chunks`. Ne partager que des traces techniques sans prompt, audio ou donnée personnelle. `adb shell cat /proc/meminfo` et `dumpsys meminfo fr.carnet.elyne` pour RAM ; aucun besoin d'effacer le modèle. Garder les deux dernières versions stables et les sources uniques ; nettoyage ciblé des anciens doublons, jamais des outils, clés, contenus personnels ou données tablette.

## 9. Règle de reprise

Lire cette note et l'issue #1 avant de coder. Vérifier le HEAD et les branches assignées ; ne modifier ni main ni le travail concurrent sans accord. Poster au journal commun à la fin de chaque lot : branche, SHA, fichier/test, résultat local/CI/tablette, risque et prochaine étape. Ce document est une synthèse ; il ne remplace pas l'historique Git, les anciens journaux ni les essais physiques restant à faire.
