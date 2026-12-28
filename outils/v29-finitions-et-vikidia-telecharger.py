import json,time,urllib.request,urllib.parse,urllib.error,sys,re,html,hashlib,io
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
items=json.loads(Path('outils/v29-finitions-et-vikidia-candidats.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (documentary offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
norm=lambda x:x.replace('_',' ')
clean=lambda v:html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
def licence_libre(licence, url):
    if licence in ('Public domain','CC0'):
        return True
    m=re.fullmatch(r'CC BY(-SA)? ([0-9]+\.[0-9]+)(?: ([a-z]{2}(?:-[a-z]{2})?))?',licence)
    if not m:return False
    p=urllib.parse.urlparse(url or '')
    if p.scheme not in ('http','https') or p.hostname!='creativecommons.org':return False
    prefix='/licenses/'+('by-sa' if m[1] else 'by')+'/'+m[2]+'/'
    if m[3]:prefix+=m[3]+'/'
    # Une correspondance exacte du type, de la version et de la juridiction.
    path=p.path
    return path==prefix.rstrip('/') or path==prefix or bool(re.fullmatch(re.escape(prefix)+r'deed(?:\.[a-z-]+)?|'+re.escape(prefix)+r'legalcode(?:\.[a-z-]+)?',path))

def request(url,accept):
    req=urllib.request.Request(url,headers={'User-Agent':UA,'Accept':accept})
    with urllib.request.urlopen(req,timeout=45) as r: return r.read()
params={'action':'query','format':'json','formatversion':'2','maxlag':'5','prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':1100,'iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|UsageTerms|ImageDescription|AttributionRequired|Credit|Attribution','titles':'|'.join('File:'+x['commons'] for x in items)}
out=Path('livrets-candidats');out.mkdir(exist_ok=True)
records=[]
files={}
for a in range(0,len(items),35):
    params['titles']='|'.join('File:'+x['commons'] for x in items[a:a+35])
    try:
        data=json.loads(request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),'application/json'))
    except urllib.error.HTTPError as e:
        print('METADATA_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After','')))
        if e.code in (429,503): break
        continue
    if 'error' in data:
        print('METADATA_ERROR:'+str(data['error']))
        break
    files.update({norm(p['title'].removeprefix('File:')):p['imageinfo'][0] for p in data['query']['pages'] if p.get('imageinfo')})
    time.sleep(15)
for i,x in enumerate(items):
    ii=files.get(norm(x['commons']),{})
    val=lambda k:clean(ii.get('extmetadata',{}).get(k,{}).get('value',''))
    licence=val('LicenseShortName')
    row={**x,'source':ii.get('descriptionurl'),'thumb':ii.get('thumburl'),'mime':ii.get('mime'),'auteur':val('Artist'),'licence':licence,'licence_url':val('LicenseUrl'),'credit_source':val('Credit'),'attribution':val('Attribution'),'description':val('ImageDescription')[:1000]}
    # Only an explicitly reviewed documentary diagram can use an SVG source.
    # Wikimedia must supply a PNG thumbnail; never execute or render arbitrary SVG locally.
    svg_source=ii.get('mime')=='image/svg+xml'
    thumb_url=urllib.parse.urlparse(ii.get('thumburl') or '')
    schema_png=(x.get('type_souhaite')=='schema' and thumb_url.scheme=='https'
                and thumb_url.hostname in ('thumb.wikimedia.org','upload.wikimedia.org')
                and thumb_url.path.lower().endswith('.png'))
    if not val('Artist') or not ii.get('thumburl') or not licence_libre(licence,val('LicenseUrl')) or not ii.get('mime','').startswith('image/') or (svg_source and not schema_png):
        print('V29_SKIPPED:'+json.dumps(row,ensure_ascii=False));continue
    try:
        raw=request(ii['thumburl'],'image/*')
        with Image.open(io.BytesIO(raw)) as opened:
            if svg_source and opened.format!='PNG':
                raise ValueError('Le schéma SVG doit être fourni sous forme de PNG par Wikimedia')
            im=ImageOps.exif_transpose(opened).convert('RGBA')
            white=Image.new('RGBA',im.size,(255,255,255,255))
            white.alpha_composite(im)
            if opened.format=='GIF':row['transformation']='Première image fixe du GIF, à contrôler visuellement'
            im=white.convert('RGB')
        size=(720,720) if x['fichier'].startswith('livret-') else (960,600)
        im.thumbnail(size,Image.Resampling.LANCZOS)
        bg=Image.new('RGB',size,'white' if x.get('type_souhaite')=='schema' else '#e8dfd1');bg.paste(im,((size[0]-im.width)//2,(size[1]-im.height)//2))
        dest=out/x['fichier'];bg.save(dest,'WEBP',quality=92,method=6)
        row.update(sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size)
        records.append(row);print('V29_DL:'+json.dumps(row,ensure_ascii=False),flush=True)
    except urllib.error.HTTPError as e:
        print('V29_DL_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After',''))+':'+x['fichier'],flush=True)
        if e.code in (429,503): break
    except Exception as e: print('V29_DL_FAIL:'+x['fichier']+':'+str(e),flush=True)
    time.sleep(12)
(out/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
for a in range(0,len(records),9):
    sheet=Image.new('RGB',(900,810),'white');d=ImageDraw.Draw(sheet)
    for k,r in enumerate(records[a:a+9]):
        x=k%3*300;y=k//3*270
        im=Image.open(out/r['fichier']);im.thumbnail((246,240))
        sheet.paste(im,(x+(300-im.width)//2,y))
        d.text((x+4,y+242),r['fichier'][:-5][:39],fill='black')
    sheet.save(out/f'sheet-{a//9}.jpg',quality=90)
print('V29_DL_COUNT:'+str(len(records)))
