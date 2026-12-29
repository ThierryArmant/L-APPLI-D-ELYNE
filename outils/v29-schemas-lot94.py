"""Schémas pédagogiques originaux, lot 94 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot94.py dossier-sortie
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

DATA=json.loads(Path(__file__).with_name('v29-lot94-reperes.json').read_text())
def draw(title):
 d=D(title)
 if title=="L'Or du Rhin":
  d.t('Richard Wagner • création en 1869',480,125,28,bold=True)
  d.box((220,177,740,253),'L’Anneau du Nibelung',WHITE,BLUE,30)
  d.t('Un cycle de quatre opéras',480,284,24,GRAY,True)
  for i,s in enumerate(['L’Or du Rhin\nPrologue','La Walkyrie','Siegfried','Le Crépuscule\ndes dieux']):
   x=50+i*220;d.box((x,336,x+200,450),s,PALE if i==0 else WHITE,GREEN if i==0 else LINE,22)
  d.foot('Repère de lecture : aucun extrait musical ni visuel de mise en scène.')
 elif title=='Plan XVII':
  d.t('Un plan militaire français à la veille de la Grande Guerre',480,125,28,bold=True)
  d.line((210,275),(750,275),GRAY,4)
  for x,yr,s,col,fill in [(210,'1913','Adoption du\nplan XVII',BLUE,LIGHT),(750,'1914','Début de la Première\nGuerre mondiale',ORANGE,PEACH)]:
   d.circ(x,275,10,col,col);d.t(yr,x,225,35,col,True);d.line((x,291),(x,333),GRAY,3);d.box((x-166,340,x+166,454),s,fill,col,26)
  d.foot('Repère historique uniquement : aucun dispositif ou déroulement opérationnel.')
 elif title=='Encerclement':
  d.t('Le fait de se trouver entouré de tous côtés',480,125,28,bold=True)
  d.circ(480,327,154,LIGHT,BLUE,5);d.circ(480,327,85,WHITE,ORANGE,4)
  d.lines('Espace\nentouré',480,311,28,bold=True,gap=36)
  d.line((635,327),(758,327),GRAY,3);d.t('Autour',805,327,24,GRAY,True)
  d.foot('Définition illustrée de façon générale, sans manœuvre ni carte militaire.')
 elif title in ['Mer de Seram','Mer des Moluques']:
  d.t('Dans l’archipel indonésien, océan Pacifique',480,125,28,bold=True)
  d.rect((65,165,895,493),LIGHT,BLUE,18,3)
  if title=='Mer de Seram':
   d.box((355,196,605,259),'Île de Misool',PALE,GREEN,25)
   d.box((644,280,870,367),'Ouest de la\nPapouasie',PALE,GREEN,23)
   d.box((102,402,500,469),'Île de Seram',PALE,GREEN,25)
   d.t('MER DE SERAM',380,331,30,BLUE,True,maxw=360)
  else:
   d.box((90,260,312,358),'Sulawesi\n(Célèbes)',PALE,GREEN,24)
   d.box((648,201,872,292),'Halmahera',PALE,GREEN,25)
   d.box((350,408,610,469),'Îles Sula',PALE,GREEN,24)
   d.lines('MER DES\nMOLUQUES',480,291,28,BLUE,True,gap=36,maxw=315)
  nx=840 if title=='Mer de Seram' else 606
  d.t('N',nx,185,20,GRAY,True);d.arrow((nx,229),(nx,199),GRAY,3)
  d.foot('Schéma de situation : positions indicatives, contours et limites non représentés.')
 else: raise ValueError(title)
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

