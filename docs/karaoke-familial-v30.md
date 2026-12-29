# Karaoké familial (candidat V30)

Le module est indépendant du lecteur musical. Accès depuis l'accueil CM2 / collège et Ma musique. Le microphone est celui de l'enceinte externe ; le Carnet ne demande aucune autorisation de micro, n'enregistre rien et suspend la veille vocale de Lilo pendant l'atelier.

## Catalogue et usage
- Quatre collections : Mon karaoké, Maman, Mamie, Tous en famille. Catalogue indicatif de 282 entrées (53 enfant, 177 maman, 42 mamie, 10 famille), dont 40 Dalida, 24 Jean-Jacques Goldman et 16 Daniel Balavoine (3 également dans Tous en famille). Wellerman de Nathan Evans est dans l’espace enfant. La sélection musicale est une liste de souhaits, pas une bibliothèque audio. Aucun contenu musical, paroles ou vidéo protégés n'est fourni ni recherché en ligne.
- Import local sous code parent : audio + LRC (ou Enhanced LRC), audio + CDG, MP4 avec paroles incrustées. Une piste instrumentale et une piste chantée optionnelle sont associables si elles ont le même minutage. Les morceaux déjà importés dans Ma musique peuvent aussi être sélectionnés sans télécharger. Le code parent est demandé via le mécanisme existant.
- LRC : ligne active et ligne suivante, mots précisément surlignés si le fichier contient les horodatages Enhanced LRC. Pour les duos, préfixes facultatifs [A], [B], [AB] après le temps de ligne. Pour CDG, rendu graphique local (palettes, mémoire, bordures, tuiles, XOR, scroll, recherche dans le temps). Les pistes ne sont pas séparées automatiquement.
- Lecture, pause, arrêt, recherche temporelle, file d'attente, favoris par collection, vitesse, volume maximal 70 %, plein écran adaptatif et décalage LRC/CDG de ±1,5 s pour l’enceinte Bluetooth (positif : paroles retardées). Les MP4 ont des paroles incrustées qui ne peuvent pas être décalées indépendamment. Le mode Tous en famille inclut les chansons explicitement partagées. Les albums musicaux et playlists existants ne sont pas modifiés.
- Fichiers et favoris par profil dans IndexedDB / localStorage. Conserver les originaux : pas de sauvegarde native supplémentaire pour ces nouveaux objets. Aucun accès réseau, aucune publicité, aucun lien externe. L'atelier s'arrête à la sortie et lors d'un verrouillage ; si le sélecteur système masque la page, un brouillon non enregistré est maintenu masqué et l'adulte doit ressaisir le code parent pour poursuivre.
- Ajout des trois scripts au cache hors connexion ; le build Android copie déjà les scripts JS à la racine.

## Contrôles
`node tests-sherpa/test-karaoke.cjs` : réussi (catalogue, LRC, CDG synthétique, recherche, intégration).
`node tests-sherpa/test-karaoke-browser.cjs` : scénario prêt ; non exécuté dans cet environnement (Chromium système absent, lanceur seul). Ne pas assimiler à une validation sur appareil. Le manuel complet sur tablette inclut import successif avec verrouillage et code parent, MP4, CDG, retour de la veille Lilo, Bluetooth/volume et rotation. Les graphismes CDG sont opaques ; l'instruction de transparence n'est pas utilisée. Aucun APK produit ici.

Fusion : base V29 compilée 4e46028, fichiers karaoké indépendants de stitch-knowledge.js ; le commit de Claude 93b0c89 est un ancêtre du candidat. Restent à appliquer et valider le patch Android piano, la partition/rotation et le numéro de version avant compilation V30 coordonnée.
