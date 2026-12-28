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
OUT=Path('vikidia-alternative-notices')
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
    return data['query']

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

def main():
    titles=json.loads(Path('outils/v29-recherche-alternative-titres.json').read_text())
    assert len(set(titles))==len(titles)
    OUT.mkdir(exist_ok=True)
    rows=[]
    def save():
        (OUT/'notices.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    try:
        for i in range(0,len(titles),25):
            batch=titles[i:i+25]
            q=query(BASE_WIKI,{'titles':'|'.join(batch),'redirects':1,'prop':'pageimages|pageprops','piprop':'name','pilicense':'free','ppprop':'wikibase_item|disambiguation'})
            rows.extend(resolve_pages(batch,q));save()
            print('WIKIPEDIA',len(rows),flush=True)
        cand=defaultdict(list)
        for r in rows:
            if r.get('commons'):cand[r['commons']].append(r)
        files=list(cand)
        for i in range(0,len(files),20):
            files_batch=files[i:i+20]
            q=query(BASE_COMMONS,{'titles':'|'.join('File:'+x for x in files_batch),'redirects':1,'prop':'imageinfo','iiprop':'url|mime|size|extmetadata','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|ImageDescription|Credit'})
            attach_info([r for f in files_batch for r in cand[f]],q);save()
            print('COMMONS',min(i+20,len(files)),'/',len(files),flush=True)
    finally:
        save()
        from collections import Counter
        counts=Counter(r['statut'] for r in rows)
        report={'titres_total':len(titles),'titres_examines':len(rows),'statuts':dict(counts),'non_examines':[t for t in titles if t not in {r['titre'] for r in rows}],'avertissement':'Tous les résultats restent des candidats ; validation visuelle et licence requises.'}
        (OUT/'bilan.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        print('BILAN',json.dumps(report['statuts'],ensure_ascii=False),flush=True)

if __name__=='__main__':main()
