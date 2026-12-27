import json, hashlib, urllib.request, urllib.parse, subprocess, tempfile, pathlib, base64, time
entries=json.loads(pathlib.Path('outils/album-docs-scolaires-candidat.json').read_text())
for e in entries:
    try:
        name=e['commons']
        h=hashlib.md5(name.encode()).hexdigest()
        url='https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h[:2]+'/'+urllib.parse.quote(name)
        req=urllib.request.Request(url,headers={'User-Agent':'ElyneEducationalAlbum/1.0 (documentary public-domain sources; GitHub repository ThierryArmant/L-APPLI-D-ELYNE)'})
        with urllib.request.urlopen(req,timeout=25) as r:
            if not r.headers.get('Content-Type','').startswith('image/'): raise ValueError('not an image')
            data=r.read(15_000_001)
        if len(data)>15_000_000: raise ValueError('too large')
        with tempfile.TemporaryDirectory() as td:
            a=pathlib.Path(td)/'source.jpg'; b=pathlib.Path(td)/'image.webp'
            a.write_bytes(data)
            subprocess.run(['convert',str(a),'-auto-orient','-resize','1280x800>','-background','#202532','-gravity','center','-extent','1280x800','-strip','-quality','83',str(b)],check=True)
            out=b.read_bytes()
        print('ALBUMDOC_RECORD:'+json.dumps(dict(e,sha256=hashlib.sha256(out).hexdigest()),ensure_ascii=False),flush=True)
        s=base64.b64encode(out).decode()
        for i in range(0,len(s),2000): print('ALBUMDOC_DATA:'+e['fichier']+':'+s[i:i+2000],flush=True)
    except Exception as ex:
        print('ALBUMDOC_ERROR:'+e['fichier']+':'+str(ex),flush=True)
    time.sleep(2)
