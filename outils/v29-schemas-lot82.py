"""Schémas pédagogiques originaux, lot 82 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot82.py dossier-sortie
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

def book(d,x,y,style,col=BLUE):
 d.rect((x-86,y-85,x+86,y+103),WHITE,col,10,4)
 d.line((x,y-83),(x,y+100),col,3)
 if style=='album':
  d.circ(x-42,y-22,19,PEACH,ORANGE)
  d.d.polygon([(x-75,y+50),(x-40,y+8),(x-5,y+50)],fill=GREEN)
 elif style=='bd':
  for xx in [x-77,x+8]:
   for yy in [y-70,y+8]:d.rect((xx,yy,xx+67,yy+57),LIGHT,col,4,2)
  return
 for yy in [y-43,y-8,y+27,y+62]:
  d.line((x+12,yy),(x+69,yy),col,3)
 if style=='roman':
  for yy in [y-43,y-8,y+27,y+62]:d.line((x-70,yy),(x-12,yy),col,3)
def draw(title):
 d=D(title)
 if title=="Littérature d'enfance et de jeunesse":
  d.t('Des livres destinés à la jeunesse',480,125,29,bold=True)
  for x,s,style,col in [(180,'Album illustré','album',GREEN),(480,'Roman','roman',BLUE),(780,'Bande dessinée','bd',ORANGE)]:
   book(d,x,278,style,col);d.t(s,x,430,26,col,True)
  d.foot('Exemples de genres : albums, romans, bandes dessinées, contes et documentaires.')
 elif title=='Russophobie':
  d.t('L’hostilité envers la Russie ou les Russes',480,125,27,bold=True)
  d.rect((50,180,449,454),WHITE,ORANGE);d.rect((511,180,910,454),WHITE,GREEN)
  d.person(199,285,ORANGE,1);d.person(320,285,BLUE,1)
  d.arrow((235,282),(277,282),ORANGE,4)
  d.t('Préjugés ou rejet',250,375,25,ORANGE,True);d.t('En raison de l’origine',250,413,23,GRAY)
  d.person(640,285,GREEN,.8);d.person(780,285,BLUE,.8)
  d.d.ellipse((683,220,736,254),fill=PALE,outline=GREEN,width=3)
  d.t('...',710,235,20,GREEN,True)
  d.t('Débat sur une politique',710,375,25,GREEN,True);d.t('Sans rejeter les personnes',710,413,22,GRAY)
  d.foot('Distinguer le rejet des personnes de la discussion argumentée des décisions d’un gouvernement.')
 elif title=='Informaticien':
  d.t('Des métiers variés autour du numérique',480,125,29,bold=True)
  for x,s,col,fill in [(174,'Programmer',BLUE,LIGHT),(480,'Gérer des réseaux',GREEN,PALE),(786,'Protéger les données',ORANGE,PEACH)]:
   d.rect((x-130,175,x+130,450),WHITE,col);d.t(s,x,211,25,col,True,maxw=238)
   if x==174:
    d.laptop(x,324);d.t('< / >',x,320,34,BLUE,True)
   if x==480:
    d.circ(x,280,29,fill,col);d.circ(x-75,365,25,fill,col);d.circ(x+75,365,25,fill,col)
    for a,b in [((x-16,303),(x-59,344)),((x+16,303),(x+59,344)),((x-50,365),(x+50,365))]:d.line(a,b,col,4)
   if x==786:d.lock(x,322)
  d.foot('Ces exemples ne couvrent pas tous les métiers : logiciel, infrastructure, données, sécurité…')
 elif title=='Scolastique':
  d.t('Une méthode de réflexion dans les écoles médiévales',480,125,27,bold=True)
  for x,s,col,fill in [(171,'Lire et\ncommenter',BLUE,LIGHT),(480,'Discuter une\nquestion',GREEN,PALE),(789,'Argumenter une\nréponse',ORANGE,PEACH)]:
   d.box((x-125,343,x+125,443),s,fill,col,25)
   if x==171:book(d,x,229,'roman',col)
   if x==480:
    d.person(435,252,col,.7);d.person(525,252,BLUE,.7)
    d.box((435,171,525,209),'?',WHITE,col,26)
   if x==789:
    d.rect((x-65,156,x+65,315),WHITE,col,7,3)
    for yy in [190,222,254,286]:d.line((x-45,yy),(x+45,yy),col,3)
  d.arrow((300,393),(350,393),GRAY,4);d.arrow((610,393),(660,393),GRAY,4)
  d.foot('Commentaire des textes et débat argumenté (disputatio) : deux pratiques caractéristiques.')
 elif title=='Économie de guerre':
  d.t('L’économie s’adapte aux besoins d’un pays en guerre',480,125,26,bold=True)
  d.box((292,170,668,252),'Ressources du pays',LIGHT,BLUE,27)
  for x,s,col,fill in [(190,'Production\npour la défense',ORANGE,PEACH),(480,'Organisation\ndes approvisionnements',BLUE,LIGHT),(770,'Besoins\ndes civils',GREEN,PALE)]:
   d.line((480,257),(x,333),GRAY,4);d.box((x-131,344,x+131,451),s,fill,col,23)
  d.foot('Les priorités de production et de distribution peuvent changer ; des pénuries peuvent survenir.')
 elif title=='Youtubeur':
  d.t('Une personne qui crée et publie ses vidéos',480,125,29,bold=True)
  for x,s,col,fill in [(172,'Création',BLUE,LIGHT),(480,'Montage',GREEN,PALE),(788,'Publication',ORANGE,PEACH)]:
   d.rect((x-128,169,x+128,439),WHITE,col);d.t(s,x,208,27,col,True)
   if x==172:
    d.rect((x-79,252,x+53,336),LIGHT,col,8,4);d.circ(x-13,294,26,WHITE,col,4)
    d.d.polygon([(x+53,276),(x+87,257),(x+87,331),(x+53,312)],fill=LIGHT,outline=col)
    d.line((x,337),(x,361),GRAY,5);d.line((x,361),(x-40,403),GRAY,5);d.line((x,361),(x+40,403),GRAY,5)
   else:
    d.laptop(x,321)
    if x==480:
     for yy,ww in [(293,95),(318,130),(343,68)]:d.rect((x-65,yy,x-65+ww,yy+11),PALE,GREEN,3,2)
    else:d.d.polygon([(x-22,293),(x+29,322),(x-22,351)],fill=ORANGE)
  d.foot('Présentation du métier ou de l’activité, sans lien vers une plateforme ni invitation à publier.')
 elif title=="Théâtre de l'absurde":
  d.t('Un théâtre qui bouscule les conventions',480,125,29,bold=True)
  d.rect((65,164,895,465),WHITE,INK,12,4)
  d.d.polygon([(70,169),(215,169),(151,282),(70,383)],fill='#d5cec3')
  d.d.polygon([(890,169),(745,169),(809,282),(890,383)],fill='#d5cec3')
  d.person(365,318,BLUE,1);d.person(595,318,GREEN,1)
  d.box((240,196,420,254),'… ?',LIGHT,BLUE,29)
  d.box((540,196,720,254),'… !',PALE,GREEN,29)
  d.t('Comique et tragique',480,423,25,bold=True)
  d.foot('Scène symbolique originale : dialogues déroutants et intrigue parfois déstructurée.')
 elif title=='Végétarisme':
  d.t('Un terme qui désigne un mode d’alimentation',480,125,28,bold=True)
  d.box((66,185,459,302),'Végétarisme',LIGHT,BLUE,31)
  d.box((501,185,894,302),'Végétalisme',PALE,GREEN,31)
  d.box((66,333,459,461),'Sans chair animale ;\nœufs et lait parfois présents',WHITE,BLUE,25,False)
  d.box((501,333,894,461),'Sans aliments\nd’origine animale',WHITE,GREEN,25,False)
  d.foot('Définitions comparées, sans recommandation alimentaire.')
 else:raise ValueError(title)
 return d.im
TITLES={"Littérature d'enfance et de jeunesse":"v-litterature-d-enfance-et-de-jeunesse.webp","Russophobie":"v-russophobie.webp","Informaticien":"v-informaticien.webp","Scolastique":"v-scolastique.webp","Économie de guerre":"v-economie-de-guerre.webp","Youtubeur":"v-youtubeur.webp","Théâtre de l'absurde":"v-theatre-de-l-absurde.webp","Végétarisme":"v-vegetarisme.webp"}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
