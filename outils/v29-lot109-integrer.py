import json,base64,hashlib,io
from pathlib import Path
from PIL import Image
p=Path('cartes/index.json');d=json.loads(p.read_text());r=json.loads(Path('outils/v29-lot109-index.json').read_text())
keys={x['fichier'] for x in d['images']}|{y for x in d['images'] for y in x.get('alias',[])}|{x['fichier'] for x in d['comparaisons']}
packs={}
for x in r:
 assert x['fichier'] not in keys,x['fichier']
 keys.add(x['fichier'])
 if x['pack'] not in packs:packs[x['pack']]=json.loads((Path('cartes/packs')/x['pack']).read_text())['images']
 b=base64.b64decode(packs[x['pack']][x['fichier']],validate=True);assert hashlib.sha256(b).hexdigest()==x['sha256']
 im=Image.open(io.BytesIO(b));im.load();assert im.format=='WEBP' and im.size==(960,600)
d['images'].extend(r);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
