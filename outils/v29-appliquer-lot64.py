"""Ajoute les photographies documentaires du lot 64 sans supprimer/écraser de clés existantes.
Usage: python outils/v29-appliquer-lot64.py [racine-du-depot]
Les packs doivent déjà être présents. Refaire ensuite l'audit Node.
"""
import base64, hashlib, json, os, sys
from pathlib import Path
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parent.parent
path=root/'cartes/index.json'
original=path.read_bytes(); idx=json.loads(original)
patch=json.loads((root/'outils/v29-lot64-index-ajouts.json').read_text())
keys={k for z in idx['images'] for k in [z['fichier'],*z.get('alias',[])]}|{z['fichier'] for z in idx['comparaisons']}
hashes={z.get('sha256') for z in idx['images']}
added=[];skipped=[];packs={}
for z in patch['images']:
    f=z['fichier']
    if f in keys or z['sha256'] in hashes:
        skipped.append(f);continue
    pack=z['pack']
    if pack not in packs:
        packs[pack]=json.loads((root/'cartes/packs'/pack).read_text())['images']
    raw=base64.b64decode(packs[pack][f],validate=True)
    if hashlib.sha256(raw).hexdigest()!=z['sha256']:raise ValueError(f'Empreinte invalide: {f}')
    idx['images'].append(z);keys.add(f);hashes.add(z['sha256']);added.append(f)
if path.read_bytes()!=original:raise RuntimeError('Index modifié pendant le traitement, recommencer.')
if added:
    tmp=path.with_name(path.name+'.lot64.tmp')
    tmp.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
    os.replace(tmp,path)
print(json.dumps({'ajouts':len(added),'deja_presents':skipped},ensure_ascii=False))
