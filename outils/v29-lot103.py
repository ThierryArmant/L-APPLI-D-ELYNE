import json,re,time,urllib.request,urllib.parse,urllib.error,html,io,hashlib
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
items=json.loads(Path('outils/v29-lot103-titres.json').read_text())
out=Path('lot103');out.mkdir(exist_ok=True)
UA='MonCarnetElyneEducationalAlbum/1.0 (metadata and educational images; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(url,kind='application/json'):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA,'Accept':kind}),timeout=60) as f:return f.read()
def api(base,**params):
 d=json.loads(req(base+'?'+urllib.parse.urlencode(dict(format='json',maxlag=5,**params))))
 if 'error' in d:raise RuntimeError(d['error'])
 return d
def clean(s):return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s or '')).split())
def norm(s):return ' '.join(s.replace('_',' ').casefold().split())
idx=json.loads(Path('cartes/index.json').read_text())
known={x['fichier'] for x in idx['images']}|{y for x in idx['images'] for y in x.get('alias',[])}
sources={norm(urllib.parse.unquote(x.get('source','')).split('File:')[-1]) for x in idx['images'] if 'commons.wikimedia.org/wiki/File:' in x.get('source','')}
notices=[];rows=[];selected=[];errors=[]
for start in range(0,len(items),40):
 batch=items[start:start+40]
 try:
  d=api('https://www.wikidata.org/w/api.php',action='wbgetentities',ids='|'.join(x['qid'] for x in batch),props='claims|labels|descriptions',languages='fr|en')
 except Exception as e:errors.append(str(e));break
 for x in batch:
  e=d['entities'].get(x['qid'],{});claims=e.get('claims',{}).get('P18',[]);imgs=[j.get('mainsnak',{}).get('datavalue',{}).get('value') for j in claims if j.get('rank')!='deprecated'];imgs=[j for j in imgs if isinstance(j,str)]
  labels=e.get('labels',{});descs=e.get('descriptions',{})
  row=x|{'label':labels.get('fr',labels.get('en',{})).get('value'),'description_entite':descs.get('fr',descs.get('en',{})).get('value'),'p18':imgs}
  notices.append(row)
  if x['fichier'] in known:continue
  # Only new source candidates, not flags/logos/covers, or a duplicate source.
  for f in imgs:
   if norm(f) in sources or norm(f)==norm(x.get('commons') or '') or re.search(r'flag|drapeau|logo|cover|poster|affiche|cosplay|coat.of.arms|blason',f,re.I):continue
   selected.append(row|{'commons_nouveau':f});sources.add(norm(f));break
 time.sleep(8)
(out/'notices.json').write_text(json.dumps(notices,ensure_ascii=False,indent=2))
for start in range(0,len(selected),30):
 batch=selected[start:start+30]
 try:
  d=api('https://commons.wikimedia.org/w/api.php',action='query',formatversion=2,prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=960,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|Attribution',titles='|'.join('File:'+x['commons_nouveau'] for x in batch),redirects=1)
 except Exception as e:errors.append(str(e));break
 files={norm(p['title']):p['imageinfo'][0] for p in d.get('query',{}).get('pages',[]) if p.get('imageinfo')}
 for r in batch:
  ii=files.get(norm('File:'+r['commons_nouveau']),{});md=ii.get('extmetadata',{})
  v=lambda k:clean(md.get(k,{}).get('value',''))
  lic=v('LicenseShortName');author=v('Artist');url=v('LicenseUrl')
  rows.append(r|{'source':ii.get('descriptionurl'),'thumb':ii.get('thumburl'),'mime':ii.get('mime'),'licence':lic,'licence_url':url,'auteur':author,'description':v('ImageDescription'),'credit_source':v('Credit'),'attribution':v('Attribution')})
 time.sleep(12)
(out/'candidats.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
records=[]
for r in rows:
 # Public-domain candidates are archived as notices, not presumed cleared.
 if not r['auteur'] or not r['description'] or not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0',r['licence']) or not r['licence_url']:continue
 u=urllib.parse.urlparse(r['thumb'] or '')
 if u.scheme!='https' or u.hostname not in ['upload.wikimedia.org','thumb.wikimedia.org']:continue
 if r['mime'] not in ['image/jpeg','image/png','image/webp']:continue
 if len(records)>=120:break
 try:
  raw=req(r['thumb'],'image/*')
  with Image.open(io.BytesIO(raw)) as im:
   im=ImageOps.exif_transpose(im).convert('RGB');im.thumbnail((960,600),Image.Resampling.LANCZOS)
   if min(im.size)<150:continue
   bg=Image.new('RGB',(960,600),'#e8dfd1');bg.paste(im,((960-im.width)//2,(600-im.height)//2))
  p=out/r['fichier'];bg.save(p,'WEBP',quality=84,method=6);records.append(r|{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':[960,600]})
  (out/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
 except urllib.error.HTTPError as e:
  errors.append(str(e))
  if e.code in [429,503]:break
 except Exception as e:errors.append(str(e))
 time.sleep(12)
(out/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
for a in range(0,len(records),6):
 sheet=Image.new('RGB',(960,960),'white');d=ImageDraw.Draw(sheet)
 for k,r in enumerate(records[a:a+6]):
  x=k%2*480;y=k//2*320;im=Image.open(out/r['fichier']);im.thumbnail((480,300));sheet.paste(im,(x,y));d.text((x+4,y+302),r['fichier'][:-5],fill='black')
 sheet.save(out/f'sheet-{a//6}.jpg',quality=90)
(out/'bilan.json').write_text(json.dumps({'total':len(items),'entites':len(notices),'sources_nouvelles':len(selected),'notices_commons':len(rows),'pixels':len(records),'errors':errors,'statut':'candidats seulement, contrôle individuel requis'},ensure_ascii=False,indent=2))
