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

start('Algèbre','Une égalité reste vraie si on retire la même quantité des deux côtés.')
for x,eq in [(255,'x + 3 = 7'),(710,'x = 4')]:
 txt(x,160,eq,34,INK,True,'mm');ln((x-145,335),(x+145,335),INK,7)
 d.polygon([(x,337),(x-48,430),(x+48,430)],fill=GOLD);ln((x-105,335),(x-105,290));ln((x+105,335),(x+105,290))
 rect(x-132,245,54,45,BLUE);txt(x-105,268,'x',25,'white',True,'mm')
 if x==255:
  for i in range(3):circle(x-66+i*17,280,8,GREEN)
  for i in range(7):circle(x+55+(i%4)*19,265+(i//4)*17,8,GREEN)
 else:
  for i in range(4):circle(x+77+i*18,278,8,GREEN)
arrow((410,350),(555,350),RED);txt(480,380,'− 3',25,RED,True,'mm')
add('Algèbre','Balance de l’égalité : x + 3 = 7 devient x = 4.')

start('Anticyclone','Au centre : pression atmosphérique plus élevée.')
for r in [85,140,195]:d.ellipse((480-r,346-r,480+r,346+r),outline=BLUE,width=5)
circle(480,346,45,BLUE);txt(480,346,'H',36,'white',True,'mm')
for a in [0,math.pi/2,math.pi,3*math.pi/2]:
 arrow((480+65*math.cos(a),346+65*math.sin(a)),(480+125*math.cos(a),346+125*math.sin(a)),GREEN)
circle(795,210,32,GOLD)
for a in range(8):ln((795+42*math.cos(a*math.pi/4),210+42*math.sin(a*math.pi/4)),(795+57*math.cos(a*math.pi/4),210+57*math.sin(a*math.pi/4)),GOLD,4)
txt(690,285,'Ciel souvent',22);txt(690,313,'dégagé',22)
add('Anticyclone','Isobares simplifiées autour d’un centre de hautes pressions.')

start('Aire marine protégée','Un espace délimité pour préserver les espèces et leurs habitats.')
rect(70,150,820,350,'#9ccde2');d.polygon([(70,150),(310,150),(280,220),(360,290),(280,360),(300,500),(70,500)],fill='#d4c195')
d.rounded_rectangle((380,188,835,465),radius=30,outline=GREEN,width=8)
for x,y in [(470,260),(580,360),(750,250),(700,400)]:fish(x,y)
for x in [430,475,520]:
 ln((x,448),(x-20,400),GREEN,6);ln((x,448),(x+16,392),GREEN,6)
txt(600,214,'Zone protégée',26,INK,True,'mm');txt(94,450,'Littoral',24)
add('Aire marine protégée','Vue schématique d’une zone marine délimitée, avec habitats et poissons.')

start('Expansion de l’Univers','Les distances entre les galaxies augmentent.')
for x,spacing in [(255,48),(700,85)]:
 rect(x-180,180,360,340,'#19324a')
 for a,b in [(-1,-1),(0,0),(1,1),(1,-1),(-1,1),(0,1)]:
  gx=x+a*spacing;gy=350+b*spacing
  ellipse(gx-17,gy-8,34,16,GOLD);circle(gx,gy,5,CREAM)
txt(255,535,'Avant',25,INK,True,'mm');txt(700,535,'Après',25,INK,True,'mm')
arrow((440,350),(515,350),RED)
add("Expansion de l'Univers",'Même ensemble de galaxies ; distances relatives plus grandes après expansion.')

start('Anatomie','Localisation simplifiée de quelques organes humains.')
circle(450,185,42,'#e1c4a4');d.rounded_rectangle((365,228,535,430),radius=45,fill='#ead7bd');ln((380,250),(315,395),'#e1c4a4',32);ln((520,250),(585,395),'#e1c4a4',32);ln((410,410),(395,540),'#e1c4a4',36);ln((490,410),(505,540),'#e1c4a4',36)
ellipse(420,165,60,35,'#9b93c4');ellipse(385,250,57,90,BLUE);ellipse(458,250,57,90,BLUE);circle(455,312,21,RED);ellipse(401,345,82,38,GOLD)
for p,q,t in [((420,180),(245,180),'Cerveau'),((390,290),(225,290),'Poumons'),((470,312),(660,300),'Cœur'),((473,362),(660,400),'Estomac')]:
 ln(p,q,INK,3);txt(q[0]+(8 if q[0]>500 else -8),q[1],t,23,INK,False,'lm' if q[0]>500 else 'rm')
add('Anatomie','Silhouette humaine et emplacement approximatif de quatre organes.')

start('Bras','Le bras, au sens anatomique, est situé entre épaule et coude.')
pts=[(245,200),(435,315),(660,390)]
ln(pts[0],pts[1],'#e1c4a4',65);ln(pts[1],pts[2],'#e1c4a4',48)
for p in pts:circle(*p,22,'#bb9875')
ln(pts[0],pts[1],BLUE,15);ln(pts[1],pts[2],GREEN,12)
for p,t,q in [(pts[0],'Épaule',(165,150)),(pts[1],'Coude',(430,425)),(pts[2],'Poignet',(740,430))]:
 ln(p,q,INK,3);txt(*q,t,23,INK,True,'mm')
txt(340,210,'Bras',26,BLUE,True,'mm');txt(595,300,'Avant-bras',25,GREEN,True,'mm')
add('Bras','Repères anatomiques : épaule, bras, coude, avant-bras et poignet.')

start('Membre inférieur humain','La jambe n’est qu’une partie du membre inférieur.')
for x in [360,530]:
 circle(x,180,25,'#b89b7b');ln((x,185),(x-12,340),'#e0c3a5',66);ln((x-12,340),(x+10,490),'#e0c3a5',48)
 ellipse(x-8,470,95,38,'#e0c3a5');ln((x,185),(x-12,340),BLUE,12);ln((x-12,340),(x+10,490),GREEN,12)
for y,t in [(180,'Hanche'),(250,'Cuisse'),(340,'Genou'),(415,'Jambe'),(485,'Pied')]:
 ln((550,y),(670,y),INK,3);txt(680,y,t,23,INK,True,'lm')
add('Membre inférieur humain','Schéma des segments et articulations, de la hanche au pied.')

start('Arachnide','Quatre paires de pattes : un critère de reconnaissance.')
ellipse(390,190,180,220,'#89654b');ellipse(420,155,120,100,'#a5815d')
for j in range(4):
 sy=235+j*38
 for side in [-1,1]:
  sx=480+side*65;mx=480+side*(170+j*12);ex=480+side*(220+j*5)
  ln((sx,sy),(mx,sy-60+30*j),INK,10);ln((mx,sy-60+30*j),(ex,sy+40+18*j),INK,10)
  circle(ex,sy+40+18*j,12,GOLD)
txt(480,520,'8 pattes = 4 paires',27,INK,True,'mm')
add('Arachnide','Araignée schématique : huit pattes, disposées en quatre paires.')

start('Anthophila','Les abeilles transportent du pollen de fleur en fleur.')
for x,c in [(230,RED),(735,BLUE)]:
 ln((x,385),(x,520),GREEN,12)
 for a in range(6):circle(x+45*math.cos(a*math.pi/3),370+45*math.sin(a*math.pi/3),34,c)
 circle(x,370,29,GOLD)
ellipse(384,220,170,90,GOLD);ellipse(416,174,65,57,'#c7e3ec');ellipse(480,174,65,57,'#c7e3ec')
for x in [422,452,482]:rect(x,235,16,60,INK)
circle(542,253,5,INK);arrow((300,340),(398,270),GREEN);arrow((555,270),(663,340),GREEN)
for x,y in [(393,315),(440,330),(510,325)]:circle(x,y,6,GOLD)
txt(480,420,'Pollen transporté',25,INK,True,'mm')
add('Anthophila','Abeille schématique et transport du pollen entre deux fleurs.')

start('Ansériforme','Canards, oies et cygnes appartiennent au même ordre.')
rect(65,400,830,115,'#afd6e8')
for x,neck,lbl,c in [(215,25,'Canard','#637e62'),(480,65,'Oie','#a29b82'),(745,110,'Cygne','#e9e9df')]:
 ellipse(x-75,335,150,80,c,INK);ln((x+25,350),(x+40,350-neck),c,30);circle(x+40,350-neck,24,c);d.polygon([(x+59,350-neck),(x+92,342-neck),(x+60,365-neck)],fill=GOLD);circle(x+46,344-neck,4,INK);txt(x,465,lbl,25,INK,True,'mm')
add('Ansériforme','Trois silhouettes comparées : canard, oie et cygne.')

start('Falaise côtière','Les vagues érodent progressivement la roche à la base.')
rect(65,365,830,160,'#a4d5e8');d.polygon([(65,160),(460,160),(480,265),(455,355),(355,400),(455,445),(500,525),(65,525)],fill='#ab9274')
for y in [200,245,290,330]:ln((65,y),(430,y),'#816e55',3)
for y in [410,450,490]:arrow((800,y),(485,y),BLUE,5)
txt(165,180,'Roche',26,INK,True);txt(640,350,'Vagues',25,BLUE,True);txt(505,530,'Érosion à la base',23,RED,True)
add('Falaise côtière','Coupe originale du littoral et érosion des roches par les vagues.')

start('Bathyscaphe','Un engin d’exploration des grandes profondeurs.')
rect(65,155,830,380,'#285777')
d.rounded_rectangle((220,230,670,340),radius=55,fill=GOLD,outline=INK,width=4);circle(445,390,58,'#b9d1db');circle(445,390,27,BLUE);rect(250,220,40,28,RED);rect(600,220,40,28,RED)
for x in [255,630]:arrow((x,340),(x,456),CREAM)
txt(445,282,'Flotteur',25,INK,True,'mm');txt(540,405,'Cabine',24,CREAM);txt(445,510,'Descente vers les profondeurs',23,CREAM,True,'mm')
add('Bathyscaphe','Coupe simplifiée : flotteur, cabine résistante et descente sous-marine.')

start('Sextant','Mesurer l’angle entre un astre et l’horizon.')
ln((90,470),(865,470),BLUE,7);txt(720,482,'Horizon',23,BLUE)
circle(250,420,12,INK);ln((250,420),(790,200),GOLD,5);circle(790,200,30,GOLD);ln((250,420),(790,420),INK,3)
d.arc((160,330,340,510),start=338,end=360,fill=RED,width=9);txt(410,360,'Angle mesuré',24,RED,True)
d.arc((140,325,360,545),start=0,end=75,fill=INK,width=10);ln((250,420),(325,498),INK,6);txt(105,520,'Instrument',22)
add('Sextant','Angle de visée entre l’astre et l’horizon, représenté sans prétention de mesure réelle.')

start('Culture du champignon de Paris','Le mycélium colonise le substrat, puis les champignons apparaissent.')
for x,stage in [(110,0),(385,1),(660,2)]:
 rect(x,310,185,115,'#8e6e52');rect(x,310,185,17,'#b19576')
 if stage:
  for z in range(1,8):
   xx=x+20*z;ln((xx,330),(xx-20,381),CREAM,3);ln((xx-20,381),(xx+4,407),CREAM,3)
 if stage==2:
  for xx,yy in [(x+40,285),(x+100,270),(x+147,292)]:
   rect(xx-10,yy,20,40,'#e7d8c0');ellipse(xx-27,yy-20,54,28,'#e0c8a9')
 txt(x+92,469,['Substrat','Mycélium','Champignons'][stage],22,INK,True,'mm')
arrow((305,370),(375,370));arrow((580,370),(650,370))
add('Culture du champignon de Paris','Trois étapes schématiques de la culture : substrat, mycélium, fructification.')

start('Carte graphique','Des données numériques deviennent des images à l’écran.')
box(70,260,180,105,'Données',GREEN);arrow((260,312),(322,312))
rect(340,240,260,145,'#4e8d61',INK)
for xx in [370,470,540]:rect(xx,263,44,45,INK)
circle(468,346,28,BLUE);circle(468,346,17,INK)
for i in range(9):rect(360+i*23,385,15,12,GOLD)
arrow((615,312),(675,312));rect(690,235,190,140,INK);rect(702,248,166,110,'#9ccde2');d.polygon([(702,345),(756,285),(812,345)],fill=GREEN);circle(832,273,16,GOLD);ln((785,375),(785,410),INK,10);ln((742,410),(828,410),INK,10)
txt(470,440,'Carte graphique',25,INK,True,'mm');txt(785,440,'Écran',25,INK,True,'mm')
add('Carte graphique','Chaîne illustrée : données, carte de traitement graphique, écran.')

start('Enceinte audio','Un haut-parleur transforme un signal en vibrations de l’air.')
rect(110,220,210,260,INK);circle(215,350,85,'#9bb2bf');circle(215,350,62,BLUE);circle(215,350,24,INK)
for r in [80,140,200]:d.arc((370-r,350-r,370+r,350+r),-55,55,fill=BLUE,width=6)
arrow((570,350),(730,350),GREEN);txt(720,280,'Ondes',28,INK,True);txt(720,320,'sonores',28,INK,True);txt(210,515,'Haut-parleur',24,INK,True,'mm')
add('Enceinte (audio)','Membrane de haut-parleur et propagation schématique des ondes sonores.')

start('Appareil photo compact','Un objectif intégré à un petit boîtier.')
d.rounded_rectangle((180,210,780,485),radius=40,fill='#52646a',outline=INK,width=5);rect(235,170,100,55,'#52646a');rect(595,238,110,60,'#d9e8e8');circle(480,345,125,INK);circle(480,345,92,'#a5b5bf');circle(480,345,70,BLUE);circle(455,320,18,CREAM)
ln((565,350),(800,350),INK,3);txt(840,350,'Objectif',21,INK,True,'mm')
txt(480,535,'Boîtier compact',26,INK,True,'mm')
add('Appareil photo compact','Schéma original du boîtier compact et de son objectif intégré.')

start('Palmes, masque et tuba','Trois éléments pour l’observation sous-marine.')
for x in [150,245]:
 rect(x,200,55,85,BLUE);d.polygon([(x,272),(x-45,420),(x+90,420),(x+55,272)],fill=BLUE,outline=INK)
txt(215,470,'Palmes',25,INK,True,'mm')
d.rounded_rectangle((390,260,610,350),radius=38,fill=BLUE);ellipse(405,270,85,65,'#d3eff8');ellipse(512,270,85,65,'#d3eff8');txt(500,470,'Masque',25,INK,True,'mm')
ln((745,185),(745,370),GREEN,30);ln((745,370),(820,370),GREEN,30);rect(730,165,30,40,RED)
txt(765,470,'Tuba',25,INK,True,'mm')
add('Palmes, masque et tuba','Représentation distincte des trois objets, sans instruction de plongée.')

start('Bac à sable','Le sable permet de modeler des constructions provisoires.')
d.polygon([(110,245),(730,245),(850,420),(230,420)],fill='#b58355',outline=INK);d.polygon([(145,260),(700,260),(792,393),(252,393)],fill='#e8cc8d')
for x,y in [(350,345),(470,300),(600,345)]:
 rect(x,y-45,60,45,'#c59f63');rect(x-5,y-55,70,12,'#c59f63')
ellipse(650,285,70,48,RED);rect(665,300,45,60,RED)
ln((205,230),(310,330),BLUE,12);d.polygon([(300,314),(330,344),(293,370),(270,342)],fill=BLUE)
txt(480,480,'Sable, seau, pelle, châteaux',26,INK,True,'mm')
add('Bac à sable','Vue en perspective d’un bac, avec sable, constructions, pelle et seau.')

start('Mouvement perpétuel','Un système réel perd de l’énergie utile : le mouvement finit par ralentir.')
circle(272,340,120,'#dde4e3');circle(272,340,35,INK)
for a in range(6):ln((272,340),(272+95*math.cos(a*math.pi/3),340+95*math.sin(a*math.pi/3)),BLUE,10)
d.arc((125,193,419,487),0,290,fill=GREEN,width=10)
for y in [260,340,420]:arrow((425,y),(620,y),RED)
box(645,260,200,140,'Pertes',RED);txt(480,510,'Exemple : frottements et chaleur',24,INK,True,'mm')
add('Mouvement perpétuel','Roue schématique perdant de l’énergie utile par des frottements.')

start('Microbe pathogène','Des microorganismes différents peuvent être à l’origine d’une maladie.')
for x,t in [(215,'Bactérie'),(480,'Virus'),(745,'Champignon')]:
 circle(x,320,111,'#e6eeea')
 if x==215:
  d.rounded_rectangle((x-60,295,x+60,345),radius=25,fill=GREEN)
  for j in range(6):ln((x-50+j*18,300),(x-65+j*18,270),GREEN,4)
 elif x==480:
  circle(x,320,42,RED)
  for a in range(12):ln((x+42*math.cos(a*math.pi/6),320+42*math.sin(a*math.pi/6)),(x+70*math.cos(a*math.pi/6),320+70*math.sin(a*math.pi/6)),RED,5)
 else:
  for a,b in [(-30,-20),(25,12),(-20,38)]: ellipse(x+a-25,320+b-25,50,50,GOLD,INK)
 txt(x,475,t,24,INK,True,'mm')
add('Microbe pathogène','Formes schématiques non à l’échelle de bactéries, virus et champignons.')

start('Référendum','Les citoyens répondent directement à une question par un vote.')
for x in [130,205,280]:person(x,270)
arrow((325,320),(410,320))
rect(425,300,135,125,BLUE);rect(445,300,95,8,INK);rect(460,240,65,72,CREAM,INK);txt(492,270,'?',28,INK,True,'mm')
arrow((570,320),(640,252),GREEN);arrow((570,320),(640,388),RED)
box(655,200,170,100,'OUI',GREEN);box(655,338,170,100,'NON',RED)
add('Référendum','Citoyens, urne et choix entre oui et non.')

start('Démocratie parlementaire','Les citoyens élisent des représentants qui siègent au Parlement.')
for x in [125,205,285]:person(x,280)
arrow((335,310),(420,310))
for r in [60,100,140]:
 for j in range(7):
  a=math.pi+(j+1)*math.pi/8;circle(650+r*math.cos(a),420+r*math.sin(a),12,BLUE)
rect(600,420,100,38,GREEN)
txt(205,450,'Citoyens',24,INK,True,'mm');txt(650,485,'Parlement élu',24,INK,True,'mm')
add('Démocratie parlementaire','Représentation des citoyens et des sièges d’une assemblée élue.')

start('Wiki','Des contributeurs rédigent et améliorent une page commune.')
for x,y in [(150,220),(150,390),(360,180)]:
 person(x,y,GREEN);arrow((x+35,y),(520,300),BLUE)
d.rounded_rectangle((540,190,815,470),radius=12,fill='white',outline=INK,width=4)
for y in range(250,420,30):ln((570,y),(785,y),'#91a7a5',4)
rect(565,209,120,24,BLUE);txt(625,221,'Article',17,'white',True,'mm')
txt(680,510,'Page partagée',26,INK,True,'mm')
add('Wiki','Contributeurs multiples et article modifiable en commun.')

start('Convention des droits de l’enfant','Un traité international adopté en 1989.')
person(480,310,GOLD);circle(480,310,145,'#ebeadc');person(480,290,GOLD)
book(120,225,BLUE);txt(195,350,'Éducation',23,INK,True,'mm')
rect(680,240,110,80,RED);rect(725,248,20,64,CREAM);rect(703,270,64,20,CREAM);txt(735,350,'Santé',23,INK,True,'mm')
d.polygon([(425,435),(535,435),(520,500),(480,535),(440,500)],fill=GREEN)
txt(480,460,'Protection',15,'white',True,'mm')
add("Convention internationale des droits de l'enfant",'Enfant au centre de droits illustrés : éducation, santé et protection.')

start('Tonnage','Un repère de la capacité intérieure d’un navire de commerce.')
d.polygon([(90,265),(870,265),(770,430),(175,430)],fill='#658196',outline=INK)
for i in range(6):rect(190+i*95,287,90,95,'#d8b15c',INK)
rect(680,193,100,72,CREAM,INK);rect(700,170,60,23,RED)
for i in range(6):txt(235+i*95,335,'▦',23,INK,True,'mm')
ln((175,455),(770,455),GREEN,5);txt(480,486,'Volume intérieur',26,INK,True,'mm')
add('Tonnage','Coupe de principe d’un navire montrant ses espaces intérieurs, sans valeur chiffrée.')

def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 t=re.sub(r'^(?:le|la|les|l) ','',t);return re.sub(r'[^a-z0-9]+','-',t).strip('-')
if '--preview' in sys.argv:
 out=Path('preview110');out.mkdir(exist_ok=True)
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
 row=dict(fichier=f,titre=title,type='schema',source='https://fr.vikidia.org/',licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=caption+' — Schéma pédagogique original, non photographique, d’après la fiche Vikidia « '+title+' » intégrée à l’application (https://fr.vikidia.org/), CC BY-SA 3.0.',sha256=sha,pack='v29-lot110-schemas.json')
 idx['images'].append(row);accepted.append(title)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons']
assert accepted
p=ROOT/'cartes/packs/v29-lot110-schemas.json';assert not p.exists()
p.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot110-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'schémas originaux, non photographiques'},ensure_ascii=False,indent=2)+'\n')
