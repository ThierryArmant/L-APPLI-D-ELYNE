#!/usr/bin/env python3
"""Download public non-cloning assets at exact revisions; check size and digest."""
from pathlib import Path
import hashlib, sys, urllib.request
root = Path(sys.argv[1]);root.mkdir(parents=True,exist_ok=True)
base='https://huggingface.co/kyutai/pocket-tts-without-voice-cloning/resolve/'
assets=[('model.safetensors','model.safetensors','1e08e6a23401048648a9fdcfde2f89348215c2a7',672178676,'f1d2ac7f063b54b08f8fef5a6c10cd38bc10c3768adaab8c56ab7f7d411ac6e4'),('tokenizer.json','tokenizer.json','8843db76457a91db32077edf8dfcd1c0e3e755fd',246403,'1b1771e8304a781fef547c86026ad2528cd9ba30'),('estelle.safetensors','embeddings/estelle.safetensors','a7056f505a4a8ca72d8b5fb1440071d6f1a35739',30285152,'67e6a77965ff80c91755f29319521069ee3f41e70753afd1a64d7a35b54f48af')]
for name, remote, rev, size, expected in assets:
    dest=root/name
    with urllib.request.urlopen(base+rev+'/languages/french_24l/'+remote, timeout=120) as src, dest.open('wb') as out:
        h=hashlib.sha256() if len(expected)==64 else hashlib.sha1(f'blob {size}\0'.encode())
        total=0
        while chunk:=src.read(1024*1024):
            out.write(chunk);h.update(chunk);total+=len(chunk)
    assert total==size and h.hexdigest()==expected,(name,total,h.hexdigest())
    print(name,total,h.hexdigest(),flush=True)
