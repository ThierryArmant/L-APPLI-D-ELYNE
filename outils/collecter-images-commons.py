#!/usr/bin/env python3
"""Propose des images libres pour validation humaine AVANT publication.
Usage : python3 outils/collecter-images-commons.py liste.json dossier-candidats
Liste : [{titre, fichier, wiki, type}]. wiki = titre exact d'un article Wikipédia FR.
Aucune modification de cartes/index.json ; seules les candidatures sont téléchargées.
"""
import argparse, concurrent.futures, html, io, json, re, time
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
def get(url, params=None, limit=30_000_000):
    if params: url += '?' + urlencode(params)
    req=Request(url, headers={'User-Agent':'LiloAlbum/1.0 (educational offline album; attribution retained)'})
    for i in range(2):
        try:
            with urlopen(req, timeout=30) as r:
                data=r.read(limit+1)
                if len(data)>limit: raise ValueError('fichier trop volumineux')
                return data
        except Exception:
            if i: raise
            time.sleep(2)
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
    for group in groups(titles,25):
        q=api('fr.wikipedia.org',action='query',titles='|'.join(group),redirects=1,prop='pageimages|pageprops',piprop='name|original',pilicense='free')['query']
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
    for group in groups(files,15):
        q=api('commons.wikimedia.org',action='query',titles='|'.join(group),prop='imageinfo',
          iiprop='url|size|mime|extmetadata',iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|AttributionRequired|ObjectName|ImageDescription|Credit|Copyrighted',
          iiurlwidth=1280, iiextmetadatalanguage='fr',redirects=1)['query']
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
            except Exception:
                if url==v['url']: raise
                raw=get(nocampaign(v['url']))
            img=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
            if min(img.size)<400: raise ValueError('résolution insuffisante')
            ratio=img.width/img.height
            if 1.4<=ratio<=1.85: output=ImageOps.fit(img,(1280,800),Image.Resampling.LANCZOS)
            else:
                img.thumbnail((1280,800),Image.Resampling.LANCZOS)
                output=Image.new('RGB',(1280,800),(32,36,47)); output.paste(img,((1280-img.width)//2,(800-img.height)//2))
            output.save(folder/x['fichier'],quality=82,method=4)
            src=v['descriptionurl']
            credit=' — '.join(s for s in (artist,license,lurl,'Wikimedia Commons : '+src,'Image redimensionnée / recadrée') if s)
            return {**x,'article':p['title'],'source':src,'licence':license,'auteur':artist,'credit':credit,'description':em('ImageDescription')[:500], 'etat':'à contrôler'}
        except Exception as e: return {**x,'etat':'à rechercher','motif':str(e)}
    results=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        for i,r in enumerate(ex.map(one,plan),1):
            results.append(r)
            if i%10==0 or i==len(plan): print(f'{i}/{len(plan)} traitées ; {sum(z["etat"]=="à contrôler" for z in results)} candidates',flush=True)
            (folder/'candidats.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    return results

if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('liste',type=Path);a.add_argument('dossier',type=Path);args=a.parse_args()
    collect(json.loads(args.liste.read_text('utf-8')),args.dossier)

