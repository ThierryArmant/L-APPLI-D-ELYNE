import json,time,urllib.request,urllib.parse,urllib.error,sys,re,html
from pathlib import Path
items=json.loads(Path('outils/livret-egypte-candidats-v29.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (metadata for offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def query(host,params):
    params.update(action='query',format='json',formatversion='2',maxlag='5')
    req=urllib.request.Request('https://'+host+'/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':UA,'Accept':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=40) as r: v=json.load(r)
    except urllib.error.HTTPError as e:
        print('EGYPTE_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After','')))
        sys.exit(0) if e.code in (429,503) else sys.exit(1)
    if 'error' in v:
        print('EGYPTE_ERROR:'+json.dumps(v['error'],ensure_ascii=False));sys.exit(0)
    return v['query']
norm=lambda x:x.replace('_',' ')
clean=lambda v:html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
data=query('fr.wikipedia.org',{'prop':'pageimages','piprop':'name|thumbnail','pithumbsize':640,'pilicense':'free','pilimit':50,'redirects':1,'titles':'|'.join(x['page'] for x in items if not x['fichier_commons'])})
redirects={x['from']:x['to'] for x in data.get('normalized',[])+data.get('redirects',[])}
pg={p['title']:p for p in data['pages']}
for x in items:
    name=x['page']
    for _ in range(5): name=redirects.get(name,name)
    x['candidate']=x['fichier_commons'] or pg.get(name,{}).get('pageimage')
time.sleep(15)
names={norm(x['candidate']) for x in items if x['candidate']}
data=query('commons.wikimedia.org',{'prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':640,'iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|UsageTerms|ImageDescription|AttributionRequired','titles':'|'.join('File:'+x for x in sorted(names))})
files={norm(p['title'].removeprefix('File:')):p['imageinfo'][0] for p in data['pages'] if p.get('imageinfo')}
for x in items:
    ii=files.get(norm(x['candidate'] or ''),{})
    val=lambda k:clean(ii.get('extmetadata',{}).get(k,{}).get('value',''))
    obj={**x,'source':ii.get('descriptionurl'),'thumb':ii.get('thumburl'),'mime':ii.get('mime'),'auteur':val('Artist'),'licence':val('LicenseShortName'),'licence_url':val('LicenseUrl'),'description':val('ImageDescription')[:600]}
    print('EGYPTE_RECORD:'+json.dumps(obj,ensure_ascii=False))
