import base64, json, hashlib, io, pathlib, time, urllib.request, urllib.parse, urllib.error, html, re
from PIL import Image, ImageOps, ImageDraw, ImageFont
rows=json.loads(pathlib.Path('outils/v29-lot96-sources.json').read_text())
dest=pathlib.Path('candidats-lot96');dest.mkdir(exist_ok=True)
sheets=pathlib.Path('outils/v29-lot96-inspection');sheets.mkdir(exist_ok=True)
UA='ElyneEducationalAlbum/29 (github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(url): return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA}),timeout=60)
def clean(v): return html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
notices={};results=[];stop=False
for i in range(0,len(rows),20):
    titles='|'.join('File:'+r['commons'] for r in rows[i:i+20])
    q=urllib.parse.urlencode(dict(action='query',format='json',formatversion=2,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=960,titles=titles,redirects=1))
    try:
        with req('https://commons.wikimedia.org/w/api.php?'+q) as f: data=json.load(f)
        for p in data['query']['pages']:
            if p.get('imageinfo'): notices[p['title'].removeprefix('File:').replace('_',' ')]=p['imageinfo'][0]
    except Exception as e:
        print('NOTICE STOP',repr(e));stop=True;break
    time.sleep(8)
if not stop:
    for row in rows:
        r=dict(row)
        try:
            v=notices[row['commons'].replace('_',' ')]
            m=v['extmetadata'];lic=clean(m.get('LicenseShortName',{}).get('value'))
            author=clean(m.get('Artist',{}).get('value')) or row.get('auteur_documente','')
            assert (lic in ['Public domain','CC0','CC BY-SA 3.0 IGO','CC BY-SA IGO 3.0'] or re.fullmatch(r'CC BY(?:-SA)? [0-9.]+(?: [A-Za-z]{2})?',lic)) and author and (not row.get('licence') or lic==row['licence']), (lic,row.get('licence'),author)
            url=v.get('thumburl')
            if not (url and '/thumb/' in url and '/960px-' in url):
                assert v['size']<=1600000 and max(v['width'],v['height'])<=2000, 'pas de vignette 960px ni petit original'
                url=v['url']
            r.update(licence=lic,auteur=author,licence_url=clean(m.get('LicenseUrl',{}).get('value')),description=clean(m.get('ImageDescription',{}).get('value'))[:1200],credit_source=clean(m.get('Credit',{}).get('value'))[:1200],attribution=clean(m.get('Attribution',{}).get('value'))[:500])
            assert url and urllib.parse.urlparse(url).hostname in {'upload.wikimedia.org','thumb.wikimedia.org'},url
            with req(url) as f:
                assert urllib.parse.urlparse(f.geturl()).hostname in {'upload.wikimedia.org','thumb.wikimedia.org'}
                assert f.headers.get('Content-Type','').startswith('image/')
                raw=f.read(40*1024*1024+1)
            assert len(raw)<=40*1024*1024
            with Image.open(io.BytesIO(raw)) as im:
                im=ImageOps.exif_transpose(im).convert('RGBA')
                assert (min(im.size)>=240 and max(im.size)>=480) or (row.get('exception_resolution') and min(im.size)>=210 and max(im.size)>=290),im.size
                dims=im.size
                bg=Image.new('RGBA',im.size,(255,255,255,255));bg.alpha_composite(im);im=bg.convert('RGB')
                im.thumbnail((1200,900),Image.Resampling.LANCZOS)
                out=dest/row['fichier'];im.save(out,'WEBP',quality=86,method=6)
            with Image.open(out) as check:check.load()
            (sheets/(row['fichier']+'.b64')).write_text(base64.b64encode(out.read_bytes()).decode())
            r.update(statut='telecharge_a_controler_visuellement',url_image=url,auteur_verifie=author,licence_verifiee=lic,licence_url_verifiee=clean(m.get('LicenseUrl',{}).get('value')),dimensions_original=dims,dimensions=im.size,sha256_original=hashlib.sha256(raw).hexdigest(),sha256=hashlib.sha256(out.read_bytes()).hexdigest())
        except urllib.error.HTTPError as e:
            r.update(statut='echec',erreur=str(e))
            if e.code in (429,503):
                r['retry_after']=e.headers.get('Retry-After');results.append(r);stop=True;print('STOP HTTP',e, r['retry_after']);break
        except Exception as e:r.update(statut='echec',erreur=repr(e))
        results.append(r);time.sleep(20)
(dest/'records.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
good=[r for r in results if r['statut']=='telecharge_a_controler_visuellement']
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
for start in range(0,len(good),8):
    board=Image.new('RGB',(1280,1020),'#ffffff');d=ImageDraw.Draw(board)
    for k,r in enumerate(good[start:start+8]):
        x=(k%4)*320;y=(k//4)*510
        im=Image.open(dest/r['fichier']).convert('RGB');im.thumbnail((310,430),Image.Resampling.LANCZOS)
        board.paste(im,(x+(320-im.width)//2,y+5+(430-im.height)//2))
        d.text((x+6,y+444),f"{start+k+1} {r['titre'][:27]}",font=font,fill='#182535')
        d.text((x+6,y+473),r['licence'][:28],font=font,fill='#425466')
    board.save(sheets/f'planche-{start//8+1:02}.jpg',quality=92)
report={'selection':len(rows),'examines':len(results),'telecharges':len(good),'statut':'candidats non validés','stop_api':stop}
(sheets/'rapport.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(report)
(sheets/'records.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
