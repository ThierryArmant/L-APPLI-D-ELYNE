"""Schémas pédagogiques originaux, lot 89 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot89.py dossier-sortie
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

DATA=json.loads(Path('outils/v29-lot89-reperes.json').read_text())
def draw(title):
 d=D(title); e=DATA[title]; a,b,c=e['labels']
 d.t(e['subtitle'],480,125,27,bold=True,maxw=890)
 if title=='Évoli':
  # Diagramme de classification : aucune représentation du personnage.
  d.box((364,205,596,289),'Évoli',WHITE,BLUE,30)
  types=['Eau','Électrik','Feu','Psy','Ténèbres','Plante','Glace','Fée']
  for i,s in enumerate(types):
   x=60+(i%4)*213;y=342+(i//4)*76
   d.box((x,y,x+196,y+60),s,LIGHT if i<4 else PALE,BLUE if i<4 else GREEN,24)
  d.t('8 types d’évolution',480,319,20,GRAY,True)
 elif title=='Eöl':
  d.box((105,195,425,285),a,LIGHT,BLUE,30)
  d.box((535,195,855,285),b,LIGHT,BLUE,30)
  d.line((425,240),(535,240),GRAY,4);d.line((480,240),(480,365),GRAY,4)
  d.box((300,365,660,460),c,PALE,GREEN,29)
 elif title=='Valar':
  d.rect((90,175,870,352),WHITE,BLUE,24,3);d.t('Ainur',480,210,29,BLUE,True)
  d.box((275,244,685,328),'Valar',LIGHT,BLUE,29)
  d.arrow((480,360),(480,407),GRAY,4);d.t('liés au monde',650,385,20,GRAY)
  d.box((275,416,685,496),'Arda',PALE,GREEN,29)
 elif title=='Metropolis (comics)':
  d.box((225,190,735,262),'Univers de Superman (DC Comics)',WHITE,BLUE,26)
  d.arrow((480,270),(480,335),GRAY,4)
  d.box((255,343,705,448),'Metropolis : ville imaginaire',LIGHT,BLUE,27)
 elif title in ['Elfe (Terre du Milieu)','Nain (Terre du Milieu)','Thranduil','Coco (film, 2017)','Boule et Bill']:
  d.box((275,190,685,270),a,WHITE,BLUE,28)
  d.line((480,275),(255,337),GRAY,4);d.line((480,275),(705,337),GRAY,4)
  d.box((52,340,458,455),b,LIGHT,BLUE,27)
  d.box((502,340,908,455),c,PALE,GREEN,27)
 elif title=='Forêt Noire (Terre du Milieu)':
  d.rect((75,178,885,483),WHITE,BLUE,24,3);d.t('Terre du Milieu : Forêt Noire',480,218,28,BLUE,True)
  d.box((115,282,455,428),'Grande forêt',LIGHT,BLUE,28)
  d.box((505,282,845,428),'Royaume des\nElfes sylvains'.replace(chr(10),chr(10)),PALE,GREEN,26)
 elif title in ['Moria (Terre du Milieu)','Angmar']:
  # Repères emboîtés, ni carte ni plan d’un lieu fictif.
  d.rect((90,175,870,490),WHITE,BLUE,24,3);d.t(a,480,206,27,BLUE,True)
  d.rect((184,244,776,470),LIGHT,BLUE,20,3);d.t(b,480,277,26,INK,True)
  d.box((275,329,685,431),c,PALE,GREEN,28)
 elif title=='Erin Hunter':
  d.box((180,172,780,242),'Plusieurs auteurs (nombre variable)',LIGHT,BLUE,26)
  d.arrow((480,249),(480,290),GRAY,4)
  d.box((260,296,700,372),b,WHITE,BLUE,30)
  d.arrow((480,379),(480,413),GRAY,4)
  d.box((270,419,690,495),c,PALE,GREEN,26)
 elif title in ['Univers cinématographique Marvel','Godzilla','L\'Enfant et la Rivière','Sacha (Pokémon)']:
  for i,s in enumerate([a,b,c]):
   x=48+i*294
   d.box((x,234,x+270,359),s,LIGHT if i!=1 else PEACH,BLUE if i!=1 else ORANGE,23)
   if i<2:d.arrow((x+272,296),(x+289,296),GRAY,3)
  d.t('Repères de lecture',480,424,24,GRAY,True)
 else:
  d.box((285,180,675,262),a,WHITE,BLUE,29)
  d.arrow((480,270),(480,310),GRAY,4)
  d.box((255,316,705,394),b,LIGHT,BLUE,28)
  d.arrow((480,401),(480,439),GRAY,4)
  d.box((265,445,695,507),c,PALE,GREEN,26)
 d.foot(e['foot'])
 return d.im
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,e in DATA.items():
  p=out/e['fichier'];draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':e['fichier'],'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
