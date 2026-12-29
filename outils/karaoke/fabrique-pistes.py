# Fabrique des pistes de karaoké (MP3 + LRC mot à mot) à partir de mélodies du domaine public.
import struct,re,os,subprocess,numpy as np
SR=44100
b=open('/usr/share/sounds/sf2/TimGM6mb.sf2','rb').read()
def chunks(p,e):
    while p<e:
        i=b[p:p+4];n=struct.unpack('<I',b[p+4:p+8])[0];yield i,p+8,n;p+=8+n+(n&1)
C={}
for i,p,n in chunks(12,len(b)):
    if i==b'LIST':
        for j,q,m in chunks(p+4,p+n):C[j.decode()]=(q,m)
smp=np.frombuffer(b,'<i2',C['smpl'][1]//2,C['smpl'][0]).astype(np.float32)/32768
def rec(k,f):
    q,m=C[k];s=struct.calcsize(f);return [struct.unpack(f,b[q+i*s:q+i*s+s]) for i in range(m//s)]
phdr,pbag,pgen=rec('phdr','<20sHHHIII'),rec('pbag','<HH'),rec('pgen','<HH')
inst,ibag,igen=rec('inst','<20sH'),rec('ibag','<HH'),rec('igen','<HH')
shdr=rec('shdr','<20sIIIIIBbHH')
sg=lambda v:v-65536 if v>32767 else v
def zones(bag,gen,a,z,last):
    G={};out=[]
    for i in range(a,z):
        g=dict(gen[bag[i][0]:bag[i+1][0]])
        if last in g:out.append({**G,**g})
        elif i==a:G=g
    return out
def inr(g,o,v):
    if o not in g:return True
    return (g[o]&255)<=v<=(g[o]>>8)
cache={}
def note(bank,prog,key,vel,dur):
    k=(bank,prog,key,vel,round(dur,3))
    if k in cache:return cache[k]
    i=next(i for i,p in enumerate(phdr) if p[1]==prog and p[2]==bank)
    out=np.zeros(int((dur+1.2)*SR),np.float32)
    for pz in zones(pbag,pgen,phdr[i][3],phdr[i+1][3],41):
        if not(inr(pz,43,key) and inr(pz,44,vel)):continue
        n=pz[41]
        for z in zones(ibag,igen,inst[n][1],inst[n+1][1],53):
            if not(inr(z,43,key) and inr(z,44,vel)):continue
            h=shdr[z[53]];st=h[1]+sg(z.get(0,0))+32768*sg(z.get(4,0));en=h[2]+sg(z.get(1,0));l0=h[3]+sg(z.get(2,0));l1=h[4]+sg(z.get(3,0))
            root=z.get(58,h[6]);root=h[6] if root in(65535,255) else root
            cents=(key-root)*z.get(56,100)+sg(z.get(51,0))*100+sg(z.get(52,0))+h[7]+sg(pz.get(51,0))*100+sg(pz.get(52,0))
            pos=st+np.arange(len(out))*(h[5]/SR*2**(cents/1200))
            if z.get(54,0)&1 and l1>l0+8:
                w=pos>=l1;pos[w]=l0+(pos[w]-l0)%(l1-l0)
            ok=pos<en-1;pos=np.where(ok,pos,en-2);f=pos.astype(int);x=(smp[f]*(1-(pos-f))+smp[f+1]*(pos-f))*ok
            t=np.arange(len(out))/SR;tc=lambda o,d=-12000:2**(sg(z.get(o,d&65535))/1200)
            at,ho,de,re_=max(.002,tc(34)),tc(35),max(.01,tc(36)),min(.8,max(.06,tc(38)))
            su=min(100,z.get(37,0)/10+sg(pz.get(37,0))/10)
            db=np.where(t<at+ho,0,-np.minimum(su,(t-at-ho)/de*100));env=np.minimum(1,t/at)*10**(db/20)
            env*=np.where(t<dur,1,10**(-(t-dur)/re_*60/20))
            att=(z.get(48,0)+pz.get(48,0))/10*.4
            out+=(x*env*10**(-att/20)).astype(np.float32)
    out*=(vel/127)**1.6;cache[k]=out;return out
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):return 12*(int(s[-1])+1)+N[s[0]]+s.count('#')-s.count('b')
def lit(s):
    L=1;o=[]
    for t in s.split():
        m=re.match(r'([A-G][#b]?\d|r)(?:/([\d.]+))?',t);L=float(m[2]) if m[2] else L;o.append((None if m[1]=='r' else midi(m[1]),L))
    return o
rep=lambda s,n:' '.join([s]*n)
A='C4/1 C4 G4 G4 A4 A4 G4/2 F4/1 F4 E4 E4 D4 D4 C4/2'
cl='C4/1 C4 C4 D4 E4/2 D4 C4/1 E4 D4 D4 C4/4';cg='C3/4 C3/2 G2 C3/2 G2 C3/4'
S=[
dict(f='Au clair de la lune',bpm=92,m=4,d=f'{rep(cl,2)} D4/1 D4 D4 D4 A3/2 A3 D4/1 C4 B3 A3 G3/4 {cl}',g=f'{rep(cg,2)} G2/4 D3 D3 G2 {cg}',v=["""Au clair de la lu-ne,|Mon a-mi Pier-rot,|Prê-te=moi ta plu-me,|Pour é-crire un mot.|Ma chan-delle est mor-te,|Je n’ai plus de feu.|Ou-vre=moi ta por-te,|Pour l’a-mour de Dieu.""","""Au clair de la lu-ne,|Pier-rot ré-pon-dit :|Je n’ai pas de plu-me,|Je suis dans mon lit.|Va chez la voi-si-ne,|Je crois qu’elle y est,|Car dans sa cui-si-ne|On bat le bri-quet."""]),
dict(f='Frère Jacques',bpm=104,m=4,d=f"{rep('C4/1 D4 E4 C4',2)} {rep('E4/1 F4 G4/2',2)} {rep('G4/.5 A4 G4 F4 E4/1 C4',2)} {rep('C4/1 G3 C4/2',2)}",g=f"{rep('C3/4',6)} {rep('C3/1 G2 C3/2',2)}",v=["Frè-re Jac-ques,|Frè-re Jac-ques,|Dor-mez=vous ?|Dor-mez=vous ?|Son-nez les ma-ti-nes,|Son-nez les ma-ti-nes,|Ding, dang, dong,|Ding, dang, dong."]*3),
dict(f='Sur le pont d’Avignon (refrain)',bpm=108,m=4,d='C4/1 C4 C4/2 D4/1 D4 D4/2 E4/1 F4 G4 C4 B3 C4 D4 G3 C4/1 C4 C4/2 D4/1 D4 D4/2 E4/1 F4 G4 C4 D4 B3 C4/2',g='C3/4 G2 C3 G2 C3 G2 C3 G2/2 C3',v=["Sur le pont d’A-vi-gnon,|L’on y dan-se, l’on y dan-se,|Sur le pont d’A-vi-gnon,|L’on y dan-se tous en rond."]*3),
dict(f='Ah vous dirai-je maman',bpm=100,m=4,d=f"{A} {rep('G4/1 G4 F4 F4 E4 E4 D4/2',2)} {A}",g=f"C3/2 E3 F3 E3 D3 C3 G2 C3 {rep('E3/2 D3 C3 G2',2)} C3/2 E3 F3 E3 D3 C3 G2 C3",v=["Ah ! vous di-rai=je, ma-man,|Ce qui cau-se mon tour-ment ?|Pa-pa veut que je rai-sonne|Com-m’u-ne gran-de per-sonne.|Moi, je dis que les bon-bons|Va-lent mieux que la rai-son."]*2),
dict(f='Joyeux anniversaire',bpm=100,m=3,lev=1,d='G4/.75 G4/.25 A4/1 G4 C5 B4/2 G4/.75 G4/.25 A4/1 G4 D5 C5/2 G4/.75 G4/.25 G5/1 E5 C5 B4 A4 F5/.75 F5/.25 E5/1 C5 D5 C5/2',g='r/1 C3/3 G2 G2 C3 C3 F3 C3/2 G2/1 C3/2',v=["Joy-eux an-ni-ver-saire,|Joy-eux an-ni-ver-saire,|Joy-eux an-ni-ver-sai-re,|Joy-eux an-ni-ver-saire !"]*2),
]
ACC={0:(0,4,7),2:(0,3,7),4:(0,3,7),5:(0,4,7),7:(0,4,7),9:(0,3,7),11:(0,3,6)}
def ts(t):return '%02d:%05.2f'%(t//60,t%60)
def fait(s):
    d,g=lit(s['d']),lit(s['g']);td,tg=sum(x[1] for x in d),sum(x[1] for x in g);assert abs(td-tg)<1e-6,(s['f'],td,tg)
    B=60/s['bpm'];m=s['m'];lev=s.get('lev',0);intro=2*m-lev;pause=m if td%m==0 else 0
    total=(intro+lev+len(s['v'])*(td+pause)+m)*B+2;mx=np.zeros((int(total*SR),2),np.float32)
    def put(t,x,vol,pan=0):
        i=int(t*SR);x=x[:len(mx)-i];mx[i:i+len(x),0]+=x*vol*(1-max(0,pan));mx[i:i+len(x),1]+=x*vol*(1+min(0,pan))
    def accomp(t0,seq):
        t=t0
        for k,L in seq:
            if k is not None:
                put(t*B,note(0,32,k-12 if k>=43 else k,92,L*B*.95),.9)
                for j,q in enumerate(ACC[k%12]):
                    kk=60+(k%12+q)%12-(5 if (k%12+q)%12>7 else 0)*0
                    n=0.
                    while n<L-1e-6:put((t+n)*B+.008*j,note(0,25,kk,70 if n else 84,min(1,L-n)*B*.9),.42,.35);n+=1
                put(t*B,note(0,48,60+(k%12),50,L*B),.18,-.4);put(t*B,note(0,48,60+(k%12+7)%12,50,L*B),.18,-.4)
            t+=L
    def batterie(t0,n):
        for q in range(int(n)):
            z=q%m
            put((t0+q)*B,note(128,0,42,60 if z else 80,.1),.35,.2)
            if z==0:put((t0+q)*B,note(128,0,36,85,.2),.7)
            elif (m==4 and z==2) or m==3:put((t0+q)*B,note(128,0,37 if m==3 else 38,50,.2),.35)
    k0=[(48,m),(43,m-lev)] if lev==0 else [(48,m),(43,m-lev)]
    accomp(0,k0);batterie(0,intro)
    # décompte audible juste avant de chanter
    for q in range(m):put((intro-m+q)*B,note(128,0,76,90,.1),.5)
    lrc=[f"[ti:{s['f']}]","[ar:Chanson traditionnelle]","[by:Arrangement original, libre d’utilisation]"]
    t=float(intro)
    for v in s['v']:
        accomp(t,g);batterie(t+lev,td-lev)
        syl=[]
        for ln in v.split('|'):
            L=[]
            for w in ln.split(' '):
                if w in('!','?',':'):L[-1][0]+=' '+w;continue
                P=w.replace('=','=-').split('-')
                for i,p in enumerate(P):L.append([p.replace('=','-'),i==len(P)-1])
            syl.append(L)
        # traits d’union réels
        n=sum(len(L) for L in syl);assert n==len(d),(s['f'],n,len(d),v)
        i=0;tt=t
        for L in syl:
            row='';deb=tt
            for p,fin in L:
                k,D=d[i];i+=1
                if k:put(tt*B,note(0,73,k+12,88,D*B*.92),.30,-.15)
                row+=f'<{ts(tt*B)}>{p}'+(' ' if fin else '');tt+=D
            row=row.rstrip()
            lrc.append(f'[{ts(deb*B)}]{row}')
        t+=td
        if pause and v is not s['v'][-1]:accomp(t,[(48,pause)]);batterie(t,pause);t+=pause
    accomp(t,[(48,2)]);lrc.append(f'[{ts((t+1)*B)}]Bravo !')
    ir=np.zeros(int(.35*SR));r=np.random.default_rng(3);ir[1:]=r.standard_normal(len(ir)-1)*np.exp(-np.arange(len(ir)-1)/SR*14)*.012
    from scipy.signal import fftconvolve
    mx=np.stack([mx[:,c]+fftconvolve(mx[:,c],ir)[:len(mx)] for c in(0,1)],1);mx*=.8/np.abs(mx).max()
    e=int(1.2*SR);mx[-e:]*=np.linspace(1,0,e)[:,None]
    nom='Chanson traditionnelle - '+s['f'].replace('’',' ').replace(' (refrain)','');D='1_A_IMPORTER/Tous en famille/';os.makedirs(D,exist_ok=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','192k','-metadata','title='+s['f'],'-metadata','artist=Chanson traditionnelle',D+nom+'.mp3'],input=mx.astype('<f4').tobytes(),check=True)
    open(D+nom+'.lrc','w',encoding='utf-8').write('\n'.join(lrc)+'\n');print(nom,round(total,1),'s')
if __name__=='__main__':
    for s in S:fait(s)
