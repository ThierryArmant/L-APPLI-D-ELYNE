"""14 schémas pédagogiques originaux, concepts abstraits ou mécanismes.
CC0 1.0; exemples fictifs, aucune photographie simulée.
Usage: python v29-schemas-lot62.py dossier-sortie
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
 if title=='Adresse mail':
  d.t('Une adresse indique à quel compte envoyer un message',480,125,28,bold=True)
  d.rect((115,185,845,315),WHITE,BLUE,r=18,w=4)
  d.t('lea',285,250,51,BLUE,True);d.t('@',410,250,54,ORANGE,True);d.t('exemple.invalid',640,250,36,GREEN,True)
  d.arrow((285,322),(220,387),BLUE);d.arrow((410,322),(420,387),ORANGE);d.arrow((640,322),(680,387),GREEN)
  d.box((100,395,340,468),'Identifiant',LIGHT,BLUE,26);d.box((355,395,488,468),'Arobase',PEACH,ORANGE,25);d.box((502,395,860,468),'Nom de domaine',PALE,GREEN,26)
  d.foot('Adresse fictive non utilisable ; « .invalid » est réservé aux exemples non valides.')
 elif title=='Chatbot':
  d.t('Un logiciel répond aux messages de l’utilisateur',480,125,27,bold=True)
  d.person(160,280,BLUE,1.3);d.t('Utilisateur',160,415,25,bold=True)
  d.rect((420,155,890,483),WHITE,BLUE,17,4);d.box((443,177,865,232),'Conversation',LIGHT,BLUE,27)
  d.box((470,251,850,318),'Quelle heure est-il ?',LIGHT,BLUE,25,False)
  d.box((444,351,810,424),'Il est 10 h !',PALE,GREEN,27,False)
  d.arrow((238,260),(407,260),BLUE);d.arrow((407,369),(238,369),GREEN)
  d.foot('Exemple fictif. Un chatbot peut répondre selon des règles ou grâce à une IA ; il peut se tromper.')
 elif title=='Cheval-vapeur':
  d.t('Le cheval-vapeur est une ancienne unité de puissance',480,125,26,bold=True)
  d.rect((84,170,394,487),WHITE,LINE)
  d.line((160,190),(315,190),GRAY,7);d.line((237,190),(237,238),GRAY,5);d.circ(237,254,26,WHITE,BLUE,4)
  d.line((237,281),(237,325),GRAY,5);d.box((167,325,307,405),'75 kg',PEACH,ORANGE,33)
  d.arrow((340,405),(340,325),GREEN,5);d.t('1 m/s',336,450,23,GREEN,True)
  d.box((453,189,870,302),'1 ch ≈ 735,5 W',PALE,GREEN,38)
  d.lines('Puissance nécessaire pour soulever\n75 kg à 1 mètre par seconde\nsous la pesanteur normale.',661,349,26,gap=37,maxw=402)
  d.foot('Cheval-vapeur métrique (ch) ; ne pas confondre avec le horsepower anglo-saxon.')
 elif title=='Confidentialité':
  d.t('L’information n’est accessible qu’aux personnes autorisées',480,125,26,bold=True)
  d.rect((340,190,620,450),WHITE,GREEN,20,4);d.lock(480,294);d.t('Données privées',480,388,26,bold=True)
  d.person(158,290,GREEN,1.15);d.t('Autorisé',158,386,27,GREEN,True);d.arrow((225,293),(330,293),GREEN,6)
  d.person(800,290,ORANGE,1.15);d.t('Non autorisé',800,386,26,ORANGE,True)
  d.line((730,293),(640,293),ORANGE,6);d.line((641,273),(641,313),ORANGE,7)
  d.foot('Schéma de principe : une autorisation dépend des règles de partage et de protection des données.')
 elif title=='Fracture numérique':
  d.t('Un accès inégal aux outils et aux usages numériques',480,125,28,bold=True)
  for x,col,lab in [(250,GREEN,'Accès facilité'),(710,ORANGE,'Accès difficile')]:
   d.rect((x-191,172,x+191,473),WHITE,col,18,4); d.t(lab,x,210,29,col,True);d.laptop(x,316)
  d.t('✓',250,318,50,GREEN,True);d.t('!',710,318,50,ORANGE,True)
  d.box((114,409,386,465),'Connexion + compétences',PALE,GREEN,22)
  d.box((574,409,846,465),'Obstacles multiples',PEACH,ORANGE,23)
  d.line((480,183),(480,486),LINE,3);d.t('≠',480,305,55,GRAY,True)
  d.foot('Exemples : coût, connexion, équipement, accessibilité et compétences numériques.')
 elif title=='Gravitation':
  d.t('Deux masses s’attirent mutuellement',480,125,29,bold=True)
  d.circ(290,306,124,'#79b9dd',BLUE,5);d.d.ellipse((236,224,306,272),fill='#77ad8b');d.d.polygon([(308,313),(350,277),(384,311),(364,350),(324,350)],fill='#77ad8b')
  d.circ(714,306,66,'#cbd2d7',GRAY,4);d.circ(698,285,13,'#a8b8c2',GRAY,2)
  d.arrow((424,306),(517,306),ORANGE,7);d.arrow((642,306),(549,306),ORANGE,7)
  d.t('Terre',290,456,30,bold=True);d.t('Lune',714,456,30,bold=True);d.t('Forces opposées',533,230,25,ORANGE,True)
  d.foot('Forces d’intensité égale et de sens opposé ; tailles et distances non à l’échelle.')
 elif title=='Hétérozygote':
  d.t('Deux versions différentes d’un même gène',480,125,28,bold=True)
  for x,c,l in [(350,BLUE,'A'),(610,GREEN,'a')]:
   d.rect((x-32,185,x+32,424),LIGHT,c,28,5);d.rect((x-42,279,x+42,330),WHITE,c,12,4);d.t(l,x,305,37,c,True)
  d.t('Homologue 1',350,456,25,bold=True);d.t('Homologue 2',610,456,25,bold=True)
  d.arrow((100,305),(295,305),ORANGE,5);d.arrow((860,305),(665,305),ORANGE,5)
  d.t('Même locus',180,255,25,ORANGE,True);d.t('Même locus',780,255,25,ORANGE,True)
  d.foot('Exemple fictif A/a : les deux chromosomes homologues portent des allèles différents au même locus.')
 elif title=='Mise en abyme':
  d.t('Une œuvre contient une représentation d’elle-même',480,125,28,bold=True)
  d.rect((146,174,814,490),WHITE,BLUE,18,4)
  for x,y,w,h in [(184,208,592,250),(420,247,310,170),(552,274,145,111),(618,296,58,66)]:
   d.rect((x,y,x+w,y+h),PEACH,ORANGE,7,3)
   d.d.polygon([(x+12,y+h-15),(x+w*.37,y+h*.38),(x+w*.58,y+h*.66),(x+w-12,y+h-15)],fill='#7aac93')
   d.circ(x+w*.16,y+h*.23,max(5,int(min(w,h)*.08)),WHITE,BLUE,2)
  d.foot('Exemple original : le tableau contient un petit tableau semblable, répété plusieurs fois.')
 elif title=='Puissance (physique)':
  d.t('La puissance indique la rapidité d’un transfert d’énergie',480,125,27,bold=True)
  d.box((110,173,850,257),'P = E / t     •     1 W = 1 J/s',PALE,GREEN,38)
  for col,x,lab,num,power in [(BLUE,255,'120 J en 2 s',2,'60 W'),(ORANGE,705,'120 J en 4 s',4,'30 W')]:
   d.rect((x-184,287,x+184,485),WHITE,col,14,4);d.t(lab,x,319,27,col,True)
   d.rect((x-145,359,x+145,389),BG,LINE,9,2);d.rect((x-145,359,x-145+num*72,389),LIGHT if col==BLUE else PEACH,col,8,2)
   d.t(power,x,442,41,col,True)
  d.foot('Exemple fictif : à énergie égale, le transfert plus rapide correspond à une puissance plus grande.')
 elif title=='Réfrigération':
  d.t('Une machine déplace la chaleur du froid vers le chaud',480,125,27,bold=True)
  d.box((55,217,310,414),'Intérieur\nfroid',LIGHT,BLUE,34)
  d.box((370,257,590,374),'Machine\nfrigorifique',WHITE,GRAY,28)
  d.box((650,217,905,414),'Pièce\nplus chaude',PEACH,ORANGE,31)
  d.arrow((313,314),(367,314),ORANGE,6);d.arrow((593,314),(647,314),ORANGE,6)
  d.t('Chaleur',340,199,24,ORANGE,True);d.t('Chaleur',620,199,24,ORANGE,True)
  d.arrow((480,475),(480,378),GREEN,6);d.t('Énergie électrique',480,500,25,GREEN,True)
  d.foot('Le cycle frigorifique extrait de la chaleur et en rejette davantage dans la pièce grâce à l’énergie apportée.')
 elif title=='Réseau social':
  d.t('Des personnes reliées par des relations ou des échanges',480,125,27,bold=True)
  nodes=[(245,231),(465,183),(710,240),(255,417),(478,368),(715,420)]
  for i,j in [(0,1),(0,3),(0,4),(1,2),(1,4),(2,4),(2,5),(3,4),(4,5)]:
   d.line(nodes[i],nodes[j],LINE,5)
  for i,(x,y) in enumerate(nodes):
   d.circ(x,y,38,PALE if i==4 else LIGHT,GREEN if i==4 else BLUE,4);d.circ(x,y-10,9,WHITE,BLUE,2);d.rect((x-17,y+2,x+17,y+23),WHITE,BLUE,5,2)
  d.box((65,474,895,518),'Chaque lien représente une relation : ami, contact, abonnement…',WHITE,LINE,24,False)
  d.foot('Exemple de réseau fictif ; un réseau social peut exister avec ou sans plateforme en ligne.')
 elif title=='Sédiment':
  d.t('Des particules transportées puis déposées en couches',480,125,28,bold=True)
  d.d.rectangle((62,190,898,401),fill='#dceef6');d.line((62,215),(898,215),BLUE,4)
  d.d.polygon([(62,340),(210,272),(350,322),(510,352),(680,373),(898,383),(898,507),(62,507)],fill='#d1b28b')
  d.d.polygon([(62,398),(220,404),(420,420),(650,434),(898,438),(898,471),(62,471)],fill='#b88d64')
  d.d.polygon([(62,470),(898,471),(898,507),(62,507)],fill='#ead7b7')
  for x,y,r in [(242,248,5),(299,270,5),(343,248,4),(424,295,4),(473,276,6),(540,319,5),(606,340,4),(659,312,4),(715,351,4)]:
   d.circ(x,y,r,ORANGE,ORANGE,1)
  d.arrow((276,235),(553,235),BLUE,5);d.t('Transport par l’eau',415,180,25,BLUE,True);d.arrow((721,294),(721,372),ORANGE,5);d.t('Dépôt',765,281,24,ORANGE,True)
  d.box((286,455,640,495),'Couches de sédiments',WHITE,LINE,25)
  d.foot('Schéma de dépôt en milieu aquatique ; le vent, la glace ou la gravité peuvent aussi transporter les particules.')
 elif title=='Géolocalisation':
  d.t('Le GPS estime une position à partir de signaux de satellites',480,125,26,bold=True)
  for x,y in [(175,203),(385,178),(610,178),(815,203)]:
   d.rect((x-20,y-12,x+20,y+12),WHITE,BLUE,5,3);d.rect((x-62,y-15,x-25,y+15),LIGHT,BLUE,3,2);d.rect((x+25,y-15,x+62,y+15),LIGHT,BLUE,3,2)
   for i in range(1,5):
    a=i/5;b=(i+.45)/5;d.line((x+(480-x)*a,y+28+(370-y-28)*a),(x+(480-x)*b,y+28+(370-y-28)*b),GRAY,3)
  d.rect((80,391,880,506),'#e0e9ce',GREEN,15,3);d.line((90,472),(875,424),WHITE,15);d.line((220,398),(730,505),WHITE,12)
  d.rect((452,355,508,448),WHITE,INK,9,4);d.rect((458,368,502,427),LIGHT,BLUE,4,2);d.circ(480,395,8,ORANGE,ORANGE)
  d.t('Position estimée',480,482,26,bold=True)
  d.foot('Schéma du GPS : en général au moins 4 satellites sont nécessaires pour une position 3D et l’horloge.')
 elif title=='Infrarouge':
  d.t('Un rayonnement invisible à nos yeux, au-delà du rouge',480,125,27,bold=True)
  d.t('Lumière visible',276,180,28,bold=True)
  colors=['#683fb2','#4864bf','#4198d9','#4ea86b','#ebc13e','#de8442','#c93435']
  for i,c in enumerate(colors):d.d.rectangle((72+i*58,213,72+(i+1)*58,290),fill=c)
  d.rect((482,213,884,290),PEACH,ORANGE,4,4);d.t('Infrarouge',683,251,31,ORANGE,True)
  d.arrow((80,328),(882,328),GRAY,4);d.t('Longueur d’onde croissante',480,366,25,GRAY,True)
  for x,wavelength,c in [(240,48,BLUE),(681,105,ORANGE)]:
   points=[(x-150+i,435+23*math.sin(2*math.pi*i/wavelength)) for i in range(301)]
   d.d.line(points,fill=c,width=4)
  d.t('Ondes plus courtes',240,490,25,BLUE,True);d.t('Ondes plus longues',681,490,25,ORANGE,True)
  d.foot('Schéma non à l’échelle. Une caméra thermique utilise une partie de l’infrarouge ; il existe d’autres usages.')
 else: raise ValueError(title)
 return d.im

TITLES={
 'Adresse mail':'v-adresse-mail.webp','Chatbot':'v-chatbot.webp','Cheval-vapeur':'v-cheval-vapeur.webp',
 'Confidentialité':'v-confidentialite.webp','Fracture numérique':'v-fracture-numerique.webp','Gravitation':'v-gravitation.webp',
 'Hétérozygote':'v-heterozygote.webp','Mise en abyme':'v-mise-en-abyme.webp','Puissance (physique)':'v-puissance-physique.webp',
 'Réfrigération':'v-refrigeration.webp','Réseau social':'v-reseau-social.webp','Sédiment':'v-sediment.webp','Géolocalisation':'v-geolocalisation.webp','Infrarouge':'v-infrarouge.webp'}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
