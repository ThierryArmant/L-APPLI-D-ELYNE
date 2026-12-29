import json,sys,hashlib,base64,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO

W,H=960,600
BG='#f5f1e7'; INK='#243a3a'; BLUE='#337eaa'; GREEN='#4e8d61'; RED='#b65445'; GOLD='#8a672d'; CREAM='#fffdf7'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD=FONT.replace('Sans.ttf','Sans-Bold.ttf')
def text(x,y,s,n=23,c=INK,b=False,anchor='mm'):
 d.text((x,y),s,font=ImageFont.truetype(BOLD if b else FONT,n),fill=c,anchor=anchor)
def wrap(s,width,n,b=False):
 f=ImageFont.truetype(BOLD if b else FONT,n); lines=[]; line=''
 for word in s.split():
  q=(line+' '+word).strip()
  if f.getlength(q)>width and line:lines.append(line);line=word
  else:line=q
 if line:lines.append(line)
 return lines
def block(x,y,s,width,n=24,c=INK,b=False,maxlines=3):
 while True:
  lines=wrap(s,width,n,b)
  if len(lines)<=maxlines and all(ImageFont.truetype(BOLD if b else FONT,n).getlength(l)<=width for l in lines):break
  n-=1
  assert n>=14,s
 for i,l in enumerate(lines):text(x,y+(i-(len(lines)-1)/2)*(n+6),l,n,c,b)
def line(a,b,c=INK,w=5):d.line([a,b],fill=c,width=w)
def arrow(a,b,c=INK):
 line(a,b,c,5);ang=math.atan2(b[1]-a[1],b[0]-a[0])
 d.polygon([b,(b[0]-16*math.cos(ang-.5),b[1]-16*math.sin(ang-.5)),(b[0]-16*math.cos(ang+.5),b[1]-16*math.sin(ang+.5))],fill=c)
def card(x,y,w,h,node,c):
 d.rounded_rectangle((x,y,x+w,y+h),radius=18,fill='#ffffff',outline=c,width=3)
 d.rounded_rectangle((x,y,x+w,y+8),radius=4,fill=c)
 block(x+w/2,y+40,node[0],w-24,24,c,True,2)
 block(x+w/2,y+h*.68,node[1],w-24,22,INK,False,4)
def render(r):
 global im,d
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 d.rounded_rectangle((24,20,936,580),radius=24,fill=CREAM,outline='#d7cfba',width=3)
 block(480,53,r.get('titreCourt',r['titre']),850,30,INK,True,2)
 block(480,107,r['sub'],850,21,INK,False,2)
 line((48,139),(912,139),'#ded8c8',2)
 ns=r['nodes'];mode=r['mode'];cs=[BLUE,GOLD,GREEN]
 if mode=='time':
  line((150,198),(810,198),INK,4);arrow((810,198),(880,198))
  for i,node in enumerate(ns):
   x=185+i*295;c=cs[i]
   d.ellipse((x-11,187,x+11,209),fill=c,outline=CREAM,width=2)
   block(x,166,node[0],260,24,c,True,1)
   line((x,210),(x,238),c,3)
   card(x-132,238,264,238,node[1:],c)
 elif mode in ['compare','flow2','flow']:
  n=len(ns); w=350 if n==2 else 247;gap=86 if n==2 else 42;x=(960-n*w-(n-1)*gap)//2
  for i,node in enumerate(ns):
   card(x,206,w,255,node,cs[i])
   if i<n-1:
    if mode=='compare':
     line((x+w+gap/2,220),(x+w+gap/2,448),'#d7cfba',3)
    else:arrow((x+w+4,333),(x+w+gap-4,333))
   x+=w+gap
 elif mode=='fork':
  card(295,155,370,135,ns[0],BLUE)
  line((480,290),(480,314),BLUE,4)
  line((185,314),(775,314),BLUE,4)
  for i,node in enumerate(ns[1:]):
   x=185+i*295;arrow((x,314),(x,339),BLUE);card(x-132,343,264,149,node,[GREEN,GOLD,RED][i])
 elif mode=='merge':
  for i,node in enumerate(ns[:2]):
   x=130+i*400;card(x,157,300,150,node,[BLUE,GREEN][i])
   line((x+150,307),(x+150,330),INK,4)
  line((280,330),(680,330),INK,4);arrow((480,330),(480,357))
  card(235,360,490,132,ns[2],GOLD)

 elif mode=='airway':
  for i,node in enumerate(ns):
   x=245+i*470;y=320
   d.ellipse((x-118,y-118,x+118,y+118),fill='#d99686',outline=INK,width=4)
   d.ellipse((x-90,y-90,x+90,y+90),fill='#e8b6a8')
   q=72 if i==0 else 31
   d.ellipse((x-q,y-q,x+q,y+q),fill='#d8edf2',outline=BLUE,width=3)
   block(x,167,node[0],380,26,BLUE if i==0 else RED,True,1)
   block(x,468,node[1],400,23,INK,False,2)
  arrow((365,320),(590,320))
  block(480,285,'Rétrécissement',205,19,INK,True,2)
 elif mode=='renal':
  for x,y,c in [(160,250,RED),(160,392,BLUE)]:
   d.rounded_rectangle((x-95,y-42,x+95,y+42),radius=15,fill=c)
   block(x,y,'Sang entrant' if c==RED else 'Sang filtré',175,21,'white',True,2)
  arrow((260,250),(350,250),RED);arrow((350,392),(260,392),BLUE)
  d.ellipse((360,185,625,448),fill='#c17a71',outline=INK,width=4)
  d.ellipse((492,252,650,408),fill=CREAM)
  block(452,320,'Rein',145,29,'white',True,1)
  arrow((570,420),(756,447),GOLD)
  block(768,403,'Déchets vers l’urine',190,23,GOLD,True,2)
  block(752,220,'Filtration réduite si insuffisance',240,23,RED,True,3)
 elif mode=='ishihara':
  import random
  rng=random.Random(136)
  x0,y0=252,320
  for i in range(-10,11):
   for j in range(-10,11):
    if i*i+j*j>103:continue
    x=x0+i*12+rng.randint(-2,2);y=y0+j*12+rng.randint(-2,2)
    motif=(abs(i)<=1 and -5<=j<=5) or (abs(j)<=1 and -6<=i<=6)
    col=rng.choice(['#537eab','#6e94bb','#365d8a']) if motif else rng.choice(['#d0ab61','#efc986','#f5d798','#b88e49'])
    rad=rng.randint(4,6);d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=col)
  block(252,467,'Illustration de principe',380,24,INK,True,1)
  card(482,190,405,132,ns[0],BLUE)
  card(482,346,405,132,ns[1],GREEN)
 else:raise ValueError(mode)
 d.rounded_rectangle((48,509,912,563),radius=10,fill='#e8eee8')
 block(480,536,r['note'],832,20,INK,False,2)
 o=BytesIO();im.save(o,'WEBP',quality=90);return o.getvalue()

data=Path('outils/v29-lot139-donnees.json') if Path('outils/v29-lot139-donnees.json').exists() else Path('lot139-data.json')
rs=json.loads(data.read_text())
if '--preview' in sys.argv:
 out=Path('preview139');out.mkdir(exist_ok=True)
 for i,r in enumerate(rs): (out/f'{i:02}.webp').write_bytes(render(r))
 sys.exit()
before=json.loads(Path('avant.json').read_text());missing=set(before['missingV']);keys_exact=json.loads(Path('cles139.json').read_text())
p=Path('cartes/index.json');idx=json.loads(p.read_text());old=json.loads(json.dumps(idx)); keys={f.removesuffix('.webp') for z in idx['images'] for f in [z['fichier'],*z.get('alias',[])]}|{z['fichier'].removesuffix('.webp') for z in idx['comparaisons']}
accepted=[];skipped=[];packdata={}
for r in rs:
 t=r['titre']
 if t not in missing:skipped.append(t);continue
 f=keys_exact[t]
 if f.removesuffix('.webp') in keys:skipped.append(t);continue
 raw=render(r)
 with Image.open(BytesIO(raw)) as im:im.load();assert im.format=='WEBP' and im.size==(960,600)
 sha=hashlib.sha256(raw).hexdigest();assert sha not in {z.get('sha256') for z in idx['images']}
 packdata[f]=base64.b64encode(raw).decode('ascii');keys.add(f.removesuffix('.webp'))
 assert r['source'].startswith(('https://www.ameli.fr/','https://www.who.int/','https://presse.inserm.fr/','https://www.inserm.fr/','https://www.chu-lyon.fr/','https://www.msdmanuals.com/','https://ofb.gouv.fr/','https://www.croix-rouge.fr/'))
 row=dict(fichier=f,titre=t,type='schema',source=r['source'],licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=r['note']+' — Schéma pédagogique original, non photographique. Source documentaire : '+r['source']+' ; CC BY-SA 3.0.',sha256=sha,pack='v29-lot139-schemas.json')
 idx['images'].append(row);accepted.append(t)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons'] and accepted
pack=Path('cartes/packs/v29-lot139-schemas.json');assert not pack.exists()
pack.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
p.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot139-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'schémas pédagogiques originaux, non photographiques'},ensure_ascii=False,indent=2)+'\n')
