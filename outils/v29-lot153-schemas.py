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
 block(480,53,r['titre'],850,31,INK,True,2)
 block(480,107,r['sub'],850,21,INK,False,2)
 line((48,139),(912,139),'#ded8c8',2)
 # Original, generic medium pictogram: no visual from any work.
 d.rounded_rectangle((61,171,345,480),radius=20,fill='#e8eee8',outline=GREEN,width=3)
 c=INK;med=r['medium'];cx=203;cy=301
 if med in ('livre','bd'):
  d.polygon([(100,231),(187,214),(203,237),(219,214),(306,231),(306,365),(219,350),(203,368),(187,350),(100,365)],fill='#fffdf7',outline=c,width=6)
  line((203,237),(203,366),c,5)
  if med=='bd':
   for x in (113,218):
    d.rectangle((x,244,x+73,280),outline=BLUE,width=3)
    d.rectangle((x,291,x+73,338),outline=GOLD,width=3)
  else:
   for y in (254,278,302,326):
    line((118,y),(180,y-5),BLUE,4);line((225,y-5),(288,y),BLUE,4)
 elif med=='film':
  d.rounded_rectangle((112,243,260,350),radius=10,outline=c,fill='#fffdf7',width=6)
  d.polygon([(261,265),(296,246),(296,347),(261,328)],fill=BLUE,outline=c,width=4)
  d.ellipse((118,190,181,253),fill=CREAM,outline=c,width=5)
  d.ellipse((190,183,263,256),fill=CREAM,outline=c,width=5)
  for x,y in [(150,222),(226,219)]: d.ellipse((x-8,y-8,x+8,y+8),fill=GOLD)
 elif med=='jeu':
  d.rounded_rectangle((93,234,313,360),radius=45,fill=CREAM,outline=c,width=6)
  line((152,270),(152,327),BLUE,13);line((125,298),(179,298),BLUE,13)
  d.ellipse((236,266,259,289),fill=GOLD);d.ellipse((270,296,293,319),fill=GREEN)
  d.ellipse((220,308,242,330),fill=RED)
 elif med=='musique':
  # generic documentary pictogram, no notes, score or sound
  d.ellipse((111,209,292,390),outline=c,width=6,fill=CREAM)
  for rad in (70,54,38):d.ellipse((cx-rad,cy-rad,cx+rad,cy+rad),outline=BLUE,width=3)
  d.ellipse((cx-22,cy-22,cx+22,cy+22),fill=GOLD,outline=c,width=3)
 elif med=='media':
  d.rounded_rectangle((100,220,306,354),radius=12,outline=c,width=6,fill=CREAM)
  d.rectangle((119,238,287,333),fill='#e8eee8',outline=BLUE,width=3)
  line((203,355),(203,375),c,5);line((160,375),(246,375),c,5)
 elif med=='jouet':
  # three ordinary wooden blocks, no brand-specific shape
  d.rectangle((109,282,181,354),fill=BLUE,outline=c,width=4)
  d.rectangle((203,282,275,354),fill=GREEN,outline=c,width=4)
  d.polygon([(143,265),(192,211),(241,265)],fill=GOLD,outline=c,width=4)
 elif med=='institution':
  d.polygon([(100,249),(203,203),(306,249)],fill=CREAM,outline=c,width=5)
  for x in (125,180,235,280):line((x,250),(x,360),BLUE,10)
  line((103,361),(303,361),c,6);line((89,378),(317,378),c,6)
 else:raise ValueError(med)
 text(cx,420,r.get('medium_label',{'livre':'Roman','bd':'Bande dessinée','film':'Animation / cinéma','jeu':'Jeu vidéo','musique':'Histoire musicale','media':'Média / culture','institution':'Vie civique','jouet':'Culture du jouet'}[med]),22,c,True)
 for j,node in enumerate(r['nodes']):
  y=171+j*104;co=[BLUE,GOLD,GREEN][j]
  d.rounded_rectangle((368,y,899,y+93),radius=16,fill='#fff',outline=co,width=3)
  d.rounded_rectangle((368,y,379,y+93),radius=4,fill=co)
  block(634,y+25,node[0],490,23,co,True,1)
  block(634,y+65,node[1],490,23,INK,False,2)
 d.rounded_rectangle((48,509,912,563),radius=10,fill='#e8eee8')
 block(480,536,r['note'],832,20,INK,False,2)
 o=BytesIO();im.save(o,'WEBP',quality=90);return o.getvalue()

data=Path('outils/v29-lot153-donnees.json') if Path('outils/v29-lot153-donnees.json').exists() else Path('lot153-data.json')
rs=json.loads(data.read_text())
if '--preview' in sys.argv:
 out=Path('preview153');out.mkdir(exist_ok=True)
 for i,r in enumerate(rs): (out/f'{i:02}.webp').write_bytes(render(r))
 sys.exit()
before=json.loads(Path('avant.json').read_text());missing=set(before['missingV']);keys_exact=json.loads(Path('cles153.json').read_text())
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
 assert r['source'].startswith(('https://fr.vikidia.org/wiki/','https://www.police-nationale.interieur.gouv.fr/','https://www.mer.gouv.fr/','https://www.legifrance.gouv.fr/','https://www.icc-cpi.int/','https://www.larousse.fr/','https://www.justice.fr/','https://www.dgsi.interieur.gouv.fr/','https://www.ffe.com/','https://www.gg.gov.au/','https://legal.un.org/','https://lannuaire.service-public.gouv.fr/','https://www.service-public.gouv.fr/','https://www.justice.gouv.fr/','https://wikimediafoundation.org/'))
 row=dict(fichier=f,titre=t,type='schema',source=r['source'],licence='CC BY-SA 3.0',auteur='Mon Carnet Élyne — schéma original',credit=r['note']+' — Repère culturel original, pictogramme générique, non photographique. Aucune reproduction des personnages ni des éléments de l’œuvre. Source documentaire : '+r['source']+' ; CC BY-SA 3.0.',sha256=sha,pack='v29-lot153-schemas.json')
 idx['images'].append(row);accepted.append(t)
assert idx['images'][:len(old['images'])]==old['images'] and idx['comparaisons']==old['comparaisons'] and accepted
pack=Path('cartes/packs/v29-lot153-schemas.json');assert not pack.exists()
pack.write_text(json.dumps({'version':1,'images':packdata},separators=(',',':')))
p.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot153-audit.json').write_text(json.dumps({'ajouts':len(accepted),'acceptes':accepted,'deja_presents':skipped,'nature':'repères culturels originaux, sans reproduction d’œuvres protégées'},ensure_ascii=False,indent=2)+'\n')
