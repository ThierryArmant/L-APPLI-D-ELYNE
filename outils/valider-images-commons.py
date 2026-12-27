#!/usr/bin/env python3
"""Publie uniquement les fichiers explicitement validés visuellement.
Usage : python3 outils/valider-images-commons.py dossier-candidats controle.json [racine]
controle.json est la liste des candidats, avec l'état "validée visuellement" pour les acceptés.
Aucune recherche réseau. Les sources et licences restent dans le registre hors connexion.
"""
import json, shutil, sys
from pathlib import Path
from PIL import Image
folder,control=map(Path,sys.argv[1:3])
root=Path(sys.argv[3]) if len(sys.argv)>3 else Path(__file__).resolve().parent.parent
dest=root/'cartes';dest.mkdir(exist_ok=True)
index=dest/'index.json'
data=json.loads(index.read_text('utf-8')) if index.exists() else {'images':[]}
known={x['fichier']:x for x in data['images']}
rows=json.loads(control.read_text('utf-8'))
selected=[x for x in rows if x['etat']=='validée visuellement']
for x in selected:
    name=x['fichier']
    assert name==Path(name).name and name.endswith('.webp'),name
    assert x['type'] in ('photo','document','schema') and x.get('credit') and x.get('source') and x.get('licence'),name
    with Image.open(folder/name) as img:
        assert img.format=='WEBP' and img.size==(1280,800),name
    if name in known:raise ValueError('Déjà présent, remplacer explicitement après contrôle : '+name)
for x in selected:
    name=x['fichier'];shutil.copyfile(folder/name,dest/name)
    known[name]={k:x[k] for k in ('fichier','titre','type','source','licence','auteur')}
    known[name]['credit']='Sujet : '+x.get('article',x['titre'])+' — '+x['credit']
data['images']=[known[k] for k in sorted(known)]
index.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n','utf-8')
print(len(selected),'images contrôlées ajoutées')

