"""Schémas pédagogiques originaux, lot 77 — CC0 1.0, sans photographie simulée.
Usage: python v29-schemas-lot77.py dossier-sortie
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
 if title=="Conseil de l'Union européenne":
  d.t('Les ministres des États membres se réunissent par domaine',480,125,27,bold=True)
  d.d.ellipse((222,181,738,462),fill=LIGHT,outline=BLUE,width=4)
  d.box((339,278,621,363),'Conseil de l’UE',WHITE,BLUE,27)
  for x,y in [(220,220),(480,174),(740,220),(740,426),(480,475),(220,426)]:d.person(x,y,BLUE,.65)
  d.t('Ministres',95,284,23,BLUE,True);d.t('Ministres',865,284,23,BLUE,True)
  d.foot('Exemple symbolique : les ministres négocient les lois avec le Parlement européen.')
 elif title=="Institutions de l'Union européenne":
  d.t('Sept institutions prévues par les traités',480,125,29,bold=True)
  boxes=[((44,172,323,259),'Parlement européen'),((340,172,620,259),'Conseil de l’UE'),((637,172,916,259),'Conseil européen'),((44,278,323,365),'Commission\neuropéenne'),((340,278,620,365),'Cour de justice\nde l’UE'),((637,278,916,365),'Banque centrale\neuropéenne'),((340,384,620,471),'Cour des comptes\neuropéenne')]
  for i,(b,s) in enumerate(boxes):d.box(b,s,LIGHT if i%2==0 else PALE,BLUE if i%2==0 else GREEN,24)
  d.foot('Chaque institution a des fonctions distinctes ; le Conseil de l’Europe n’est pas une institution de l’UE.')
 elif title=='Œil':
  d.t('La lumière traverse l’œil et atteint la rétine',480,125,29,bold=True)
  d.d.ellipse((214,172,680,478),fill=LIGHT,outline=BLUE,width=5)
  d.d.polygon([(240,260),(195,295),(176,324),(195,360),(240,392)],fill=LIGHT,outline=BLUE)
  d.line((255,235),(255,290),GREEN,7);d.line((255,360),(255,414),GREEN,7)
  d.d.ellipse((278,266,326,383),fill=WHITE,outline=BLUE,width=4)
  d.d.arc((233,185,665,465),-80,80,fill=ORANGE,width=9)
  d.d.polygon([(657,356),(765,403),(763,432),(649,387)],fill=PEACH,outline=ORANGE)
  for a,b in [((54,290),(282,309)),((54,359),(282,340)),((325,309),(650,329)),((325,340),(650,329))]:d.arrow(a,b,'#c28b22',3)
  d.t('Lumière',102,267,21,ORANGE,True)
  d.arrow((303,383),(324,483),GRAY,3);d.t('Cristallin',352,507,22,bold=True)
  d.arrow((637,260),(736,216),ORANGE,3);d.t('Rétine',810,216,23,ORANGE,True)
  d.arrow((745,411),(778,478),ORANGE,3);d.t('Nerf optique',807,508,22,bold=True)
  d.foot('Coupe schématique : la rétine transforme la lumière en signaux transmis au cerveau.')
 elif title=='Imagerie par résonance magnétique':
  d.t('Observer l’intérieur du corps sans rayons X',480,125,29,bold=True)
  d.rect((50,187,309,448),WHITE,BLUE);d.t('Aimant et ondes',180,220,25,bold=True)
  d.circ(180,329,72,LIGHT,BLUE,7);d.circ(180,329,37,WHITE,BLUE,3)
  d.rect((91,354,273,375),PALE,GREEN,4,3);d.circ(145,343,9,WHITE,GREEN,3);d.rect((159,335,220,350),PALE,GREEN,6,3)
  d.arrow((319,318),(353,318),GRAY)
  d.box((362,245,595,393),'Signaux des\ntissus',PALE,GREEN,26)
  d.arrow((605,318),(640,318),GRAY)
  d.rect((649,187,909,448),WHITE,BLUE);d.t('Images calculées',779,220,24,bold=True)
  d.laptop(779,331);d.d.ellipse((730,292,828,365),fill='#b5cedb',outline=BLUE,width=3)
  d.circ(779,329,20,WHITE,GRAY,2)
  d.foot('Principe simplifié de l’IRM ; le dessin de l’écran ne représente pas un véritable examen médical.')
 elif title=='Fermentation':
  d.t('Des micro-organismes transforment des sucres',480,125,29,bold=True)
  for i,(x,name,col) in enumerate([(168,'Sucres',BLUE),(480,'Levures',GREEN),(792,'Gaz CO₂',ORANGE)]):
   d.rect((x-115,185,x+115,395),WHITE,col)
   d.t(name,x,218,27,col,True)
   if i==0:
    for xx,yy in [(129,295),(190,295),(161,340)]:d.rect((xx-20,yy-20,xx+20,yy+20),LIGHT,BLUE,4)
   if i==1:
    for xx,yy in [(450,295),(513,320),(466,351)]:d.d.ellipse((xx-20,yy-27,xx+20,yy+27),fill=PALE,outline=GREEN,width=3);d.circ(xx+15,yy-17,9,PALE,GREEN)
   if i==2:
    for xx,yy,r in [(763,345,17),(812,299,23),(762,271,11)]:d.circ(xx,yy,r,PEACH,ORANGE)
  d.arrow((291,290),(356,290),GRAY);d.arrow((604,290),(668,290),GRAY)
  d.box((160,432,800,494),'Exemple : le gaz produit fait lever la pâte à pain',PALE,GREEN,24)
  d.foot('Exemple de fermentation par des levures : d’autres produits, dont l’éthanol, sont également formés.')
 elif title=='Médicament':
  d.t('Deux grandes sortes de substances dans sa composition',480,125,27,bold=True)
  d.box((55,193,420,345),'Principe actif\nAgit sur l’organisme',LIGHT,BLUE,27)
  d.box((540,193,905,345),'Excipients\nAident à obtenir la forme',PALE,GREEN,26)
  d.t('+',480,269,45,GRAY,True)
  d.arrow((237,353),(397,405),GRAY);d.arrow((723,353),(563,405),GRAY)
  d.box((285,410,675,488),'Médicament',PEACH,ORANGE,32)
  d.foot('Schéma de composition : un médicament doit être utilisé selon les indications d’un professionnel.')
 elif title=='Diarrhée':
  d.t('Des selles molles ou liquides, anormalement fréquentes',480,125,26,bold=True)
  d.box((70,192,425,318),'Selles molles\nou liquides',PEACH,ORANGE,28)
  d.arrow((437,255),(516,255),GRAY)
  d.box((529,192,890,318),'Perte d’eau\net de sels minéraux',LIGHT,BLUE,28)
  d.box((181,385,779,480),'Risque de déshydratation',PEACH,ORANGE,29)
  d.arrow((710,325),(710,377),ORANGE)
  d.foot('Schéma explicatif, non diagnostique. Un enfant malade doit en parler à un adulte.')
 elif title=='Psychologue':
  d.t('Un professionnel qui étudie les comportements et le vécu',480,125,26,bold=True)
  d.rect((65,187,895,465),WHITE,LINE)
  d.person(239,319,BLUE,1.35);d.person(721,319,GREEN,1.35)
  d.box((325,213,635,292),'Écoute et échange',LIGHT,BLUE,25)
  d.arrow((330,348),(625,348),GRAY,3);d.arrow((625,373),(330,373),GRAY,3)
  d.t('Personne reçue',239,419,25,bold=True);d.t('Psychologue',721,419,25,GREEN,True)
  d.foot('Exemple de consultation : les psychologues peuvent aussi exercer dans d’autres domaines.')
 elif title=='Misogynie':
  d.t('Hostilité ou mépris envers les femmes',480,125,29,bold=True)
  d.rect((59,185,445,468),WHITE,ORANGE);d.t('Exemple fictif',252,218,28,ORANGE,True)
  d.person(252,314,BLUE,1.1);d.box((85,398,419,452),'Dévalorisée car femme',PEACH,ORANGE,23)
  d.arrow((455,328),(512,328),GRAY)
  d.rect((524,185,901,468),WHITE,GREEN);d.t('Respect et égalité',712,218,28,GREEN,True)
  d.person(641,314,BLUE,1.1);d.person(783,314,GREEN,1.1)
  d.t('=',712,319,37,GREEN,True)
  d.box((548,398,877,452),'Même dignité pour tous',PALE,GREEN,23)
  d.foot('Il n’est pas acceptable de mépriser une personne parce qu’elle est une femme.')
 elif title=='Transphobie':
  d.t('Rejet ou hostilité envers les personnes transgenres',480,125,27,bold=True)
  d.rect((58,182,902,461),WHITE,LINE)
  d.person(185,305,BLUE,1.35)
  d.box((315,212,615,292),'Moqueries ou rejet',PEACH,ORANGE,26)
  d.box((315,345,615,425),'Écoute et respect',PALE,GREEN,26)
  d.line((250,305),(304,254),ORANGE,4)
  d.line((250,328),(304,385),GREEN,4)
  d.circ(763,253,41,PEACH,ORANGE);d.line((745,235),(781,271),ORANGE,5);d.line((781,235),(745,271),ORANGE,5)
  d.circ(763,385,41,PALE,GREEN);d.line((741,384),(757,400),GREEN,6);d.line((757,400),(788,367),GREEN,6)
  d.foot('Situation symbolique : chacun mérite le respect de son identité, sans insultes ni exclusion.')
 elif title=='Islamophobie':
  d.t('Préjugés ou hostilité envers les personnes musulmanes',480,125,26,bold=True)
  d.rect((61,187,899,460),WHITE,LINE)
  d.box((83,228,387,349),'Rejeter une personne\nà cause de sa religion',PEACH,ORANGE,25)
  d.arrow((401,288),(548,288),GRAY)
  d.box((561,228,877,349),'Respecter les personnes\net leur liberté de croyance',PALE,GREEN,24)
  d.t('Comportement hostile',236,404,23,ORANGE,True);d.t('Principe de respect',719,404,23,GREEN,True)
  d.foot('Distinguer la critique des idées religieuses et l’hostilité envers les personnes.')
 elif title=='Religions abrahamiques':
  d.t('Abraham est une figure importante de plusieurs traditions',480,125,27,bold=True)
  d.box((300,174,660,256),'Abraham',WHITE,BLUE,32)
  for x,s,col,fill in [(184,'Judaïsme',BLUE,LIGHT),(480,'Christianisme',GREEN,PALE),(776,'Islam',ORANGE,PEACH)]:
   d.line((480,259),(x,336),GRAY,4);d.box((x-131,344,x+131,435),s,fill,col,29)
  d.foot('Trois grandes religions abrahamiques : elles partagent une figure, mais ont des croyances distinctes.')
 elif title=='Mail':
  d.t('Un message transmis par courrier électronique',480,125,29,bold=True)
  d.rect((58,187,319,465),WHITE,BLUE);d.t('Expéditeur',188,217,25,bold=True)
  d.laptop(188,333)
  for cx in [188,772]:
   if cx==772:d.rect((641,187,902,465),WHITE,GREEN);d.t('Destinataire',772,217,25,bold=True);d.laptop(772,333)
   d.rect((cx-48,306,cx+48,358),WHITE,BLUE,4,3)
   d.line((cx-46,308),(cx,338),BLUE,3);d.line((cx,338),(cx+46,308),BLUE,3)
  d.arrow((328,324),(398,324),GRAY);d.arrow((561,324),(631,324),GRAY)
  d.box((405,262,554,386),'Réseau',PALE,GREEN,22)
  d.foot('Schéma simplifié : un courriel peut contenir du texte et des pièces jointes.')
 else: raise ValueError(title)
 return d.im
TITLES={
"Conseil de l'Union européenne":"v-conseil-de-l-union-europeenne.webp","Institutions de l'Union européenne":"v-institutions-de-l-union-europeenne.webp","Œil":"v-oeil.webp","Imagerie par résonance magnétique":"v-imagerie-par-resonance-magnetique.webp","Fermentation":"v-fermentation.webp","Médicament":"v-medicament.webp","Diarrhée":"v-diarrhee.webp","Psychologue":"v-psychologue.webp","Misogynie":"v-misogynie.webp","Transphobie":"v-transphobie.webp","Islamophobie":"v-islamophobie.webp","Religions abrahamiques":"v-religions-abrahamiques.webp","Mail":"v-mail.webp"}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 rows=[]
 for t,f in TITLES.items():
  p=out/f;draw(t).save(p,'WEBP',quality=90,method=6)
  with Image.open(p) as im: im.load();assert im.size==(W,H) and im.format=='WEBP'
  rows.append({'titre':t,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'largeur':W,'hauteur':H})
 (out/'empreintes.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
