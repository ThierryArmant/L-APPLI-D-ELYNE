#!/usr/bin/env python3
"""Propose des images libres pour validation humaine AVANT publication.
Usage : python3 outils/collecter-images-commons.py liste.json dossier-candidats
Liste : [{titre, fichier, wiki, type}]. wiki = titre exact d'un article Wikipédia FR.
Aucune modification de cartes/index.json ; seules les candidatures sont téléchargées.
"""
import argparse, concurrent.futures, html, io, json, re, time, hashlib, threading, email.utils
from urllib.error import HTTPError
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from PIL import Image, ImageOps

class Text(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]
    def handle_data(self, data): self.parts.append(data)
def plain(s):
    p=Text();p.feed(s or '');return ' '.join(' '.join(p.parts).split())
# Un processus, une cadence commune par hôte ; cache des réponses de métadonnées.
CACHE=Path(__file__).resolve().parents[1]/'photos'/'.cache-commons'
LOCK=threading.Lock(); NEXT={}; BLOCK={}
def attendre(host):
    while True:
        with LOCK:
            wait=max(NEXT.get(host,0),BLOCK.get(host,0))-time.monotonic()
            if wait<=0:
                NEXT[host]=time.monotonic()+1.5
                return
        time.sleep(min(wait,2))
def get(url, params=None, limit=30_000_000):
    cache=None
    if params:
        url += '?' + urlencode(params)
        CACHE.mkdir(parents=True,exist_ok=True)
        cache=CACHE/(hashlib.sha256(url.encode()).hexdigest()+'.json')
        if cache.exists():return cache.read_bytes()
    req=Request(url, headers={'User-Agent':'LiloAlbum/1.0 (educational offline album; attribution retained)'})
    host=urlsplit(url).netloc
    for i in range(3):
        attendre(host)
        try:
            with urlopen(req, timeout=30) as r:
                data=r.read(limit+1)
                if len(data)>limit: raise ValueError('fichier trop volumineux')
                if cache:
                    tmp=cache.with_suffix('.tmp');tmp.write_bytes(data);tmp.replace(cache)
                return data
        except HTTPError as e:
            if e.code in (429,503):
                raw=e.headers.get('Retry-After','')
                try: delay=max(10,int(raw))
                except ValueError:
                    try:delay=max(10,email.utils.parsedate_to_datetime(raw).timestamp()-time.time())
                    except Exception:delay=60*(i+1)
                with LOCK:BLOCK[host]=max(BLOCK.get(host,0),time.monotonic()+delay)
                print(f'{host}: HTTP {e.code}, pause {int(delay)} s (Retry-After)',flush=True)
                if i==2:raise
                continue
            if i==2 or e.code in (403,404):raise
            time.sleep(3)
        except Exception:
            if i==2:raise
            time.sleep(3)
def api(host, **params):
    return json.loads(get('https://'+host+'/w/api.php', {'format':'json','formatversion':2, **params}))
def groups(l,n):
    for i in range(0,len(l),n): yield l[i:i+n]
def norm(s): return s.replace('_',' ').strip()
def nocampaign(url):
    u=urlsplit(url)
    return urlunsplit((u.scheme,u.netloc,u.path,'',''))
def collect(plan, folder):
    folder.mkdir(parents=True,exist_ok=True)
    titles=list(dict.fromkeys(x['wiki'] for x in plan if not x.get('commons')))
    pages={}
    def wp(group):
        try:return group,api('fr.wikipedia.org',action='query',titles='|'.join(group),redirects=1,prop='pageimages|pageprops',piprop='name|original',pilicense='free')['query']
        except Exception as e: print('Wikipedia lot indisponible:',str(e),flush=True);return group,{'pages':[]}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        wp_results=list(pool.map(wp,groups(titles,25)))
    for group,q in wp_results:
        alias={norm(z['from']):norm(z['to']) for z in q.get('normalized',[])+q.get('redirects',[])}
        data={norm(z['title']):z for z in q['pages']}
        for t in group:
            k=norm(t)
            for _ in range(5):
                if k not in alias: break
                k=alias[k]
            p=data.get(k,{})
            if 'disambiguation' not in p.get('pageprops',{}) and p.get('pageimage'): pages[t]=p
    files=list(dict.fromkeys(['File:'+norm(p['pageimage']) for p in pages.values()]+['File:'+norm(x['commons'].removeprefix('File:')) for x in plan if x.get('commons')]))
    meta={}
    print('Pages exactes avec image :',len(pages),'; sources Commons :',len(files),flush=True)
    def cm(group):
        try:return api('commons.wikimedia.org',action='query',titles='|'.join(group),prop='imageinfo',
          iiprop='url|size|mime|extmetadata',iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|AttributionRequired|ObjectName|ImageDescription|Credit|Copyrighted',
          iiurlwidth=1280,iiextmetadatalanguage='fr',redirects=1)['query']
        except Exception as e: print('Commons lot indisponible :',str(e),flush=True);return {'pages':[]}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        cm_results=list(pool.map(cm,groups(files,15)))
    for q in cm_results:
        for p in q['pages']:
            if p.get('imageinfo'): meta[norm(p['title'])]=p['imageinfo'][0]
    def one(x):
        try:
            if x.get('commons'):
                f='File:'+norm(x['commons'].removeprefix('File:'));p={'title':x['wiki']}
            else:
                if x['wiki'] not in pages:raise ValueError('aucune image libre principale ou sujet ambigu')
                p=pages[x['wiki']];f='File:'+norm(p['pageimage'])
            if f not in meta:raise ValueError('fichier absent de Commons')
            v=meta[f];e=v['extmetadata']
            def em(k):return plain(e.get(k,{}).get('value',''))
            license=em('LicenseShortName');lurl=em('LicenseUrl');artist=em('Artist')
            # GFDL seul, fair use et licences non commerciales ne sont pas importés.
            if not (re.fullmatch(r'CC BY(?:-SA)? [1-4]\.\d(?: [a-z]{2}(?:-[a-z]{2})?)?',license,re.I) or re.match(r'^(?:CC0|Public domain|Domaine public|PDM)\b',license,re.I)):
                raise ValueError('licence non retenue : '+license)
            if re.match(r'^CC BY',license,re.I) and (not artist or not lurl):
                raise ValueError('attribution incomplète')
            if len(artist)>600: raise ValueError('auteur à vérifier')
            if v.get('mime') not in ('image/jpeg','image/png','image/webp'): raise ValueError('format non photographique à vérifier')
            # Une photo entière est préservée avec un fond sobre plutôt que de rogner un portrait.
            url=v.get('thumburl') or v['url']
            try: raw=get(nocampaign(url))
            except HTTPError as err:
                if err.code in (429,503) or url==v['url']:raise
                raw=get(nocampaign(v['url']))
            except Exception:
                if url==v['url']:raise
                raw=get(nocampaign(v['url']))
            img=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
            if min(img.size)<400: raise ValueError('résolution insuffisante')
            ratio=img.width/img.height
            if 1.4<=ratio<=1.85 and not x.get('entier'): output=ImageOps.fit(img,(1280,800),Image.Resampling.LANCZOS)
            else:
                img.thumbnail((1280,800),Image.Resampling.LANCZOS)
                output=Image.new('RGB',(1280,800),(32,36,47)); output.paste(img,((1280-img.width)//2,(800-img.height)//2))
            output.save(folder/x['fichier'],quality=76,method=4)
            src=v['descriptionurl']
            credit=' — '.join(s for s in (artist,license,lurl,'Wikimedia Commons : '+src,'Image redimensionnée, sans recadrage' if x.get('entier') else 'Image redimensionnée / recadrée') if s)
            return {**x,'article':p['title'],'source':src,'licence':license,'auteur':artist,'credit':credit,'nom_source':f,'description':em('ImageDescription')[:500], 'etat':'à contrôler'}
        except Exception as e: return {**x,'etat':'à rechercher','motif':str(e)}
    results=[]
    prior={}
    if (folder/'candidats.json').exists():
        prior={x['fichier']:x for x in json.load(open(folder/'candidats.json')) if x['etat']=='à contrôler' and (folder/x['fichier']).exists()}
    def resume(x):return prior.get(x['fichier']) or one(x)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
        for i,r in enumerate(ex.map(resume,plan),1):
            results.append(r)
            if i%10==0 or i==len(plan): print(f'{i}/{len(plan)} traitées ; {sum(z["etat"]=="à contrôler" for z in results)} candidates',flush=True)
            if i%10==0 or i==len(plan):
                tmp=folder/'candidats.tmp';tmp.write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8');tmp.replace(folder/'candidats.json')
    return results

if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('liste',type=Path);a.add_argument('dossier',type=Path);args=a.parse_args()
    collect(json.loads(args.liste.read_text('utf-8')),args.dossier)

