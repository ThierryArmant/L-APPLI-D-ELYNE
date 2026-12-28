"""Schémas pédagogiques originaux, lot 85 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot85.py dossier-sortie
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
 if title=='Schizophrénie':
  d.t('Un trouble de santé mentale',480,125,29,bold=True)
  d.person(480,269,BLUE,1.5)
  for x,s,col,fill in [(183,'Perception\nde la réalité',BLUE,LIGHT),(777,'Pensées et\ncomportements',ORANGE,PEACH)]:
   d.line((x+(130 if x<480 else -130),269),(480+(-56 if x<480 else 56),269),GRAY,4);d.box((x-130,213,x+130,325),s,fill,col,24)
  d.box((245,399,715,488),'Accompagnement et soins possibles',PALE,GREEN,25)
  d.foot('Les manifestations varient selon les personnes. Ce dessin n’est pas un outil de diagnostic.')
 elif title=="Trouble dissociatif de l'identité":
  d.t('Un trouble qui affecte le sentiment d’identité et la mémoire',480,125,26,bold=True)
  d.person(480,269,BLUE,1.5)
  d.box((54,210,315,322),'Identité\nperturbée',LIGHT,BLUE,25)
  d.box((645,210,906,322),'Trous de\nmémoire possibles',PEACH,ORANGE,25)
  d.line((320,266),(418,266),GRAY,4);d.line((542,266),(640,266),GRAY,4)
  d.box((215,399,745,489),'Une personne qui peut être accompagnée',PALE,GREEN,24)
  d.foot('Ce trouble est différent de la schizophrénie ; représentation symbolique, non diagnostique.')
 elif title=='Tumeur cérébrale':
  d.t('Une masse de cellules dans le cerveau',480,125,29,bold=True)
  d.d.ellipse((140,166,678,476),fill=LIGHT,outline=BLUE,width=5)
  for x,y in [(239,234),(361,211),(494,238),(576,325),(255,354),(391,401)]:
   d.d.arc((x-63,y-42,x+63,y+47),30,300,fill='#98bed0',width=4)
  d.d.ellipse((559,367,670,448),fill=LIGHT,outline=BLUE,width=3)
  d.rect((457,445,510,495),LIGHT,BLUE,9,3)
  for x,y,r in [(450,302,18),(471,316,16),(434,324,20),(462,341,16),(448,350,13)]:d.circ(x,y,r,PEACH,ORANGE,3)
  d.arrow((484,325),(727,292),ORANGE,4)
  d.box((729,235,913,347),'Masse\ncellulaire',PEACH,ORANGE,24)
  d.foot('Exemple schématique : il existe différents types de tumeurs. Le dessin ne représente pas un examen réel.')
 elif title=='Sous-alimentation':
  d.t('Lorsque les besoins alimentaires ne sont pas couverts durablement',480,125,26,bold=True)
  for x,s,col,fill in [(174,'Accès insuffisant\nà la nourriture',ORANGE,PEACH),(480,'Besoins en énergie\nnon couverts',BLUE,LIGHT),(786,'Santé et croissance\nfragilisées',GREEN,PALE)]:
   d.box((x-132,217,x+132,364),s,fill,col,24)
  d.arrow((311,291),(344,291),GRAY,4);d.arrow((617,291),(650,291),GRAY,4)
  d.t('La faim est un problème de santé et de solidarité',480,450,27,bold=True)
  d.foot('Explication générale de la sous-alimentation ; aucune indication de restriction alimentaire.')
 elif title=='Diététique':
  d.t('L’étude de l’alimentation adaptée aux besoins de chacun',480,125,27,bold=True)
  for x,s,col,fill in [(172,'Aliments et\nnutriments',BLUE,LIGHT),(480,'Besoins de la\npersonne',GREEN,PALE),(788,'Santé et\nconditions de vie',ORANGE,PEACH)]:
   d.box((x-130,185,x+130,291),s,fill,col,25)
   d.line((x,296),(480,380),GRAY,4)
  d.box((270,384,690,479),'Connaissance et accompagnement',WHITE,BLUE,25)
  d.foot('Une discipline de la santé ; le dessin ne prescrit aucun régime ni objectif de poids.')
 elif title=='Alcoolisme':
  d.t('La dépendance à l’alcool est un problème de santé',480,125,28,bold=True)
  d.person(238,280,BLUE,1.35);d.person(722,280,GREEN,1.35)
  d.d.ellipse((426,213,534,280),fill=PALE,outline=GREEN,width=3);d.t('Parler',480,246,24,GREEN,True)
  d.line((285,283),(421,246),GRAY,4);d.line((539,246),(675,283),GRAY,4)
  d.t('Personne concernée',238,393,25,BLUE,True);d.t('Professionnels de santé',722,393,24,GREEN,True)
  d.t('Un accompagnement est possible',480,478,29,bold=True)
  d.foot('La dépendance n’est pas un défaut moral. Ce dessin présente le principe d’aide, sans conseil de consommation.')
 elif title=='Transition de genre':
  d.t('Un parcours personnel qui peut prendre différentes formes',480,125,27,bold=True)
  d.person(480,205,BLUE,1)
  for x,s,col,fill in [(174,'Vie sociale',BLUE,LIGHT),(480,'Démarches\nadministratives',GREEN,PALE),(786,'Soins éventuels',ORANGE,PEACH)]:
   d.line((480,259),(x,335),GRAY,4);d.box((x-130,340,x+130,440),s,fill,col,25)
  d.foot('Les parcours diffèrent selon les personnes ; aucune de ces étapes n’est présentée comme obligatoire.')
 elif title=="État d'urgence":
  d.t('En France, un régime juridique exceptionnel',480,125,28,bold=True)
  d.box((290,169,670,249),'Situation de crise grave',PEACH,ORANGE,27)
  d.arrow((480,254),(480,306),GRAY,4)
  d.box((260,313,700,390),'Cadre prévu par la loi',LIGHT,BLUE,27)
  d.box((175,430,785,503),'Mesures temporaires encadrées',PALE,GREEN,25)
  d.arrow((480,395),(480,423),GRAY,4)
  d.foot('Le dispositif de 1955 est distinct des autres régimes d’exception. Schéma de principe, non juridique.')
 elif title=='Schisme de 1054':
  d.t('Une rupture progressive entre les Églises d’Orient et d’Occident',480,125,26,bold=True)
  d.box((292,168,668,252),'Christianisme médiéval',WHITE,BLUE,27)
  d.line((480,257),(480,300),GRAY,4);d.t('1054',480,323,30,ORANGE,True)
  for x,s,col,fill in [(244,'Église d’Occident\nRome',BLUE,LIGHT),(716,'Église d’Orient\nConstantinople',GREEN,PALE)]:
   d.line((480,350),(x,390),GRAY,4);d.box((x-180,397,x+180,482),s,fill,col,25)
  d.foot('1054 est une date symbolique d’une séparation construite sur plusieurs siècles.')
 elif title=="Serment d'Hippocrate":
  d.t('Un engagement éthique lié à l’exercice de la médecine',480,125,27,bold=True)
  d.rect((342,168,618,326),WHITE,BLUE,12,4);d.line((480,171),(480,323),BLUE,3)
  for x in [355,493]:
   for yy in [198,228,258,288]:d.line((x,yy),(x+112,yy),BLUE,3)
  for x,s,col,fill in [(172,'Respecter\nla personne',GREEN,PALE),(480,'Porter attention\nà la santé',BLUE,LIGHT),(788,'Garder le secret\nmédical',ORANGE,PEACH)]:
   d.line((480,333),(x,382),GRAY,3);d.box((x-130,390,x+130,486),s,fill,col,24)
  d.foot('Quelques principes illustrés du serment moderne ; ce n’est pas une reproduction du texte intégral.')
 else:raise ValueError(title)
 return d.im
TITLES={
  "Schizophrénie": "v-schizophrenie.webp",
  "Trouble dissociatif de l'identité": "v-trouble-dissociatif-de-l-identite.webp",
  "Tumeur cérébrale": "v-tumeur-cerebrale.webp",
  "Schisme de 1054": "v-schisme-de-1054.webp",
  "Sous-alimentation": "v-sous-alimentation.webp",
  "Diététique": "v-dietetique.webp",
  "État d'urgence": "v-etat-d-urgence.webp",
  "Transition de genre": "v-transition-de-genre.webp",
  "Serment d'Hippocrate": "v-serment-d-hippocrate.webp",
  "Alcoolisme": "v-alcoolisme.webp"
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
