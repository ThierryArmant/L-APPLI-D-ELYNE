import json,base64,hashlib,io,re
from pathlib import Path
from PIL import Image
rd=lambda p:json.loads(Path(p).read_text('utf-8'))
wr=lambda p,x:Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
rows=rd('candidats111/records.json');approved=rd('outils/v29-lot111-approuves.json');before=rd('avant.json')
idxp=Path('cartes/index.json');idx=rd(idxp);orig=json.loads(json.dumps(idx));missing=set(before['missingV'])
keys={f.removesuffix('.webp'):z for z in idx['images'] for f in [z['fichier'],*z.get('alias',[])]};comparisons={z['fichier'].removesuffix('.webp') for z in idx['comparaisons']}
hashes={z.get('sha256') for z in idx['images']};sources={z.get('source') for z in idx['images']}
accepted=[];replaced=[];skipped=[];data={};oldpack=None
allow_replace={'Mission Radeau des Cimes','Volley-ball','Bibliothécaire','Corossol','Sabot (chaussure)'}
for r in rows:
 f=r['fichier'];t=r['titre'];key=f.removesuffix('.webp')
 if f not in approved:continue
 a=approved[f];assert a['titre']==t and a['source']==r['source']
 existing=keys.get(key)
 replacement=t in allow_replace and existing and existing['pack']=='v29-lot115-schemas.json' and existing['type']=='schema' and existing['fichier']==f and not existing.get('alias')
 if not replacement and (t not in missing or key in keys or key in comparisons):skipped.append([t,'déjà illustré']);continue
 if r['source'] in sources:skipped.append([t,'source déjà utilisée']);continue
 raw=(Path('candidats111')/f).read_bytes();sha=hashlib.sha256(raw).hexdigest()
 assert sha==r['sha256']==a['sha256'] and sha not in hashes
 assert r['source'].startswith('https://commons.wikimedia.org/wiki/File:')
 lic=r['licence'];url=r['licence_url']
 assert re.fullmatch(r'CC BY(?:-SA)? [0-9.]+|CC0',lic) and re.match(r'https?://creativecommons.org/',url) and r['auteur'] and r['description']
 with Image.open(io.BytesIO(raw)) as im:im.load();assert im.format=='WEBP' and im.size==(960,600)
 author=r['auteur'];credit_src=r['credit_source']
 if t in ['Charlotte (Caroline du Nord)','Marne (rivière)']:
  author='Contributeurs OpenStreetMap';credit_src='OpenStreetMap / uMap — données ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/ ; fonds cartographiques CC BY-SA 2.0, https://creativecommons.org/licenses/by-sa/2.0/'
 elif t=='Venice (Los Angeles)':credit_src+=' ; données ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/'
 elif t=='Basque':author='Zorion (Wikimedia Commons)'
 elif t=='Shou':author='Artiste antique inconnu ; photographie Mbzt (2013)'
 elif t=='Îles Canaries':credit_src='Bibliothèque de la Sorbonne, coopération Wikimédia France'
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
 pack=f'v29-lot111-documents-{i//12+1:02}.json';p=Path('cartes/packs')/pack;assert not p.exists()
 files=list(data)[i:i+12];p.write_text(json.dumps({'version':1,'images':{f:data[f] for f in files}},separators=(',',':')))
 for row in accepted+[z['new'] for z in replaced]:
  if row['fichier'] in files:row['pack']=pack
for z in replaced:
 i=idx['images'].index(z['old']);idx['images'][i]=z['new']
idx['images'].extend(accepted)
if oldpack is not None:Path('cartes/packs/v29-lot115-schemas.json').write_text(json.dumps(oldpack,separators=(',',':')))
oldchanged={r['old']['fichier'] for r in replaced};assert [x for x in idx['images'][:len(orig['images'])] if x['fichier'] not in oldchanged]==[x for x in orig['images'] if x['fichier'] not in oldchanged]
assert idx['comparaisons']==orig['comparaisons']
wr(idxp,idx);wr('outils/v29-lot111-audit.json',{'acceptes':accepted,'remplacements':replaced,'ecartes':skipped,'total_candidats':len(rows),'contrôle_visuel':len(approved),'nature':'documents et photos authentiques avec licences Commons vérifiées dans les métadonnées collectées'})
