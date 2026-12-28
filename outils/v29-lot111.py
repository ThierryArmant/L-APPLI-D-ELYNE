"""Recherche de documents dans les galeries des articles, distincte de pageimages et de P18.
Aucune intégration automatique. Respect des limites et arrêt en cas de 429/503.
"""
from pathlib import Path
import json,re,time,html,unicodedata,urllib.request,urllib.parse,urllib.error,io,hashlib
from PIL import Image,ImageOps,ImageDraw,ImageFont
OUT=Path('lot111');OUT.mkdir(exist_ok=True)
UA='MonCarnetElyneEducationalAlbum/1.1 (educational image candidates; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(url,kind='application/json'):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA,'Accept':kind}),timeout=45) as f:return f.read()
def api(base,**k):
 d=json.loads(req(base+'?'+urllib.parse.urlencode(dict(format='json',formatversion=2,maxlag=5,**k))))
 if 'error' in d:raise RuntimeError(d['error'])
 time.sleep(5);return d
def norm(t):
 return ' '.join(unicodedata.normalize('NFKD',urllib.parse.unquote(t or '').replace('_',' ').casefold()).split())
def words(s):
 return set(re.findall(r'[a-z0-9]{3,}', ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))))-{'les','des','une','dans','france','fichier','jpg','png','jpeg','the','and','der','von','avec'}
def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 return re.sub(r'[^a-z0-9]+','-',re.sub(r'^(?:le|la|les|l) ','',t)).strip('-')
def clean(s):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',s or '')).split())
def save(n,d): (OUT/n).write_text(json.dumps(d,ensure_ascii=False,indent=2))
inv=json.loads(Path('inventaire111.json').read_text()); idx=json.loads(Path('cartes/index.json').read_text())
titles=inv['missingV'];known={norm(x.get('source','').split('File:')[-1]) for x in idx['images'] if 'commons.wikimedia.org/wiki/File:' in x.get('source','')}
# Do not repeat any of the 200 Wikidata P18 candidates collected in lot 103.
oldfile=Path('lot103/candidats.json')
if oldfile.exists():known.update(norm(x.get('commons_nouveau')) for x in json.loads(oldfile.read_text()))
WP='https://fr.wikipedia.org/w/api.php';COMMONS='https://commons.wikimedia.org/w/api.php'
# Reject obvious irrelevant and rights-sensitive assets at collection stage.
bad=re.compile(r'logo|icon|flag|drapeau|blason|coat.of.arms|poster|affiche|cover|couverture|screenshot|capture.d.?écran|cosplay|commons-logo|edit-clear|ambox|wikimedia|question.mark|stub|speaker|audio|\.svg$',re.I)
pages=[];notices=[];records=[];errors=[]
try:
 for i in range(0,len(titles),15):
  batch=titles[i:i+15]
  q=api(WP,action='query',titles='|'.join(batch),redirects=1,prop='images|pageimages|pageprops',imlimit=500,piprop='name',pilicense='free',ppprop='disambiguation').get('query',{})
  mapping={norm(a['from']):norm(a['to']) for k in ['normalized','redirects'] for a in q.get(k,[])}
  lookup={norm(p['title']):p for p in q.get('pages',[])}
  for t in batch:
   k=norm(t);seen=set()
   while k in mapping and k not in seen:seen.add(k);k=mapping[k]
   p=lookup.get(k,{})
   if p.get('missing') or 'disambiguation' in p.get('pageprops',{}):continue
   ims=[]
   for r in p.get('images',[]):
    f=r['title'].split(':',1)[-1]
    if norm(f) in known or norm(f)==norm(p.get('pageimage')) or bad.search(f) or not re.search(r'\.(?:jpg|jpeg|png|webp)$',f,re.I):continue
    overlap=len(words(t+' '+p.get('title',''))&words(f))
    # Prefer matches in file name; exact article association still requires visual audit.
    ims.append((overlap,f))
   ims.sort(key=lambda x:-x[0])
   if ims:pages.append({'titre':t,'page':p.get('title'),'fichier':'v-'+slug(t)+'.webp','alternatives':[{'nom':f,'score':score} for score,f in ims[:2]]})
  save('galeries.json',pages);print('ARTICLES',min(i+15,len(titles)),'/',len(titles),'avec alternatives',len(pages),flush=True)
 # Ask Commons for all selected file metadata before choosing one per title.
 byfile={}
 for p in pages:
  for f in p['alternatives']:byfile.setdefault(norm(f['nom']),f['nom'])
 files=list(byfile.values());meta={}
 for i in range(0,len(files),30):
  q=api(COMMONS,action='query',prop='imageinfo',iiprop='url|extmetadata|mime|size',iiurlwidth=960,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|AttributionRequired',titles='|'.join('File:'+x for x in files[i:i+30]),redirects=1).get('query',{})
  for p in q.get('pages',[]):
   if not p.get('imageinfo'):continue
   ii=p['imageinfo'][0];md=ii.get('extmetadata',{})
   v=lambda k:clean(md.get(k,{}).get('value',''))
   meta[norm(p['title'].split(':',1)[-1])]=dict(source=ii.get('descriptionurl'),thumb=ii.get('thumburl'),mime=ii.get('mime'),licence=v('LicenseShortName'),licence_url=v('LicenseUrl'),auteur=v('Artist'),description=v('ImageDescription'),credit_source=v('Credit'),width=ii.get('width'),height=ii.get('height'))
  save('metadata.json',meta)
 for p in pages:
  for f in p['alternatives']:
   m=meta.get(norm(f['nom']),{})
   if m.get('auteur') and m.get('description') and re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0',m.get('licence','')) and m.get('licence_url') and min(m.get('width') or 0,m.get('height') or 0)>=200:
    notices.append(p|{'commons_nouveau':f['nom'],'score':f['score']}|m);break
 save('candidats.json',notices)
 notices.sort(key=lambda x:-x['score'])
 for r in notices[:160]:
  u=urllib.parse.urlparse(r.get('thumb') or '')
  if u.scheme!='https' or u.hostname not in ['upload.wikimedia.org','thumb.wikimedia.org']:continue
  if norm(r['commons_nouveau']) in known:continue
  try:
   with Image.open(io.BytesIO(req(r['thumb'],'image/*'))) as im:
    im=ImageOps.exif_transpose(im).convert('RGB');im.thumbnail((960,600),Image.Resampling.LANCZOS)
    if min(im.size)<150:continue
    bg=Image.new('RGB',(960,600),'#e8dfd1');bg.paste(im,((960-im.width)//2,(600-im.height)//2))
   p=OUT/r['fichier'];bg.save(p,'WEBP',quality=84,method=6)
   records.append(r|{'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':[960,600]})
   known.add(norm(r['commons_nouveau']));save('records.json',records)
  except urllib.error.HTTPError as e:
   errors.append(str(e))
   if e.code in [429,503]:break
  except Exception as e:errors.append(str(e))
  time.sleep(6)
except Exception as e:errors.append(str(e))
finally:
 save('records.json',records)
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
 for i in range(0,len(records),12):
  canvas=Image.new('RGB',(1200,900),'white');d=ImageDraw.Draw(canvas)
  for j,r in enumerate(records[i:i+12]):
   x=j%3*400;y=j//3*225
   with Image.open(OUT/r['fichier']) as im:im.thumbnail((395,202));canvas.paste(im,(x+(400-im.width)//2,y))
   d.text((x+4,y+205),r['titre'][:43],font=font,fill='black')
  canvas.save(OUT/f'sheet-{i//12}.jpg',quality=90)
 save('bilan.json',{'titres_total':len(titles),'galeries':len(pages),'candidats':len(notices),'pixels':len(records),'errors':errors,'statut':'candidats à contrôler ; aucun import automatique'})
 print('BILAN',len(pages),len(notices),len(records),errors,flush=True)
