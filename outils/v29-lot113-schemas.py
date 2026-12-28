import json,hashlib,base64,math,re,sys,unicodedata
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO

ROOT=Path('.')
W,H=960,600
BG='#f5f1e7'; INK='#243a3a'; BLUE='#337eaa'; GREEN='#4e8d61'; RED='#c36352'; GOLD='#dfb34c'; CREAM='#fffdf7'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def start(title,sub):
 global im,d
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 d.rounded_rectangle((24,20,936,580),radius=24,fill=CREAM,outline='#d7cfba',width=3)
 txt(48,42,title,32,INK,True);txt(48,90,sub,19)
def txt(x,y,s,n=23,c=INK,b=False,anchor=None):
 d.text((x,y),s,font=ImageFont.truetype(BOLD if b else FONT,n),fill=c,anchor=anchor)
def ln(a,b,c=INK,w=5):d.line([a,b],fill=c,width=w)
def arrow(a,b,c=INK,w=5):
 ln(a,b,c,w); ang=math.atan2(b[1]-a[1],b[0]-a[0])
 pts=[b,(b[0]-18*math.cos(ang-.45),b[1]-18*math.sin(ang-.45)),(b[0]-18*math.cos(ang+.45),b[1]-18*math.sin(ang+.45))]
 d.polygon(pts,fill=c)
def box(x,y,w,h,t,c=BLUE):
 d.rounded_rectangle((x,y,x+w,y+h),radius=16,fill=c)
 txt(x+w/2,y+h/2,t,22,'white',True,'mm')
def ellipse(x,y,w,h,c,outline=None,width=3):d.ellipse((x,y,x+w,y+h),fill=c,outline=outline,width=width)
def rect(x,y,w,h,c,outline=None,width=3):d.rectangle((x,y,x+w,y+h),fill=c,outline=outline,width=width)
def circle(x,y,r,c):ellipse(x-r,y-r,2*r,2*r,c)
def fish(x,y,c=GOLD):
 ellipse(x,y,64,28,c);d.polygon([(x,y+14),(x-25,y-1),(x-25,y+29)],fill=c);circle(x+48,y+9,3,INK)
def person(x,y,c=BLUE):
 circle(x,y-38,17,c);d.rounded_rectangle((x-20,y-16,x+20,y+48),radius=11,fill=c)
 ln((x-10,y+45),(x-19,y+85),c,10);ln((x+10,y+45),(x+19,y+85),c,10)
def flow(labels):
 x=65; w=(830-(len(labels)-1)*42)//len(labels)
 for i,(t,c) in enumerate(labels):
  box(x,270,w,105,t,c)
  if i<len(labels)-1: arrow((x+w+4,322),(x+w+36,322))
  x+=w+42
def book(x,y,c=BLUE):
 d.polygon([(x,y),(x+75,y+13),(x+75,y+100),(x,y+86)],fill=c)
 d.polygon([(x+76,y+13),(x+150,y),(x+150,y+86),(x+76,y+100)],fill=GREEN)
 ln((x+75,y+12),(x+75,y+100),CREAM,4)
def save():
 f=BytesIO();im.save(f,'WEBP',quality=90);return f.getvalue()
entries=[]
def add(title,caption):
 entries.append((title,caption,save()))

def building(x,y,w,h,label,c=BLUE):
 d.polygon([(x-12,y),(x+w/2,y-60),(x+w+12,y)],fill=c)
 rect(x,y,w,h, '#d7dfdc')
 for i in range(4):rect(x+15+i*(w-30)/4,y+12,18,h-20,c)
 rect(x-10,y+h,w+20,14,c);txt(x+w/2,y+h+40,label,22,INK,True,'mm')
def doc(x,y,w,h,label):
 rect(x,y,w,h,CREAM,INK);rect(x+12,y+15,w-24,28,BLUE);txt(x+w/2,y+29,label,17,'white',True,'mm')
 for y2 in range(y+64,y+h-15,22):ln((x+15,y2),(x+w-15,y2),'#a7bbb6',3)
def monitor(x,y,w,h):
 d.rounded_rectangle((x,y,x+w,y+h),radius=10,fill=INK);rect(x+10,y+10,w-20,h-20,'#d7eaf0');ln((x+w/2,y+h),(x+w/2,y+h+25),INK,8);ln((x+w/2-30,y+h+25),(x+w/2+30,y+h+25),INK,8)
def stem(x,y,h=60,c=GREEN):
 ln((x,y),(x,y-h),c,5);ellipse(x-17,y-h+10,17,13,c);ellipse(x,y-h+22,17,13,c)
def node(x,y,t,c=BLUE):
 circle(x,y,45,c);txt(x,y,t,22,'white',True,'mm')

start('49.3','Le gouvernement engage sa responsabilité sur un texte.')
box(70,170,220,75,'Gouvernement',BLUE);arrow((300,207),(385,207));doc(400,135,150,145,'Texte');arrow((560,207),(650,207))
box(670,170,230,75,'Assemblée',GREEN);arrow((785,255),(785,302),INK)
box(640,312,260,65,'Motion de censure ?',BLUE)
arrow((630,344),(470,390),INK);arrow((785,386),(785,420),INK)
box(180,405,340,65,'Censure adoptée',RED);box(570,430,330,65,'Pas de censure adoptée',GREEN)
txt(350,495,'Gouvernement : démission',19,RED,True,'mm');txt(735,520,'Texte considéré adopté',19,GREEN,True,'mm')
add('49.3','Engagement de responsabilité sur un texte et conséquences schématiques d’une motion de censure adoptée ou non (Constitution française, articles 49 et 50).')

start('Agriculture intensive','Un rendement plus élevé sur une même superficie.')
for x,cols in [(85,4),(515,8)]:
 rect(x,190,360,260,'#c9ac76',INK)
 for i in range(cols):
  for j in range(3):stem(x+25+i*(310/(cols-1)),260+j*80,48)
 txt(x+180,490,'Moins de plants' if cols==4 else 'Plus de plants',22,INK,True,'mm')
txt(480,530,'Illustration de principe, pas une mesure de rendement.',20,INK,False,'mm')
add('Agriculture intensive','Comparaison qualitative de deux surfaces identiques avec densités de culture différentes.')

start('Arduino','Les microcontrôleurs relient des entrées à des sorties.')
node(130,320,'Entrée',GREEN);arrow((180,320),(315,320));rect(335,215,290,210,'#4e8d61',INK)
rect(430,270,95,85,INK);txt(478,310,'µC',28,CREAM,True,'mm')
for i in range(9):rect(355+i*28,235,13,16,GOLD);rect(355+i*28,385,13,16,GOLD)
rect(335,300,35,52,'#bfcdd0');arrow((637,320),(760,320));circle(805,320,40,GOLD);txt(805,320,'LED',19,INK,True,'mm')
txt(480,490,'Carte programmable : schéma générique',24,INK,True,'mm')
add('Arduino','Carte générique de microcontrôleur, entrée, traitement et exemple de sortie lumineuse.')

start('Banque centrale européenne','Une institution chargée de la politique monétaire de la zone euro.')
building(105,265,215,165,'BCE',BLUE)
arrow((332,345),(445,345));circle(510,345,53,GOLD);txt(510,345,'€',46,INK,True,'mm');arrow((570,345),(685,345))
for y,t in [(230,'État A'),(315,'État B'),(400,'État C')]:box(710,y,150,62,t,GREEN)
add('Banque centrale européenne','Représentation de principe : Banque centrale européenne, monnaie commune et États.')

start('Banc','Un siège pouvant accueillir plusieurs personnes.')
for y in [235,275,315]:d.polygon([(165,y),(750,y),(790,y+22),(205,y+22)],fill='#ad8153',outline=INK)
for y in [355,385]:d.polygon([(205,y),(790,y),(745,y+30),(160,y+30)],fill='#c69a68',outline=INK)
for x in [220,710]:ln((x,395),(x-25,490),INK,17);ln((x+40,330),(x+40,460),INK,12)
txt(470,530,'Dossier, assise et pieds',24,INK,True,'mm')
add('Banc (siège)','Vue en perspective d’un banc en bois et métal.')

start('Calcul mésopotamien','Les signes étaient tracés sur des tablettes d’argile.')
d.rounded_rectangle((165,185,600,490),radius=34,fill='#c08b60',outline='#8e6245',width=5)
for y in [230,305,380]:
 for x in [220,275,330,395,450,505]:
  if (x+y)%3: d.polygon([(x,y),(x+12,y+8),(x+4,y+45)],fill='#80543b')
  else:d.polygon([(x,y),(x+35,y+15),(x+3,y+22)],fill='#80543b')
ln((725,180),(575,375),'#b58b51',25);d.polygon([(575,375),(557,403),(592,385)],fill=INK)
txt(720,440,'Calame',25,INK,True,'mm');txt(380,525,'Signes cunéiformes stylisés',24,INK,True,'mm')
add('Calcul mésopotamien','Tablette et calame stylisés ; les signes illustrent le principe sans transcription numérique authentique.')

start('Casier judiciaire','Un registre de condamnations pénales, représenté ici sans données réelles.')
doc(165,180,255,325,'Registre fictif')
for x,y,t in [(540,245,'Condamnation'),(540,335,'Condamnation'),(540,425,'Condamnation')]:
 box(x,y,280,64,t,BLUE);arrow((430,y+31),(525,y+31))
add('Casier judiciaire','Dossier fictif et entrées d’un registre ; aucune identité ni donnée réelle.')

start('Collectivisation','Des biens de production individuels sont transférés à une collectivité.')
for x,y in [(100,220),(100,360),(300,220),(300,360)]:
 rect(x,y,145,95,'#d8bd8b',INK)
 for i in range(3):stem(x+25+i*45,y+78,50)
arrow((460,320),(550,320));rect(580,190,290,285,'#d8bd8b',INK)
for i in range(5):
 for j in range(3):stem(610+i*55,255+j*90,50)
txt(260,510,'Biens individuels',23,INK,True,'mm');txt(725,510,'Bien collectif',23,INK,True,'mm')
add('Collectivisation','Parcelles individuelles regroupées, illustration de principe de transfert des biens de production.')

start('Congés payés en France','1936 : deux semaines de congés payés.')
for x,w in [(100,345),(515,345)]:
 rect(x,190,w,300,CREAM,INK);rect(x,190,w,50,BLUE);txt(x+w/2,215,'Semaine',23,'white',True,'mm')
 for i in range(7):
  rect(x+12+i*46,270,38,100,GREEN if i<5 else GOLD);txt(x+31+i*46,320,str(i+1),18,'white',True,'mm')
 txt(x+w/2,440,'Congés',28,GREEN,True,'mm')
txt(480,530,'Front populaire, été 1936',24,INK,True,'mm')
add('Congés payés en France','Deux semaines de calendrier symbolisent le droit instauré en France en 1936.')

start('Crise économique','Une baisse d’activité peut avoir plusieurs conséquences.')
ln((105,450),(470,450),INK);ln((105,450),(105,180),INK)
pts=[(110,240),(180,210),(240,265),(310,335),(390,380),(460,410)];d.line(pts,fill=RED,width=9);txt(280,490,'Activité (schéma)',22,INK,True,'mm')
arrow((480,330),(565,330));box(585,230,285,75,'Production en baisse',RED);box(585,375,285,75,'Emploi fragilisé',BLUE)
add('Crise économique','Courbe purement qualitative d’activité en baisse et conséquences possibles, sans données réelles.')

start('Croix du Sud','Quatre étoiles principales forment une petite croix.')
rect(120,155,720,385,'#17324d')
for x,y,r,n in [(480,190,10,'Gacrux'),(480,485,15,'Acrux'),(340,315,11,'δ Crucis'),(620,300,13,'Mimosa')]:
 circle(x,y,r,CREAM);txt(x+20,y,n,21,CREAM)
ln((480,190),(480,485),'#b4d2ec',3);ln((340,315),(620,300),'#b4d2ec',3)
txt(480,560,'Disposition simplifiée, non à l’échelle.',18,INK,False,'mm')
add('Croix du Sud','Repère visuel original des quatre étoiles principales de la constellation, disposition schématique.')

start('Démocratie populaire','Un repère historique de l’Europe de l’Est (1945–1990).')
ln((130,350),(830,350),INK,7)
for x,t in [(160,'1945'),(800,'1990')]:
 circle(x,350,12,RED);txt(x,395,t,28,INK,True,'mm')
for x in [300,480,660]:building(x-50,250,100,75,'',BLUE)
rect(220,490,520,15,BLUE);txt(480,530,'Période des régimes dits de démocratie populaire',21,INK,True,'mm')
add('Démocratie populaire','Frise situant la période historique des régimes dits de démocratie populaire en Europe de l’Est.')

start('Élections régionales','Les habitants élisent les membres du conseil régional.')
for x in [90,165,240]:person(x,270)
arrow((290,310),(380,310));rect(395,290,120,115,BLUE);rect(428,250,60,55,CREAM,INK)
arrow((530,345),(610,345));building(665,245,205,160,'Conseil régional',GREEN)
txt(480,515,'Citoyens → vote → conseil élu',25,INK,True,'mm')
add('Élections régionales en France','Représentation du vote des citoyens pour élire le conseil régional.')

start('Fêtes religieuses romaines','Le calendrier de la cité comportait des fêtes religieuses.')
rect(105,190,480,310,'#ead5aa',INK)
for j in range(3):
 for i in range(7):
  x=125+i*64;y=215+j*86
  rect(x,y,52,60,CREAM,INK)
  if (i+j*7)%4==2:circle(x+26,y+30,14,GOLD)
building(680,270,150,140,'Temple',BLUE);ln((585,345),(660,345),GREEN,4)
txt(350,530,'Calendrier symbolique',22,INK,True,'mm')
add('Fêtes religieuses romaines','Calendrier symbolique de fêtes dans une cité, avec évocation d’un temple romain.')

start('Mesure du temps à Rome','La durée d’une heure de jour variait avec les saisons.')
for y,lab,w in [(250,'Jour d’été',680),(390,'Jour d’hiver',390)]:
 txt(90,y-35,lab,25,INK,True);rect(140,y,w,62,GOLD,INK)
 for i in range(1,12):ln((140+w*i/12,y),(140+w*i/12,y+62),INK,2)
 txt(145+w/2,y+31,'12 heures de jour',19,INK,True,'mm')
txt(480,520,'Divisions égales à l’intérieur de chaque journée, mais durées différentes.',19,INK,True,'mm')
add("Mesure du temps à Rome dans l'Antiquité",'Comparaison qualitative des douze heures de jour selon la longueur du jour en été et en hiver.')

start('Milieu méditerranéen','La sécheresse estivale influence la végétation.')
rect(70,185,395,320,'#e1c383');rect(495,185,395,320,'#b7d0cd')
for x in [150,245,340,585,680,775]:
 ln((x,430),(x,320),'#8f6340',12);ellipse(x-50,275,100,70,GREEN)
circle(390,240,30,GOLD)
for x in [550,635,720,805]:ln((x,210),(x-15,240),BLUE,5)
txt(268,465,'Été sec',27,INK,True,'mm');txt(690,465,'Saison plus humide',24,INK,True,'mm')
add('Milieu méditerranéen','Comparaison schématique du paysage pendant la saison sèche et une saison plus humide.')

start('Oligo-élément','L’organisme en utilise de très petites quantités.')
for x,c,lbl in [(240,BLUE,'Quantités courantes'),(720,GREEN,'Très petites quantités')]:
 circle(x,320,145,'#e6eeea')
 if x==240:
  for i in range(9):
   for j in range(7):circle(x-95+i*23,250+j*24,7,c)
 else:
  for i,j in [(0,0),(1,1),(-1,1)]:circle(x+i*32,320+j*30,9,c)
 txt(x,495,lbl,23,INK,True,'mm')
add('Oligo-élément','Représentation qualitative d’une quantité très petite, sans recommandation nutritionnelle.')

start('Organisation des Nations unies','Une organisation internationale née en 1945.')
circle(480,325,125,'#adcde0')
for a in [-70,-35,0,35,70]:d.arc((355,200,605,450),180+a,360+a,fill=BLUE,width=2)
for y in [255,325,395]:ln((365,y),(595,y),BLUE,2)
for a in range(0,360,60):
 x=480+225*math.cos(math.radians(a));y=325+170*math.sin(math.radians(a))
 circle(x,y,27,GREEN);ln((x,y),(480+135*math.cos(math.radians(a)),325+90*math.sin(math.radians(a))),GREEN,4)
txt(480,535,'Des États coopèrent à l’échelle mondiale',23,INK,True,'mm')
add('Organisation des Nations unies','Globe et États reliés, symbole original de coopération internationale, sans logo officiel.')

start('Sénateur français','Un membre élu du Sénat participe au travail législatif.')
person(185,295,BLUE);doc(340,200,200,215,'Projet de loi');arrow((240,330),(330,330));arrow((550,330),(645,330))
for r in [55,90,125]:
 for j in range(5):
  a=math.pi+(j+1)*math.pi/6;circle(755+r*math.cos(a),420+r*math.sin(a),11,GREEN)
txt(755,480,'Sénat',24,INK,True,'mm')
add('Sénateur français','Sénateur, texte discuté et assemblée du Sénat ; illustration du travail législatif.')

start('Sciences de la vie et de la Terre','Deux grandes familles d’observations : biologie et géologie.')
for x in [100,515]:rect(x,190,345,300,'#e5e9db',INK)
ln((270,430),(270,260),GREEN,12)
for a in [-1,1]:
 ellipse(270+(0 if a>0 else -90),270,90,50,GREEN);ellipse(270+(0 if a>0 else -70),340,70,42,GREEN)
for j,c in enumerate(['#a78969','#d2aa70','#718c96','#c6bdab']):rect(535,215+j*60,305,54,c)
txt(270,520,'Êtres vivants',24,INK,True,'mm');txt(690,520,'Roches et Terre',24,INK,True,'mm')
add('Sciences de la vie et de la Terre','Deux champs étudiés : végétal pour la biologie, couches rocheuses pour la géologie.')

start('Titre de transport','Un document permettant d’effectuer un trajet.')
d.rounded_rectangle((110,220,580,415),radius=18,fill='#e8e4ba',outline=INK,width=4)
txt(135,245,'BILLET FICTIF',24,INK,True);txt(135,300,'Départ A → Arrivée B',25)
for i in range(30):rect(135+i*10,350,4+(i%3),34,INK)
for y in [190,325]:d.rounded_rectangle((650,y,850,y+90),radius=15,fill=BLUE)
for y in [190,325]:
 for i in range(3):rect(670+i*53,y+15,43,30,CREAM)
 for x in [690,810]:circle(x,y+88,13,INK)
txt(480,510,'Train, bus ou autres transports collectifs',24,INK,True,'mm')
add('Titre de transport','Billet entièrement fictif et silhouettes de véhicules collectifs.')

start('Vitesse des animaux','Comparer une distance parcourue pendant une même durée.')
for y,t,w,c in [(230,'Animal A',660,BLUE),(375,'Animal B',380,GREEN)]:
 txt(75,y-35,t,25,INK,True);arrow((100,y+30),(100+w,y+30),c,10)
 for x in range(100,101+w,100):ln((x,y+15),(x,y+45),INK,2)
txt(480,520,'Même temps ; distances différentes. Aucun classement réel.',22,INK,True,'mm')
add('Vitesse des animaux','Comparaison de deux distances fictives pendant un même temps ; schéma de mesure, sans données inventées.')

start('Zone euro','Des États membres de l’Union européenne utilisent une monnaie commune.')
for x,y in [(230,220),(230,420),(730,220),(730,420)]:
 box(x-90,y-40,180,80,'État membre',BLUE);arrow((x+(90 if x<480 else -90),y),(480+(-95 if x<480 else 95),330),GREEN)
circle(480,330,90,GOLD);txt(480,330,'€',70,INK,True,'mm')
add('Zone euro','Symbole de l’euro au centre d’un ensemble d’États, sans carte ni liste actuelle.')

start('Vikidia','Une encyclopédie collaborative à destination des jeunes lecteurs.')
book(390,220,BLUE)
for x,y in [(150,225),(150,410),(810,225),(810,410)]:
 person(x,y,GREEN);arrow((x+(35 if x<480 else -35),y),(480+(-90 if x<480 else 90),280),BLUE)
txt(480,470,'Articles écrits et relus en commun',24,INK,True,'mm')
add('Vikidia','Encyclopédie et contributeurs, illustration originale sans reproduction de logo ou interface.')

start('YouTube','Une plateforme de publication et de visionnage de vidéos.')
monitor(95,210,230,170);d.polygon([(190,255),(190,335),(255,295)],fill=RED)
arrow((340,300),(470,300));circle(530,300,50,BLUE);arrow((590,300),(720,240));arrow((590,300),(720,380))
for y in [175,340]:
 monitor(735,y,135,90);d.polygon([(785,y+25),(785,y+63),(818,y+44)],fill=RED)
txt(210,455,'Vidéo',24,INK,True,'mm');txt(530,455,'Publication',24,INK,True,'mm');txt(800,490,'Spectateurs',22,INK,True,'mm')
add('YouTube','Schéma original du partage de vidéos, sans logo ni reproduction d’interface propriétaire.')

start('Qwant','Un moteur de recherche aide à trouver des pages web.')
d.rounded_rectangle((75,240,260,325),radius=20,fill=CREAM,outline=INK,width=4);circle(120,275,19,BLUE);ln((132,289),(150,307),BLUE,5);txt(170,282,'Mot',24,INK,True,'mm')
arrow((270,283),(365,283));circle(455,285,75,GREEN);txt(455,285,'Index',26,'white',True,'mm');arrow((540,283),(635,283))
for y in [200,320,440]:doc(665,y,185,100,'Page')
add('Qwant','Principe générique de recherche web : mot saisi, index, résultats ; aucune interface reproduite.')

start('Spotify','Une plateforme permet d’écouter de la musique et des podcasts.')
monitor(100,215,230,170);circle(215,300,43,BLUE);txt(215,300,'▶',32,CREAM,True,'mm')
arrow((345,300),(455,300));circle(520,300,50,GREEN)
arrow((580,300),(690,300));d.arc((710,210,875,390),180,360,fill=INK,width=16);rect(710,285,32,90,BLUE);rect(843,285,32,90,BLUE)
txt(215,450,'Contenus',24,INK,True,'mm');txt(520,450,'Diffusion',24,INK,True,'mm');txt(795,450,'Écoute',24,INK,True,'mm')
add('Spotify','Diffusion de contenu audio vers un casque, schéma original sans logo ni musique intégrée.')

start('Claude — modèle de langage','Un modèle de langage reçoit du texte et génère une réponse.')
doc(100,200,200,230,'Question');arrow((310,315),(395,315))
for x,y in [(440,230),(510,275),(440,350),(510,400),(570,320)]:
 circle(x,y,18,BLUE)
for a,b in [((440,230),(510,275)),((440,230),(570,320)),((510,275),(440,350)),((440,350),(510,400)),((510,275),(570,320)),((570,320),(510,400))]:ln(a,b,GREEN,3)
arrow((595,315),(680,315));doc(695,200,175,230,'Réponse')
txt(505,500,'Modèle de langage',24,INK,True,'mm')
add('Claude (modèle de langage)','Principe générique question–modèle–réponse, sans reproduction d’interface.')

start('Collectivisation en URSS','À partir de 1929, l’État organise le regroupement des terres agricoles.')
for x in [95,230,365]:rect(x,195,115,180,'#d7b984',INK);stem(x+55,345,90)
arrow((495,280),(560,280))
rect(580,195,285,180,'#d7b984',INK)
for i in range(5):stem(610+i*52,345,110)
txt(290,430,'Exploitations séparées',22,INK,True,'mm');txt(725,430,'Regroupement',22,INK,True,'mm')
ln((120,515),(840,515),INK,4);circle(480,515,13,RED);txt(480,550,'1929',23,RED,True,'mm')
add("Collectivisation de l'agriculture en URSS",'Regroupement agricole et repère de 1929, représentation de principe.')

start('Première révolution industrielle','Le passage à de nouvelles méthodes et machines transforme la production.')
rect(110,210,260,220,'#c1926d',INK)
for x in range(135,350,22):ln((x,225),(x,415),CREAM,3)
arrow((385,320),(530,320))
rect(555,275,310,150,'#8fa2a8',INK);circle(780,350,63,BLUE);circle(780,350,22,INK);rect(600,180,55,95,RED)
for x in [610,620,633]:ellipse(x-15,145,40,25,'#b4c1c1')
txt(240,480,'Métier manuel',24,INK,True,'mm');txt(710,480,'Machine',24,INK,True,'mm')
add('Première révolution industrielle','Comparaison d’un métier manuel stylisé et d’une machine industrielle, sans prétention de modèle historique exact.')

start('Révolution verte','Des techniques agricoles modernes visent à accroître la production.')
for x,t in [(175,'Semences'),(480,'Irrigation'),(785,'Cultures')]:
 circle(x,320,108,'#e8e6d4');txt(x,480,t,24,INK,True,'mm')
for i in range(8):ellipse(110+(i%4)*36,295+(i//4)*35,22,13,GOLD)
ln((405,300),(550,300),BLUE,8)
for i in range(5):ln((425+i*25,300),(420+i*25,360),BLUE,4)
for i in range(4):stem(725+i*40,375,95)
arrow((290,320),(365,320));arrow((590,320),(665,320))
add('Révolution verte','Semences, irrigation et cultures, trois éléments illustratifs des transformations agricoles.')

start('Tripartisme','Trois forces politiques sont en position de concourir au pouvoir.')
for x,c,t in [(205,BLUE,'Parti A'),(480,GREEN,'Parti B'),(755,RED,'Parti C')]:
 rect(x-75,320,150,140,c,INK);person(x,235,c);txt(x,400,t,25,'white',True,'mm')
txt(480,520,'Schéma fictif, ni partis réels ni résultats électoraux.',20,INK,False,'mm')
add('Tripartisme','Trois forces politiques fictives représentées sur des podiums de même taille.')

start('Responsabilité civile','Le principe de réparation d’un dommage est représenté par un exemple fictif.')
d.polygon([(130,225),(260,225),(285,410),(105,410)],fill=GOLD,outline=INK)
ln((195,225),(160,285),RED,6);ln((160,285),(230,330),RED,6);ln((230,330),(180,410),RED,6)
arrow((310,320),(400,320));box(435,275,180,100,'Réparation',GREEN);arrow((630,320),(700,320))
d.polygon([(750,225),(850,225),(870,410),(730,410)],fill=GOLD,outline=INK)
txt(195,470,'Objet endommagé',23,INK,True,'mm');txt(800,470,'Objet réparé',23,INK,True,'mm')
add('Responsabilité civile','Exemple fictif d’objet endommagé et réparé ; aucune appréciation d’un cas juridique réel.')

start('Procès en appel','Un recours peut conduire à un nouvel examen du jugement.')
building(95,270,235,160,'Premier jugement',BLUE);doc(385,245,150,155,'Recours');arrow((345,335),(375,335));arrow((545,335),(630,335));building(665,270,205,160,'Cour d’appel',GREEN)
add('Procès en appel','Schéma général de recours et de réexamen, sans condition ni délai de procédure.')

start('Mairie en France','Lieu où travaillent le maire et l’administration communale.')
building(300,230,360,230,'Mairie',BLUE);rect(450,330,65,125,INK)
for x in [130,830]:person(x,330,GREEN);arrow((x+(45 if x<480 else -45),370),(480+( -185 if x<480 else 185),370),GREEN)
add('Mairie en France','Bâtiment municipal fictif, représentant la mairie comme lieu de services aux habitants.')

start('Momification','Une méthode ancienne visant à conserver le corps d’une personne décédée.')
d.rounded_rectangle((310,165,650,510),radius=100,fill='#c9a771',outline=INK,width=5);ellipse(425,190,110,95,'#ead4a6',INK)
d.rounded_rectangle((390,280,570,480),radius=45,fill='#e8d8ba',outline=INK)
for y in range(302,470,25):ln((402,y),(558,y+15),'#af9976',5)
txt(480,540,'Sarcophage et bandelettes stylisés',22,INK,True,'mm')
add('Momification','Illustration non graphique d’un sarcophage et de bandelettes, sans description pratique.')

start('Région italienne','La région est une division territoriale de premier niveau.')
box(350,150,260,76,'Région',BLUE)
for x in [220,740]:
 arrow((480,230),(x,290));box(x-100,295,200,65,'Province',GREEN)
 for dx in [-75,75]:
  arrow((x,365),(x+dx,415));box(x+dx-65,420,130,62,'Commune',BLUE)
txt(480,545,'Hiérarchie schématique, non une carte réelle.',20,INK,False,'mm')
add('Région italienne','Comparaison hiérarchique illustrative : région, provinces et communes.')

start('Espéranto','Une langue créée pour faciliter les échanges entre peuples.')
for x,c,t in [(180,BLUE,'Langue A'),(780,RED,'Langue B')]:
 person(x,275,c);box(x-75,400,150,60,t,c)
circle(480,310,90,GREEN);txt(480,310,'Espéranto',21,'white',True,'mm')
arrow((235,310),(380,310));arrow((580,310),(725,310))
add('Espéranto','Deux locuteurs et une langue commune, représentation pédagogique sans drapeau officiel.')
def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 t=re.sub(r'^(?:le|la|les|l) ','',t);return re.sub(r'[^a-z0-9]+','-',t).strip('-')
if '--preview' in sys.argv:
 out=Path('preview113');out.mkdir(exist_ok=True)
 for t,c,b in entries:(out/(slug(t)+'.webp')).write_bytes(b)
 print(len(entries),'illustrations');sys.exit()
idxp=ROOT/'cartes/index.json';idx=json.loads(idxp.read_text());old=json.loads(json.dumps(idx)); keys={f.removesuffix('.webp') for z in idx['images'] for f in [z['fichier'],*z.get('alias',[])]}|{z['fichier'].removesuffix('.webp') for z in idx['comparaisons']}
before=json.loads(Path('avant.json').read_text());missing=set(before['missingV']);accepted=[];skipped=[];packdata={}
for title,caption,raw in entries:
 f='v-'+slug(title)+'.webp';key=f.removesuffix('.webp')
 if key in keys or title not in missing:skipped.append(title);continue
 with Image.open(BytesIO(raw)) as check:check.load();assert check.format=='WEBP' and check.size==(960,600)
 sha=hashlib.sha256(raw).hexdigest()
 assert sha not in {z.get('sha256') for z in idx['images']}
 packdata[f]=base64.b64encode(raw).decode('ascii');keys.add(key)
 row=dict(fichier=f,titre=title,type='schema',source='https://fr.vikidia.org/',licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=caption+' — Schéma pédagogique original, non photographique, d’après la fiche Vikidia « '+title+' » intégrée à l’application (https://fr.vikidia.org/), CC BY-SA 3.0.',sha256=sha,pack='v29-lot113-schemas.json')
 idx['images'].append(row);accepted.append(title)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons']
assert accepted
p=ROOT/'cartes/packs/v29-lot113-schemas.json';assert not p.exists()
p.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot113-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'schémas originaux, non photographiques'},ensure_ascii=False,indent=2)+'\n')
