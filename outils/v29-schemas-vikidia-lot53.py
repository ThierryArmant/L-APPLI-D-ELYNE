"""Schémas pédagogiques originaux, V29. Aucune photographie simulée.
Sujets abstraits seulement, exemples inventés signalés ; libération CC0 des schémas.
Usage : python schemas.py schema-titles.json dossier-sortie
"""
import math, json, sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
W,H=960,600
BG='#f7f5ee'; INK='#142f45'; BLUE='#176c9c'; LIGHT='#e5f1f8'; ORANGE='#c96319'; PEACH='#f9ead8'; GREEN='#337b62'; PALE='#e2f1e7'; GRAY='#52646e'; LINE='#bdccd2'; WHITE='#fffefa'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
class D:
 def __init__(self,title):
  self.im=Image.new('RGB',(W,H),BG);self.d=ImageDraw.Draw(self.im);self.t(title,480,45,38,bold=True,anchor='mm',maxw=890);self.d.line((50,85,910,85),fill=LINE,width=2)
 def t(self,s,x,y,n=30,fill=INK,bold=False,anchor='mm',maxw=None):
  f=ImageFont.truetype(FB if bold else F,n)
  if maxw:
   while f.getlength(s)>maxw and n>14:n-=1;f=ImageFont.truetype(FB if bold else F,n)
  self.d.text((x,y),s,font=f,fill=fill,anchor=anchor)
 def lines(self,s,x,y,n=27,fill=INK,bold=False,gap=36,maxw=850):
  for i,t in enumerate(s.split('\n')):self.t(t,x,y+i*gap,n,fill,bold,maxw=maxw)
 def rect(self,b,fill=WHITE,outline=LINE,r=15,w=3):self.d.rounded_rectangle(b,r,fill=fill,outline=outline,width=w)
 def box(self,b,s,fill=LIGHT,outline=BLUE,n=28,bold=True):
  self.rect(b,fill,outline); x1,y1,x2,y2=b; ll=s.split('\n'); gap=min(38,(y2-y1-14)/len(ll)); self.lines(s,(x1+x2)//2,(y1+y2)//2-(len(ll)-1)*gap/2,n,bold=bold,gap=gap,maxw=x2-x1-18)
 def line(self,a,b,fill=INK,w=5):self.d.line((a,b),fill=fill,width=w)
 def arrow(self,a,b,fill=BLUE,w=5):
  self.line(a,b,fill,w);dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);ux,uy=dx/L,dy/L; s=19;bl=(b[0]-s*ux+s*.5*uy,b[1]-s*uy-s*.5*ux);br=(b[0]-s*ux-s*.5*uy,b[1]-s*uy+s*.5*ux);self.d.polygon([b,bl,br],fill=fill)
 def circ(self,x,y,r,fill=WHITE,outline=BLUE,w=3):self.d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w)
 def foot(self,s='Schéma pédagogique original • pas à l’échelle'):
  self.d.line((50,535,910,535),fill=LINE,width=2); self.t(s,480,564,20,GRAY,maxw=860)
 def save(self,path):self.im.save(path,'WEBP',quality=90,method=6)

def person(d,x,y,col=BLUE,s=1):
 r=20*s;d.circ(x,y-r*1.7,r,WHITE,col,4)
 d.rect((x-30*s,y,x+30*s,y+56*s),LIGHT,col,round(10*s),3)
def sheet(d,x,y,w,h,heading,lines=3):
 d.rect((x,y,x+w,y+h),WHITE,BLUE,8,3);d.t(heading,x+w/2,y+30,22,bold=True,maxw=w-15)
 for i in range(lines):d.line((x+15,y+65+i*24),(x+w-15-(i%2)*30,y+65+i*24),LINE,4)
def cjk(d,s,x,y,n=82,lang='JP',fill=INK):
 f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',n,index={'JP':0,'KR':1,'SC':2}[lang])
 d.d.text((x,y),s,font=f,fill=fill,anchor='mm')
def triple(d,items,title,foot):
 d.t(title,480,127,28,bold=True,maxw=890)
 for i,(label,sub,col,edge) in enumerate(items):
  x=65+i*290
  d.box((x,195,x+250,283),label,col,edge,29)
  d.box((x,310,x+250,465),sub,WHITE,edge,25)
  if i<2:d.arrow((x+254,240),(x+286,240),GRAY,3)
 d.foot(foot)
def draw(t):
 d=D(t)
 if t=='Affranchissement':
  d.t('Passer d’un statut non libre à un statut libre',480,128,29,bold=True)
  for x,label,col in [(245,'Avant : personne\nprivée de liberté',ORANGE),(715,'Après : personne\naffranchie',GREEN)]:
   person(d,x,242,col,1.35);d.box((x-182,360,x+182,460),label,PEACH if x<480 else PALE,col,27)
  d.arrow((359,281),(601,281),GREEN,6);d.t('Acte d’affranchissement',480,230,25,bold=True)
  d.foot('Schéma historique de principe ; selon les époques, les droits des affranchis ont varié.')
 elif t=='Athéisme':
  d.t('Une question de conviction personnelle',480,128,28,bold=True)
  d.box((196,173,764,242),'Croire à l’existence de divinités ?',LIGHT,BLUE,32)
  for x,lab,sub,fill,col in [(245,'Croyance théiste','Adhésion à une croyance\nen une ou des divinités',LIGHT,BLUE),(715,'Athéisme','Absence de croyance\nen des divinités',PALE,GREEN)]:
   d.arrow((480,245),(x,300),col,4);d.box((x-192,304,x+192,437),lab+'\n'+sub,fill,col,25)
  d.foot('Exemples de convictions, sans hiérarchie. L’agnosticisme concerne notamment la question de la connaissance.')
 elif t=='Centre (politique)':
  d.t('Un repère sur un axe politique simplifié',480,128,28,bold=True)
  d.line((105,340),(855,340),INK,5)
  for x,lab,col in [(140,'Gauche',BLUE),(480,'Centre',GREEN),(820,'Droite',ORANGE)]:
   d.circ(x,340,16,col,col);d.t(lab,x,405,32,bold=True)
  d.rect((300,195,660,280),PALE,GREEN);d.t('Positions centristes',480,237,29,bold=True,maxw=335);d.arrow((480,283),(480,320),GREEN,5)
  d.foot('Un repère parmi d’autres : les idées varient selon les questions, époques et pays.')
 elif t=='Collectivité territoriale':
  d.t('En France : trois catégories de droit commun',480,128,28,bold=True)
  for x,lab,sub,col in [(65,'Commune','Écoles primaires\nServices de proximité',LIGHT),(350,'Département','Collèges\nAction sociale',PALE),(635,'Région','Lycées\nTransports régionaux',PEACH)]:
   d.box((x,186,x+260,262),lab,col,BLUE,29)
   d.box((x,286,x+260,410),sub,WHITE,LINE,25)
  d.t('Des compétences et des assemblées élues',480,474,26,bold=True)
  d.foot('Exemples de compétences, non exhaustifs. Il existe aussi des collectivités à statut particulier.')
 elif t=='Corruption':
  d.t('Exemple fictif d’une décision qui devrait être impartiale',480,125,26,bold=True)
  d.box((60,180,380,275),'Décision selon\nles règles',PALE,GREEN,29)
  d.box((580,180,900,275),'Avantage offert pour\ninfluencer la décision',PEACH,ORANGE,26)
  d.arrow((220,278),(220,348),GREEN,5);d.arrow((740,278),(740,348),ORANGE,5)
  d.box((60,353,380,453),'Décision impartiale',PALE,GREEN,27)
  d.box((580,353,900,453),'Décision faussée',PEACH,ORANGE,27)
  d.t('≠',480,365,58,GRAY,bold=True)
  d.foot('La corruption porte atteinte à l’impartialité et à la confiance publique ; exemple de principe fictif.')
 elif t=='Dictature':
  d.t('Le pouvoir concentré, sans contre-pouvoir effectif',480,128,27,bold=True)
  d.box((330,166,630,231),'Dirigeant ou groupe',PEACH,ORANGE,29)
  for x,lab in [(190,'Institutions'),(480,'Justice'),(770,'Médias')]:
   d.arrow((480,236),(x,335),ORANGE,5);d.box((x-126,340,x+126,430),lab,LIGHT,BLUE,27)
  d.t('Libertés politiques fortement restreintes',480,486,27,bold=True)
  d.foot('Schéma de principe ; les formes de dictature et leurs institutions varient.')
 elif t=='Diplôme':
  d.t('Une attestation officielle d’un niveau ou d’une qualification',480,128,26,bold=True)
  d.box((50,242,273,366),'Formation\net évaluation',LIGHT,BLUE,26);d.arrow((278,302),(351,302),BLUE,5)
  sheet(d,356,175,272,228,'DIPLÔME',3);d.circ(574,365,25,'#f1d681',ORANGE,3)
  d.arrow((635,303),(700,303),GREEN,5);d.box((705,242,912,366),'Qualification\nattestée',PALE,GREEN,25)
  d.foot('Document schématique fictif, sans valeur officielle. Les conditions dépendent du diplôme.')
 elif t=='Discrimination au logement':
  d.t('Situation fictive : candidatures présentant les mêmes garanties',480,126,25,bold=True)
  for x,lab,p,c in [(245,'Candidature A','Acceptée',GREEN),(715,'Candidature B','Refusée en raison\nde son origine',ORANGE)]:
   d.box((x-184,181,x+184,278),lab+'\nMême dossier',LIGHT,BLUE,27);d.arrow((x,281),(x,344),c,5);d.box((x-184,349,x+184,470),p,PALE if c==GREEN else PEACH,c,27)
  d.foot('Écarter une candidature pour un critère discriminatoire, tel que l’origine, est interdit.')
 elif t=='Élitisme':
  d.t('Favoriser un groupe considéré comme supérieur',480,128,27,bold=True,maxw=870)
  for j in range(7):person(d,105+j*116,277,BLUE,.8)
  for x in (105,221):d.d.rounded_rectangle((x-48,211,x+48,347),12,outline=ORANGE,width=5)
  d.arrow((162,356),(162,411),ORANGE,5);d.box((60,414,264,478),'Groupe favorisé',PEACH,ORANGE,24)
  d.line((308,362),(909,362),LINE,3);d.t('Autres personnes exclues ou moins favorisées',608,424,24,bold=True,maxw=590)
  d.foot('Exemple symbolique : le jugement de supériorité est une attitude, pas un fait démontré.')
 elif t=='Fantastique (genre littéraire)':
  d.t('Exemple d’une histoire inventée',480,128,29,bold=True)
  # A generic fictional scene, not an actual building or illustration of a copyrighted story.
  d.rect((75,183,438,415),WHITE,LINE)
  d.d.rectangle((130,244,249,400),fill='#b9ccae',outline=INK,width=4);d.d.polygon([(115,245),(190,190),(265,245)],fill=ORANGE,outline=INK)
  d.d.rectangle((172,331,211,400),fill=LIGHT,outline=INK);d.circ(201,367,4,INK,INK)
  d.t('Une maison ordinaire',256,451,25,bold=True)
  d.arrow((447,307),(510,307),ORANGE,4)
  d.rect((522,183,885,415),WHITE,LINE)
  d.d.rectangle((570,244,689,400),fill='#b9ccae',outline=INK,width=4);d.d.polygon([(555,245),(630,190),(705,245)],fill=ORANGE,outline=INK)
  d.d.rectangle((612,331,651,400),fill=INK,outline=INK);d.d.polygon([(612,331),(581,317),(581,392),(612,400)],fill=LIGHT,outline=INK);d.t('?',768,292,85,ORANGE,True)
  d.lines('Une porte s’ouvre seule…\nÉvénement inexplicable ?',703,442,22,INK,True,gap=32)
  d.foot('Le fantastique introduit l’étrange dans un cadre réaliste et peut laisser planer le doute.')
 elif t=='GSM':
  d.t('Un réseau de téléphonie mobile de deuxième génération (2G)',480,126,25,bold=True)
  for x in (126,834):
   d.rect((x-42,220,x+42,360),WHITE,BLUE,13,4);d.d.rectangle((x-30,239,x+30,310),fill=LIGHT,outline=LINE);d.circ(x,338,7,BLUE,BLUE)
  def tower(x):
   d.line((x,208),(x-54,380),INK,5);d.line((x,208),(x+54,380),INK,5);d.line((x-30,305),(x+30,305),INK,4);d.line((x-44,350),(x+44,350),INK,4)
   for r in (27,45):d.d.arc((x-r,204-r,x+r,204+r),215,325,fill=BLUE,width=4)
  tower(355);tower(600)
  d.arrow((175,287),(296,287),BLUE,4);d.arrow((658,287),(783,287),BLUE,4)
  d.box((398,252,557,328),'Réseau',PALE,GREEN,24);d.line((391,290),(397,290),GREEN,3);d.line((558,290),(566,290),GREEN,3)
  d.t('Téléphone',126,422,24,bold=True);d.t('Antenne-relais',355,422,24,bold=True);d.t('Antenne-relais',600,422,24,bold=True);d.t('Téléphone',834,422,24,bold=True)
  d.foot('Schéma de transmission simplifié ; GSM désigne une famille de normes de téléphonie mobile.')
 elif t=='Gros mot':
  d.t('Exprimer une émotion sans blesser',480,128,29,bold=True)
  for x,label,col in [(245,'Un mot grossier',ORANGE),(715,'Une autre façon de dire',GREEN)]:
   person(d,x,263,col,1.2);d.box((x-177,350,x+177,451),'# ! % …' if x<480 else 'Je suis contrarié.',PEACH if x<480 else PALE,col,32)
   d.t(label,x,188,27,bold=True)
  d.foot('Les jurons et les insultes peuvent être grossiers. On peut exprimer sa colère par d’autres mots.')
 elif t=='Hangeul':
  d.t('Les lettres coréennes se combinent en blocs syllabiques',480,128,26,bold=True)
  for x,s,lab,col in [(185,'ㅎ','Consonne (h)',BLUE),(480,'ㅏ','Voyelle (a)',GREEN),(775,'하','Syllabe (ha)',ORANGE)]:
   d.rect((x-105,188,x+105,383),WHITE,col,12,4);cjk(d,s,x,272,108,'KR',col);d.t(lab,x,420,26,bold=True)
  d.t('+',332,280,48,GRAY,True);d.t('→',628,280,48,GRAY,True)
  d.foot('Exemple original : deux lettres forment une syllabe; certaines syllabes ont une consonne finale.')
 elif t=='Illettrisme':
  d.t('De grandes difficultés avec des usages écrits du quotidien',480,128,27,bold=True)
  for x,lab in [(175,'Lire un courrier'),(480,'Comprendre\nun formulaire'),(785,'Écrire un texte')]:
   sheet(d,x-105,182,210,210,'Exemple',4);d.circ(x+90,376,25,PEACH,ORANGE,3);d.t('?',x+90,376,29,ORANGE,True);d.lines(lab,x,433,24,bold=True,gap=29)
  d.foot('En France, l’illettrisme concerne notamment des adultes ayant été scolarisés en français.')
 elif t=='Immigration':
  d.t('Le même déplacement, vu de deux pays',480,128,29,bold=True)
  d.rect((64,181,445,430),LIGHT,BLUE,15,4);d.rect((515,181,896,430),PALE,GREEN,15,4)
  d.t('Pays de départ',254,218,28,bold=True);d.t('Pays d’arrivée',706,218,28,bold=True)
  person(d,188,305,BLUE,1.0);person(d,772,305,GREEN,1.0)
  d.arrow((236,320),(721,320),ORANGE,7)
  d.t('Émigration',254,466,27,BLUE,bold=True);d.t('Immigration',706,466,27,GREEN,bold=True)
  d.foot('Départ d’un pays et installation dans un autre : deux points de vue du même mouvement. Pays fictifs.')
 elif t=='Katakana':
  d.t('Cinq signes du syllabaire japonais',480,128,28,bold=True)
  for j,(s,lab) in enumerate([('ア','a'),('イ','i'),('ウ','u'),('エ','e'),('オ','o')]):
   x=118+j*181;d.rect((x-76,180,x+76,316),WHITE,BLUE,11,3);cjk(d,s,x,235,77,'JP');d.t(lab,x,290,24,bold=True)
  d.box((174,359,786,477),'',PALE,GREEN)
  cjk(d,'コーヒー',480,393,43,'JP',GREEN);d.t('kōhī = café (mot emprunté)',480,448,25,bold=True)
  d.foot('Les katakanas servent notamment à transcrire des mots empruntés à d’autres langues.')
 elif t=='Licences Creative Commons':
  d.t('Comprendre les quatre conditions utilisées dans les licences CC',480,127,26,bold=True)
  for i,(abbr,meaning,ex,col) in enumerate([('BY','Attribution','Créditer l’auteur',BLUE),('SA','Partage dans les mêmes conditions','Partager les adaptations sous la même licence',GREEN),('NC','Non commercial','Usage non commercial uniquement',ORANGE),('ND','Pas de diffusion de versions modifiées','Ne pas partager les adaptations',GRAY)]):
   y=173+i*81;d.box((65,y,194,y+68),abbr,LIGHT,col,33)
   d.t(meaning,220,y+17,25,bold=True,anchor='lm',maxw=675);d.t(ex,220,y+48,22,GRAY,anchor='lm',maxw=675)
  d.foot('Les licences combinent ces conditions. Vérifier la licence de l’œuvre avant de la réutiliser.')
 elif t=='Lisp':
  d.t('Exemple simple d’une expression en Lisp',480,128,28,bold=True)
  d.rect((90,176,870,282),WHITE,BLUE)
  for x,s,col in [(135,'(',GRAY),(245,'+',ORANGE),(480,'2',GREEN),(715,'3',GREEN),(825,')',GRAY)]:d.t(s,x,229,64,col,bold=True)
  d.line((245,282),(210,350),ORANGE,4);d.line((480,282),(480,350),GREEN,4);d.line((715,282),(750,350),GREEN,4)
  d.box((80,353,340,435),'Opération : addition',PEACH,ORANGE,26);d.box((351,353,609,435),'Valeur : 2',PALE,GREEN,26);d.box((620,353,880,435),'Valeur : 3',PALE,GREEN,26)
  d.t('Résultat : 5',480,483,29,bold=True)
  d.foot('L’écriture préfixée place l’opérateur avant les valeurs. Exemple de code original.')
 elif t=='Nationalité':
  d.t('Lien juridique entre une personne et un État',480,128,29,bold=True)
  person(d,200,270,BLUE,1.7)
  d.box((646,208,898,386),'État',PALE,GREEN,42)
  d.arrow((260,302),(637,302),ORANGE,6);d.t('Nationalité',448,261,28,bold=True)
  d.t('Personne',200,430,27,bold=True);d.t('Appartenance juridique',773,430,25,bold=True)
  d.foot('La nationalité ne se confond pas avec le lieu de résidence ; les règles varient selon les États.')
 elif t=='Non-binaire':
  d.t('Une identité de genre au-delà des deux seules catégories',480,128,25,bold=True,maxw=870)
  for x,lab,col in [(245,'Genre féminin',BLUE),(715,'Genre masculin',BLUE)]:
   d.box((x-178,185,x+178,265),lab,LIGHT,col,29)
  d.rect((130,302,830,480),PALE,GREEN,18,4);d.t('Identités non binaires',480,335,32,bold=True)
  for x,lab in [(290,'Genre neutre'),(670,'Autres identités\nou absence de genre')]:
   d.box((x-158,375,x+158,454),lab,WHITE,GREEN,25)
  d.foot('Quelques exemples, non exhaustifs. Une personne peut choisir les mots qui décrivent son identité.')
 elif t=='Origine des noms de famille français':
  d.t('Des noms issus de différentes histoires familiales',480,128,29,bold=True)
  for i,(name,meaning,col) in enumerate([('Boulanger','Ancien métier',LIGHT),('Dupont','Lieu ou élément du paysage',PALE),('Petit','Ancien surnom',PEACH),('Martin','Ancien prénom',WHITE)]):
   x=75+(i%2)*445;y=181+(i//2)*151;d.box((x,y,x+365,y+74),name,col,BLUE,33);d.t(meaning,x+182,y+106,25,bold=True,maxw=390)
  d.foot('Exemples fréquents d’explications possibles ; les origines individuelles nécessitent des recherches.')
 elif t=='Parti politique':
  d.t('Un groupe organisé autour d’idées et d’un programme',480,128,28,bold=True)
  for x in (131,196,261):person(d,x,218,BLUE,.8)
  d.t('Adhérents',196,342,26,bold=True)
  d.arrow((309,285),(375,285),BLUE,5);sheet(d,382,188,198,219,'Programme',4)
  d.arrow((587,285),(654,285),GREEN,5);d.rect((660,270,873,414),PALE,GREEN);d.line((718,283),(815,283),INK,6);d.d.polygon([(740,199),(793,199),(793,294),(740,294)],fill=WHITE,outline=BLUE);d.t('Élections',767,457,26,bold=True)
  d.foot('Schéma de principe d’un parti politique dans un système électoral pluraliste.')
 elif t=='Ratification':
  triple(d,[('1. Texte','Le texte du traité\nest arrêté',LIGHT,BLUE),('2. Consentement','Ratification par\nl’État si elle est prévue',PEACH,ORANGE),('3. Engagement','Le traité lie l’État\nselon ses conditions',PALE,GREEN)],'Parcours possible d’un traité international','La procédure dépend du traité et du droit de l’État ; entrée en vigueur selon les conditions prévues.')
 elif t=='Secteur privé':
  d.t('Exemples selon la nature de l’organisation',480,128,28,bold=True)
  d.box((65,188,440,275),'Secteur privé',LIGHT,BLUE,33);d.box((520,188,895,275),'Secteur public',PALE,GREEN,33)
  for x,items,col in [(115,['Entreprise privée','Association privée'],BLUE),(570,['Administration','Établissement public'],GREEN)]:
   for j,lab in enumerate(items):d.box((x,318+j*78,x+275,383+j*78),lab,WHITE,col,25)
  d.foot('Exemples schématiques ; une organisation privée peut exercer une mission de service public.')
 elif t=='Sinogramme':
  d.t('Des caractères de l’écriture chinoise',480,128,29,bold=True)
  for x,s,lab,col in [(185,'山','Montagne',GREEN),(480,'木','Arbre',ORANGE),(775,'日','Soleil / jour',BLUE)]:
   d.rect((x-112,182,x+112,384),WHITE,col,12,4);cjk(d,s,x,274,112,'SC',col);d.t(lab,x,427,29,bold=True)
  d.foot('Ces caractères sont aussi utilisés en japonais, avec des lectures qui peuvent être différentes.')
 elif t=='Suzeraineté':
  d.t('Un lien de dépendance à l’époque féodale',480,128,29,bold=True)
  d.box((310,170,650,245),'Suzerain',LIGHT,BLUE,32)
  d.arrow((413,247),(413,389),GREEN,5);d.arrow((547,389),(547,247),ORANGE,5)
  d.lines('Protection,\nfief ou droits',284,312,24,GREEN,True,gap=32)
  d.lines('Fidélité,\nservices',677,312,24,ORANGE,True,gap=32)
  d.box((310,392,650,472),'Vassal',PALE,GREEN,32)
  d.foot('Schéma simplifié : les devoirs et droits variaient selon les lieux, les périodes et les accords.')
 elif t=='Télévision numérique terrestre':
  d.t('Diffuser les chaînes par des ondes radio terrestres',480,128,27,bold=True)
  d.box((60,224,240,356),'Chaînes TV\nSignal numérique',LIGHT,BLUE,25);d.arrow((244,290),(316,290),BLUE,4)
  x=390;d.line((x,218),(x-64,394),INK,6);d.line((x,218),(x+64,394),INK,6);d.line((x-45,337),(x+45,337),INK,4);d.line((x-27,281),(x+27,281),INK,4)
  for r in (35,60,85):d.d.arc((x-r,218-r,x+r,218+r),-40,40,fill=ORANGE,width=4)
  d.arrow((491,261),(666,261),ORANGE,5);d.t('Ondes',577,223,23,ORANGE,True)
  d.line((713,225),(713,178),INK,4);d.line((685,180),(741,180),INK,4);d.rect((664,233,893,382),WHITE,BLUE,11,4);d.d.rectangle((681,250,876,352),fill=LIGHT,outline=INK,width=2);d.line((778,382),(778,414),INK,4);d.line((733,414),(823,414),INK,4)
  d.t('Émetteur',390,435,25,bold=True);d.t('Antenne et téléviseur',778,458,24,bold=True)
  d.foot('Principe de la TNT ; un récepteur compatible décode le signal. Schéma non à l’échelle.')
 elif t=='Travail au noir':
  d.t('Exemple de travail salarié déclaré ou dissimulé',480,128,27,bold=True)
  for x,lab,col,sub in [(245,'Travail déclaré',GREEN,'Emploi déclaré\nDroits associés'),(715,'Travail dissimulé',ORANGE,'Emploi non déclaré\nEn tout ou partie')]:
   d.box((x-179,185,x+179,256),lab,PALE if x<480 else PEACH,col,27);person(d,x,327,col,.9);d.box((x-179,398,x+179,484),sub,WHITE,col,25)
  d.foot('En France, le travail dissimulé est interdit. Exemple schématique sans conseil juridique.')
 elif t=='Zone urbaine':
  d.t('Une forte concentration de bâtiments et d’habitants',480,128,27,bold=True)
  # fictional city plan, no real geography.
  d.d.rectangle((65,180,895,469),fill='#dce7d3',outline=GREEN,width=3)
  for x in (200,348,495,642,789):d.line((x,180),(x,469),'#f8f5ee',19)
  for y in (254,355,431):d.line((65,y),(895,y),'#f8f5ee',18)
  for i,x in enumerate((84,228,377,523,671,816)):
   for j,y in enumerate((196,277,373)):
    for k in range(2):
     if 1<=i<=4 or (i+j+k)%3==0:
      xx=x+k*47;d.d.rectangle((xx,y,xx+33,y+27),fill='#7996a9' if (i+j+k)%2 else '#bd926e',outline=INK,width=1)
  
  for x,lab,col in [(110,'Bâtiments','#7996a9'),(382,'Rues','#f8f5ee'),(655,'Espaces verts','#dce7d3')]:
   d.d.rectangle((x,480,x+35,509),fill=col,outline=INK,width=2);d.t(lab,x+45,494,23,bold=True,anchor='lm')
  d.foot('Plan fictif vu du dessus. Les critères statistiques d’une zone urbaine varient selon les pays.')
 elif t=='Chat de Schrödinger':
  d.t('Une expérience de pensée, pas une expérience à réaliser',480,128,27,bold=True)
  d.rect((65,185,375,446),PEACH,ORANGE,12,4)
  d.d.rectangle((112,240,328,385),fill='#bea184',outline=INK,width=4);d.t('?',220,312,66,INK,bold=True);d.t('Boîte fermée',220,419,25,bold=True)
  d.arrow((386,314),(525,314),ORANGE,5)
  d.box((535,188,895,278),'État A : chat vivant',PALE,GREEN,27);d.box((535,350,895,440),'État B : chat mort',LIGHT,BLUE,27)
  d.lines('Superposition dans\nle modèle quantique',715,303,23,bold=True,gap=27)
  d.foot('Paradoxe imaginé en 1935 pour interroger la superposition quantique à l’échelle macroscopique.')
 else:raise KeyError(t)
 return d
if __name__=='__main__':
 titles=json.loads(Path(sys.argv[1]).read_text());out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
 for t,file in titles.items():draw(t).save(out/file)
 print(len(titles),'schémas originaux')
