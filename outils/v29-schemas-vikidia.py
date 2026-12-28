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
 if t=='Acrostiche':
  d.rect((115,112,850,496),WHITE,LINE);d.t('Un exemple : LUNE',480,139,27,GRAY,bold=True)
  for i,(l,rest) in enumerate([('L','a nuit descend sans bruit.'),('U','n rayon glisse sur les toits.'),('N','os rêves s’envolent doucement.'),('E','t le ciel garde ses étoiles.')]):
   y=205+i*75;d.box((144,y-27,211,y+27),l,PEACH,ORANGE,34);d.t(rest,235,y,30,anchor='lm',maxw=570)
  d.foot('Les premières lettres, lues de haut en bas, forment LUNE. Exemple original.')
 elif t=='Analogie':
  d.box((60,180,405,325),'Racines\n→ arbre',PALE,GREEN,33);d.box((555,180,900,325),'Fondations\n→ maison',PEACH,ORANGE,33);d.t('comme',480,255,31,GRAY,bold=True);d.line((232,334),(232,380),GREEN);d.line((728,334),(728,380),ORANGE);d.box((125,382,835,469),'Même relation : soutenir et stabiliser',LIGHT,BLUE,30);d.foot('L’analogie rapproche deux situations par une relation commune.')
 elif t=='Analyse (mathématiques)':
  x0,y0=120,475; sx,sy=150,34;d.arrow((x0,475),(835,475),INK);d.arrow((x0,475),(x0,112),INK);d.t('x',852,475,26);d.t('y',120,99,26)
  for x in range(1,5):d.line((x0+x*sx,468),(x0+x*sx,482),INK,3);d.t(str(x),x0+x*sx,502,21)
  for y in (2,4,6,8,10):d.line((113,y0-y*sy),(127,y0-y*sy),INK,3);d.t(str(y),85,y0-y*sy,21)
  pts=[(x0+x*sx,y0-x*x*sy) for x in [i/100 for i in range(0,320)]];d.d.line(pts,fill=BLUE,width=6);p=(x0+2*sx,y0-4*sy);d.line((p[0],y0),p,ORANGE,3);d.line((x0,p[1]),p,ORANGE,3);d.circ(*p,9,ORANGE,ORANGE);d.box((500,115,870,211),'f(x) = x²\nQuand x → 2, f(x) → 4',LIGHT,BLUE,26);d.foot('Exemple : étudier une limite et le comportement d’une fonction.')
 elif t=='Blockchain':
  for i in range(3):
   x=50+i*310;d.rect((x,155,x+240,445),LIGHT if i<2 else PALE,BLUE if i<2 else GREEN);d.t('Bloc '+str(i+1),x+120,195,31,bold=True);d.t('Données',x+120,247,26);d.line((x+22,277),(x+218,277),LINE,2);d.lines('Empreinte : '+['A1','B2','C3'][i]+'\nPrécédent : '+['—','A1','B2'][i],x+120,335,25,gap=45,maxw=220)
   if i<2:d.arrow((x+243,300),(x+305,300),ORANGE)
  d.foot('Chaque bloc référence le précédent. Empreintes abrégées fictives.')
 elif t=='Capitale (lettre)':
  d.t('MAJUSCULES',250,145,29,BLUE,bold=True);d.t('minuscules',710,145,29,GREEN,bold=True)
  for i,(a,b) in enumerate(zip('ABÇÉ','abçé')):
   y=220+i*70;d.box((100,y-29,400,y+29),a,LIGHT,BLUE,42);d.box((560,y-29,860,y+29),b,PALE,GREEN,42);d.line((414,y),(546,y),LINE,3)
  d.foot('Une capitale est une lettre majuscule : A, B, Ç, É…')
 elif t=='Citation':
  d.box((94,125,866,222),'Lina déclare : Le vent se lève.',PALE,GREEN,34);d.arrow((480,225),(480,289),ORANGE);d.rect((94,294,866,474),WHITE,BLUE);d.t('Lina a dit :',130,332,29,anchor='lm');d.t('« Le vent se lève. »',480,402,41,BLUE,bold=True);d.foot('Une citation reprend des mots exacts et identifie leur origine. Exemple fictif.')
 elif t=='Construction à la règle et au compas':
  O=(480,309);r=178;d.circ(*O,r,None,BLUE,5);d.circ(*O,7,INK,INK);d.t('O',455,335,27,bold=True);P=(658,309);d.line(O,P,ORANGE,4);d.t('rayon r',569,282,27,ORANGE,bold=True);d.circ(*P,6,ORANGE,ORANGE);top=(560,110);d.line(O,top,GRAY,10);d.line(top,P,GRAY,10);d.circ(*top,12,WHITE,INK,4);d.t('compas',725,130,27,GRAY);d.t('cercle',219,310,30,BLUE,bold=True);d.line((288,310),(302,310),BLUE,4);d.foot('Le compas trace tous les points à la même distance du centre O.')
 elif t=='Écho':
  d.d.rectangle((745,125,820,474),fill='#c4cbd0',outline=GRAY,width=3);d.t('Obstacle',782,104,27,bold=True);d.circ(155,215,42,PEACH,ORANGE,4);d.line((155,258),(155,375),INK,8);d.line((155,375),(95,443),INK,6);d.line((155,375),(211,443),INK,6);d.line((155,295),(225,311),INK,5);d.t('Source sonore',170,475,25,bold=True);d.arrow((230,240),(731,240),BLUE,7);d.t('Son émis',490,209,29,BLUE,bold=True);d.arrow((731,337),(230,337),ORANGE,7);d.t('Son réfléchi (écho)',480,375,29,ORANGE,bold=True);d.foot('Le son rebondit sur un obstacle et revient avec un retard.')
 elif t in ('Effet Joule','Loi de Joule'):
  if t=='Effet Joule':
   d.arrow((70,306),(225,306),BLUE,7);d.arrow((730,306),(880,306),BLUE,7);d.t('courant',150,261,27,BLUE,bold=True);d.rect((230,224,730,388),PEACH,ORANGE);pts=[(250,306)]+[(265+i*25,306+(45 if i%2 else -45)) for i in range(18)]+[(710,306)];d.d.line(pts,fill=ORANGE,width=6)
   for x in (330,480,630):d.arrow((x,218),(x,145),ORANGE,5)
   d.t('chaleur',480,113,29,ORANGE,bold=True);d.t('Résistance électrique',480,446,34,bold=True);d.foot('Le passage du courant dans un matériau résistif produit de la chaleur.')
  else:
   d.t('P = R × I²',480,149,50,BLUE,bold=True);d.t('Exemple fictif, R = 2 Ω',480,214,28,GRAY);d.t('I = 1 A',85,300,30,anchor='lm');d.rect((310,265,430,330),LIGHT,BLUE,10);d.t('2 W',445,300,29,BLUE,True,anchor='lm');d.t('I = 2 A',85,419,30,anchor='lm');d.rect((310,384,790,449),PEACH,ORANGE,10);d.t('8 W',805,419,29,ORANGE,True,anchor='lm');d.foot('Si R reste constante et I double, la puissance thermique est multipliée par quatre.')
 elif t=='Conducteur (électricité)':
  for y,material,color,lit in [(213,'Métal (conducteur)',GREEN,True),(419,'Plastique (isolant)',ORANGE,False)]:
   d.rect((55,y-87,905,y+87),WHITE,LINE);d.t(material,287,y-45,27,color,bold=True);d.line((100,y+22),(225,y+22),BLUE,5);d.box((225,y-8,470,y+53),'passage' if lit else 'blocage',PALE if lit else PEACH,color,26);d.line((470,y+22),(713,y+22),BLUE if lit else LINE,5);d.circ(766,y+20,36,'#ffdb68' if lit else '#e4e6e5',color,4);d.t('lampe allumée' if lit else 'lampe éteinte',766,y-44,22,color,bold=True)
  d.foot('Dans un circuit simple : le conducteur laisse passer le courant, l’isolant le bloque.')
 elif t=="Infiltration de l'eau dans le sol":
  d.d.rectangle((75,116,885,210),fill=LIGHT);d.d.rectangle((75,210,885,365),fill='#d8b88d');d.d.rectangle((75,365,885,490),fill='#ac906d');d.t('Pluie',155,143,28,BLUE,bold=True);d.t('Sol perméable',800,240,26,INK,bold=True,maxw=170)
  for x in (252,398,548,690):d.arrow((x,128),(x,200),BLUE,5);d.arrow((x,225),(x,345),BLUE,5);d.arrow((x,369),(x,467),BLUE,5)
  d.t('Eau infiltrée',197,444,27,INK,bold=True);d.foot('L’eau traverse les pores du sol sous l’effet de la gravité.')
 elif t=='Horst et graben':
  d.d.polygon([(90,220),(300,220),(365,385),(595,385),(660,220),(870,220),(870,495),(90,495)],fill='#d4b28d',outline=INK,width=4);d.d.polygon([(300,220),(365,385),(365,495),(240,495)],fill='#e8ca9d',outline=ORANGE,width=4);d.d.polygon([(660,220),(595,385),(595,495),(720,495)],fill='#e8ca9d',outline=ORANGE,width=4);d.t('Horst',190,185,31,bold=True);d.t('Zone surélevée',190,151,23);d.t('Graben',480,350,31,bold=True);d.t('Fossé effondré',480,430,27);d.arrow((430,170),(260,170),BLUE);d.arrow((530,170),(700,170),BLUE);d.arrow((480,204),(480,312),ORANGE,5);d.foot('Extension de la croûte et déplacement des blocs le long de failles normales.')
 elif t=='Pointeur':
  d.box((60,180,390,392),'Pointeur p\ncontient 0x1000',LIGHT,BLUE,30);d.arrow((396,286),(568,286),ORANGE,7);d.rect((575,145,900,432),WHITE,GREEN);d.t('Mémoire',737,190,28,GREEN,bold=True);d.box((605,245,870,347),'Adresse : 0x1000\nValeur : 42',PALE,GREEN,27);d.foot('Un pointeur contient une adresse, pas directement la valeur. Adresses fictives.')
 elif t=='Polarisation de la lumière':
  d.t('Avant le filtre',210,140,28,bold=True);d.t('Après le filtre',750,140,28,bold=True)
  def double(a,b,c):d.arrow(a,b,c,5);d.arrow(b,a,c,5)
  double((215,195),(215,384),BLUE);double((120,290),(310,290),GREEN);double((145,220),(285,360),ORANGE)
  d.rect((405,175,555,410),PEACH,ORANGE)
  for x in range(430,541,25):d.line((x,195),(x,390),ORANGE,4)
  d.t('Filtre vertical',480,443,25,ORANGE,bold=True)
  double((750,195),(750,384),BLUE)
  d.lines('Oscillations dans\nplusieurs directions',215,435,23,gap=32,maxw=300)
  d.lines('Oscillation verticale\ntransmise',750,435,23,gap=32,maxw=300)
  d.foot('Vue dans le plan transversal : le polariseur sélectionne une direction d’oscillation.')
 elif t=='Préquelle':
  d.t('Ordre de l’histoire',115,147,30,bold=True,anchor='lm');d.arrow((100,228),(870,228),INK);d.box((135,184,378,273),'Film B',PEACH,ORANGE);d.box((580,184,825,273),'Film A',LIGHT,BLUE);d.t('Événements antérieurs',255,308,24,ORANGE,bold=True);d.t('Ordre de publication',115,365,30,bold=True,anchor='lm');d.arrow((100,450),(870,450),INK);d.box((135,407,378,493),'Film A',LIGHT,BLUE);d.box((580,407,825,493),'Film B',PEACH,ORANGE);d.foot('B est la préquelle : publiée après A, son histoire se déroule avant A. Exemple fictif.')
 elif t=='Pyramide des âges':
  d.t('Exemple de population fictive',480,115,26,GRAY,bold=True);d.t('Hommes',270,162,28,BLUE,True);d.t('Femmes',690,162,28,ORANGE,True);d.line((480,187),(480,496),INK,3)
  for i,(age,h,f) in enumerate([('80+',29,55),('60–79',99,130),('40–59',158,169),('20–39',194,180),('0–19',230,222)]):
   y=191+i*60;d.d.rectangle((446-h,y,446,y+42),fill=BLUE);d.d.rectangle((514,y,514+f,y+42),fill=ORANGE);d.rect((450,y,510,y+42),BG,BG,4);d.t(age,480,y+21,19,bold=True)
  d.foot('La largeur d’une barre représente un effectif relatif dans une classe d’âge.')
 elif t=='Taxinomie':
  labs=[('Règne','Animalia'),('Embranchement','Chordata'),('Classe','Mammalia'),('Ordre','Carnivora'),('Famille','Felidae'),('Genre','Felis'),('Espèce','Felis catus')]
  for i,(rank,name) in enumerate(labs):
   y=114+i*58;d.t(rank,75,y+20,24,GRAY,True,anchor='lm',maxw=244);d.box((330+i*21,y,900-i*17,y+44),name,PALE if i==6 else LIGHT,GREEN if i==6 else BLUE,25)
  d.foot('Exemple de classification emboîtée du chat domestique, du règne à l’espèce.')
 elif t=='Révolution de la Terre autour du Soleil':
  d.d.ellipse((140,150,820,480),outline=BLUE,width=5);d.circ(480,315,57,'#ffcf55',ORANGE,5);d.t('Soleil',480,315,26,bold=True)
  for x,y in [(480,150),(820,315),(480,480),(140,315)]:d.circ(x,y,18,BLUE,INK,3)
  d.arrow((580,160),(642,181),BLUE,5);d.arrow((755,420),(700,452),BLUE,5);d.arrow((380,471),(318,450),BLUE,5);d.arrow((190,220),(238,190),BLUE,5);d.t('Terre',851,275,26,BLUE,bold=True);d.t('Un tour ≈ 1 an',480,113,29,BLUE,bold=True);d.foot('Orbite schématique : distances et tailles ne sont pas à l’échelle.')
 elif t in ('Crétacé supérieur','Trias supérieur'):
  start,end,before,after=('100,5','66','Crétacé inférieur','Paléogène') if t=='Crétacé supérieur' else ('237','201,3','Trias moyen','Jurassique inférieur');d.t('Il y a des millions d’années (Ma)',480,145,29,GRAY,bold=True);d.arrow((65,313),(900,313),INK,4);d.box((70,213,268,283),before,WHITE,LINE,23);d.box((268,195,690,300),t,PEACH,ORANGE,33);d.box((690,213,890,283),after,WHITE,LINE,23)
  for x,label in [(268,start),(690,end)]:d.line((x,301),(x,349),INK,4);d.t(label+' Ma',x,381,31,bold=True)
  d.t('Plus ancien',145,447,24,GRAY);d.t('Plus récent',814,447,24,GRAY);d.foot('Repère dans les temps géologiques. Axe schématique ; dates arrondies.')
 elif t=='Unités de longueur utilisées en astronomie':
  for i,(a,b) in enumerate([('1 unité astronomique','≈ 149,6 millions de km'),('1 année-lumière','≈ 9 460 milliards de km'),('1 parsec','≈ 3,26 années-lumière')]):
   y=123+i*132;d.rect((62,y,898,y+110),[LIGHT,PALE,PEACH][i],[BLUE,GREEN,ORANGE][i]);d.t(a,105,y+30,30,bold=True,anchor='lm');d.t(b,105,y+79,28,GRAY,anchor='lm')
  d.foot('Trois unités de distance astronomiques ; valeurs arrondies.')
 elif t=='Prénom':
  d.rect((83,154,877,436),WHITE,LINE);d.t('Camille',310,265,57,BLUE,bold=True);d.t('Martin',650,265,57,GREEN,bold=True);d.line((160,316),(460,316),BLUE,6);d.line((505,316),(795,316),GREEN,6);d.t('Prénom',310,363,33,BLUE,bold=True);d.t('Nom de famille',650,363,30,GREEN,bold=True);d.foot('Exemple fictif : le prénom distingue une personne au sein de sa famille.')
 elif t=='Licence libre':
  d.box((65,207,305,365),'Œuvre\nsous licence libre',LIGHT,BLUE,28);d.arrow((311,285),(404,285),ORANGE,5)
  for i,x in enumerate(['Utiliser','Étudier','Modifier','Partager']):d.box((425+(i%2)*237,145+(i//2)*166,645+(i%2)*237,280+(i//2)*166),x,PALE,GREEN,30)
  d.foot('Les droits accordés s’exercent en respectant les conditions de la licence.')
 elif t=='Site Web':
  d.box((330,120,630,213),'Page d’accueil',LIGHT,BLUE,30)
  for x,title in [(190,'Fiches'),(480,'Bibliothèque'),(770,'Contact')]:d.arrow((480,219),(x,333),BLUE,4);d.box((x-120,340,x+120,433),title,PALE,GREEN,27)
  d.t('Liens entre les pages',480,480,29,GRAY,bold=True);d.foot('Un site web rassemble des pages reliées par des liens hypertextes. Exemple fictif.')
 elif t=='Intercommunalité':
  for x,label in [(180,'Commune A'),(480,'Commune B'),(780,'Commune C')]:d.box((x-126,125,x+126,215),label,LIGHT,BLUE,27);d.arrow((x,220),(480,323),BLUE)
  d.box((165,332,795,456),'Services partagés\nCollecte des déchets • piscine • transports',PALE,GREEN,29);d.foot('Des communes coopèrent pour organiser certains services. Exemple schématique.')
 elif t=='Homéostasie':
  d.box((315,115,645,200),'Température interne',LIGHT,BLUE,29);d.arrow((480,205),(480,261),BLUE);d.box((330,268,630,345),'Régulation',PEACH,ORANGE,31)
  d.arrow((325,306),(200,306),ORANGE);d.arrow((635,306),(760,306),ORANGE);d.box((55,365,430,464),'S’il fait chaud :\ntranspiration',PALE,GREEN,27);d.box((530,365,905,464),'S’il fait froid :\nfrissons',PALE,GREEN,27);d.arrow((200,310),(200,358),BLUE);d.arrow((760,310),(760,358),BLUE);d.foot('L’organisme compense les variations pour maintenir un équilibre interne.')
 elif t=='Box-office':
  d.t('Entrées au cinéma : exemple fictif',480,129,28,GRAY,bold=True)
  for i,(name,val) in enumerate([('Film A',800),('Film B',500),('Film C',300)]):
   y=202+i*105;d.t(name,90,y+27,29,bold=True,anchor='lm');d.rect((285,y,285+val*.65,y+57),[LIGHT,PALE,PEACH][i],[BLUE,GREEN,ORANGE][i],8);d.t(str(val),305+val*.65,y+27,28,bold=True,anchor='lm')
  d.foot('Le box-office classe les films selon les entrées ou les recettes, suivant le pays.')
 else:
  classes={'Toute petite section':'TPS','Petite section':'PS','Moyenne section':'MS','Grande section':'GS','Cours préparatoire':'CP','Cours élémentaire 1re année':'CE1','Cours élémentaire 2e année':'CE2','Cours moyen 1re année':'CM1','Cours moyen 2e année':'CM2','Classe de sixième française':'6e','Classe de cinquième française':'5e','Classe de quatrième française':'4e','Classe de troisième française':'3e','Classe de première française':'1re'}
  k=classes[t];d.t('Parcours scolaire en France',480,120,27,GRAY,bold=True)
  groups=[('Maternelle',['TPS','PS','MS','GS']),('Élémentaire',['CP','CE1','CE2','CM1','CM2']),('Collège',['6e','5e','4e','3e']),('Lycée',['2de','1re','Tle'])]
  for i,(label,names) in enumerate(groups):
   y=155+i*91;d.t(label,60,y+33,25,bold=True,anchor='lm',maxw=205)
   for j,name in enumerate(names):
    xx=285+j*122;d.box((xx,y,xx+108,y+66),name,PEACH if name==k else WHITE,ORANGE if name==k else LINE,30)
  d.foot('La classe en couleur est celle de cette fiche. TPS : accueil possible avant la PS.')
 return d

def main():
 titles=json.loads(Path(sys.argv[1]).read_text());out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
 for t,file in titles.items():draw(t).save(out/file)
 print(len(titles),'schémas originaux')
if __name__=='__main__':main()
