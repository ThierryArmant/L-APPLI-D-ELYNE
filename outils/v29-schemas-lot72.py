"""15 schémas pédagogiques originaux, lot 72.
CC0 1.0; exemples fictifs, aucune photographie simulée.
Usage: python v29-schemas-lot72.py dossier-sortie
"""
from PIL import Image, ImageDraw, ImageFont
import json, math, sys, hashlib
from pathlib import Path
W,H=960,600
BG='#f7f5ee'; INK='#142f45'; BLUE='#176c9c'; LIGHT='#e5f1f8'
ORANGE='#c96319'; PEACH='#f9ead8'; GREEN='#337b62'; PALE='#e2f1e7'; GRAY='#52646e'; LINE='#bdccd2'; WHITE='#fffefa'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
class D:
 def __init__(self,title):
  self.im=Image.new('RGB',(W,H),BG); self.d=ImageDraw.Draw(self.im)
  self.t(title,480,45,38,bold=True,maxw=890); self.line((50,85),(910,85),LINE,2)
 def t(self,s,x,y,n=28,fill=INK,bold=False,maxw=850):
  f=ImageFont.truetype(FB if bold else F,n)
  while f.getlength(s)>maxw and n>14:n-=1;f=ImageFont.truetype(FB if bold else F,n)
  self.d.text((x,y),s,font=f,fill=fill,anchor='mm')
 def lines(self,s,x,y,n=26,fill=INK,bold=False,gap=36,maxw=850):
  ss=s.split('\n')
  for i,t in enumerate(ss): self.t(t,x,y+i*gap,n,fill,bold,maxw)
 def rect(self,b,fill=WHITE,outline=LINE,r=15,w=3):self.d.rounded_rectangle(b,r,fill=fill,outline=outline,width=w)
 def box(self,b,s,fill=LIGHT,outline=BLUE,n=28,bold=True):
  self.rect(b,fill,outline); x1,y1,x2,y2=b; ll=s.split('\n'); gap=min(39,(y2-y1-14)/len(ll))
  self.lines(s,(x1+x2)//2,(y1+y2)//2-(len(ll)-1)*gap/2,n,bold=bold,gap=gap,maxw=x2-x1-18)
 def line(self,a,b,fill=INK,w=5):self.d.line((a,b),fill=fill,width=w)
 def arrow(self,a,b,fill=BLUE,w=5):
  self.line(a,b,fill,w);dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;s=18
  self.d.polygon([b,(b[0]-s*ux+s*.5*uy,b[1]-s*uy-s*.5*ux),(b[0]-s*ux-s*.5*uy,b[1]-s*uy+s*.5*ux)],fill=fill)
 def circ(self,x,y,r,fill=WHITE,outline=BLUE,w=3):self.d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=w)
 def foot(self,s='Schéma pédagogique original • pas à l’échelle'):
  self.line((50,535),(910,535),LINE,2);self.t(s,480,564,20,GRAY,maxw=860)
 def person(self,x,y,col=BLUE,s=1):
  self.circ(x,y-34*s,20*s,WHITE,col,4)
  self.rect((x-30*s,y-9*s,x+30*s,y+47*s),LIGHT,col,round(10*s),3)
 def laptop(self,x,y):
  self.rect((x-90,y-58,x+90,y+55),LIGHT,BLUE,10,5);self.d.polygon([(x-90,y+56),(x+90,y+56),(x+116,y+75),(x-116,y+75)],fill=BLUE)
 def lock(self,x,y):
  self.d.arc((x-27,y-52,x+27,y+13),180,360,fill=GREEN,width=8)
  self.rect((x-42,y-20,x+42,y+45),PALE,GREEN,10,4);self.circ(x,y+5,7,GREEN,GREEN);self.line((x,y+8),(x,y+24),GREEN,5)

def draw(title):
 d=D(title)
 if title=='Glande thyroïde':
  d.t('Une glande située à l’avant du cou',480,125,30,bold=True)
  d.d.ellipse((189,155,378,299),fill=PEACH,outline=ORANGE,width=3)
  d.d.polygon([(229,277),(338,277),(338,412),(413,456),(445,489),(121,489),(151,456),(229,412)],fill=PEACH,outline=ORANGE,width=3)
  d.rect((266,285,306,482),LIGHT,BLUE,10,3)
  for y in range(318,475,19):d.line((269,y),(303,y),BLUE,2)
  d.d.ellipse((215,327,273,420),fill='#b84240',outline='#872d2c',width=3)
  d.d.ellipse((299,327,357,420),fill='#b84240',outline='#872d2c',width=3)
  d.rect((263,365,309,386),'#b84240','#872d2c',6,2)
  d.arrow((350,351),(500,302),ORANGE,4);d.t('Thyroïde',685,302,31,ORANGE,True)
  d.arrow((305,455),(500,455),BLUE,4);d.t('Trachée',685,455,28,BLUE,True)
  d.box((500,175,892,250),'Fabrique des hormones',PALE,GREEN,25)
  d.foot('Schéma anatomique simplifié de face : la glande a deux lobes reliés entre eux.')
 elif title=='Immunosuppression':
  d.t('Une activité du système immunitaire diminuée',480,125,28,bold=True)
  for x,label,col,count in [(245,'Défenses habituelles',GREEN,5),(715,'Défenses réduites',ORANGE,2)]:
   d.rect((x-205,188,x+205,475),WHITE,col)
   d.t(label,x,220,25,col,True)
   d.d.polygon([(x-65,265),(x+65,265),(x+65,344),(x,398),(x-65,344)],fill=PALE if col==GREEN else PEACH,outline=col,width=4)
   for i in range(count):
    dx=(i%3-1)*34;dy=(i//3)*32
    d.circ(x+dx,300+dy,10,col,col)
   d.t('Réponse immunitaire',x,435,23,bold=True)
  d.foot('Illustration symbolique : les défenses peuvent être réduites, notamment dans certains soins médicaux.')
 elif title=='Maladie des os de verre':
  d.t('Ostéogenèse imparfaite : une fragilité des os',480,125,28,bold=True)
  for x,label,col in [(245,'Os',GREEN),(715,'Fragilité osseuse',ORANGE)]:
   d.rect((x-195,180,x+195,476),WHITE,col)
   d.t(label,x,217,27,col,True)
   d.rect((x-31,270,x+31,403),PEACH,ORANGE,12,3)
   for y in [265,408]:
    d.circ(x-26,y,29,PEACH,ORANGE,3);d.circ(x+26,y,29,PEACH,ORANGE,3)
   if col==ORANGE:
    d.line((x-30,333),(x+12,345),LINE,8);d.line((x+12,345),(x-6,364),LINE,8);d.line((x-6,364),(x+31,380),LINE,8)
   d.t('Risque de fracture accru' if col==ORANGE else 'Structure symbolique',x,448,21,bold=True)
  d.foot('Maladie génétique ; la fragilité et ses manifestations varient selon les personnes. Pas à l’échelle.')
 elif title=='Mucoviscidose':
  d.t('Le mucus peut devenir épais et gêner la respiration',480,125,27,bold=True)
  for x,label,col,thick in [(245,'Bronche dégagée',GREEN,13),(715,'Bronche encombrée',ORANGE,45)]:
   d.rect((x-204,185,x+204,478),WHITE,col)
   d.t(label,x,216,25,col,True)
   d.rect((x-130,265,x+130,405),LIGHT,BLUE,23,4)
   d.rect((x-122,273,x+122,273+thick),PEACH,ORANGE,8,2)
   d.rect((x-122,397-thick,x+122,397),PEACH,ORANGE,8,2)
   d.arrow((x-100,335),(x+100,335),BLUE,3 if col==ORANGE else 5)
   d.t('Passage de l’air',x,441,24,bold=True)
  d.foot('Coupe symbolique d’une bronche : le mucus épais réduit le passage. La maladie touche aussi la digestion.')
 elif title=='Péril fécal':
  d.t('Des microbes des selles peuvent atteindre la bouche',480,125,27,bold=True)
  d.box((48,190,255,325),'Selles\ncontaminées',PEACH,ORANGE,25)
  d.arrow((260,257),(326,257),GRAY)
  d.box((334,178,625,339),'Mains, eau ou\naliments souillés',LIGHT,BLUE,25)
  d.arrow((630,257),(706,257),GRAY)
  d.box((714,190,912,325),'Bouche',PEACH,ORANGE,27)
  d.box((139,400,821,486),'Hygiène des mains et eau sûre :\ndes protections essentielles',PALE,GREEN,27)
  d.foot('Schéma de transmission féco-orale. Les microbes peuvent être invisibles à l’œil nu.')
 elif title=='Phobie':
  d.t('Une peur très intense liée à une situation ou un objet',480,125,26,bold=True)
  d.rect((65,188,410,470),WHITE,BLUE)
  d.t('Exemple : hauteur',237,223,25,bold=True)
  d.d.polygon([(120,422),(345,422),(345,305),(224,305),(224,422)],fill=LIGHT,outline=BLUE,width=3)
  d.person(260,280,BLUE,.52)
  d.line((166,312),(166,414),GRAY,3);d.arrow((166,353),(166,312),GRAY,3);d.arrow((166,371),(166,414),GRAY,3)
  d.arrow((419,326),(521,326),GRAY)
  d.rect((530,188,895,470),WHITE,ORANGE)
  d.person(710,291,ORANGE,1.15)
  for j in range(3):d.line((770,245+j*21),(797,235+j*21),ORANGE,4)
  d.lines('Peur intense\nÉvitement possible',710,409,26,bold=True,gap=34)
  d.foot('Exemple fictif, non diagnostique. Une phobie peut perturber la vie quotidienne.')
 elif title=='Maladie chronique':
  d.t('Une maladie qui dure dans le temps',480,125,29,bold=True)
  for y,label,col,length in [(240,'Maladie aiguë',BLUE,195),(414,'Maladie chronique',GREEN,552)]:
   d.t(label,170,y,24,col,True,maxw=240)
   d.arrow((314,y),(897,y),GRAY,3)
   d.rect((315,y-26,315+length,y+26),LIGHT if col==BLUE else PALE,col,10,3)
   d.t('Évolution',315+length/2,y,23,bold=True,maxw=length-12)
  d.t('Temps',878,484,22,GRAY)
  d.foot('Durées illustratives, sans seuil universel. Une maladie chronique nécessite souvent un suivi prolongé.')
 elif title=='Être vivant':
  d.t('Tous les organismes vivants sont faits de cellules',480,125,28,bold=True)
  for x,col,label in [(245,GREEN,'Unicellulaire'),(715,BLUE,'Pluricellulaire')]:
   d.rect((x-204,186,x+204,478),WHITE,col)
   d.t(label,x,230,30,col,True)
   if col==GREEN:
    d.circ(x,327,76,PALE,GREEN,5);d.circ(x,327,22,GREEN,GREEN)
    d.t('Une seule cellule',x,438,24,bold=True)
   else:
    for i in range(4):
     for j in range(3):
      cx=x-75+i*50;cy=285+j*42
      d.circ(cx,cy,24,LIGHT,BLUE,3);d.circ(cx,cy,7,BLUE,BLUE)
    d.t('Plusieurs cellules',x,438,24,bold=True)
  d.foot('Cellules représentées symboliquement ; elles ont des formes et des fonctions très diverses.')
 elif title=='Langues celtiques':
  d.box((286,120,674,187),'Langues celtiques actuelles',WHITE,BLUE,28)
  for x,label,col,children in [(245,'Groupe gaélique',GREEN,['Irlandais','Gaélique écossais','Mannois']),(715,'Groupe brittonique',ORANGE,['Gallois','Breton','Cornique'])]:
   d.arrow((480,190),(x,238),GRAY,4);d.box((x-196,242,x+196,305),label,PALE if col==GREEN else PEACH,col,27)
   for i,lab in enumerate(children):
    d.box((x-167,324+i*60,x+167,375+i*60),lab,WHITE,col,24)
  d.foot('Classification linguistique simplifiée des six langues celtiques insulaires actuelles.')
 elif title=='Polyester':
  d.t('Un polymère contenant des liaisons ester dans sa chaîne',480,125,25,bold=True)
  d.rect((68,168,892,380),WHITE,LINE)
  d.t('R',230,273,40,GRAY,True);d.line((255,273),(308,273),GRAY,5)
  d.t('O',340,273,40,BLUE,True);d.line((366,273),(420,273),BLUE,5)
  d.t('C',449,273,40,BLUE,True);d.line((475,273),(528,273),GRAY,5)
  d.t('R′',568,273,40,GRAY,True)
  d.line((441,252),(441,216),BLUE,4);d.line((456,252),(456,216),BLUE,4);d.t('O',449,197,36,BLUE,True)
  d.rect((306,178,486,310),None,BLUE,7,3)
  d.t('Liaison ester',395,346,26,BLUE,True)
  d.lines('R et R′ : autres groupes\nd’atomes de la chaîne',747,245,20,GRAY,gap=32,maxw=230)
  d.box((170,409,790,480),'Exemples d’usages : fibres textiles, emballages',PALE,GREEN,26)
  d.foot('Dans un polyester, ce type de liaison apparaît plusieurs fois le long de la chaîne.')
 elif title=='Pochoir':
  d.t('Reproduire un motif à travers une ouverture découpée',480,125,26,bold=True)
  def star(cx,cy,r):
   return [(cx+math.cos(-math.pi/2+i*math.pi/5)*(r if i%2==0 else .44*r),cy+math.sin(-math.pi/2+i*math.pi/5)*(r if i%2==0 else .44*r)) for i in range(10)]
  for x,label in [(170,'Pochoir découpé'),(480,'Application'),(790,'Motif obtenu')]:
   d.rect((x-132,190,x+132,460),WHITE,LINE)
   d.t(label,x,421,24,bold=True,maxw=245)
  d.rect((78,223,262,377),BLUE,BLUE,7,2);d.d.polygon(star(170,300,58),fill=WHITE)
  d.rect((388,223,572,377),BLUE,BLUE,7,2);d.d.polygon(star(480,300,58),fill=ORANGE)
  d.d.ellipse((519,211,553,245),fill=ORANGE);d.line((536,212),(571,193),ORANGE,7)
  d.d.polygon(star(790,300,64),fill=ORANGE)
  d.arrow((304,306),(345,306),GRAY,4);d.arrow((614,306),(655,306),GRAY,4)
  d.foot('Exemple original : le motif coloré apparaît après retrait de la feuille ajourée.')
 elif title=='Frazione':
  d.t('En Italie, une localité faisant partie d’une commune',480,125,27,bold=True)
  d.rect((89,180,871,489),PALE,GREEN,16,5);d.t('Commune (comune)',480,215,29,GREEN,True)
  for x,lab,col in [(260,'Centre communal',BLUE),(670,'Frazione',ORANGE)]:
   d.rect((x-144,270,x+144,446),WHITE,col)
   for dx,dy in [(-45,0),(0,-18),(45,8)]:
    xx=x+dx;yy=330+dy;d.rect((xx-17,yy,xx+17,yy+29),LIGHT,col,3,2);d.d.polygon([(xx-23,yy),(xx,yy-20),(xx+23,yy)],fill=col)
   d.t(lab,x,417,25,col,True)
  d.foot('Exemple fictif d’organisation territoriale ; les frazioni appartiennent à une commune.')
 elif title=='Paroisse civile':
  d.t('Un échelon local de l’administration, notamment en Angleterre',480,125,25,bold=True)
  d.rect((75,178,885,489),LIGHT,BLUE,16,4);d.t('Territoire de l’autorité locale',480,215,28,BLUE,True)
  for x,col,lab in [(248,GREEN,'Paroisse A'),(480,ORANGE,'Paroisse B'),(713,GREEN,'Paroisse C')]:
   d.rect((x-104,270,x+104,443),WHITE,col,12,3)
   d.person(x,333,col,.85);d.t(lab,x,411,23,bold=True)
  d.foot('Exemple fictif. Une paroisse civile n’est pas une paroisse religieuse.')
 elif title=='IIe siècle av. J.-C.':
  d.t('De l’année 200 à l’année 101 avant notre ère',480,125,29,bold=True)
  d.arrow((76,307),(898,307),GRAY,5)
  d.rect((287,271,681,342),PALE,GREEN,9,3)
  for x,label in [(90,'250'),(287,'200'),(681,'101'),(685+194,'51')]:
   d.line((x,300),(x,319),GRAY,3);d.t(label,x,370,24,bold=True)
  d.t('IIe siècle av. J.-C.',485,305,27,GREEN,True)
  d.t('IIIe siècle',165,229,24,GRAY);d.t('Ier siècle',790,229,24,GRAY)
  d.box((210,426,750,486),'Le temps avance vers les nombres plus petits',LIGHT,BLUE,25)
  d.foot('Repères de calendrier : les années avant notre ère sont décomptées en ordre décroissant.')
 elif title=='Laniakea':
  d.t('Un immense ensemble de groupes et d’amas de galaxies',480,125,26,bold=True)
  d.rect((75,170,885,488),INK,BLUE,14,4)
  for x,y in [(200,241),(284,290),(337,374),(440,230),(481,300),(540,399),(654,270),(719,343),(785,230)]:
   for j in range(7):
    cx=x+math.cos(j*2.4)*14;cy=y+math.sin(j*2.4)*14
    d.circ(cx,cy,3,WHITE,WHITE,1)
  for a,b in [((236,253),(405,306)),((352,360),(457,315)),((690,273),(554,310)),((705,349),(555,329)),((527,397),(505,345))]:d.arrow(a,b,'#70c8d7',4)
  d.circ(480,321,47,'#1c4963','#70c8d7',2);d.t('Zone',480,314,14,WHITE,True);d.t('d’attraction',480,332,12,WHITE,True,maxw=78)
  d.t('Mouvements des galaxies',480,462,22,WHITE,True)
  d.foot('Schéma symbolique, pas une carte réelle. Laniakea est défini à partir des flux galactiques.')
 else: raise ValueError(title)
 return d.im
TITLES={
 'Glande thyroïde':'v-glande-thyroide.webp','Immunosuppression':'v-immunosuppression.webp',
 'Maladie des os de verre':'v-maladie-des-os-de-verre.webp','Mucoviscidose':'v-mucoviscidose.webp',
 'Péril fécal':'v-peril-fecal.webp','Phobie':'v-phobie.webp','Maladie chronique':'v-maladie-chronique.webp',
 'Être vivant':'v-etre-vivant.webp','Langues celtiques':'v-langues-celtiques.webp','Polyester':'v-polyester.webp',
 'Pochoir':'v-pochoir.webp','Frazione':'v-frazione.webp','Paroisse civile':'v-paroisse-civile.webp',
 'IIe siècle av. J.-C.':'v-iie-siecle-av-j-c.webp','Laniakea':'v-laniakea.webp'
}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
