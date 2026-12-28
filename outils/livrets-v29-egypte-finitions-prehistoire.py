import json,time,urllib.request,urllib.parse,urllib.error,sys,re,html,hashlib,io
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
items=json.loads(Path('outils/livrets-v29-egypte-finitions-prehistoire.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (documentary offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
norm=lambda x:x.replace('_',' ')
clean=lambda v:html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
def request(url,accept):
    req=urllib.request.Request(url,headers={'User-Agent':UA,'Accept':accept})
    with urllib.request.urlopen(req,timeout=45) as r: return r.read()
params={'action':'query','format':'json','formatversion':'2','maxlag':'5','prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':640,'iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|UsageTerms|ImageDescription|AttributionRequired|Credit|Attribution','titles':'|'.join('File:'+x['commons'] for x in items)}
out=Path('livrets-candidats');out.mkdir(exist_ok=True)
records=[]
try:
    data=json.loads(request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),'application/json'))
except urllib.error.HTTPError as e:
    print('EGYPTE_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After','')));sys.exit(0) if e.code in (429,503) else sys.exit(1)
if 'error' in data:
    print('EGYPTE_ERROR:'+str(data['error']));sys.exit(0)
files={norm(p['title'].removeprefix('File:')):p['imageinfo'][0] for p in data['query']['pages'] if p.get('imageinfo')}
time.sleep(15)
for i,x in enumerate(items):
    ii=files.get(norm(x['commons']),{})
    val=lambda k:clean(ii.get('extmetadata',{}).get(k,{}).get('value',''))
    licence=val('LicenseShortName')
    row={**x,'source':ii.get('descriptionurl'),'thumb':ii.get('thumburl'),'mime':ii.get('mime'),'auteur':val('Artist'),'licence':licence,'licence_url':val('LicenseUrl'),'credit_source':val('Credit'),'attribution':val('Attribution'),'description':val('ImageDescription')[:1000]}
    if not ii.get('thumburl') or not (licence in ['Public domain','CC0'] or re.fullmatch(r'CC BY(?:-SA)? [0-9.]+',licence)) or not ii.get('mime','').startswith('image/') or ii.get('mime')=='image/svg+xml':
        print('EGYPTE_SKIPPED:'+json.dumps(row,ensure_ascii=False));continue
    try:
        raw=request(ii['thumburl'],'image/*')
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
        im.thumbnail((720,720),Image.Resampling.LANCZOS)
        bg=Image.new('RGB',(720,720),'#e8dfd1');bg.paste(im,((720-im.width)//2,(720-im.height)//2))
        dest=out/x['fichier'];bg.save(dest,'WEBP',quality=84,method=6)
        row.update(sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size)
        records.append(row);print('EGYPTE_DL:'+json.dumps(row,ensure_ascii=False),flush=True)
    except urllib.error.HTTPError as e:
        print('EGYPTE_DL_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After',''))+':'+x['fichier'],flush=True)
        if e.code in (429,503): break
    except Exception as e: print('EGYPTE_DL_FAIL:'+x['fichier']+':'+str(e),flush=True)
    time.sleep(12)
(out/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
for a in range(0,len(records),9):
    sheet=Image.new('RGB',(900,810),'white');d=ImageDraw.Draw(sheet)
    for k,r in enumerate(records[a:a+9]):
        x=k%3*300;y=k//3*270
        im=Image.open(out/r['fichier']);im.thumbnail((246,240))
        sheet.paste(im,(x+(300-im.width)//2,y))
        d.text((x+4,y+242),r['fichier'][14:-5][:34],fill='black')
    sheet.save(out/f'sheet-{a//9}.jpg',quality=90)
print('EGYPTE_DL_COUNT:'+str(len(records)))
