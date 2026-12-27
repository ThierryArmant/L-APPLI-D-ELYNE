import json, hashlib, urllib.request, urllib.parse, urllib.error, io, pathlib, base64, time
from PIL import Image,ImageOps
entries=json.loads(pathlib.Path('outils/album-docs-scolaires-candidat.json').read_text())
for e in entries:
    try:
        name=e['commons']
        h=hashlib.md5(name.encode()).hexdigest()
        url='https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h[:2]+'/'+urllib.parse.quote(name)
        req=urllib.request.Request(url,headers={'User-Agent':'ElyneEducationalAlbum/1.0 (documentary public-domain sources; GitHub repository ThierryArmant/L-APPLI-D-ELYNE)'})
        with urllib.request.urlopen(req,timeout=25) as r:
            if not r.headers.get('Content-Type','').startswith('image/'): raise ValueError('not an image')
            data=r.read(15_000_001)
        if len(data)>15_000_000: raise ValueError('too large')
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert('RGB')
        im.thumbnail((1280,800),Image.Resampling.LANCZOS)
        canvas=Image.new('RGB',(1280,800),'#202532')
        canvas.paste(im,((1280-im.width)//2,(800-im.height)//2))
        buf=io.BytesIO();canvas.save(buf,format='WEBP',quality=83);out=buf.getvalue()
        print('ALBUMDOC_RECORD:'+json.dumps(dict(e,sha256=hashlib.sha256(out).hexdigest()),ensure_ascii=False),flush=True)
        s=base64.b64encode(out).decode()
        for i in range(0,len(s),2000): print('ALBUMDOC_DATA:'+e['fichier']+':'+s[i:i+2000],flush=True)
    except urllib.error.HTTPError as ex:
        print('ALBUMDOC_ERROR:'+e['fichier']+':'+str(ex),flush=True)
        if ex.code==429:
            print('ALBUMDOC_RATE_LIMIT: arrêt de la collecte, Retry-After='+str(ex.headers.get('Retry-After')),flush=True)
            break
    except Exception as ex:
        print('ALBUMDOC_ERROR:'+e['fichier']+':'+str(ex),flush=True)
    time.sleep(12)
