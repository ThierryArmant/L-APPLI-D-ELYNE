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
 elif mode=='pyramid':
  # Diagram of the visual model only, without quantities, food bans, weight goals or restriction.
  bands=[(0,420,0,480,'Eau et hydratation','#c5e1ed'),(0,355,0,419,'Fruits, légumes, féculents','#cee2c8'),(0,290,0,354,'Sources de protéines et calcium','#f1e4bb'),(0,204,0,289,'Matières grasses','#e6d9ce')]
  # Each level has a label outside on the right, with a guide, so the narrow apex remains legible.
  for i,(_left,y,_right,b,lab,co) in enumerate(bands):
   cy=(y+b)/2
   half_bottom=(b-204)*0.82
   half_top=max(0,(y-204)*0.82)
   d.polygon([(350-half_top,y),(350+half_top,y),(350+half_bottom,b),(350-half_bottom,b)],fill=co,outline=INK,width=2)
   line((350+(half_top+half_bottom)/2,cy),(610,cy),INK,2)
   block(747,cy,lab,270,22,INK,True,2)
  block(481,181,'Exemple de structure, sans quantités prescrites',810,21,INK,False,1)
 elif mode=='merge':
  for i,node in enumerate(ns[:2]):
   x=130+i*400;card(x,163,300,150,node,[BLUE,GREEN][i])
   line((x+150,307),(x+150,330),INK,4)
  line((280,330),(680,330),INK,4);arrow((480,330),(480,357))
  card(235,360,490,132,ns[2],GOLD)
 else:raise ValueError(mode)
 d.rounded_rectangle((48,509,912,563),radius=10,fill='#e8eee8')
 block(480,536,r['note'],832,20,INK,False,2)
 o=BytesIO();im.save(o,'WEBP',quality=90);return o.getvalue()

data=Path('outils/v29-lot163-donnees.json') if Path('outils/v29-lot163-donnees.json').exists() else Path('lot163-data.json')
rs=json.loads(data.read_text())
if '--preview' in sys.argv:
 out=Path('preview163');out.mkdir(exist_ok=True)
 for i,r in enumerate(rs): (out/f'{i:02}.webp').write_bytes(render(r))
 sys.exit()
before=json.loads(Path('avant.json').read_text());missing=set(before['missingV']);keys_exact=json.loads(Path('cles163.json').read_text())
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
 assert r['source'].startswith(('https://fr.vikidia.org/wiki/','https://www.police-nationale.interieur.gouv.fr/','https://www.mer.gouv.fr/','https://www.legifrance.gouv.fr/','https://www.icc-cpi.int/','https://www.larousse.fr/','https://www.justice.fr/','https://www.dgsi.interieur.gouv.fr/','https://www.ffe.com/','https://www.gg.gov.au/','https://legal.un.org/','https://lannuaire.service-public.gouv.fr/','https://www.service-public.gouv.fr/','https://www.justice.gouv.fr/','https://www.smithsonianmag.com/','https://mandates.un.org/','https://www.one.be/','https://catalogue.bnf.fr/'))
 row=dict(fichier=f,titre=t,type='schema',source=r['source'],licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=r['note']+' — Schéma pédagogique original, non photographique. Source documentaire : '+r['source']+' ; CC BY-SA 3.0.',sha256=sha,pack='v29-lot163-schemas.json')
 idx['images'].append(row);accepted.append(t)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons'] and accepted
pack=Path('cartes/packs/v29-lot163-schemas.json');assert not pack.exists()
pack.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
p.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot163-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'schémas pédagogiques originaux, non photographiques'},ensure_ascii=False,indent=2)+'\n')
