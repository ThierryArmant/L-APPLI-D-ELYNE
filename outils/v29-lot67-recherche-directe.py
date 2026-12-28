import json,time,urllib.request,urllib.parse,urllib.error,unicodedata,re,html
from pathlib import Path
src=json.loads(Path('outils/v29-lot67-file-recherche.json').read_text())
out=Path('outils/v29-lot67-resultats');out.mkdir(exist_ok=True)
def norm(s):return unicodedata.normalize('NFC',s.replace('_',' ').removeprefix('File:').removeprefix('Fichier:')).strip().casefold()
exclude={norm(s) for s in src['files_exclus']}
ua='MonCarnetElyneEducationalAlbum/1.0 (documentary offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(site,params):
    params={**params,'action':'query','format':'json','formatversion':'2','maxlag':'5'}
    u='https://'+site+'/w/api.php?'+urllib.parse.urlencode(params)
    with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':ua,'Accept':'application/json'}),timeout=45) as r: j=json.load(r)
    if 'error' in j:raise RuntimeError(j['error'])
    time.sleep(12)
    return j['query']
def clean(v):return html.unescape(re.sub(r'<[^>]+>',' ',v or '')).strip()
def tokens(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().casefold()
    return {x for x in re.findall('[a-z0-9]{3,}',s) if x not in {'des','les','une','dans','pour','the','and','jpg','png','jpeg','svg','gif','webp'}}
def allowed(name):
    x=norm(name)
    return x not in exclude and re.search(r'\.(jpg|jpeg|png|tif|tiff|webp)$',x) and not re.search(r'\b(logo|icon|pictogram|commons|wikimedia|wikidata|disambiguation|partitur|sheet music|partition|score|musical notation)\b',x)
rows=[];fail=[];meta={}
# Les sujets d'attentats seront traités par recherche manuelle de mémoriaux, pas par récupération générique.
tasks=[t for t in src['tasks'] if not re.search(r'attentat',t['titre'],re.I)]
for start in range(0,len(tasks),20):
    batch=tasks[start:start+20]
    try:
        j=req('fr.wikipedia.org',{'titles':'|'.join(t['titre'] for t in batch),'redirects':'1','prop':'pageimages|images|pageprops','piprop':'name','pilicense':'free','imlimit':'max','ppprop':'disambiguation'})
    except Exception as e:
        fail.append({'phase':'wikipedia','position':start,'erreur':str(e)});break
    pages={norm(p['title']):p for p in j.get('pages',[])}
    redirects={norm(x['from']):norm(x['to']) for x in j.get('normalized',[])+j.get('redirects',[])}
    for t in batch:
        key=norm(t['titre']);seen=set()
        while key in redirects and key not in seen:seen.add(key);key=redirects[key]
        p=pages.get(key,{})
        if p.get('missing') or not p or 'disambiguation' in p.get('pageprops',{}):
            rows.append({**t,'page':p.get('title'),'statut':'page absente ou homonymie','pistes':[]});continue
        lead=p.get('pageimage')
        names=list(dict.fromkeys(([lead] if lead else [])+[x['title'].split(':',1)[-1] for x in p.get('images',[])]))
        names=[x for x in names if allowed(x) and norm(x)!=norm(t.get('exclure',''))]
        score=lambda n:(100 if n==lead else 0)+8*len(tokens(t['titre'])&tokens(n))
        names=sorted(names,key=score,reverse=True)[:5]
        rows.append({**t,'page':p['title'],'statut':'pistes non valides','pistes':names})
    (out/'pages.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
# Résoudre les droits et crédits en lots, sans téléchargement d'images.
names=list(dict.fromkeys(n for r in rows for n in r['pistes']))
for start in range(0,len(names),35):
    try:
        j=req('commons.wikimedia.org',{'titles':'|'.join('File:'+n for n in names[start:start+35]),'redirects':'1','prop':'imageinfo','iiprop':'url|extmetadata|mime','iiextmetadatafilter':'Artist|LicenseShortName|LicenseUrl|ImageDescription|Credit|Attribution'})
    except Exception as e:
        fail.append({'phase':'commons','position':start,'erreur':str(e)});break
    for p in j.get('pages',[]):
        if not p.get('imageinfo'):continue
        ii=p['imageinfo'][0]
        val=lambda k:clean(ii.get('extmetadata',{}).get(k,{}).get('value',''))
        l=val('LicenseShortName');url=val('LicenseUrl');a=val('Artist')
        free=l in {'Public domain','CC0'} or (re.fullmatch(r'CC BY(?:-SA)? [0-9.]+(?: [a-z]{2})?',l) and urllib.parse.urlparse(url).hostname in {'creativecommons.org','www.creativecommons.org'})
        if not free or not a or not ii.get('descriptionurl'):continue
        meta[norm(p['title'])]={'commons':p['title'].removeprefix('File:'),'source':ii['descriptionurl'],'auteur':a,'licence':l,'licence_url':url,'description':val('ImageDescription')[:600],'credit_source':val('Credit')[:600],'attribution':val('Attribution')[:300]}
    for r in rows:r['notices']=[meta[norm(n)] for n in r['pistes'] if norm(n) in meta]
    (out/'notices.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
for r in rows:r.setdefault('notices',[])
(out/'notices.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
(out/'rapport.json').write_text(json.dumps({'file':len(src['tasks']),'pages_examinees':len(rows),'avec_notices':sum(bool(r['notices']) for r in rows),'notices':sum(len(r['notices']) for r in rows),'erreurs':fail,'statut':'candidats de notices uniquement, aucun ajout'},ensure_ascii=False,indent=2)+'\n')
print((out/'rapport.json').read_text())
