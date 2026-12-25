# Lilo : feuille de route du moteur conversationnel local
## V15
- Réveil natif inchangé (pont 14), bootstrap actualise le service worker sans effacer les données. APK version 20261229.
- Le routage vers une série CM ou collège active le tuteur et garde l'écoute après correction, avec « question suivante ». Les tables ciblées utilisent le quiz oral. Les ateliers spécialisés (dictée, fluence, langues, lecture) nécessitent encore un audit séparé de continuité.
- Les lettres explicitement épelées permettent un choix unique; une forme homophone seule ne prouve pas l'orthographe. La transcription « Edmond » demande confirmation. Une question interdisciplinaire connue interrompt temporairement l'exercice sans enregistrer une tentative.
- La recherche des fiches retire les formulations de politesse et demandes génériques; les unités de temps bénéficient d'une clarification. La connaissance reste bornée aux fiches, le modèle actuel ne génère pas librement.
- Voix française SIWIS moyen, embarquée dans la compilation à partir du dépôt Piper v1.0.0, fiche de modèle incluse. B3 reste secours, son pack fournit toujours le moteur de phonémisation. La qualité et la vitesse doivent être évaluées sur la tablette.
## Chantier moteur suivant
Le code natif chooseAI lance un nouveau processus llama-cli à chaque choix. Il ne maintient ni contexte conversationnel, ni cache KV; le prompt lui demande uniquement un numéro. Augmenter les fiches ne suffit pas à rendre le professeur conversationnel.
1. Prototyper llama.cpp Android en JNI, chargement de GGUF une fois, contexte borné, génération en flux. Pas de socket, pas de permission INTERNET.
2. Ajouter un routeur indépendant du texte: répondre, aider, clarifier, changer de sujet, reprendre l'exercice. Les actions autorisées sont vérifiées par le carnet, jamais exécutées directement depuis la génération.
3. Recherche locale sur fiches et synonymes avec score et ambiguïté explicite; éventuellement embeddings locaux légers après mesure de mémoire.
4. Fournir au modèle les extraits vérifiés, niveau et état d'exercice, derniers tours en mémoire vive, consigne de ne pas inventer. Les faits douteux restent à clarifier; aucun enregistrement vocal ni envoi externe.
5. Évaluer démarrage, mémoire, premier token, première phrase, débit, ANN, erreurs de transcription, reprise et annulation. Sur les 8 Go de RAM (environ 4 disponibles lors d'une mesure), pas de promesse GPT avant mesure. Prévoir un modèle plus petit si nécessaire. Examiner LiteRT-LM comme alternative à comparer, sans convertir inutilement le modèle actuel avant test.
6. Actions sensibles / autorisations / code parental restent hors de portée du modèle. Contenus GPT/Claude produits au développement à partir d'exemples synthétiques, sans données personnelles.
