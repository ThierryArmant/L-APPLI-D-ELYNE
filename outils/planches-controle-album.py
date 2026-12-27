#!/usr/bin/env python3
"""Planches de contrôle pour candidatures non publiées (pas de retouche des originaux)."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,sys,textwrap
p=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
rows=[x for x in json.load(open(p/'candidats.json')) if x['etat']=='à contrôler']
try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
except:font=ImageFont.load_default()
N=30;C=5;W=220;H=164
for i in range(0,len(rows),N):
 sheet=Image.new('RGB',(C*W,((len(rows[i:i+N])+C-1)//C)*H),'white');d=ImageDraw.Draw(sheet)
 for n,x in enumerate(rows[i:i+N]):
  z=Image.open(p/x['fichier']).convert('RGB');z.thumbnail((212,132))
  left=(n%C)*W+4;top=(n//C)*H;sheet.paste(z,(left+(212-z.width)//2,top))
  lines=textwrap.wrap(str(i+n+1)+' '+x['titre'],30)[:2]
  d.multiline_text((left,top+132),'\n'.join(lines),font=font,fill='#222',spacing=0)
 sheet.save(out/f'planche-{i//N+1:02}.jpg',quality=84)
(out/'numero.json').write_text(json.dumps({str(i+1):x['fichier'] for i,x in enumerate(rows)},ensure_ascii=False))
print('candidatures',len(rows))
