# Savoirs pédagogiques et culturels de Lilo (V16)

Branche `claude-pedagogie-lilo`, issue de la V15 `7b7d6b0`.
Fichiers modifiés : `stitch-knowledge.js`, `stitch-remediation.js`, tests et cette page.
Aucun changement au réveil vocal, au moteur Android, à la synthèse vocale, à `index.html`, `college.html` ou `sw.js`.

## Comment Ministral utilise ces savoirs
Les fiches ne modifient pas le modèle. Pour chaque question, `search` retrouve les fiches utiles, et le routeur les transmet au modèle comme sources. Tout reste sur la tablette.

    stitchKnowledge.search(question, {grade:'CM2', subject:'', limit:3})
    // → [{id, g, s, title, rule, ex, src, score}]

- `rule` et `ex` tiennent ensemble en 350 caractères.
- Tableau vide : aucune source fiable. Le modèle doit le dire et ne rien inventer.
- `id` est stable tant que le niveau, la matière et le titre ne changent pas. Les nouvelles fiches commencent par `savoir-`.
- `score` sert à classer. Ce n'est pas une probabilité.

`find` reste compatible : les 530 fiches de la V15 gardent la priorité sur leurs notions.

## Contenu
- 779 fiches nouvelles, soit 1 309 au total : espace (chaque planète, étoiles, constellations, astronautes), dinosaures, humains de la Préhistoire, histoire de France de l'Antiquité à nos jours, rois et présidents, culture générale, capitales, toutes les matières du CM1 à la 3e, méthodes de travail.
- 22 remédiations nouvelles (53 au total) : prérequis, trois étapes, entraînement, correction.
- 7 aides nouvelles (15 au total) : confusion b/d, gauche et droite, tables, instruments de géométrie, copie, peur de se tromper, longues consignes. Elles répondent à un besoin exprimé, jamais à un diagnostic.

Les textes sont originaux. Aucun manuel, dictionnaire ou encyclopédie n'a été recopié. La liste des notions de 5e, 4e et 3e a été comparée aux programmes de français et de mathématiques du BO n° 10 du 5 mars 2026, applicables en 5e à la rentrée 2026, en 4e en 2027 et en 3e en 2028.

## Compréhension des enfants
- Hésitations retirées : « euh », « dis Lilo », « tu sais pourquoi… ».
- Relances : « j'ai rien compris », « je pige pas », « c'est trop dur », « nan », « encore un ».
- Quiz : une réponse juste est acceptée avec ou sans article, en lettres ou en chiffres.
- Les commandes (musique, leçons, retour) ne sont pas interceptées.

## Récits explicites
Une centaine de fiches ont un champ `recit` : une histoire complète, en phrases simples, lue en entier par la réponse directe. `search` le renvoie aussi (900 caractères au plus). Pour ces questions, préférer le récit à un résumé trop court.

## Dessins
Toutes les fiches ont une illustration, dessinée en SVG sur la tablette. Aucune image téléchargée, aucun appel réseau, aucun texte du modèle dans les dessins.
- `liloDessins.draw(card)` renvoie le SVG ; `liloDessins.render(host, card)` l'insère. `stitchKnowledge.show` l'appelle déjà.
- 64 scènes avec personnages, reprises par d'autres fiches de la même période ; planètes, constellations, cartes simplifiées, frises, corps humain, schémas de maths, phrases en couleurs.
- `liloLoupe.ouvrir(card)` : plein écran, zoom au doigt, boutons, clavier. Pour Saturne : plongée animée jusqu'aux grains de glace. C'est une image de synthèse.
- Si `liloVisuals` (photos de la NASA) est présent, la photo passe en premier pour Saturne et le voyage reste proposé.
- Pendant un quiz, l'image est masquée (`quiz:true`), car elle pourrait donner la réponse.
- `prefers-reduced-motion` coupe les animations.
- Les scènes sont imaginées : costumes et décors sont simplifiés, les visages ne sont pas des portraits. Les cartes ne sont pas à l'échelle.
- Les émojis dépendent de la police de la tablette : à vérifier sur l'appareil.

## Entraîneur (`liloExos`)
Exercices de maths, de français et d'histoire, du CM1 à la 3e. « Interroge-moi en maths », « entraîne-moi sur les équations », « fais-moi un quiz de français » lancent dix questions.
- Maths et conjugaison : nombres et verbes tirés au hasard, réponse **calculée**. Le modèle de langage n'intervient jamais.
- Trois paliers par notion. Le palier ne change qu'après cinq questions : 4 ou 5 réussites sans aide font monter, 3 maintiennent, 2 ou moins font redescendre.
- Une erreur donne un indice et répète la question ; la deuxième donne la réponse et l'explication, puis un exercice inédit du même genre.
- Erreurs fréquentes : `err:[[résultat, message]]`. Le message n'apparaît que si la réponse est exactement ce résultat (« C'est l'aire. Le périmètre, c'est le tour »). `liloExos.erreur(exercice, réponse)` renvoie ce message ou une chaîne vide.
- Problèmes de CM, de 6e-5e et de 4e-3e : opération à choisir, données inutiles, étapes, raisonnement à l'envers.
- Pour un autre moteur de séries : `liloExos.themes()`, `fabrique(titre, palier)`, `juge(exercice, réponse)`, `erreur(…)`, `attendu(exercice)`. Les notions à revoir (suivi local existant) passent d'abord.
- Réponses acceptées : chiffres ou lettres, « moins 3 », « 2,5 » ou « deux virgule cinq », « 3/4 » ou « trois quarts », `5x + 3` ou « cinq x plus trois », numéro ou texte d'un choix.
- Conjugaison à l'oral : si le son est juste mais l'écriture différente, la réponse est validée et l'orthographe montrée.
- `createSession().exercice(profil)` renvoie l'exercice en cours ; `quiz:true` reste vrai pendant la série.

## Jeux de cartes (`liloCartes`)
Seize jeux tactiles, au doigt, au stylet ou à la souris : fleuves, rivières, villes, régions, départements, montagnes et mers de France ; pays, capitales, villes, fleuves et mers d'Europe ; continents, océans et capitales du monde ; suivre un fleuve de la source à l'arrivée.
- `liloCartes.ouvrir(id)` ou `ouvrir('menu')` ; `fermer()`. `answer` renvoie `jeu:id`, et `show` ouvre le jeu. Les fiches de géographie proposent un bouton « Jouer ».
- Événements sur `document` : `lilo-jeu-parole` (`detail.texte`, à lire à voix haute) et `lilo-jeu-fin` (`detail.jeu, titre, bon, total`).
- Au doigt, l'épingle dépasse de 52 pixels pour rester visible ; au stylet, elle est sous la pointe.
- Fonds : Natural Earth, domaine public, simplifiés, frontières selon la version française. Le Luxembourg, Malte et les Comores sont trop petits pour la carte du monde.

## Salle de jeux (`liloJeux`)
77 jeux tactiles en 9 matières (32 en maths), plus les 16 jeux de cartes dans le même menu. Doigt, stylet ou souris ; on peut aussi toucher au lieu de glisser. Tout est local.

- `liloJeux.accueil()` : tuiles prêtes pour la page d'accueil (`id`, `ic`, `titre`, `couleur`). Au toucher : `liloJeux.ouvrir(tuile.id)`.
- `ouvrir('menu')`, `ouvrir('menu:Histoire')`, `ouvrir('m-horloge')`, `fermer()`, `demande(phrase)`.
- Événements : `lilo-jeu-parole` (`detail.texte`, à lire à voix haute) et `lilo-jeu-fin` (`detail.jeu, titre, matiere, bon, total`). Rien n'est enregistré par le module.
- Une étoile = réussi du premier coup. Après une erreur : un indice, puis la bonne place est montrée.
- Mécaniques : trier, frise, paires (avec mode mémoire), phrase à remettre en ordre, dessin à légender, axe gradué, fraction à colorier, horloge, molécule, équation chimique, circuit, compte est bon, monnaie, rectangle, symétrie.

## Le voyage des problèmes (`liloProblemes`)
13 mondes progressifs, 5 histoires par partie, tirées au hasard : réunir, enlever, comparer, multiplier, partager, grouper (avec reste), choisir l'opération avec un nombre inutile, deux étapes, trois étapes, énigmes, puis fractions (6e), pourcentages et proportion (5e), équations et vitesse (4e-3e).

- Démarche : écouter l'histoire, **manipuler** (paquets de 10 à ouvrir, partages, barres…), **construire le calcul** en touchant les nombres du texte et l'opération, calculer, puis lire la phrase-réponse. Plusieurs chemins justes sont acceptés.
- **Brouillon** : le bouton « ✏️ Brouillon » change la zone centrale en feuille quadrillée (stylet, doigt ou souris ; trois couleurs, gomme, annuler, effacer, image visible derrière). Dès qu'un stylet a servi, les doigts et la paume ne marquent plus. Les traits restent pendant tout le problème ; ils ne sont ni lus, ni notés, ni enregistrés.
- Erreur d'opération : Lilo dit ce que cela donnerait et pourquoi c'est impossible dans l'histoire. Aide en trois temps : la question, le schéma en barres, le calcul fait ensemble.
- Règle : 4 ou 5 réussites autonomes → monde suivant conseillé ; 3 → rester ; 0 à 2 → monde précédent conseillé. Aucun monde n'est verrouillé.
- `ouvrir()` (carte) ou `ouvrir(0…12)` ; `liloJeux.ouvrir('problemes')`. Fin : `lilo-jeu-fin` avec `niveau` et `conseil` (`monter`, `rester`, `descendre`).
- Les étoiles restent en mémoire jusqu'à la fermeture de l'appli. Pour les garder par profil : `liloProblemes.lier({lire:()=>objet, ecrire:objet=>…})`, objet `{numéroDuMonde: meilleurScore}`.

## Outils de maths (`liloOutils`) et atelier de géométrie (`liloGeo`)
- `liloOutils.ouvrir('menu')` ou `ouvrir('multiplication',{p:{a:6,b:7}})` : 20 outils à manipuler (horloge, durées, blocs, grilles, partage, fractions, décimaux, conversions, proportion, pourcentage, aire, volume, angle, triangle, Pythagore, relatifs, balance, barres, hasard). Les ronds orange se glissent au doigt.
- **Pendant un exercice** : `show` ajoute « 👀 Voir avec un dessin » si `liloOutils.pour(question)` reconnaît l'énoncé. L'outil s'ouvre avec les nombres de la question, le résultat remplacé par « ? » et aucun bouton pour le révéler. L'exercice, ses chiffres et ses unités ne changent pas.
- Horloge : petite aiguille bleue et large (heures), grande orange (minutes), trotteuse verte et fine ; 12 h / 24 h, passage de 60 minutes et de minuit. Jeux : `m-lire`, `m-horloge`, `m-minutes`, `m-24h`, `m-durees`, `m-conv`.
- `liloGeo.ouvrir('menu'|'regle'|'equerre'|'rapporteur'|'compas'|'libre'|0…9)` : instruments à déplacer et tourner, crayon qui suit les bords, 10 défis vérifiés avec tolérance. Fin d'un défi : `lilo-jeu-fin`.
- `answer` renvoie `outil:{id,p}` ou `geo` ; `show` ouvre l'écran. Tuiles `outils` et `geometrie` dans `liloJeux.accueil()`.
- Les fenêtres portent la classe `.liloJeux` et envoient `lilo-jeu-parole`, comme les jeux.

## Méthodes et confusions
18 fiches de méthode (réviser, lire un énoncé, prendre des notes…) et des fiches « Ne plus confondre » avec un tableau des deux notions. « Je confonds a et à » et « je comprends rien aux fractions » ont maintenant une réponse.

## Ce que Lilo calcule (`liloCalcul`, `liloVerbes`)
- `liloCalcul.demande(phrase)` : opérations expliquées, tables, multiples, diviseurs, nombres premiers, fractions, pourcentages, racines, conversions, nombres en lettres et en chiffres romains, siècles, calendrier. Renvoie `{texte, r}` ou `null`. La réponse de `answer` porte `calcul:true`. Pendant une série, Lilo donne un indice, pas le résultat.
- `liloVerbes.demande(phrase)` : 6 736 verbes, 13 temps. Environ 270 000 formes ont été comparées à la base de mlconjug3 (licence MIT, Sekou Diao et contributeurs), dont vient aussi la liste des infinitifs. Les verbes en désaccord ont été écartés, sauf quand la base se trompait (« vous prédisez »). Un verbe inconnu n'est jamais deviné.

## Fiches tirées de données
- 197 fiches de pays et territoires : capitale, taille, voisins, population. Frontières, surfaces et populations (2019 le plus souvent) : Natural Earth. Chaque fiche montre sa carte.
- 100 départements : numéro, préfecture, région, voisins, carte.
- **Relecture générale du 26/12/2026** : textes des fiches, récits, questions d'exercices et données des jeux relus un par un. Conjugaisons régulières comparées à la règle par programme, irrégulières relues. Points récents ou fragiles contrôlés en ligne (Panthéon, espace, capitales, lois, biographie de Simone Veil). Les autres faits reposent sur des connaissances établies, sans source notée fiche par fiche.
- Corrigé ce jour-là : Maroc (taille, voisins), Syrie, Algérie, Mauritanie (voisins), pays de la mer Caspienne, accords « 1,9 million », famille de Simone Veil, révolte de 1791 à Saint-Domingue, taille de Mercure et de Jupiter, nombre de lunes, élection du maire, mélèze, titre du papillon.

## Bibliothèque Vikidia (relue, active)
Encyclopédie écrite par des bénévoles, dont des enfants. Textes sous CC BY-SA 3.0, utilisables hors connexion.

**Seuls les articles lus un par un sont dans `vikidia-fiches.json`.** Deux tranches lues le 26/12/2026, en commençant par les articles les plus cités par les autres : 3465 lus, 2634 gardés (dont 37 récrits), 831 écartés (faux, périmés, confus, mal écrits, sans intérêt). Liste dans `outils/vikidia-relus.json`. La lecture s'est faite sur le texte court que Lilo prononce, sans contrôle en ligne de chaque date : une erreur discrète reste possible. Ne pas s'en servir pour une leçon, un exercice ou un jeu.

`charger` **refuse tout fichier sans `relue:true`**, donc l'ancienne extraction complète. Ne pas ajouter ce champ à la main : il veut dire que quelqu'un a lu.

Les étapes ci-dessous décrivent l'extraction de départ, avant lecture.

Tri de confiance : seuls restent les articles terminés, avec une source, sans alerte des relecteurs, sans dates incohérentes, sans faute repérée ; les phrases qui vieillissent (fonctions en cours, populations, « actuellement ») sont retirées.
1. Télécharger le dernier `vikidia_fr_all_nopic_….zim` depuis https://download.kiwix.org/zim/vikidia/
2. `node outils/vikidia-extraire.cjs fichier.zim vikidia-fiches.json` (Node 22.15 ou plus ; `xz` pour les anciens fichiers). Garde le début des articles ; écarte ébauches, articles sans source, homonymies, listes et sujets inadaptés. Le bilan du tri s'affiche.
3. Lire chaque article, ne garder que les bons, puis marquer le fichier `relue:true`.

- Les fiches de Lilo passent d'abord. Vikidia ne répond que si le sujet demandé est exactement un titre d'article, ou un autre nom connu.
- `answer` renvoie alors `vikidia:true`, un texte qui commence par « D'après Vikidia », et `card.src` avec la licence. Lire ce texte tel quel, sans le faire réécrire par le modèle.
- Afficher la source et la licence, avec un lien vers fr.vikidia.org, dans l'espace parental.

Essayé avec `vikidia_fr_all_nopic_2026-09.zim` (103 Mo) : 7 938 articles après le tri automatique (38 579 avant). Après lecture : **2634 articles**, 3168 autres noms, 0,7 Mo.

Écartés : listes, homonymies, films d'horreur, sexualité explicite, crimes et attentats récents, enfants réels d'aujourd'hui, Père Noël et petite souris (fiches de Lilo à la place). Une phrase inadaptée est retirée sans jeter l'article. Une mise en garde est ajoutée aux champignons. Ce tri est automatique ; la lecture vient ensuite.

Choix de la famille, en tête de `outils/vikidia-extraire.cjs` : `RETIRE` (titres retirés), `COLLEGE` (réservés au collège : en CM, `reserve:true` et Lilo renvoie vers un adulte), `TERREUR` (ouvert à tous, suivi d'un mot rassurant). Troisième valeur d'un article : `c`, `a` ou rien.

Priorité : une fiche de Lilo qui porte sur le sujet passe devant ; si elle n'est qu'approchante, l'article exact de Vikidia l'emporte.

### Brancher Vikidia
- Fichier `vikidia-fiches.json`, à livrer dans les ressources de l'appli avec `vikidia-LICENCE.txt`. Après l'ouverture : `await liloVikidia.installer('vikidia-fiches.json')` (fichier local, jamais une adresse Internet). Ne pas l'ajouter à la liste obligatoire de `sw.js`.
- Active dès le chargement. Interrupteur du parent : `liloVikidia.autoriser(false)` coupe, `autoriser(true)` rétablit ; `permis()` donne l'état.
- `liloVikidia.couper()` libère la mémoire, `installer` recharge, `actif()` donne l'état.
- Vikidia n'a pas de voix : `answer().text` est déjà la version à lire (sans parenthèses, trois phrases environ) ; le texte entier est dans `card.rule`.

### Images des articles Vikidia
Aucune image n'est téléchargée. `liloDessins` lit le début de l'article : lieu → carte avec le pays ou le département nommé dans le texte ; personne morte → frise de vie avec ses dates ; animal, objet, métier… → symbole. Environ 63 % des articles (tirage de 9 000). Si le texte ne dit pas quoi montrer, il n'y a **pas d'image** : `show` affiche l'article entier, avec sa source. Les symboles sont des repères, pas des photos.

### Du jeu à la leçon
`lilo-jeu-fin` donne aussi `lecon` (demande à poser à Lilo) et `conseil:'lecon'` sous 60 % de réussite. L'écran de fin propose « 📖 La leçon », puis « Je rejoue ». `liloJeux.demande` compare les sons : « conte est bon », « compte et bon » ouvrent `m-compte`.

## Relances (`liloSuites`)
« laquelle est la plus grosse ? », « et la plus petite ? », « pourquoi ? » gardent le sujet en cours (planètes, océans, continents, fleuves et montagnes de France). Sinon Lilo demande une précision (`precision:true`), sans revenir au menu. **Il faut garder la même session** (`createSession`) d'une phrase à l'autre.

## Étiquettes trompeuses
Les fiches du collège et d'anglais de la V15 portent des étiquettes internes (« Mesurer l'espace occupé », « culture », « questions »). « C'est quoi l'espace » ouvrait donc « Aires et volumes », et cette fiche partait au modèle comme source. Une étiquette seule ne suffit plus : le titre doit aussi correspondre.
Les rois se comprennent sous toutes leurs formes : « Louis XIV », « Louis 14 », « Louis quatorze ».

## Confidences
Si l'enfant dit vouloir mourir, se faire du mal, être frappé, touché ou harcelé, Lilo l'oriente vers un adulte et donne le 3114, le 119, le 3018, le 17, le 15 ou le 112 selon le cas. Cette réponse passe avant un quiz ou une leçon. `search` renvoie alors un tableau vide. Rien n'est enregistré ni transmis.
Cette détection repose sur des tournures précises : elle peut en manquer. **Le routeur ne doit jamais confier ces phrases au modèle** : tester `stitchKnowledge.besoin(texte)` ou le champ `besoin:true` de la réponse avant tout envoi. Au commit `2d72dd7`, `liloConversation.eligible` laisse encore passer « pourquoi il me frappe ».

## Tests
    node tests-sherpa/test-savoirs.cjs

- 233 formulations d'enfants, 19 commandes, 10 questions sans réponse, 8 confidences.
- Chaque fiche se retrouve par son titre, et chaque réponse de référence est acceptée dans son quiz.
- Comparaison avec la V15 sur 7 940 demandes : les seules réponses modifiées sont celles de 3 anciennes fiches qui racontent désormais un récit complet ; 4 questions sans réponse en ont désormais une.
- Deux essais de 40 questions non préparées : environ 6 sur 10, puis 7 sur 10 avec une source utile. Les trous repérés ont ensuite été comblés. Il en reste forcément d'autres.

Ces tests sont logiciels. Ils ne mesurent ni la reconnaissance vocale, ni les réponses réelles de Ministral, ni la vitesse sur la tablette.

## À faire à l'intégration
- Changer le numéro de version de `stitch-knowledge.js` et `stitch-remediation.js` dans `index.html`, `college.html` et `sw.js`, sinon l'ancienne version peut rester en cache.
- Faire relire les fiches par un enseignant. Faits susceptibles de changer : nombre de lunes et missions spatiales (état fin 2026), président en exercice, pays de l'Union européenne et de la zone euro, régions, numéros d'aide, brevet.

## Ajouter une fiche
Dans `stitch-knowledge.js`, ajouter une ligne au tableau `savoirs` : `id` unique, `g`, `s`, `title`, `rule` (420 caractères au plus), `ex`, `qa`, `src`, `alias` (formulations séparées par `|`). Puis lancer le test.

## Garde-fou : la bonne fiche pour la bonne question
- « C'est quoi… », « qui est… », « parle-moi de… » : si la fiche trouvée ne traite pas tous les mots du sujet, `answer` renvoie `{text, sansFiche:true}` **sans `card`**. Lilo dit qu'elle n'a pas de fiche vérifiée et propose parfois une fiche proche ; « oui » l'ouvre, « non » la refuse (`accepts` les reconnaît).
- **Ne pas passer une réponse `sansFiche` au modèle génératif** : lire le texte tel quel.
- Mesure sur 7 395 sujets hors programme : 945 fiches voisines données comme réponse avant, 89 après, presque toutes légitimes (« Victor Schoelcher » → « La traite et l'esclavage »).

## Prononciation des langues
- Les jeux d'anglais et d'espagnol émettent `lilo-jeu-prononce` (annulable) : `detail={texte, langue:'en-GB'|'es-ES', lent}`. L'appli doit appeler `preventDefault()`, puis lire avec la voix de cette langue (`tessSound.speak(texte, fin, etat, {locale, slow})`), veille suspendue comme pour `lilo-jeu-parole`. Sans réponse de l'appli, le jeu essaie une voix installée sur l'appareil, ou écrit qu'il n'y en a pas.
- Un mot étranger ne passe plus par `lilo-jeu-parole`, donc plus par la voix française.
- « Comment dit-on en anglais… » : `answer` ajoute `langue`. Pas de voix allemande dans l'appli à ce jour.

## Cartes : zoom et panneau flottant
Carte en plein écran ; deux doigts, boutons ＋ － ⤢ ou molette pour zoomer, un doigt pour déplacer, appui court pour répondre. Le panneau flotte et change de côté avec ⇄. À l'étape suivante, la carte entière revient. Les noms sont dessinés au-dessus des couleurs.

## Lot musique, album et dinosaures (26 décembre)

**Musique.** Vingt jeux dans « Arts et musique » : reconnaître un instrument, une famille ou un compositeur, associer un son et une image, memory des sons, aigu/grave, nuances, solo/duo/trio, majeur/mineur (collège), rythmes à reconnaître et à frapper, mélodie à refaire, notes sur la portée, piano guidé, orchestre à diriger, boîte à musique en écoute libre.
- Sons : `audio/musique/` (89 fichiers mp3, environ 6 Mo), fabriqués par synthèse. Licence dans `LICENCE.txt`. Œuvres publiées avant 1929.
- Rien ne démarre sans un toucher. Le son s'arrête à la fermeture du jeu et dès que Lilo parle (`lilo-jeu-parole`).
- Événement `lilo-jeu-son`, `detail.etat` = `debut` ou `fin` : à écouter pour suspendre le réveil vocal pendant un extrait.
- `liloJeux.son.volume(0…1)` règle ou limite le volume. `liloJeux.son.stop()` arrête tout.

**Changer d'avis.** Dans les jeux d'association, toucher à nouveau la carte choisie la repose.

**Album.** `liloAlbum.ouvrir()`, `ouvrir('Dinosaures')`, `ouvrir('Dinosaures','Le tricératops')`, `fermer()`, `collections()`, `demande(texte)`. Aussi `liloJeux.ouvrir('album')` ou `'album:Dinosaures'`. Toutes les fiches y sont rangées, plus les articles Vikidia relus. Les sujets Vikidia réservés au collège n'y figurent pas, et la coupure parentale de Vikidia s'applique. La fenêtre porte aussi la classe `liloJeux` : la barre et la voix de l'appli la reconnaissent comme un jeu.

**Fiches.** 34 animaux de l'époque des dinosaures, dessinés à l'échelle d'un enfant de 1,40 m, et 20 fiches de musique.

Contrôle : `node tests-sherpa/test-album-musique.cjs`. Les mélodies n'ont pas été vérifiées à l'oreille, et rien n'a été essayé sur la tablette.

## Niveaux et progressions (26 décembre, soir)

Avant, un jeu tirait de nouveaux nombres mais gardait toujours la même difficulté. Désormais, **44 jeux ont de 2 à 5 niveaux (174 paliers)** : tous les jeux de maths et d'heure, l'équilibrage des équations chimiques, cinq jeux de musique et six de français, avec de nouveaux mots et de nouvelles phrases.
- Un niveau est réussi à 80 % de bonnes réponses du premier coup. L'écran de fin propose alors le suivant ; sous 50 %, il propose le précédent. Le bouton « Niveau 2 ▾ » permet de choisir librement.
- **Le voyage des problèmes** se fait trois fois : nombres qui grandissent, plus grands nombres, puis plus grands nombres avec parfois un nombre inutile.
- Rangement : `liloJeux.lier({lire,ecrire})` et `liloProblemes.lier({lire,ecrire})` permettent de garder la progression par profil. Sans cela, `localStorage` (`lilo.jeux.niveaux.v1`, `lilo.problemes.voyage.v1`) garde seulement les meilleurs scores.
- `lilo-jeu-fin` porte en plus `niveau` et `niveaux` (et `voyage` pour les problèmes).
- API : `liloJeux.niveaux(id)`, `niveau(id)`, `donnees(id,n)`.

Contrôle : `node tests-sherpa/test-niveaux.cjs`. Sans niveaux pour l'instant : langues et géographie.

## Lot V23 : niveaux d'histoire et de sciences

24 jeux de plus, soit **68 jeux et 235 paliers** au total : frises (de la Révolution à 1914, XXe siècle, conquête de l'espace), siècles tirés au hasard avec le piège des années en 00, personnages, changements d'état, mélanges, symboles et ions, énergies, molécules plus grandes, invertébrés, chaîne alimentaire, déchets particuliers, familles d'instruments et œuvres. Sur les schémas (château, cellule, organes, fleur, volcan, planètes), le niveau 2 donne un indice à la place du nom.

## Lot V24 : atelier de piano, recherche Vikidia, barre de question (27 décembre)

**Atelier de piano** (`liloPiano`). Clavier tactile à plusieurs doigts, de 2 à 4 blocs de 12 touches (octaves), réglable par « − » et « + » ; vrai piano enregistré (`audio/piano/`, 21 fichiers, 1,6 Mo).
- Écrans : `liloPiano.ouvrir()` puis `'libre'`, `'bilan'`, `'notes'`, `'morceaux'`, `'morceau:<id>'`, `'composer'`, `'creations'`, `'lecons'`. Aussi `liloJeux.ouvrir('piano')`, et « Lilo, ouvre le piano ».
- Lecture des notes : 9 étapes, 8 exercices (lire et jouer, nommer, trouver la touche, écrire sur la portée, oreille, dictée, rythmes). Une note est sue après plusieurs réussites du premier coup ; les moins sûres reviennent plus souvent.
- 30 morceaux, gammes et arpèges : main droite, main gauche ou deux mains. Lilo attend la bonne note. Les doigtés sont des propositions, à valider par une professeure.
- Composer : au clavier, avec accompagnement automatique, ou à partir d'une humeur. 30 créations au plus.
- Rangement : `liloPiano.lier({lire,ecrire})` par profil ; sinon `localStorage` `lilo.piano.v1`. Aucun enregistrement du micro.
- `liloPiano.touche(midi, enfoncee, force)` permettra de brancher un clavier MIDI.
- `lilo-jeu-son` est émis au début et à la fin de chaque son, touche seule comprise.

**Recherche.** Lilo comprend « cherche X sur Vikidia », « des infos sur X », un mot seul, une faute d'une lettre. Sans article, elle propose des sujets voisins. 2 840 articles relus.

**Barre de question** (`lilo-saisie.js`, branche de fusion). Quand le clavier monte, la barre passe en haut de la zone visible. La question reste affichée au-dessus de la réponse ; elle n'est pas enregistrée.

Contrôle : `node tests-sherpa/test-piano.cjs`. Rien n'a été essayé sur la tablette ; le délai entre le toucher et le son reste à vérifier.

**Le conservatoire** (`liloPiano.ouvrir('grand')`, `liloJeux.ouvrir('x-grand')`, « ouvre le conservatoire »). Neuf exercices de cinq niveaux, du CM2 à la 3e : œuvres et compositeurs (34 airs), intervalles, accords et renversements, cadences, dictée de rythme, dictée de mélodie, fausse note, armures et tonalités, culture musicale. Un niveau est acquis à 80 %.
- « J'étudie une œuvre » : neuf œuvres avec leur contexte, la partition qui défile et trois questions d'analyse.
- `liloPiano.ouvrir('grand:<exercice>')` ouvre directement un exercice au niveau atteint. Les scores sont rangés avec ceux du piano.
- Les airs sont des arrangements courts écrits pour Lilo. Ils n'ont pas été vérifiés à l'oreille.

**Œuvres libres** (61 pièces, `audio/piano/PARTITIONS.txt`). Burgmüller op. 100 n° 1 à 18, danses du cahier d'Anna Magdalena Bach, Czerny op. 821, Clementi, Beethoven, Schumann, Tchaïkovski, Chopin, Satie. Notation du projet Mutopia, licence CC0. Aucune méthode récente (Carré, Hervé et Pouillard…) n'est copiée.
- Vraie gravure : armures, changements de clé, deux voix, triolets, liaisons, doigtés d'origine.
- « Passage » : travailler quatre mesures (huit dans les longues pièces).
- Le clavier glisse tout seul quand la suite sort des blocs affichés.
- `liloPiano.ouvrir('dechiffre')` : quatre mesures surprise, sans aide.

## Lot V26 : mon livre de piano, travail guidé, deux mains (27 décembre)

- **Mon livre de piano** (`liloPiano.ouvrir('livre')`, `'livre:0'` à `'livre:12'`) : 13 séances qui suivent les notions d'une méthode de 3e année. Seules les notions sont reprises ; aucun morceau, texte ni enregistrement du livre n'est copié.
- **Travail guidé** : dans les morceaux à deux mains, quatre mesures à la fois, main droite, puis gauche, puis les deux. La reprise se fait au passage où l'on s'est arrêté.
- **Mes deux mains** (`liloPiano.ouvrir('mains')`) : frapper deux rythmes ensemble sur deux grandes zones. Un retard constant (écran, haut-parleur) est retiré avant de juger.
- Le déchiffrage alterne main droite et main gauche.

- **Gymnastique des doigts** (`liloPiano.ouvrir('doigts')`) : sept formules courantes (notes par deux, cinq doigts, tierces, gamme, accords, arpège, basse d'Alberti) en six tonalités, main droite, main gauche, puis ensemble. Exercices écrits pour Lilo.
- **Voisine ou saut ?** (`liloPiano.ouvrir('voisins')`) : lire l'écart entre deux notes, en clé de sol et en clé de fa.
- Quatre chants de Noël traditionnels de plus (accompagnements écrits pour Lilo).

## Lot V28 : de vraies images sur les cartes

- Une carte affiche `cartes/<nom>.webp` (1280 x 800) si le fichier figure dans `cartes/index.json`. Sinon elle garde son dessin. L'image s'ouvre en plein écran ; le dessin reste dessous pour la taille et l'époque. Même image dans les réponses de Lilo.
- `outils/images-dinosaures.json` : les 35 images à produire, avec la commande et les points anatomiques à contrôler.
- `python3 outils/ranger-images.py <dossier>` recadre, allège et inscrit les images reçues. Options `--type photo` et `--credit "…"`.
- Images réalistes générées : animaux disparus seulement, signalées comme reconstitutions. Pour ce qui existe (animaux, monuments, personnes, planètes), de vraies photos libres, avec leur crédit.
- À prévoir dans la compilation Android : copier le dossier `cartes`.
- **Promenade dans l'album** : bloc « Je me promène dans l'album » sur les deux accueils (`lilo-home-v20.js`), recherche, carte surprise (`liloAlbum.surprise()`), et « À voir aussi » sur chaque carte, d'après les sujets cités dans son texte.

## Lot V28 : « Dis-m'en plus »

- 213 sujets ont une suite de trois à cinq courtes parties (onze à treize pour la guerre d’Algérie, l’islam, l’esclavage et la colonisation). Bouton **Dis-m'en plus** sous la réponse de Lilo et sur la carte de l'album ; chaque partie a son bouton de lecture (événement `lilo-jeu-parole`).
- À la voix ou au clavier : « dis-m'en plus », « la suite », « raconte-moi la suite », « je veux en savoir plus ». Lilo donne une partie à la fois, sur le dernier sujet, sans mélanger les profils.
- Textes écrits pour Lilo, pas recopiés de Vikidia. Tout est dans `stitch-knowledge.js` (`liloLongs`), hors ligne : aucun fichier nouveau à copier dans l'APK.
- Douze fiches de plus : Zeus, Hercule, Ulysse, Minotaure, Toutânkhamon, gladiateurs, Versailles, licorne, dragon, Rosa Parks, Martin Luther King, hip-hop.
- Contrôle : `node tests-sherpa/test-suite.cjs`.
- Relecture : 493 dates et nombres comparés aux articles de Vikidia ; 346 retrouvés, 147 absents de ces articles et seulement relus.

## Lot V28 : livrets d'images

- Demande : la présentation des livrets documentaires d'école, avec de vraies images et une légende précise. Textes originaux ; aucune image ni légende de ces livrets n'est reprise.
- `liloLivret.ouvrir()` : l'étagère des dix-huit livrets (Préhistoire, Égypte, Gaulois, Rome, Grèce, Moyen Âge, Révolution, Grande Guerre, rois de France, volcans, corps humain, espace, dinosaures, animaux, chevaux chiens et chats, France, tour du monde, artistes et savants). `liloLivret.ouvrir('egypte')` : carte, sommaire, vignettes par parties, vue en grand avec lecture à voix haute. À la voix : « ouvre le livret des Gaulois », « les livrets ». Six vignettes remplacent le dessin dans la réponse « L'Égypte des pharaons ».
- Photos attendues : `cartes/livret-<theme>-<nom>.webp`, inscrites dans `cartes/index.json`. Liste et recherches dans `outils/livret-<theme>.json`. Sans photo, la case de couleur et la légende restent.
- Album : chaque vignette a maintenant une légende courte. Dans les réponses, la vraie photo remplace le dessin, sauf pour les schémas utiles et les reconstitutions.
- Contrôle : `node tests-sherpa/test-livret.cjs`.
- Quiz de fin de livret (`liloLivret.quiz('egypte')`) : dix vignettes au hasard, d'abord celles qui ont une photo ; quatre réponses, un indice, la légende après chaque réponse, sans chronomètre. Une question ratée revient une fois, sans compter dans le score. Rien n'est enregistré.
- Dans la vue d'une vignette, « En savoir plus » affiche sur place la fiche de Lilo (même titre, sinon celle dont vient la photo) et sa suite « Dis-m'en plus » quand elle existe.

## Causerie avec Ministral (V29)
**Priorité 1 : aucune réponse inventée. Priorité 2 : répondre le plus souvent possible.** Aucun accès réseau. Le modèle, sa quantification et le contexte de 2 048 jetons ne changent pas.

- **Le modèle ne rédige aucun fait.** Il reçoit au plus 14 phrases relues, numérotées, et répond par des numéros (`mode:'choix'`, 12 jetons). Lilo prononce ces phrases mot pour mot. Tout ce que le modèle écrirait d'autre est ignoré.
- Les formules de conversation (`FORMULES`, `personnel`) sont écrites d'avance et n'affirment rien sur le monde. `estRelue` vérifie que chaque réponse ne contient que des phrases relues, des formules et des titres.
- `memoire` : recherche dans les fiches, récits, « Dis-m'en plus », réponses courtes et fiches Vikidia autorisées (environ 5 Mo). `sujetDe` : le sujet en cours, pour comprendre « elle » ou « et le plus petit ? ».
- `compose` : une seule fiche par réponse. `horsSujet` : une partie sur les proches (« Ses enfants ») ne sert que si l'enfant demande la famille.
- **Réponses courtes** : `longs/reponses.txt` dans les sources, repris par `liloLongs.reponses(c)`. Elles servent à la conversation et ne s'affichent pas dans « Dis-m'en plus ». Une même fiche peut avoir plusieurs séries.
- **Sujets graves** : texte relu, sans modèle. **Exercices** : la causerie n'y est pas active (`exercice:true`).
- **Carnet local** (`liloConversation.carnet`, clé `lilo:a-apprendre:v1`) : questions sans réponse, réponses jugées à côté (« c'est pas ça ») et remarques (« note une remarque »). Il reste sur la tablette : ni sauvegarde, ni export, ni pont natif, ni messagerie, ni réseau. 200 entrées au plus, 30 jours. Les confidences repérées ne sont pas gardées, mais ce tri par mots-clés peut en laisser passer. Lecture, copie et effacement dans la fenêtre parents, derrière le code. **Son contenu ne doit jamais aller dans ce dépôt ni dans le journal.**
- `outils/ministral/PilotActivity-causerie.patch` : proposition Android (consigne « choisir des numéros »). Sans elle, le modèle répond avec l'ancienne consigne : ses phrases sont ignorées et la recherche seule choisit, avec moins de bonnes réponses.
- **Limites** : une phrase vraie peut répondre à côté ; une erreur dans une fiche source serait répétée.
- **Essais** : `tests-sherpa/test-causerie.cjs` (sans modèle, choix hostiles et au hasard) ; `tests-sherpa/banc-causerie.cjs` (vrai modèle, sur ordinateur).

## Mon vrai piano (pour la version qui suit la V29)

Dans un morceau, le bouton **🎹 Mon vrai piano** écoute un piano acoustique avec le micro de la tablette posée sur le pupitre. Une main à la fois.
- La bonne note fait avancer. Une autre note est seulement nommée : aucune faute n'est comptée, aucune étoile n'est donnée, rien n'est ajouté au suivi. « Passer ▶ » évite de rester bloqué.
- Le son est analysé image par image dans la page : jamais gardé, jamais envoyé. Le micro se ferme en quittant l'écran, en passant à « Deux mains » ou quand l'application passe en arrière-plan. La veille « Coucou Lilo » est suspendue pendant l'écoute.
- `liloPiano.essai.oreille(frequence)` : vérifie surtout la ou les notes attendues (hauteur stable, attaque nette, pas l'harmonique d'une note plus grave). Notes suivies : du mi grave (40) au do aigu (96). Sous la 57, on suit les harmoniques 2 et 3.
- Tolérance : un tiers de demi-ton. Un piano nettement désaccordé ne sera pas reconnu.
- Android : appliquer `outils/piano/android-vrai-piano.patch`. Sans lui, la page reçoit un refus et le dit.
- Limite connue : quelqu'un qui parle longtemps à côté peut faire avancer une note à tort.
