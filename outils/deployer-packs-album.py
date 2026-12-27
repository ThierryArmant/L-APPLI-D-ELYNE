#!/usr/bin/env python3
"""Vérifie et déploie les packs de l'album dans le dossier cartes du FUTUR APK.
Les fichiers WebP natifs sont locaux, les packs temporaires ne sont pas inclus deux fois.
Usage : python3 outils/deployer-packs-album.py chemin/vers/cartes
"""
import base64,hashlib,json,re,shutil,sys
from collections import defaultdict
from pathlib import Path
d=Path(sys.argv[1]);j=json.loads((d/'index.json').read_text('utf-8'));groups=defaultdict(list)
for z in j['images']:
    if not z.get('pack'):continue
    pack=z['pack'];f=z['fichier']
    assert re.fullmatch(r'[a-z0-9-]+\.json',pack) and re.fullmatch(r'[a-z0-9-]+\.webp',f)
    assert re.fullmatch(r'[a-f0-9]{64}',z['sha256'])
    groups[pack].append(z)
for pack,rows in groups.items():
    data=json.loads((d/'packs'/pack).read_text('utf-8'))
    assert data['version']==1 and set(data['images'])=={z['fichier'] for z in rows},pack
    for z in rows:
        f=z['fichier'];raw=base64.b64decode(data['images'][f],validate=True)
        assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP',f
        assert hashlib.sha256(raw).hexdigest()==z['sha256'],f
        target=d/f
        if target.exists():assert target.read_bytes()==raw,f
        else:target.write_bytes(raw)
        del z['pack']
(d/'index.json').write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
if (d/'packs').exists():shutil.rmtree(d/'packs')
print('Album :',sum(map(len,groups.values())),'images déployées à partir des packs locaux')
