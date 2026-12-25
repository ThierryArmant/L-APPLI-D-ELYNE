# V12 – Lilou, continuité de la conversation

Branche expérimentale issue de la V11 installable. Le fonctionnement reste hors connexion, sans stockage de la parole ou des dialogues libres. Le contexte de la notion et la dernière réponse sont en mémoire de session, réinitialisés au changement de profil, de classe ou à la fermeture du dialogue.

## Fonctionnement
- Réponses immédiates à partir des 530 fiches de connaissances, 31 fiches de remédiation et 8 familles d'adaptations déjà embarquées.
- Relances naturelles interprétées selon la notion active : reformuler, répéter, comprendre l'utilité, donner un exemple, s'exercer, corriger, demander une question. Les commandes de navigation, de musique et de protection restent déterministes.
- Une demande anaphorique imprécise peut déclencher une sélection locale Ministral parmi des interventions vérifiées (méthode, exemple, prérequis, clarification). Le modèle ne produit pas encore une réponse libre, et aucune commande n'est exécutée directement par lui.
- Réponse locale de secours en cas d'indisponibilité ou de dépassement du budget de temps. La commande native annulée est terminée ; mesure de la durée dans le journal StitchAI, sans transcription ni contenu.

## Validation
130 combinaisons notion/relance, plus scénarios de correction, quiz, répétition, choix de profil et garde-fous. Les essais logiciels ne mesurent pas la reconnaissance micro ni la qualité réelle de Ministral. Pour la suite : mesurer RAM, temps au premier mot, réussite du réveil et naturel de la voix sur tablette. Ne pas promettre un temps inférieur à trois secondes avant les mesures. Une vraie génération pédagogique avec validation factuelle, un moteur d'inférence résident et un banc d'évaluation de 500 scénarios indépendants restent à réaliser.
