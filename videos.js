// Liens publics fixes. Aucun chargement externe avant le choix de l’enfant.
const videoTopics={
 "Addition": "968",
 "Soustraction": "967",
 "Multiplication": "962,1010",
 "Division": "961",
 "Problèmes CE2": "958,y149",
 "Problèmes CM1": "958,y149",
 "Problèmes CM2": "958,y149",
 "Fractions": "957",
 "Décimaux": "966,964",
 "Géométrie": "734,724",
 "Mesures": "720,719",
 "Proportionnalité": "798,805",
 "Logique": "y125",
 "Probabilités": "y128",
 "Durées": "742,y147",
 "Présent": "418",
 "Imparfait": "419",
 "Futur": "424",
 "Passé composé": "421",
 "Sujet": "653",
 "Verbe": "667",
 "Compléments": "659",
 "Accords": "1024,1028",
 "Homophones": "1039,1038",
 "Nature des mots": "1034,1033",
 "Vocabulaire": "1291,1311",
 "Passé simple": "416",
 "Plus-que-parfait": "443",
 "Groupes": "425",
 "Participes passés": "1029",
 "Dictées à trous": "y134,1024",
 "Accord avec être": "1029,1053",
 "Accord avec avoir": "1029,696",
 "É ou ER": "1023",
 "Dictée mémoire": "y142,857",
 "La République": "1060,1101",
 "Âge industriel": "810,807",
 "Guerres et Europe": "772,745",
 "Vie au Moyen Âge": "3325,1294",
 "Explorations": "1913",
 "Monarchie": "2569",
 "Révolution": "4344",
 "Se déplacer": "1250,5251",
 "Internet": "406,407",
 "Mieux habiter": "446",
 "Se nourrir": "2196",
 "Inégalités dans le monde": "944,520",
 "Matière et énergie": "y152,y151",
 "Le vivant": "2200,y138",
 "Terre et espace": "y129,1918",
 "Objets et signaux": "y127,2204",
 "Mouvement": "y126,743",
 "Lecture": "886,885",
 "English": "y133,y145",
 "Vivre ensemble": "207,1162",
 "Arts et mouvement": "338",
 "Arts visuels": "393,397",
 "Musique": "y130,y131",
 "EPS et coopération": "3254,3064"
}
const videoLibrary={
 52:["Les lettres de alphabet, une question de couleur - culture et connaissances en anglais","Lumni · 4 min 51 s","https://www.lumni.fr/video/anglais-les-lettres-de-alphabet-une-question-de-couleur"],
 207:["C’est quoi une rumeur ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-une-rumeur"],
 338:["Danse hip-hop : les battle de breakdance","Lumni · 10 min 24 s","https://www.lumni.fr/video/danse-hip-hop-les-battle-de-breakdance-1er-juillet"],
 393:["Dessin : comment dessiner une perspective ?","Lumni · 5 min 43 s","https://www.lumni.fr/video/dessin-la-perspective"],
 397:["Apprendre à peindre un paysage","Lumni · 4 min 42 s","https://www.lumni.fr/video/apprendre-a-peindre-un-paysage-15-avril"],
 399:["Dessin : apprends à faire des ombres","Lumni · 4 min 39 s","https://www.lumni.fr/video/dessin-apprendre-a-faire-des-ombres-28-mai"],
 406:["Comment ça marche Internet ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/comment-ca-marche-internet-1-jour-1-question"],
 407:["C'est quoi les dangers d'Internet ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-les-dangers-d-internet"],
 416:["Le passé simple de l’indicatif","Lumni · 3 min 33 s","https://www.lumni.fr/video/le-passe-simple-de-l-indicatif"],
 418:["Le présent de l’indicatif","Lumni · 3 min 31 s","https://www.lumni.fr/video/le-present-de-l-indicatif-1"],
 419:["L'imparfait de l'indicatif","Lumni · 3 min 14 s","https://www.lumni.fr/video/l-imparfait-de-l-indicatif"],
 421:["Le passé composé de l’indicatif","Lumni · 2 min 48 s","https://www.lumni.fr/video/le-passe-compose-de-l-indicatif"],
 424:["Le futur simple de l'indicatif","Lumni · 3 min 26 s","https://www.lumni.fr/video/le-futur-simple-de-l-indicatif"],
 425:["Les groupes de verbes","Lumni · 3 min 10 s","https://www.lumni.fr/video/les-groupes-de-verbes"],
 443:["Le plus-que-parfait et le futur antérieur","Lumni · 3 min 48 s","https://www.lumni.fr/video/le-plus-que-parfait-et-le-futur-anterieur"],
 446:["À quoi ça sert de trier ses déchets ?","Lumni · 2 min 18 s","https://www.lumni.fr/video/a-quoi-ca-sert-de-trier-ses-dechets-professeur-gamberge"],
 520:["C’est quoi la pauvreté ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-la-pauvrete"],
 613:["Les différents instruments de musique","Lumni · 2 min 18 s","https://www.lumni.fr/video/les-differents-instruments-de-musique"],
 653:["Identifier le sujet et le verbe","Lumni · 2 min 34 s","https://www.lumni.fr/video/identifier-le-sujet-et-le-verbe"],
 657:["Distinguer l'épithète de l’attribut du sujet","Lumni · 3 min 44 s","https://www.lumni.fr/video/distinguer-l-epithete-et-l-attribut-du-sujet"],
 659:["Les compléments d’objet COD et COI","Lumni · 3 min 38 s","https://www.lumni.fr/video/les-complements-d-objet-cod-et-coi"],
 661:["Les pronoms","Lumni · 3 min 06 s","https://www.lumni.fr/video/les-pronoms"],
 667:["Les caractéristiques du verbe","Lumni · 3 min 08 s","https://www.lumni.fr/video/les-caracteristiques-du-verbe"],
 676:["L'accord du verbe avec le sujet","Lumni · 30 min 43 s","https://www.lumni.fr/video/laccord-du-verbe-avec-le-sujet-7-mai"],
 684:["Les pronoms démonstratifs","Lumni · 1 min 53 s","https://www.lumni.fr/video/les-pronoms-demonstratifs-les-fondamentaux"],
 696:["Accord sujet-verbe au passé composé avec l'auxiliaire avoir","Lumni · 2 min 43 s","https://www.lumni.fr/video/accord-sujet-verbe-au-passe-compose-avec-l-auxiliaire-avoir"],
 708:["Les déterminants démonstratifs","Lumni · 2 min 57 s","https://www.lumni.fr/video/les-determinants-demonstratifs-les-fondamentaux"],
 719:["Convertir les unités de contenance et de masse","Lumni · 4 min 27 s","https://www.lumni.fr/video/convertir-les-unites-de-contenance-et-de-masse"],
 720:["Convertir les unités de longueur : cm, m, km","Lumni · 3 min 55 s","https://www.lumni.fr/video/convertir-les-unites-de-longueur-cm-m-km"],
 721:["Additionner des heures : méthode simple","Lumni · 2 min 57 s","https://www.lumni.fr/video/additionner-des-heures-methode-simple"],
 724:["Comment calculer le périmètre d'un rectangle ou d'un carré ?","Lumni · 3 min 10 s","https://www.lumni.fr/video/comment-calculer-le-perimetre-d-un-rectangle-ou-d-un-carre"],
 734:["Quelle est la différence entre l’aire et le périmètre ?","Lumni · 1 min 30 s","https://www.lumni.fr/video/quelle-est-la-difference-entre-laire-et-le-perimetre-5-mai"],
 739:["Convertir du kg au g avec des entiers","Lumni · 2 min 10 s","https://www.lumni.fr/video/convertir-du-kg-au-g-avec-des-entiers"],
 742:["Qu’est-ce qu’une durée ?","Lumni · 2 min 45 s","https://www.lumni.fr/video/quest-ce-quune-duree-14-avril"],
 743:["Comment calculer la vitesse ?","Lumni · 4 min 50 s","https://www.lumni.fr/video/comment-calculer-la-vitesse-10-avril"],
 745:["La construction européenne","Lumni · 29 min 20 s","https://www.lumni.fr/video/la-construction-europeenne"],
 759:["Y avait-il des enfants dans la Résistance ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/y-avait-il-des-enfants-dans-la-resistance"],
 763:["C’est quoi la Seconde Guerre mondiale ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-la-seconde-guerre-mondiale"],
 772:["C'est quoi une guerre mondiale ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-qoi-une-guerre-mondiale-1-jour-1-question"],
 787:["Pourquoi y a-t-il eu la Première Guerre mondiale ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/pourquoi-y-a-t-il-eu-la-1re-guerre-mondiale"],
 798:["Qu'est-ce que la proportionnalité ?","Lumni · 2 min 46 s","https://www.lumni.fr/video/qu-est-ce-que-la-proportionnalite"],
 805:["Reconnaître une situation de proportionnalité","Lumni · 2 min 26 s","https://www.lumni.fr/video/reconnaitre-une-situation-de-proportionnalite"],
 807:["L’âge industriel : des changements dans la société française","Lumni · 29 min 21 s","https://www.lumni.fr/video/l-age-industriel-des-changements-dans-la-societe-francaise"],
 810:["Pourquoi la machine à vapeur a tout changé ?","Lumni · 4 min 21 s","https://www.lumni.fr/video/pourquoi-la-machine-a-vapeur-a-tout-change-12-mai"],
 815:["L'école de la République","Lumni · 30 min 12 s","https://www.lumni.fr/video/l-ecole-de-la-republique"],
 821:["Depuis quand les femmes ont-elles le droit de voter ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/depuis-quand-les-femmes-ont-le-droit-de-voter"],
 857:["Lire des mots contenant une lettre muette","Lumni · 4 min 58 s","https://www.lumni.fr/video/lire-des-mots-contenant-une-lettre-muette"],
 885:["Lire à voix haute","Lumni · 2 min 30 s","https://www.lumni.fr/video/lire-a-voix-haute"],
 886:["Comprendre sa lecture","Lumni · 2 min 02 s","https://www.lumni.fr/video/comprendre-sa-lecture"],
 944:["A quoi ressemble l'école aux quatre coins du monde ?","Lumni · 9 min 11 s","https://www.lumni.fr/video/a-quoi-ressemble-lecole-aux-quatre-coins-du-monde"],
 948:["C’est quoi un désert médical ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-un-desert-medical"],
 957:["Qu'est-ce qu'une fraction et comment la poser ?","Lumni · 2 min 54 s","https://www.lumni.fr/video/qu-est-ce-qu-une-fraction-et-comment-la-poser"],
 958:["Résoudre les problèmes : quelle opération utiliser ?","Lumni · 3 min 12 s","https://www.lumni.fr/video/resoudre-les-problemes-quelle-operation-utiliser"],
 961:["Comprendre la division : méthode et exemples","Lumni · 2 min 43 s","https://www.lumni.fr/video/comprendre-la-division-methode-et-exemples"],
 962:["Comment poser et résoudre une multiplication ?","Lumni · 3 min 00 s","https://www.lumni.fr/video/comment-poser-et-resoudre-une-multiplication"],
 964:["Comment additionner des nombres décimaux ?","Lumni · 3 min 13 s","https://www.lumni.fr/video/comment-additionner-des-nombres-decimaux"],
 965:["Comment comparer simplement des nombres décimaux ?","Lumni · 3 min 46 s","https://www.lumni.fr/video/comment-comparer-simplement-des-nombres-decimaux"],
 966:["Dixièmes, centièmes et unités : tout savoir sur les nombres décimaux","Lumni · 3 min 01 s","https://www.lumni.fr/video/dixiemes-centiemes-et-unites-tout-savoir-sur-les-nombres-decimaux"],
 967:["Soustractions posées : comment les résoudre facilement ?","Lumni · 3 min 01 s","https://www.lumni.fr/video/soustractions-posees-comment-les-resoudre-facilement"],
 968:["Astuces pour les additions posées et en ligne","Lumni · 3 min 30 s","https://www.lumni.fr/video/astuces-pour-les-additions-posees-et-en-ligne"],
 1010:["Quelles sont les astuces pour apprendre les tables de multiplication ?","Lumni · 4 min 16 s","https://www.lumni.fr/video/quelles-sont-les-astuces-pour-apprendre-les-tables-de-multiplication-8-avril"],
 1013:["Construire les tables de multiplication de 6 à 9","Lumni · 3 min 16 s","https://www.lumni.fr/video/construire-les-tables-de-multiplication-de-6-a-9"],
 1023:["Infinitif (-er) ou participe passé (-é, -ée, -és, -ées) ?","Lumni · 2 min 18 s","https://www.lumni.fr/video/infinitif-er-ou-participe-passe-e-ee-es-ees"],
 1024:["Les accords dans le groupe nominal","Lumni · 3 min 08 s","https://www.lumni.fr/video/les-accords-dans-le-groupe-nominal"],
 1028:["L’accord du verbe avec le groupe sujet","Lumni · 2 min 30 s","https://www.lumni.fr/video/l-accord-du-verbe-avec-le-groupe-sujet"],
 1029:["L’accord du participe passé avec être et avoir","Lumni · 3 min 10 s","https://www.lumni.fr/video/l-accord-du-participe-passe-avec-etre-et-avoir"],
 1032:["Les homophones ce/se, c’est/s’est, ces/ses","Lumni · 3 min 21 s","https://www.lumni.fr/video/les-homophones-cesec-ests-estcesses"],
 1033:["Les mots invariables : adverbes et prépositions","Lumni · 3 min 05 s","https://www.lumni.fr/video/les-mots-invariables-adverbes-et-prepositions"],
 1034:["Les mots variables : déterminants, noms communs, adjectifs","Lumni · 3 min 21 s","https://www.lumni.fr/video/les-mots-variables-determinants-noms-communs-adjectifs"],
 1035:["Les homophones on/on n'/ont","Lumni · 1 min 43 s","https://www.lumni.fr/video/les-homophones-onont"],
 1038:["Les homophones es/est/et","Lumni · 1 min 48 s","https://www.lumni.fr/video/les-homophones-esestet"],
 1039:["Les homophones à / a et son / sont","Lumni · 2 min 09 s","https://www.lumni.fr/video/les-homophones-a-a-et-son-sont"],
 1053:["Accord sujet-verbe au passé composé avec l'auxiliaire être","Lumni · 3 min 17 s","https://www.lumni.fr/video/accord-sujet-verbe-au-passe-compose-avec-l-auxiliaire-etre"],
 1060:["C’est quoi être maire ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-etre-maire"],
 1066:["C'est quoi le 14-Juillet ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-le-14-juillet"],
 1101:["C’est quoi les symboles de la République française ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-les-symboles-de-la-republique"],
 1162:["C'est quoi la solidarité ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-la-solidarite"],
 1165:["C'est quoi les droits de l'enfant ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-les-droits-de-l-enfant"],
 1170:["C'est quoi l'égalité entre les filles et les garçons ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-l-egalite-entre-les-filles-et-les-garcons-1-jour-1-question"],
 1191:["C’est quoi le harcèlement à l’école ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-le-harcelement-a-l-ecole"],
 1218:["Les enfants-médiateurs","Lumni · 2 min 33 s","https://www.lumni.fr/video/harcelement-les-enfants-mediateurs"],
 1250:["Comment se déplacer sans polluer ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/comment-se-deplacer-sans-polluer"],
 1259:["Qui a inventé le train ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/qui-a-invente-le-train"],
 1282:["Pourquoi le vélo a-t-il du succès ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/pourquoi-le-velo-a-t-il-du-succes"],
 1291:["Les synonymes","Lumni · 2 min 12 s","https://www.lumni.fr/video/les-synonymes"],
 1292:["Le mot Préhistoire","Lumni · 1 min 46 s","https://www.lumni.fr/video/prehistoire"],
 1294:["Le mot Moyen Âge","Lumni · 2 min 04 s","https://www.lumni.fr/video/moyen-age"],
 1304:["Le suffixe","Lumni · 2 min 22 s","https://www.lumni.fr/video/le-suffixe"],
 1305:["Le préfixe","Lumni · 1 min 55 s","https://www.lumni.fr/video/le-prefixe"],
 1311:["Les antonymes","Lumni · 2 min 15 s","https://www.lumni.fr/video/les-antonymes"],
 1793:["C’est quoi l’eau potable ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-l-eau-potable"],
 1913:["Est-ce que Christophe Colomb a découvert l'Amérique ?","Lumni · 1 min 01 s","https://www.lumni.fr/video/est-ce-que-christophe-colomb-a-decouvert-l-amerique"],
 1918:["Est-ce que la Lune change vraiment de forme ?","Lumni · 0 min 50 s","https://www.lumni.fr/video/est-ce-que-la-lune-change-vraiment-de-forme"],
 2023:["Le Soleil","Lumni · 4 min 04 s","https://www.lumni.fr/video/le-soleil"],
 2038:["Les Romains","Lumni · 9 min 52 s","https://www.lumni.fr/video/les-romains-9"],
 2196:["L’origine des aliments","Lumni · 4 min 51 s","https://www.lumni.fr/video/l-origine-des-aliments"],
 2197:["Les 7 familles d’aliments","Lumni · 3 min 51 s","https://www.lumni.fr/video/les-7-familles-d-aliments"],
 2200:["La chaîne alimentaire","Lumni · 3 min 59 s","https://www.lumni.fr/video/la-chaine-alimentaire"],
 2203:["Les dangers de l’électricité","Lumni · 5 min 56 s","https://www.lumni.fr/video/les-dangers-de-l-electricite"],
 2204:["Électricité : conducteurs et isolants","Lumni · 5 min 34 s","https://www.lumni.fr/video/electricite-conducteurs-et-isolants"],
 2569:["C’est qui Louis XIV ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-qui-louis-xiv"],
 3064:["« Prendre le relai » au 4x100 mètres","Lumni · 1 min 40 s","https://www.lumni.fr/video/prendre-le-relais-au-4x100-metres"],
 3192:["C’est quoi la liberté d’expression ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-la-liberte-d-expression"],
 3254:["Athlétisme : la course de relais","Lumni · 1 min 29 s","https://www.lumni.fr/video/athletisme-la-course-de-relais"],
 3325:["Quoi de neuf au Moyen Âge ?","Lumni · 5 min 32 s","https://www.lumni.fr/video/quoi-de-neuf-au-moyen-age"],
 3543:["Le cycle de l'eau","Lumni · 1 min 12 s","https://www.lumni.fr/video/le-cycle-de-l-eau-3"],
 3565:["La pollinisation","Lumni · 2 min 52 s","https://www.lumni.fr/video/la-pollinisation"],
 4344:["C’est quoi la Révolution française ?","Lumni · 1 min 42 s","https://www.lumni.fr/video/c-est-quoi-la-revolution-francaise"],
 5251:["Les transports en commun","Lumni · 3 min 18 s","https://www.lumni.fr/video/les-transports-en-commun"],
 y125:["Les suites logiques · bases","Maître Lucas · YouTube","https://www.youtube.com/watch?v=7kdCpfjRfPM"],
 y126:["Les mouvements","Maître Lucas · YouTube","https://www.youtube.com/watch?v=xix4FpbbCIM"],
 y127:["Les signaux","Maître Lucas · YouTube","https://www.youtube.com/watch?v=gARvaSsUT0g"],
 y128:["Les probabilités","Maître Lucas · YouTube","https://www.youtube.com/watch?v=OmyITspw9XQ"],
 y129:["Les mouvements de la Terre","Maître Lucas · YouTube","https://www.youtube.com/watch?v=f_aEjBo6ndA"],
 y130:["La pulsation · extrait","Tout Est Musique · YouTube","https://www.youtube.com/watch?v=M7KFCHAO6Ik&t=107s"],
 y131:["Le tempo · extrait","Tout Est Musique · YouTube","https://www.youtube.com/watch?v=M7KFCHAO6Ik&t=515s"],
 y133:["Où est l’objet ? Les positions en anglais","English Tree TV · YouTube","https://www.youtube.com/watch?v=EFXGJ34qyP8"],
 y134:["Dictée · accorder le verbe avec le sujet","Maître Lucas · YouTube","https://www.youtube.com/watch?v=HK79ka4Ezbw"],
 y138:["La germination","Maître Lucas · YouTube","https://www.youtube.com/watch?v=MO-T-XOWci8"],
 y142:["Dictée · les accords dans le groupe nominal","Maître Lucas · YouTube","https://www.youtube.com/watch?v=BrL4fUePwuY"],
 y145:["Les mots pour poser une question en anglais","Teacher Ham · YouTube","https://www.youtube.com/watch?v=Ww4C71AWDWk"],
 y147:["Calculer une durée","Maître Lucas · YouTube","https://www.youtube.com/watch?v=oRxu7M1g4qM"],
 y149:["Résoudre un problème","Maître Lucas · YouTube","https://www.youtube.com/watch?v=p39NsvRlHEU"],
 y150:["La lumière et les ombres","Laila NAJMI · YouTube","https://www.youtube.com/watch?v=4oJJDhgf_Ig"],
 y151:["Les mélanges","Maître Lucas · YouTube","https://www.youtube.com/watch?v=UKKOzSIZLSo"],
 y152:["Les états de l’eau","L’École Magique de Nadia et Aria · YouTube","https://www.youtube.com/watch?v=PT3qTbZHaGU"]
}

// Aucun appel réseau tant que l’enfant ne choisit pas de lien.
const mathFilms=[
 ["Poser une addition","revoir-les-additions-posees"],
 ["Poser une soustraction","revoir-les-soustractions-posees"],
 ["Apprendre les tables","tables-de-multiplication"],
 ["Diviser en ligne","diviser-en-ligne-cm1-cm2"],
 ["Comprendre les étapes d’un problème","les-etapes-pour-resoudre-des-problemes"],
 ["Résoudre un problème","resoudre-des-problemes-ce2-cm1-cm2"],
 ["Organiser les calculs d’un problème","resoudre-des-problemes-ce2-cm1-cm2"],
 ["Comprendre les fractions","les-fractions-cm1-cm2"],
 ["Comparer des nombres décimaux","comparer-et-ranger-des-nombres-decimaux"],
 ["Décrire une figure","decrire-une-figure"],
 ["Convertir les longueurs","unites-de-mesure-de-longueur-cm1-cm2"],
 ["Reconnaître la proportionnalité","proportionnalite-cm2-cm1"],
 ["Revoir les suites de nombres · bases CP et CE1","suite-de-nombres-cp-ce1"],
 ["Découvrir les probabilités","experiences-aleatoires"],
 ["Calculer une durée","calcul-de-duree-cm1-cm2"],
 ["Poser une multiplication","les-multiplications-posees-a-plusieurs-chiffres-cm1-cm2"],
 ["Calculer la fraction d’un nombre","calculer-la-fraction-dun-nombre"],
 ["Calculer un périmètre","perimetre-cm1-cm2"],
 ["Résoudre un problème avec une inconnue","resoudre-des-problemes-algebriques"],
 ["Convertir les masses","connaitre-les-unites-de-masse-et-leurs-relations"],
 ["Convertir les contenances","les-contenances-litre-cl-cm1-cm2"],
 ["Calculer une aire","aire-cm1-cm2"],
 ["Additionner et soustraire des décimaux","additionner-et-soustraire-des-nombres-decimaux-cm1-cm2"],
 ["Convertir les durées","calcul-de-duree-cm1-cm2"]
]
mathFilms.forEach(([title,slug],n)=>{
 videoLibrary['ml'+n]=[title,'Maître Lucas · Cours vidéo','https://maitrelucas.fr/lecons/'+slug+'/']
})
const memoPages={
 'Présent':[14,'C2 · Le présent'],'Imparfait':[16,'C4 · L’imparfait'],'Futur':[15,'C3 · Le futur'],
 'Passé composé':[17,'C5 · Le passé composé'],'Passé simple':[18,'C6 et C7 · Le passé simple'],
 'Plus-que-parfait':[20,'C8 · Le plus-que-parfait'],'Groupes':[13,'C1 · Les régularités des verbes'],
 'Sujet':[9,'G7 · Le sujet et le verbe'],'Verbe':[9,'G7 · Le sujet et le verbe'],
 'Compléments':[10,'G8 à G10 · Les compléments'],'Accords':[21,'O1 · Les accords'],
 'Homophones':[28,'L4 · Les homonymes'],'Nature des mots':[5,'G3 à G5 · La nature des mots'],
 'Vocabulaire':[28,'L4 · Synonymes et antonymes'],'Participes passés':[17,'C5 · Le participe passé'],
 'Accord avec être':[17,'C5 · Les accords avec être'],'Accord avec avoir':[17,'C5 · Les accords avec avoir'],
 'É ou ER':[17,'C5 · Reconnaître le participe passé'],'Dictées à trous':[21,'O1 · Vérifier les accords'],
 'Dictée mémoire':[21,'O1 · Relire sa dictée']
}
function memoFor(s,q){
 if(s==='Vocabulaire'&&/suffixe|préfixe/i.test(q))return [27,'L3 · Préfixes et suffixes']
 if(s==='Nature des mots'&&/pronom/i.test(q))return [6,'G4 · Les pronoms']
 if(s==='Nature des mots'&&/préposition|adverbe|invariable/i.test(q))return [7,'G5 · Les mots invariables']
 if(s==='Compléments'&&/circonstanciel/i.test(q))return [12,'G10 · Les compléments circonstanciels']
 return memoPages[s]
}
function mathFilm(s,q,op){
 if(s.startsWith('Table de '))return 'ml2'
 if(s==='Multiplication'&&op)return 'ml15'
 if(s==='Fractions'&&/ de |reste|pages/i.test(q))return 'ml16'
 if(s==='Géométrie'&&/périmètre/i.test(q))return 'ml17'
 if(s==='Géométrie'&&/aire|cm²|m²/i.test(q))return 'ml21'
 if(s==='Mesures'&&/\b(kg|g|mg)\b|gramme/i.test(q))return 'ml19'
 if(s==='Mesures'&&/litre|\b([cmd]?l)\b/i.test(q))return 'ml20'
 if(s==='Décimaux'&&/\+|−|somme|coupe|reste|différence/i.test(q))return 'ml22'
 if(s==='Durées'&&/convert|combien de secondes/i.test(q))return 'ml23'
 return 'ml'+math.indexOf(s)
}
Object.assign(videoLibrary,{
 water:['Les états de l’eau','Lumni','https://www.lumni.fr/video/les-etats-de-l-eau-sid-le-petit-scientifique'],
 mixScience:['Mélanges et corps purs','Lumni','https://www.lumni.fr/video/melanges-et-corps-purs-15-mai'],
 day:['La nuit et le jour','Lumni','https://www.lumni.fr/video/la-nuit-et-le-jour-dis-moi-dimitri'],
 sounds:['Les sons et la musique','Lumni','https://www.lumni.fr/video/la-musique-sid-le-petit-scientifique']
})
const lessonVideos={
 'Matière et énergie':'water,mixScience','Terre et espace':'day,1918','Objets et signaux':'2204,y127',
 Mouvement:'743,y126',English:'52,y145,y133',Musique:'sounds,613','La République':'1101,815',
 'Dictée mémoire':'1024,676','Dictées à trous':'676,1024'
}
const labVideos=[['y150',2023],[2204],['y138',2200],['mixScience'],[743],['day','y129']]

const eraVideos=[1292,2038,3325,1913,2569,4344,810,815,787,763,821,745]
function videoHelp(s,i,q='',exercise=false,op=false){
 let list=i===5?'886,885':s.startsWith('Table de ')?'1010,1013':videoTopics[s]
 if(!list)return ''
 const rules={
 'Lecture':[[/fluence/,885]],
 'Décimaux':[[/compar|grand|petit|ordre/,965],[/\+|somme/,964]],
 'Durées':[[/ajoute|termine|finit|arriv/,721]],
 'Mesures':[[/kg|gramme/,739],[/litre|[mc]l\b/,719]],
 'Géométrie':[[/périmètre/,724]],
 'Multiplication':[[/table de/i,1010]],
 'Homophones':[[/\b(ont|on)\b/,1035],[/\b(ces|ses|ce|se)\b/,1032],[/\b(et|est|es)\b/,1038]],
 'Nature des mots':[[/pronom démonstratif/,684],[/déterminant démonstratif/,708],[/pronom/,661],[/épithète|attribut/,657],[/invariable|préposition|adverbe/,1033]],
 'Accords':[[/sujet|verbe/,676],[/participe/,1029]],
 'Dictées à trous':[[/participe/,1029],[/adjectif|pluriel/,1024]],
 'Vocabulaire':[[/suffixe/,1304],[/préfixe/,1305],[/contraire|antonyme/,1311]],
 'La République':[[/école|ferry/,815],[/droit de vote|femmes/,821],[/14 juillet/,1066],[/symbole|devise|drapeau/,1101]],
 'Guerres et Europe':[[/résistan/,759],[/europe|européen/,745],[/191[4-8]|première/,787],[/1939|194[0-5]|seconde/,763]],
 'Se déplacer':[[/vélo/,1282],[/train/,1259],[/commun|bus/,5251]],
 'Internet':[[/privé|mot de passe|danger|photo|inconnu/,407]],
 'Se nourrir':[[/famille|équilibr/,2197]],
 'Inégalités dans le monde':[[/médecin|soin/,948],[/pauv/,520]],
 'Mieux habiter':[[/eau potable/,1793],[/vélo/,1282],[/transport/,5251]],
 'Matière et énergie':[[/circuit|conducteur|isolant|pile/,2204],[/mélange|dissou|filtr/,'mixScience'],[/cycle|pluie/,3543]],
 'Le vivant':[[/germ|graine/,'y138'],[/pollen|pollin/,3565]],
 'Terre et espace':[[/lune/,1918],[/étoile/,2023]],
 'Objets et signaux':[[/danger/,2203],[/circuit|pile|ampoule/,2204]],
 'Mouvement':[[/vitesse|km\/h/,743]],
 'English':[[/colou?r|red\b|blue|green|yellow/,52],[/who|what|how|when|why/,'y145']],
 'Vivre ensemble':[[/harcèl|harcel/,1191],[/égalité|fille/,1170],[/expression|opinion/,3192],[/conflit|médiat/,1218],[/droit/,1165],[/photo|internet/,407],[/aid|solidar/,1162]],
 'Arts visuels':[[/ombre/,399],[/paysage/,397]],
 'Musique':[[/instrument/,613],[/tempo/,'y131']]
 }
 const match=rules[i===5?'Lecture':s]?.find(([r])=>r.test(String(q).toLowerCase()))
 const key=i===5?'Lecture':s.startsWith('Table de ')?'Multiplication':s
 const candidates=[...new Set([...(match?[String(match[1])]:[]),...(lessonVideos[key]||list).split(',')])]
 const films=candidates.filter(id=>videoLibrary[id])
 const lumni=films.filter(id=>videoLibrary[id][2].startsWith('https://www.lumni.fr/'))
 const primary=i===0?[mathFilm(s,q,op)]:lumni.slice(0,1)
 if(i===0&&key==='Géométrie'&&!q)primary.push('ml17','ml21')
 if(i===0&&key==='Mesures'&&!q)primary.push('ml19','ml20')
 if(i===0&&key==='Fractions'&&!q)primary.push('ml16')
 if(i===0&&key==='Problèmes CM2'&&!q)primary.push('ml18')
 if(i===0&&key==='Multiplication'&&!q&&!op&&!s.startsWith('Table de '))primary.push('ml15')
 const ids=[...new Set([...primary,...(i===0?lumni:films)])].filter(id=>videoLibrary[id])
 return videoButton(ids.slice(0,3),exercise,key,i===1?memoFor(s,q):null)
}
function videoButton(ids,exercise=false,key='',memo=null){
 if(!ids.length)return ''
 const topic=Object.keys(guides).indexOf(key)
 const page=memo?memo[0]:0
 const label=ids[0]?.toString().startsWith('ml')?'▶ Vidéo · Maître Lucas':page?'▶ Vidéo et fiche':videoLibrary[ids[0]][1].startsWith('Lumni')?'▶ Vidéo · Lumni':'▶ Aide vidéo'
 return '<button type="button" class="videoHelp" data-videos="'+ids.join(',')+'" data-exercise="'+Number(exercise)+'" data-topic="'+topic+'" data-page="'+page+'" data-memo="'+(memo?.[1]||'')+'" onclick="openVideoHelp(this)">'+label+'</button>'
}
function openVideoHelp(button){
 const exercise=button.dataset.exercise==='1'
 const key=Object.keys(guides)[Number(button.dataset.topic)]
 const panel=document.createElement('dialog')
 panel.id='videoPanel'
 panel.setAttribute('aria-labelledby','videoTitle')
 panel.innerHTML='<button autofocus type="button">← Retour</button><h2 id="videoTitle"></h2><p></p>'
 panel.querySelector('h2').textContent=key||'Aide vidéo'
 const back=panel.querySelector('button')
 back.textContent=button.closest('dialog,.guidePage')?'← Retour à la leçon':exercise?'← Retour à ma question':'← Retour à mon activité'
 back.onclick=()=>panel.close()
 panel.onclose=()=>panel.remove()
 const offline=navigator.onLine===false
 panel.querySelector('p').textContent=offline?'Les vidéos et les fiches externes nécessitent Internet. Tu peux continuer ici.':'Le cours s’ouvre sur un autre site. Reviens ici pour t’entraîner.'
 function markHelp(){if(exercise&&!done)used=true;silence()}
 function resource(title,source,url){
  const link=document.createElement('a'),label=document.createElement('small')
  link.href=url
  link.target='_blank'
  link.rel='noopener noreferrer'
  label.textContent=source+' ↗'
  link.append(label,document.createTextNode(title))
  link.onclick=markHelp
  panel.append(link)
 }
 if(!offline){
  const films=button.dataset.videos.split(',').map(id=>videoLibrary[id])
  resource(...films[0])
  const page=Number(button.dataset.page)
  if(page)resource(button.dataset.memo,'La Classe de Mallory · Mémo CM2 · PDF p. '+page,'https://laclassedemallory.net/wp-content/uploads/2025/07/lecons-francais-cm2-2-2.pdf#page='+page)
  for(const film of films.slice(1))resource(...film)
 }
 if(key){
  const drill=document.createElement('button'),area=document.createElement('div')
  drill.textContent='Je vérifie si j’ai compris · sans note'
  drill.className='go'
  drill.onclick=()=>{
   markHelp()
   drill.hidden=true
   guidedChoices(area,practiceSteps(key),0,'')
   area.scrollIntoView({block:'nearest'})
   area.querySelector('button,input')?.focus({preventScroll:true})
  }
  panel.append(drill,area)
 }
 if(offline&&exercise&&!button.closest('dialog')&&!done){
  const help=document.createElement('button')
  help.textContent='Afficher un indice'
  help.onclick=()=>{panel.close();hint()}
  panel.append(help)
 }
 document.body.append(panel)
 panel.showModal()
}
