"""Schémas pédagogiques originaux, lot 91 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot91.py dossier-sortie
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

DATA=json.loads(Path(__file__).with_name('v29-lot91-reperes.json').read_text())
def draw(title):
 d=D(title)
 if title in ['Breton','Slovène','Romanche']:
  groups={'Breton':('Langues celtiques','Branche brittonique','Breton','Gallois','Cornique','Ouest de la Bretagne'),
   'Slovène':('Langues slaves','Branche méridionale','Slovène','Croate','Bulgare','Slovénie'),
   'Romanche':('Langues romanes','Issues du latin','Romanche','Français','Italien','Suisse, canton des Grisons')}
  a,b,c,e,f,g=groups[title]
  d.box((275,125,685,196),a,WHITE,BLUE,30)
  d.arrow((480,202),(480,234),GRAY,3);d.box((275,240,685,308),b,LIGHT,BLUE,26)
  for x,s in [(180,c),(480,e),(780,f)]:
   d.line((480,315),(x,369),GRAY,3)
   d.box((x-130,375,x+130,450),s,PALE if x==180 else WHITE,GREEN if x==180 else LINE,26)
  d.t('Lieu principal : '+g,480,500,24,GRAY,True)
  d.foot('Exemples dans une famille linguistique, et non liste exhaustive.')
 elif title=='Mozilla Firefox':
  d.t('Un logiciel qui permet de consulter des sites web',480,125,27,bold=True)
  d.rect((80,200,420,430),WHITE,BLUE,18,4);d.line((80,242),(420,242),BLUE,3)
  for x in (100,125,150):d.circ(x,221,6,LIGHT,BLUE)
  d.rect((110,267,390,300),LIGHT,LINE,5,2)
  for y in (330,360,390):d.line((115,y),(385,y),GRAY,3)
  d.t('Navigateur',250,466,24,bold=True)
  d.arrow((440,310),(520,310),GRAY,5)
  d.circ(700,312,115,LIGHT,BLUE,4)
  d.d.ellipse((653,197,747,427),outline=BLUE,width=3)
  for y in (257,312,367): d.line((600,y),(800,y),BLUE,3)
  d.t('Documents du web',700,466,24,bold=True)
  d.foot('Firefox est un navigateur open source ; représentation générique, pas son interface.')
 elif title=='Mouvement Emmaüs':
  d.t('Réemploi des objets et solidarité',480,125,28,bold=True)
  for i,s in enumerate(['Donner','Trier et remettre\nen état','Proposer à nouveau']):
   x=46+i*294;d.box((x,220,x+278,330),s,LIGHT,BLUE,25)
   if i<2:d.arrow((x+279,274),(x+294,274),GRAY,3)
  d.box((200,388,760,476),'Soutien social et inclusion',PALE,GREEN,29)
  d.arrow((480,339),(480,381),GREEN,4)
  d.foot('Le travail et la vie collective aident les personnes confrontées à l’exclusion.')
 elif title=='Trésor impérial du Japon':
  d.t('Trois objets sacrés de la tradition impériale',480,125,27,bold=True)
  for x,s in [(180,'Miroir'),(480,'Épée'),(780,'Joyau')]:
   d.rect((x-125,190,x+125,426),WHITE,LINE,16,3);d.t(s,x,395,26,bold=True)
  d.circ(180,282,63,LIGHT,BLUE,4);d.circ(180,282,45,WHITE,BLUE,3)
  d.d.polygon([(480,216),(465,252),(465,325),(495,325),(495,252)],fill=LIGHT,outline=BLUE,width=3)
  d.rect((448,326,512,336),PALE,GREEN,3,2);d.rect((470,339,490,370),LIGHT,BLUE,3,2)
  d.d.polygon([(780,220),(839,268),(816,333),(744,333),(721,268)],fill=PALE,outline=GREEN,width=4)
  d.foot('Symboles génériques pour nommer les objets ; leurs formes réelles ne sont pas représentées.')
 elif title=='Gouvernement provisoire de la République française':
  d.t('Le retour aux institutions républicaines',480,125,27,bold=True)
  d.line((155,273),(805,273),GRAY,5)
  for x,yr,s,col,fill in [(155,'1944','Création du GPRF',BLUE,LIGHT),(480,'1945','Reconstruction\net réformes',ORANGE,PEACH),(805,'1946','IVe République',GREEN,PALE)]:
   d.circ(x,273,10,col,col);d.t(yr,x,224,31,col,True);d.line((x,287),(x,328),GRAY,3);d.box((x-132,335,x+132,438),s,fill,col,23)
  d.foot('Ordonnance du 3 juin 1944 ; restauration de la légalité républicaine en août 1944.')
 elif title=='Opération chirurgicale':
  d.t('Une intervention réalisée par une équipe soignante',480,125,27,bold=True)
  for x,s,col,fill in [(180,'Avant',BLUE,LIGHT),(480,'Intervention',ORANGE,PEACH),(780,'Après',GREEN,PALE)]:
   d.box((x-128,194,x+128,262),s,fill,col,27)
  for x,s in [(180,'Explications et\npréparation'),(480,'Soins réalisés\npar des professionnels'),(780,'Surveillance\net récupération')]:
   d.box((x-128,311,x+128,442),s,WHITE,LINE,23)
  d.arrow((310,227),(348,227),GRAY,4);d.arrow((610,227),(648,227),GRAY,4)
  d.foot('Repère général, sans geste médical ni conseil personnalisé.')
 elif title=='Fourches caudines':
  d.t('Une défaite romaine dans l’Italie antique',480,125,28,bold=True)
  d.box((322,173,638,253),'321 avant J.-C.',WHITE,BLUE,30)
  d.box((61,310,423,416),'Rome',LIGHT,BLUE,32)
  d.box((537,310,899,416),'Samnites',PALE,GREEN,32)
  d.t('Conflit',480,362,20,GRAY,True)
  d.t('Région du Samnium, près de Caudium',480,484,24,bold=True)
  d.foot('Repères historiques uniquement ; aucune reconstitution du déroulement du combat.')
 elif title=='Romioi':
  d.t('Un nom utilisé dans l’Empire romain d’Orient',480,125,28,bold=True)
  d.box((235,175,725,255),'Empire romain d’Orient',WHITE,BLUE,28)
  d.line((480,260),(250,324),GRAY,4);d.line((480,260),(710,324),GRAY,4)
  d.box((60,335,440,440),'Romioi : « Romains »\nNom des habitants',LIGHT,BLUE,25)
  d.box((520,335,900,440),'Empire byzantin\nNom employé en histoire',PALE,GREEN,25)
  d.foot('Deux appellations pour comprendre le même cadre historique.')
 else:raise ValueError(title)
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

