/* TESS_NAME_RELEASE_75 */
// Each row pairs a term with a definition and a situation for transfer.
const workshops={}
function casesFor(topic,rows){
 const entries=rows.split(';').map(r=>r.split('|'))
 workshops[topic]=entries.flatMap(([term,definition,example])=>{
 const others=entries.filter(a=>a[0]!==term)
 return [
 ['Quel mot ou repère correspond à cet indice ? '+definition,term,example,others.map(a=>a[0])],
 ['Quelle explication correspond à « '+term+' » ?',definition,example,others.map(a=>a[1])],
 [example,term,definition,others.map(a=>a[0])]
 ]
 })
}
casesFor('La République','Le maire|Il est élu par le conseil municipal.|Qui préside le conseil qui vote le budget de ta commune ?;La mairie|Elle abrite les services municipaux.|Où demander un acte de naissance sur place dans sa commune de naissance ?;Le scrutin|C’est une opération de vote.|On installe une urne et des isoloirs. Quel événement prépare-t-on ?;La devise|Elle réunit trois valeurs républicaines.|Liberté, Égalité, Fraternité figurent au fronton de l’école. Comment appelle-t-on cette formule ?;La Marseillaise|C’est l’hymne national français.|Lors d’une cérémonie, les musiciens jouent l’hymne français. Quel est son titre ?')
casesFor('Âge industriel','La mine|On y extrait du charbon.|Un enfant du XIXᵉ siècle décrit des galeries souterraines et des wagonnets de charbon. Où travaille-t-il ?;La vapeur|Gaz produit quand on fait bouillir de l’eau.|Une chaudière chauffe de l’eau. Qu’est-ce qui pousse le piston ?;L’usine|Lieu qui rassemble des machines de production.|Des centaines de métiers à tisser fonctionnent dans un bâtiment. Quel est ce lieu ?;Le chemin de fer|Réseau de voies pour les trains.|Une ville construit une gare pour recevoir du charbon. Quel réseau arrive en ville ?;L’exode rural|Départ des habitants des campagnes vers les villes.|Une famille quitte sa ferme pour vivre près des ateliers urbains. Quel phénomène illustre-t-elle ?')
casesFor('Guerres et Europe','1914|Début de la Première Guerre mondiale.|Une lettre annonce la mobilisation en France au début de la Grande Guerre. De quelle année date-t-elle ?;1918|Armistice du 11 novembre.|Un soldat raconte que les combats cessent sur le front occidental à la fin de la Grande Guerre. Quelle année ?;1939|Début de la Seconde Guerre mondiale en Europe.|La France déclare la guerre à l’Allemagne après l’invasion de la Pologne. Quelle année ?;1945|Fin de la Seconde Guerre mondiale.|Le premier 8 mai célébrant la victoire des Alliés en Europe tombe en quelle année ?;1957|Signature des traités de Rome.|Six pays fondent la Communauté économique européenne à Rome. Quelle année ?')
casesFor('Vie au Moyen Âge','Le paysan|Il cultive les terres.|Qui laboure puis sème du blé pour la prochaine récolte ?;Le copiste|Il reproduit des textes à la main.|Qui utilise une plume pour reproduire un manuscrit page après page ?;Le chevalier|Combattant à cheval.|Un jeune homme reçoit ses armes lors de l’adoubement. Quel titre obtient-il ?;Le meunier|Il transforme le grain en farine.|À qui apporter le blé récolté avant de préparer la pâte à pain ?;Le forgeron|Il travaille le métal chauffé.|Qui utilise une enclume pour fabriquer des outils en fer ?')
casesFor('Explorations','La boussole|Elle indique le nord magnétique.|Sans étoile visible, quel instrument à aiguille aide à garder le cap ?;Le port|Lieu aménagé pour accueillir les bateaux.|Où décharger des épices sur un quai ?;Le cap|Pointe de terre qui avance dans la mer.|Le navigateur contourne la pointe sud-ouest de l’Afrique, dite de Bonne-Espérance. Quel relief longe-t-il ?;La carte marine|Elle représente les côtes et les routes en mer.|Sur quel document tracer un trajet en évitant les récifs ?;La caravelle|Voilier utilisé lors des grandes explorations.|La Niña emporte des marins en 1492. Quel type de navire est-ce ?')
casesFor('Monarchie','Clovis|Roi des Francs baptisé à Reims vers 500.|Qui est le roi franc associé au vase de Soissons ?;Charlemagne|Empereur couronné en 800.|Qui reçoit la couronne impériale à Rome le jour de Noël en 800 ?;François Ier|Roi de la Renaissance qui invite Léonard de Vinci en France.|Quel roi lance le chantier de Chambord en 1519 ?;Louis XIV|Le Roi-Soleil.|Qui installe sa cour à Versailles en 1682 ?;Louis XVI|Roi au début de la Révolution française.|Qui règne en France lors de la prise de la Bastille ?')
casesFor('Révolution','1789|Année de la prise de la Bastille.|Les députés abolissent les privilèges dans la nuit du 4 août. Quelle année ?;1791|Première Constitution française écrite.|Deux ans après la prise de la Bastille, la France devient une monarchie constitutionnelle. Quelle année ?;1792|Début de la Première République.|La Convention abolit la royauté trois ans après 1789. Quelle année ?;1793|Année de la mort de Louis XVI.|Le roi déchu est exécuté en janvier, un an après 1792. Quelle année ?;1799|Fin de la Révolution avec le coup d’État de Bonaparte.|Dix ans après 1789, le Consulat commence. Quelle année ?')
casesFor('Se déplacer','La légende|Explique les symboles du plan.|Où vérifier ce que représente un trait violet sur la carte ?;La correspondance|Changement de ligne pendant le trajet.|Tu descends du bus pour prendre le métro. Comment appelle-t-on ce changement ?;La piste cyclable|Voie réservée notamment aux vélos.|Quel aménagement permet de pédaler à l’écart des voitures ?;Le covoiturage|Partage d’une voiture pour un même trajet.|Deux familles se rendent ensemble au stade dans une seule voiture. Quelle pratique adoptent-elles ?;L’itinéraire|Chemin choisi pour un déplacement.|Tu traces sur un plan les rues à suivre de la maison à la bibliothèque. Que dessines-tu ?')
casesFor('Internet','Un navigateur|Logiciel pour consulter des sites.|Quelle application ouvre une page à partir de son adresse web ?;Un moteur de recherche|Service qui classe des pages selon des mots-clés.|Tu tapes « volcans en France » et obtiens une liste de sites. Quel service a fait ce tri ?;Un câble sous-marin|Liaison physique posée au fond des mers.|Quelle installation sur le fond de l’Atlantique peut transporter un message vers le Canada ?;Un serveur|Ordinateur qui fournit des ressources à distance.|Quel ordinateur héberge les images envoyées aux visiteurs du site de l’école ?;Un mot de passe|Secret qui protège un compte.|Un camarade veut entrer dans ton compte. Quel secret dois-tu garder pour toi ?')
casesFor('Mieux habiter','Le composteur|Transforme des déchets organiques en amendement.|Où déposer les épluchures pour enrichir ensuite la terre ?;Le récupérateur d’eau|Réservoir alimenté par la pluie.|Que raccorder à une gouttière pour arroser quand il fait sec ?;La haie|Rangée d’arbustes.|Que planter en bordure de champ pour abriter les oiseaux du vent ?;Le jardin partagé|Terrain cultivé ensemble par des habitants.|Des voisins entretiennent collectivement un potager de quartier. Quel lieu ont-ils créé ?;Le sol perméable|Surface qui laisse pénétrer la pluie.|Quel type de sol choisir pour réduire les flaques en favorisant l’infiltration ?')
casesFor('Se nourrir','La production|Culture ou élevage à la ferme.|Une agricultrice récolte ses tomates. Quelle étape est-ce ?;La transformation|Fabrication d’un autre aliment.|Une laiterie fabrique du yaourt avec du lait. Quelle étape ?;Le transport|Déplacement des produits.|Un camion livre les pommes au marché. Quelle étape décrit le trajet ?;La vente|Échange contre de l’argent.|Le marchand encaisse le prix du panier. À quelle étape participe-t-il ?;La consommation|Utilisation des aliments pour se nourrir.|Au goûter, tu manges une pomme. Quelle étape du circuit termines-tu ?')
casesFor('Inégalités dans le monde','L’accès aux soins|Possibilité de se faire soigner.|Un dispensaire ouvre dans un village loin de l’hôpital. Quel accès améliore-t-il ?;L’accès à l’eau potable|Possibilité de boire une eau saine.|Une station élimine les microbes de l’eau du village. Quel accès améliore-t-elle ?;L’accès à l’éducation|Possibilité de suivre une scolarité.|Un bus scolaire gratuit dessert enfin les hameaux. Quel accès favorise-t-il directement pour les élèves ?;L’accès à l’électricité|Possibilité d’alimenter des appareils en courant.|Des panneaux solaires permettent d’allumer les lampes le soir. Quel accès améliorent-ils ?;L’accès à Internet|Possibilité de se connecter au réseau mondial.|La fibre arrive dans une vallée isolée. Quel accès améliore-t-elle ?')
casesFor('Matière et énergie','La fusion|Passage du solide au liquide.|Un glaçon devient une flaque. Quel changement observes-tu ?;La solidification|Passage du liquide au solide.|La surface d’un lac gèle. Quel changement a lieu ?;L’évaporation|Passage lent du liquide au gaz à la surface.|Le linge sèche sans bouillir. Quel phénomène explique le séchage ?;La condensation liquide|Passage du gaz au liquide.|De la buée apparaît sur une vitre froide. Quel changement explique ces gouttes ?;La filtration|Séparation avec une barrière poreuse.|Du sable reste dans un papier tandis que l’eau le traverse. Quelle méthode reconnais-tu ?')
casesFor('Le vivant','La germination|Début du développement de la graine en plantule.|Une petite racine sort de la graine humide. Quel phénomène commence ?;La pollinisation|Transport du pollen jusqu’au stigmate d’une fleur.|Une abeille dépose du pollen sur une autre fleur. À quoi contribue-t-elle ?;La dispersion|Éloignement des graines de la plante mère.|Le vent emporte les fruits légers du pissenlit. Quel phénomène facilite-t-il ?;La décomposition|Transformation des restes d’êtres vivants par des organismes.|Des champignons transforment les feuilles mortes au sol. Quel processus observes-tu ?;La photosynthèse|Production de matière organique à la lumière par les végétaux verts.|Une feuille éclairée utilise de l’eau et du dioxyde de carbone pour fabriquer des sucres. Quel phénomène ?')
casesFor('Terre et espace','La rotation terrestre|Tour de la Terre sur elle-même en environ 24 heures.|Pourquoi un même village passe-t-il du jour à la nuit ?;La révolution terrestre|Tour de la Terre autour du Soleil.|Quel mouvement s’achève en environ 365 jours et un quart ?;La Lune|Satellite naturel de la Terre.|Quel astre tourne autour de notre planète et nous montre des phases ?;Le Soleil|Étoile de notre système.|Quel astre produit la lumière que la Lune renvoie vers nous ?;L’atmosphère|Couche de gaz autour de la Terre.|Dans quelle enveloppe terrestre les nuages se forment-ils ?')
casesFor('Objets et signaux','Le capteur|Détecte une grandeur physique.|Quelle pièce détecte la baisse de lumière pour déclencher un éclairage ?;Le moteur|Produit un mouvement mécanique.|Quelle pièce fait tourner les pales d’un ventilateur électrique ?;La pile|Fournit de l’énergie électrique à partir de réserves chimiques.|Quel élément remplaçable alimente une télécommande sans prise ?;Le haut-parleur|Transforme un signal électrique en son.|Quel élément fait entendre la musique dans une enceinte ?;L’interrupteur|Ouvre ou ferme un circuit.|Sur quel composant appuyer pour couper manuellement le courant d’une lampe ?')
casesFor('Mouvement','Rectiligne|Trajectoire en ligne droite.|Un ascenseur monte verticalement. Quelle est la forme de sa trajectoire ?;Circulaire|Trajectoire en forme de cercle.|Quelle est la trajectoire d’une nacelle de grande roue vue depuis le sol ?;Uniforme|Vitesse constante.|Le train parcourt toujours la même distance chaque seconde. Quel est son mouvement selon la vitesse ?;Accéléré|Vitesse qui augmente.|En une seconde un vélo parcourt 2 m, puis 4 m la seconde suivante, puis 6 m. Quel type de mouvement selon la vitesse ?;Ralenti|Vitesse qui diminue.|Une balle parcourt 9 m, puis 6 m, puis 3 m en trois secondes successives. Quel type de mouvement selon la vitesse ?')
casesFor('English','Where|Où|Complète la question pour obtenir cette réponse. … do you live? — In London.;When|Quand|… is your birthday? — In June.;Who|Qui|… is at the door? — My sister.;How many|Combien (pour compter)|… apples are there? — Three.;What colour|De quelle couleur|… is your bag? — It is green.')
casesFor('Vivre ensemble','La solidarité|S’entraider face aux difficultés.|La classe collecte des fournitures pour les familles sinistrées. Quelle valeur illustre cette aide ?;La liberté d’expression|Pouvoir donner son avis dans le respect de la loi.|Deux élèves défendent des idées différentes pendant un débat. Quelle liberté exercent-ils ?;L’égalité|Avoir les mêmes droits.|Filles et garçons peuvent tous se présenter à l’élection des délégués. Quel principe est appliqué ?;La confidentialité|Ne pas diffuser une information privée.|Tu gardes pour toi l’adresse confiée par une amie. Quel principe respectes-tu ?;La médiation|Aide d’une personne neutre pour résoudre un désaccord.|Un camarade écoute deux élèves en conflit et les aide à trouver une solution. Quelle démarche utilise-t-il ?')
casesFor('Arts et mouvement','L’unisson|Tous font le même geste en même temps.|Les quatre danseurs lèvent ensemble le bras droit puis sautent ensemble. Quel procédé ?;Le canon|Même enchaînement commencé en décalage.|Un danseur commence, un autre reprend les mêmes gestes deux temps après. Quel procédé ?;Le miroir|Gestes symétriques face à face.|Face à toi, je lève la main gauche quand tu lèves la droite, comme un reflet. Quel procédé ?;L’immobilité|Absence de mouvement.|Les danseurs gardent une pose de statue pendant huit temps. Quel effet ?;L’improvisation|Invention sur le moment.|Sans suite apprise, chacun invente des gestes en découvrant la musique. Quelle démarche ?')
casesFor('Arts visuels','Le premier plan|Partie qui paraît la plus proche.|Un grand arbre devant les maisons cache une partie du village. Sur quel plan est cet arbre ?;L’arrière-plan|Partie la plus éloignée.|Derrière le port et la ville, on devine les montagnes au loin. Où sont-elles dans l’image ?;Le portrait|Représentation d’une personne dont on montre les traits.|Une artiste peint le visage de sa sœur. Quel genre choisit-elle ?;La nature morte|Composition d’objets immobiles.|Une toile représente seulement une tasse et trois fruits. Quel est son genre ?;La perspective|Technique donnant une impression de profondeur.|Les deux rails dessinés semblent se rejoindre à l’horizon. Quelle technique crée cette illusion ?')
casesFor('Musique','La pulsation|Battement régulier.|Tu frappes du pied à intervalles réguliers pour accompagner une chanson. Que marques-tu ?;Le tempo|Vitesse de la pulsation.|Le chef passe de 60 à 90 battements par minute. Que modifie-t-il ?;Le timbre|Couleur sonore propre à une voix ou un instrument.|Tu reconnais la flûte et le piano qui jouent la même note aussi fort. Grâce à quoi ?;La hauteur|Caractère grave ou aigu du son.|Tu chantes la même mélodie plus aigu sans chanter plus fort. Que changes-tu ?;L’intensité|Force du son.|L’orchestre joue de plus en plus fort sans accélérer. Quel paramètre varie ?')
casesFor('EPS et coopération','Le témoin|Objet transmis lors du relais.|Que se passent les coureurs de main en main pour poursuivre le relais ?;La zone de transmission|Espace prévu pour échanger le témoin.|Entre quelles limites tracées sur la piste les deux partenaires doivent-ils faire l’échange ?;Le chronométreur|Personne qui mesure la durée de la course.|Qui déclenche la montre au départ et l’arrête à l’arrivée ?;L’observateur|Personne chargée de relever des indices sur une action.|Qui note sur une fiche si la transmission a eu lieu sans ralentir ?;Le receveur|Coureur qui prend le témoin du partenaire.|Au moment de la transmission, quel coureur tend la main pour recevoir l’objet ?')
const tierNames=['1 · Je découvre','2 · Je m’entraîne','3 · Je relève un défi']
function levelsFor(i,k,t=0,mode='skill',v=''){
 const s=t?'Table de '+t:mode==='book'?stories[k][0]:mode==='memory'?'Dictée mémoire':mode==='verb'?times[k]:skills[i][k]
 const focus=times.includes(s)
 const details=focus?['Reconnaître la bonne terminaison.','Varier les personnes et les groupes.','Écrire la forme complète sans choix.'+(s==='Imparfait'?' Attention à nous criions, vous mangiez et je plaçais.':'')]:
 mode==='memory'?['Phrase courte','Accords dans la phrase','Phrase longue ou accord difficile']:
 mode==='book'?['Retrouver les détails','Comprendre le récit','Interpréter les indices']:
 t?['Facteurs de 1 à 5','Toute la table','Facteur manquant']:
 s==='Fractions'?['Partager, colorier et lire','Fractions simples et équivalentes','Problèmes à plusieurs étapes']:
 i===0?['Petits nombres et une étape','Appliquer la méthode','Calculs plus complexes']:
 workshops[s]?['Reconnaître un mot avec un indice','Retrouver sa définition','Résoudre une situation']:
 ['Reconnaître avec deux choix','Comparer et appliquer la règle','Analyser une phrase ou écrire la réponse']
 const startAt=n=>"launchLevel("+[i,k,t,"'"+mode+"'","'"+v+"'",n].join(',')+")"
 const r=record(s)
 show(btn('← '+names[i],'openTopic('+i+')')+'<h1>'+s+(v?' · '+v:'')+'</h1>'+videoHelp(s,i,'',false,mode==='columns')+'<section><h2>Choisis ton entraînement</h2><div class="levelSelectArea">'+btn('Parcours adapté',startAt(-1),'go autoChoice')+'<p class="autoHint">Le carnet adapte la difficulté à tes réponses.</p><h3>Ou choisis une marche</h3>'+levelChoiceCards(r.n?r.l:null,startAt,details)+'</div>'+((i===0&&k===2&&mode==='skill')?btn(t?'📚 Apprendre la table de '+t:'📚 Apprendre les tables de 2 à 12',t?'leisure.openTable('+t+')':'leisure.tablesPage()','go')+(t?' '+btn('🎙 Tess, interroge-moi','leisure.tableQuiz('+t+')'):'')+' ':'')+btn('📖 Ma leçon',"lesson('"+s+"',"+i+",false)")+ '</section>')

}
function launchLevel(i,k,t,mode,v,n){
 const manual=n<0?null:n
 if(mode==='verb')return drill(v,k,manual)
 if(mode==='book')return quiz(k,manual)
 if(mode==='memory')return flash(manual)
 if(mode==='columns')return startColumns(k,manual)
 start(i,k,t,manual)
}
function tenseItem(v,k,j,l){
 const a=verbTask(v,k,j),o=verbs[v]
 const subject=l===2?['je','tu','le frère des jumelles','Paul et moi','Léo et toi','les amies de Paul'][j]:persons[j];
 const context=l===2&&j===3?'Lina parle à la maîtresse : elle dit « Paul et moi… ». Le sujet est dans les paroles de Lina.':l===2&&j===4?'La maîtresse parle à Jade, qui est avec Léo : elle dit « Léo et toi… ». Le sujet est dans les paroles de la maîtresse.':'';
 a[6]={conjugaison:{verb:v,tense:times[k],subject,person:j,pronoun:['je','tu','il','nous','vous',l===2?'elles':'ils'][j],presentNous:o.forms[0][3],context}};
 if(l===2){
 const sub=['je','tu','le frère des jumelles','Paul et moi','Léo et toi','les amies de Paul'][j]
 const label=o.aux&&k>=4&&[0,1,3,4].includes(j)?(j<2?' (un garçon)':' (deux garçons)'):''
 a[0]=times[k]+' • '+v+' — sujet : « '+sub+' »'+label+'. Écris seulement le verbe conjugué.'
 }
 if(k===1){
 const end=['ais','ais','ait','ions','iez','aient'][j]
 const stem=a[1].slice(0,-end.length)
 a[2]=(v==='être'?'Être a pour radical ét-.':/ger$/.test(v)?'Garde le e devant a, enlève-le devant i.':/cer$/.test(v)?'Écris ç devant a et c devant i.':/ier$/.test(v)?'Le i du radical reste devant -ions et -iez.':'Pars de « nous '+o.forms[0][3]+' » et enlève -ons.')+' Cherche la terminaison de « '+persons[j]+' ».'
 a[7]=persons[j]+' → '+stem+' + '+end+' → '+conjugate(v,k,j)+'. '+a[2]
 }else a[7]=persons[j]+' → '+conjugate(v,k,j)+'. '+a[2]
 return a
}
const grammarPlus={}
function grammar(s,h,rows){
 grammarPlus[s]=rows.split(';').map(r=>{let [q,x,...w]=r.split('|');return [q,x,h,w,1,s]})
}
grammar('Compléments','Repère le verbe. Demande à qui, de quoi, où ou quand selon la consigne.','Lina téléphone à sa tante. Recopie le COI.|à sa tante|Lina|téléphone;Il parle de son voyage. Recopie le COI.|de son voyage|Il|parle;Chaque jeudi, Lou nage. Recopie le complément de temps.|Chaque jeudi|Lou|nage;Dans la cour, les enfants jouent. Recopie le complément de lieu.|Dans la cour|les enfants|jouent;Léo offre une fleur à sa sœur. Recopie le COI.|à sa sœur|une fleur|Léo;Ce matin, Lina a rangé ses cahiers. Recopie le COD.|ses cahiers|Ce matin|Lina')
grammar('Nature des mots','Regarde le rôle du mot dans cette phrase. Devant un nom, le peut être un déterminant, devant un verbe un pronom.','Je le connais. Nature de « le » ?|pronom|déterminant|nom;Le vent souffle. Nature de « le » ?|déterminant|pronom|adjectif;Elle marche. Nature de « marche » ?|verbe|nom|adverbe;La marche est haute. Nature de « marche » ?|nom|verbe|adjectif;Il parle fort. Nature de « fort » ?|adverbe|nom|adjectif;Un vent fort se lève. Nature de « fort » ?|adjectif|adverbe|nom')
grammar('Vocabulaire','Remplace le mot par chaque proposition et vérifie le sens dans la phrase.','Une voix douce. « Douce » signifie ici…|calme|sucrée|salée;Une idée lumineuse est…|brillante|éclairée par le soleil|aveuglante;Le bouchon sur la route est…|un embouteillage|un couvercle|une fermeture;Dévorer un roman, c’est…|le lire avec passion|le déchirer|le ranger;Donner sa langue au chat, c’est…|renoncer à deviner|nourrir son animal|parler doucement;Prendre ses jambes à son cou, c’est…|s’enfuir|s’étirer|se reposer')
grammar('Homophones','Teste un remplacement : avait, étaient, ici, ou bien, les siens ou ceux-là.','Regarde … livres-ci ! (déterminant démonstratif)|Ces|Ses|C’est;Il … levé tôt. (se lever)|s’est|c’est|ses;… mon tour !|C’est|S’est|Ces;Voici la maison … je vis.|où|ou|août;Pose ton sac …, près du banc.|là|la|l’a;Cette clé, elle … retrouvée.|l’a|la|là')
grammar('Accords','Repère le noyau du groupe sujet, sans te laisser tromper par le nom le plus proche.','Le panier de fraises … lourd. (être au présent)|est|sont|es;Les jouets de Paul … ici. (rester au présent)|restent|reste|restes;La voiture des voisins … au loin. (rouler au présent)|roule|roulent|roules;Lina et moi … ici. (venir au présent)|venons|viennent|viens;Paul et toi … vite. (courir au présent)|courez|courent|cours;Le chant des oiseaux … la forêt. (animer au présent)|anime|animent|animes')
for(const [subject,verb,rest] of [['Le gardien des jardins','ferme','la grille'],['Les amis de Lina','préparent','le goûter'],['Ma sœur et moi','choisissons','un album'],['Paul et toi','écoutez','la radio'],['La voisine de mes parents','arrose','les fleurs'],['Les chats de mon frère','observent','la rue']]){
 const sentence='Ce matin, '+(subject.startsWith("Paul")?subject:subject[0].toLowerCase()+subject.slice(1))+' '+verb+' '+rest+'. '
 for(const s of ['Sujet','Verbe'])(grammarPlus[s]??=[]).push([sentence+'Recopie '+(s==='Sujet'?'tout le groupe sujet.':'le verbe conjugué.'),s==='Sujet'?subject:verb,s==='Sujet'?'Qui fait l’action ? Garde les précisions sur cette personne.':'Change le temps de la phrase.',[rest,'Ce matin'],1,s])
}

const ppProgression=[
 [
 ['Hier, j’ai … une chanson. (chanter)','chanté','Avec avoir, cherche le participe passé du verbe chanter.','chanter','chantée'],
 ['Nous avons … notre travail. (finir)','fini','Le participe passé de finir se termine par i.','finir','finis'],
 ['Tu as … une couleur. (choisir)','choisi','Pense à la forme après « tu as ».','choisir','choisis'],
 ['Il a … son dessin. (terminer)','terminé','Après a, on utilise le participe passé.','terminer','terminés'],
 ['Vous avez … une pomme. (manger)','mangé','Remplace manger par finir pour tester la forme.','manger','mangée'],
 ['Elle a … le ballon. (lancer)','lancé','Le participe passé du verbe du premier groupe finit en -é.','lancer','lance']
 ],
 [
 ['Les filles sont … à l’heure. (arriver)','arrivées','Avec être, cherche le genre et le nombre du sujet.','arrivé','arrivés'],
 ['Les garçons sont … en vacances. (partir)','partis','Le sujet masculin pluriel commande un s.','parti','parties'],
 ['Julie est … dans la cour. (entrer)','entrée','Julie est féminin singulier et l’auxiliaire est être.','entré','entrées'],
 ['Ils ont … les clés. (prendre)','pris','Avec avoir, le COD est après le verbe.','prises','prendre'],
 ['Nous avons … une lettre. (écrire)','écrit','Trouve la forme irrégulière après avoir.','écrite','écrire'],
 ['Les enfants ont … des images. (voir)','vu','Le COD est après ; le participe ne s’accorde pas avec le sujet.','vus','vues'],
 ['Elles ont … leurs livres. (lire)','lu','Le COD suit le participe.','lues','lire'],
 ['La porte est … depuis ce matin. (ouvrir)','ouverte','Avec être, le participe se rapporte à la porte.','ouvert','ouvrir']
 ],
 [
 ['Les lettres que tu as … sont sur la table. (écrire)','écrites','Le COD que reprend les lettres et précède le participe.','écrit','écrits'],
 ['Les pommes que j’ai … étaient mûres. (cueillir)','cueillies','Le COD féminin pluriel précède le verbe.','cueilli','cueillis'],
 ['Ces deux histoires, elle les a … hier. (raconter)','racontées','Les reprend histoires, féminin pluriel, avant avoir.','raconté','racontés'],
 ['Les dessins qu’ils ont … sont affichés. (faire)','faits','Le COD masculin pluriel est placé avant.','fait','faites'],
 ['Les élèves ont … les consignes avant de commencer. (comprendre)','compris','Le COD suit le verbe : pas d’accord avec les élèves.','comprises','comprisées'],
 ['La veste que tu avais … est encore humide. (mettre)','mise','Que remplace la veste, féminin singulier.','mis','mises'],
 ['Les deux amies étaient … avant midi. (revenir)','revenues','Avec être, accorde avec les deux amies.','revenu','revenus'],
 ['Les photos qu’elle nous a … sont magnifiques. (montrer)','montrées','Le COD que reprend les photos et se place avant avoir.','montré','montrés']
 ]
];

function gradedPool(i,s,l){
 if(workshops[s]){
 const tasks=workshops[s].filter((a,j)=>j%3===l).map(([q,x,h,w])=>[q,x,h,w,i,s,{choice:true},x+' — '+h])
 if(l===2)for(const [q,x,h,w] of [...tasks]){
 const matches=workshops[s].filter((r,j)=>j%3===1&&r[0]!=='Quelle explication correspond à « '+x+' » ?')
 tasks.push(['Trouve la réponse dans ta tête, puis choisis son sens ou le repère associé. '+q,h,'Cherche le mot puis son sens.',matches.map(r=>r[1]),i,s,{choice:true},x+' — '+h])
 }
 if(l===1)tasks.push(...bank.filter(a=>a[4]===i&&a[5]===s))
 return tasks
 }
 if(times.includes(s)){
 const k=times.indexOf(s)
 const vs=Object.keys(verbs).filter(v=>l===0?['être','avoir','chanter','finir','jouer','aller'].includes(v):l===1?!/ger$|cer$|ier$/.test(v):verbs[v].g===3||/ger$|cer$|ier$/.test(v))
 return vs.flatMap(v=>(k===3?[2,5]:[0,1,2,3,4,5]).map(j=>tenseItem(v,k,j,l)))
 }
 let p=bank.filter(a=>a[4]===i&&a[5]===s)
 if(l===0&&starters[s])return starters[s].map(row=>{let [q,x,w,h]=row.split('|');return [q,x,h,[w],1,s]})
 if(grammarPlus[s]&&l===2)return grammarPlus[s]
 if(s==='Dictées à trous')return l===0?p.slice(0,9):l===1?p.slice(9):p.slice(20).concat(grammarPlus.Accords.map(a=>[...a.slice(0,5),s]))
 if(s==='Accord avec avoir')return p.filter(a=>l===1||a[0].startsWith('Léa')===(l===0))
 if(s==='Accord avec être'&&l===0)return p.slice(0,6)
 if(s==='Accord avec être'&&l===2)return p.map(([q,x,h,w])=>[q.replace('Lina','La sœur de mes amis').replace('Les garçons','Les cousins de Zoé').replace('Les filles','Les voisines de Tom'),x,h,w,1,s])
 if(s==='Accord avec avoir'&&l===2)return p.filter(a=>a[0].startsWith('Les ')).map(([q,x,h,w])=>[q.replace(' que Léa a',', Léa les a').replace(' sont ici.', ' hier.'),x,h.replace('« que »','« les »'),w,1,s])
 if(s==='É ou ER'&&l===2)return p.map(a=>[a[0].replace('Il va','Il vient de').replace('Il a','Il a déjà'),a[1],a[0].includes('va')?'Après de, essaie de dire finir.':a[2],...a.slice(3)])
 if(s==='Participes passés'){const context=ppProgression[l].map(([q,x,h,...w])=>[q,x,h,w,1,s]);const forms=p.filter(a=>{const v=a[0].split('« ')[1]?.split(' »')[0];return verbs[v]&&(l===1||(l===0?verbs[v].g===1||verbs[v].g===2:verbs[v].g===3||verbs[v].g===0))});return l===2?context:forms.concat(context)}
 if(s==='Groupes')return p.filter(a=>{const v=a[0].split(' • ')[0];return l===1||(l===0?verbs[v].g===1||verbs[v].g===2:verbs[v].g===3||verbs[v].g===0)})
 if(l===0&&p.length>=10)return p.slice(0,Math.ceil(p.length/2))
 return p
}
function advancedMath(k){
 const a=12+rand(39),b=3+rand(7),c=1+rand(b-1),m=a*b
 const [q,x,h,why]=[
 ['Lina a '+a+' billes. Elle en gagne '+b+' puis en donne '+c+'. Combien lui en reste-t-il ?',a+b-c,'Suis les deux changements dans l’ordre.','Je réunis les billes : '+a+' + '+b+' = '+(a+b)+'. Puis je retire '+c+' : '+(a+b)+' − '+c+' = '+(a+b-c)+'.'],
 [b+' équipes reçoivent chacune '+a+' cartes et en rendent chacune '+c+'. Combien en gardent-elles en tout ?',b*(a-c),'Commence par une seule équipe.','Une équipe conserve '+a+' − '+c+' = '+(a-c)+' cartes. Pour '+b+' équipes : '+b+' × '+(a-c)+' = '+b*(a-c)+'.'],
 ['Pour '+(m+c)+' élèves, il faut des cars de '+a+' places à 120 € chacun. Coût minimal en euros ?',120*(b+1),'Un car même incomplet doit être payé.',b+' cars transportent '+m+' élèves. Il en reste '+c+'. Il faut donc '+(b+1)+' cars à 120 €.'],
 ['Sur '+m+' pages, tu lis '+c+'/'+b+' du livre. Combien de pages restent à lire ?',m-a*c,'Compte les parts non lues.',m+' ÷ '+b+' × '+(b-c)],
 ['Une corde mesure '+a+',25 m. On coupe '+b+',8 m. Combien reste-t-il en mètres ?',(a-b-.55).toFixed(2).replace('.',','),'Aligne les virgules. Écris les deux longueurs en centièmes.',a+',25 − '+b+',80'],
 ['Un rectangle de '+a+' cm de long a un périmètre de '+2*(a+b)+' cm. Quelle est son aire en cm² ?',m,'Le demi-périmètre donne la somme des deux dimensions.','Largeur : '+(a+b)+' − '+a+' = '+b+' cm. Aire : '+a+' × '+b],
 ['Un sac de '+b+' kg contient '+a+' g de noix et le reste en riz. Masse de riz en grammes ?',1000*b-a,'Convertis les kilogrammes avant de retirer les noix.','Je convertis '+b+' kg en grammes : '+b+' × 1 000 = '+b*1000+' g. Je retire les noix : '+b*1000+' − '+a+' = '+(1000*b-a)+' g.'],
 [b+' livres coûtent '+m+' €. Au même tarif, combien coûtent '+(b+c)+' livres avec 5 € de réduction sur le total ?',a*(b+c)-5,'Cherche le prix d’un livre. Applique la réduction une seule fois.','Un livre coûte '+m+' ÷ '+b+' = '+a+' €. '+(b+c)+' livres coûtent '+a+' × '+(b+c)+' = '+a*(b+c)+' €. Je retire la remise : '+a*(b+c)+' − 5 = '+(a*(b+c)-5)+' €.'],
 ['On répète alternativement deux additions. Continue : '+[a,a+b,a+b+c,a+2*b+c,a+2*b+2*c].join(', ')+', …',a+3*b+2*c,'Compare le premier écart au troisième.','Les écarts alternent entre +'+b+' et +'+c+'.'],
 ['Un sac contient '+a+' billes rouges, '+b+' bleues et '+c+' vertes. On retire deux bleues. Combien de chances sur '+(a+b+c-2)+' de tirer au hasard une bille non rouge ?',b+c-2,'Quelles couleurs conviennent encore ?','Il reste '+b+' − 2 = '+(b-2)+' billes bleues. Les billes non rouges sont les bleues et les vertes : '+(b-2)+' + '+c+' = '+(b+c-2)+'.'],
 ['Départ à 8 h 45 et arrivée à 10 h '+a+'. Il y a eu une pause de '+b+' minutes. Durée en mouvement en minutes ?',75+a-b,'Compte jusqu’à 9 h puis jusqu’à 10 h. Retire la pause.', 'De 8 h 45 à 9 h : 15 min. De 9 h à 10 h : 60 min. Puis '+a+' min. Total : '+(75+a)+' min. Je retire la pause : '+(75+a)+' − '+b+' = '+(75+a-b)+' min.']
 ][k-4]
 return [q,String(x),h,[],0,math[k],null,why+' → '+x]
}
const readingLevels=[
 ['Sur quoi tombe le premier oiseau ?|le panier du vélo|le nez|la soupe|Relis la première phrase.;De quelle couleur est le crayon ?|bleu|rouge|vert|Regarde ce que tient le frère.;Où sont les bouteilles ?|derrière le lavoir|dans la cuisine|sur le vélo|Suis Nora.',
 'Pourquoi la direction du vent est-elle importante ?|Il fait chanter les bouteilles.|Il écrit le message.|Il fait cuire la soupe.|Relis le passage sur les goulots.;Quel indice relie le frère au message ?|la couleur du crayon|son vélo|son bol|Compare les objets et le message.;Quel ton a la dernière réplique ?|amusé|terrifié|furieux|Imagine Nora avec un oiseau qui sent la soupe.'],
 ['Qui Milo appelle-t-il ?|sa grand-mère|sa sœur|son père|Relis après la découverte.;Quel jour voit-il le second éclat ?|mardi|lundi|samedi|Cherche le jour de la semaine.;Où est la lampe ?|sur le bureau|sur le port|dans le phare|Repère les chaussettes.',
 'Quel test montre que la lumière est liée à la fenêtre ?|ouvrir et fermer les rideaux|observer un bateau|compter les éclats du phare|Observe ce qui fait disparaître le reflet.;Pourquoi la pancarte dit-elle « Second phare » ?|La lampe imite le phare.|Un phare a été construit.|Milo vit dans le phare.|Compare les deux lumières.;Pourquoi la grand-mère reconnaît-elle les feux ?|Elle a gardé le phare.|Elle vend des lampes.|Elle a lu la pancarte.|Relis la présentation de son métier.'],
 ['Où pousse la petite forêt ?|entre les rails|sous le banc|dans une boîte|Relis le début.;De quoi est faite la boîte ?|de fer|de bois|de carton|Relis la description sous le banc.;Quelle enveloppe secoue-t-elle ?|Nantes|Lyon|Lille|Repère le nom juste avant le bruit.',
 'Pourquoi Salomé hésite-t-elle à écrire un lieu ?|Elle est restée chez elle.|Elle a perdu son crayon.|Les enveloppes sont pleines.|Pense à ses vacances.;Quel détail montre que les arbres sont très jeunes ?|le plus grand atteint la cheville|la gare est vide|le banc est vieux|Compare leur taille à celle de Salomé.;Quel lien unit le voyageur et Salomé ?|Ils gardent des graines en souvenir.|Ils prennent le même train.|Ils visitent Lille ensemble.|Compare le contenu des enveloppes.']
]
const starters={
 'Homophones':['Il … froid.|a|à|Essaie avait.','Je pars … Paris.|à|a|Essaie de remplacer par avait.','La mer … calme.|est|et|Essaie était.','Du pain … du lait.|et|est|Essaie et puis.','… joue ensemble.|On|Ont|Remplace par nous et adapte le verbe.','Les chats … faim.|ont|on|Essaie avaient.'],
 'Nature des mots':['Le chat dort. Nature de « chat » ?|nom|verbe|Ce mot désigne un animal.','Il nage. Nature de « nage » ?|verbe|nom|Change le temps de la phrase.','Un vélo rouge. Nature de « rouge » ?|adjectif|nom|Ce mot précise la couleur.','La maison. Nature de « la » ?|déterminant|verbe|Il accompagne le nom.','Tu lis. Nature de « tu » ?|pronom|adjectif|Il représente la personne à qui on parle.'],
 'Vocabulaire':['Contraire de chaud ?|froid|brûlant|Cherche le sens opposé.','Synonyme de joli ?|beau|laid|Cherche le même sens.','Contraire de fermer ?|ouvrir|verrouiller|Que faire pour entrer ?','Synonyme de finir ?|terminer|commencer|Pense à la fin de la course.','Contraire de rapide ?|lent|vite|Pense à une tortue.']
}
for(const [s,rows] of Object.entries(workshops)){
 const words=rows.filter((r,j)=>j%3===0).map(r=>[r[1],r[0].split('? ')[1]])
 sheets[s][0]+='<br><br><b>Les repères de cet atelier</b>'+words.map(([x,y])=>'<br><b>'+x+'</b> · '+y).join('')
}



