from pathlib import Path
import json,re,time,html,unicodedata,urllib.request,urllib.parse,urllib.error,io,hashlib
from PIL import Image,ImageOps,ImageDraw,ImageFont
OUT=Path('lot118');OUT.mkdir(exist_ok=True)
UA='MonCarnetElyneEducationalAlbum/1.1 (educational image candidates; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(url,kind='application/json'):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA,'Accept':kind}),timeout=45) as f:return f.read()
def api(**k):
 d=json.loads(req('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(format='json',formatversion=2,maxlag=5,**k))))
 if 'error' in d:raise RuntimeError(d['error'])
 return d
def norm(t):return ' '.join(unicodedata.normalize('NFKC',urllib.parse.unquote(t or '').replace('_',' ').casefold()).split())
def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 return re.sub(r'[^a-z0-9]+','-',re.sub(r'^(?:le|la|les|l) ','',t)).strip('-')
def clean(v):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',v or '')).split())
def save(n,d):(OUT/n).write_text(json.dumps(d,ensure_ascii=False,indent=2))
queries=json.load(open('collecte-script/outils/v29-lot118-requetes.json')); inv=json.load(open('inventaire118.json'));idx=json.load(open('cartes/index.json'))
known={norm(x.get('source','').split('File:')[-1]) for x in idx['images'] if 'commons.wikimedia.org/wiki/File:' in x.get('source','')}
for p in ['lot103/candidats.json','lot111/records.json','lot116/records.json']:
 if Path(p).exists():known.update(norm(x.get('commons_nouveau')) for x in json.load(open(p)))
selected=[(t,q) for t,q in queries.items() if t in set(inv['missingV'])]
records=[];notices=[];errors=[]
bad=re.compile(r'logo|flag|drapeau|icon|cosplay|cover|screenshot|poster|affiche|\.svg$',re.I)
for i,(t,q) in enumerate(selected):
 try:
  result=api(action='query',generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=6,prop='imageinfo',iiprop='url|extmetadata|mime|size',iiurlwidth=960,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|AttributionRequired')
  candidates=[]
  for p in sorted(result.get('query',{}).get('pages',[]),key=lambda p:p.get('index',999)):
   f=p['title'].split(':',1)[-1]
   if norm(f) in known or bad.search(f) or not re.search(r'\.(?:png|jpe?g|webp|tiff?)$',f,re.I):continue
   if not p.get('imageinfo'):continue
   ii=p['imageinfo'][0];md=ii.get('extmetadata',{});v=lambda k:clean(md.get(k,{}).get('value',''))
   lic=v('LicenseShortName')
   if not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0|Public domain',lic) or not v('Artist') or not v('ImageDescription') or min(ii.get('width',0),ii.get('height',0))<250:continue
   if lic!='Public domain' and not v('LicenseUrl'):continue
   candidates.append({'titre':t,'query':q,'fichier':'v-'+slug(t)+'.webp','commons_nouveau':f,'source':ii['descriptionurl'],'thumb':ii.get('thumburl'),'licence':lic,'licence_url':v('LicenseUrl'),'auteur':v('Artist'),'description':v('ImageDescription'),'credit_source':v('Credit')})
  notices.extend(candidates);save('candidats.json',notices)
  # first choice only; all alternatives recorded. No automatic import.
  if candidates:
   r=candidates[0];u=urllib.parse.urlparse(r['thumb'] or '')
   if u.scheme=='https' and u.hostname in ['upload.wikimedia.org','thumb.wikimedia.org']:
    time.sleep(3)
    with Image.open(io.BytesIO(req(r['thumb'],'image/*'))) as im:
     im=ImageOps.exif_transpose(im).convert('RGB');im.thumbnail((960,600),Image.Resampling.LANCZOS)
     if min(im.size)<150:continue
     bg=Image.new('RGB',(960,600),'#e8dfd1');bg.paste(im,((960-im.width)//2,(600-im.height)//2))
    p=OUT/r['fichier'];bg.save(p,'WEBP',quality=84,method=6);records.append(r|{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':[960,600]});known.add(norm(r['commons_nouveau']))
    save('records.json',records)
  print(i+1,'/',len(selected),t,len(candidates),flush=True)
 except urllib.error.HTTPError as e:
  errors.append([t,str(e)])
  if e.code in [429,503]:break
 except Exception as e:
  errors.append([t,str(e)])
  if 'maxlag' in str(e):break
 time.sleep(6)
save('records.json',records);save('bilan.json',{'sujets':len(selected),'candidats':len(notices),'pixels':len(records),'errors':errors,'statut':'candidats non intégrés'})
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for i in range(0,len(records),12):
 c=Image.new('RGB',(1200,900),'white');d=ImageDraw.Draw(c)
 for j,r in enumerate(records[i:i+12]):
  x=j%3*400;y=j//3*225
  with Image.open(OUT/r['fichier']) as im:im.thumbnail((395,202));c.paste(im,(x+(400-im.width)//2,y))
  d.text((x+4,y+205),r['titre'][:43],font=font,fill='black')
 c.save(OUT/f'sheet-{i//12}.jpg',quality=90)
