import json,base64,hashlib,io
from pathlib import Path
from PIL import Image
read=lambda p:json.loads(Path(p).read_text('utf-8'))
rows=read('cartes114/records.json');prov=read('cartes114/provenance.json');approved=read('outils/v29-lot114-approuves.json');before=read('avant.json')
assert prov['version']=='v5.1.2'
missing=set(before['missingV']);idxp=Path('cartes/index.json');idx=read(idxp);orig=json.loads(json.dumps(idx));keys={f.removesuffix('.webp') for z in idx['images'] for f in [z['fichier'],*z.get('alias',[])]}|{z['fichier'].removesuffix('.webp') for z in idx['comparaisons']};hashes={z.get('sha256') for z in idx['images']}
accepted=[];skipped=[];data={}
for r in rows:
 f=r['fichier']
 if f not in approved or r['titre'] not in missing or f.removesuffix('.webp') in keys:skipped.append(r['titre']);continue
 raw=(Path('cartes114')/f).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==r['sha256']==approved[f] and r['sha256'] not in hashes
 with Image.open(io.BytesIO(raw)) as im:im.load();assert im.format=='WEBP' and im.size==(960,600)
 r['source']='https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/'+r['source_layer']+'.geojson'
 r['credit']=r['caption']+' — carte de localisation originale (projection simplifiée) ; données Natural Earth v5.1.2, domaine public (https://www.naturalearthdata.com/about/terms-of-use/). Entités sources : '+', '.join(r['source_features'])+'. Source : '+r['source']+'. Carte pédagogique sous CC BY-SA 3.0.'
 r.update(type='schema',auteur='Mon Carnet Élyne — cartographie originale, données Natural Earth',licence='CC BY-SA 3.0',licence_url='https://creativecommons.org/licenses/by-sa/3.0/')
 data[f]=base64.b64encode(raw).decode('ascii');accepted.append(r);keys.add(f.removesuffix('.webp'));hashes.add(r['sha256'])
assert accepted
for i in range(0,len(accepted),10):
 pack=f'v29-lot114-cartes-{i//10+1:02}.json';p=Path('cartes/packs')/pack;assert not p.exists()
 group=accepted[i:i+10];p.write_text(json.dumps({'version':1,'images':{r['fichier']:data[r['fichier']] for r in group}},separators=(',',':')))
 for r in group:idx['images'].append({k:r[k] for k in ('fichier','titre','source','licence','licence_url','auteur','credit','sha256','type')}|{'pack':pack})
assert idx['images'][:len(orig['images'])]==orig['images'] and idx['comparaisons']==orig['comparaisons']
idxp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
Path('outils/v29-lot114-audit.json').write_text(json.dumps({'acceptes':accepted,'deja_presents_ou_ecartes':skipped,'nature':'cartes originales non photographiques','provenance':prov},ensure_ascii=False,indent=2)+'\n')
