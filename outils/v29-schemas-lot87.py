"""Schémas pédagogiques originaux, lot 87 — CC0 1.0, sans photographie simulée.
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
 if title=='Règle de saint Benoît':
  d.t('Un texte qui organise la vie des moines',480,125,28,bold=True)
  d.rect((355,163,605,275),WHITE,BLUE,10,4);d.line((480,168),(480,270),BLUE,3)
  for yy in (190,215,240):
   d.line((369,yy),(466,yy),BLUE,3);d.line((494,yy),(591,yy),BLUE,3)
  for x,s,col,fill in [(170,'Prier',BLUE,LIGHT),(480,'Lire',GREEN,PALE),(790,'Travailler',ORANGE,PEACH)]:
   d.line((480,281),(x,344),GRAY,4);d.box((x-130,350,x+130,450),s,fill,col,29)
  d.foot('Trois activités centrales de la vie bénédictine, en communauté.')
 elif title=='Extrême droite':
  d.t('Une famille de mouvements politiques',480,125,28,bold=True)
  for i,s in enumerate(['Extrême\ngauche','Gauche','Centre','Droite','Extrême\ndroite']):
   xx=54+i*172
   d.box((xx,195,xx+164,282),s,PEACH if i==4 else LIGHT,ORANGE if i==4 else BLUE,21)
  d.line((60,302),(899,302),GRAY,4)
  d.line((824,289),(824,333),ORANGE,4)
  d.box((545,340,910,465),'Souvent : nationalisme\net valorisation de l’autorité',PEACH,ORANGE,23)
  d.box((48,350,502,456),'Le vocabulaire politique\ndépend du pays et de l’époque',WHITE,GRAY,22)
  d.foot('Repère simplifié : les courants politiques sont divers ; ce dessin ne classe aucun parti.')
 elif title=='Génocide culturel':
  d.t('La destruction intentionnelle de la culture d’un groupe',480,125,27,bold=True)
  for x,s,col,fill in [(170,'Langues',BLUE,LIGHT),(480,'Traditions',GREEN,PALE),(790,'Patrimoine',ORANGE,PEACH)]:
   d.box((x-130,185,x+130,262),s,fill,col,27)
   d.line((x,269),(480,331),GRAY,4)
  d.box((240,338,720,417),'Transmission culturelle menacée',PEACH,ORANGE,25)
  d.t('Préserver les cultures et respecter les personnes',480,482,25,bold=True)
  d.foot('Le mot peut désigner un ethnocide ; il ne suffit pas à établir une qualification juridique de génocide.')
 elif title=='Messie':
  d.t('Une notion religieuse liée à l’idée du salut',480,125,27,bold=True)
  d.box((340,169,620,247),'Messie',WHITE,BLUE,30)
  for x,s,col,fill in [(240,'Dans le judaïsme\nUne figure attendue',BLUE,LIGHT),(720,'Dans le christianisme\nJésus-Christ',GREEN,PALE)]:
   d.line((480,252),(x,317),GRAY,4);d.box((x-200,325,x+200,441),s,fill,col,25)
  d.foot('Exemples de deux traditions religieuses ; leurs interprétations ne sont pas identiques.')
 elif title=='Mafia':
  d.t('Un type de criminalité organisée',480,125,28,bold=True)
  d.box((277,164,683,240),'Organisation criminelle',PEACH,ORANGE,27)
  for x,s,col,fill in [(246,'Victimes\net intimidation',ORANGE,PEACH),(714,'Atteintes à la\nvie collective',BLUE,LIGHT)]:
   d.line((480,247),(x,292),GRAY,4);d.box((x-185,298,x+185,387),s,fill,col,23)
  d.box((175,428,785,503),'Réponse : protection des victimes et justice',PALE,GREEN,25)
  d.foot('La criminalité organisée nuit à la société ; la justice lutte contre les infractions.')
 elif title=='Enfant illégitime':
  d.t('Une ancienne appellation juridique et sociale',480,125,27,bold=True)
  d.box((49,190,424,279),'Enfant né\nde parents mariés',LIGHT,BLUE,25)
  d.box((536,190,911,279),'Enfant né\nde parents non mariés',LIGHT,BLUE,25)
  d.line((236,284),(480,340),GRAY,4);d.line((724,284),(480,340),GRAY,4)
  d.box((220,348,740,451),'Même dignité, mêmes droits',PALE,GREEN,29)
  d.foot('En France : égalité des droits liés à la filiation légalement établie, sous réserve de l’adoption simple.')
 elif title=='Ostracisme (Grèce antique)':
  d.t('Un vote de bannissement à Athènes au Ve siècle avant J.-C.',480,125,26,bold=True)
  d.d.polygon([(90,212),(220,171),(330,246),(275,356),(105,346)],fill=PEACH,outline=ORANGE,width=4)
  d.t('Nom',204,269,29,ORANGE,True)
  d.t('Tesson de poterie',205,390,24,bold=True)
  d.arrow((351,270),(419,270),GRAY,5)
  d.box((430,218,906,323),'Décision politique de la cité',LIGHT,BLUE,26)
  d.arrow((668,329),(668,368),GRAY,4)
  d.box((474,376,862,466),'Exil pour dix ans',PALE,GREEN,26)
  d.foot('Schéma historique ; le dessin du tesson est symbolique, pas une photographie de vestige.')
 elif title=='Querelle des Bouffons':
  d.t('Un débat sur l’opéra au XVIIIe siècle',480,125,28,bold=True)
  d.box((310,166,650,238),'Paris, 1752',WHITE,BLUE,30)
  d.line((480,244),(240,307),GRAY,4);d.line((480,244),(720,307),GRAY,4)
  d.box((40,315,440,419),'Partisans de\nl’opéra français',LIGHT,BLUE,26)
  d.box((520,315,920,419),'Partisans de\nl’opéra bouffe italien',PEACH,ORANGE,25)
  d.t('Deux visions du théâtre musical',480,482,27,bold=True)
  d.foot('La représentation de La Serva Padrona en 1752 déclenche la controverse. Aucun extrait musical.')
 elif title=='Projet de Troisième Restauration':
  d.t('Une tentative de retour à la monarchie en France',480,125,27,bold=True)
  d.line((160,270),(800,270),GRAY,5)
  for x,y,s,col,fill in [(160,'1870','Proclamation\nde la République',BLUE,LIGHT),(480,'1873','Projet de\nrestauration',ORANGE,PEACH),(800,'1875','Lois\nconstitutionnelles',GREEN,PALE)]:
   d.circ(x,270,11,col,col,3);d.t(y,x,218,32,col,True);d.line((x,284),(x,321),GRAY,3);d.box((x-138,329,x+138,435),s,fill,col,23)
  d.foot('Le projet monarchiste échoue ; les institutions républicaines se consolident.')
 elif title=='Kodomo':
  d.t('Une catégorie de mangas pour les jeunes lecteurs',480,125,28,bold=True)
  d.rect((103,171,414,473),WHITE,BLUE,13,4)
  for b in [(124,191,273,308),(286,191,392,308),(124,324,392,452)]:d.rect(b,LIGHT,BLUE,4,3)
  d.circ(198,246,28,PEACH,ORANGE,3);d.d.polygon([(308,282),(336,221),(373,282)],fill=PALE,outline=GREEN,width=3)
  d.d.arc((184,349,330,430),0,180,fill=BLUE,width=4);d.circ(257,371,22,WHITE,BLUE,3)
  d.box((489,210,897,319),'Kodomo = enfant\n(en japonais)',LIGHT,BLUE,26)
  d.box((489,347,897,449),'Histoires destinées\naux jeunes lecteurs',PALE,GREEN,24)
  d.foot('Exemple schématique de page à cases, sans personnage ni dessin d’une œuvre existante.')
 else:raise ValueError(title)
 return d.im
TITLES={
  "Règle de saint Benoît": "v-regle-de-saint-benoit.webp",
  "Extrême droite": "v-extreme-droite.webp",
  "Génocide culturel": "v-genocide-culturel.webp",
  "Messie": "v-messie.webp",
  "Mafia": "v-mafia.webp",
  "Enfant illégitime": "v-enfant-illegitime.webp",
  "Ostracisme (Grèce antique)": "v-ostracisme-grece-antique.webp",
  "Querelle des Bouffons": "v-querelle-des-bouffons.webp",
  "Projet de Troisième Restauration": "v-projet-de-troisieme-restauration.webp",
  "Kodomo": "v-kodomo.webp"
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
