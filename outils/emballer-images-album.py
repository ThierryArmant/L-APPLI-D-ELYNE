#!/usr/bin/env python3
"""Regroupe des WebP validés en lots JSON locaux, sans les réencoder.
Usage : python3 outils/emballer-images-album.py RACINE liste-fichiers.json PREFIXE
La liste contient les noms des nouveaux WebP, présents dans cartes/index.json.
Les fichiers sont conservés dans le workspace pour contrôle ; seul le pack est à versionner.
"""
import base64,hashlib,json,re,sys
from pathlib import Path
root=Path(sys.argv[1]);names=json.load(open(sys.argv[2]));prefix=sys.argv[3]
assert re.fullmatch(r'[a-z0-9-]+',prefix)
assert len(names)==len(set(names))
d=root/'cartes';idx=json.load(open(d/'index.json'));table={r['fichier']:r for r in idx['images']}
out=d/'packs';out.mkdir(exist_ok=True)
MAX=650_000
groups=[];group={};size=0
for name in names:
    assert re.fullmatch(r'[a-z0-9-]+\.webp',name) and name in table
    assert 'pack' not in table[name],f'Image déjà empaquetée : {name}'
    data=(d/name).read_bytes();assert data[:4]==b'RIFF' and data[8:12]==b'WEBP'
    b64=base64.b64encode(data).decode('ascii')
    if group and size+len(b64)>MAX:groups.append(group);group={};size=0
    group[name]=b64;size+=len(b64)+len(name)+10
    table[name]['sha256']=hashlib.sha256(data).hexdigest()
if group:groups.append(group)
for i,g in enumerate(groups,1):
    fn=f'{prefix}-{i:03}.json'
    if (out/fn).exists():raise FileExistsError(fn)
    (out/fn).write_text(json.dumps({'version':1,'images':g},separators=(',',':')),encoding='utf-8')
    for f in g:table[f]['pack']=fn
(d/'index.json').write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(len(names),'photos réparties en',len(groups),'packs locaux')
