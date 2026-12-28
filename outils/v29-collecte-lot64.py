import hashlib, io, json, pathlib, time, urllib.error, urllib.request
from urllib.parse import urlparse
from PIL import Image, ImageOps, ImageDraw

root=pathlib.Path('lot64'); root.mkdir(exist_ok=True)
records=json.loads(pathlib.Path('outils/v29-lot64-sources-institutionnelles.json').read_text())
hosts={'d9-wret.s3.us-west-2.amazonaws.com','www.fws.gov','oceanexplorer.noaa.gov','assets.science.nasa.gov','d2pn8kiwq2w21t.cloudfront.net'}
result=[]; thumbs=[]; seen=set()
for row in records:
    out=dict(row)
    try:
        assert urlparse(row['url']).scheme=='https' and urlparse(row['url']).hostname in hosts
        req=urllib.request.Request(row['url'],headers={'User-Agent':'ElyneEducationalAlbum/29 (documentary image attribution; github.com/ThierryArmant/L-APPLI-D-ELYNE)'})
        with urllib.request.urlopen(req,timeout=60) as response:
            assert urlparse(response.geturl()).hostname in hosts
            assert response.headers.get('Content-Type','').startswith('image/')
            data=response.read(40*1024*1024+1)
        assert len(data)<=40*1024*1024
        rawsha=hashlib.sha256(data).hexdigest()
        assert rawsha not in seen; seen.add(rawsha)
        with Image.open(io.BytesIO(data)) as original:
            im=ImageOps.exif_transpose(original).convert('RGB')
        assert min(im.size)>=300 and max(im.size)>=600, im.size
        dims=im.size
        im.thumbnail((1200,900),Image.Resampling.LANCZOS)
        dest=root/row['fichier']; im.save(dest,'WEBP',quality=86,method=6)
        with Image.open(dest) as check: check.verify()
        out.update(statut='telecharge_a_controler_visuellement',dimensions_original=dims,dimensions=im.size,sha256_original=rawsha,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),octets=dest.stat().st_size)
        thumbs.append((row['titre'],im.copy()))
    except urllib.error.HTTPError as e:
        out.update(statut='echec',erreur=str(e))
        if e.code in (429,503):
            result.append(out); break
    except Exception as e:
        out.update(statut='echec',erreur=repr(e))
    result.append(out)
    time.sleep(6)
(root/'rapport.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
if thumbs:
    sheet=Image.new('RGB',(960,((len(thumbs)+1)//2)*340),'white')
    d=ImageDraw.Draw(sheet)
    for i,(title,im) in enumerate(thumbs):
        x=(i%2)*480; y=(i//2)*340
        im.thumbnail((460,300))
        sheet.paste(im,(x+(480-im.width)//2,y+(300-im.height)//2))
        d.text((x+10,y+308),title,fill='black')
    sheet.save(root/'planche.jpg',quality=90)
print(json.dumps({'candidats':len(records),'telecharges':len(thumbs),'valides':0},ensure_ascii=False))
