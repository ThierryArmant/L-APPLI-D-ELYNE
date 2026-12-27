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

## Lot 04 – état intermédiaire du 27 décembre 2026
- 781 sujets sélectionnés pour la recherche documentaire (197 nature, 140 personnages, 365 géographie, 79 autres), listes dans `outils/photos/lot-04-*.json`.
- 118 images du lot nature et 80 portraits du lot personnages contrôlés visuellement et intégrés ; 9 associations supplémentaires vers un sujet illustré équivalent. Bilan : **405 / 4 816 fiches couvertes (8,4 %), 392 fichiers uniques** dont 286 photos, 70 documents authentiques, 35 reconstitutions d'animaux disparus et 1 schéma documentaire. 42,2 Mo de WebP au total.
- Le lot personnages n'est que partiel, géographie et autres non encore contrôlés. Wikimedia a renvoyé HTTP 429 avec Retry-After de 600 s : attente respectée. Les candidats rejetés ou absents ne sont pas déclarés couverts.
- Les 198 nouveaux WebP sont rangés dans 38 packs JSON locaux dans le dépôt, sans réencodage ; SHA-256 par fichier dans `cartes/index.json`. Le build Android déploie les WebP et retire les packs du dossier de staging au moyen de `outils/deployer-packs-album.py`, donc pas de doublon dans l'APK. La version web sait lire les packs localement si le WebP n'est pas directement présent.
- Tests : lecture des 392 images (y compris les packs sans fichiers WebP dupliqués), extraction des 198 WebP, relecture des 392 fichiers après extraction : OK. Pas de compilation Android ni de test tablette.
- Générer les planches avec `outils/planches-controle-album.py`, puis appliquer les décisions avec `outils/appliquer-controle-album.py` avant validation. Les fichiers sources/attributions et licences sont enregistrés dans l'index.

## Lot 05 – NASA, astronomie et observations de la Terre
- 35 images NASA/ESA ou de missions scientifiques officielles ajoutées après contrôle des sujets, des crédits et des conditions d'usage pédagogique ; 12 associations supplémentaires, soit **452 / 4 816 fiches (9,4 %) et 427 ressources visuelles uniques**. Bilan : 306 photos, 85 documents, 35 reconstitutions et 1 schéma.
- Les photomosaïques, vues multispectrales et assemblages scientifiques sont identifiés comme documents ; aucune vue inventée d'un objet réel. Les photographies mal lisibles ont été écartées. Crédit complet et source au niveau de chaque image. Sources : NASA Image and Video Library, NASA Science, [NASA Media Usage Guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) et [ESA/Hubble](https://esahubble.org/public/copyright/) pour les images concernées.
- Test de présence et d'extraction des 427 fichiers : réussi. La V27 R2 n'est pas modifiée et aucun APK V28 n'a été compilé.

## Lot 06 – fin de la première collection de personnages
- Les 140 sujets ont été traités après la levée de la limitation Wikimedia : 122 images candidates, 119 réellement validées dont les 80 du lot 04. Les 39 dernières images et une association supplémentaire sont intégrées. Total : **492 / 4 816 fiches (10,2 %), 466 ressources**, dont 326 photos, 104 documents, 35 reconstitutions et 1 schéma ; 323/2840 articles Vikidia. 45,8 Mo de WebP. La géographie est le prochain lot documentaire.
- Contrôle complet de lecture et extraction hors connexion OK. Pas de compilation ni de test matériel Android.

## Lot 07 – capitales (27 décembre 2026)
- Pour éviter les drapeaux et collages fréquemment choisis par Wikipédia, recherche de photographies à partir des entités Wikidata liées aux articles exacts (propriété P18), puis vérification des fichiers et des métadonnées sur Wikimedia Commons. 55 candidatures examinées ; 52 photographies identifiées, lisibles et sous licence acceptée, 3 rejetées (voir `outils/photos/lot-07-capitales-controle.json`). Trois associations strictement équivalentes (Londres, capitale de l'Angleterre et Paris). Total : **547 / 4 816 fiches (11,4 %), 518 ressources** dont 378 photos, 104 documents, 35 reconstitutions et 1 schéma ; 55,4 Mo de WebP.
- Les cartes géographiques de repérage restent affichées dans la fiche détaillée lorsqu'une photo est disponible, à condition qu'il existe une véritable carte pédagogique (et non un pictogramme générique). Test des 81 cartes de capitales réussi.
- Tests logiciels : intégrité des 518 ressources et extraction des packs WebP locaux, puis validation des fichiers extraits ; test des collections et syntaxe JS réussis. Pas de compilation Android ni de test matériel. La V27 et les données de réponses Vikidia ne sont pas modifiées.
- Suite : compléter les capitales rejetées ou encore sans photo, les pays et les départements ; la préparation documentaire via Wikimedia est en cours, les candidats non validés ne font pas partie du bilan.

## Lot 08 – capitales, pays, départements et grandes villes
- 175 candidatures documentaires supplémentaires (Wikidata et Wikimedia Commons) examinées : 144 photos validées, 3 associations mutualisées, 18 rejetées après contrôle visuel et 10 refusées techniquement (licence, crédit ou résolution). Chaque légende précise le monument, la ville, le paysage ou la préfecture effectivement photographié. Les cartes de localisation restent complémentaires. Contrôle détaillé : `outils/photos/lot-08-geo-controle.json`.
- **694 / 4 816 fiches couvertes (14,4 %), 662 ressources** : 522 photographies, 104 documents, 35 reconstitutions et 1 schéma ; 203/422 fiches de géographie illustrées, 79,9 Mo de WebP au total. Les photos mutualisées illustrent un lieu pertinent pour chacune des fiches, sans laisser croire qu'une vue seule représente tout un pays.
- Intégrité de l'index, lecture des 662 ressources, extraction des packs et vérification des fichiers extraits : OK. Les 81 cartes de capitales demeurent disponibles. Aucune compilation ou validation matérielle Android. Aucun changement de la V27 ni du contenu des réponses Vikidia.
- Les autres fiches de géographie restent à documenter (sujets non associés à une image libre dans les métadonnées, homonymes, candidats rejetés). Les autres collections restent à poursuivre ; ne pas assimiler sélection de candidats et validation.

## Lot 09 – départements, géographie et Vikidia
- 107 sujets préparés, dont 95 candidatures documentaires : 72 images retenues après contrôle (62 photographies, 10 documents dont portraits et imagerie satellitaire), 9 rejetées visuellement, 14 refusées techniquement et 12 sans candidature adaptée. Voir les décisions par sujet dans `outils/photos/lot-09-controle.json`. Les légendes nomment notamment Gordes pour le Vaucluse, la citadelle de Besançon pour le Doubs, les lieux historiques, les portraits peints et les vues satellitaires.
- **766 / 4 816 fiches couvertes (15,9 %), 734 ressources** : 584 photos, 114 documents, 35 reconstitutions et 1 schéma ; 235/422 fiches de géographie et 363/2 840 articles Vikidia. 90,9 Mo de WebP locaux. Les 4 050 fiches restantes incluent les schémas à contrôler et les images à rechercher ; aucune validation automatique.
- `node outils/plan-album.cjs > plan-album.json` fournit désormais une file de travail exhaustive, reproductible à chaque évolution de l'index, avec une orientation proposée pour chaque sujet, le type de dessin disponible et l'historique des candidatures. Les orientations sont des heuristiques à relire, pas des décisions éditoriales ou une validation des dessins. Le test `node tests-sherpa/test-plan-album.cjs` confirme la concordance avec l'inventaire pour chaque fiche. Les 620 fiches classées en schémas/exemples scolaires sont encore à examiner, de même que les 2 079 fiches demandant une orientation manuelle.
- Intégrité des ressources, déploiement des packs, contrôle après déploiement et test des cartes de capitales : réussis. Pas de modification de la V27, des réponses Vikidia ou de compilation/test matériel Android.
