"""Schémas pédagogiques originaux, lot 75 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot75.py dossier-sortie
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
 if title=='Mécanique quantique':
  d.t('À très petite échelle, certaines mesures sont probabilistes',480,125,27,bold=True)
  d.rect((60,180,448,470),WHITE,BLUE);d.t('Exemple : électron',254,213,26,bold=True)
  # Deterministic symbolic cloud, not an actual computed orbital.
  import random
  rng=random.Random(75)
  for i in range(330):
   x=rng.gauss(254,55);y=rng.gauss(328,44)
   if 95<x<413 and 253<y<430:d.circ(x,y,2,'#83adc7','#83adc7',1)
  d.circ(254,328,8,ORANGE,ORANGE);d.circ(212,452,7,ORANGE,ORANGE);d.t('Noyau',270,452,21,GRAY)
  d.arrow((457,324),(519,324),GRAY)
  d.box((528,208,900,307),'Position décrite\npar des probabilités',LIGHT,BLUE,27)
  d.box((528,333,900,432),'Pas une orbite\nclassique dessinée',PALE,GREEN,25)
  d.foot('Nuage symbolique, non calculé : il évoque une densité de probabilité de présence.')
 elif title=='Protéine':
  d.t('Une ou plusieurs chaînes d’acides aminés repliées',480,125,28,bold=True)
  d.t('Chaîne',240,210,29,bold=True)
  colors=[BLUE,GREEN,ORANGE,'#824a9b']
  for i in range(8):
   x=82+i*45;y=310
   if i:d.line((x-45,y),(x,y),GRAY,5)
   d.circ(x,y,18,colors[i%4],WHITE,2)
  d.arrow((444,310),(525,310),GRAY)
  pts=[(580,265),(625,237),(675,267),(680,322),(730,365),(785,338),(823,281),(871,318)]
  for i in range(len(pts)-1):d.line(pts[i],pts[i+1],GRAY,5)
  for i,(x,y) in enumerate(pts):d.circ(x,y,18,colors[i%4],WHITE,2)
  d.t('Repliement',745,210,29,bold=True);d.t('Acides aminés',238,370,23,GRAY)
  d.foot('Modèle symbolique : la forme d’une protéine contribue à ses fonctions.')
 elif title=='GIEC':
  d.t('Groupe d’experts intergouvernemental sur l’évolution du climat',480,125,25,bold=True)
  d.box((55,205,291,340),'Études\nscientifiques',LIGHT,BLUE,27)
  d.arrow((300,272),(360,272),GRAY)
  d.box((368,205,592,340),'Évaluation\npar le GIEC',PALE,GREEN,28)
  d.arrow((602,272),(662,272),GRAY)
  d.box((670,205,905,340),'Rapports\nscientifiques',LIGHT,BLUE,27)
  d.box((141,409,819,485),'Éclairer les décisions sur le climat',WHITE,ORANGE,28)
  d.arrow((785,344),(785,401),ORANGE,4)
  d.foot('Le GIEC évalue les connaissances existantes ; il ne décide pas des politiques climatiques.')
 elif title=="Couche d'ozone":
  d.t('Une protection contre une grande partie des ultraviolets',480,125,27,bold=True)
  d.rect((59,169,900,490),WHITE,LINE)
  d.rect((80,365,879,468),'#d9eaf4',BLUE,12,2)
  d.rect((80,260,879,356),'#e7d8f6','#824a9b',12,3)
  d.t('Couche d’ozone',670,309,28,'#5b3780',True)
  d.t('Atmosphère basse',675,412,25,BLUE,True)
  d.d.rectangle((80,461,879,487),fill=GREEN)
  d.t('Rayonnement solaire UV',268,191,25,ORANGE,True)
  for x in [130,200,270,340,410]:
   d.arrow((x,215),(x,285),ORANGE,5)
   d.line((x-8,292),(x+8,308),'#824a9b',3);d.line((x+8,292),(x-8,308),'#824a9b',3)
  d.arrow((475,215),(475,452),ORANGE,4)
  d.foot('Coupe symbolique : une partie des UV atteint le sol. La couche d’ozone se trouve surtout dans la stratosphère.')
 elif title=='Résistance (composant)':
  d.t('Une résistance limite le courant électrique',480,125,29,bold=True)
  d.rect((65,176,895,453),WHITE,LINE)
  # closed circuit with standard IEC rectangular resistor and cell on left
  d.line((204,247),(409,247),BLUE,5);d.rect((409,221,579,273),PEACH,ORANGE,2,4);d.line((579,247),(760,247),BLUE,5)
  d.line((760,247),(760,404),BLUE,5);d.line((760,404),(204,404),BLUE,5);d.line((204,247),(204,298),BLUE,5);d.line((204,354),(204,404),BLUE,5)
  d.line((162,298),(246,298),INK,6);d.line((182,354),(226,354),INK,6)
  d.t('+',151,280,23,INK,True);d.t('−',154,367,23,INK,True)
  d.t('Résistance R',494,199,24,ORANGE,True);d.t('Pile',288,327,26,bold=True);d.arrow((610,247),(695,247),GREEN,4)
  d.t('Courant',674,215,22,GREEN,True)
  d.t('À tension fixe : plus R augmente, plus le courant diminue.',480,493,23,bold=True)
  d.foot('Circuit théorique simple ; la résistance se mesure en ohms (Ω).')
 elif title=='Lymphe':
  d.t('Le liquide qui circule dans les vaisseaux lymphatiques',480,125,26,bold=True)
  d.rect((60,177,283,348),WHITE,LINE);d.t('Tissus',171,209,27,bold=True)
  for x,y in [(107,268),(163,249),(220,278),(151,309),(225,318)]:d.circ(x,y,20,PEACH,ORANGE,2)
  d.arrow((290,262),(351,262),GREEN)
  d.rect((360,214,613,310),PALE,GREEN,36,4)
  d.circ(485,262,25,WHITE,GREEN,4);d.t('Ganglion',485,342,22,GREEN,True)
  d.arrow((623,262),(685,262),GREEN)
  d.rect((696,214,894,310),LIGHT,BLUE,36,4);d.t('Sang',795,262,27,BLUE,True)
  d.t('Liquide recueilli',171,389,23,GRAY);d.t('Vaisseau lymphatique',485,389,22,GREEN,True);d.t('Retour au sang',795,389,23,BLUE,True)
  d.box((170,438,790,505),'Transporte notamment des cellules immunitaires',WHITE,GREEN,24)
  d.foot('Trajet simplifié : les ganglions participent à la filtration de la lymphe.')
 elif title=='Webradio':
  d.t('Une émission écoutée sur Internet en continu',480,125,29,bold=True)
  d.rect((55,185,305,434),WHITE,BLUE);d.t('Studio',180,220,27,bold=True)
  d.rect((159,251,201,323),LIGHT,BLUE,20,4);d.d.arc((138,275,222,347),0,180,fill=BLUE,width=5);d.line((180,347),(180,373),BLUE,4);d.line((146,373),(214,373),BLUE,4)
  d.arrow((313,307),(362,307),GRAY)
  d.box((369,239,593,375),'Internet\nFlux audio',PALE,GREEN,27)
  d.arrow((602,307),(651,307),GRAY)
  d.rect((658,185,905,434),WHITE,BLUE);d.t('Auditeurs',781,220,27,bold=True)
  d.laptop(780,325);d.lines('Lecture en\ncontinu',780,307,18,BLUE,True,gap=25,maxw=155)
  d.foot('Schéma de diffusion en streaming : les données arrivent pendant l’écoute.')
 elif title=='Nitrate':
  d.t('L’ion nitrate contient un azote et trois oxygènes',480,125,28,bold=True)
  d.rect((67,174,590,491),WHITE,LINE)
  cx,cy=328,334
  for x,y in [(328,231),(220,396),(436,396)]:d.line((cx,cy),(x,y),GRAY,13);d.circ(x,y,39,PEACH,ORANGE,4);d.t('O',x,y,35,ORANGE,True)
  d.circ(cx,cy,44,LIGHT,BLUE,4);d.t('N',cx,cy,36,BLUE,True)
  d.box((626,215,895,327),'NO₃⁻',LIGHT,BLUE,48)
  d.box((626,356,895,442),'Charge totale : −1',PALE,GREEN,25)
  d.foot('Modèle simplifié de la disposition des atomes ; les liaisons sont équivalentes.')
 elif title=='Eucaryote':
  d.t('Ses cellules possèdent généralement un noyau délimité',480,125,27,bold=True)
  d.d.ellipse((118,175,609,501),fill=PALE,outline=GREEN,width=5)
  d.d.ellipse((229,253,396,416),fill=LIGHT,outline=BLUE,width=5);d.circ(313,334,30,BLUE,BLUE)
  for x,y in [(470,274),(470,402),(220,245)]:
   d.rect((x-36,y-14,x+36,y+14),PEACH,ORANGE,13,3)
   d.line((x-20,y),(x+20,y),ORANGE,2)
  d.arrow((393,328),(640,274),BLUE,4);d.t('Noyau',769,274,27,BLUE,True)
  d.arrow((506,401),(640,423),ORANGE,4);d.t('Mitochondrie',769,423,25,ORANGE,True)
  d.arrow((519,212),(640,208),GREEN,4);d.t('Membrane',769,208,25,GREEN,True)
  d.foot('Exemple simplifié d’une cellule animale ; plantes, champignons et protistes sont aussi eucaryotes.')
 else: raise ValueError(title)
 return d.im
TITLES={
'Mécanique quantique':'v-mecanique-quantique.webp','Protéine':'v-proteine.webp','GIEC':'v-giec.webp',"Couche d'ozone":'v-couche-d-ozone.webp','Résistance (composant)':'v-resistance-composant.webp','Lymphe':'v-lymphe.webp','Webradio':'v-webradio.webp','Nitrate':'v-nitrate.webp','Eucaryote':'v-eucaryote.webp'}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
