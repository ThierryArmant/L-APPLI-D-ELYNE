"""5 schémas pédagogiques originaux, lot 70.
CC0 1.0; exemples fictifs, aucune photographie simulée.
Usage: python v29-schemas-lot70.py dossier-sortie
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
 if title=='Biotechnologie':
  d.t('Utiliser les capacités du vivant pour produire des biens',480,125,27,bold=True)
  d.rect((60,180,290,470),WHITE,BLUE)
  for x,y in [(124,238),(213,235),(175,300),(105,328),(231,330)]:
   d.circ(x,y,27,PALE,GREEN,4);d.circ(x+5,y-3,7,GREEN,GREEN)
  d.lines('Micro-organismes\nou enzymes',175,398,25,bold=True,gap=33,maxw=208)
  d.arrow((296,315),(352,315),GRAY)
  d.rect((363,180,597,470),WHITE,BLUE)
  d.rect((410,235,550,370),LIGHT,BLUE,14,4)
  d.rect((424,303,536,354),PALE,GREEN,9,2)
  d.line((480,214),(480,335),BLUE,5);d.line((452,335),(508,335),BLUE,5)
  d.t('Bioproduction',480,401,25,bold=True)
  d.arrow((604,315),(659,315),GRAY)
  d.rect((669,180,900,470),WHITE,GREEN)
  d.box((692,220,877,274),'Aliments',PALE,GREEN,25)
  d.box((692,298,877,352),'Médicaments',LIGHT,BLUE,24)
  d.box((692,376,877,430),'Matériaux',PEACH,ORANGE,25)
  d.foot('Exemples de produits issus de procédés biologiques ; schéma simplifié.')
 elif title=='Plasma sanguin':
  d.t('La partie liquide du sang',480,125,30,bold=True)
  d.rect((72,190,420,480),'#f8e6a3',ORANGE,25,4)
  for x,y in [(143,260),(291,240),(219,342),(350,398),(125,418)]:
   d.d.ellipse((x-34,y-19,x+34,y+19),fill='#b84240',outline='#872d2c',width=3)
   d.d.ellipse((x-15,y-7,x+15,y+7),fill='#d56864')
  d.circ(332,301,23,WHITE,BLUE,3);d.circ(332,301,11,'#8172ad','#8172ad',2)
  for x,y in [(172,307),(364,449),(364,259)]:d.circ(x,y,6,BLUE,BLUE,2)
  for a,b,lab,col in [((400,211),(545,211),'Plasma',ORANGE),((290,240),(545,271),'Globules rouges', '#a33837'),((351,301),(545,337),'Globules blancs',BLUE),((364,449),(545,430),'Plaquettes',BLUE)]:
   d.arrow(a,b,col,3);d.t(lab,716,b[1],27,col,True,maxw=310)
  d.foot('Le plasma transporte les cellules du sang et de nombreuses substances dissoutes.')
 elif title=='Maladie auto-immune':
  d.t('Les défenses du corps peuvent se tromper de cible',480,125,28,bold=True)
  for x,label,col in [(245,'Défense habituelle',GREEN),(715,'Réaction auto-immune',ORANGE)]:
   d.rect((x-206,190,x+206,482),WHITE,col)
   d.t(label,x,220,25,col,True)
   d.circ(x-88,322,35,LIGHT,BLUE,4);d.t('Défense',x-88,378,21,BLUE,True)
   d.arrow((x-49,322),(x+40,322),col,5)
   d.circ(x+85,322,36,PEACH if col==GREEN else PALE,col,4)
   if col==GREEN:
    for dx,dy in [(0,-33),(29,-16),(29,17),(0,32),(-29,17),(-29,-16)]:
     d.circ(x+85+dx,322+dy,6,ORANGE,ORANGE)
    d.t('Microbe',x+85,378,21,ORANGE,True)
   else:
    d.circ(x+85,322,13,GREEN,GREEN);d.t('Cellule du corps',x+85,378,20,GREEN,True)
  d.foot('Dans une maladie auto-immune, le système immunitaire attaque des composants du corps.')
 elif title=='Test du miroir':
  d.t('Observer si un animal réagit à une marque sur lui-même',480,125,26,bold=True)
  d.box((62,170,898,229),'Animal observé devant un miroir',LIGHT,BLUE,27)
  for x,is_ref in [(290,False),(670,True)]:
   d.circ(x,342,80,PEACH,ORANGE,4)
   d.circ(x-62,298,23,PEACH,ORANGE,4);d.circ(x+62,298,23,PEACH,ORANGE,4)
   d.circ(x-24,333,6,INK,INK);d.circ(x+24,333,6,INK,INK)
   d.circ(x,288,11,ORANGE,ORANGE)
   d.d.arc((x-30,345,x+30,381),0,180,fill=INK,width=4)
   d.t('Reflet' if is_ref else 'Animal',x,452,25,bold=True)
  d.line((480,258),(480,458),BLUE,8)
  d.t('Miroir',480,482,20,BLUE,True)
  d.foot('Toucher la marque sur soi peut indiquer une reconnaissance de soi. Ce test a des limites.')
 elif title=='Bégaiement':
  d.t('Un trouble de la fluidité de la parole',480,125,30,bold=True)
  for x,label,sample in [(170,'Répétition','B… b… bonjour'),(480,'Prolongation','Bonnnnjour'),(790,'Blocage','… bonjour')]:
   d.rect((x-140,182,x+140,465),WHITE,BLUE)
   d.person(x,293,BLUE,1.05);d.t(label,x,386,25,bold=True)
   d.t(sample,x,433,24,ORANGE,True,maxw=265)
  d.foot('Exemples schématiques ; les manifestations varient d’une personne à l’autre.')
 else: raise ValueError(title)
 return d.im
TITLES={
 'Biotechnologie':'v-biotechnologie.webp','Plasma sanguin':'v-plasma-sanguin.webp',
 'Maladie auto-immune':'v-maladie-auto-immune.webp','Test du miroir':'v-test-du-miroir.webp','Bégaiement':'v-begaiement.webp'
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
