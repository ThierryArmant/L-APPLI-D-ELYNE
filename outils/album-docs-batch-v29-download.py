import json, time, urllib.request, urllib.error, sys, re, hashlib, base64, io
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont
Image.MAX_IMAGE_PIXELS=80000000
out=Path('album-docs-out');out.mkdir(exist_ok=True)
items=json.loads(Path('outils/album-docs-batch-v29-selected.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
rows=[]
for i,item in enumerate(items):
    if i:time.sleep(12)
    if not item.get('thumb','').startswith(('https://thumb.wikimedia.org/','https://upload.wikimedia.org/')):continue
    try:
        req=urllib.request.Request(item['thumb'],headers={'User-Agent':UA,'Accept':'image/*'})
        with urllib.request.urlopen(req,timeout=45) as r:
            raw=r.read(12000001)
        if len(raw)>12000000:print('ALBUM_DL_SKIP:size '+item['titre']);continue
        img=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
        if min(img.size)<100:print('ALBUM_DL_SKIP:small '+item['titre']);continue
        img.thumbnail((900,700),Image.Resampling.LANCZOS)
        canvas=Image.new('RGB',(960,600),'#232b36')
        img.thumbnail((936,588),Image.Resampling.LANCZOS)
        canvas.paste(img,((960-img.width)//2,(600-img.height)//2))
        name=f'{i:03d}.webp'
        canvas.save(out/name,'WEBP',quality=78,method=4)
        blob=(out/name).read_bytes()
        rows.append(dict(item,file=name,sha256=hashlib.sha256(blob).hexdigest(),bytes=len(blob)))
        print('ALBUM_DL_RECORD:'+json.dumps(rows[-1],ensure_ascii=False),flush=True)
    except urllib.error.HTTPError as e:
        print('ALBUM_DL_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After',''))+':'+item['titre'],flush=True)
        if e.code in (429,503): break
    except Exception as e:
        print('ALBUM_DL_SKIP:'+item['titre']+':'+str(e),flush=True)
(out/'records.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
for g in range(0,len(rows),8):
    group=rows[g:g+8]; sheet=Image.new('RGB',(960,330*((len(group)+1)//2)), 'white');d=ImageDraw.Draw(sheet)
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
    for k,item in enumerate(group):
        im=Image.open(out/item['file']);im.thumbnail((480,300));x=480*(k%2);y=330*(k//2);sheet.paste(im,(x,y));d.text((x+8,y+306),item['file']+' '+item['titre'],font=font,fill='black')
    sheet.save(out/f'sheet-{g//8}.jpg',quality=85)
print('ALBUM_DL_COUNT:'+str(len(rows)),flush=True)
