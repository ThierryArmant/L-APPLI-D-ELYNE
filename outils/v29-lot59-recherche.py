"""Recherche alternative de notices libres, sans télécharger les images.
Wikipedia FR pageimages (pilicense=free) -> Commons imageinfo.
Les résultats sont exclusivement des candidats à contrôler par un humain/agent.
Respecter les limites et interrompre les requêtes en cas de 429 ou 503.
"""
from pathlib import Path
import urllib.request, urllib.parse, urllib.error, json, time, html, re, sys
from collections import defaultdict

UA='MonCarnetElyneEducationalAlbum/1.1 (offline educational illustration metadata; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
BASE_WIKI='https://fr.wikipedia.org/w/api.php'
BASE_COMMONS='https://commons.wikimedia.org/w/api.php'
OUT=Path('vikidia-lot59-notices')
PAUSE=12

def norm(s):
    return s.replace('_',' ').strip()
def clean(s):
    return html.unescape(re.sub(r'<[^>]+>',' ',s or '')).strip()
def read_meta(ii,k):
    return clean(ii.get('extmetadata',{}).get(k,{}).get('value',''))
def query(base,params):
    params=dict(action='query',format='json',formatversion='2',maxlag=5,**params)
    req=urllib.request.Request(base+'?'+urllib.parse.urlencode(params),headers={'User-Agent':UA,'Accept':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=45) as r:
            data=json.load(r)
    except urllib.error.HTTPError as e:
        if e.code in (429,503):
            raise RuntimeError(f'Arrêt demandé par le serveur HTTP {e.code} (Retry-After : {e.headers.get("Retry-After","non indiqué")})') from e
        raise
    if 'error' in data:
        raise RuntimeError(f'Erreur API: {data["error"]}')
    time.sleep(PAUSE)
    return data.get('query',{})

def resolve_pages(batch,q):
    # Wikipedia fournit les clés normalisées et les redirections ; jamais de rapprochement flou.
    remap={norm(x['from']):norm(x['to']) for k in ('normalized','redirects') for x in q.get(k,[])}
    pages={norm(p['title']):p for p in q.get('pages',[])}
    rows=[]
    for title in batch:
        u=norm(title);seen=set()
        while u in remap and u not in seen:
            seen.add(u);u=remap[u]
        page=pages.get(u,{})
        row={'titre':title,'page_wikipedia':page.get('title'),'pageid':page.get('pageid'),'wikidata':page.get('pageprops',{}).get('wikibase_item')}
        if not page or page.get('missing') or page.get('invalid'):
            row['statut']='page_absente'
        elif 'disambiguation' in page.get('pageprops',{}):
            row['statut']='homonymie'
        elif not page.get('pageimage'):
            row['statut']='image_libre_non_trouvee'
        else:
            row.update(commons=page['pageimage'],statut='notice_commons_a_verifier')
        rows.append(row)
    return rows

def attach_info(rows,q):
    remap={norm(x['from']).removeprefix('File:'):norm(x['to']).removeprefix('File:') for k in ('normalized','redirects') for x in q.get(k,[])}
    pages={norm(p['title']).removeprefix('File:'):p for p in q.get('pages',[])}
    for row in rows:
        k=norm(row['commons']);seen=set()
        while k in remap and k not in seen:
            seen.add(k);k=remap[k]
        p=pages.get(k,{})
        ii=(p.get('imageinfo') or [{}])[0]
        if not ii:
            row['statut']='absent_commons_ou_local';continue
        row.update(commons=k,source=ii.get('descriptionurl'),mime=ii.get('mime'),width=ii.get('width'),height=ii.get('height'),auteur=read_meta(ii,'Artist'),licence=read_meta(ii,'LicenseShortName'),licence_url=read_meta(ii,'LicenseUrl'),description=read_meta(ii,'ImageDescription')[:1250],credit=read_meta(ii,'Credit')[:600])
        licence=row['licence']
        if not row['source'] or not (licence in ['Public domain','CC0'] or re.fullmatch(r'CC BY(?:-SA)? [0-9.]+',licence)):
            row['statut']='licence_a_reexaminer'
        elif row['mime'] not in ('image/jpeg','image/png','image/gif','image/webp','image/svg+xml'):
            row['statut']='format_a_reexaminer'
        elif not row['auteur'] and licence not in ('Public domain','CC0'):
            row['statut']='auteur_a_reexaminer'
        else:
            row['statut']='candidat_a_verifier'
        # Les cartes, logos, homonymes, collections et documents anciens ne sont jamais validés automatiquement.

def canon(s):
    return norm(s or '').casefold()

def acceptable(row, excluded):
    return row.get('statut')=='candidat_a_verifier' and bool(row.get('auteur')) and canon(row.get('commons')) not in excluded and (row.get('mime') in ('image/jpeg','image/png','image/webp','image/svg+xml'))

def search_commons(title, excluded):
    phrase=title.replace('"',' ').strip()
    if not phrase: return []
    q=query(BASE_COMMONS,{'generator':'search','gsrnamespace':6,'gsrlimit':6,'gsrsearch':'"'+phrase+'" filetype:bitmap','prop':'imageinfo','iiprop':'url|mime|size|extmetadata','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|ImageDescription|Credit'})
    rows=[{'titre':title,'commons':p['title'].removeprefix('File:'),'origine':'recherche Commons, vérifier sujet exact'} for p in q.get('pages',[]) if p.get('title','').startswith('File:')]
    attach_info(rows,q)
    return [r for r in rows if acceptable(r,excluded)][:3]

def main():
    tasks=json.loads(Path('outils/v29-lot59-recherche-titres.json').read_text())
    assert len({r['titre'] for r in tasks})==len(tasks)
    global_excluded={canon(t) for t in json.loads(Path('outils/v29-lot59-fichiers-exclus.json').read_text())}
    OUT.mkdir(exist_ok=True)
    titles=[r['titre'] for r in tasks]
    by_title={r['titre']:r for r in tasks}
    rows={t:{'titre':t,'candidats':[],'statut':'non_examine'} for t in titles}
    def save():
        (OUT/'notices.json').write_text(json.dumps(list(rows.values()),ensure_ascii=False,indent=2))
    def excluded(t):
        return global_excluded|{canon(by_title[t].get('exclure'))}
    try:
        # Page Wikipedia française, redirection exacte et filtre libre.
        for i in range(0,len(titles),25):
            batch=titles[i:i+25]
            q=query(BASE_WIKI,{'titles':'|'.join(batch),'redirects':1,'prop':'pageimages|pageprops','piprop':'name','pilicense':'free','ppprop':'wikibase_item|disambiguation'})
            found=resolve_pages(batch,q)
            checked=[r for r in found if r.get('commons') and canon(r['commons']) not in excluded(r['titre'])]
            if checked:
                files=list(dict.fromkeys(r['commons'] for r in checked))
                qq=query(BASE_COMMONS,{'titles':'|'.join('File:'+x for x in files),'redirects':1,'prop':'imageinfo','iiprop':'url|mime|size|extmetadata','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|ImageDescription|Credit'})
                attach_info(checked,qq)
            for r in found:
                t=r['titre']; rows[t]['statut']='recherche_commons_necessaire'
                if acceptable(r,excluded(t)):
                    rows[t]['candidats'].append(r)
                    rows[t]['statut']='candidat_a_verifier'
            save()
        for t in titles:
            if rows[t]['candidats']:continue
            alternatives=search_commons(t,excluded(t))
            rows[t]['candidats']=alternatives
            rows[t]['statut']='candidat_a_verifier' if alternatives else 'source_a_rechercher'
            save()
            print('NOTICE',t,rows[t]['statut'],len(alternatives),flush=True)
    finally:
        save()
        from collections import Counter
        report={'titres_total':len(titles),'statuts':dict(Counter(r['statut'] for r in rows.values())),'avertissement':'Notices seulement. Sujet exact, licence, auteur, fichier et pixels à contrôler avant intégration.'}
        (OUT/'bilan.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        print('BILAN',json.dumps(report,ensure_ascii=False),flush=True)

if __name__=='__main__':main()
