import json,base64,hashlib,io,re,html,time,urllib.request,urllib.parse,urllib.error,unicodedata
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
root=Path('lot160-candidats'); root.mkdir(exist_ok=True)
rd=lambda p:json.loads(Path(p).read_text('utf-8'))
wr=lambda p,x:Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def norm(v):return ' '.join(unicodedata.normalize('NFKC',v or '').casefold().replace('_',' ').split())
def clean(v):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',v or '')).split())
ua='MonCarnetElyneEducationalAlbum/1.1 (documentary offline education; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
rows=rd('outils/v29-lot160-cibles.json'); keys=rd('cles160.json')
used={norm(urllib.parse.unquote(x.get('source','')).split('File:')[-1]) for x in rd('cartes/index.json')['images'] if x.get('source')}
wanted=[r for r in rows if r['titre'] in keys]; notices={}; logs=[]
names=list(dict.fromkeys('File:'+f for r in wanted for f in r['files'] if norm(f) not in used))
for i in range(0,len(names),12):
 args={'action':'query','format':'json','formatversion':'2','maxlag':'5','prop':'imageinfo|revisions','iiprop':'extmetadata|url|size|mime','iiurlwidth':'960','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|UsageTerms|AttributionRequired','rvprop':'content','rvslots':'main','titles':'|'.join(names[i:i+12]),'redirects':'1'}
 req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(args),headers={'User-Agent':ua,'Accept':'application/json'})
 try:
  with urllib.request.urlopen(req,timeout=60) as f:d=json.load(f)
  if 'error' in d:raise RuntimeError(d['error'])
  q=d.get('query',{}); files={norm(p['title']):p for p in q.get('pages',[]) if p.get('imageinfo')}
  aliases={norm(p['from']):norm(p['to']) for p in q.get('normalized',[])+q.get('redirects',[])}
  for n in names[i:i+12]:
   key=norm(n)
   for _ in range(5):
    if key not in aliases:break
    key=aliases[key]
   if key in files:notices[norm(n)]=files[key]
 except Exception as e:
  logs.append({'etape':'metadonnees','erreur':str(e)});break
 time.sleep(3)
records=[];stop=False
for r in wanted:
 if stop:break
 for filename in r['files']:
  p=notices.get(norm('File:'+filename))
  if not p:continue
  ii=p['imageinfo'][0];md=ii['extmetadata']
  val=lambda k:clean(md.get(k,{}).get('value',''))
  lic=val('LicenseShortName');url=val('LicenseUrl');author=val('Artist');credit=val('Credit')
  wt=((p.get('revisions') or [{}])[0].get('slots',{}).get('main',{}).get('content',''))
  tags=re.findall(r'\{\{\s*((?:PD[- _][A-Za-z0-9_ -]+|PD|Cc-zero|Cc-pd-mark))\s*(?:\||\}\})',wt,re.I)
  if re.search(r'deletion request|delete\s*\||no permission|copyright violation',wt,re.I):continue
  if lic=='Public domain':
   if not tags:continue
  elif not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+(?: [a-z]{2})?|CC0|Attribution',lic,re.I):continue
  if ii.get('mime') not in ('image/jpeg','image/png','image/webp','image/tiff'):continue
  if min(ii.get('width',0),ii.get('height',0))<130:continue
  src=ii.get('thumburl') or ii.get('url')
  u=urllib.parse.urlparse(src)
  if u.scheme!='https' or u.hostname not in ['upload.wikimedia.org','thumb.wikimedia.org']:continue
  try:
   req=urllib.request.Request(src,headers={'User-Agent':ua,'Accept':'image/*'})
   with urllib.request.urlopen(req,timeout=45) as f:data=f.read(15*1024*1024+1)
   if len(data)>15*1024*1024:raise ValueError('image > 15 Mio')
   with Image.open(io.BytesIO(data)) as im:
    im=ImageOps.exif_transpose(im).convert('RGBA');im.thumbnail((960,600),Image.Resampling.LANCZOS)
    if max(im.size)<600:
     scale=min(2.0,960/im.width,600/im.height);im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
   canvas=Image.new('RGBA',(960,600),'#e7e0d1');canvas.alpha_composite(im,((960-im.width)//2,(600-im.height)//2))
   dest=root/keys[r['titre']];canvas.convert('RGB').save(dest,'WEBP',quality=90,method=6)
   source='https://commons.wikimedia.org/wiki/'+urllib.parse.quote(p['title'].replace(' ','_'),safe=':')
   records.append(dict(titre=r['titre'],fichier=dest.name,commons_nouveau=p['title'][5:],source=source,thumb=src,licence=lic,licence_url=url,auteur=author,description=val('ImageDescription'),credit_source=credit,modeles_PD=tags,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),dimensions=[960,600],statut='candidat non validé'))
   print(r['titre'],lic,flush=True)
   time.sleep(5);break
  except urllib.error.HTTPError as e:
   logs.append({'titre':r['titre'],'fichier':filename,'erreur':f'HTTP {e.code}'})
   if e.code in (403,429,503):stop=True;break
   time.sleep(5)
  except Exception as e:logs.append({'titre':r['titre'],'fichier':filename,'erreur':str(e)});time.sleep(5)
wr(root/'records.json',records);wr(root/'echecs.json',logs)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i in range(0,len(records),12):
 batch=records[i:i+12];sheet=Image.new('RGB',(1200,225*((len(batch)+2)//3)),'white');draw=ImageDraw.Draw(sheet)
 for j,r in enumerate(batch):
  x=(j%3)*400;y=(j//3)*225
  with Image.open(root/r['fichier']) as im:
   im.thumbnail((400,200));sheet.paste(im,(x+(400-im.width)//2,y))
  draw.text((x+4,y+202),r['titre'],fill='black',font=font)
 sheet.save(root/f'sheet-{i//12}.jpg',quality=90)
print(len(records),'candidats, aucune intégration',flush=True)
