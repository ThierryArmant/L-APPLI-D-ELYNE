#!/usr/bin/env python3
"""Applique les décisions explicites d'une planche visuelle à un manifest de candidats."""
import json,sys
from pathlib import Path
src,dec,out,names=map(Path,sys.argv[1:5])
d=json.loads(dec.read_text());rows=json.loads(src.read_text())
for r in rows:
    a=d.get(r['fichier'])
    if r['etat']=='à contrôler' and a:
        if a['decision']=='valide':
            r['etat']='validée visuellement'
            r['type']=a.get('type',r['type'])
            if a.get('precision'):r['credit']=a['precision']+' — '+r['credit']
        else:r.update(etat='à remplacer',motif='Contrôle visuel : image peu adaptée à la fiche')
out.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
names.write_text(json.dumps([r['fichier'] for r in rows if r['etat']=='validée visuellement']))
