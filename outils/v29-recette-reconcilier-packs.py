#!/usr/bin/env python3
"""Réconcilie les packs avec l'index de livraison, sans supprimer une image référencée.
Les archives d'origine restent sur leur branche, leur historique et les audits.
"""
import base64, hashlib, json, re
from collections import defaultdict
from pathlib import Path
root=Path('cartes')
idx=json.loads((root/'index.json').read_text('utf-8'))
groups=defaultdict(list)
for row in idx['images']:
    if row.get('pack'):
        assert re.fullmatch(r'[a-z0-9-]+\.json',row['pack']),row
        assert re.fullmatch(r'[a-z0-9-]+\.webp',row['fichier']),row
        groups[row['pack']].append(row)
changes=[]
for pack,rows in sorted(groups.items()):
    path=root/'packs'/pack
    data=json.loads(path.read_text('utf-8'))
    assert data['version']==1,pack
    expected={z['fichier'] for z in rows}
    missing=expected-set(data['images'])
    assert not missing,(pack,sorted(missing))
    for z in rows:
        f=z['fichier']
        raw=base64.b64decode(data['images'][f],validate=True)
        assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP',(pack,f)
        assert hashlib.sha256(raw).hexdigest()==z['sha256'],(pack,f)
        target=root/f
        if target.exists():assert target.read_bytes()==raw,(pack,f,'fichier en doublon différent')
    extras=sorted(set(data['images'])-expected)
    if extras:changes.append((path,data,extras))
# Ne rien changer avant que tous les packs référencés soient vérifiés.
report=[]
for path,data,extras in changes:
    for f in extras:
        del data['images'][f]
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n','utf-8')
    report.append({'pack':path.name,'entrees_non_referencees_retirees':extras})
audit={'packs_verifies':len(groups),'images_referencees_verifiees':sum(map(len,groups.values())),'packs_reconcilies':report}
out=Path('outils/v29-recette-packs-audit.json')
if report or not out.exists():out.write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n','utf-8')
print(json.dumps(audit,ensure_ascii=False))
