# V31 — Fluence : bilan enrichi et écoute locale

Base : gpt-v31-jeux-phrases.

- Bilan dynamique : repère de rentrée, moyenne nationale de rentrée 2025, objectif de fin de classe, écart en mots/minute, précision (avec adulte), comparaison même texte/mode, conseils phrasé et compréhension.
- Source : DEPP, note d'information 26.31, juillet 2026, figure 1 : https://www.education.gouv.fr/sites/default/files/document/deppni-2026-31fluence-de-lecturepdf-518870.pdf ; CM1 98, CM2 112, 6e 128, 5e 136, 4e 146. Seuils de rentrée : 90, 110, 120, 130, 140. Pas de moyenne de milieu d'année interpolée, ni de classement individuel.
- Deux modes supplémentaires : assistant vocal à l'écoute, seul ou avec adulte. Sherpa natif écoute en français, localement et seulement à la demande ; le chrono débute quand le micro est prêt, stop au terme de la lecture. La veille est suspendue pendant la capture.
- Alignement déterministe entre transcription finale et texte jusqu'au dernier mot indiqué ; ignore accents et ponctuation pour le rapprochement. Affiche mots possiblement substitués/non reconnus, estimation après écarts (non vérifiée), avertissement en cas de faible concordance. L'adulte valide le nombre d'erreurs réelles. Pas d'enregistrement audio ou de transcription brute dans le suivi ; pas d'appel à Ministral pour le calcul. Ministral n'est pas le moteur audio ; l'interprétation actuelle est déterministe.
- Tests locaux Node : syntaxe, positionnement, précision, progression, substitution, omission et transcription insuffisante : OK.
- À vérifier sur tablette : microphone, bruit ambiant, lecture complète d'une minute, arrêt et reprise de veille, ergonomie tactile. APK non compilé à ce stade ; intégrer la branche au prochain assemblage.
