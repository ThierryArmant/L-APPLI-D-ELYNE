"""V29: réunir les lots relus 53 et 56 sur une branche de contrôle seulement.
Exclure Minijupe (demande Claude). Refuser toute collision au lieu d'écraser.
Aucun déploiement, APK ni modification de la branche d'intégration commune.
"""
import base64, hashlib, json, os, re, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
os.chdir(ROOT)
INDEX=Path('cartes/index.json')
REPORT=Path('outils/v29-controle-integration-53-56.json')
def load(p): return json.loads(Path(p).read_text(encoding='utf-8'))
def digest(b): return hashlib.sha256(b).hexdigest()
def audit():
    return json.loads(subprocess.check_output(['node','outils/v29-lot56-audit.cjs'],text=True))
def key(k): return k if k.endswith('.webp') else k+'.webp'
def keys(z): return {key(k) for k in [z['fichier'],*z.get('alias',[])]}
def image_bytes(z,packs):
    name=z['pack']
    assert Path(name).name==name and name.endswith('.json'),name
    if name not in packs: packs[name]=load(Path('cartes/packs')/name)['images']
    raw=base64.b64decode(packs[name][z['fichier']],validate=True)
    assert raw[:4]==b'RIFF' and raw[8:12]==b'WEBP',z['fichier']
    assert int.from_bytes(raw[4:8],'little')+8==len(raw),z['fichier']
    assert digest(raw)==z['sha256'],z['fichier']
    return raw
def run():
    base_bytes=INDEX.read_bytes()
    base=json.loads(base_bytes)
    before=audit()
    assert before=={'total':4828,'examines':2780,'school':1993,'schoolValid':1993,'viki':2835,'vikiValid':787},before
    patch53=load('outils/v29-lot53-index-ajouts.json')['images']
    patch56=load('outils/v29-lot56-index-ajouts.json')['images']
    assert len(patch53)==30 and len(patch56)==283
    excludes=[z for z in patch56 if z['fichier']=='v-minijupe.webp']
    assert len(excludes)==1
    selected=patch53+[z for z in patch56 if z['fichier']!='v-minijupe.webp']
    assert len(selected)==312
    visible=set().union(*(keys(z) for z in base['images']))
    visible.update(key(z['fichier']) for z in base['comparaisons'])
    hashes={z.get('sha256') for z in base['images']}
    seen_sources={z.get('source') for z in base['images'] if z.get('type') in ('photo','document')}
    packs={}
    for z in selected:
        f=z['fichier']
        assert f.startswith('v-') and f.endswith('.webp'),f
        assert all(isinstance(z.get(k),str) and z[k].strip() for k in ['titre','type','source','auteur','licence','credit','pack','sha256']),f
        assert re.fullmatch(r'[0-9a-f]{64}',z['sha256']),f
        assert not visible.intersection(keys(z)),f
        assert z['sha256'] not in hashes,f
        if z['type'] in ('photo','document'):
            assert z['source'] not in seen_sources,f
            seen_sources.add(z['source'])
        image_bytes(z,packs)
        visible.update(keys(z)); hashes.add(z['sha256'])
    # Préserver exactement chaque entrée et chaque comparaison déjà intégrées.
    indexed={**base,'images':base['images']+selected}
    assert indexed['images'][:len(base['images'])]==base['images']
    assert {k:v for k,v in indexed.items() if k!='images'}=={k:v for k,v in base.items() if k!='images'}
    assert INDEX.read_bytes()==base_bytes,'Modification concurrente de l’index'
    temp=INDEX.with_suffix('.tmp')
    temp.write_text(json.dumps(indexed,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    os.replace(temp,INDEX)
    after=audit()
    assert after=={'total':4828,'examines':3092,'school':1993,'schoolValid':1993,'viki':2835,'vikiValid':1099},after
    reread=load(INDEX)
    assert reread==indexed
    for z in selected: image_bytes(z,packs)
    report={'statut':'branche de contrôle, pas intégration officielle',
            'base_officielle':'3716bacc50f2bc1df9d9726d06cb73d784fb5262',
            'lot53':'ed912d6085077bf0ff76ed830891ae3b71899640',
            'lot56':'6ea6a8c9a900a9cf4c54f0079a65e1485fde4c39',
            'avant':before,'apres':after,'ajouts':len(selected),
            'packs_controles':len(packs),'empreintes_verifiees':len(selected),
            'livrets':'entrées préexistantes inchangées ; 642/642 selon audit officiel lot 50',
            'exclusions':[{'fichier':z['fichier'],'raison':'Remplacement demandé par Claude'} for z in excludes],
            'compilation':False,'test_tablette':False,'sha256_index_avant':digest(base_bytes),'sha256_index_apres':digest(INDEX.read_bytes())}
    REPORT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False))
if __name__=='__main__': run()
