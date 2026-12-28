from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math
P=Path(__file__).parent
R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
C='#203b48';G='#50785e';A='#ac6b35';W='#f8f6f1'
def f(n,b=False):return ImageFont.truetype(B if b else R,n)
def t(d,x,y,s,n=23,b=False,c=C,anchor=None):d.text((x,y),s,font=f(n,b),fill=c,anchor=anchor)
def start(title,sub):
 im=Image.new('RGB',(960,600),W);d=ImageDraw.Draw(im);d.rectangle((0,0,960,110),fill=C);t(d,30,17,title,32 if len(title)>40 else 39,1,'white');t(d,32,72,sub,20,False,'#d7e8eb');return im,d
def end(im,d,name):
 t(d,28,567,'Schéma pédagogique original • Source des notions : Vikidia',17,False,'#4e6670');im.save(P/(name+'.webp'),'WEBP',quality=92,method=6)
def arr(d,a,b,color=C,width=5):
 d.line((a,b),fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);l=14;d.polygon([b,(b[0]-l*math.cos(ang-.5),b[1]-l*math.sin(ang-.5)),(b[0]-l*math.cos(ang+.5),b[1]-l*math.sin(ang+.5))],fill=color)
def box(d,bg,rect):d.rounded_rectangle(rect,radius=18,fill=bg)
def leaf(d,x,y,k=1,col=G):
 d.ellipse((x,y,x+62*k,y+31*k),fill=col);d.line((x,y+15*k,x+64*k,y+15*k),fill='#dce8ce',width=3)
def fish(d,x,y,k=1):
 d.ellipse((x,y,x+94*k,y+58*k),fill='#5798a5');d.polygon([(x+83*k,y+29*k),(x+123*k,y),(x+123*k,y+58*k)],fill='#5798a5');d.ellipse((x+12*k,y+16*k,x+20*k,y+24*k),fill=C)
# Feeding classification
im,d=start('Régime alimentaire','Ce dont se nourrit un être vivant')
for x,label,desc,bg in [(30,'Herbivore','Végétaux','#e4eedf'),(330,'Carnivore','Autres animaux','#f3e4d7'),(630,'Omnivore','Végétaux et animaux','#e2e8ef')]:
 box(d,bg,(x,153,x+285,518));t(d,x+142,180,label,26,1,anchor='mt');t(d,x+142,445,desc,22,anchor='mt')
 if label!='Carnivore':
  leaf(d,x+82,260,1.3);leaf(d,x+120,305,1)
 if label!='Herbivore':fish(d,x+68,335 if label=='Omnivore' else 285,1.2)
end(im,d,'v-regime-alimentaire')
# Process infusion
im,d=start('Infusion','L’eau chaude extrait des substances aromatiques des plantes')
for i,(label,bg) in enumerate([('Eau chaude','#e1eef4'),('Plantes sèches','#e4eddb'),('Liquide infusé','#f4e3cd')]):
 x=35+i*315;box(d,bg,(x,158,x+270,480));t(d,x+135,184,label,23,1,anchor='mt')
 d.rounded_rectangle((x+65,280,x+204,392),radius=18,outline=C,width=5);d.arc((x+193,300,x+250,363),270,90,fill=C,width=5)
 if i==0:d.rectangle((x+72,330,x+197,379),fill='#95c4dd')
 if i==1:
  d.rectangle((x+72,330,x+197,379),fill='#c4d8d0')
  for j in range(4):leaf(d,x+80+j*23,315+j%2*20,.5)
 if i==2:d.rectangle((x+72,330,x+197,379),fill='#b47c49')
 if i<2:arr(d,(x+274,320),(x+310,320))
t(d,480,520,'On laisse les plantes au contact de l’eau, puis on les retire si nécessaire.',21,anchor='mt')
end(im,d,'v-infusion')
# Freshwater plant cross section
im,d=start("Plantes à fleurs d’eau douce",'Des plantes adaptées à la vie dans l’eau douce')
d.rectangle((30,280,930,510),fill='#b8dce6');d.rectangle((30,500,930,530),fill='#a28c65')
d.line((30,280,930,280),fill='#447d9b',width=4)
for x in [125,175,225]:leaf(d,x,267,.7,'#5d975c')
d.line((456,500,456,270),fill=G,width=10);d.ellipse((396,260,516,286),fill=G);d.ellipse((430,235,482,270),fill='#df8eaa')
for x in [715,770,825]:
 d.line((x,500,x,350),fill=G,width=6)
 for y in [390,430,465]:leaf(d,x-30,y,.75)
t(d,55,147,'Flottantes',25,1);t(d,55,181,'Ex. lentille d’eau',20);arr(d,(165,214),(170,267))
t(d,390,147,'Enracinées',25,1);t(d,390,181,'Feuilles en surface',20);arr(d,(467,214),(469,261))
t(d,695,147,'Submergées',25,1);t(d,695,181,'Tiges sous l’eau',20);arr(d,(773,215),(770,350))
end(im,d,'v-plante-a-fleurs-d-eau-douce')
# Fût: tree anatomy plus rings
im,d=start('Fût d’un arbre','Partie du tronc comprise entre la souche et la première branche')
d.rectangle((222,245,275,510),fill='#946941')
d.polygon([(246,130),(100,275),(392,275)],fill='#4e8055');d.ellipse((102,200,385,300),fill='#4e8055')
d.line((260,256,330,210),fill='#946941',width=18)
d.line((130,510,400,510),fill='#657c58',width=4)
d.line((160,277,160,509),fill=A,width=5);d.line((150,277,180,277),fill=A,width=5);d.line((150,509,180,509),fill=A,width=5)
t(d,64,380,'Fût',29,1,A);t(d,300,493,'Souche',22);t(d,295,242,'Première branche',20)
for radius in reversed(range(15,125,17)):d.ellipse((700-radius,335-radius,700+radius,335+radius),fill='#e8ca98',outline='#906640',width=3)
t(d,700,166,'Coupe du tronc',25,1,anchor='mt');t(d,700,474,'Cernes de croissance',24,1,anchor='mt')
end(im,d,'v-fut')
# gleaning after harvest
im,d=start("Droit d’éteule",'Une pratique rurale du Moyen Âge, après la moisson')
for i,lab in enumerate(['Avant la moisson','Après la moisson','Ramassage des tiges']):
 x=30+i*315;box(d,'#f1e2bb',(x,154,x+273,502));t(d,x+136,174,lab,22,1,anchor='mt');d.rectangle((x+18,410,x+255,470),fill='#d7bc81')
 for k in range(7):
  xx=x+35+30*k;top=250 if i==0 else 382
  d.line((xx,435,xx,top),fill='#9d7837',width=5)
  if i==0:
   for j in range(3):d.ellipse((xx-12,top+j*15,xx+4,top+j*15+14),fill='#c69a43')
 if i==2:
  for k in range(10):d.line((x+92+k*7,345,x+125+k*6,430),fill='#ae8233',width=5)
  d.line((x+95,390,x+190,390),fill='#825444',width=6)
 if i<2:arr(d,(x+276,327),(x+308,327))
t(d,480,522,'Le droit permettait de récupérer la paille restant dans le champ.',22,anchor='mt')
end(im,d,'v-droit-d-eteule')
# Gregorian calendar date change only, no false global adoption.
im,d=start('Calendrier grégorien','Réforme instaurée en 1582 pour recaler le calendrier')
for x,day,txt in [(80,'4','octobre 1582'),(590,'15','octobre 1582')]:
 box(d,'#e5e9e9',(x,166,x+280,430));d.rectangle((x,170,x+280,222),fill='#557d88');t(d,x+140,195,'OCTOBRE',24,1,'white',anchor='mm');t(d,x+140,290,day,100,1,anchor='mm');t(d,x+140,380,txt,22,anchor='mm')
arr(d,(370,294),(580,294));t(d,480,245,'10 jours',26,1,anchor='mm')
t(d,480,465,'Dans les pays qui adoptent immédiatement la réforme.',22,anchor='mt')
t(d,480,505,'Les autres pays ont changé de calendrier à des dates différentes.',20,anchor='mt')
end(im,d,'v-calendrier-gregorien')
# Historical taxes diagram
im,d=start("Impôts royaux sous l’Ancien Régime",'Les prélèvements ne se limitaient pas aux impôts du roi')
box(d,'#e9dfc9',(350,155,610,245));t(d,480,186,'Population',28,1,anchor='mt')
for i,(label,sub,bg) in enumerate([('Roi','Impôts royaux','#e4e9f1'),('Seigneurs','Droits seigneuriaux','#efe2cc'),('Clergé','Prélèvements religieux','#e4eddf')]):
 x=35+i*315;box(d,bg,(x,350,x+270,485));arr(d,(480,248),(x+135,345));t(d,x+135,376,label,28,1,anchor='mt');t(d,x+135,424,sub,20,anchor='mt')
t(d,480,520,'Des privilèges dispensaient certains groupes de certains impôts.',21,anchor='mt')
end(im,d,'v-impots-royaux-en-france-sous-l-ancien-regime')
# Justice historical structures
im,d=start("Justice sous l’Ancien Régime",'Plusieurs autorités exerçaient la justice en France')
box(d,'#e4eaf0',(35,154,575,505));box(d,'#f0e2c9',(595,154,925,505))
t(d,305,185,'Justice royale',31,1,anchor='mt');t(d,760,185,'Justice seigneuriale',24,1,anchor='mt')
for x in [100,320,650]:
 d.polygon([(x,280),(x+90,225),(x+180,280)],fill='#687a80')
 for i in range(4):d.rectangle((x+18+i*47,285,x+36+i*47,367),fill='#82969a')
 d.rectangle((x,368,x+180,382),fill='#687a80')
t(d,305,410,'Tribunaux du roi',26,1,anchor='mt');t(d,305,454,'Importance croissante',21,anchor='mt')
t(d,760,410,'Tribunaux locaux',24,1,anchor='mt');t(d,760,454,'Subsistent',21,anchor='mt')
t(d,480,528,'Organisation historique simplifiée : les compétences étaient complexes.',20,anchor='mt')
end(im,d,'v-justice-en-france-sous-l-ancien-regime')
# Grelot cutaway
im,d=start('Grelot','Un petit objet sonore : le choc d’une bille contre la paroi')
d.ellipse((150,175,480,505),fill='#d9bb67',outline='#8e7037',width=6);d.ellipse((169,194,461,486),fill='#f7e9bc',outline='#8e7037',width=4)
d.rounded_rectangle((284,149,346,196),radius=14,outline='#8e7037',width=9)
d.ellipse((290,362,363,435),fill='#888f8d',outline=C,width=3)
d.line((252,455,380,455),fill='#745d45',width=11)
arr(d,(330,395),(433,357),A);arr(d,(332,395),(220,348),A)
for a,b,s in [((444,231),(575,185),'Enveloppe métallique'),((355,400),(570,355),'Petite bille à l’intérieur'),((380,455),(570,478),'Ouverture')]:
 arr(d,a,b);t(d,b[0]+10,b[1]-15,s,22,1)
end(im,d,'v-grelot')
# Maraca cutaway
im,d=start('Maraca','Instrument de percussion : le mouvement met les graines en vibration')
d.rounded_rectangle((264,342,334,522),radius=22,fill='#b88a52',outline='#785b3d',width=4)
d.ellipse((125,145,470,414),fill='#dfb57b',outline='#8d6336',width=6);d.ellipse((145,166,450,394),fill='#f3dfb9',outline='#8d6336',width=4)
for x,y in [(220,288),(245,323),(280,309),(308,350),(347,299),(368,329),(201,348),(395,282)]:d.ellipse((x,y,x+16,y+16),fill='#956a39')
arr(d,(275,315),(390,245),A);arr(d,(275,315),(180,225),A)
for a,b,s in [((446,209),(570,182),'Coque creuse'),((380,329),(570,325),'Graines ou petits grains'),((334,471),(570,470),'Manche')]:
 arr(d,a,b);t(d,b[0]+10,b[1]-15,s,22,1)
end(im,d,'v-maraca')
# Music electronic generation chain, no audio.
im,d=start('Musique électronique','Des appareils créent, transforment et diffusent les sons')
for i,(lab,bg) in enumerate([('Synthétiseur','#e2edf0'),('Ordinateur','#e6e2ef'),('Haut-parleur','#e9e7d9')]):
 x=30+i*315;box(d,bg,(x,155,x+275,486));t(d,x+136,180,lab,24,1,anchor='mt')
 if i==0:
  d.rounded_rectangle((x+38,270,x+237,387),radius=8,fill='#4e626a')
  for j in range(8):d.rectangle((x+48+22*j,310,x+66+22*j,372),fill='white')
  for j in [0,1,3,4,5]:d.rectangle((x+63+22*j,310,x+75+22*j,344),fill=C)
 if i==1:
  d.rounded_rectangle((x+40,255,x+235,369),radius=7,fill='#45626e')
  d.rectangle((x+54,269,x+220,354),fill='#c7dce0')
  pts=[(x+58+j,308+int(21*math.sin(j/9))) for j in range(160)];d.line(pts,fill='#417d90',width=3)
  d.rectangle((x+112,369,x+162,398),fill='#45626e')
 if i==2:
  d.rounded_rectangle((x+91,248,x+185,396),radius=8,fill='#50636b')
  for cy,r in [(286,19),(353,30)]:d.ellipse((x+138-r,cy-r,x+138+r,cy+r),fill='#263d46',outline='#91abb1',width=4)
 if i<2:arr(d,(x+279,324),(x+309,324))
t(d,480,518,'Création du son  →  traitement et arrangement  →  diffusion',22,anchor='mt')
end(im,d,'v-musique-electronique')
# periodic table graphics
for title,symbol,number,desc,purpose,name,color in [('Nickel','Ni','28','Métal gris argenté','Utilisé dans certains alliages et certaines pièces de monnaie.','v-nickel','#a9b8b8'),('Lithium','Li','3','Métal alcalin léger','Utilisé notamment dans des batteries rechargeables.','v-lithium','#c5c6ce')]:
 im,d=start(title,'Un élément chimique dans le tableau périodique')
 box(d,'#e0e8e8',(50,155,410,510));t(d,90,184,number,40,1);t(d,230,320,symbol,112,1,anchor='mm');t(d,230,460,title,28,1,anchor='mm')
 box(d,'#ebeadf',(444,155,910,510));t(d,470,191,'Repère',26,1);t(d,470,235,desc,25)
 if symbol=='Ni':
  for j in range(3):d.ellipse((490+j*68,306+j*9,594+j*68,379+j*9),fill=color,outline='#657b81',width=4)
  t(d,470,440,'Alliages et pièces de monnaie',22)
 else:
  d.rounded_rectangle((514,293,798,394),radius=12,outline=C,width=6);d.rectangle((800,323,820,365),fill=C)
  d.rectangle((530,309,741,378),fill='#76a58b');t(d,654,341,'+',35,1,'white',anchor='mm')
  t(d,470,440,'Batteries rechargeables',23)
 end(im,d,name)
