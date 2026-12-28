"""Applique seulement les correctifs 58 validés, avec garde ancienne empreinte.
Les candidats WebP authentiques sont dans le répertoire fourni en argument.
N'écrase pas une clé modifiée par un autre intervenant ; ne touche à aucune légende de livret.
"""
import base64,hashlib,json,sys
from pathlib import Path
src=Path(sys.argv[1])
root=Path(sys.argv[2]) if len(sys.argv)>2 else Path.cwd()
p=root/'cartes/index.json'
old_bytes=p.read_bytes()
idx=json.loads(old_bytes)
patch=json.loads((root/'outils/v29-lots58-60-index-ajouts.json').read_text())['remplacements']
assert len(patch)==6
keys={k for z in idx['images'] for k in [z['fichier'],*z.get('alias',[])]}|{z['fichier'] for z in idx['comparaisons']}
hashes={z.get('sha256') for z in idx['images']}
out={};raws={};changes=[];added=[];skipped=[]
def digest(b):return hashlib.sha256(b).hexdigest()
def pack(p):
    if p not in out:
        out[p]=json.loads(p.read_text()) if p.exists() else {'version':1,'images':{}}
        assert out[p]['version']==1
    return out[p]
fields=('type','source','licence','auteur','credit','sha256')
for r in patch:
    name=r['fichier'];raw=(src/r['fichier_candidat']).read_bytes()
    assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP' and digest(raw)==r['sha256']
    matches=[z for z in idx['images'] if z['fichier']==name]
    assert len(matches)<=1
    if matches:
        z=matches[0]
        dest=root/'cartes/packs'/z['pack'];assert dest.exists()
        q=pack(dest);old=base64.b64decode(q['images'][name],validate=True)
        assert digest(old)==z['sha256'],name
        direct=root/'cartes'/name
        if direct.exists():assert digest(direct.read_bytes())==z['sha256'],name
        if z['sha256']==r['sha256']:
            assert all(z[k]==r[k] for k in fields),name
            skipped.append(name);continue
        assert z['sha256']==r['ancienne_empreinte'],f'Conflit {name}: actual {z["sha256"]}'
        assert r['sha256'] not in hashes,name
        changes.append({'fichier':name,'ancienne_empreinte':z['sha256'],'nouvelle_empreinte':r['sha256'],'pack':z['pack']})
        hashes.remove(z['sha256']);hashes.add(r['sha256'])
        for k in fields:z[k]=r[k]
        q['images'][name]=base64.b64encode(raw).decode()
        if direct.exists():raws[direct]=raw
    else:
        assert r['ajout_si_absent'] and name not in keys and r['sha256'] not in hashes,name
        dest=root/'cartes/packs/vikidia-docs-v29-lot58-minijupe.json'
        assert not dest.exists() and not (root/'cartes'/name).exists()
        z={'fichier':name,'titre':r['titre'],'pack':dest.name,**{k:r[k] for k in fields}}
        idx['images'].append(z);keys.add(name);hashes.add(z['sha256'])
        pack(dest)['images'][name]=base64.b64encode(raw).decode()
        added.append(name)
assert p.read_bytes()==old_bytes,'Index modifié pendant le traitement'
if changes or added:
    for dest,q in out.items():dest.write_text(json.dumps(q,ensure_ascii=False,separators=(',',':'))+'\n')
    for dest,raw in raws.items():dest.write_bytes(raw)
    p.write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'remplacements':changes,'ajouts':added,'deja_presents':skipped},ensure_ascii=False))
