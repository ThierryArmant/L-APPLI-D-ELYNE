import json,time,urllib.request,urllib.parse,urllib.error,sys,re,html
from pathlib import Path
entries=json.loads(Path('outils/album-vikidia-meta-candidats.json').read_text())
UA='MonCarnetElyneEducationalAlbum/1.0 (metadata for educational offline album; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def query(host,params):
    params.update({'action':'query','format':'json','formatversion':'2','maxlag':'5'})
    try:
        req=urllib.request.Request('https://'+host+'/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':UA,'Accept':'application/json'})
        with urllib.request.urlopen(req,timeout=45) as r: v=json.load(r)
    except urllib.error.HTTPError as e:
        print('VIK_META_HTTP:'+str(e.code)+':'+str(e.headers.get('Retry-After','')))
        sys.exit(0) if e.code in (429,503) else sys.exit(1)
    if 'error' in v:
        print('VIK_META_ERROR:'+json.dumps(v['error'],ensure_ascii=False));sys.exit(0)
    return v['query']
def clean(v): return html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
def norm(v): return v.replace('_',' ')
for start in range(0,len(entries),50):
    if start: time.sleep(20)
    batch=entries[start:start+50]
    q=query('fr.wikipedia.org',{'prop':'pageimages','piprop':'name|thumbnail','pithumbsize':640,'pilimit':50,'pilicense':'free','redirects':1,'titles':'|'.join(x['titre'] for x in batch)})
    rename={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])}
    pages={p['title']:p for p in q['pages']}
    def resolve(t):
        for _ in range(5):
            if t not in rename: break
            t=rename[t]
        return t
    imgs={norm(p['pageimage']) for p in q['pages'] if p.get('pageimage')}
    if not imgs: continue
    time.sleep(20)
    data=query('commons.wikimedia.org',{'prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':640,'iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|UsageTerms|ImageDescription|AttributionRequired','titles':'|'.join('File:'+x for x in sorted(imgs))})
    files={norm(p['title'].removeprefix('File:')):p['imageinfo'][0] for p in data['pages'] if p.get('imageinfo')}
    for e in batch:
        p=pages.get(resolve(e['titre']),{})
        fname=p.get('pageimage','')
        ii=files.get(norm(fname))
        if not ii:
            print('VIK_META_MISSING:'+json.dumps(e,ensure_ascii=False));continue
        md=ii.get('extmetadata',{})
        val=lambda k:clean(md.get(k,{}).get('value',''))
        obj=dict(e,page=p.get('title'),commons=fname,source=ii.get('descriptionurl'),thumb=ii.get('thumburl'),mime=ii.get('mime'),auteur=val('Artist'),licence=val('LicenseShortName'),licence_url=val('LicenseUrl'),description=val('ImageDescription')[:450])
        print('VIK_META_RECORD:'+json.dumps(obj,ensure_ascii=False))
