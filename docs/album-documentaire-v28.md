# Album documentaire V28 — chantier en cours

## Charte éditoriale
- Reconstitutions générées seulement pour les animaux disparus, clairement indiquées comme telles. Elles ne sont pas des preuves photographiques, et les couleurs sont interprétatives.
- Animaux actuels, monuments, personnalités, lieux et planètes : photos/document astronomique sous licence libre ; portrait historique ou document d'archive identifié quand aucune photo n'existe. Ne pas remplacer un portrait historique par une invention.
- Sciences, français, mathématiques, langues et méthodes : schémas/exemples si cela explique mieux qu'une photo. Pour la fiction et les sujets ambigus : ne pas inventer ni reproduire une illustration protégée.
- Vérifier le sujet, le format, la licence et l'attribution avant publication. Pas de photo obtenue par recherche automatique directement affichée sans validation. Aucun téléchargement Internet sur la tablette : WebP locaux 1280 × 800.

## Inventaire de départ
1 976 fiches originales + 2 840 articles Vikidia = 4 816 fiches, 4 785 clés distinctes (certains titres scolaires sont présents à plusieurs niveaux). `node outils/inventaire-album.cjs > inventaire.json` produit le décompte et la liste à jour, incluant les clés mutualisées. Ce n'est pas le nombre de photos à produire : de nombreux exercices requièrent un schéma ou une carte.

## Lots
- Dinosaures : 35 reconstitutions validées visuellement ; 12 fiches transversales de la collection, préhistoire humaine et autres sujets encore à examiner.
- Lot 01 : 71 sujets candidats, 59 photos retenues après contrôle, 12 à reprendre ; 4 fiches Vikidia supplémentaires mutualisent une photo existante correspondant exactement au sujet.
- Lot 02 : 116 articles propres à Vikidia, 67 photographies retenues, 49 à reprendre (images inexistantes, licences non confirmées, montages, cartes ou dessins non adaptés).
- Lot 03 : 38 sujets biographiques, 33 documents retenus (16 photos, 17 portraits peints, gravures, objets historiques). Les 5 autres sujets restent à rechercher. Les pièces numismatiques et les représentations non attestées sont clairement étiquetées.
- Bilan : 194 fichiers WebP (35 reconstitutions, 142 photos, 17 documents historiques) ; 4 clés mutualisées ; 198 fiches couvertes, dont 71 articles Vikidia. 26,7 Mo pour le registre et ses images. Les 4 618 fiches restantes sont à examiner, pas nécessairement à illustrer par une photo. 66 candidats non retenus sont répertoriés dans les fichiers de contrôle sous `outils/photos/`.
- Suite : parcourir l'inventaire par collections et lots, valider les sujets, remplacer les candidats refusés, et réviser les schémas scolaires. Photos de sujets historiques authentiques, archives, objets, paysages, sport, instruments, arts, sciences. Aucun résultat de recherche non contrôlé ne doit entrer dans l'APK.

## Outils
`collecter-images-commons.py liste.json dossier` (Pillow requis, accès Wikipedia FR et Wikimedia Commons) obtient des candidats à partir d'une liste de correspondances exactes ; conserve les métadonnées et écarte les licences non validées. Un champ optionnel `commons` peut désigner explicitement un autre fichier Commons choisi pour un sujet. Relire les images et le crédit, puis donner à chaque image acceptée l'état `validée visuellement` dans le fichier de contrôle. `valider-images-commons.py dossier controle.json [racine]` ajoute seulement les images approuvées, refuse les écrasements. `node tests-sherpa/test-album-images.cjs` vérifie les ressources et les crédits. La source et la licence figurent dans `cartes/index.json`, accessibles dans la carte et la réponse. Les photos ne sont pas doublées d'un dessin enfantin ; pour les dinosaures, le dessin de taille/époque peut rester utile.

Pas de validation sur tablette ni de compilation V28 à ce stade. Ne pas modifier le candidat V27 R2.
