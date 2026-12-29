import json,base64,hashlib,copy,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
from io import BytesIO
rd=lambda p:json.loads(Path(p).read_text('utf-8'))
wr=lambda p,x:Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
spec=[
 ("Faune d'Afrique","https://fr.vikidia.org/wiki/Faune_d%27Afrique",[("lion.webp","Lion"),("girafe.webp","Girafe"),("elephant.webp","Éléphant d’Afrique"),("v-fennec.webp","Fennec")]),
 ("Faune d'Amérique du Sud","https://fr.vikidia.org/wiki/Faune_d%27Am%C3%A9rique_du_Sud",[("cmp-jaguar.webp","Jaguar (zoo)"),("v-capybara.webp","Capybara (zoo)"),("v-ara-hyacinthe.webp","Ara hyacinthe (volière)"),("v-flamant-du-chili.webp","Flamant du Chili")])]
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';BOLD=FONT.replace('Sans.ttf','Sans-Bold.ttf')
def compose(t,files,read):
 im=Image.new('RGB',(960,600),'#f5f1e7');d=ImageDraw.Draw(im);d.rounded_rectangle((24,20,936,580),radius=24,fill='#fffdf7',outline='#d7cfba',width=3)
 d.text((480,47),t,fill='#243a3a',font=ImageFont.truetype(BOLD,31),anchor='mm')
 d.text((480,86),'Quatre exemples d’espèces du continent',fill='#243a3a',font=ImageFont.truetype(FONT,22),anchor='mm')
 for k,(f,label) in enumerate(files):
  x=47+(k%2)*445;y=111+(k//2)*226
  d.rounded_rectangle((x,y,x+420,y+216),radius=12,fill='#e8eee8',outline='#bdc9bc',width=2)
  raw=read(f)
  with Image.open(BytesIO(raw)) as src:
   src.load(); pic=ImageOps.contain(src.convert('RGB'),(402,174),Image.Resampling.LANCZOS)
  im.paste(pic,(x+(420-pic.width)//2,y+7+(174-pic.height)//2))
  d.text((x+210,y+198),label,fill='#243a3a',font=ImageFont.truetype(BOLD,21),anchor='mm')
 d.text((480,567),'Photographies authentiques • exemples non exhaustifs',fill='#34464b',font=ImageFont.truetype(FONT,17),anchor='mm')
 o=BytesIO();im.save(o,'WEBP',quality=92);return o.getvalue()
if '--preview' in sys.argv:
 for i,(titre,url,files) in enumerate(spec):
  Path(f'faune154/preview-{i}.webp').write_bytes(compose(titre,files,lambda f:Path('faune154',f).read_bytes()))
 sys.exit()
before=rd('avant.json');keys=rd('cles154.json');idx=rd('cartes/index.json');original=copy.deepcopy(idx);byf={r['fichier']:r for r in idx['images']};existing={f.removesuffix('.webp') for r in idx['images'] for f in [r['fichier'],*r.get('alias',[])]};data={};accepted=[]
def read(f):
 r=byf[f];assert r['type']=='photo' and r['source'].startswith('https://commons.wikimedia.org/wiki/File:') and r.get('licence') and r.get('auteur')
 raw=base64.b64decode(rd(Path('cartes/packs')/r['pack'])['images'][f]) if r.get('pack') else Path('cartes',f).read_bytes()
 if r.get('sha256'):assert hashlib.sha256(raw).hexdigest()==r['sha256']
 return raw
for t,url,files in spec:
 if t not in before['missingV']:continue
 f=keys[t];assert f.removesuffix('.webp') not in existing
 raw=compose(t,files,read);sha=hashlib.sha256(raw).hexdigest()
 assert not any(x.get('sha256')==sha for x in idx['images'])
 data[f]=base64.b64encode(raw).decode()
 credit='Planche documentaire de quatre vraies photographies, redimensionnées sans nouveau recadrage. Chaque cliché conserve sa licence individuelle ; composition CC BY-SA 4.0. '+' | '.join(label+' : '+byf[n]['credit'] for n,label in files)
 idx['images'].append(dict(fichier=f,titre=t,type='document',source=url,licence='CC BY-SA 4.0',licence_url='https://creativecommons.org/licenses/by-sa/4.0/',auteur='Collectif des photographes cités ; montage original Élyne',credit=credit,sha256=sha,pack='v29-lot154-faunes.json'))
 accepted.append(t)
assert accepted and idx['images'][:len(original['images'])]==original['images'] and idx['comparaisons']==original['comparaisons']
wr('cartes/index.json',idx);wr('cartes/packs/v29-lot154-faunes.json',{'version':1,'images':data})
wr('outils/v29-lot154-audit.json',{'ajouts':len(accepted),'acceptes':accepted,'nature':'planches de photographies authentiques, avec crédits individuels'})
