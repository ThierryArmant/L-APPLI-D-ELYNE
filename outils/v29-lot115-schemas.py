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
 n=32
 while ImageFont.truetype(BOLD,n).getlength(title)>860:n-=1
 txt(48,42,title,n,INK,True)
 n=19
 while ImageFont.truetype(FONT,n).getlength(sub)>860:n-=1
 txt(48,90,sub,n)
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

def label(x,y,t,n=23,c=INK):txt(x,y,t,n,c,True,'mm')
def stick(x,y,c=BLUE,a=0):
 circle(x,y-48,17,c);ln((x,y-27),(x,y+40),c,11)
 ln((x,y-12),(x-34,y+10),c,9);ln((x,y-12),(x+34,y-5),c,9)
 ln((x,y+40),(x-32,y+90),c,10);ln((x,y+40),(x+32,y+90),c,10)
def court(x,y,w,h):
 rect(x,y,w,h,'#90b89c',CREAM,4);ln((x+w/2,y),(x+w/2,y+h),CREAM,4)
def ball(x,y,r=17,c=GOLD):
 circle(x,y,r,c);d.ellipse((x-r,y-r,x+r,y+r),outline=INK,width=2)
def sign(x,y,t,c=GREEN):
 circle(x,y,45,c);label(x,y,t,35,CREAM)
def branch(x,y,dx,dy):
 arrow((x,y),(x+dx,y+dy),GREEN)
def foldedbook(x,y):
 book(x,y,BLUE)
 for j in range(3):ln((x+15,y+35+j*15),(x+62,y+44+j*15),CREAM,3);ln((x+88,y+44+j*15),(x+137,y+35+j*15),CREAM,3)

start('Athlétisme','Courir, sauter et lancer : trois familles de disciplines.')
for i in range(4):ln((80,420+i*25),(310,420+i*25),'#b77653',5)
stick(180,300,BLUE);arrow((220,330),(300,330),RED)
rect(390,432,185,28,'#c7ae70',INK);stick(470,280,GREEN);ln((450,370),(410,390),GREEN,9)
stick(760,300,RED);ball(820,249,13);arrow((777,280),(850,210),RED,3)
for x,t in [(190,'Course'),(480,'Saut'),(765,'Lancer')]:label(x,525,t,24)
add('Athlétisme','Trois familles de gestes sportifs : course, saut et lancer.')

start('Badminton','Le volant est renvoyé au-dessus du filet avec une raquette.')
court(95,180,770,320)
for y in range(185,500,24):ln((480,y),(480,y+12),INK,3)
for x,c in [(230,BLUE),(730,RED)]:stick(x,265,c)
for x in [285,675]:
 ln((x-25,288),(x+10,248),INK,6);d.ellipse((x-5,203,x+45,253),outline=INK,width=5)
 for j in range(5):ln((x+3+j*8,214),(x+3+j*8,241),INK,1)
d.polygon([(469,250),(439,217),(470,201)],fill=CREAM,outline=INK);ball(470,250,8)
label(480,535,'Volant • filet • raquettes',25)
add('Badminton','Terrain schématique de badminton avec deux joueurs, raquettes, volant et filet.')

start('Volley-ball','Deux équipes se renvoient un ballon au-dessus d’un filet.')
court(95,180,770,320)
for x in [350,610]:ln((x,180),(x,500),CREAM,3)
for y in range(180,500,24):ln((480,y),(480,y+13),INK,3)
for x,y,c in [(180,230,BLUE),(180,340,BLUE),(180,450,BLUE),(380,230,BLUE),(380,340,BLUE),(380,450,BLUE),(580,230,RED),(580,340,RED),(580,450,RED),(780,230,RED),(780,340,RED),(780,450,RED)]:circle(x,y,18,c)
ball(425,280);arrow((440,270),(535,245),RED)
label(480,535,'Vue de dessus — positions indicatives',23)
add('Volley-ball','Vue schématique d’un terrain et du renvoi du ballon, six joueurs de chaque côté, positions indicatives.')

start('Bobsleigh','Un équipage descend une piste glacée dans un engin profilé.')
d.rounded_rectangle((110,185,850,480),radius=110,fill='#dceef2',outline='#9ebdcc',width=22)
d.rounded_rectangle((260,290,660,390),radius=48,fill=RED,outline=INK,width=5)
for x in [355,435]:circle(x,310,25,INK);circle(x,303,18,CREAM)
ln((300,405),(580,405),INK,9);ln((300,420),(580,420),INK,8)
arrow((665,340),(780,340),BLUE);label(480,530,'Patins • coque • piste',24)
add('Bobsleigh','Vue stylisée d’un bobsleigh à deux personnes, coque et patins sur une piste glacée.')

start('Saut de valse','En patinage artistique, le saut de valse comporte un demi-tour en l’air.')
rect(85,165,790,340,'#d9eaf1')
for x in [245,480,715]:stick(x,320,BLUE)
for x in [245,715]:ln((x-45,420),(x+45,420),INK,6)
ln((450,420),(510,420),'#94b0bc',3);d.arc((415,190,545,280),15,305,fill=RED,width=5)
arrow((340,350),(400,300),RED);arrow((560,300),(620,350),RED)
for x,t in [(245,'Appel'),(480,'Demi-tour'),(715,'Réception')]:label(x,480,t,22)
add('Saut de valse','Trois temps schématiques d’un saut de valse en patinage ; ni consigne technique ni entraînement.')

start('Guitare basse','L’instrument comporte généralement quatre cordes graves.')
d.ellipse((120,255,360,485),fill='#b77f49',outline=INK,width=5);d.ellipse((220,215,455,405),fill='#b77f49',outline=INK,width=5)
rect(320,309,400,63,'#7b573c',INK);rect(710,291,105,98,'#a47647',INK)
for i in range(12):ln((340+i*30,310),(340+i*30,370),GOLD,3)
for i in range(4):
 y=322+i*12;ln((190,y),(795,y),'#e1dccd',3);circle(795,y,5,INK)
rect(245,304,58,77,INK);label(255,510,'Corps',23);label(530,420,'Manche',23);label(765,420,'Mécaniques',20)
add('Guitare basse','Basse électrique originale stylisée, avec quatre cordes, corps, manche et mécaniques.')

start('Graffiti','Une inscription ou un dessin porté sur une surface.')
for j in range(5):
 for i in range(8):
  x=80+i*100+(j%2)*35;y=175+j*60
  if x+90<900:rect(x,y,90,53,'#d2b899','#b49c83',2)
for i,(c,t) in enumerate([(BLUE,'A'),(GREEN,'R'),(RED,'T')]):txt(240+i*150,215,t,160,c,True)
label(480,530,'Exemple original sur un mur fictif',22)
add('Graffiti','Mot ART dessiné en lettres originales sur un mur fictif, sans reproduction d’œuvre existante.')

start('Installation','Une œuvre peut organiser des objets et l’espace autour du spectateur.')
d.polygon([(105,190),(855,190),(810,500),(160,500)],fill='#e8dfd1',outline=INK,width=3)
for x,y,c in [(260,330,RED),(490,400,BLUE),(690,290,GREEN)]:
 d.polygon([(x-65,y),(x,y-28),(x+65,y),(x,y+28)],fill=c,outline=INK);rect(x-25,y-125,50,95,c,INK)
stick(400,295,INK);d.ellipse((235,205,745,480),outline=GOLD,width=5)
label(480,535,'Objets • espace • spectateur',24)
add('Installation','Scène d’exposition fictive illustrant la relation entre objets, espace et spectateur.')

start('Bibliothécaire','Le bibliothécaire organise les collections et accompagne les lecteurs.')
for y in [190,280,370]:
 rect(100,y,390,75,'#ad805a',INK)
 for i in range(12):rect(110+i*30,y+6,23,60,[BLUE,GREEN,RED,GOLD][i%4])
stick(670,285,BLUE);foldedbook(735,360);rect(555,425,330,30,'#ae805e',INK)
label(290,505,'Collections',24);label(720,505,'Accueil et conseil',24)
add('Bibliothécaire','Rayonnages et accueil d’un lecteur en bibliothèque, scène originale.')

start('Professeur documentaliste','Au CDI, il accompagne la recherche et l’éducation à l’information.')
monitor(115,210,270,170);forbidden=False
for y in [235,270,305]:ln((145,y),(345,y),BLUE,5)
foldedbook(435,275);stick(745,260,GREEN)
arrow((390,330),(425,330));arrow((605,330),(700,330))
label(250,475,'Recherche',24);label(510,475,'Sources',24);label(745,475,'Accompagnement',20)
add('Professeur documentaliste','Recherche d’information, consultation de sources et accompagnement au CDI.')

start('Brevet informatique et internet','Le B2i portait sur des compétences liées aux usages numériques.')
monitor(100,190,350,240);doc(580,170,235,285,'Compétences')
for y in [245,295,345]:label(610,y,'✓',26,GREEN)
label(275,510,'Utiliser les outils',24);label(700,510,'Valider des compétences',23)
add('Brevet informatique et internet','Ordinateur et document fictif de validation des compétences numériques, sans fac-similé officiel.')

start('Certificat d’études de base','En Belgique francophone, le CEB atteste des acquis de base.')
foldedbook(120,250);doc(375,175,210,290,'CEB');circle(480,410,40,GOLD);label(480,410,'✓',33,INK)
stick(760,270,GREEN);arrow((295,340),(360,340));arrow((600,340),(700,340))
label(480,530,'Études de base — certificat stylisé',23)
add("Certificat d'études de base",'Certificat fictif et livres ; représentation de la validation des acquis de base en Belgique francophone.')

start('Système éducatif au Royaume-Uni','Les systèmes scolaires diffèrent selon les nations du Royaume-Uni.')
for x,y,t,c in [(95,180,'Angleterre',BLUE),(520,180,'Écosse',GREEN),(95,350,'Pays de Galles',RED),(520,350,'Irlande du Nord',BLUE)]:
 building(x+25,y+35,130,70,'',c);label(x+245,y+65,t,22)
label(480,535,'Quatre nations, des organisations propres.',22)
add('Système éducatif au Royaume-Uni','Quatre nations du Royaume-Uni et leurs organisations scolaires distinctes, sans niveaux ni âges simplifiés.')

start('École et éducation dans la Rome antique','Tablettes de cire, stylets et rouleaux étaient des supports d’écriture.')
d.rounded_rectangle((130,200,440,440),radius=24,fill='#a57b50',outline=INK,width=5)
rect(155,225,260,189,'#493f35');ln((180,265),(360,265),GOLD,3);ln((180,310),(290,310),GOLD,3)
ln((410,330),(535,180),'#a67a45',15)
rect(620,220,200,230,'#e1c999',INK);ln((610,220),(830,220),'#af8756',17);ln((610,450),(830,450),'#af8756',17)
label(285,500,'Tablette de cire',23);label(720,500,'Rouleau',23)
add('École et éducation dans la Rome antique','Supports antiques d’écriture stylisés : tablette de cire, stylet et rouleau.')

start('Écriture romaine','Les capitales latines apparaissent notamment dans les inscriptions.')
rect(105,200,750,250,'#c5bca8',INK)
for s,y in [('SENATVS',255),('POPVLVSQVE',332),('ROMANVS',405)]:label(480,y,s,45,INK)
label(480,500,'Exemple de lettres capitales, non une inscription originale.',19)
add('Écriture romaine','Composition originale en capitales latines illustrant la graphie V dans les inscriptions romaines.')

start('Monnaie grecque antique','Les cités grecques émettaient des monnaies aux motifs variés.')
for x in [290,670]:circle(x,325,145,'#bfc9c8');d.ellipse((x-130,195,x+130,455),outline='#86928e',width=5)
# motifs génériques : chouette et rameau, sans copie de pièce particulière
ellipse(220,252,140,130,'#899898');circle(260,295,24,CREAM);circle(320,295,24,CREAM);circle(260,295,9,INK);circle(320,295,9,INK);d.polygon([(290,315),(278,337),(302,337)],fill=INK)
ln((620,405),(710,240),INK,6)
for i in range(4):ellipse(620+i*17,350-i*30,38,21,'#829691');ellipse(656+i*17,365-i*30,38,21,'#829691')
label(290,515,'Avers stylisé',23);label(670,515,'Revers stylisé',23)
add('Monnaie grecque antique','Deux motifs monétaires stylisés (chouette et rameau), non reproduction d’une monnaie identifiée.')

start('Barbe postiche égyptienne','Une barbe cérémonielle est associée à certaines représentations royales.')
circle(440,260,105,'#cfad79');d.polygon([(322,180),(558,180),(590,315),(290,315)],fill=BLUE)
ellipse(365,195,150,185,'#d7b485');ln((397,264),(420,268),INK,4);ln((460,268),(483,264),INK,4)
d.polygon([(418,365),(465,365),(460,475),(427,475)],fill='#a27b45',outline=INK)
for y in range(383,470,14):ln((429,y),(458,y),INK,2)
arrow((780,415),(470,415),RED);label(745,380,'Barbe postiche',24)
add('Barbe postiche égyptienne','Portrait royal stylisé mettant en évidence la barbe cérémonielle, sans identification d’un souverain.')

start('Écuyer (chevalerie)','L’écuyer était au service d’un chevalier et pouvait se former à la chevalerie.')
stick(250,255,BLUE);stick(680,270,GREEN)
d.polygon([(390,220),(510,220),(510,335),(450,410),(390,335)],fill=GOLD,outline=INK)
ln((465,230),(465,370),INK,5);ln((410,290),(495,290),INK,5)
arrow((600,330),(525,330),RED);label(250,505,'Chevalier',23);label(680,505,'Écuyer',23)
add('Écuyer (chevalerie)','Un écuyer et un chevalier, avec un bouclier stylisé illustrant le service et la formation.')

start('Sabot (chaussure)','Un sabot est traditionnellement une chaussure rigide, souvent en bois.')
d.polygon([(165,380),(200,300),(355,280),(435,335),(445,405),(400,452),(180,452)],fill='#b7824e',outline=INK)
d.ellipse((250,280,390,335),fill='#49372b',outline=INK,width=3)
for y in [400,423]:ln((200,y),(417,y), '#8b5a35',3)
d.polygon([(535,380),(570,300),(725,280),(805,335),(815,405),(770,452),(550,452)],fill='#c18d58',outline=INK)
d.ellipse((620,280,760,335),fill='#49372b',outline=INK,width=3)
label(480,520,'Paire de sabots en bois, vue stylisée',24)
add('Sabot (chaussure)','Deux chaussures en bois représentées avec semelle et ouverture du pied.')

start('Pierre polie du Néolithique','Le polissage façonne et lisse certains outils de pierre.')
d.polygon([(120,345),(225,200),(338,255),(350,415),(185,450)],fill='#a19d92',outline=INK)
d.polygon([(590,330),(650,220),(790,220),(830,355),(740,435)],fill='#9ea9a6',outline=INK)
ln((650,240),(696,414),CREAM,6);ln((672,240),(714,406),CREAM,3)
arrow((370,330),(565,330),GREEN);label(235,505,'Pierre taillée',24);label(715,505,'Pierre polie',24)
add('Pierre polie du Néolithique','Comparaison stylisée entre pierre taillée et outil en pierre polie.')

start('Douve','Un fossé entoure certains châteaux ou fortifications.')
rect(95,165,770,340,'#9abd9a',INK)
rect(180,205,600,260,'#90c8df',INK)
rect(270,260,420,150,'#d0c3a6',INK)
for x in [270,635]:
 for y in [260,355]:rect(x,y,55,55,'#8e8d82',INK)
rect(450,410,60,55,'#b38353',INK)
arrow((780,220),(715,220),RED);label(805,192,'Fossé',20);label(480,330,'Fortification',27)
label(480,535,'Vue de dessus — douve remplie d’eau dans cet exemple.',22)
add('Douve','Vue de dessus d’une enceinte entourée d’un fossé en eau et franchie par un pont.')

start('Môle','Un ouvrage maritime protège ou délimite un bassin portuaire.')
rect(85,170,790,330,'#acd7e5');d.polygon([(85,170),(300,170),(300,500),(85,500)],fill='#d3c3a6',outline=INK)
rect(300,205,430,45,'#9b9c92',INK);rect(685,250,45,180,'#9b9c92',INK)
for j in range(4):d.arc((770,245+j*47,850,280+j*47),5,170,fill=BLUE,width=4)
for x,y in [(410,330),(540,390)]:d.polygon([(x-35,y),(x+35,y),(x+20,y+35),(x-20,y+35)],fill=CREAM,outline=INK)
label(510,185,'Môle',24);label(490,470,'Bassin protégé',24)
add('Môle','Vue de dessus d’un ouvrage maritime protégeant un bassin des vagues.')

start('Pilotage (aéronautique)','Le pilote commande les mouvements de l’avion autour de trois axes.')
d.polygon([(480,180),(510,280),(775,375),(775,400),(510,352),(510,460),(570,495),(570,515),(480,488),(390,515),(390,495),(450,460),(450,352),(185,400),(185,375),(450,280)],fill='#9bc3d4',outline=INK)
arrow((480,500),(480,160),RED,4);arrow((175,335),(785,335),GREEN,4);circle(480,335,15,GOLD);label(480,335,'•',24)
label(625,200,'Axe longitudinal',21,RED);label(760,305,'Axe transversal',19,GREEN);label(480,545,'Axe vertical : perpendiculaire au dessin',20)
add('Pilotage (aéronautique)','Trois axes de déplacement angulaire de l’avion, vue de dessus, sans consigne de pilotage.')

start('Mars Express','La sonde européenne étudie Mars depuis son orbite.')
circle(660,320,160,'#bd7051')
for a in [0,1.3,2.1,3.8,4.7]:circle(660+100*math.cos(a),320+90*math.sin(a),20,'#a75d44')
d.ellipse((150,190,850,460),outline=BLUE,width=3)
rect(230,260,95,85,'#d9c9a0',INK)
for x in [95,325]:
 rect(x,275,130,55,BLUE,INK)
 for n in range(4):ln((x+25+n*25,275),(x+25+n*25,330),CREAM,2)
line=(277,255);ln(line,(277,218),INK,6);d.arc((235,170,320,230),0,180,fill=INK,width=5)
label(280,410,'Sonde stylisée',23);label(660,510,'Mars',26)
add('Mars Express','Représentation de principe d’une sonde orbitant autour de Mars ; non plan technique de la sonde.')

start('Télescope spatial James-Webb','Un grand miroir segmenté collecte la lumière infrarouge.')
def hexagon(x,y,r):return [(x+r*math.cos(math.pi/3*k),y+r*math.sin(math.pi/3*k)) for k in range(6)]
# 18 segments, disposition hexagonale, centre libre
for q in range(-2,3):
 for r in range(-2,3):
  if max(abs(q),abs(r),abs(q+r))<=2 and (q,r)!=(0,0):
   x=480+q*52;y=275+(r+q/2)*60
   d.polygon(hexagon(x,y,35),fill=GOLD,outline='#b29748')
for y in [440,458,476,494,512]:d.polygon([(250,y),(710,y),(790,y+15),(170,y+15)],fill='#c3ced1',outline=INK)
label(785,235,'Miroir',23);arrow((755,265),(655,265),RED)
label(480,550,'Pare-soleil à cinq couches (stylisé)',20)
add('Télescope spatial James-Webb','Miroir de 18 segments hexagonaux et pare-soleil multicouche représentés schématiquement.')

start('Mission Radeau des Cimes','Une plate-forme permet d’observer la canopée tropicale.')
for x in [150,340,520,700,830]:
 ln((x,510),(x,330),'#8f694c',16)
 for dx,dy in [(-55,0),(55,-10),(0,-55)]:circle(x+dx,330+dy,65,GREEN)
d.polygon([(240,260),(715,260),(755,320),(200,320)],fill='#d3b573',outline=INK)
for x in range(250,730,75):ln((x,260),(x-25,320),INK,3)
stick(470,190,BLUE);label(480,540,'Plate-forme stylisée au-dessus des cimes',24)
add('Mission Radeau des Cimes','Plate-forme d’observation stylisée au-dessus de la canopée, non reproduction d’un appareil précis.')

start('Fossile vivant','Expression désignant des lignées actuelles ressemblant à des formes anciennes.')
rect(90,180,350,300,'#ceba9b',INK);rect(520,180,350,300,'#accfdc',INK)
for x,y,c in [(265,330,'#a48b6a'),(695,330,BLUE)]:
 ellipse(x-85,y-37,170,74,c,INK);d.polygon([(x-85,y),(x-130,y-45),(x-130,y+45)],fill=c,outline=INK)
 for dx,dy in [(-25,-40),(15,40),(30,-32)]:d.polygon([(x+dx,y),(x+dx-20,y+dy),(x+dx+20,y+dy)],fill=c,outline=INK)
 circle(x+58,y-7,5,INK)
label(265,505,'Forme fossile',22);label(695,505,'Forme actuelle',22)
label(480,550,'Ressemblance ≠ absence d’évolution',21,RED)
add('Fossile vivant','Comparaison de deux formes de poissons fictives pour illustrer la ressemblance sans nier l’évolution.')

start('Solanacées','La tomate, la pomme de terre et l’aubergine appartiennent à cette famille.')
for x in [200,480,760]:
 ln((x,415),(x,200),GREEN,9)
 for y in [235,285,335]:ellipse(x-55,y,55,23,GREEN);ellipse(x,y-10,55,23,GREEN)
for x,y in [(165,345),(220,310),(215,385)]:circle(x,y,28,RED)
ln((393,415),(566,415),'#9f8057',4)
for x,y in [(445,450),(515,455),(480,485)]:ellipse(x-28,y-20,56,40,'#b8996a',INK)
ellipse(730,315,65,112,'#70558c',INK)
for x,t in [(200,'Tomate'),(480,'Pomme de terre'),(760,'Aubergine')]:label(x,535,t,22)
add('Solanacées','Trois plantes cultivées de la famille des solanacées, représentations simplifiées.')

start('Corossol','Le fruit du corossolier a une peau verte munie de petites pointes souples.')
d.ellipse((300,180,660,500),fill='#79a366',outline=INK,width=5)
for y in range(218,475,36):
 for x in range(340,641,36):
  if ((x-480)/165)**2+((y-340)/150)**2<.94:d.polygon([(x,y),(x-8,y+13),(x+8,y+13)],fill='#4e8154')
ln((480,180),(460,145),GREEN,13);ellipse(465,135,90,40,GREEN,INK)
label(480,540,'Fruit entier — représentation botanique stylisée',22)
add('Corossol','Représentation stylisée du fruit vert et de ses petites pointes.')

start('Sargasse','Les sargasses sont des algues brunes, dont certaines flottent en pleine mer.')
rect(80,165,800,345,'#b6dce7')
for x in [220,480,730]:
 ln((x,470),(x-20,230),'#896934',8)
 for i in range(5):
  y=255+i*40;side=1 if i%2 else -1
  ln((x-15,y),(x+side*65,y-22),'#896934',6)
  ellipse(x+side*65-30,y-35,65,16,'#a79446',INK)
  circle(x+side*35,y-30,11,'#bba65b')
arrow((840,200),(750,255),RED);label(770,182,'Flotteurs',22)
label(480,540,'Algues brunes — forme schématique',24)
add('Sargasse','Ramifications et flotteurs de sargasses stylisés ; dessin non spécifique à une espèce.')

start('Rugissement','Un rugissement est un cri puissant émis par certains animaux.')
circle(275,330,145,'#aa7b45');ellipse(195,230,185,175,'#d6a559',INK)
for x in [225,330]:circle(x,240,26,'#d6a559');circle(x,300,9,INK)
ellipse(246,332,105,65,'#684a39',INK);d.polygon([(255,338),(270,362),(285,338)],fill=CREAM)
for r in [75,125,175,225]:d.arc((350-r,355-r,350+r,355+r),-48,48,fill=BLUE,width=6)
label(715,350,'Onde sonore',27);label(480,535,'Exemple : le lion',24)
add('Rugissement','Lion stylisé émettant une onde sonore, représentation qualitative du cri.')

def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 t=re.sub(r'^(?:le|la|les|l) ','',t);return re.sub(r'[^a-z0-9]+','-',t).strip('-')
if '--preview' in sys.argv:
 out=Path('preview115');out.mkdir(exist_ok=True)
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
 row=dict(fichier=f,titre=title,type='schema',source='https://fr.vikidia.org/wiki/'+__import__('urllib.parse',fromlist=['quote']).quote(title.replace(' ','_')),licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=caption+' — Schéma pédagogique original, non photographique, d’après la fiche Vikidia « '+title+' » intégrée à l’application (https://fr.vikidia.org/), CC BY-SA 3.0.',sha256=sha,pack='v29-lot115-schemas.json')
 idx['images'].append(row);accepted.append(title)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons']
assert accepted
p=ROOT/'cartes/packs/v29-lot115-schemas.json';assert not p.exists()
p.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot115-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'schémas originaux, non photographiques'},ensure_ascii=False,indent=2)+'\n')
