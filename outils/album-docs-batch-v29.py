import json, time, urllib.request, urllib.parse, urllib.error, sys, re, html
from pathlib import Path
pairs=json.loads(Path('outils/album-docs-batch-v29.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (metadata for offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def query(host, params):
    params.update({'action':'query','format':'json','formatversion':'2','maxlag':'5'})
    req=urllib.request.Request('https://'+host+'/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':UA,'Accept':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=40) as r:
            v=json.load(r)
    except urllib.error.HTTPError as e:
        print('ALBUM_META_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After','')))
        sys.exit(0) if e.code==429 or e.code==503 else sys.exit(1)
    if 'error' in v:
        print('ALBUM_META_ERROR:'+json.dumps(v['error'],ensure_ascii=False));sys.exit(0)
    return v['query']
def clean(v):
    return html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
titles=list(dict.fromkeys(x[1] for x in pairs))
q=query('fr.wikipedia.org',{'prop':'pageimages','piprop':'name|thumbnail','pithumbsize':640,'pilimit':50,'pilicense':'free','redirects':1,'titles':'|'.join(titles)})
rename={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])}
pages={p['title']:p for p in q['pages']}
def resolve(t):
    for _ in range(5):
        if t not in rename: break
        t=rename[t]
    return t
imgs={p['pageimage'] for p in q['pages'] if p.get('pageimage')}
print('ALBUM_META_PAGES:'+str(len(q['pages']))+' images='+str(len(imgs)))
if not imgs:sys.exit(0)
time.sleep(12)
data=query('commons.wikimedia.org',{'prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':640,'iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|UsageTerms|ImageDescription|AttributionRequired','titles':'|'.join('File:'+x for x in sorted(imgs))})
files={p['title'].removeprefix('File:'):p['imageinfo'][0] for p in data['pages'] if p.get('imageinfo')}
for title,wp in pairs:
    p=pages.get(resolve(wp),{})
    filename=p.get('pageimage')
    ii=files.get(filename)
    if not ii:
        print('ALBUM_META_MISSING:'+json.dumps({'titre':title,'page':wp,'file':filename},ensure_ascii=False));continue
    md=ii.get('extmetadata',{})
    val=lambda k:clean(md.get(k,{}).get('value',''))
    obj={'titre':title,'page':p.get('title'),'commons':filename,'source':ii.get('descriptionurl'),'thumb':ii.get('thumburl'),'original':ii.get('url'),'mime':ii.get('mime'),'auteur':val('Artist'),'licence':val('LicenseShortName'),'licence_url':val('LicenseUrl'),'description':val('ImageDescription')[:450]}
    print('ALBUM_META_RECORD:'+json.dumps(obj,ensure_ascii=False))
