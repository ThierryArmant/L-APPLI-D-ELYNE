import base64,hashlib,io,json,pathlib,tarfile,urllib.request,urllib.parse,xml.etree.ElementTree as ET
from PIL import Image,ImageOps
out=pathlib.Path('outils/v29-lot98-inspection');out.mkdir(exist_ok=True)
ua='ElyneEducationalAlbum/29 (github.com/ThierryArmant/L-APPLI-D-ELYNE)'
def req(url,maximum):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':ua}),timeout=90) as f:
        assert urllib.parse.urlparse(f.geturl()).hostname in {'www.ncbi.nlm.nih.gov','ftp.ncbi.nlm.nih.gov','pmc.ncbi.nlm.nih.gov'}
        data=f.read(maximum+1)
        assert len(data)<=maximum
        return data
try:
    meta=req('https://www.ncbi.nlm.nih.gov/pmc/utils/oa/oa.fcgi?id=PMC12857553',1000000)
    root=ET.fromstring(meta);rec=root.find('.//record');assert rec is not None,meta
    assert rec.get('license')=='CC BY',rec.attrib
    href=next(l.get('href') for l in rec.findall('link') if l.get('format')=='tgz')
    assert urllib.parse.urlparse(href).hostname=='ftp.ncbi.nlm.nih.gov'
    href=href.replace('ftp://','https://',1)
    raw=req(href,80*1024*1024)
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as tar:
        f=next(m for m in tar.getmembers() if m.isfile() and pathlib.PurePosixPath(m.name).name=='peerj-14-20683-g003.jpg')
        assert f.size<=30*1024*1024
        pic=tar.extractfile(f).read()
        m=next(m for m in tar.getmembers() if m.isfile() and m.name.endswith('.nxml'))
        assert m.size<=10*1024*1024
        xml=tar.extractfile(m).read()
    doc=ET.fromstring(xml)
    lic=doc.find('.//license')
    assert lic is not None
    licence=ET.tostring(lic,encoding='unicode')
    assert 'creativecommons.org/licenses/by/4.0' in licence,licence
    fig=next(el for el in doc.findall('.//fig') if 'peerj-14-20683-g003' in ET.tostring(el,encoding='unicode'))
    caption=' '.join(''.join(fig.find('caption').itertext()).split())
    assert 'Carrión-Tacuri' in caption or 'Carrion-Tacuri' in caption,caption
    with Image.open(io.BytesIO(pic)) as im:
        im=ImageOps.exif_transpose(im).convert('RGB');dims=im.size
        assert min(dims)>=240 and max(dims)>=480
        im.thumbnail((1200,900),Image.Resampling.LANCZOS)
        buf=io.BytesIO();im.save(buf,'WEBP',quality=86,method=6);data=buf.getvalue()
    (out/'v-iguane-rose.webp.b64').write_text(base64.b64encode(data).decode())
    report={'titre':'Iguane rose','fichier':'v-iguane-rose.webp','statut':'candidat à vérifier visuellement, non intégré','source':'https://pmc.ncbi.nlm.nih.gov/articles/PMC12857553/','doi':'10.7717/peerj.20683/fig-3','auteur':'Jorge Carrión-Tacuri ; Carrión-Tacuri et al., PeerJ 2026','licence':'CC BY 4.0','licence_url':'https://creativecommons.org/licenses/by/4.0/','licence_notice':licence,'caption_originale':caption,'archive':href,'fichier_archive':f.name,'dimensions_original':dims,'dimensions':im.size,'sha256_original':hashlib.sha256(pic).hexdigest(),'sha256':hashlib.sha256(data).hexdigest()}
except Exception as e:
    report={'statut':'echec','erreur':repr(e)}
(out/'records.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(report)
