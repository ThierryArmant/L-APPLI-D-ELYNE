from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
P=Path(__file__).parent
W,H=960,600
R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False):return ImageFont.truetype(B if b else R,n)
def canvas(title,sub,accent):
 im=Image.new('RGB',(W,H),'#f8f6f1');d=ImageDraw.Draw(im)
 d.rectangle((0,0,W,114),fill='#162a38')
 d.text((32,18),title,font=font(38,1),fill='white')
 d.text((35,73),sub,font=font(20),fill='#e8f4f6')
 d.rectangle((0,114,W,120),fill=accent)
 return im,d
def text(d,x,y,s,n=23,b=False,c='#172d3a'):d.text((x,y),s,font=font(n,b),fill=c)
def footer(d,s):text(d,30,566,s,17,False,'#3f5964')
def save(im,n):im.save(P/n,'WEBP',quality=92,method=6)
# Iguana: deliberately schematic, original simplified anatomy and color annotation.
im,d=canvas('Iguane rose','Conolophus marthae — schéma simplifié de coloration','#dc719d')
d.rounded_rectangle((24,138,936,432),radius=22,fill='#f3e8e9')
# Color patches and anatomical silhouette, not a reconstruction of one individual.
pink='#ce7390'; dark='#4d4248'; outline='#483b43'
d.polygon([(382,270),(482,245),(574,262),(663,285),(743,299),(879,315),(796,323),(690,319),(567,317),(447,322)],fill=pink,outline=outline,width=4)
d.ellipse((239,225,566,334),fill=pink,outline=outline,width=4)
d.polygon([(240,241),(181,224),(130,234),(103,257),(110,281),(175,287),(243,280)],fill=pink,outline=outline,width=4)
d.ellipse((155,244,170,259),fill=dark);d.ellipse((159,247,164,252),fill='white')
for x in [282,335,390,444,498]:
 d.polygon([(x-7,243),(x+18,238),(x+35,285),(x+16,326),(x-7,321),(x+6,280)],fill=dark)
for x in [282,319,356,393,430,467,504]:
 d.polygon([(x,230),(x+9,210),(x+18,230)],fill=dark)
for a,b in [(302,333),(477,333)]:
 d.line((a,b,a-28,b+47,a-62,b+47),fill=dark,width=25,joint='curve')
 for k in range(3):d.line((a-62,b+47,a-80,b+37+k*10),fill=dark,width=5)
for x0,y0,x1,y1 in [(145,226,102,173),(394,241,453,167),(700,302,831,211)]:
 d.line((x0,y0,x1,y1),fill='#633549',width=3)
text(d,40,143,'Tête rose',21,1)
text(d,445,139,'Bandes sombres',21,1)
text(d,748,182,'Longue queue',21,1)
d.rounded_rectangle((28,447,932,547),radius=16,fill='#e2f0e9')
text(d,50,463,'Où vit cette espèce ?',23,1)
text(d,50,501,'Équateur  →  Galápagos  →  île Isabela  →  volcan Wolf',24)
footer(d,'Dessin pédagogique original • Source : Galápagos Conservancy')
save(im,'v-iguane-rose.webp')
# Biographical timeline with original stage spotlights and stylized pose, not a portrait.
im,d=canvas('Carolyn Carlson','Parcours d’une chorégraphe de danse contemporaine','#9b7ac7')
d.rounded_rectangle((30,148,280,538),radius=18,fill='#e9e1f4')
d.polygon([(88,165),(45,475),(248,475),(214,165)],fill='#d1c2ed')
d.ellipse((145,213,181,249),fill='#533a75')
d.line((162,249,133,326,163,383),fill='#533a75',width=19,joint='curve')
d.line((146,275,86,252,65,191),fill='#533a75',width=12,joint='curve')
d.line((146,275,211,242,235,201),fill='#533a75',width=12,joint='curve')
d.line((134,325,91,386,55,429),fill='#533a75',width=16,joint='curve')
d.line((134,325,181,395,223,453),fill='#533a75',width=16,joint='curve')
d.line((52,475,255,475),fill='#7854a5',width=3)
text(d,47,496,'Silhouette symbolique',17)
d.line((340,180,340,498),fill='#9180b4',width=6)
items=[('1974–1980','Opéra de Paris','Danse et création chorégraphique'),('1980–1984','La Fenice, Venise','Direction artistique'),('1999','Atelier de Paris','Création d’un lieu de transmission'),('2004–2013','Roubaix','Direction du centre chorégraphique')]
for i,(date,city,desc) in enumerate(items):
 y=160+i*95;d.ellipse((327,y+17,353,y+43),fill='#6b4c9a')
 text(d,370,y,date,22,1,'#6b4c9a');text(d,530,y,city,25,1)
 text(d,370,y+36,desc,21)
footer(d,'Frise pédagogique originale • Source : Carolyn Carlson Company')
save(im,'v-carolyn-carlson.webp')
# Bart: proportional height diagram with abstract bear and person silhouettes, no portrait.
im,d=canvas("Bart l’ours",'Un ours brun devenu acteur (1977–2000)','#bf8a54')
d.rounded_rectangle((25,139,560,543),radius=18,fill='#ece5d7')
# axis: 0 m at 495, 1 m=110 pixels, 2.9m top176.
for m in range(4):
 y=495-m*110;d.line((62,y,530,y),fill='#c0b49d',width=2);text(d,32,y-17,str(m)+' m',17)
d.ellipse((179,181,310,305),fill='#78533b')
d.ellipse((178,175,215,213),fill='#78533b');d.ellipse((276,175,313,213),fill='#78533b')
d.ellipse((213,235,286,278),fill='#ab805d')
d.ellipse((165,276,330,466),fill='#78533b')
d.rounded_rectangle((145,282,181,409),radius=16,fill='#78533b')
d.rounded_rectangle((316,282,355,409),radius=16,fill='#78533b')
d.rounded_rectangle((187,425,239,495),radius=16,fill='#78533b')
d.rounded_rectangle((255,425,307,495),radius=16,fill='#78533b')
# human ~1.65m
d.ellipse((422,313,455,346),fill='#355b6c');d.rounded_rectangle((419,343,458,420),radius=10,fill='#355b6c')
d.line((420,355,401,405),fill='#355b6c',width=12);d.line((457,355,476,405),fill='#355b6c',width=12)
d.line((431,417,424,495),fill='#355b6c',width=14);d.line((447,417,455,495),fill='#355b6c',width=14)
text(d,177,150,'≈ 2,9 m',24,1);text(d,394,279,'1,65 m',20,1)
text(d,57,514,'Comparaison de taille indicative',20)
text(d,591,151,'≈ 680 kg',40,1,'#805d3f')
text(d,592,204,'Masse à l’âge adulte',23)
d.line((590,247,925,247),fill='#d3c4ad',width=2)
text(d,592,265,'Plus de 30',36,1,'#805d3f')
text(d,592,312,'films et émissions',23)
text(d,592,361,'Au cinéma : L’Ours,',22,1);text(d,592,392,'de Jean-Jacques Annaud.',21)
text(d,592,454,'1990 : création de',22,1);text(d,592,484,'Vital Ground, pour les ours',20);text(d,592,512,'sauvages et leur habitat.',20)
footer(d,'Schéma comparatif original • Source : Vital Ground Foundation')
save(im,'v-bart-l-ours.webp')
