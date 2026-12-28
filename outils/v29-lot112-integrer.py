import json,base64,hashlib,io,re,html,time,urllib.request,urllib.parse,urllib.error,unicodedata
from pathlib import Path
from PIL import Image
root=Path('.'); read=lambda p:json.loads(Path(p).read_text('utf-8'))
rows=read('outils/v29-lot112-manifest.json'); before=read('avant.json'); missing=set(before['missingV'])
idxp=root/'cartes/index.json';idx=read(idxp);orig=json.loads(json.dumps(idx));keys=set();sources=set();hashes=set()
def key(f):return f.removesuffix('.webp')
def norm(v):return ' '.join(unicodedata.normalize('NFKC',v or '').casefold().replace('_',' ').split())
def clean(v):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',v or '')).split())
def sk(u):return norm(urllib.parse.unquote(u).split('File:')[-1])
def lk(u):
 p=urllib.parse.urlparse(u or '');return (p.hostname,p.path.rstrip('/'))
for z in idx['images']:
 keys.update(key(f) for f in [z['fichier'],*z.get('alias',[])])
 if z.get('sha256'):hashes.add(z['sha256'])
 if 'commons.wikimedia.org/wiki/File:' in z.get('source',''):sources.add(sk(z['source']))
keys.update(key(g['fichier']) for g in idx['comparaisons'])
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
accepted=[];rejected=[];data={}
for start in range(0,len(rows),20):
 batch=rows[start:start+20]
 try:pairs=query(batch)
 except (urllib.error.HTTPError,urllib.error.URLError,RuntimeError) as e:
  rejected.extend(dict(fichier=x['fichier'],raison='métadonnées non contrôlées : '+str(e)) for x in rows[start:]);break
 for r,p in pairs:
  reason='';f=r['fichier'];ii=((p or {}).get('imageinfo') or [{}])[0];md=ii.get('extmetadata',{})
  val=lambda k:clean(md.get(k,{}).get('value',''))
  lic=val('LicenseShortName'); author=val('Artist'); lurl=val('LicenseUrl')
  wikitext=(((p or {}).get('revisions') or [{}])[0].get('slots',{}).get('main',{}).get('content',''))
  tags=re.findall(r'\{\{\s*((?:PD[- _][A-Za-z0-9_ -]+|PD|Cc-zero|Cc-pd-mark))\s*(?:\||\}\})',wikitext,re.I)
  if not p:reason='notice absente'
  elif key(f) in keys or r['titre'] not in missing:reason='clé déjà présente ou hors inventaire des manques'
  elif r['sha256'] in hashes or sk(r['source']) in sources:reason='source ou empreinte déjà présente'
  elif not author or not (norm(author)==norm(r['auteur']) or norm(author) in norm(r['auteur']) or norm(r['auteur']) in norm(author)):reason='attribution divergente'
  elif r['motif_pd']:
   if lic!='Public domain':reason='statut PD divergent'
   elif re.search(r'deletion request|delete\s*\||no permission|copyright violation',wikitext,re.I):reason='signalement de droits dans la notice'
   elif f in ['v-childebert-iv.webp','v-tibere.webp']:
    if not any(re.search(r'PD[- _](self|author)|Cc-zero',x,re.I) for x in tags):reason='renonciation explicite du photographe non retrouvée'
   elif not any(re.search(r'PD[- _](old|art|anon|1923|1920|France|Japan|US-expired|scan|textlogo|100)',x,re.I) for x in tags):reason='modèle PD ancien précis non retrouvé'
   elif not r.get('provenance') and f not in ['v-amulius.webp','v-numitor.webp']:reason='provenance absente'
  elif not re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0',lic) or norm(lic)!=norm(r['licence']) or lk(lurl)!=lk(r['licence_url']):reason='licence ou lien divergent'
  if reason:
   rejected.append(dict(fichier=f,titre=r['titre'],raison=reason,licence_observee=lic,auteur_observe=author,modeles_pd=tags,source=r['source']));continue
  try:
   raw=base64.b64decode((Path('archives')/f'outils/v29-archive-lot{r["lot"]}'/(f+'.b64')).read_text('ascii').strip(),validate=True)
   assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP' and hashlib.sha256(raw).hexdigest()==r['sha256'] and 1000<len(raw)<2000000
   with Image.open(io.BytesIO(raw)) as im:im.load();assert im.format=='WEBP' and im.size==(960,600)
  except Exception as e:
   rejected.append(dict(fichier=f,titre=r['titre'],raison='empreinte ou décodage invalide : '+str(e),source=r['source']));continue
  credit=f"{r['caption']} — {author} — {lic}"+(f" ({lurl})" if lurl else '')+f" — Wikimedia Commons : {r['source']} — adaptation WebP, licence conservée."
  if r['provenance']:credit+=' Source indiquée : '+r['provenance']
  if r['motif_pd']:credit+=' Justification documentaire : '+r['motif_pd']+' ; modèles Commons : '+', '.join(tags)
  accepted.append(r|{'credit':credit,'modeles_pd':tags,'licence_url':lurl});data[f]=base64.b64encode(raw).decode('ascii');keys.add(key(f));hashes.add(r['sha256']);sources.add(sk(r['source']))
 print('Lot métadonnées',start+len(batch),'/',len(rows),':',len(accepted),'acceptés',flush=True)
 if start+20<len(rows):time.sleep(10)
for start in range(0,len(accepted),10):
 pack=f'v29-lot112-archives-{start//10+1:02}.json';pp=root/'cartes/packs'/pack; assert not pp.exists()
 group=accepted[start:start+10];pp.write_text(json.dumps({'version':1,'images':{r['fichier']:data[r['fichier']] for r in group}},separators=(',',':')),'utf-8')
 for r in group:idx['images'].append({k:r[k] for k in ('fichier','titre','source','licence','licence_url','auteur','credit','sha256','type')}|{'pack':pack})
assert idx['images'][:len(orig['images'])]==orig['images'] and idx['comparaisons']==orig['comparaisons']
assert accepted,'aucun document validé'
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n','utf-8')
out=root/'outils/v29-lot112-audit.json';out.write_text(json.dumps({'candidats':len(rows),'acceptes':accepted,'refuses':rejected,'archive':'9c5e6f7dd0b8e036fda6b3e9db3bf278ddf14ace','compilation':False},ensure_ascii=False,indent=2)+'\n')
print('TOTAL',len(accepted),len(rejected))
