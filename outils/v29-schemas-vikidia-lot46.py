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
 if t=='Astérisque':
  d.t('Un caractère typographique',480,134,30,bold=True)
  d.t('*',220,280,180,BLUE,True);d.t('Astérisque',220,404,30,bold=True)
  d.t('Exemple :',660,206,28,bold=True)
  d.box((440,250,890,319),'Entrée gratuite*',LIGHT,BLUE,31)
  d.t('* Sur réservation.',660,361,25,GRAY)
  d.foot('L’astérisque peut servir à signaler une note ou une précision.')
 elif t=='Azimut':
  cx,cy,r=353,310,165
  d.circ(cx,cy,r,WHITE,LINE,3)
  for txt,deg in [('N · 0°',0),('E · 90°',90),('S · 180°',180),('O · 270°',270)]:
   a=math.radians(deg);x=cx+math.sin(a)*r;y=cy-math.cos(a)*r
   d.line((cx,cy),(x,y),LINE,2);d.t(txt,cx+math.sin(a)*(r+43),cy-math.cos(a)*(r+25),22,bold=True)
  a=math.radians(65);p=(cx+r*math.sin(a),cy-r*math.cos(a))
  d.arrow((cx,cy),(cx,cy-r),INK,4);d.arrow((cx,cy),p,BLUE,6)
  d.d.arc((cx-72,cy-72,cx+72,cy+72),270,335,fill=ORANGE,width=6);d.t('65°',cx+86,cy-62,26,ORANGE,True)
  d.box((650,199,900,390),'Azimut\n65°\nvers le nord-est',PEACH,ORANGE,29)
  d.foot('Exemple : angle mesuré dans le sens horaire à partir du nord.')
 elif t in ('Bémol','Dièse'):
  flat=t=='Bémol';sym='♭' if flat else '♯'
  d.t(sym,250,280,170,BLUE,True)
  d.t('Signe d’altération',250,425,26,bold=True)
  labels=['Ré♭','Ré'] if flat else ['Do','Do♯']
  d.box((508,199,872,288),labels[1] if flat else labels[0],LIGHT,BLUE,45)
  d.arrow((690,293),(690,351),ORANGE,5)
  d.t('− ½ ton' if flat else '+ ½ ton',787,324,26,ORANGE,True)
  d.box((508,357,872,446),labels[0] if flat else labels[1],PALE,GREEN,45)
  d.foot('En notation musicale : le bémol abaisse, le dièse élève d’un demi-ton chromatique.')
 elif t=='Calcul infinitésimal':
  d.t('Deux outils pour étudier une courbe',480,126,29,bold=True)
  for x,title in [(65,'Dérivée : pente locale'),(500,'Intégrale : aire sous la courbe')]:
   d.t(title,x+190,185,24,bold=True)
   X=x+20;Y=450;w=355;h=225
   d.arrow((X,Y),(X+w+5,Y),INK,3);d.arrow((X,Y),(X,Y-h-7),INK,3)
   pts=[(X+i,Y-15-(i/w)**2*195) for i in range(w+1)]
   if x>400:
    sub=pts[60:300];d.d.polygon([(X+60,Y),*sub,(X+299,Y)],fill=LIGHT);d.line((X+60,Y),sub[0],BLUE,2);d.line((X+299,Y),sub[-1],BLUE,2)
   d.d.line(pts,fill=BLUE,width=5)
   if x<400:
    i=195;p=pts[i];slope=-390*i/w**2;d.line((p[0]-113,p[1]-113*slope),(p[0]+113,p[1]+113*slope),ORANGE,5);d.circ(*p,7,ORANGE,ORANGE)
  d.foot('Exemples graphiques : variation instantanée et accumulation. Axes sans unité.')
 elif t=='Carte géologique':
  d.t('Exemple fictif d’une zone cartographiée',480,128,27,bold=True)
  x,y=70,180
  d.d.rectangle((x,y,620,470),fill='#e8cc9c',outline=INK,width=3)
  d.d.polygon([(70,180),(265,180),(310,240),(215,350),(270,470),(70,470)],fill='#aed3e2',outline=INK)
  d.d.polygon([(395,180),(620,180),(620,470),(470,470),(440,350),(490,270)],fill='#c5dcb4',outline=INK)
  d.line((328,180),(401,470),INK,6)
  for col,label,yy in [('#aed3e2','Calcaire',216),('#e8cc9c','Grès',288),('#c5dcb4','Argile',360)]:
   d.d.rectangle((665,yy-19,705,yy+19),fill=col,outline=INK);d.t(label,730,yy,26,anchor='lm')
  d.line((667,434),(705,434),INK,5);d.t('Faille',730,434,26,anchor='lm')
  d.foot('Les couleurs et symboles identifient les roches affleurantes et structures. Carte fictive.')
 elif t=='Chiffrement':
  d.t('Exemple de principe — pas un code réel de sécurité',480,126,25,bold=True)
  for x,lab,fill,edge in [(60,'Message lisible\nBONJOUR',LIGHT,BLUE),(336,'Texte chiffré\nX7Q2F9…',PEACH,ORANGE),(637,'Message retrouvé\nBONJOUR',PALE,GREEN)]:
   d.box((x,256,x+247,390),lab,fill,edge,29)
  d.arrow((307,323),(333,323),ORANGE,4);d.arrow((584,323),(634,323),GREEN,4)
  d.box((363,170,555,218),'Clé de chiffrement',WHITE,ORANGE,21)
  d.arrow((459,220),(459,253),ORANGE,3)
  d.box((644,170,880,218),'Clé de déchiffrement',WHITE,GREEN,21)
  d.arrow((762,220),(762,253),GREEN,3)
  d.foot('Un algorithme et des clés protègent la confidentialité ; exemple de texte chiffré fictif.')
 elif t=='Classification scientifique des espèces':
  d.t('Exemple : classer selon les caractères hérités',480,127,28,bold=True)
  d.box((307,164,653,225),'Animaux',LIGHT,BLUE,28)
  d.line((480,226),(480,265),LINE,4);d.line((246,265),(714,265),LINE,4)
  for x,lab,sub in [(246,'Vertébrés','Chat • mésange'),(714,'Arthropodes','Fourmi • crabe')]:
   d.arrow((x,265),(x,291),BLUE,4);d.box((x-180,295,x+180,362),lab,PALE,GREEN,29)
   d.arrow((x,364),(x,410),GREEN,4);d.box((x-180,413,x+180,485),sub,WHITE,LINE,26)
  d.foot('Arbre simplifié montrant deux groupes parmi beaucoup d’autres ; il ne représente pas tous les animaux.')
 elif t=='Cycle du carbone':
  d.box((325,143,635,207),'Atmosphère : CO₂',LIGHT,BLUE,29)
  d.box((55,320,331,415),'Végétation',PALE,GREEN,28)
  d.box((631,320,905,415),'Océans',LIGHT,BLUE,28)
  d.box((325,450,635,505),'Sols et sédiments',PEACH,ORANGE,26)
  d.arrow((325,185),(195,315),GREEN,5);d.t('Photosynthèse',173,224,22,GREEN,True)
  d.arrow((264,315),(392,209),ORANGE,4);d.t('Respiration',346,245,20,ORANGE,True)
  d.arrow((625,205),(757,315),BLUE,4);d.arrow((811,315),(675,202),BLUE,4);d.t('Échanges',838,239,22,BLUE,True)
  d.arrow((235,418),(326,469),GREEN,4);d.arrow((728,418),(633,469),BLUE,4)
  d.arrow((480,447),(480,211),ORANGE,4);d.t('Décomposition /\nlibération',501,300,20,ORANGE,True,anchor='lm')
  d.foot('Cycle simplifié : le carbone circule entre air, êtres vivants, océans, sols et roches.')
 elif t=='Distillation':
  d.t('Séparation par vaporisation puis condensation',480,128,26,bold=True)
  # Abstract laboratory principle only, no operating instructions.
  d.box((65,230,290,420),'Mélange\nà séparer',PEACH,ORANGE,30)
  d.arrow((294,325),(376,325),ORANGE,5);d.t('Vapeur',336,204,23,ORANGE,True)
  d.box((380,230,590,420),'Condensation\n(vapeur → liquide)',LIGHT,BLUE,26)
  d.arrow((595,325),(674,325),BLUE,5);d.box((678,230,903,420),'Liquide\nrecueilli',PALE,GREEN,29)
  d.foot('Schéma de principe : les constituants se séparent selon leur volatilité.')
 elif t=='Eau douce':
  d.t('Où rencontre-t-on l’eau douce ?',480,129,28,bold=True)
  for x,lab,sub,col in [(65,'Glaciers','Eau solide',LIGHT),(350,'Lacs et rivières','Eau de surface',PALE),(635,'Nappes phréatiques','Eau souterraine',PEACH)]:
   d.box((x,185,x+255,250),lab,col,BLUE,26)
   d.rect((x,267,x+255,443),WHITE,LINE)
   if x==65:
    d.d.polygon([(x+20,422),(x+115,285),(x+225,422)],fill='#9caaa8',outline=GRAY);d.d.polygon([(x+73,349),(x+115,285),(x+164,350),(x+144,340),(x+128,368),(x+105,344),(x+90,376)],fill='#d8edf8',outline=BLUE)
   elif x==350:
    d.d.polygon([(x+10,410),(x+84,307),(x+134,358),(x+184,310),(x+245,410)],fill='#b9ccae',outline=GREEN)
    d.d.polygon([(x+125,361),(x+143,357),(x+132,382),(x+193,411),(x+165,428),(x+102,397)],fill='#80b5d3',outline=BLUE)
   else:
    d.d.rectangle((x+15,291,x+240,418),fill='#dbbf96',outline=INK);d.d.rectangle((x+15,353,x+240,398),fill='#92c6de',outline=BLUE)
    for yy in (365,384):
     for xx in range(x+29,x+230,32):d.circ(xx,yy,3,BLUE,BLUE,1)
   d.t(sub,x+127,479,23,bold=True)
  d.foot('L’eau douce contient peu de sels dissous ; elle n’est pas nécessairement potable.')
 elif t=='Inflorescence':
  d.t('Trois dispositions possibles des fleurs',480,125,27,bold=True)
  def flower(x,y):
   for j in range(5):
    aa=j*2*math.pi/5;d.circ(x+12*math.cos(aa),y+12*math.sin(aa),8,'#efd5ba',ORANGE,2)
   d.circ(x,y,6,'#e6b23b',ORANGE,1)
  for x,name in [(175,'Grappe'),(480,'Ombelle'),(785,'Capitule')]:
   d.line((x,470),(x,245),GREEN,7)
   if name=='Grappe':
    for j in range(5):
     yy=258+j*38;ex=x+(-1 if j%2==0 else 1)*65;d.line((x,yy+8),(ex,yy),GREEN,4);flower(ex,yy)
   elif name=='Ombelle':
    for j in range(5):
     ex=x-100+j*50;ey=232+abs(j-2)*9;d.line((x,347),(ex,ey),GREEN,4);flower(ex,ey)
   else:
    d.line((x-65,260),(x+65,260),GREEN,5)
    for j in range(5):flower(x-62+j*31,238)
   d.t(name,x,492,26,bold=True)
  d.foot('Illustrations schématiques de dispositions florales, pas des portraits d’espèces.')
 elif t=='Isolant électrique':
  d.t('Deux familles de matériaux',480,127,29,bold=True)
  for x,lab,sample,wire,txt,fill in [(70,'Conducteur','Cuivre',ORANGE,'Courant possible',PEACH),(510,'Isolant','Plastique',GRAY,'Courant très faible',LIGHT)]:
   d.box((x,177,x+380,240),lab,fill,wire,31)
   d.line((x+44,315),(x+336,315),wire,22)
   if lab=='Conducteur':
    for i in range(4):d.arrow((x+46+i*73,360),(x+96+i*73,360),BLUE,4)
   else:
    d.line((x+166,342),(x+213,389),ORANGE,5);d.line((x+213,342),(x+166,389),ORANGE,5)
   d.t(sample,x+190,278,28,bold=True);d.t(txt,x+190,445,27,bold=True)
  d.foot('Comparaison de principe dans les conditions ordinaires ; aucun essai électrique à réaliser.')
 elif t=='Jachère':
  d.t('Exemple de rotation dans une même parcelle',480,128,28,bold=True)
  for x,label,col in [(65,'Année 1\nCulture',PALE),(350,'Année 2\nJachère',PEACH),(635,'Année 3\nCulture',PALE)]:
   d.box((x,180,x+255,250),label,col,GREEN,25)
   d.d.rectangle((x+10,298,x+245,430),fill='#a78461',outline=INK,width=2)
   for xx in range(x+30,x+240,42):
    if 'Jachère' not in label:
     for yy in (330,382):d.line((xx,yy+12),(xx,yy-16),GREEN,4);d.d.ellipse((xx-12,yy-15,xx,yy),fill='#81ad73');d.d.ellipse((xx,yy-15,xx+12,yy),fill='#81ad73')
    else:
     for yy in (340,396):d.line((xx-10,yy),(xx+17,yy+4), '#d5ba95',3)
  d.foot('Une jachère est une période sans culture destinée à la récolte. Rotation fictive.')
 elif t=='JavaScript Object Notation':
  d.t('JSON : un format de données textuel',480,130,29,bold=True)
  d.rect((60,180,507,460),WHITE,BLUE)
  f='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf';fm=ImageFont.truetype(f,27)
  for j,l in enumerate(['{','  "prenom": "Lina",','  "age": 9,','  "lecture": true','}']):d.d.text((91,215+j*47),l,font=fm,fill=INK)
  for yy,s in [(270,'Texte'),(318,'Nombre'),(366,'Booléen : vrai')]:
   d.arrow((510,yy),(586,yy),BLUE,3);d.box((590,yy-27,900,yy+27),s,LIGHT,BLUE,27)
  d.foot('Exemple fictif d’objet JSON valide : clés, valeurs et ponctuation.')
 elif t=='Lois de Kepler':
  d.t('1. Orbite elliptique',243,129,24,bold=True);d.t('2. Aires égales en temps égaux',695,129,23,bold=True)
  def ellipse(cx,cy,a,b):
   d.d.ellipse((cx-a,cy-b,cx+a,cy+b),outline=BLUE,width=4)
   f=math.sqrt(a*a-b*b);d.circ(cx-f,cy,13,'#edb744',ORANGE,3);return(cx-f,cy)
  s=ellipse(248,275,177,106);d.t('Soleil',s[0]+37,s[1]+34,21,bold=True);d.circ(405,226,11,BLUE,BLUE);d.t('Planète',414,196,20,BLUE,bold=True)
  # Equal areas: eccentric anomaly solves M=E-e*sin(E).
  cx,cy,a,b=706,275,173,104;focus=ellipse(cx,cy,a,b);e=(cx-focus[0])/a
  def E(M):
   v=M
   for _ in range(25):v=M-e*math.sin(v)
   return v
  # for focus left, parameter x=cx-a*cos(E); y=cy+b*sin(E).
  for M,col in [(0.23,'#f3d9b8'),(2.38,'#c8e8d8')]:
   ps=[(cx-a*math.cos(E(M+i*.5/40)),cy-b*math.sin(E(M+i*.5/40))) for i in range(41)]
   d.d.polygon([focus,*ps],fill=col,outline=ORANGE if M<1 else GREEN)
   d.line(focus,ps[0],INK,2);d.line(focus,ps[-1],INK,2)
  d.circ(*focus,12,'#edb744',ORANGE,2)
  d.box((94,420,866,492),'3. Période orbitale T : T² proportionnel à a³\n(a = demi-grand axe de l’orbite)',LIGHT,BLUE,25)
  d.foot('Pour des planètes autour du même astre ; tracés schématiques, pas à l’échelle.')
 elif t=='Magnétisme':
  d.t('Interaction entre deux aimants',480,125,29,bold=True)
  def magnet(x,y,order):
   for j,l in enumerate(order):
    d.rect((x+j*113,y,x+(j+1)*113,y+79),PEACH if l=='N' else LIGHT,ORANGE if l=='N' else BLUE,6,3);d.t(l,x+j*113+56,y+40,30,bold=True)
  for yy,other,lab in [(215,'NS','Attraction'),(386,'SN','Répulsion')]:
   magnet(65,yy,'NS');magnet(679,yy,other)
   d.t(lab,480,yy-23,27,bold=True)
   if other=='NS':d.arrow((330,yy+40),(435,yy+40),GREEN);d.arrow((630,yy+40),(525,yy+40),GREEN)
   else:d.arrow((435,yy+40),(330,yy+40),ORANGE);d.arrow((525,yy+40),(630,yy+40),ORANGE)
  d.foot('Les pôles opposés s’attirent ; les pôles de même nom se repoussent.')
 elif t in ('Manteau (Terre)','Structure de la Terre'):
  # Radial diagram with actual approximate core radius fractions; crust exaggerated for clarity.
  mantle=t.startswith('Manteau');cx,cy=280,307;R=184
  for r,col in [(R,'#8a6c45'),(R-9,'#e9ad67'),(100,'#d87543'),(35,'#f1d681')]:d.circ(cx,cy,r,col,INK,2)
  if mantle:
   d.t('Le manteau',280,167,24,bold=True)
   d.line((405,199),(545,167),ORANGE,4)
   d.box((548,126,906,220),'Manteau rocheux\n≈ 2 900 km d’épaisseur',PEACH,ORANGE,25)
   d.lines('Principalement solide\nmais déformable\ntrès lentement',727,271,26,INK,True,gap=39)
   d.box((555,420,900,480),'Croûte et noyau : repères',LIGHT,BLUE,22)
  else:
   labs=[('Croûte','#8a6c45',419,185),('Manteau','#e9ad67',430,243),('Noyau externe (liquide)','#d87543',371,347),('Noyau interne (solide)','#f1d681',309,324)]
   for j,(lab,col,x,y) in enumerate(labs):
    yy=153+j*94;d.line((x,y),(555,yy),INK,2);d.rect((558,yy-22,604,yy+22),col,INK,4,2);d.t(lab,620,yy,25,bold=True,anchor='lm',maxw=290)
  d.foot('Coupe simplifiée : la croûte est exagérée pour rester visible ; tailles approximatives.')
 elif t in ('Matériau','Matière première'):
  raw=t=='Matière première'
  d.t('De la ressource à l’objet fabriqué' if raw else 'Un choix en fonction des propriétés',480,128,28,bold=True)
  if raw:
   data=[('Bois brut','Planche','Meuble'),('Minerai de fer','Acier','Outil'),('Coton brut','Fil','Tissu')]
   cols=['Ressource','Transformation','Produit']
  else:
   data=[('Verre','Transparent','Vitre'),('Métal','Résistant','Structure'),('Élastomère','Souple','Joint')]
   cols=['Matériau','Propriété utile','Usage possible']
  for j,lab in enumerate(cols):d.t(lab,190+j*290,191,24,bold=True)
  for i,row in enumerate(data):
   yy=234+i*85
   for j,lab in enumerate(row):
    x=65+j*290;d.box((x,yy,x+250,yy+63),lab,[LIGHT,PEACH,PALE][j],[BLUE,ORANGE,GREEN][j],26)
    if j<2:d.arrow((x+252,yy+32),(x+286,yy+32),GRAY,3)
  d.foot('Exemples de chaînes simplifiées ; plusieurs transformations ou usages peuvent exister.')
 elif t=='Négatif (photo)':
  d.t('Inversion des valeurs de lumière',480,128,28,bold=True)
  for x,neg,lab in [(65,False,'Image positive'),(510,True,'Image négative')]:
   d.t(lab,x+190,185,28,bold=True)
   gray=lambda v:(255-v,)*3 if neg else (v,)*3
   d.d.rectangle((x,222,x+380,450),fill=gray(220),outline=INK,width=3)
   d.d.ellipse((x+240,250,x+294,304),fill=gray(250))
   d.d.polygon([(x,433),(x+125,283),(x+225,405),(x+300,335),(x+380,429),(x+380,450),(x,450)],fill=gray(45))
   d.d.rectangle((x+130,376,x+198,449),fill=gray(155));d.d.polygon([(x+115,378),(x+164,340),(x+213,378)],fill=gray(80))
  d.arrow((452,335),(506,335),ORANGE,4)
  d.foot('Scène géométrique inventée : les zones claires deviennent sombres, et inversement.')
 elif t=='Navigateur Web':
  d.t('Le navigateur affiche les pages du Web',480,126,27,bold=True)
  d.rect((55,174,560,470),WHITE,BLUE)
  d.d.rectangle((67,187,548,243),fill=LIGHT);d.t('↶    ↻',120,216,25,BLUE,True);d.box((190,193,538,237),'https://exemple.test',WHITE,LINE,21)
  d.t('Page exemple',307,280,31,bold=True)
  for i,w in enumerate((370,277,328)):d.d.rounded_rectangle((91,330+i*33,91+w,344+i*33),7,fill=LINE)
  d.box((681,235,904,400),'Serveur Web\nPage et ressources',PALE,GREEN,25)
  d.arrow((565,281),(676,281),BLUE,4);d.arrow((676,343),(565,343),GREEN,4)
  d.foot('Logiciel générique, adresse fictive ; aucune interface propriétaire reproduite.')
 elif t=='Pression':
  d.t('Même force, surfaces de contact différentes',480,126,28,bold=True)
  for x,w,lab in [(250,92,'Surface petite'),(710,272,'Surface grande')]:
   d.arrow((x,178),(x,275),ORANGE,7);d.t('F',x+35,210,29,ORANGE,True)
   d.d.rectangle((x-w/2,280,x+w/2,380),fill=LIGHT,outline=BLUE,width=4)
   d.line((x-180,383),(x+180,383),INK,5);d.line((x-w/2,389),(x+w/2,389),GREEN,8)
   d.t(lab,x,417,26,bold=True);d.t('Pression plus forte' if w<100 else 'Pression plus faible',x,461,25,ORANGE if w<100 else GREEN,bold=True)
  d.foot('Pression moyenne p = F/S, avec la force normale F et la surface S.')
 elif t=='Pression atmosphérique':
  d.t('L’air exerce une pression qui diminue avec l’altitude',480,126,26,bold=True)
  d.d.rectangle((68,166,515,468),fill='#e8f4fa',outline=BLUE,width=3)
  d.d.polygon([(68,468),(220,310),(290,367),(406,226),(515,468)],fill='#b9ccae',outline=GREEN)
  for yi,num in [(200,5),(260,8),(320,12),(380,17),(440,20)]:
   for j in range(num):
    x=82+((j*97+yi*13)%412)
    # Omit markers lying on terrain right side near high elevations.
    if (x<180 or yi<226 or x>460 and yi<350):d.circ(x,yi,3,BLUE,BLUE,1)
  d.line((516,228),(580,228),LINE,3);d.box((584,188,903,266),'En altitude :\nmoins de pression',LIGHT,BLUE,26)
  d.line((516,438),(580,438),LINE,3);d.box((584,398,903,476),'Au niveau de la mer :\nplus de pression',PEACH,ORANGE,25)
  d.foot('La colonne d’air située au-dessus du point est moins importante quand l’altitude augmente.')
 elif t=='Proéminence':
  d.t('Exemple fictif d’un relief',480,115,26,bold=True)
  pts=[(65,462),(130,400),(225,234),(298,321),(398,350),(495,264),(665,190),(745,254),(890,462)]
  d.d.polygon([*pts,(890,490),(65,490)],fill='#dce7d3',outline=GREEN)
  d.line((225,234),(430,234),ORANGE,3);d.line((398,350),(430,350),ORANGE,3)
  d.arrow((430,286),(430,238),ORANGE,4);d.arrow((430,294),(430,345),ORANGE,4)
  d.t('Sommet : 1 800 m',220,201,23,bold=True);d.t('Sommet plus haut',682,154,23,bold=True)
  d.t('Col : 1 200 m',398,381,23,bold=True)
  d.box((492,390,860,450),'1 800 − 1 200 = 600 m',PEACH,ORANGE,27)
  d.foot('La proéminence mesure la hauteur du sommet au-dessus du col-clé vers un sommet supérieur.')
 elif t=='Pupille (œil)':
  d.t('L’ouverture au centre de l’iris laisse entrer la lumière',480,128,26,bold=True)
  for x,r,lab in [(245,31,'Lumière forte'),(715,84,'Lumière faible')]:
   d.circ(x,320,145,WHITE,INK,4);d.circ(x,320,117,'#7daaa0',GREEN,3)
   for k in range(36):
    aa=k*math.pi/18;d.line((x+(r+4)*math.cos(aa),320+(r+4)*math.sin(aa)),(x+110*math.cos(aa),320+110*math.sin(aa)),GREEN,2)
   d.circ(x,320,r,INK,INK,2);d.t(lab,x,490,28,bold=True)
   d.line((x,320-r),(x+95,174),ORANGE,3);d.t('Pupille',x+103,154,23,ORANGE,True)
  d.foot('Réaction habituelle à la lumière ; le cercle sombre représente l’ouverture de la pupille.')
 elif t=='Quatre éléments':
  d.t('Une ancienne conception philosophique',480,128,29,bold=True)
  for x,y,lab,col in [(245,250,'Eau',LIGHT),(715,250,'Air',WHITE),(245,412,'Terre',PALE),(715,412,'Feu',PEACH)]:
   d.rect((x-164,y-65,x+164,y+65),col,ORANGE if lab=='Feu' else BLUE)
   ix=x-85;d.t(lab,x+30,y,35,bold=True)
   if lab=='Eau':
    d.d.polygon([(ix,y-43),(ix-29,y+2),(ix+29,y+2)],fill=BLUE);d.circ(ix,y+5,29,BLUE,BLUE,1)
   elif lab=='Air':
    for k in range(3):d.line((ix-36,y-25+k*23),(ix+25,y-25+k*23),BLUE,5);d.d.arc((ix+14,y-39+k*23,ix+42,y-12+k*23),270,80,fill=BLUE,width=5)
   elif lab=='Terre':
    d.d.polygon([(ix-42,y+32),(ix-10,y-35),(ix+18,y-5),(ix+35,y+32)],fill=GREEN)
   else:
    d.d.polygon([(ix-27,y+37),(ix-42,y+7),(ix-21,y-20),(ix-9,y+1),(ix+12,y-43),(ix+35,y+5),(ix+25,y+37)],fill=ORANGE)
  
  d.foot('Modèle historique de philosophie naturelle ; ce n’est pas une classification scientifique moderne.')
 elif t=='Roche magmatique':
  d.t('Deux chemins de solidification du magma',480,125,28,bold=True)
  d.box((318,170,642,234),'Magma',PEACH,ORANGE,31)
  d.arrow((400,238),(243,301),ORANGE);d.arrow((560,238),(717,301),ORANGE)
  for x,lab,sub in [(245,'Refroidissement lent\nen profondeur','Roche plutonique\nExemple : granite'),(715,'Refroidissement rapide\nprès de la surface','Roche volcanique\nExemple : basalte')]:
   d.box((x-178,304,x+178,382),lab,LIGHT,BLUE,25);d.arrow((x,385),(x,420),GREEN,4);d.box((x-178,423,x+178,503),sub,PALE,GREEN,25)
  d.foot('Schéma de principe ; la vitesse de refroidissement influence la taille des cristaux.')
 elif t=='Solstice':
  d.t('L’axe terrestre garde presque la même orientation',480,125,27,bold=True)
  d.circ(480,305,65,'#efbb53',ORANGE,4);d.t('Soleil',480,305,27,bold=True)
  for cx,lab,sub in [(220,'Juin','Été au nord'),(740,'Décembre','Hiver au nord')]:
   d.circ(cx,305,105,LIGHT,BLUE,4)
   # Parallel north axes pointing up-right at both solstices.
   dx=48;dy=115;d.line((cx-dx,305+dy),(cx+dx,305-dy),GREEN,5);d.t('N',cx+dx+16,305-dy-11,23,GREEN,True)
   d.line((cx-96,305-40),(cx+96,305+40),LINE,3)
   d.t(lab,cx,450,29,bold=True);d.t(sub,cx,490,24,ORANGE if cx<480 else BLUE,bold=True)
  for y in (268,305,342):
   d.arrow((410,y),(333,y),ORANGE,3);d.arrow((550,y),(627,y),ORANGE,3)
  d.foot('L’orientation vers le Soleil détermine le jour le plus long ou le plus court ; tailles non à l’échelle.')
 elif t=='Son stéréophonique':
  d.t('Deux canaux pour donner une impression d’espace',480,128,27,bold=True)
  for x,lab in [(150,'Gauche'),(810,'Droite')]:
   d.rect((x-55,205,x+55,345),LIGHT,BLUE,12,4);d.circ(x,243,18,WHITE,INK,3);d.circ(x,302,31,WHITE,INK,3);d.t(lab,x,379,26,bold=True)
  # Listening position, top view.
  d.circ(480,396,58,PALE,GREEN,3);d.circ(422,397,13,PALE,GREEN,3);d.circ(538,397,13,PALE,GREEN,3)
  d.d.polygon([(464,342),(496,342),(480,325)],fill=GREEN)
  d.arrow((210,291),(424,375),BLUE,5);d.arrow((750,291),(536,375),ORANGE,5)
  d.t('Canal G',315,307,23,BLUE,True);d.t('Canal D',645,307,23,ORANGE,True)
  d.t('Auditeur',480,478,26,bold=True)
  d.foot('Deux signaux distincts peuvent créer une impression de direction. Schéma vu du dessus.')
 elif t=='Spéciation':
  d.t('Un mécanisme possible : l’isolement géographique',480,125,26,bold=True)
  d.box((324,165,636,225),'Population ancestrale',LIGHT,BLUE,27)
  d.arrow((400,229),(249,287),BLUE);d.arrow((560,229),(711,287),BLUE)
  d.box((62,292,438,360),'Population A',PALE,GREEN,28);d.box((522,292,898,360),'Population B',PEACH,ORANGE,28)
  d.line((480,271),(480,500),LINE,8);d.t('Barrière',480,248,20,GRAY,True)
  for x,col,lab in [(250,GREEN,'Espèce A'),(710,ORANGE,'Espèce B')]:
   d.arrow((x,366),(x,429),col,5);d.box((x-160,433,x+160,494),lab,WHITE,col,27)
   d.t('Évolution',x+75,396,20,col,True)
  d.foot('Au fil des générations, des différences peuvent conduire à un isolement reproductif ; pas systématique.')
 elif t=='Temps de pose':
  d.t('Un objet en mouvement pendant l’exposition',480,126,27,bold=True)
  for x,long,lab,sub in [(65,False,'Pose courte','Mouvement figé'),(510,True,'Pose plus longue','Traînée de mouvement')]:
   d.t(lab,x+190,185,28,bold=True)
   d.d.rectangle((x,225,x+380,430),fill='#e8f4fa',outline=BLUE,width=3)
   d.line((x+30,390),(x+350,390),INK,4)
   if long:
    for j in range(11):
     z=x+30+j*25;v=220-11*j;d.circ(z+40,330,25,(max(v,65),min(v+24,246),min(v+35,255)),None,0)
   else:d.circ(x+190,330,28,BLUE,BLUE,2)
   d.t(sub,x+190,470,27,bold=True)
  d.foot('Exemple schématique à vitesse identique. Ce n’est pas une photographie réelle.')
 elif t=='Triangulation':
  d.t('Déterminer un point à partir d’une base et de deux angles',480,128,26,bold=True)
  A=(120,450);B=(664,450);C=(398,192)
  d.line(A,B,INK,5);d.line(A,C,BLUE,5);d.line(B,C,BLUE,5)
  for p,lab,off in [(A,'A',(-27,22)),(B,'B',(27,22)),(C,'C',(0,-32))]:
   d.circ(*p,10,ORANGE,ORANGE,2);d.t(lab,p[0]+off[0],p[1]+off[1],27,bold=True)
  d.d.arc((A[0]-63,A[1]-63,A[0]+63,A[1]+63),317,360,fill=ORANGE,width=5)
  d.d.arc((B[0]-63,B[1]-63,B[0]+63,B[1]+63),180,224,fill=ORANGE,width=5)
  d.t('Angle α',224,428,21,ORANGE,bold=True);d.t('Angle β',561,428,21,ORANGE,bold=True)
  d.t('Base connue AB',392,486,27,bold=True);d.box((713,197,902,358),'Point C\nà localiser',PEACH,ORANGE,27)
  d.foot('Principe géométrique de la triangulation ; ici un triangle plan simplifié.')
 elif t=='Ventilation':
  d.t('Entrée et sortie de l’air, lors de la respiration',480,128,27,bold=True)
  for x,ex,lab in [(245,False,'Inspiration'),(715,True,'Expiration')]:
   d.t(lab,x,180,28,bold=True)
   d.line((x,230),(x,280),BLUE,14)
   for sign in (-1,1):
    cx=x+sign*64;d.d.ellipse((cx-57,273,cx+57,405 if ex else 430),fill=LIGHT,outline=BLUE,width=4)
    d.line((x,280),(cx,320),BLUE,8)
   d.d.arc((x-145,377 if ex else 416,x+145,460 if ex else 445),182,358,fill=ORANGE,width=8)
   d.t('Diaphragme',x,480,23,ORANGE,True)
   if ex:d.arrow((x+20,262),(x+20,215),GREEN,4)
   else:d.arrow((x+20,215),(x+20,262),GREEN,4)
  d.foot('Schéma anatomique simplifié : en inspiration le diaphragme s’abaisse, en expiration il remonte.')
 elif t=='Zone économique exclusive':
  d.t('Les espaces maritimes mesurés depuis la ligne de base',480,112,25,bold=True)
  d.d.rectangle((60,180,900,410),fill='#dceef6',outline=BLUE,width=3)
  d.d.polygon([(60,180),(180,180),(210,245),(183,306),(210,360),(190,410),(60,410)],fill='#d8ddbd',outline=GREEN)
  d.d.rectangle((214,180,296,410),fill='#8ab8d2',outline=BLUE)
  d.d.rectangle((297,180,720,410),fill='#b9daeb',outline=BLUE)
  d.line((214,166),(214,432),INK,4);d.line((296,180),(296,410),BLUE,4);d.line((720,166),(720,430),INK,4)
  d.line((253,250),(253,222),INK,2);d.box((226,184,413,221),'Mer territoriale',WHITE,BLUE,19)
  d.t('ZEE',510,275,45,BLUE,True);d.t('Droits sur les ressources',510,326,23,bold=True)
  d.lines('Haute\nmer',810,280,25,INK,True,gap=35)
  d.t('Terre',126,300,26,bold=True);d.t('Ligne de base',214,149,20,bold=True)
  d.arrow((214,445),(720,445),ORANGE,4);d.t('Jusqu’à 200 milles marins',467,485,26,ORANGE,bold=True)
  d.foot('Limite maximale prévue par la Convention de l’ONU sur le droit de la mer ; schéma non proportionnel.')
 else:raise KeyError(t)
 return d
if __name__=='__main__':
 titles=json.loads(Path(sys.argv[1]).read_text());out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
 for t,file in titles.items():draw(t).save(out/file)
 print(len(titles),'schémas originaux')
