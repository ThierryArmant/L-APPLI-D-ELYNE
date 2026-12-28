import hashlib, io, json, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageOps

root = Path("outils/v29-lot54-audit-lecture-seule")
rows = json.loads((root / "correction-alpha-entrees.json").read_text())
out = Path("lot54-correction-alpha"); out.mkdir(exist_ok=True)
report = []
ua = "MonCarnetElyneEducationalAlbum/1.0 (documentary offline educational illustrations; https://github.com/ThierryArmant/L-APPLI-D-ELYNE)"
for row in rows:
    entry = dict(row)
    try:
        u = urllib.parse.urlparse(row["thumb"])
        assert u.scheme == "https" and u.hostname in {"thumb.wikimedia.org","upload.wikimedia.org"} and u.path.endswith(".png")
        request = urllib.request.Request(row["thumb"], headers={"User-Agent":ua,"Accept":"image/png"})
        with urllib.request.urlopen(request, timeout=40) as response:
            raw = response.read(12*1024*1024+1)
        if len(raw) > 12*1024*1024: raise ValueError("PNG > 12 Mio")
        with Image.open(io.BytesIO(raw)) as opened:
            if opened.format != "PNG": raise ValueError("PNG attendu")
            rgba = ImageOps.exif_transpose(opened).convert("RGBA")
        alpha = rgba.getchannel("A")
        entry["alpha_extrema"] = list(alpha.getextrema())
        if alpha.getextrema()[0] == 255:
            raise ValueError("Aucune transparence à corriger ; image d'origine à réexaminer")
        entry["taille_source"] = list(rgba.size)
        rgba.thumbnail((960,600), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA",(960,600),"#ffffff")
        canvas.alpha_composite(rgba,((960-rgba.width)//2,(600-rgba.height)//2))
        dest = out / row["fichier"]
        canvas.convert("RGB").save(dest,"WEBP",quality=90,method=6)
        entry.update(statut="rendu_corrige_a_controler",sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size,dimensions=[960,600],modification="Composition du PNG transparent sur fond blanc puis conversion WebP ; aucune modification du contenu cartographique.")
    except urllib.error.HTTPError as e:
        entry.update(statut="echec",erreur=f"HTTP {e.code}")
        report.append(entry)
        if e.code in (403,429,503):
            break
        time.sleep(12)
        continue
    except Exception as e:
        entry.update(statut="echec",erreur=str(e))
    report.append(entry)
    print(row["fichier"],entry["statut"],flush=True)
    time.sleep(12)
(out/"records.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
print("Rendus corrigés à contrôler:",sum(x["statut"]=="rendu_corrige_a_controler" for x in report))
