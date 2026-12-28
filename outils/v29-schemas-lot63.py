"""13 schémas pédagogiques originaux, lot 63.
CC0 1.0; exemples fictifs, aucune photographie simulée.
Usage: python v29-schemas-lot63.py dossier-sortie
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
 if title=='Conformisme':
  d.t('Adopter l’opinion ou le comportement du groupe',480,125,28,bold=True)
  d.rect((80,170,880,483),WHITE,LINE,14,3)
  for x in [220,400,580]:
   d.person(x,309,BLUE,1.1);d.box((x-66,196,x+66,250),'Option A',LIGHT,BLUE,22)
  d.person(760,309,GREEN,1.1);d.box((694,196,826,250),'B → A',PALE,GREEN,26)
  d.arrow((594,405),(738,405),GRAY,4);d.t('Influence du groupe',666,454,24,bold=True)
  d.foot('Exemple fictif : la dernière personne remplace son choix B par A pour suivre le groupe.')
 elif title=='Mensonge':
  d.t('Dire volontairement quelque chose que l’on sait faux',480,125,27,bold=True)
  d.rect((65,187,438,476),WHITE,BLUE,14,3);d.rect((522,187,895,476),WHITE,ORANGE,14,3)
  d.t('Ce que Léa sait',251,223,28,BLUE,True);d.t('Ce que Léa affirme',708,223,28,ORANGE,True)
  d.box((126,265,375,355),'Le cahier est\ndans mon sac.',LIGHT,BLUE,27)
  d.box((583,265,832,355),'Le cahier n’est pas\ndans mon sac.',PEACH,ORANGE,27)
  d.lines('Information connue',251,422,24,bold=True);d.lines('Affirmation contraire',708,422,24,bold=True)
  d.t('≠',480,327,54,GRAY,True)
  d.foot('Exemple fictif. Une erreur de bonne foi n’est pas un mensonge intentionnel.')
 elif title=='Liberté de religion':
  d.t('Chaque personne est libre de ses convictions',480,125,28,bold=True)
  d.rect((48,185,912,473),WHITE,LINE,15,3)
  for x,lab,col in [(195,'Croire',BLUE),(480,'Ne pas croire',GREEN),(765,'Changer de\nconviction',ORANGE)]:
   d.person(x,278,col,1.35);d.box((x-126,366,x+126,447),lab,LIGHT if col==BLUE else PALE if col==GREEN else PEACH,col,27)
  d.foot('Liberté de conscience et de culte ; l’exercice public respecte les limites prévues par la loi.')
 elif title=='Glottophobie':
  d.t('Discriminer une personne à cause de sa façon de parler',480,125,27,bold=True)
  d.person(195,275,BLUE,1.2);d.box((64,365,326,453),'Personne A\nAccent A',LIGHT,BLUE,25)
  d.person(765,275,GREEN,1.2);d.box((634,365,896,453),'Personne B\nAccent B',PALE,GREEN,25)
  d.box((356,190,604,265),'Même message',WHITE,LINE,26)
  d.arrow((264,288),(356,242),BLUE,4);d.arrow((696,288),(604,242),GREEN,4)
  d.box((64,456,326,510),'Acceptée',PALE,GREEN,25);d.box((634,456,896,510),'Rejetée : accent',PEACH,ORANGE,23)
  d.box((348,333,612,433),'Traitement\ninjuste',WHITE,ORANGE,28)
  d.foot('Exemple fictif de discrimination : un accent ou une langue n’enlève rien à la dignité d’une personne.')
 elif title=='Harcèlement scolaire':
  d.t('Une violence qui se répète, face à une victime isolée',480,125,27,bold=True)
  for x,i in [(175,1),(480,2),(785,3)]:
   d.rect((x-130,175,x+130,385),WHITE,ORANGE,15,3);d.t('Jour '+str(i),x,212,24,ORANGE,True)
   d.person(x,295,BLUE,.85);d.box((x-105,332,x+105,370),'Acte blessant',PEACH,ORANGE,20)
  d.arrow((305,271),(347,271),GRAY,4);d.arrow((610,271),(652,271),GRAY,4)
  d.box((135,426,825,502),'En parler à un adulte de confiance',PALE,GREEN,30)
  d.foot('Exemple fictif. Insultes, exclusions ou violences répétées : la victime ne doit pas rester seule.')
 elif title=='Taylorisme':
  d.t('Organiser le travail en opérations précises et chronométrées',480,125,25,bold=True)
  d.box((296,167,664,232),'Étude et préparation des tâches',LIGHT,BLUE,26)
  for i,(label,num) in enumerate([('Préparer',1),('Assembler',2),('Vérifier',3)]):
   x=175+i*305;d.arrow((480,235),(x,275),GRAY,3);d.rect((x-125,280,x+125,471),WHITE,BLUE,14,3)
   d.circ(x,324,26,WHITE,ORANGE,4);d.line((x,324),(x+15,309),ORANGE,4);d.t('Étape '+str(num),x,370,23,GRAY,True);d.t(label,x,426,26,bold=True)
  d.foot('Exemple fictif de division et de mesure des opérations, méthode développée par F. W. Taylor.')
 elif title=='Seuil de pauvreté':
  d.t('En France : un repère souvent fixé à 60 % du niveau de vie médian',480,125,25,bold=True)
  d.t('Exemple fictif : médiane = 2 000 € par mois',480,184,30,bold=True)
  d.rect((95,245,865,318),LIGHT,BLUE,10,3);d.rect((95,245,557,318),PEACH,ORANGE,10,3)
  d.line((557,234),(557,343),ORANGE,5);d.t('1 200 €',557,371,30,ORANGE,True);d.t('2 000 €',865,371,30,BLUE,True)
  d.t('0 €',95,371,26,GRAY,True)
  d.box((104,417,520,490),'Sous le seuil fictif',PEACH,ORANGE,26);d.box((551,417,862,490),'Au-delà du seuil',LIGHT,BLUE,25)
  d.foot('Montants inventés : 60 % × 2 000 € = 1 200 €. L’Insee calcule le niveau de vie par unité de consommation.')
 elif title=='Utopie':
  d.t('Imaginer une société idéale différente de celle qui existe',480,125,27,bold=True)
  d.rect((75,180,405,460),WHITE,LINE,14,3);d.t('Réalité',240,215,29,bold=True)
  for x,h in [(135,65),(216,102),(297,82)]:d.d.rectangle((x,394-h,x+48,394),fill='#b0bfc5',outline=GRAY,width=3)
  d.line((101,395),(379,395),GRAY,4)
  d.arrow((414,320),(546,320),GREEN,5);d.t('Imaginer',480,275,25,GREEN,True)
  d.rect((555,180,885,460),PALE,GREEN,14,3);d.t('Société idéale',720,215,29,GREEN,True)
  for x,l in [(615,'Paix'),(720,'Justice'),(825,'Partage')]:
   d.box((x-46,301,x+46,376),l,WHITE,GREEN,20)
  d.foot('Exemple symbolique : une utopie est une construction imaginaire, parfois porteuse d’un projet de changement.')
 elif title=='Échelle de Beaufort':
  d.t('De 0 à 12 : des degrés d’intensité du vent',480,125,28,bold=True)
  for i,(n,lab,wave,c) in enumerate([('0','Calme',0,BLUE),('4','Jolie brise',7,GREEN),('8','Coup de vent',19,ORANGE),('12','Ouragan',33,'#963e31')]):
   x=135+i*230;d.rect((x-104,177,x+104,485),WHITE,LINE,14,3);d.circ(x,221,31,c,c,2);d.t(n,x,221,37,WHITE,True)
   pts=[(x-81+j,335+wave*math.sin(2*math.pi*j/52)) for j in range(163)]
   d.d.polygon(pts+[(x+81,392),(x-81,392)],fill='#9ccde4');d.d.line(pts,fill=BLUE,width=3)
   d.t(lab,x,442,22,bold=True,maxw=194)
  d.foot('Quelques degrés repères, pas une échelle linéaire de hauteur de vague ; état de la mer illustratif.')
 elif title=='Croûte terrestre':
  d.t('La couche solide la plus externe de la Terre',480,125,28,bold=True)
  d.d.rectangle((70,192,890,490),fill='#eaf4f8',outline=LINE,width=3)
  d.d.polygon([(70,337),(160,335),(250,362),(360,353),(430,335),(430,322),(890,322),(890,490),(70,490)],fill='#f1d0a6',outline=LINE,width=2)
  d.d.polygon([(70,242),(140,214),(220,171),(280,220),(360,251),(430,251),(430,335),(360,353),(250,362),(160,335),(70,337)],fill='#96b187',outline=GREEN,width=3)
  d.d.rectangle((430,251,890,295),fill='#97cce5');d.d.rectangle((430,295,890,322),fill='#7c96a0',outline=GRAY,width=2)
  d.t('Croûte continentale',258,291,23,bold=True,maxw=340);d.t('Océan',661,273,23,BLUE,True)
  d.arrow((765,386),(765,324),GRAY,4);d.t('Croûte océanique',721,411,23,GRAY,True)
  d.t('Manteau',290,438,32,ORANGE,True)
  d.foot('Coupe simplifiée non à l’échelle : croûte continentale généralement plus épaisse que la croûte océanique.')
 elif title=='Cratère météoritique':
  d.t('Une dépression créée par l’impact d’un objet céleste',480,125,27,bold=True)
  for i,x in enumerate([245,715]):
   d.rect((x-194,175,x+194,486),WHITE,LINE,14,3);d.t('Avant l’impact' if i==0 else 'Après l’impact',x,211,27,bold=True)
   if i==0:
    d.d.polygon([(x-172,386),(x+172,386),(x+172,466),(x-172,466)],fill='#d1b28b')
    d.circ(x-20,279,25,GRAY,INK,3);d.arrow((x+5,302),(x+55,375),ORANGE,6)
   else:
    d.d.polygon([(x-172,386),(x-98,365),(x-69,386),(x-24,426),(x+37,426),(x+83,382),(x+111,366),(x+172,386),(x+172,466),(x-172,466)],fill='#d1b28b',outline=GRAY,width=3)
    d.arrow((x+12,267),(x+12,417),ORANGE,4);d.t('Dépression',x+12,251,24,ORANGE,True)
  d.arrow((440,328),(520,328),GRAY,5)
  d.foot('Modèle pédagogique de cratère simple, non à l’échelle. Une cavité circulaire n’est pas toujours due à un impact.')
 elif title=='Jeu de rôle':
  d.t('Les participants incarnent des personnages dans une histoire',480,125,26,bold=True)
  d.box((315,170,645,247),'Situation imaginaire :\ntrouver un passage',WHITE,BLUE,26)
  for x,role,col in [(180,'Personnage A',BLUE),(480,'Meneur du jeu',GRAY),(780,'Personnage B',GREEN)]:
   d.person(x,344,col,1.1);d.t(role,x,436,25,bold=True)
  d.arrow((245,320),(411,270),BLUE,4);d.arrow((715,320),(549,270),GREEN,4)
  d.arrow((480,254),(480,278),GRAY,4)
  d.foot('Exemple fictif de jeu narratif : les joueurs décident des actions de leur personnage, selon les règles de la partie.')
 elif title=='Histoire de la Terre':
  d.t('Plus de quatre milliards d’années d’évolution',480,125,29,bold=True)
  d.line((100,277),(860,277),GRAY,6);d.arrow((860,277),(900,277),GRAY,5)
  for x,lab,col in [(100,'4,5 Ga\nFormation',ORANGE),(270,'3,5 Ga\nVie microbienne\nattestée',GREEN),(767,'540 Ma\nDiversification\nanimale',BLUE),(860,'Aujourd’hui',GRAY)]:
   d.circ(x,277,9,col,col,2)
   if x<=270:
    d.line((x,267),(x,225),col,3);d.lines(lab,x+28,157,22,fill=col,bold=True,gap=27,maxw=186)
   else:
    d.line((x,286),(x,328),col,3);d.lines(lab,x-52 if x==767 else x-12,348 if x==767 else 420,21,fill=col,bold=True,gap=28,maxw=200)
  d.box((135,398,600,490),'Ga : milliard d’années\nMa : million d’années',WHITE,LINE,24,False)
  d.foot('Repères approximatifs ; dates exprimées avant le présent. Les débuts de la vie demeurent discutés.')
 else: raise ValueError(title)
 return d.im

TITLES={
 'Conformisme':'v-conformisme.webp','Mensonge':'v-mensonge.webp','Liberté de religion':'v-liberte-de-religion.webp',
 'Glottophobie':'v-glottophobie.webp','Harcèlement scolaire':'v-harcelement-scolaire.webp','Taylorisme':'v-taylorisme.webp',
 'Seuil de pauvreté':'v-seuil-de-pauvrete.webp','Utopie':'v-utopie.webp','Échelle de Beaufort':'v-echelle-de-beaufort.webp',
 'Croûte terrestre':'v-croute-terrestre.webp','Cratère météoritique':'v-cratere-meteoritique.webp','Jeu de rôle':'v-jeu-de-role.webp',
 'Histoire de la Terre':'v-histoire-de-la-terre.webp'}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
