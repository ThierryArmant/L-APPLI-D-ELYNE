import json,base64,hashlib,copy
from pathlib import Path
from PIL import Image
from io import BytesIO
rd=lambda p:json.loads(Path(p).read_text('utf-8'))
wr=lambda p,x:Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
f='v-telescope-spatial-james-webb.webp'
raw=base64.b64decode(Path('outils/v29-lot142-webb.webp.b64').read_text(),validate=True)
sha=hashlib.sha256(raw).hexdigest()
assert sha=='cae373c83b5e5d59589a3874c83bcb8cd3430276c1b45c898fa2f1baac071f5b'
with Image.open(BytesIO(raw)) as im: im.load(); assert im.format=='WEBP' and im.size==(960,600)
p=Path('cartes/index.json'); idx=rd(p); old=copy.deepcopy(idx)
matches=[(i,r) for i,r in enumerate(idx['images']) if r['fichier']==f]
assert len(matches)==1
i,r=matches[0]
if r['type']!='schema':
 raise RuntimeError('Image déjà documentaire : ne pas écraser')
assert not r.get('alias'), 'Une image partagée exige contrôle complémentaire'
assert not any(x.get('sha256')==sha for x in idx['images'])
oldpack=Path('cartes/packs')/r['pack']; original=rd(oldpack)
assert f in original['images']
oldrow=copy.deepcopy(r)
del original['images'][f]
newpack='v29-lot142-webb.json'; newp=Path('cartes/packs')/newpack;assert not newp.exists()
url='https://commons.wikimedia.org/wiki/File:NASA%E2%80%99s_James_Webb_Space_Telescope_Has_Been_Assembled_for_the_First_Time_(48636487468).jpg'
r.update(type='document',source=url,licence='CC BY 2.0',licence_url='https://creativecommons.org/licenses/by/2.0/',auteur='NASA / Chris Gunn',credit='Photographie authentique du télescope James Webb assemblé pour la première fois, 23 août 2019 — NASA / Chris Gunn, Flickr 48636487468, CC BY 2.0, adaptation WebP. '+url,sha256=sha,pack=newpack)
assert idx['images'][:i]==old['images'][:i] and idx['images'][i+1:]==old['images'][i+1:] and idx['comparaisons']==old['comparaisons']
oldpack.write_text(json.dumps(original,separators=(',',':')))
newp.write_text(json.dumps({'version':1,'images':{f:base64.b64encode(raw).decode()}},separators=(',',':')))
wr(p,idx);wr('outils/v29-lot142-audit.json',{'ajouts':0,'remplacements':[{'old':oldrow,'new':r}],'ancien_pack':str(oldpack)})
