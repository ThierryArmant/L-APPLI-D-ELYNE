import json,base64,hashlib,io,re,html,time,urllib.request,urllib.parse,urllib.error,unicodedata
from pathlib import Path
from PIL import Image
rd=lambda p:json.loads(Path(p).read_text('utf-8'))
wr=lambda p,x:Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
rows=rd('candidats120/records.json');approved={r['fichier']:r for r in rd('outils/v29-lot120-approuves.json')};before=rd('avant.json')
def norm(v):return ' '.join(unicodedata.normalize('NFKC',v or '').casefold().replace('_',' ').split())
def clean(v):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',v or '')).split())
def sk(u):return norm(urllib.parse.unquote(u).split('File:')[-1])
def lk(u):
 p=urllib.parse.urlparse(u or '');return (p.hostname,p.path.rstrip('/'))
def query(batch):
 ts=['File:'+urllib.parse.unquote(r['source'].split('File:',1)[1]).replace('_',' ') for r in batch]
 args={'action':'query','format':'json','formatversion':'2','maxlag':'5','prop':'imageinfo|revisions','iiprop':'extmetadata|url','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|UsageTerms|AttributionRequired','rvprop':'content','rvslots':'main','titles':'|'.join(ts),'redirects':'1'}
 req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(args),headers={'User-Agent':'MonCarnetElyneEducationalAlbum/1.1 (metadata verification; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)','Accept':'application/json'})
 with urllib.request.urlopen(req,timeout=60) as f:d=json.load(f)
 if 'error' in d:raise RuntimeError(d['error'])
 q=d.get('query',{}); files={norm(p['title']):p for p in q.get('pages',[]) if p.get('imageinfo')}
 aliases={norm(p['from']):norm(p['to']) for p in q.get('normalized',[])+q.get('redirects',[])}
 def resolve(t):
  t=norm(t)
  for _ in range(5):
   if t not in aliases:break
   t=aliases[t]
  return files.get(t)
 return [(r,resolve(t)) for r,t in zip(batch,ts)]

notices={}
wanted=[r for r in rows if r['fichier'] in approved]
for i in range(0,len(wanted),12):
 for r,p in query(wanted[i:i+12]):notices[r['fichier']]=p
 if i+12<len(wanted):time.sleep(5)

idxp=Path('cartes/index.json');idx=rd(idxp);orig=json.loads(json.dumps(idx));missing=set(before['missingV'])
keys={f.removesuffix('.webp'):z for z in idx['images'] for f in [z['fichier'],*z.get('alias',[])]};comparisons={z['fichier'].removesuffix('.webp') for z in idx['comparaisons']}
hashes={z.get('sha256') for z in idx['images']};sources={z.get('source') for z in idx['images']}
accepted=[];replaced=[];skipped=[];data={};oldpack=None
allow_replace=set()
for r in rows:
 f=r['fichier'];t=r['titre'];key=f.removesuffix('.webp')
 if f not in approved:continue
 a=approved[f];assert a['titre']==t and a['source']==r['source']
 existing=keys.get(key)
 replacement=t in allow_replace and existing and existing['pack']=='v29-lot115-schemas.json' and existing['type']=='schema' and existing['fichier']==f and not existing.get('alias')
 if not replacement and (t not in missing or key in keys or key in comparisons):skipped.append([t,'déjà illustré']);continue
 if r['source'] in sources:skipped.append([t,'source déjà utilisée']);continue
 raw=(Path('candidats120')/f).read_bytes();sha=hashlib.sha256(raw).hexdigest()
 assert sha==r['sha256']==a['sha256']
 if sha in hashes:skipped.append([t,'empreinte déjà utilisée']);continue
 assert r['source'].startswith('https://commons.wikimedia.org/wiki/File:')
 p=notices.get(f);ii=((p or {}).get('imageinfo') or [{}])[0];md=ii.get('extmetadata',{})
 val=lambda k:clean(md.get(k,{}).get('value',''))
 lic=val('LicenseShortName');url=val('LicenseUrl');author=val('Artist');credit_src=val('Credit')
 wt=(((p or {}).get('revisions') or [{}])[0].get('slots',{}).get('main',{}).get('content',''))
 tags=re.findall(r'\{\{\s*((?:PD[- _][A-Za-z0-9_ -]+|PD|Cc-zero|Cc-pd-mark))\s*(?:\||\}\})',wt,re.I)
 reason=''
 if not p:reason='notice absente'
 elif re.search(r'deletion request|delete\s*\||no permission|copyright violation',wt,re.I):reason='alerte de droits'
 elif lic=='Public domain':
  if not any(re.search(r'PD[- _](old|art|anon|1923|1920|US-expired|self|author|USGov|NASA|scan|100)|Cc-zero',x,re.I) for x in tags):reason='modèle PD explicite non retrouvé'
  elif t in ['Athlétisme','Sarde','Mythologie romaine'] and not any(re.search(r'PD[- _](self|author)|Cc-zero',x,re.I) for x in tags):reason='renonciation explicite du photographe absente'
  elif t in ['Calabre','Catalogne','Région de Murcie','Saliout'] and not any(re.search(r'PD[- _](NASA|USGov)',x,re.I) for x in tags):reason='origine NASA non confirmée par modèle'
 elif not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+(?: [a-z]{2})?|CC0',lic,re.I) or norm(lic)!=norm(r['licence']) or lk(url)!=lk(r['licence_url']):reason='licence ou lien divergent'
 if not author and t in ['Calabre','Saliout']:author='NASA' if 'NASA' in tags.__str__().upper() else ''
 if not author and t=='Mythologie romaine':author='Marie-Lan Nguyen (photographie, 2006)'
 if not author and t in ['Frédéric-Guillaume de Brandebourg','Jeanne de Castille','Joachim du Bellay']:author=a['auteur']
 if not author:reason='attribution absente'
 if reason:skipped.append([t,reason,tags]);continue
 if t=='Jeux olympiques d’hiver':credit_src+=' ; rapport officiel des Jeux de 1924'
 if not credit_src:credit_src=r.get('credit_source','')
 if a.get('origine')=='alpha':credit_src+=' ; PNG transparent composé sur fond blanc, sans altération du dessin'
 if a.get('origine')=='remplacement':credit_src+=' ; '+a['credit_source']
 if lic=='Public domain':credit_src+=' ; modèle de licence Commons : '+', '.join(tags)
 with Image.open(io.BytesIO(raw)) as im:im.load();assert im.format=='WEBP' and im.size==(960,600)
 credit=a['caption']+' — '+author+' — '+lic+' ('+url+') — Wikimedia Commons : '+r['source']+' — source originelle : '+credit_src+' ; adaptation WebP, licence conservée.'
 row=dict(fichier=f,titre=t,type='document',source=r['source'],licence=lic,licence_url=url,auteur=author,credit=credit,sha256=sha)
 data[f]=base64.b64encode(raw).decode('ascii');hashes.add(sha);sources.add(r['source'])
 if replacement:
  if oldpack is None:oldpack=rd('cartes/packs/v29-lot115-schemas.json')
  assert f in oldpack['images'];del oldpack['images'][f]
  replaced.append({'old':existing,'new':row})
 else:accepted.append(row)
assert accepted
for i in range(0,len(data),12):
 pack=f'v29-lot120-documents-{i//12+1:02}.json';p=Path('cartes/packs')/pack;assert not p.exists()
 files=list(data)[i:i+12];p.write_text(json.dumps({'version':1,'images':{f:data[f] for f in files}},separators=(',',':')))
 for row in accepted+[z['new'] for z in replaced]:
  if row['fichier'] in files:row['pack']=pack
for z in replaced:
 i=idx['images'].index(z['old']);idx['images'][i]=z['new']
idx['images'].extend(accepted)
if oldpack is not None:Path('cartes/packs/v29-lot115-schemas.json').write_text(json.dumps(oldpack,separators=(',',':')))
oldchanged={r['old']['fichier'] for r in replaced};assert [x for x in idx['images'][:len(orig['images'])] if x['fichier'] not in oldchanged]==[x for x in orig['images'] if x['fichier'] not in oldchanged]
assert idx['comparaisons']==orig['comparaisons']
wr(idxp,idx);wr('outils/v29-lot120-audit.json',{'acceptes':accepted,'remplacements':replaced,'ecartes':skipped,'total_candidats':len(rows),'contrôle_visuel':len(approved),'nature':'documents et photos authentiques ; licences revérifiées et modèles PD exigés'})
