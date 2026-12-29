import base64, hashlib, json, re
from pathlib import Path
from PIL import Image,ImageChops
root=Path('lot56')
src=root/'images'
out=root/'publish'
(out/'cartes/packs').mkdir(parents=True,exist_ok=True)
(out/'outils').mkdir(exist_ok=True)
rows=json.loads((src/'records.json').read_text())
reject={
0:'carte trop petite',5:'planche botanique plutôt que photo',21:'notice avertissant de frontières inexactes',34:'sceau trop petit',38:'navire de surface, pas une exploration sous-marine visible',39:'lieu sans organisme visible',47:'vignette très petite et fermentation peu reconnaissable',51:'planche botanique plutôt que photo',56:'attribution du sujet historique à confirmer',62:'illustration de Wagner, identification ambiguë',76:'schéma difficile à lire et technique datée',81:'logo plutôt que document explicatif',89:'carte légendée en allemand, à remplacer',122:'inscription trop petite',137:'photo trop petite',139:'description ne confirme pas le métier',140:'thermogramme trop petit',141:'organigramme trop dense',142:'fresque éloignée du sujet principal',168:'illustration très petite',187:'carte trop petite',197:'page de titre trop petite',215:'schéma anglais trop petit',227:'portrait seulement présumé',236:'vue d’artiste, non photographie du rover',243:'sceau trop petit',246:'carte très petite',249:'carte très petite',272:'préférer une photographie du massif',275:'carte très petite',285:'dessin plutôt que photographie',292:'schéma sombre, difficilement lisible',293:'planche botanique plutôt que photo',307:'photo trop petite',309:'fronton du musée, ne montre pas les fossiles',310:'planche botanique plutôt que photo',304:'objet à réexaminer : inscription antique à confirmer',
}
# The photo/diagram/document classification comes from inspecting each contact sheet and its source notice.
docs={17,18,19,20,22,30,32,35,36,37,40,45,46,49,57,58,59,60,61,63,69,73,77,79,82,86,88,90,93,94,97,99,100,101,102,103,104,105,107,108,109,110,113,118,119,120,125,126,133,143,146,147,148,151,154,155,157,158,159,160,163,165,171,173,174,175,176,177,181,182,186,188,190,191,192,193,194,195,198,199,204,207,208,210,211,213,216,219,220,221,223,227,228,229,231,232,233,241,242,245,247,248,250,253,256,258,282,283,284,286,289,308,312}
# objects or artifacts photographed: keep documentary status when the source is the historical artifact itself
docs|={33,120,133,143,177,196,204,208,218,221,294}
schema={189,305}
captions={16:'Éléphants de mer du Nord (mâle et femelle)',20:'Carte historique : Empire du Brésil, 1822–1828',23:'Centrale photovoltaïque de Cariñena, en Espagne',28:'Éruption du Sarytchev photographiée en 2009',30:'Carte historique de la péninsule Ibérique en 1195',33:'Sarcophage des époux, art étrusque, musée du Louvre',40:'Le Fado, peinture de José Malhoa',42:'Poisson et coraux des grandes profondeurs',43:'Manifestation du 8 mars à Dacca',45:'Fenrir, représentation mythologique ancienne',49:'Gravure de la Fête de la Fédération, 1790',54:'Impact d’une goutte photographié au flash',57:'Carte des territoires de la France libre entre 1940 et 1943',58:'Portrait dessiné de Francis Bacon par Reginald Gray',60:'Frédéric II et son faucon, miniature ancienne',64:'Soldats français dans les tranchées de Verdun',65:'Variétés de fruits de la passion sur un marché',67:'James Brown, exemple d’artiste funk',68:'Montage photographique du Mahavishnu Orchestra',69:'Dynamisme d’un cycliste, peinture d’Umberto Boccioni',74:'Flamme d’un brûleur alimenté au gaz naturel',75:'Montage de photographies de Genève',82:'Carte de localisation du golfe d’Oman',85:'Gorille de l’Ouest photographié au zoo du Bronx',88:'Le Graal dans une enluminure de la Table ronde',90:'Image satellite du Grand lac des Esclaves',91:'Foule devant la bourse de New York après le krach de 1929',93:'Gravure d’insurrections paysannes en 1789',94:'Miniature de la bataille de Brignais (1362)',95:'Taipei 101, exemple de gratte-ciel',97:'Enluminure allégorique de l’opposition entre Armagnacs et Bourguignons',98:'Groupe de militaires pendant la guerre civile irlandaise',99:'Montage de documents historiques sur la guerre d’indépendance américaine',100:'Montage de photographies historiques de la guerre d’indépendance turque',103:'Montage de peintures historiques de la guerre de Sept Ans',106:'Ligne verte de Beyrouth en 1982',107:'Peinture historique du naufrage du Linda Blanche',108:'Carte historique des revendications territoriales balkaniques en 1912',110:'Guillaume Tell, gravure légendaire du XVIe siècle',114:'Cheval de sport présenté au concours de Genève',118:'Dessin de l’écrivain Henri Barbusse',120:'Héphaïstos et Thétis sur une coupe grecque antique',124:'Astronaute Piers Sellers lors d’une sortie spatiale',126:'Autoportrait dessiné de Hokusai âgé',133:'Buste antique représentant Hygie',138:'Musiciens en session d’improvisation',143:'Vase antique représentant le sacrifice d’Iphigénie',146:'Isabeau de Bavière dans une enluminure médiévale',147:'Isabelle de France dans une miniature des Chroniques de Froissart',154:'Portrait réalisé vers 1750 de Jean-Baptiste Estelle',161:'Portrait officiel historique de Staline, 1949',165:'Judas Iscariote dans une peinture historique',171:'Portrait posthume de Kubilai Khan',173:'Couverture d’une édition de L’Île au trésor, 1911',174:'Illustration de La Belle et la Bête, édition de 1874',175:'Enluminure de la Chanson de Roland',176:'Illustration d’une édition ancienne de la fable attribuée à Ésope',177:'Tapisserie de la Dame à la licorne',178:'Place du 25 Mai à La Rioja, en Argentine',180:'Image satellite du lac de Tibériade',181:'Carte des lacs du Manitoba, dont le Winnipeg',189:'Reconstitution graphique de latrines romaines',191:'La résurrection de Lazare, peinture de Rubens',192:'Page de titre illustrée du Magicien d’Oz, 1900',193:'Couverture de la première édition du Roi en jaune, 1895',198:'Illustration ancienne du conte des Trois Petits Cochons',201:'Drapeau arc-en-ciel, symbole LGBT',204:'Autoportrait sculpté de Lorenzo Ghiberti',208:'Denier émis sous Louis IV d’Outremer',211:'Portrait posthume de Louise-Élisabeth de France',218:'Fragment authentique du mécanisme d’Anticythère',221:'Sceau historique de Mahaut d’Artois',223:'Gravure de la visite de Louis XIV et Madame de Maintenon à Saint-Cyr',226:'Portrait historique de Mao Zedong',234:'Photographie publicitaire de Marilyn Monroe, 1953',242:'Mathilde d’Angleterre, miniature du XVe siècle',253:'Merlin dans la Chronique de Nuremberg, 1493',254:'Aurore australe photographiée depuis la navette spatiale',258:'Les trois Parques, gravure historique',262:'Montage de photographies de monotrèmes',277:'Plaque commémorative de Montaigut-le-Blanc',282:'Nature morte ancienne avec instruments de musique baroque',284:'Enluminure de Jean Fouquet : représentation d’un mystère',289:'Portrait posthume de Nicéphore Niépce',294:'Vitrines détruites après le pogrom de novembre 1938',300:'Représentation de L’elisir d’amore en 2013',305:'Comparaison photographique des ouvertures d’un objectif',311:'Montage photographique de pandas roux',312:'Pandore dans une peinture historique',313:'Montage de photographies de pangolins'}
added=[]; discarded=[]; seen=set(); packs=[]; data={}; size=0
def flush():
 global data,size
 if not data:return
 filename=f'vikidia-docs-v29-lot56-{len(packs)+1:03d}.json'
 (out/'cartes/packs'/filename).write_text(json.dumps({'version':1,'images':data},separators=(',',':'),ensure_ascii=False)+'\n')
 packs.append(filename)
 data={};size=0
for i,r in enumerate(rows):
 raw=(src/r['fichier']).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==r['sha256']
 with Image.open(src/r['fichier']) as im:
  im.load(); assert im.format=='WEBP' and im.size==(960,600)
 if i in reject:
  discarded.append({'titre':r['sujet'],'fichier':r['fichier'],'raison':reject[i]});continue
 if not r['auteur'] or not r['source'] or not re.fullmatch(r'Public domain|CC0|CC BY(?:-SA)? [0-9.]+',r['licence']) or (r['licence'].startswith('CC') and not r['licence_url']):
  discarded.append({'titre':r['sujet'],'fichier':r['fichier'],'raison':'crédit ou licence insuffisant'});continue
 if r['sha256'] in seen:
  discarded.append({'titre':r['sujet'],'fichier':r['fichier'],'raison':'empreinte identique à une autre illustration'});continue
 value=base64.b64encode(raw).decode()
 if size+len(value)>1500000:flush()
 pack=f'vikidia-docs-v29-lot56-{len(packs)+1:03d}.json'
 data[r['fichier']]=value;size+=len(value)
 kind='schema' if i in schema else 'document' if i in docs else 'photo'
 caption=captions.get(i,r['sujet']+(' — document historique ou cartographique' if kind=='document' else ' — photographie documentaire' if kind=='photo' else ' — schéma documentaire'))
 author=r['auteur'].strip()
 credit=' — '.join(v for v in [caption,author,r['licence'],r['licence_url'],'Wikimedia Commons : '+r['source'],'Image redimensionnée, sans recadrage'] if v)
 z={'fichier':r['fichier'],'titre':r['sujet'],'type':kind,'source':r['source'],'licence':r['licence'],'auteur':author,'credit':credit,'sha256':r['sha256'],'pack':pack}
 added.append(z);seen.add(r['sha256'])
flush()
(out/'outils/v29-lot56-index-ajouts.json').write_text(json.dumps({'version':1,'images':added},ensure_ascii=False,indent=2)+'\n')
(out/'outils/v29-lot56-validation.json').write_text(json.dumps({'lot':56,'source':'GitHub Actions 52298827096, artifact 18058948124','reception':len(rows),'retenues':len(added),'rejets':discarded,'validation':'36 planches inspectées, notices et légendes contrôlées ; empreintes SHA-256 et décodage WebP vérifiés pour 320 fichiers. Patch additif, hors compteur tant que non fusionné.'},ensure_ascii=False,indent=2)+'\n')
print(f'{len(added)} validées, {len(discarded)} rejetées, {len(packs)} packs, {sum(p.stat().st_size for p in (out/"cartes/packs").glob("*.json"))} octets')
