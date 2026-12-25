# Lilo — audition de voix françaises, objectif « grande sœur »

**Aucune livraison APK.** V17 reste la référence. Le chantier voix est indépendant des expérimentations micro V18 ; ne pas fusionner avant validation humaine. Objectif perceptif : voix féminine claire et chaleureuse, évoquant une adolescente/jeune grande sœur, dynamique sans caricature, débit pédagogique. C'est une personnalité fictive, pas l'identité ni la voix d'une mineure réelle. Aucun enregistrement d'Élyne ou d'un autre enfant, aucun clonage. Le moteur final doit être complètement hors connexion sur tablette.

## Ce qui existe déjà

Le worker `tess-engine-worker.js` charge **SIWIS medium v1.0.0** comme voix française prioritaire Android (`language-voices/fr-FR/`), alors que son commentaire documente B3 UPMC. Le pack B3 de secours contient le modèle UPMC Jessica, locutrice 0 (SHA256 vérifié dans `tess-sound.js`). La hauteur de lecture est déjà 1 ; Piper commande principalement durées phonémiques, variation de bruit/longueur et pauses, pas un âge ou une hauteur précise. Le réglage actuel borne le bruit et la variabilité temporelle à des valeurs assez étroites. Un modèle mieux adapté doit être choisi avant de retoucher le timbre.

## Modèles à comparer

| Modèle | Rôle | Compatibilité et licence |
|---|---|---|
| SIWIS moyen v1.0.0 | Référence V17 et deux variantes de rythme | Modèle Piper ONNX mono-locuteur, jeu SIWIS CC BY 4.0 |
| UPMC B3, Jessica (0) | Comparer la voix B3 exacte et deux variantes | Modèle Piper ONNX à deux voix ; jeu UPMC CC BY-SA 4.0 ; modèle et config vérifiés par les SHA256 du pack actuel |
| MLS français moyen v1.0.0 | 125 voix possibles dans un seul modèle, présélection de timbres | Piper ONNX 76,7 Mo, 22 050 Hz, jeu MLS CC BY 4.0 |

Le modèle peut être compatible ONNX sans être compatible avec le phonémiseur WebView actuel ; les candidats doivent ensuite passer tests en APK et contrôle mémoire. Ne pas proclamer un âge ou genre acoustique d'une voix MLS : aucune métadonnée de ce type vérifiée ; la présélection par fondamentale médiane n'est qu'un tri de hauteur, pas un classificateur d'âge, de genre ou de qualité. Les 125 extraits restent consultables ; choix par écoute humaine. Nous ne mélangeons pas des embeddings de personnes ni n'accélérons le lecteur audio pour imiter un enfant.

## Audition reproductible

CI distincte (Linux, Python 3.11, Piper 1.6.1 CPU, Parselmouth 0.4.6). Téléchargements des trois modèles/fiches **sur CI uniquement** puis génération sur le CPU local du runner avec phrases génériques préparées ; aucune requête de synthèse à un service distant, aucune donnée personnelle envoyée. Vérification SHA256 pour MLS et B3 ; SIWIS sur le tag utilisé par V17 et SHA256 enregistré ; crédits et licences conservés. Comparaison non bit-à-bit avec APK : phonémiseur/ORT desktop différents, niveau normalisé pour ne pas préférer automatiquement le volume.

`Lilo-Audition-Voix` : fichiers WAV identifiés par lettres (écoute à l'aveugle), grille CSV avec naturel, jeunesse du timbre, chaleur, diction et rythme sur 5 ; correspondance technique à ouvrir seulement après notation. `Lilo-Audition-MLS-125` : 125 extraits courts et index, pour rechercher d'autres timbres si la présélection ne convient pas. Le script présélectionne jusqu'à huit voix sur plusieurs intervalles de fondamentale médiane, puis deux styles naturels/dynamiques pour les plus prometteuses sur le seul critère de tri acoustique. Les textes contiennent une salutation, une question, un fait scientifique, une fraction, un encouragement et une relance. Les deux styles gardent les paramètres du modèle dans des bornes prudentes ; débit légèrement accéléré seulement sur certaines phrases, pauses adaptées, aucune modification fréquentielle de la voix.

### Décision

1. Écouter à l'aveugle avec Thierry et, si elle le souhaite, Élyne : choisir 2 ou 3 lettres sur le naturel, le confort et la compréhension. Ne rien décider sur la seule fréquence fondamentale.
2. Sur les finalistes, écouter une explication longue, interrogations, prononciations de noms, liaisons, dates, opérations, accent français. Mesurer premier mot, lecture progressive, interruptions, changement de langue, reprise micro après synthèse, RAM et autonomie en dialogue avec Ministral. Préserver règle anti-écho. Tester sans réseau.
3. N'embarquer **qu'un seul modèle français** retenu en remplacement éventuel, conserver le secours hors ligne. Faire vérifier la compatibilité modèle JSON/phonémiseur, les licences des données et la mise à jour non destructive. Si aucun candidat ne convient : étudier une alternative native française avec TTS local, sans promettre une voix d'âge précis ni augmenter RAM avant mesure. Pas de nouvelle APK pour chaque essai.

Sources : [SIWIS](https://huggingface.co/rhasspy/piper-voices/tree/v1.0.0/fr/fr_FR/siwis/medium), [UPMC B3](https://huggingface.co/rhasspy/piper-voices/tree/03b8afc6a42ab34599a268d00c874e0024f4345c/fr/fr_FR/upmc/medium), [MLS](https://huggingface.co/rhasspy/piper-voices/tree/v1.0.0/fr/fr_FR/mls/medium), [API Piper 1.6.1](https://github.com/OHF-Voice/piper1-gpl/tree/v1.6.1).
