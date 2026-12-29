"""Schémas pédagogiques originaux, lot 80 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot80.py dossier-sortie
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
 if title=='Classification classique':
  d.t('Des groupes emboîtés, du plus large au plus précis',480,118,27,bold=True)
  ranks=['Règne','Embranchement','Classe','Ordre','Famille','Genre','Espèce']
  for i,s in enumerate(ranks):
   width=720-i*82;y=155+i*51
   d.box((480-width//2,y,480+width//2,y+44),s,LIGHT if i%2==0 else PALE,BLUE if i%2==0 else GREEN,23)
  d.foot('Sept rangs traditionnels ; les classifications modernes ajoutent notamment le domaine.')
 elif title=='Biome':
  d.t('Le climat et les êtres vivants caractérisent un biome',480,125,27,bold=True)
  for i,(name,col,fill) in enumerate([('Forêt',GREEN,PALE),('Désert',ORANGE,PEACH),('Toundra',BLUE,LIGHT)]):
   x=50+i*293;d.rect((x,169,x+273,446),WHITE,col)
   d.t(name,x+136,206,27,col,True)
   d.d.rectangle((x+15,256,x+258,416),fill=fill)
   if i==0:
    for xx,h in [(x+53,100),(x+130,125),(x+200,88)]:
     d.line((xx,405),(xx,405-h),GRAY,7);d.d.polygon([(xx-37,405-h//3),(xx,405-h-15),(xx+37,405-h//3)],fill=GREEN)
   elif i==1:
    d.circ(x+205,291,25,'#edbb55',ORANGE);d.d.polygon([(x+15,409),(x+88,335),(x+170,396),(x+258,355),(x+258,416),(x+15,416)],fill='#e8bd7c')
   else:
    d.d.polygon([(x+15,380),(x+90,333),(x+170,388),(x+258,350),(x+258,416),(x+15,416)],fill='#c0d8e5')
    for xx in [x+55,x+110,x+194]:d.line((xx,413),(xx-9,399),GREEN,4);d.line((xx,413),(xx+10,398),GREEN,4)
  d.foot('Trois exemples schématiques parmi de nombreux biomes terrestres et aquatiques.')
 elif title=='Commune (France)':
  d.t('Une collectivité qui organise la vie locale',480,125,28,bold=True)
  d.box((320,164,640,235),'Conseil municipal',LIGHT,BLUE,27)
  d.arrow((480,241),(480,299),GRAY)
  d.box((340,307,620,376),'Maire',PALE,GREEN,29)
  for x,s in [(190,'Écoles primaires'),(480,'État civil'),(770,'Espaces publics')]:
   d.line((480,382),(x,423),GRAY,3);d.box((x-129,429,x+129,496),s,WHITE,BLUE,23)
  d.foot('Le conseil règle les affaires communales ; le maire exécute ses décisions.')
 elif title=='Carte de paiement':
  d.t('Payer un achat sans utiliser de pièces ni de billets',480,125,27,bold=True)
  d.rect((82,196,420,398),LIGHT,BLUE,22,5)
  d.rect((110,245,172,297),'#e7c56e',ORANGE,7,3)
  for yy in [263,282]:d.line((111,yy),(171,yy),ORANGE,2)
  d.line((141,245),(141,297),ORANGE,2)
  d.t('CARTE',250,223,27,BLUE,True);d.t('exemple fictif',250,359,23,GRAY)
  d.arrow((435,298),(552,298),GRAY,6)
  d.rect((580,172,811,433),WHITE,BLUE,19,4)
  d.rect((602,195,789,255),PALE,GREEN,8,3);d.t('Paiement',695,225,24,GREEN,True)
  for i in range(3):
   for j in range(3):d.rect((629+j*48,278+i*42,662+j*48,309+i*42),LIGHT,LINE,5,2)
  d.t('Terminal du commerçant',695,473,24,bold=True)
  d.foot('Carte et terminal fictifs, sans identité, numéro bancaire ni marque.')
 elif title=='Astrobiologie':
  d.t('Comprendre la vie dans l’Univers',480,125,29,bold=True)
  d.circ(480,269,88,LIGHT,BLUE,4)
  d.d.polygon([(425,232),(456,215),(494,231),(485,259),(454,275),(467,299),(437,310),(414,275)],fill=GREEN)
  d.d.polygon([(525,268),(549,281),(532,313),(506,324),(497,303)],fill=GREEN)
  d.t('Terre',480,379,24,BLUE,True)
  for x,s,col,fill in [(174,'Origine\nde la vie',GREEN,PALE),(786,'Vie ailleurs ?\nRecherche d’indices',ORANGE,PEACH)]:
   d.line((480+(-90 if x<480 else 90),269),(x+(125 if x<480 else -125),269),GRAY,4);d.box((x-125,217,x+125,321),s,fill,col,24)
  d.box((324,429,636,497),'Évolution de la vie',WHITE,BLUE,25)
  d.foot('À ce jour, aucune vie extraterrestre n’a été confirmée.')
 elif title=='Butane':
  d.t('Une molécule formée de quatre carbones et dix hydrogènes',480,125,26,bold=True)
  xs=[210,390,570,750];y=310
  for a,b in zip(xs,xs[1:]):d.line((a,y),(b,y),INK,6)
  for i,x in enumerate(xs):
   for hx,hy in [(x,195),(x,425)]+([(x-108,y)] if i==0 else [(x+108,y)] if i==3 else []):
    d.line((x,y),(hx,hy),GRAY,4);d.circ(hx,hy,26,WHITE,BLUE,3);d.t('H',hx,hy,24,BLUE,True)
   d.circ(x,y,36,INK,INK);d.t('C',x,y,30,WHITE,True)
  d.t('C₄H₁₀',480,488,35,bold=True)
  d.foot('Formule développée du n-butane ; représentation plane simplifiée.')
 elif title=='Europeana':
  d.t('Un accès numérique au patrimoine culturel européen',480,125,27,bold=True)
  for x,s in [(172,'Bibliothèques'),(480,'Musées'),(788,'Archives')]:
   d.box((x-125,170,x+125,249),s,LIGHT,BLUE,25)
   d.line((x,253),(480,319),GRAY,4)
  d.box((313,321,647,401),'Europeana',PALE,GREEN,30)
  d.arrow((480,407),(480,433),GRAY,4)
  d.box((270,438,690,500),'Découvrir des collections numérisées',WHITE,BLUE,23)
  d.foot('Schéma du portail : aucun logo ni reproduction d’œuvre protégée.')
 else:raise ValueError(title)
 return d.im
TITLES={'Classification classique':'v-classification-classique.webp','Biome':'v-biome.webp','Commune (France)':'v-commune-france.webp','Carte de paiement':'v-carte-de-paiement.webp','Astrobiologie':'v-astrobiologie.webp','Butane':'v-butane.webp','Europeana':'v-europeana.webp'}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
