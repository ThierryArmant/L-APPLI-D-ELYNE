from pathlib import Path
import json,re,time,urllib.request,urllib.parse,urllib.error,io,hashlib
from PIL import Image,ImageOps,ImageDraw,ImageFont
OUT=Path('lot117');OUT.mkdir(exist_ok=True)
import unicodedata
choices=json.load(open('collecte-script/outils/v29-lot117-choix.json'));inv=json.load(open('inventaire117.json'));missing=set(inv['missingV'])
norm=lambda t:' '.join(unicodedata.normalize('NFKD',urllib.parse.unquote(t or '').replace('_',' ').casefold()).split())
meta=json.load(open('lot111/metadata.json'));pages={p['titre']:p for p in json.load(open('lot111/galeries.json'))}
rows=[]
for t,f in choices.items():
 if t not in missing:continue
 p=pages.get(t,{})
 if not any(a['nom']==f for a in p.get('alternatives',[])):continue
 m=meta.get(norm(f),{})
 if not m.get('auteur') or not m.get('description') or not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0',m.get('licence','')):continue
 rows.append(p|{'commons_nouveau':f}|m)
records=[];errors=[]
for r in rows:
 try:
  u=urllib.parse.urlparse(r['thumb'])
  assert u.scheme=='https' and u.hostname in ['upload.wikimedia.org','thumb.wikimedia.org']
  req=urllib.request.Request(r['thumb'],headers={'User-Agent':'MonCarnetElyneEducationalAlbum/1.1 (educational image candidates; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)','Accept':'image/*'})
  with urllib.request.urlopen(req,timeout=40) as f:raw=f.read()
  with Image.open(io.BytesIO(raw)) as im:
   im=ImageOps.exif_transpose(im).convert('RGB');im.thumbnail((960,600),Image.Resampling.LANCZOS)
   if min(im.size)<150:continue
   bg=Image.new('RGB',(960,600),'#e8dfd1');bg.paste(im,((960-im.width)//2,(600-im.height)//2))
  p=OUT/r['fichier'];bg.save(p,'WEBP',quality=84,method=6);records.append(r|{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':[960,600]})
  print('Téléchargé',r['titre'],flush=True)
 except urllib.error.HTTPError as e:
  errors.append([r['titre'],str(e)])
  if e.code in [429,503]:break
 except Exception as e:errors.append([r['titre'],str(e)])
 time.sleep(6)
(OUT/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
(OUT/'bilan.json').write_text(json.dumps({'candidats':len(rows),'pixels':len(records),'errors':errors},ensure_ascii=False,indent=2))
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for i in range(0,len(records),12):
 canvas=Image.new('RGB',(1200,900),'white');d=ImageDraw.Draw(canvas)
 for j,r in enumerate(records[i:i+12]):
  x=j%3*400;y=j//3*225
  with Image.open(OUT/r['fichier']) as im:im.thumbnail((395,202));canvas.paste(im,(x+(400-im.width)//2,y))
  d.text((x+4,y+205),r['titre'][:43],font=font,fill='black')
 canvas.save(OUT/f'sheet-{i//12}.jpg',quality=90)
