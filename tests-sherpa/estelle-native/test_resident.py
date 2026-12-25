#!/usr/bin/env python3
"""Synthetic text only. Verify streamed PCM, cancellation, resumption and latency."""
import json, struct, subprocess, sys, time, wave, select, os
from pathlib import Path
exe, assets, target = map(Path, sys.argv[1:]);target.mkdir(parents=True,exist_ok=True)
start=time.monotonic()
p=subprocess.Popen([str(exe.resolve()),str(assets.resolve())],stdin=subprocess.PIPE,stdout=subprocess.PIPE,bufsize=0)
def readn(n):
    data=bytearray(); end=time.monotonic()+120
    while len(data)<n:
        assert select.select([p.stdout],[],[],max(0,end-time.monotonic()))[0], 'frame timeout'
        d=os.read(p.stdout.fileno(),n-len(data));assert d,'unexpected EOF';data.extend(d)
    return bytes(data)
def frame():
    n,=struct.unpack('<I',readn(4));assert 9<=n<=10000,n
    raw=readn(n);return raw[0],struct.unpack_from('<Q',raw,1)[0],raw[9:]
def send(**command):
    p.stdin.write((json.dumps(command,ensure_ascii=False)+'\n').encode());p.stdin.flush()
def utter(id,text,cancel=False):
    t=time.monotonic();send(action='say',id=id,text=text);first=None;stop=None;audio=bytearray();extra=0
    while True:
        tag,actual,payload=frame();assert actual==id,(tag,actual,id)
        if tag==2:
            assert len(payload)>0 and len(payload)%2==0
            if first is None: first=time.monotonic();
            if stop is not None: extra+=1
            audio.extend(payload)
            if cancel and stop is None:
                stop=time.monotonic();send(action='stop',id=id)
        else:
            assert tag==(4 if cancel else 3),(tag,payload);break
    assert first is not None and len(audio)>=960
    elapsed=time.monotonic()-t;duration=len(audio)/48000
    if not cancel:
        with wave.open(str(target/f'case-{id}.wav'),'wb') as w: w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes(audio)
    return {'id':id,'first_ms':round((first-t)*1000,1),'audio_s':duration,'wall_s':round(elapsed,3),'rtf':round(elapsed/duration,3),'stop_ms':round((time.monotonic()-stop)*1000,1) if stop else None,'extra_chunks_after_stop':extra}
try:
    assert frame()==(1,0,struct.pack('<I',24000));loaded=time.monotonic()-start
    cases=[utter(1,"Salut ! Tu prends huit billes, puis tu en ajoutes quatre. Combien en as-tu maintenant ? Ce matin, les enfants ont préparé une tarte aux pommes. Ils vont prendre le train pour Marseille. Très bien, on continue ensemble."),utter(2,"Imagine une pizza coupée en quatre parts égales. On va réfléchir ensemble à chaque étape de ce problème. Ensuite, tu répondras toute seule.",True),utter(3,"Très bien ! Essaie maintenant : moins trois, deux virgule cinq, x au carré, cinq x plus trois.")]
    status=Path(f'/proc/{p.pid}/status').read_text();peak=next(x for x in status.splitlines() if x.startswith('VmHWM:'))
    send(action='quit');p.stdin.close();assert p.wait(timeout=30)==0
    metrics={'engine':'Pocket TTS native 4.0.1 FP32 Estelle french_24l','load_s':round(loaded,3),'process_peak':peak,'cases':cases};(target/'metrics.json').write_text(json.dumps(metrics,indent=2));print(json.dumps(metrics,indent=2))
finally:
    if p.poll() is None: p.kill();p.wait()
