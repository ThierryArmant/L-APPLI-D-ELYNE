from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math,unicodedata,re,json,hashlib
D=Path('cartes-candidats-lot49');D.mkdir(exist_ok=True)
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False):return ImageFont.truetype(BOLD if b else FONT,n)
navy='#18314b';teal='#087d83';blue='#376a9e';sand='#f8f2e7';red='#b54c3f';gold='#c48326';white='#fffefa'
records=[]
def slug(t):return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode()).strip('-')
def start(t,sub):
 global im,d
 im=Image.new('RGB',(960,600),sand);d=ImageDraw.Draw(im);d.rectangle((0,0,960,104),fill=navy)
 d.text((34,20),t,font=font(34,True),fill=white);d.text((36,68),sub,font=font(20),fill='#c9e6e5')
def center(x,y,t,n=23,b=False,c=navy):d.text((x,y),t,font=font(n,b),fill=c,anchor='mm')
def arrow(x1,y1,x2,y2,c=teal):
 d.line((x1,y1,x2,y2),fill=c,width=6);a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-19*math.cos(a-.52),y2-19*math.sin(a-.52)),(x2-19*math.cos(a+.52),y2-19*math.sin(a+.52))],fill=c)
def box(x,y,w,h,top,lines,c=teal):
 d.rounded_rectangle((x,y,x+w,y+h),radius=18,fill=white,outline=c,width=3)
 center(x+w/2,y+30,top,24,True,c)
 for j,line in enumerate(lines):center(x+w/2,y+72+30*j,line,19)
def foot(t):
 d.rectangle((0,520,960,600),fill='#dceae8');center(480,557,t,21,True)
def save(t):
 f='v-'+slug(t)+'.webp';p=D/f;im.save(p,'WEBP',quality=84);records.append({'fichier':f,'titre':t,'type':'schema','licence':'CC0','auteur':'Projet Album d’Élyne — schéma pédagogique original','credit':'Schéma pédagogique original, CC0 https://creativecommons.org/publicdomain/zero/1.0/ ; exemple simplifié, pas une photographie.','sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def flow(t,sub,boxes,footer):
 start(t,sub);n=len(boxes);w=250 if n==3 else 380;gap=(900-w*n)/(n-1);x=30
 for i,(a,b) in enumerate(boxes):
  box(x,202,w,205,a,b,[teal,blue,gold][i%3])
  if i<n-1:arrow(x+w+7,304,x+w+gap-7,304)
  x+=w+gap
 foot(footer);save(t)
def mol(t,sub,atoms,links,footer):
 start(t,sub);pos=[(480+(j-(len(atoms)-1)/2)*160,302) for j in range(len(atoms))]
 for a,b,n in links:
  x,y=pos[a];xx,yy=pos[b]
  for k in range(n):d.line((x,y+12*(k-(n-1)/2),xx,yy+12*(k-(n-1)/2)),fill=navy,width=5)
 for j,(s,c) in enumerate(atoms):
  x,y=pos[j];d.ellipse((x-48,y-48,x+48,y+48),fill=c,outline=navy,width=3);center(x,y,s,32,True,white)
 foot(footer);save(t)
mol('Acétylène','Une molécule : deux carbones, deux hydrogènes',[('H',blue),('C',navy),('C',navy),('H',blue)],[(0,1,1),(1,2,3),(2,3,1)],'C₂H₂ : une liaison triple entre les deux carbones.')
mol('Monoxyde de carbone','Un gaz incolore, à ne pas confondre avec le CO₂',[('C',navy),('O',red)],[(0,1,3)],'CO : un atome de carbone et un atome d’oxygène.')
start('Accumulateur électrique','Stocke de l’énergie et peut être rechargé')
for y,lab,c in [(160,'CHARGE',teal),(340,'DÉCHARGE',blue)]:
 box(65,y,250,130,'Chargeur' if y==160 else 'Accumulateur',['Énergie électrique' if y==160 else 'Énergie stockée'],c)
 arrow(335,y+65,605,y+65,c)
 box(630,y,265,130,'Accumulateur' if y==160 else 'Appareil',['Énergie stockée' if y==160 else 'Énergie utilisée'],c)
 center(480,y+35,lab,22,True,c)
foot('Contrairement à une pile non rechargeable, il peut être rechargé.');save('Accumulateur électrique')
start('Particule élémentaire','Deux exemples selon le modèle standard')
for x,s,c in [(270,'Électron',blue),(690,'Quark',teal)]:
 d.ellipse((x-64,218,x+64,346),fill=c);center(x,282,'e⁻' if s=='Électron' else 'q',40,True,white);center(x,385,s,27,True)
foot('Aucune structure interne mise en évidence à ce jour.');save('Particule élémentaire')
start('Guanine','Une des quatre bases de l’ADN')
for x,s,c in [(300,'G',teal),(660,'C',gold)]:
 d.rounded_rectangle((x-120,190,x+120,390),radius=28,fill=c);center(x,265,s,74,True,white);center(x,350,'Guanine' if s=='G' else 'Cytosine',24,True,white)
for y in [250,285,320]:d.line((420,y,540,y),fill=navy,width=4)
foot('Dans l’ADN, G s’apparie avec C par trois liaisons hydrogène.');save('Guanine')
start('Dialogue','Deux personnes échangent des paroles')
for x,c in [(160,blue),(800,teal)]:
 d.ellipse((x-38,325,x+38,401),fill=c);d.rounded_rectangle((x-62,401,x+62,485),radius=20,fill=c)
box(45,150,360,142,'A',['« Tu viens jouer ? »'],blue);box(555,150,360,142,'B',['« Oui, j’arrive ! »'],teal)
arrow(410,225,550,225);arrow(550,268,410,268,blue)
foot('Écouter, répondre, puis laisser la parole à l’autre.');save('Dialogue')
start('Clair-obscur','En peinture, le contraste de lumière donne du relief')
for i in range(330):
 for j in range(330):
  x=i-165;y=j-165
  if x*x+y*y<165*165:
   z=math.sqrt(max(0,1-(x*x+y*y)/165**2));v=int(25+210*max(0,(-x/165*.7+z*.7)))
   d.point((315+i,132+j),fill=(v,v,v))

# lumière est à gauche de la sphère : corriger les repères
d.rectangle((30,250,290,330),fill=sand);d.rectangle((660,250,930,330),fill=sand)
center(150,272,'Lumière',27,True);arrow(220,310,345,310,gold);center(805,272,'Ombre',27,True);arrow(735,310,625,310,blue)
foot('Les zones claires et sombres rendent un volume plus lisible.');save('Clair-obscur')
flow('Destruction des habitats','Exemple : fragmentation d’une forêt',[('Forêt continue',['Espèces et abris','reliés entre eux']),('Route et coupes',['Le milieu devient','discontinu']),('Forêt fragmentée',['Déplacements et','ressources limités'])],'Préserver des habitats reliés protège la biodiversité.')
flow('Gestion des ressources en eau','Un cycle de gestion, à ne pas confondre avec le cycle naturel',[('Prélever',['Eau de surface','ou souterraine']),('Utiliser',['Boire, cultiver,','produire']),('Traiter',['Épurer les eaux','avant rejet'])],'Économiser l’eau et protéger sa qualité à chaque étape.')
flow('Pollution aquatique','Exemple d’une pollution par des déchets',[('Déchets',['Abandonnés','sur une rive']),('Transport',['Pluie et courant','vers la rivière']),('Conséquences',['Milieu dégradé,','faune menacée'])],'Éviter le rejet des déchets protège les milieux aquatiques.')
flow('Agriculture vivrière','Une production destinée avant tout à nourrir le foyer',[('Cultiver',['Champs, potager','et élevage']),('Récolter',['Céréales, légumes,','autres aliments']),('Consommer',['Famille, foyer','ou village'])],'Le surplus peut être échangé ou vendu.')
flow('Prévision météorologique','Comment prévoir le temps qu’il fera ?',[('Observer',['Satellites, radars,','stations au sol']),('Calculer',['Modèles de','l’atmosphère']),('Prévoir',['Température, pluie,','vent et incertitude'])],'Une prévision est une estimation, pas une certitude.')
start('Pluviomètre','Mesure la quantité de pluie tombée')
for x in [340,410,480,550,620]:arrow(x,135,x,191,blue)
d.polygon([(310,200),(650,200),(520,275),(520,455),(440,455),(440,275)],fill='#d5dee4',outline=navy,width=3)
d.rectangle((445,350,515,450),fill='#6dbbe6')
for k in range(5):d.line((490,290+k*35,520,290+k*35),fill=navy,width=3)
center(710,213,'Entonnoir',22,True);arrow(655,232,580,230);center(740,375,'Graduations',22,True);arrow(660,393,525,393)
foot('1 mm de pluie correspond à 1 litre d’eau par m².');save('Pluviomètre')
start('Système nerveux périphérique','Relie le cerveau et la moelle épinière au reste du corps')
d.ellipse((425,130,535,222),fill=blue);d.line((480,222,480,447),fill=blue,width=18)
for x,y in [(220,260),(740,260),(175,380),(785,380),(340,480),(620,480)]:
 d.line((480,265 if y<300 else 350 if y<450 else 430,x,y),fill=teal,width=9);d.ellipse((x-19,y-19,x+19,y+19),fill=teal)
center(155,158,'Système central',21,True,blue);arrow(250,177,422,177,blue);center(795,158,'Nerfs périphériques',21,True,teal);arrow(745,185,725,251,teal)
foot('Les nerfs transmettent des informations sensitives et motrices.');save('Système nerveux périphérique')
start('Mode mineur','Exemple : gamme de la mineur naturel')
notes=['La','Si','Do','Ré','Mi','Fa','Sol','La'];steps=['1','½','1','1','½','1','1']
for i,n in enumerate(notes):
 x=65+i*118;d.ellipse((x-37,255,x+37,329),fill=teal if i in (0,7) else blue);center(x,292,n,23,True,white)
 if i<7:center(x+59,225,steps[i],21,True,gold)
foot('Les nombres indiquent les intervalles en tons.');save('Mode mineur')
start('Tourbillon','Un écoulement qui tourne autour d’un axe')
for r in [55,110,165]:
 pts=[]
 for j in range(95):
  a=j*.064;pts.append((480+r*math.cos(a),302+r*.7*math.sin(a)))
 d.line(pts,fill=teal,width=7);arrow(*pts[-5],*pts[-1],teal)
d.ellipse((466,288,494,316),fill=navy);center(760,155,'Axe de rotation',24,True);arrow(695,179,500,292)
foot('Exemple : l’eau peut former un tourbillon en s’écoulant.');save('Tourbillon')
flow('Triathlon','Une épreuve en trois disciplines successives',[('1. Natation',['Parcourir une','distance à la nage']),('2. Cyclisme',['Parcourir une','distance à vélo']),('3. Course',['Terminer en','courant'])],'Les transitions font partie de l’épreuve.')
start('Curling','Faire glisser une pierre au plus près du centre')
d.rounded_rectangle((70,132,890,490),radius=20,fill='#ccecf2',outline=blue,width=3)
for r,c in [(150,blue),(112,white),(75,red),(37,white)]:d.ellipse((720-r,310-r,720+r,310+r),fill=c)
d.ellipse((130,286,178,334),fill=gold,outline=navy,width=3);d.arc((138,275,170,306),180,360,fill=navy,width=5);arrow(195,310,550,310)
center(310,200,'Pierre en mouvement',22,True)
foot('Le centre de la cible est appelé le bouton.');save('Curling')
start('Tirs au but','Exemple de départage au football')
d.rectangle((500,155,842,367),outline=navy,width=8)
for x in range(530,842,35):d.line((x,160,x,365),fill='#aeb8bf',width=2)
for y in range(180,367,32):d.line((505,y,840,y),fill='#aeb8bf',width=2)
d.ellipse((268,378,320,430),fill=white,outline=navy,width=4);arrow(330,393,615,285)
center(270,460,'Ballon au point de penalty',22,True);d.ellipse((650,210,680,240),fill=red);d.line((665,240,665,295),fill=red,width=8);d.line((635,255,695,255),fill=red,width=8);d.line((665,295,640,335),fill=red,width=7);d.line((665,295,690,335),fill=red,width=7)
foot('Les équipes tirent alternativement ; un gardien défend le but.');save('Tirs au but')
(D/'records.json').write_text(json.dumps(records,ensure_ascii=False))
print(len(records))
