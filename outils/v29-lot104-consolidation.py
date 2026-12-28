#!/usr/bin/env python3
"""Consolidation isolée : manifestes précontrôlés, sources vérifiées à nouveau, aucun remplacement."""
import base64,hashlib,html,io,json,re,sys,time,urllib.request,urllib.parse,urllib.error,unicodedata
from pathlib import Path
from PIL import Image
root=Path('.'); arch=Path('.'); out=root/'outils/v29-lot104-consolidation.json'
manifests=[arch/'outils/v29-archive-lot104/manifest.json']
read=lambda p:json.loads(p.read_text('utf-8'))
rows=[r for p in manifests for r in read(p)['fichiers']]
assert len(rows)==49 and len({r['fichier'] for r in rows})==49
idxp=root/'cartes/index.json'; idx=read(idxp); original=json.loads(json.dumps(idx)); keys=set(); sources=set(); hashes=set()
def key(f):return f.removesuffix('.webp')
def norm(v):return ' '.join(unicodedata.normalize('NFKC',v).casefold().replace('_',' ').split())
def clean(v):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',v or '')).split())
def source_key(u):return norm(urllib.parse.unquote(u).split('File:')[-1])
def license_key(u):
 p=urllib.parse.urlparse(u); return (p.hostname or '',p.path.rstrip('/'))
for z in idx['images']:
 keys.update(key(f) for f in [z['fichier'],*z.get('alias',[])])
 if z.get('sha256'):hashes.add(z['sha256'])
 if 'commons.wikimedia.org/wiki/File:' in z.get('source',''):sources.add(source_key(z['source']))
keys.update(key(g['fichier']) for g in idx['comparaisons'])
def query(batch):
 titles=['File:'+urllib.parse.unquote(r['source'].split('File:',1)[1]).replace('_',' ') for r in batch]
 args={'action':'query','format':'json','formatversion':'2','maxlag':'5','prop':'imageinfo|revisions','rvprop':'content','rvslots':'main','iiprop':'extmetadata|url','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|Credit|ImageDescription|UsageTerms|AttributionRequired','titles':'|'.join(titles),'redirects':'1'}
 req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(args),headers={'User-Agent':'MonCarnetElyneEducationalAlbum/1.0 (metadata verification; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)','Accept':'application/json'})
 with urllib.request.urlopen(req,timeout=60) as f:d=json.load(f)
 if 'error' in d:raise RuntimeError(d['error'])
 q=d.get('query',{}); files={norm(p['title']):(p['imageinfo'][0]|{'wikitext':p.get('revisions',[{}])[0].get('slots',{}).get('main',{}).get('content','')}) for p in q.get('pages',[]) if p.get('imageinfo')}
 aliases={norm(p['from']):norm(p['to']) for p in q.get('normalized',[])+q.get('redirects',[])}
 def resolve(t):
  t=norm(t)
  for _ in range(5):
   if t not in aliases:break
   t=aliases[t]
  return files.get(t)
 return [(r,resolve(t)) for r,t in zip(batch,titles)]
accepted=[]; rejected=[]; blocked=[]; data={}
for start in range(0,len(rows),30):
 batch=rows[start:start+30]
 try: pairs=query(batch)
 except (urllib.error.HTTPError,urllib.error.URLError,RuntimeError) as e:
  blocked.extend(dict(fichier=x['fichier'],raison=str(e)) for x in rows[start:]); print('Collecte métadonnées interrompue sans relance :',str(e),flush=True);break
 for r,ii in pairs:
  reason='';f=r['fichier'];md=(ii or {}).get('extmetadata',{})
  val=lambda k:clean(md.get(k,{}).get('value',''))
  lic=val('LicenseShortName'); author=val('Artist'); lurl=val('LicenseUrl')
  wiki=(ii or {}).get('wikitext',''); pd=list(dict.fromkeys(re.findall(r'\{\{\s*(PD-(?:Art|old|USGov|US-expired|1923|US-1923|scan|text|anonymous|France|US-not renewed)[^\n|{}]*|Public domain[^\n|{}]*)',wiki,re.I)))
  if not ii:reason='notice absente'
  elif lic!='Public domain':reason='statut domaine public divergent'
  elif norm(lic)!=norm(r['licence']):reason='licence modifiée ou divergente'
  elif not pd:reason='modèle Wikimedia domaine public ancien ou gouvernemental absent'
  elif re.search(r'\{\{\s*(?:Deletion request|Copyvio|Disputed|No permission|No source)',wiki,re.I):reason='notice contestée'
  elif not any(re.search(r'PD-(?:Art|old|USGov|France|anonymous)',t,re.I) for t in pd):reason='domaine public uniquement américain ou insuffisamment explicite'
  elif not author or not (norm(author)==norm(r['auteur']) or norm(author) in norm(r['auteur']) or norm(r['auteur']) in norm(author)):reason='attribution divergente'
  elif key(f) in keys:reason='clé déjà présente'
  elif r['sha256'] in hashes:reason='empreinte déjà présente'
  elif source_key(r['source']) in sources:reason='source déjà présente'
  elif not re.fullmatch(r'v-[a-z0-9-]+\.webp',f):reason='nom fichier invalide'
  if reason:
   rejected.append(dict(fichier=f,titre=r['titre'],raison=reason,licence_observee=lic,auteur_observe=author,source=r['source']));continue
  try:
   raw=base64.b64decode((arch/r['archive']).read_text('ascii').strip(),validate=True)
   assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP' and hashlib.sha256(raw).hexdigest()==r['sha256'] and 1000<len(raw)<2000000
   with Image.open(io.BytesIO(raw)) as im:
    im.load();assert im.format=='WEBP' and list(im.size)==r['dimensions']
  except Exception as e:
   rejected.append(dict(fichier=f,titre=r['titre'],raison='empreinte ou décodage invalide : '+str(e),source=r['source']));continue
  r['modeles_domaine_public']=pd; r['credit']=r['legende']+' — '+r['auteur']+' — Domaine public ; '+r['justification']+' — Notice Wikimedia : '+r['source']+' — Modèles : '+', '.join(pd)+' — Adaptation de format WebP. Source indiquée : '+(r.get('credit_source') or 'voir notice Wikimedia')
  accepted.append(r);data[f]=base64.b64encode(raw).decode('ascii');keys.add(key(f));hashes.add(r['sha256']);sources.add(source_key(r['source']))
 print('Lot métadonnées',start+len(batch),'/',len(rows),':',len(accepted),'acceptés',flush=True)
 if start+30<len(rows):time.sleep(20)
# Le statut visuel contrôlé provient directement des manifestes épinglés ; cette opération vérifie les droits, octets et unicité.
for start in range(0,len(accepted),10):
 pack=f'v29-lot104-reserves-{start//10+1:02}.json'
 pp=root/'cartes/packs'/pack; assert not pp.exists()
 group=accepted[start:start+10]
 pp.write_text(json.dumps({'version':1,'images':{r['fichier']:data[r['fichier']] for r in group}},separators=(',',':')),'utf-8')
 for r in group:
  # Document ou photographie : type conservateur pour les objets historiques et les schémas tiers.
  idx['images'].append({k:r[k] for k in ('fichier','titre','source','licence','auteur','credit','sha256')}|{'type':'document','pack':pack})
assert idx['images'][:len(original['images'])]==original['images'] and idx['comparaisons']==original['comparaisons']
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n','utf-8')
report={'statut':'consolidation isolée, sans modification des branches partenaires ni de la branche commune','archives_epinglees':'lot104, artefacts 51 et 55, SHA256 contrôlés','socle':'53c9a7f1645482556fe75a6a46cdfe84a38e703c','candidats':len(rows),'acceptes':accepted,'refuses':rejected,'non_controles_metadata':blocked,'index_preexistant_preserve':True,'compilation':False}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf-8')
print('TOTAL',len(accepted),len(rejected),len(blocked))
