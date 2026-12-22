// Lexique local du carnet. Les contrôles et les réponses restent intacts.
;(()=>{
const words=[],byForm=new Map(),plain=s=>s.toLowerCase().replaceAll("'",'’'),fold=s=>plain(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/[-’]/g,' ')
function addWord(i,keys,def,example,...lists){
 const forms=keys.split(','),title=forms[0]
 if(!def)return
 const id=words.length
 words.push({i,title,def,example,lists,search:fold(keys)})
 for(const form of forms){
  const k=plain(form)
  if(!byForm.has(k))byForm.set(k,id)
  if(!k.includes(' ')&&!/[sxz\d]$/.test(k)&&!byForm.has(k+'s'))byForm.set(k+'s',id)
 }
}
let group
for(const line of `0
Problème,problèmes CE2,problèmes CM1,problèmes CM2|Petite histoire qui te demande de trouver une information. Lis la question, repère les nombres utiles et choisis le calcul.|Tu as 8 billes et tu en donnes 3. On cherche combien il en reste. Calcule 8 − 3.
Énoncé|Texte qui explique la situation et donne les informations du problème.|Souligne ce que tu sais. Entoure ce que tu cherches.
Quantité,total,en tout|Une quantité dit combien il y en a. Le total réunit les quantités.|Trois balles et deux balles font cinq balles en tout.
Étape,étapes|Une partie du travail. Une étape peut te donner un résultat utile pour la suivante.|Pour trois paquets de quatre cartes, calcule d’abord 3 × 4. Si tu donnes deux cartes, retire ensuite 2.
Logique,règle de la suite,suite logique|Cherche ce qui se répète. Compare les nombres voisins et vérifie ton idée plusieurs fois.|Dans 10, 8, 6, 4, on enlève 2 à chaque fois.
Mesure,mesurer,mesures,centimètre,mètre,kilogramme,litre|Mesurer, c’est comparer à une unité connue. Observe bien le symbole à côté du nombre.|3 m = 300 cm. Pour une masse, 2 kg = 2 000 g.|m • mètre · cm • centimètre · kg • kilogramme · g • gramme · L • litre
Partage équitable,parts égales,partage|Répartir pour que tout le monde reçoive autant.|Si tu partages 12 billes entre 3 personnes, chacune reçoit 4 billes.
Calcul,calculer,calcule|Opération qui sert à trouver un nombre.|7 + 5 donne 12. Tu peux vérifier avec 12 − 5.
Nombre entier,nombres entiers|Pour compter des objets entiers, tu utilises 0, 1, 2, 3 et ainsi de suite.|Tu peux compter 3 balles et 5 raquettes.
1
Radical,radicaux|C’est la partie du mot qui porte son sens. Pour un verbe, c’est ce qui reste quand tu retires la terminaison. Le radical peut changer.|Dans jouais, sépare jou et ais. Le radical est jou. Pour finir, compare je finis et nous finissons.
Terminaison|C’est la fin du verbe qui change selon le temps et la personne.|Dans vous jouiez, le radical est jou et la terminaison est iez.|À l’imparfait • je -ais · tu -ais · il, elle, on -ait · nous -ions · vous -iez · ils, elles -aient
Préfixe|Petit morceau ajouté au début d’un mot pour modifier son sens.|Dans refaire, re- indique que tu fais une nouvelle fois.|re- · dé- · in- · mal-
Suffixe|Petit morceau ajouté après le radical pour former un mot de la même famille.|Chant + eur donne chanteur. Le suffixe -eur désigne ici la personne qui chante.|-eur · -euse · -ette · -able · -ment
Famille de mots|Des mots construits sur une même base et liés par le sens.|Jardin, jardiner et jardinier sont de la même famille.
Pronom démonstratif,pronoms démonstratifs|Il sert à montrer ou à désigner sans répéter le nom. Il peut aussi reprendre une idée.|Deux raquettes sont sur le banc. Je prends celle-ci. « Celle-ci » remplace « cette raquette ».|Masculin • celui, ceux|Féminin • celle, celles|Avec -ci • celui-ci, celle-ci, ceux-ci, celles-ci|Avec -là • celui-là, celle-là, ceux-là, celles-là|Neutres • ce, c’, ceci, cela, ça|À distinguer • dans « cette raquette », cette accompagne le nom. C’est un déterminant.
Pronom personnel,pronoms personnels|Il désigne une personne ou remplace un groupe de mots.|Lina lance la balle. Elle la lance. Elle remplace Lina et la remplace la balle.|Sujets • je, j’, tu, il, elle, on, nous, vous, ils, elles|Autres formes • me, m’, te, t’, se, s’, le, la, l’, les, lui, leur, nous, vous, moi, toi, soi, eux, elle, elles, en, y
Pronom possessif,pronoms possessifs|Il remplace un nom en indiquant à qui appartient ce dont on parle.|Ta balle est bleue. La mienne est jaune.|le mien, la mienne, les miens, les miennes|le tien, la tienne, les tiens, les tiennes|le sien, la sienne, les siens, les siennes|le nôtre, la nôtre, les nôtres|le vôtre, la vôtre, les vôtres|le leur, la leur, les leurs
Pronom relatif,pronoms relatifs|Il reprend un mot et relie deux parties d’une phrase.|La balle qui roule est à toi. Qui reprend la balle.|qui · que · qu’ · quoi · dont · où|lequel, laquelle, lesquels, lesquelles · auquel, à laquelle, auxquels, auxquelles · duquel, de laquelle, desquels, desquelles
Pronom interrogatif,pronoms interrogatifs|Il sert à poser une question sur une personne ou une chose.|Laquelle préfères-tu ?|qui · que · quoi · lequel · laquelle · lesquels · lesquelles
Pronom indéfini,pronoms indéfinis|Il désigne sans préciser exactement qui ou quoi.|Quelqu’un a frappé.|Par exemple • quelqu’un, personne, chacun, chacune, rien, certains, plusieurs
Pronom|Il peut remplacer un nom ou un groupe de mots. Il peut aussi désigner celui qui parle.|Les enfants courent. Ils courent. Ils remplace les enfants.|Familles • personnels, démonstratifs, possessifs, relatifs, interrogatifs, indéfinis
Déterminant démonstratif,déterminants démonstratifs|Il accompagne un nom pour montrer de quoi tu parles.|Regarde cette balle. Cette est placée devant le nom balle.|ce, cet, cette, ces
Déterminant possessif,déterminants possessifs|Il accompagne un nom pour dire à qui appartient quelque chose.|Ma raquette est dans ton sac.|mon, ma, mes · ton, ta, tes · son, sa, ses · notre, nos · votre, vos · leur, leurs
Déterminant|Il accompagne le nom. Il aide à repérer son genre et son nombre.|Dans les petites balles, les est le déterminant.|Articles • le, la, l’, les, un, une, des|Démonstratifs • ce, cet, cette, ces|Possessifs • mon, ma, mes, ton, ta, tes, son, sa, ses, notre, nos, votre, vos, leur, leurs
Article|C’est un déterminant qui accompagne un nom.|Une balle entre dans le jardin.|Définis • le, la, l’, les|Indéfinis • un, une, des|Partitifs • du, de la, de l’, des
Adjectif épithète,adjectifs épithètes,épithète|L’adjectif donne une précision directement dans le groupe du nom. Épithète est sa fonction.|Dans « une petite balle jaune », petite et jaune sont deux adjectifs épithètes du nom balle.|Compare • dans « la balle est jaune », jaune est attribut du sujet.
Adjectif qualificatif,adjectifs qualificatifs,adjectif|Il précise comment est une personne, un animal ou une chose. Il s’accorde avec le nom qu’il décrit.|Un tapis vert, des balles vertes.
Attribut du sujet,attributs du sujet,attribut|Il donne une information sur le sujet après un verbe comme être ou sembler.|La piste semble glissante. Glissante décrit la piste.
Nom commun,noms communs,nom|Il désigne une personne, un animal, une chose ou une idée.|Joueuse, chat, raquette et joie sont des noms communs.
Nom propre,noms propres|Il désigne quelqu’un ou quelque chose en particulier et commence par une majuscule.|Élyne, Orange et la France.
Groupe nominal,groupes nominaux|C’est un groupe organisé autour d’un nom, le noyau.|Dans « les deux petits chats », le nom principal est chats.
Classe grammaticale,classes grammaticales,nature des mots,nature du mot|C’est la famille grammaticale d’un mot. Demande-toi ce qu’il est.|Dans « Léo court », Léo est un nom propre. Sa fonction est sujet.|Nom · déterminant · adjectif · pronom · verbe · adverbe · préposition · conjonction · interjection
Fonction|C’est le rôle d’un mot ou d’un groupe dans une phrase.|Dans « Zoé appelle Lina », Zoé est sujet. Dans « Lina appelle Zoé », Zoé est COD.
Sujet,groupe sujet,groupes sujets|Pour le trouver, demande qui ou quoi fait l’action ou de qui on parle. Le verbe s’accorde avec le sujet.|Les deux chats dorment. Qui dort ? Les deux chats.
Verbe conjugué,verbes conjugués,verbe|Il peut dire ce que l’on fait ou comment on est. Sa forme peut changer avec le temps ou le sujet.|Je joue, nous jouons, hier je jouais.
Infinitif|C’est la forme du verbe que tu cherches dans le dictionnaire.|Dans « nous finissons », le verbe est finir.
Auxiliaire,auxiliaires|Être ou avoir aide à former un temps composé.|Dans « j’ai fini », ai vient du verbe avoir. Dans « elle est partie », est vient du verbe être.|être · avoir
Participe passé,participes passés|C’est la forme du verbe qu’on utilise avec être ou avoir pour former un temps composé.|J’ai joué. Elle est partie. Joué et partie sont les participes passés.|jouer → joué · finir → fini · voir → vu · faire → fait · prendre → pris
Temps composé,temps composés|Un verbe formé avec être ou avoir et un participe passé.|Elle avait fini. Les deux mots forment le verbe au plus-que-parfait.
Temps simple,temps simples|Le verbe conjugué tient en un seul mot.|Dans « elle jouait », jouait est à un temps simple.
Imparfait|Temps du passé qui sert par exemple à décrire une scène ou une habitude.|Tous les mercredis, vous jouiez au tennis.|je -ais · tu -ais · il, elle, on -ait · nous -ions · vous -iez · ils, elles -aient
Présent|Temps qui sert notamment à parler de ce qui arrive maintenant ou régulièrement.|Aujourd’hui, nous dansons.
Futur simple,futur|Il indique ce qui arrivera plus tard.|Demain, je jouerai.|Pour jouer • je jouerai, tu joueras, il jouera, nous jouerons, vous jouerez, elles joueront
Passé composé|Temps du passé formé avec être ou avoir au présent et un participe passé.|Ce matin, j’ai joué. Hier, elle est venue.
Plus-que-parfait|Temps du passé qui permet de raconter ce qui avait déjà eu lieu avant un autre événement passé.|La partie avait commencé quand je suis arrivée.
Passé simple|Temps du passé utilisé dans les récits pour raconter des événements.|Le lion rugit et la gazelle détala.
Complément d’objet direct,compléments d’objet direct,COD|Il complète le verbe directement. Essaie les questions qui ou quoi après le verbe.|Elle attrape la balle. Elle attrape quoi ? La balle.
Complément d’objet indirect,compléments d’objet indirect,COI|Il complète le verbe grâce à un mot comme à ou de.|Elle parle à Zoé. Elle parle à qui ? À Zoé.
Complément circonstanciel,compléments circonstanciels|Il précise par exemple où, quand ou comment. On peut souvent le déplacer ou l’enlever.|Le matin, nous courons. Le matin indique quand.
Complément du nom,compléments du nom|Il ajoute une précision sur un nom.|Dans « un sac de sport », de sport précise le nom sac.
Complément|Il ajoute une information à un verbe, à un nom ou à une phrase.|Dans « Elle lit un livre », un livre complète le verbe lit.
Adverbe|Ce mot ne s’accorde pas. Il peut préciser comment, quand ou où, ou modifier un adjectif.|Lina court vite. Vite précise comment elle court.|vite · très · bien · ici · souvent · demain
Préposition|Petit mot qui introduit un complément.|Dans « le sac de Léa », de relie le sac à Léa.|Par exemple • à, de, en, dans, par, pour, sur, avec, sans, sous, chez, vers
Conjonction de coordination,conjonctions de coordination,conjonction|Elle relie des mots ou des parties de phrase.|Il court mais il ne saute pas.|mais · ou · et · or · ni · car
Accord,s’accorde,s’accordent,accorder|On change la forme d’un mot pour qu’elle corresponde à un autre mot.|Une balle bleue devient des balles bleues.
Genre,masculin,féminin|En grammaire, un nom est masculin ou féminin.|Le nom filet est masculin. Le nom balle est féminin.
Singulier,pluriel|Le singulier désigne un seul élément. Le pluriel en désigne plusieurs.|Un chat, des chats.
Synonyme|Mot dont le sens est proche de celui d’un autre mot.|Joli et beau.
Antonyme,contraire|Mot de sens opposé.|Chaud et froid.
Homophone|Mot qui se prononce comme un autre mot. Son sens peut être différent.|Mer, mère et maire.
Homonyme|Des mots différents peuvent s’écrire ou se prononcer de la même manière.|La mousse du savon et la mousse des bois.
Personne,personne de conjugaison|En conjugaison, elle indique qui parle, à qui ou de qui on parle.|Je parle de moi. « Tu » désigne la personne à qui je parle.|1re • je, nous · 2e • tu, vous · 3e • il, elle, on, ils, elles
Premier groupe,1er groupe|Verbes dont l’infinitif se termine par -er, sauf aller.|jouer, aimer, danser
Deuxième groupe,2e groupe|Verbes en -ir qui font -issons avec nous au présent.|Finir donne nous finissons.
Troisième groupe,3e groupe|Ce groupe rassemble les autres verbes, dont aller.|partir, faire, prendre, aller
Conjugaison,conjuguer,conjugue,conjugué|C’est l’ensemble des formes du verbe selon le temps et la personne.|Je lis, tu lis, nous lisons.
Élision|On enlève une voyelle et on met une apostrophe devant certains mots.|Je aime devient j’aime.
Interjection|Mot qui exprime une réaction ou une émotion.|Oh ! Bravo ! Aïe !
Voyelle|Lettre qui peut noter un son que tu peux prononcer seul.|Dans « ami », a et i sont des voyelles.|a · e · i · o · u · y
Consonne|Lettre qui ne fait pas partie des six voyelles.|Dans « balle », b et l sont des consonnes.
Syllabe|Morceau d’un mot que tu prononces en une seule fois.|Bateau se prononce en deux morceaux, ba et teau.
Lettre muette,lettres muettes|Lettre qu’on écrit mais qu’on n’entend pas.|Le t de chat est muet. Tu l’entends dans chatte.
Marque du pluriel,marques du pluriel|Lettre ou groupe de lettres qui indique qu’il y en a plusieurs.|Dans « les chats jouent », observe le s de chats et le -ent du verbe.
Démonstratif,démonstrative|Un mot démonstratif montre ou désigne.|Ce livre est rouge. Celui-ci est bleu.|Déterminants • ce, cet, cette, ces|Pronoms • celui, celle, ceux, celles, ce, c’, ceci, cela, ça et les formes en -ci et -là
Adjectif attribut,adjectifs attributs|Adjectif qui renseigne sur le sujet après un verbe comme être ou sembler.|La raquette est légère. Légère est attribut du sujet.
Groupe verbal,groupes verbaux|Groupe organisé autour du verbe, avec ses compléments éventuels.|Dans « Léa regarde le ciel », regarde le ciel est le groupe verbal.
Phrase|Ensemble de mots qui a un sens. À l’écrit, une phrase commence par une majuscule et se termine par un signe de ponctuation.|As-tu lu ce livre ?
Ponctuation|Signes qui aident à lire et à comprendre une phrase.|Point, virgule, point d’interrogation, point d’exclamation.
Conjugaison pronominale,verbe pronominal,verbes pronominaux|Le verbe se construit avec un pronom comme me, te ou se.|Se lever donne je me lève, tu te lèves, elle se lève.
Négation|Elle permet de dire que quelque chose n’a pas lieu.|Je ne joue pas. Je ne joue plus. Je ne joue jamais.
Mode indicatif,indicatif|Mode qu’on utilise souvent pour raconter ou présenter ce qui se passe.|Je jouais, je joue et je jouerai sont à l’indicatif.
Impératif|Mode qui sert à donner une consigne ou un conseil sans écrire le pronom sujet.|Regarde, regardons, regardez.
Accord du participe passé|La fin du participe peut varier selon le mot auquel il se rapporte.|Elles sont venues. Avec avoir, compare « elle a lu les pages » et « les pages qu’elle a lues ».
Verbe d’état,verbes d’état|Il relie le sujet à une précision sur son état ou son apparence.|Le chat semble fatigué.|être · sembler · paraître · devenir · rester · demeurer
0
Addition,additionner,additionne,somme|On réunit des quantités. Le résultat est la somme.|8 + 4 = 12. La somme est 12.
Soustraction,soustraire,différence|On enlève ou on cherche un écart. Le résultat est la différence.|12 − 5 = 7.
Multiplication,multiplier,multiplie,produit|On peut l’utiliser pour compter des groupes de même taille. Le résultat est le produit.|3 paquets de 4 font 3 × 4 = 12.
Facteur|Un des nombres que tu multiplies.|Dans 3 × 4, les facteurs sont 3 et 4.
Division,diviser,divise|On partage en parts égales ou on compte combien de groupes on peut former.|12 cartes pour 3 joueurs donnent 4 cartes par joueur.
Dividende|Nombre que tu veux partager.|Dans 17 ÷ 5, le dividende est 17.
Diviseur|Nombre par lequel tu divises.|Dans 17 ÷ 5, le diviseur est 5.
Quotient|Résultat d’une division.|Dans un partage de 17 billes entre 5 enfants, chacun reçoit 3 billes et il en reste 2. Le quotient entier est 3.
Reste de la division,reste entier,reste|Ce que tu n’as pas pu répartir en parts entières égales.|17 = 5 × 3 + 2. Le reste est 2.
Multiple|Nombre obtenu en multipliant un nombre par un entier.|12 est un multiple de 3 car 3 × 4 = 12.
Unité|En numération, une unité vaut un. Pour mesurer, l’unité sert de repère.|Dans 42, il y a 4 dizaines et 2 unités. Le mètre est une unité de longueur.
Dizaine|Groupe de dix unités.|34 contient 3 dizaines et 4 unités.
Centaine|Groupe de cent unités ou de dix dizaines.|200 fait 2 centaines.
Millier|Groupe de mille unités.|1 000 fait 10 centaines.
Retenue|Quand une colonne atteint dix, on reporte un groupe dans la colonne de gauche.|8 + 5 = 13. Écris 3 unités et reporte 1 dizaine.
Fraction|Nombre écrit comme un partage en parts égales.|3/4 se lit trois quarts. Partage en 4 et prends 3 parts.
Numérateur|Dans une fraction, le nombre du haut compte les parts prises.|Dans 3/4, le numérateur est 3.
Dénominateur|Le nombre du bas indique en combien de parts égales on partage une unité.|Dans 3/4, le dénominateur est 4.
Moitié,demi|Une des deux parts égales.|La moitié de 12 est 6.
Tiers|Une des trois parts égales.|Le tiers de 12 est 4.
Quart|Une des quatre parts égales.|Un quart de 12 vaut 3.
Dixième|Une unité partagée en dix donne dix dixièmes.|Un dixième s’écrit 1/10 ou 0,1.
Centième|Une des cent parts égales d’une unité.|Un centième s’écrit 1/100 ou 0,01.
Nombre décimal,nombres décimaux,décimaux,décimal|Nombre qu’on peut écrire avec un nombre limité de chiffres après la virgule.|2,75 contient 2 unités, 7 dixièmes et 5 centièmes.
Virgule|Elle sépare la partie entière de la partie décimale.|Dans 12,5 le 5 indique les dixièmes.
Géométrie|Étude des formes, des positions et des mesures.|Tracer un rectangle, comparer des angles.
Périmètre,demi-périmètre|Le périmètre mesure tout le tour. Le demi-périmètre en est la moitié.|Rectangle de 4 cm sur 3 cm. Le tour vaut 4 + 3 + 4 + 3 = 14 cm. Sa moitié vaut 7 cm.
Aire,surface|L’aire mesure la place occupée à l’intérieur d’une figure.|Un rectangle de 4 cm sur 3 cm a une aire de 4 × 3 = 12 cm².
Rectangle|Figure à quatre côtés avec quatre angles droits.|La forme d’une feuille de cahier.
Carré|Rectangle dont les quatre côtés ont la même longueur.|Pour un côté de 3 cm, le tour mesure 12 cm.
Angle droit|Angle qui forme un coin comme celui d’une feuille rectangulaire.|Vérifie-le avec une équerre.
Longueur,largeur|Pour un rectangle non carré, on appelle souvent longueur le grand côté et largeur le petit.|Dans un rectangle de 5 cm sur 3 cm, la largeur vaut 3 cm.
Convertir,convertis,conversion|Changer d’unité sans changer la quantité.|1 m = 100 cm. 1 kg = 1 000 g. 1 L = 100 cL.
Proportionnalité,proportionnel|Quand on multiplie une quantité par un nombre, l’autre est multipliée par ce même nombre.|Si 2 places coûtent 6 € au même tarif, 4 coûtent 12 €.
Probabilité,chances|Elle indique les chances qu’un événement se produise.|Dans un sac de 5 billes identiques au toucher dont 2 rouges, tu as 2 chances sur 5 de tirer une rouge.
Durée|Temps écoulé entre le début et la fin.|De 9 h 50 à 10 h 10, il passe 20 minutes.
Suite régulière,suite de nombres|Liste de nombres qui suivent une règle.|Dans 4, 7, 10, 13, on ajoute toujours 3.
Tarif|Prix proposé pour un achat ou un service.|Une entrée au tarif de 4 € coûte 4 €.
Parallèles|Deux droites différentes du même plan qui ne se rencontrent jamais.|Les deux grands bords d’une règle.
Perpendiculaires|Deux droites qui se coupent en formant un angle droit.|Les deux bords voisins d’une feuille rectangulaire.
Masse|Quantité que l’on mesure avec une balance.|Une pomme peut avoir une masse de 150 g.
Unité de mesure,unités de mesure|Grandeur choisie comme repère pour mesurer.|Longueur • mm, cm, m, km|Masse • g, kg|Durée • s, min, h|Aire • cm², m²
2
République|Dans une république, le chef de l’État ne reçoit pas sa fonction par héritage.|En France, les citoyens élisent le président.
Monarchie|Pays ou régime où règne un roi ou une reine.|La France de Louis XIV était une monarchie.
Révolution française,Révolution|Grand changement dans la manière de gouverner et de vivre ensemble.|La Révolution française commence en 1789.
Conseil municipal,conseillers municipaux|Groupe d’élus qui prend des décisions pour une commune.|Il élit le maire.
Citoyen,citoyenne|Personne qui a des droits et des devoirs dans son pays.|Un citoyen français majeur peut voter.
Électeur,électeurs|Personne qui peut voter lors d’une élection.|Les électeurs choisissent leurs représentants.
Instruction obligatoire,instruction|Apprentissage des connaissances que chaque enfant doit recevoir.|On apprend notamment à lire et à compter.
Âge industriel,industrie|Époque où les machines et les usines prennent beaucoup d’importance.|Au XIXᵉ siècle, les trains à vapeur facilitent les voyages.
Siècle|Période de cent ans.|Le XIXᵉ siècle va de 1801 à 1900.
Armistice|Accord pour arrêter les combats.|Le 11 novembre 1918, un armistice interrompt les combats sur le front occidental.
Traité,traités de Rome|Accord écrit entre des pays.|En 1957, six pays signent les traités de Rome.
Guerre mondiale,guerres mondiales|Guerre qui touche plusieurs continents.|1914 à 1918 puis 1939 à 1945.
Moyen Âge|Longue période de l’histoire européenne entre l’Antiquité et les Temps modernes.|C’est l’époque de nombreux châteaux forts.
Artisan|Personne qui fabrique ou répare des objets en utilisant son savoir-faire.|Un potier fabrique des objets en terre.
Peuples autochtones,autochtone|Peuples établis sur une terre avant sa colonisation.|Les Taïnos vivaient dans les Antilles avant l’arrivée de Colomb.
Esclavage|Situation où des êtres humains sont privés de liberté et traités comme la propriété d’autres personnes.
Cour du roi,cour|En histoire, les personnes qui entourent le souverain.|Louis XIV réunit sa cour à Versailles.
Privilège|Avantage réservé à certaines personnes.|Avant 1789, certains groupes ne payaient pas les mêmes impôts.
Constitution|Texte qui fixe les règles principales du pouvoir dans un pays.|Elle précise qui peut faire les lois.
Frise chronologique,frise|Ligne qui range les dates dans l’ordre du temps.|1914 se place avant 1918.
3
Échelle|Sur une carte, elle relie une distance dessinée à la distance réelle.|Si 1 cm vaut 2 km, 3 cm valent 6 km.
Réseau,réseaux,Internet|Un réseau relie des points entre eux. Internet relie des réseaux informatiques dans le monde.|Un message passe d’un appareil à un autre.
Données|Informations que l’ordinateur peut garder ou transmettre.|Une photo ou un texte.
Fibre optique|Fil très fin dans lequel des signaux lumineux transmettent des informations.|Elle peut relier un logement à Internet.
Compost,déchets organiques,compostage|Les épluchures et les feuilles peuvent se décomposer et former du compost qui enrichit la terre.|Une peau de banane va au compost.
Inégalité|Différence dans l’accès à une ressource ou à un service.|Deux villages n’ont pas toujours le même accès aux soins.
Transport en commun,transports en commun|Moyen de transport partagé par plusieurs voyageurs.|Le bus et le train.
4
Matière|Ce qui compose les objets et les êtres vivants.|L’eau, le bois et l’air sont de la matière.
État,solide,liquide,gaz|La matière peut être solide, liquide ou gazeuse.|Glaçon, eau du verre, vapeur d’eau.
Énergie|Elle permet de chauffer, d’éclairer ou de mettre un objet en mouvement.|Une pile fournit de l’énergie électrique.
Trajectoire|Chemin suivi par un objet qui se déplace.|Une balle qui monte puis retombe suit une courbe.
Mouvement,vitesse|Un objet en mouvement change de position par rapport à un repère. La vitesse dit quelle distance il parcourt pendant une durée donnée.|Un vélo qui parcourt 12 km en une heure roule en moyenne à 12 km/h.
Signal|Signe qui transmet une information.|Un feu rouge est un signal lumineux.
Circuit électrique,circuit fermé|Chemin que le courant peut parcourir. Il faut une boucle fermée pour que le courant circule.|Dans une lampe de poche, l’interrupteur ferme le circuit.
Chaîne alimentaire|Suite d’êtres vivants où chacun est mangé par le suivant.|Herbe → lapin → renard. La flèche signifie « est mangé par ».
Rotation|Un objet tourne sur lui-même.|La rotation de la Terre explique le jour et la nuit.
Dioxyde de carbone|Gaz présent dans l’air. Les plantes vertes l’utilisent pour produire leur matière.|On l’appelle aussi CO₂.
Sels minéraux|Substances que les racines absorbent avec l’eau du sol.|Les plantes en ont besoin pour grandir.
5
Indice|Détail du texte qui aide à comprendre ce qui se passe.|Une écharpe et des gants peuvent faire penser au froid.
Déduire,déduis,déduction,inférence|Trouver une information qui n’est pas écrite en reliant plusieurs indices.|Le sol est mouillé et Léa ferme son parapluie. Il a probablement plu.
Fluence,lecture fluide|Lire avec justesse, sans buter sur chaque mot et avec une voix qui respecte le sens.|Fais une pause au point et change le ton pour une question.
Narrateur,narratrice|La voix qui raconte l’histoire.|Dans « Je suis arrivé hier », le narrateur parle de lui.
Personnage|Personne, animal ou créature qui participe à une histoire.|Le renard d’une fable.
Récit|Texte qui raconte des événements.|Un conte est un récit.
6
Under|Sous.|The ball is under the chair. La balle est sous la chaise.
How old|Quel âge ?|How old are you? Quel âge as-tu ?
What time|À quelle heure ou quelle heure ?|What time is it? Quelle heure est-il ?
Can|Pouvoir ou savoir faire quelque chose.|I can swim. Je sais nager.
Wednesday|Mercredi.|Les jours en anglais commencent par une majuscule.|Monday · Tuesday · Wednesday · Thursday · Friday · Saturday · Sunday
7
Rumeur|Information qui circule sans avoir été vérifiée.|Le fait que plusieurs personnes la répètent ne prouve rien.
Preuve|Élément qui permet de montrer qu’un fait est vrai.|Une photo datée peut aider à vérifier un événement.
Vie privée|Informations personnelles que tu peux garder pour toi.|Ton adresse, tes photos et tes messages.
Respect|Faire attention aux autres, à leurs droits et à leurs différences.|Laisser une camarade finir sa phrase.
8
Relais|Course où les membres d’une équipe se succèdent.|À chaque passage, le témoin change de main.
Donneur|Dans un relais, la personne qui passe le témoin à son partenaire.|Le donneur arrive, le receveur repart.
Pulsation,rythme|La pulsation est le battement régulier. Le rythme est la manière de placer des sons et des silences dans le temps.|Tape régulièrement du pied puis frappe un rythme différent des mains.
Enchaînement|Suite de gestes qui se suivent.|Un saut, un tour puis une pose.
Second plan|Dans une image, partie située entre ce qui paraît proche et le fond.|La maison est derrière les fleurs et devant les montagnes.
Instrument|Objet qui sert à produire des sons musicaux.|Piano, guitare, tambour.`.split('\n')){
 if(/^\d$/.test(line))group=Number(line)
 else addWord(group,...line.split('|'))
}
const simple={
 'Le composteur':'Bac où les feuilles et les épluchures se transforment en compost pour nourrir le sol.',
 'La filtration':'On fait passer un mélange dans un filtre pour retenir certains morceaux.',
 'La pollinisation':'Le pollen arrive sur la partie de la fleur qui le reçoit. Les abeilles peuvent le transporter.',
 'La photosynthèse':'Les plantes vertes utilisent la lumière, l’eau et le dioxyde de carbone pour fabriquer leur matière.',
 'La germination':'La graine commence à pousser. Une petite racine apparaît.',
 'Le capteur':'Pièce qui détecte un changement, comme une lumière ou un mouvement.',
 'La devise':'Courte phrase qui exprime les valeurs d’un groupe. En France, c’est « Liberté, Égalité, Fraternité ».',
 'Le timbre':'C’est ce qui te permet de reconnaître une voix ou un instrument même si la note est la même.',
 'La vapeur':'L’eau sous forme de gaz. Elle est invisible. Le petit nuage au-dessus de l’eau chaude est fait de fines gouttes.',
 'La médiation':'Une personne aide les autres à se parler et à trouver un accord sans prendre parti.'
}
for(const [topic,rows] of Object.entries(workshops)){
 const i=skills.findIndex(a=>a.includes(topic))
 for(let j=0;j<rows.length;j+=3){
  const term=rows[j][1],name=term.replace(/^(?:[Ll]es? |[Ll]a |[Ll]’|[Uu]ne? )/,'')
  if(i<0||byForm.has(plain(name)))continue
  addWord(i,name[0].toUpperCase()+name.slice(1),simple[term]||rows[j+1][1],i===6?({Where:'Where is my bag? Où est mon sac ?',When:'When do you play? Quand joues-tu ?',Who:'Who is it? Qui est-ce ?', 'How many':'How many balls? Combien de balles ?', 'What colour':'What colour is it? De quelle couleur est-ce ?'})[term]:null)
 }
}
const historySailor=words.length
addWord(2,'Navigateur en mer','Personne qui conduit un bateau ou prépare un voyage en mer.','Pour traverser l’Atlantique, les navigateurs suivaient une route sur une carte marine.')
const aliases={'épithètes':'épithète','démonstratifs':'démonstratif','racine du mot':'radical','multipliés':'multiplication','numérateurs':'numérateur','demi-périmètres':'périmètre','accord du verbe':'accord','pronom sujet':'pronom personnel','pronoms sujets':'pronom personnel','noms propres':'nom propre','lettres finales muettes':'lettre muette','axes de symétrie':'axe de symétrie','vitesses':'mouvement','gazeuse':'état','conjuguer un verbe':'conjugaison','circuit':'circuit électrique','âge industriel':'âge industriel','rumeurs':'rumeur','pronom personnel sujet':'pronom personnel'}
for(const [k,v] of Object.entries(aliases))if(byForm.has(v))byForm.set(k,byForm.get(v))
const spellings=[...byForm.keys()].filter(x=>!/^\d+$/.test(x)).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&').replaceAll('’',"[’']"))
const pattern=new RegExp('(?<![\\p{L}\\p{M}\\d])(?:'+spellings.join('|')+')(?![\\p{L}\\p{M}\\d])','giu')
const box=document.createElement('dialog')
box.id='wordBook';box.setAttribute('aria-labelledby','wordTitle')
box.innerHTML='<div class="wordHead"><b id="wordTitle">Mon dictionnaire</b><button autofocus type="button" aria-label="Fermer le dictionnaire">Fermer ×</button></div><div id="entryPanel"></div><div id="bookList"><input type="search" placeholder="Cherche un mot…" aria-label="Cherche un mot" autocomplete="off"><select aria-label="Matière"><option value="">Toutes les matières</option>'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><div id="foundWords"></div></div>'
document.body.append(box)
const one=q=>box.querySelector(q),entry=one('#entryPanel'),list=one('#bookList'),search=one('input'),filter=one('select'),results=one('#foundWords')
one('button').onclick=()=>box.close()
box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}})
function showBook(){
 if(!box.open)box.showModal()
 box.scrollTop=0
 one('button').focus({preventScroll:true})
}
function link(text,handler){
 const b=document.createElement('button')
 b.type='button';b.textContent=text;b.onclick=handler
 return b
}
function describe(id){
 const w=words[id]
 list.hidden=true;entry.hidden=false
 entry.replaceChildren()
 const line=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;entry.append(a)}
 line('small',names[w.i]);line('h2',w.title);line('p',w.def)
 if(w.example)line('blockquote',w.example)
 for(const t of w.lists)line('div',t)
 if(w.i===1&&w.title.startsWith('Pronom')){
  const related=words.filter(v=>v.title.startsWith('Pronom')&&v!==w)
  const d=document.createElement('details');d.innerHTML='<summary>Les autres pronoms</summary>'
  for(const other of related)d.append(link(other.title,()=>describe(words.indexOf(other))))
  entry.append(d)
 }
 entry.append(link('Tous les mots',()=>dictionary()),link('J’ai compris',()=>box.close()))
 showBook()
}
for(const [k,id] of byForm)words[id].search+=' '+fold(k)
const ordered=words.map((_,j)=>j).sort((a,b)=>words[a].title.localeCompare(words[b].title,'fr'))
function findWords(){
 const q=fold(search.value.trim())
 const hits=ordered.filter(j=>(filter.value===''||String(words[j].i)===filter.value)&&(!q||words[j].search.includes(q)))
 results.replaceChildren(...hits.map(j=>link(words[j].title,()=>describe(j))))
 if(!hits.length)results.textContent='Essaie le début du mot ou choisis toutes les matières.'
}
function dictionary(){
 search.value='';filter.value=''
 entry.hidden=true;list.hidden=false;findWords();showBook()
}
search.oninput=findWords;filter.onchange=findWords
function bookButton(){
 const b=link('Dico',dictionary)
 b.className='openWords';b.title='Ouvrir mon dictionnaire';return b
}
document.querySelector('#links').append(bookButton())
const excluded='button, input, textarea, select, option, a, summary, svg, audio, script, style, [contenteditable], [role=button], .verbGrid, #answers, #subjects, .guideNav, .routes, .sel, .workSteps input, [onclick], #clock, .hero, .myProgress, .familyPanel, .skillTiles, .readingChart'
function annotate(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const nodes=[]
 while(walker.nextNode()){
  const n=walker.currentNode
  if(n.length<2||n.parentElement.closest(excluded))continue
  nodes.push(n)
 }
 const head=root.querySelector('h2')?.textContent||''
 const area=skills.findIndex(a=>a.includes(head))
 const course=root.matches('.exercise')?cur?.[4]:head==='L’imparfait'||head==='Dictée mémoire'?1:head==='Trouver les indices du texte'?5:area
 const french=course===1||root.querySelector('.verbGrid')||root.querySelector('h2')?.textContent.includes('verbe')||root.matches('.exercise')&&cur?.[4]===1
 for(const n of nodes){
  const frag=document.createDocumentFragment(),raw=n.data
  let start=0
  for(const match of raw.matchAll(pattern)){
   const k=plain(match[0]),id=course===2&&/^navigateurs?$/.test(k)?historySailor:byForm.get(k)
   if(id==null)continue
   if(k==='reste'&&!/divis|quotient/.test(raw))continue
   if(n.parentElement.closest('details')?.querySelector('summary')?.textContent.includes('Pour les adultes'))continue
   if(/^(départ|étapes?|partage|produits?|en tout|quantités?|total|calculs?|calculer|mesur(es?|er)|demi|tiers|quart|restes?)$/.test(k)&&course!==0)continue
   if(/^(production|transformation|transport|consommation|vente|réseaux?|transport en commun)$/.test(k)&&course!==3)continue
   if(/^(vitesse|mouvement|soleil|atmosphère|signal|gaz|rotation)$/.test(k)&&course!==4)continue
   if(k==='personne'&&raw.includes('lieu'))continue
   if(k==='compléments'&&course!==1)continue
   if(!french&&['personne','personnes','présent','présents','nom','noms','sujet','sujets','genre','genres'].includes(k)&&course!==1)continue
   if(['reste','restes','produit','produits','surface','différence','masse','demi','unité','unités','suite régulière','tiers'].includes(k)&&course!==0)continue
   if(['cour','cours','traité','traités','cap','mine','révolution'].includes(k)&&course!==2)continue
   if(['état','états','solide','solides','gaz','liquide','liquides','moteur','pile','signal','uniforme','accéléré','ralenti'].includes(k)&&course!==4)continue
   if(['personne','personnes'].includes(k)&&!root.querySelector('.verbGrid')&&!/conjugaison|grammaire/.test(raw))continue
   if(['indice','indices'].includes(k)&&course!==5)continue
   if(['témoin','témoins','relais','canon','plan','miroir','portrait','pulsation'].includes(k)&&course!==8)continue
   const b=link(match[0],()=>describe(id))
   b.className='termTip';b.setAttribute('aria-haspopup','dialog')
   frag.append(raw.slice(start,match.index),b);start=match.index+match[0].length
  }
  if(start){frag.append(raw.slice(start));n.replaceWith(frag)}
 }
}
function refresh(root){
 const page=root.querySelector('.guidePage,.exercise')
 if(page){
  const nav=page.querySelector('.guideNav,.tools')
  if(nav&&!nav.querySelector('.openWords')){
   nav.append(bookButton())
   if(page.matches('.guidePage')){
    const note=document.createElement('small')
    note.className='wordNote';note.textContent='Touche un mot souligné pour comprendre son sens.'
    nav.after(note)
    const title=page.querySelector('h2')?.textContent
    if(['Nature des mots','Vocabulaire','Accords','Sujet','Compléments'].includes(title)){
     const topics=title==='Vocabulaire'?['Radical','Préfixe','Suffixe']:['Pronom démonstratif','Déterminant démonstratif','Adjectif épithète']
     const details=document.createElement('details')
     details.innerHTML='<summary>Des mots à connaître</summary>'
     for(const label of topics)details.append(link(label,()=>describe(byForm.get(plain(label)))))
     page.querySelector('#rule')?.append(details)
    }
   }
  }
  annotate(page)
 }else if(root===main&&!root.querySelector('.hero,#clock,.skillTiles,.familyPanel')){
  root.querySelectorAll('section,aside,article,main>p,main>div:not(.grid)').forEach(annotate)
 }
}
for(const root of [main,pop]){
 const obs=new MutationObserver(()=>{
  obs.disconnect()
  try{refresh(root)}finally{obs.observe(root,{childList:true,subtree:true})}
 })
 obs.observe(root,{childList:true,subtree:true})
 refresh(root)
}
})()