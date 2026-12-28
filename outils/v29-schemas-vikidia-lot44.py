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

def draw(t):
 d=D(t)
 if t=='Amplificateur':
  d.t('Signal faible',180,132,27,bold=True);d.t('Signal amplifié',785,132,27,bold=True)
  def wave(x,y,w,a):
   d.line((x,y),(x+w,y),LINE,2);d.d.line([(x+i,y-a*math.sin(2*math.pi*i/w*2)) for i in range(w+1)],fill=BLUE,width=5)
  wave(55,275,250,20);wave(655,275,250,95)
  d.arrow((308,275),(355,275),ORANGE);d.box((359,200,600,350),'Amplificateur',PEACH,ORANGE,28);d.arrow((604,275),(650,275),ORANGE)
  d.box((363,416,596,475),'Alimentation',PALE,GREEN,25);d.arrow((480,414),(480,358),GREEN)
  d.foot('L’alimentation fournit l’énergie nécessaire à l’amplification. Signal simplifié.')
 elif t=='Acide nucléique':
  for cx,label,is_dna in [(246,'ADN',True),(714,'ARN',False)]:
   d.t(label,cx,130,32,bold=True);d.t('Double brin' if is_dna else 'Souvent un brin',cx,168,24,GRAY)
   ys=[211+i*42 for i in range(7)];cols=[BLUE,ORANGE,GREEN,INK]
   for i,y in enumerate(ys):
    x=cx+70*math.sin(i*math.pi/3);x2=cx-70*math.sin(i*math.pi/3)
    if is_dna:d.line((int(x),y),(int(x2),y),cols[i%4],5)
    else:d.line((int(x),y),(int(x+43),y),cols[i%4],5)
   for direction,col in [(1,BLUE),(-1,GREEN)] if is_dna else [(1,BLUE)]:
    pts=[(cx+direction*70*math.sin(i*math.pi/126),211+i) for i in range(253)]
    d.d.line(pts,fill=col,width=6)
  d.t('Chaînes de nucléotides',480,492,28,bold=True)
  d.foot('ADN et ARN portent ou transmettent de l’information biologique. Schémas simplifiés.')
 elif t=='Antigène':
  d.t('Anticorps',240,130,28,bold=True);d.t('Antigène',705,130,28,bold=True)
  # Y-shaped antibody binding sites and a complementary epitope.
  d.line((245,360),(245,270),BLUE,28);d.line((245,270),(153,180),BLUE,28);d.line((245,270),(337,180),BLUE,28)
  d.d.arc((119,141,179,201),0,180,fill=ORANGE,width=9);d.d.arc((307,141,367,201),0,180,fill=ORANGE,width=9)
  d.circ(710,285,87,PALE,GREEN,5);d.d.polygon([(635,234),(595,191),(655,193)],fill=ORANGE,outline=ORANGE)
  d.arrow((565,229),(386,183),ORANGE,4)
  d.t('Site de reconnaissance',465,407,27,ORANGE,bold=True);d.line((170,194),(440,382),ORANGE,3)
  d.foot('Un antigène peut être reconnu par un anticorps grâce à une région précise. Formes symboliques.')
 elif t=='Alphabet phonétique international':
  d.t('Mots écrits',230,135,28,bold=True);d.t('Sons notés en API',710,135,28,bold=True)
  for i,(a,b,ex) in enumerate([('ch','/ʃ/','chat'),('j','/ʒ/','jour'),('ou','/u/','roue'),('gn','/ɲ/','agneau')]):
   y=183+i*79;d.box((80,y,365,y+61),a+'  ('+ex+')',LIGHT,BLUE,30);d.arrow((375,y+30),(571,y+30),ORANGE);d.box((585,y,875,y+61),b,PALE,GREEN,35)
  d.foot('L’API note les sons, pas l’orthographe. Exemples du français courant.')
 elif t=='Cryptographie':
  d.box((60,180,279,320),'Message\nlisible',LIGHT,BLUE,30);d.box((370,180,590,320),'Message\nchiffré',PEACH,ORANGE,30);d.box((680,180,900,320),'Message\nlisible',PALE,GREEN,30)
  d.arrow((283,251),(363,251),ORANGE);d.arrow((596,251),(674,251),GREEN)
  d.t('Chiffrer',325,147,24,bold=True);d.t('Déchiffrer',635,147,24,bold=True)
  for x in [325,635]:
   d.circ(x-15,408,20,WHITE,INK,5);d.line((x+4,408),(x+50,408),INK,6);d.line((x+35,409),(x+35,429),INK,6);d.arrow((x,375),(x,321),INK,4)
  d.t('Clés',480,470,28,bold=True);d.foot('Schéma de principe ; selon la méthode, les clés peuvent être identiques ou différentes.')
 elif t=='Équation aux dimensions':
  d.t('Exemple : vitesse = distance ÷ temps',480,130,30,bold=True)
  d.box((95,206,310,313),'Distance\n[L]',LIGHT,BLUE,31);d.t('÷',355,260,52,bold=True);d.box((410,206,625,313),'Temps\n[T]',PALE,GREEN,31);d.arrow((639,260),(715,260),ORANGE)
  d.box((724,206,915,313),'[L] / [T]',PEACH,ORANGE,30)
  d.box((150,376,810,470),'En unités SI : m ÷ s = m/s',WHITE,BLUE,33)
  d.foot('La dimension exprime la nature d’une grandeur, indépendamment de l’unité choisie.')
 elif t=='Nombre complexe':
  ox,oy=344,385;s=104
  d.arrow((80,oy),(865,oy),INK,4);d.arrow((ox,485),(ox,107),INK,4)
  d.t('Partie réelle',790,350,25);d.t('Partie imaginaire',477,115,25)
  for n in [-2,-1,1,2,3]:
   x=ox+s*n;d.line((x,oy-7),(x,oy+7),INK,2);d.t(str(n),x,413,21)
  for n in [1,2]:
   y=oy-s*n;d.line((ox-7,y),(ox+7,y),INK,2);d.t('i' if n==1 else str(n)+'i',ox-35,y,21)
  x=ox+2*s;y=oy-s
  d.line((x,oy),(x,y),LINE,3);d.line((ox,y),(x,y),LINE,3);d.arrow((ox,oy),(x,y),BLUE,6);d.circ(x,y,10,ORANGE,ORANGE)
  d.box((610,160,883,238),'z = 2 + i',PEACH,ORANGE,30);d.line((613,231),(x+12,y-8),ORANGE,3)
  d.foot('Le plan complexe représente un nombre a + bi ; i² = −1.')
 elif t=="Nombre d'or":
  # golden rectangle ratio; remove square and label smaller rectangle.
  x,y,a=109,149,322;b=a*(1+math.sqrt(5))/2
  d.d.rectangle((x,y,x+b,y+a),outline=INK,width=5,fill=WHITE);d.d.rectangle((x,y,x+a,y+a),outline=BLUE,width=5,fill=LIGHT)
  d.t('Carré',x+a/2,y+a/2,36,BLUE,True);d.t('Petit',x+a+(b-a)/2,y+a/2-18,27,ORANGE,True);d.t('rectangle',x+a+(b-a)/2,y+a/2+17,27,ORANGE,True)
  d.t('a',x+a/2,y-17,25,bold=True);d.t('b',x+b/2,y+a+22,25,bold=True);d.t('a',x-24,y+a/2,25,bold=True)
  d.box((668,175,916,275),'b/a ≈ 1,618',PEACH,ORANGE,28);d.box((668,322,916,424),'b/a = a/(b−a)',PALE,GREEN,23)
  d.foot('Dans un rectangle d’or, retirer un carré donne un rectangle de même proportion.')
 elif t=='Théorème de Bernoulli':
  pts=[(60,186),(260,186),(395,250),(565,250),(700,186),(900,186),(900,414),(700,414),(565,350),(395,350),(260,414),(60,414)]
  d.d.polygon(pts,fill=LIGHT,outline=BLUE,width=5)
  for y in [244,300,356]:d.arrow((87,y),(222,y),BLUE,4)
  for y in [282,318]:d.arrow((402,y),(555,y),ORANGE,7)
  for y in [244,300,356]:d.arrow((738,y),(873,y),BLUE,4)
  d.t('Vitesse plus faible',181,143,23,BLUE,True);d.t('Vitesse plus grande',480,205,23,ORANGE,True)
  d.t('Pression plus forte',181,457,22,BLUE,True);d.t('Pression plus faible',480,397,22,ORANGE,True)
  d.t('p + ½ρv² = constante',480,496,28,bold=True)
  d.foot('Conduite horizontale ; écoulement idéal, permanent, incompressible et sans frottements.')
 elif t=='Théorie des probabilités':
  d.t('Un dé équilibré : six résultats possibles',480,130,28,bold=True)
  pos={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,-1),(-1,1),(1,1)],5:[(-1,-1),(1,-1),(0,0),(-1,1),(1,1)],6:[(-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1)]}
  for i in range(1,7):
   cx=96+(i-1)*153;cy=262;d.rect((cx-57,cy-57,cx+57,cy+57),PEACH if i%2==0 else WHITE,ORANGE if i%2==0 else LINE,13,4)
   for dx,dy in pos[i]:d.circ(cx+dx*29,cy+dy*29,8,INK,INK)
  d.box((190,365,770,470),'Nombre pair : 2, 4 ou 6\n3 / 6 = 1 / 2 = 50 %',PALE,GREEN,31)
  d.foot('Le hasard ne garantit pas le résultat d’un lancer ; on calcule une probabilité.')
 elif t=='Nœud (unité de mesure)':
  d.t('Déplacement en une heure',480,131,28,bold=True)
  d.rect((60,220,900,414),LIGHT,BLUE,12,2)
  d.d.polygon([(180,302),(288,302),(322,270),(151,270)],fill=BLUE);d.d.rectangle((196,235,257,270),fill=WHITE,outline=INK,width=3)
  d.arrow((336,283),(790,283),ORANGE,6);d.t('1 mille marin',565,253,27,ORANGE,True)
  d.t('1 852 mètres',565,339,29,bold=True)
  d.box((170,443,790,505),'1 nœud = 1,852 km/h',PALE,GREEN,31)
  d.foot('Un nœud est une unité de vitesse utilisée sur mer et dans l’aviation.')
 elif t=='Octet':
  d.t('Un octet : huit bits',480,132,32,bold=True)
  for i,b in enumerate('01000001'):
   x=72+i*104;d.box((x,228,x+88,340),b,LIGHT if b=='0' else PEACH,BLUE if b=='0' else ORANGE,47)
   d.t(str(2**(7-i)),x+44,373,25,GRAY)
  d.line((72,420),(904,420),INK,3);d.line((72,410),(72,432),INK,3);d.line((904,410),(904,432),INK,3)
  d.t('8 positions • 256 combinaisons possibles',480,471,31,bold=True)
  d.foot('Exemple : 01000001 en binaire représente 65 en base dix (64 + 1).')
 elif t=='Recherche en mathématiques':
  d.t('Observer une régularité, puis la démontrer',480,130,28,bold=True)
  for n,cx in [(1,135),(2,380),(3,695)]:
   k=55;left=cx-n*k/2;top=341-n*k
   for i in range(n):
    for j in range(n):
     col=[LIGHT,PEACH,PALE][max(i,j)];edge=[BLUE,ORANGE,GREEN][max(i,j)]
     d.d.rectangle((left+j*k,top+i*k,left+(j+1)*k-3,top+(i+1)*k-3),fill=col,outline=edge,width=3)
   d.t(['1','1 + 3','1 + 3 + 5'][n-1],cx,377,27,bold=True)
   d.t(str(n)+'²',cx,416,31,[BLUE,ORANGE,GREEN][n-1],True)
  d.arrow((199,301),(300,301),GRAY,4);d.t('+3 cases',250,265,24,ORANGE,True);d.arrow((452,301),(583,301),GRAY,4);d.t('+5 cases',517,265,24,GREEN,True)
  d.foot('Ajouter une bordure en L de 2n−1 cases prolonge le carré : méthode de preuve visuelle.')
 elif t=='Émulation de console de jeux':
  d.box((67,146,365,306),'Programme\ndestiné à une console',LIGHT,BLUE,28)
  d.arrow((370,225),(475,225),ORANGE,6)
  d.rect((486,126,906,459),WHITE,INK,16,5);d.box((532,170,860,285),'Émulateur\nreproduit le fonctionnement',PEACH,ORANGE,27)
  d.arrow((695,292),(695,338),BLUE);d.box((532,344,860,414),'Ordinateur hôte',PALE,GREEN,27)
  d.foot('Architecture générique, sans logiciel ni console commerciale reproduits.')
 elif t=='Espérance de vie':
  d.t('Génération imaginaire de quatre personnes',480,126,28,bold=True)
  for i,v in enumerate([50,65,75,90]):
   y=185+i*68;d.t('Personne '+str(i+1),65,y+21,23,anchor='lm')
   d.rect((265,y,265+v*5.4,y+43),[LIGHT,PALE,PEACH,LIGHT][i],[BLUE,GREEN,ORANGE,BLUE][i],8,3);d.t(str(v)+' ans',285+v*5.4,y+21,23,bold=True,anchor='lm')
  d.box((210,473,810,516),'Moyenne : 70 ans',WHITE,BLUE,28)
  d.foot('Exemple simplifié avec durées de vie connues ; les statistiques réelles utilisent des tables de mortalité.')
 elif t=="Fins de l'Univers":
  d.t('Deux scénarios théoriques',480,127,28,bold=True)
  d.arrow((100,468),(866,468),INK,4);d.arrow((100,468),(100,181),INK,4);d.t('Temps',838,501,24);d.t('Échelle',105,162,20)
  d.d.line([(100+int(i*6.8),460-int(20+240*(i/100)**0.78)) for i in range(101)],fill=BLUE,width=6)
  d.d.line([(100+int(i*6.8),460-int(20+190*math.sin(math.pi*i/100))) for i in range(101)],fill=ORANGE,width=6)
  d.t('Expansion qui continue',679,183,25,BLUE,True);d.t('Expansion puis recul',560,385,25,ORANGE,True)
  d.foot('Trajectoires fictives, sans prédiction chiffrée ; le devenir de l’Univers reste étudié.')
 elif t=='Fonctionnement du cerveau':
  d.t('Exemple : attraper un ballon',480,125,30,bold=True)
  d.box((40,206,285,329),'Yeux\nInformation visuelle',LIGHT,BLUE,25);d.arrow((290,267),(350,267),BLUE)
  d.box((356,180,602,356),'Cerveau\nAnalyse et commande',PEACH,ORANGE,27);d.arrow((608,267),(668,267),GREEN)
  d.box((674,206,920,329),'Muscles\nMouvement',PALE,GREEN,28)
  d.d.line([(795,333),(795,423),(480,423),(480,361)],fill=GRAY,width=4);d.arrow((480,405),(480,362),GRAY,4);d.t('Retour sensoriel',635,457,25,GRAY,bold=True)
  d.foot('Schéma très simplifié : les informations circulent notamment par les nerfs.')
 elif t=='Débat inné et acquis':
  d.d.ellipse((118,159,578,470),fill=LIGHT,outline=BLUE,width=4);d.d.ellipse((382,159,842,470),fill=PALE,outline=GREEN,width=4)
  # show intersection as a third, blended fill using masks
  from PIL import ImageChops
  m1=Image.new('1',(W,H));ImageDraw.Draw(m1).ellipse((118,159,578,470),fill=1)
  m2=Image.new('1',(W,H));ImageDraw.Draw(m2).ellipse((382,159,842,470),fill=1)
  d.im.paste(PEACH,(0,0,W,H),ImageChops.logical_and(m1,m2));d.d=ImageDraw.Draw(d.im)
  d.t('Inné',307,205,34,BLUE,True);d.lines('Influences\nbiologiques',290,304,27,gap=36)
  d.t('Acquis',653,205,34,GREEN,True);d.lines('Apprentissage\net milieu',670,304,27,gap=36)
  d.lines('Interactions',480,317,23,ORANGE,True,maxw=185)
  d.foot('De nombreux caractères résultent d’interactions entre biologie et environnement.')
 elif t=='Charge mentale':
  d.t('Exemple fictif d’organisation du foyer',480,128,26,bold=True)
  d.box((75,238,350,380),'Tâche visible :\npréparer le repas',LIGHT,BLUE,28)
  d.arrow((360,310),(420,310),ORANGE)
  for i,txt in enumerate(['Prévoir le menu','Vérifier les provisions','Organiser les courses','Penser aux horaires']):
   y=161+i*79;d.box((430,y,890,y+64),txt,PEACH,ORANGE,29)
  d.foot('La charge mentale comprend l’anticipation, la planification et le suivi, pas seulement l’exécution.')
 elif t=="Budget de l'État français":
  d.t('Principe du budget annuel',480,125,30,bold=True)
  d.box((63,187,321,304),'Recettes\nImpôts, autres recettes',LIGHT,BLUE,25);d.arrow((326,244),(411,244),BLUE)
  d.box((418,174,672,316),'Budget\nde l’État',PEACH,ORANGE,30);d.arrow((677,244),(732,244),GREEN)
  d.box((738,172,920,316),'Dépenses\nServices publics',PALE,GREEN,24)
  d.t('Exemples de dépenses',675,367,24,bold=True)
  for i,txt in enumerate(['Éducation','Justice','Infrastructures']):
   d.box((360+i*185,398,536+i*185,469),txt,WHITE,GREEN,22)
  d.foot('Schéma de principe, sans chiffres ; un déficit survient si les dépenses dépassent les recettes.')
 elif t=='Orientation scolaire et professionnelle':
  d.box((60,218,305,350),'Découvrir\nses intérêts',LIGHT,BLUE,30);d.arrow((309,285),(378,285),ORANGE)
  d.box((382,218,620,350),'S’informer\nsur les parcours',PEACH,ORANGE,27)
  for y,txt in [(147,'Études générales'),(257,'Études technologiques'),(367,'Études professionnelles')]:
   d.arrow((624,284),(667,y+43),BLUE,4);d.box((672,y,915,y+86),txt,PALE,GREEN,24)
  d.foot('Choix possibles illustrés, révisables au fil du parcours ; aucun métier n’est imposé.')
 elif t=='Master (diplôme)':
  d.t('Un parcours universitaire possible en France',480,125,28,bold=True)
  for i,txt in enumerate(['L1','L2','L3','M1','M2']):
   x=67+i*166;d.box((x,220,x+145,340),txt,PEACH if i>2 else LIGHT,ORANGE if i>2 else BLUE,39)
   d.t('Bac + '+str(i+1),x+72,374,24)
  d.line((67,421),(546,421),BLUE,4);d.line((565,421),(878,421),ORANGE,4)
  d.t('Licence',306,458,28,BLUE,True);d.t('Master',724,458,28,ORANGE,True)
  d.foot('Le diplôme national de master correspond normalement à deux années après un bac+3.')
 elif t=='Ordre de succession':
  d.t('Exemple entièrement fictif d’ordre dynastique',480,125,27,bold=True)
  d.box((340,155,620,239),'Souveraine actuelle',PEACH,ORANGE,28)
  for x,n,txt in [(230,1,'Enfant aîné'),(730,2,'Second enfant')]:
   d.d.line([(480,239),(480,281),(x,281),(x,304)],fill=LINE,width=4)
   d.box((x-166,308,x+166,410),txt,LIGHT,BLUE,27)
   d.circ(x,453,32,PALE,GREEN,4);d.t(str(n),x,453,32,GREEN,True)
  d.foot('Ici, exemple simplifié de primogéniture sans descendants ; règles variables selon les États.')
 elif t=='Plafond de verre':
  d.t('Progression professionnelle',480,126,28,bold=True)
  for i,(x,y) in enumerate([(92,435),(285,365),(478,295)]):
   d.rect((x,y,x+170,y+58),LIGHT,BLUE,8,3);d.t(['Début','Expérience','Responsabilité'][i],x+85,y+29,22,bold=True)
   if i<2:d.arrow((x+174,y+10),(x+188,y-34),GREEN,4)
  d.box((695,161,905,222),'Direction',PALE,GREEN,26)
  d.line((467,266),(916,266),ORANGE,9);d.t('Barrière invisible',771,292,24,ORANGE,True)
  d.arrow((650,318),(690,273),ORANGE,5)
  d.foot('Image symbolique : une personne peut être empêchée d’accéder aux postes les plus élevés.')
 elif t=='Désinformation':
  d.t('Une affirmation peut être fabriquée',480,126,28,bold=True)
  d.box((62,190,355,315),'Rumeur fabriquée\n« École fermée demain ! »',PEACH,ORANGE,25);d.arrow((360,250),(455,250),ORANGE)
  d.box((461,190,890,315),'Vérification\nMessage officiel de l’école',PALE,GREEN,28)
  d.arrow((675,319),(675,376),GREEN);d.box((465,384,890,466),'Ne pas diffuser la rumeur',WHITE,GREEN,27)
  d.foot('Exemple fictif : comparer une affirmation à une source fiable avant de partager.')
 elif t=='Ségrégation professionnelle':
  d.t('Répartition fictive de deux groupes',480,125,28,bold=True)
  for j,(name,n) in enumerate([('Métier A',9),('Métier B',2)]):
   y=208+j*136;d.t(name,95,y+31,28,bold=True,anchor='lm')
   for i in range(10):
    c=BLUE if i<n else ORANGE;d.rect((270+i*60,y,317+i*60,y+64),c,c,8,1)
  d.circ(245,477,14,BLUE,BLUE);d.t('Groupe 1',265,477,23,anchor='lm');d.circ(606,477,14,ORANGE,ORANGE);d.t('Groupe 2',626,477,23,anchor='lm')
  d.foot('Exemple fictif ; une forte concentration de groupes dans différents métiers illustre le concept.')
 elif t=='Égalité devant la loi':
  d.t('Même situation, même règle de droit',480,126,30,bold=True)
  for cx,name in [(200,'Personne A'),(760,'Personne B')]:
   d.circ(cx,221,49,LIGHT,BLUE,5);d.t(name[-1],cx,221,40,BLUE,True);d.t(name,cx,295,25,bold=True)
   d.arrow((cx,321),(480,392),BLUE,5)
  d.box((205,398,755,489),'Application impartiale de la loi',PALE,GREEN,29)
  d.foot('Principe d’égalité : aucune différence arbitraire de traitement devant la loi.')
 elif t in ['Âgisme','Audisme']:
  d.t('Situation fictive de discrimination',480,127,27,bold=True)
  if t=='Âgisme':
   labels=['Candidature A\nCompétences requises','Candidature B\nCompétences requises'];ex='Refus motivé uniquement\npar l’âge de B'
  else:
   labels=['Personne entendante\nMême demande','Personne malentendante\nMême demande'];ex='Refus motivé uniquement\npar la surdité'
  d.box((60,177,432,300),labels[0],LIGHT,BLUE,27);d.box((528,177,900,300),labels[1],LIGHT,BLUE,27)
  d.arrow((246,304),(246,359),GREEN);d.arrow((714,304),(714,359),ORANGE)
  d.box((60,366,432,470),'Demande acceptée',PALE,GREEN,29);d.box((528,366,900,470),ex,PEACH,ORANGE,25)
  d.foot('Un traitement inégal fondé sur ce seul critère illustre la discrimination. Exemple fictif.')
 elif t=='Accueil et activités périscolaires':
  d.t('Exemple d’une journée d’école',480,127,28,bold=True)
  blocks=[(54,128,'Accueil\nmatin',PEACH,ORANGE),(182,228,'École\nmatin',LIGHT,BLUE),(410,140,'Pause\nmidi',PALE,GREEN),(550,230,'École\naprès-midi',LIGHT,BLUE),(780,126,'Accueil\nsoir',PEACH,ORANGE)]
  for x,w,txt,fill,edge in blocks:d.box((x,232,x+w-5,351),txt,fill,edge,25)
  d.arrow((54,399),(905,399),INK,4);d.t('Matin',95,430,23);d.t('Soir',861,430,23)
  d.foot('Les temps périscolaires entourent les cours ; les horaires et activités varient selon les écoles.')
 elif t in ['XIIe siècle','XVIe siècle','XVIIe siècle']:
  a,b,events={'XIIe siècle':(1101,1200,[(1154,'Henri II devient\nroi d’Angleterre'),(1163,'Début de Notre-Dame\nde Paris')]),'XVIe siècle':(1501,1600,[(1515,'Marignan'),(1598,'Édit de Nantes')]),'XVIIe siècle':(1601,1700,[(1643,'Louis XIV devient roi'),(1685,'Révocation de\nl’édit de Nantes')])}[t]
  d.box((235,115,725,198),f'{a} — {b}',LIGHT,BLUE,38)
  d.arrow((96,314),(880,314),INK,5);d.t(str(a),100,352,26,bold=True);d.t(str(b),860,280,26,bold=True)
  for i,(year,txt) in enumerate(events):
   x=100+(year-a)/(b-a)*760;y=251 if i==0 else 402
   d.circ(x,314,9,ORANGE,ORANGE);d.line((x,314),(x,y+(42 if i==0 else -5)),ORANGE,3)
   dx=max(152,min(808,x));d.lines(str(year)+'\n'+txt,dx,y-34 if i==0 else y+12,22,ORANGE,True,gap=26,maxw=320)
  d.foot('Un siècle commence avec l’année 01 et finit par l’année 00 ; repères historiques choisis.')
 else:raise KeyError(t)
 return d
if __name__=='__main__':
 titles=json.loads(Path(sys.argv[1]).read_text());out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
 for t,file in titles.items():draw(t).save(out/file)
 print(len(titles),'schémas originaux')
