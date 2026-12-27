#!/usr/bin/env python3
"""Range les images des cartes : python3 outils/ranger-images.py dossier-des-images [--type reconstitution|photo] [--credit "texte"]
Chaque image porte le nom demandé dans outils/images-dinosaures.json (allosaure.png, tyrannosaure.jpg…).
Elle est recadrée en 8:5, réduite à 1280 x 800, débarrassée de ses métadonnées, puis inscrite dans cartes/index.json."""
import sys,json,argparse
from pathlib import Path
from PIL import Image,ImageOps
R=Path(__file__).resolve().parent.parent;a=argparse.ArgumentParser();a.add_argument('dossier');a.add_argument('--type',default='reconstitution',choices=['reconstitution','photo']);a.add_argument('--credit',default='');a=a.parse_args()
attendus={x['fichier'][:-5]:x['titre'] for f in (R/'outils').glob('images-*.json') for x in json.loads(f.read_text('utf8'))}
C=R/'cartes';C.mkdir(exist_ok=True);I=C/'index.json';L={z['fichier']:z for z in (json.loads(I.read_text('utf8'))['images'] if I.exists() else [])};n=0
for p in sorted(Path(a.dossier).iterdir()):
    if p.suffix.lower() not in('.png','.jpg','.jpeg','.webp'):continue
    k=p.stem.lower()
    if k not in attendus:print('nom inconnu, ignoré :',p.name);continue
    im=ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    if im.width<1000:print('image trop petite, ignorée :',p.name,im.size);continue
    ImageOps.fit(im,(1280,800),Image.LANCZOS,centering=(.5,.45)).save(C/f'{k}.webp',quality=82,method=6)
    L[f'{k}.webp']={'fichier':f'{k}.webp','titre':attendus[k],'type':a.type,**({'credit':a.credit} if a.credit else {})};n+=1
I.write_text(json.dumps({'images':[L[k] for k in sorted(L)]},ensure_ascii=False,indent=1),'utf8')
print(n,'images rangées ;',len(L),'en tout ; manquent :',', '.join(sorted(k for k in attendus if f'{k}.webp' not in L)) or 'aucune')
