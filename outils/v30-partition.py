#!/usr/bin/env python3
"""V30: apply 4 strictly guarded UI-only replacements in the piano block.
Preserve the complete knowledge file and the Claude real-piano changes.
"""
from pathlib import Path
import sys
import json
PAIRS = json.loads(r"""
[
  [
    "function boite(){if(dlg){quitte();dlg.replaceChildren();return dlg}if(typeof liloJeux!=='undefined')liloJeux.fermer();const d=h('dialog',`position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#f1effa;color:${BLEU};font:600 18px ${F};overflow:hidden`);d.className='liloJeux liloPiano';d.setAttribute('aria-label','Atelier de piano');d.addEventListener('close',()=>{if(dlg===d){dlg=null;quitte();PS.repos()}d.remove()});document.body.append(d);d.showModal();dlg=d;return d}",
    "function boite(){if(dlg){quitte();dlg.replaceChildren();dlg.classList.remove('liloPianoPartie');return dlg}if(typeof liloJeux!=='undefined')liloJeux.fermer();const d=h('dialog',`position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#f1effa;color:${BLEU};font:600 18px ${F};overflow:hidden`);d.className='liloJeux liloPiano';d.setAttribute('aria-label','Atelier de piano');d.addEventListener('close',()=>{if(dlg===d){dlg=null;quitte();PS.repos()}d.remove()});document.body.append(d);d.showModal();dlg=d;return d}"
  ],
  [
    "const dessine=()=>{R=partition(P,{noms});v.innerHTML=R.svg;const seul=z=>main==='2'||(main==='d')===(z.main===0);R.V.forEach((z,k)=>{z.k=k;if(!seul(z))col(k,'#b4b9ca')});etapes=[...new Set(R.V.filter(seul).map(z=>z.t))].filter(t=>!pas||t>=pas[0]-1e-6&&t<pas[1]-1e-6).sort((a,b)=>a-b).map(t=>({t,N:R.V.filter(z=>z.t===t&&seul(z)),A:[]}));if(!etapes.length){pas=null;return dessine()}for(const z of R.V)if(!seul(z)&&(!pas||z.t>=pas[0]-1e-6&&z.t<pas[1]-1e-6)){const e=[...etapes].reverse().find(q=>q.t<=z.t)||etapes[0];e?.A.push(z)}};",
    "const dessine=()=>{R=partition(P,{noms});v.innerHTML=R.svg;const svg=v.querySelector('svg');svg.style.minHeight='220px';svg.style.maxHeight='420px';svg.style.maxWidth='none';const seul=z=>main==='2'||(main==='d')===(z.main===0);R.V.forEach((z,k)=>{z.k=k;if(!seul(z))col(k,'#b4b9ca')});etapes=[...new Set(R.V.filter(seul).map(z=>z.t))].filter(t=>!pas||t>=pas[0]-1e-6&&t<pas[1]-1e-6).sort((a,b)=>a-b).map(t=>({t,N:R.V.filter(z=>z.t===t&&seul(z)),A:[]}));if(!etapes.length){pas=null;return dessine()}for(const z of R.V)if(!seul(z)&&(!pas||z.t>=pas[0]-1e-6&&z.t<pas[1]-1e-6)){const e=[...etapes].reverse().find(q=>q.t<=z.t)||etapes[0];e?.A.push(z)}};"
  ],
  [
    "const dit=h('p','margin:0;font-size:19px;font-weight:800;text-align:center;min-height:26px'),v=h('div','flex:1;min-height:150px;max-height:400px;width:100%;overflow-x:auto;overflow-y:hidden;background:#fff;border-radius:16px'),L=h('div','display:flex;gap:7px;flex-wrap:wrap;justify-content:center');c.z.style.overflow='hidden';c.z.style.gap='7px';c.z.append(v,dit,L);",
    "// V30 : priorité visuelle à la partition. Le pied et les touches restent inchangés.\n   c.d.classList.add('liloPianoPartie');\n   const dit=h('p','flex:none;margin:0;font-size:17px;font-weight:800;text-align:center;line-height:1.2;min-height:23px'),v=h('div','flex:1 1 0;min-height:0;width:100%;overflow:auto;background:#fff;border-radius:12px;overscroll-behavior:contain'),rail=h('div','display:flex;flex:none;align-items:center;gap:8px;width:100%;overflow-x:auto;overflow-y:hidden;padding:0 3px 4px;box-sizing:border-box;white-space:nowrap;overscroll-behavior-x:contain'),L=h('div','display:flex;flex:none;gap:7px;align-items:center;flex-wrap:nowrap');\n   v.dataset.pianoScore='';v.setAttribute('role','region');v.setAttribute('aria-label','Partition agrandie, défilement horizontal et vertical');v.tabIndex=0;\n   rail.dataset.pianoCommandes='';rail.setAttribute('role','region');rail.setAttribute('aria-label','Commandes du piano, faire défiler pour les autres options');rail.tabIndex=0;rail.append(L);\n   c.z.style.overflow='hidden';c.z.style.gap='4px';c.z.style.padding='4px 8px';c.z.append(v,dit,rail);"
  ],
  [
    "const g=k=>v.querySelector(`[data-n=\"${k}\"]`),col=(k,q)=>{const e=g(k);if(e)e.style.color=q},cur=(x,doux=true)=>{v.querySelector('.cur')?.setAttribute('x',x-24);const f=v.scrollHeight?v.querySelector('svg').getBoundingClientRect().width/R.W:1,q=x*f-v.clientWidth*(o.dech?.12:.35);try{v.scrollTo({left:q,behavior:doux?'smooth':'auto'})}catch{v.scrollLeft=q}};",
    "let dernierX=null;const g=k=>v.querySelector(`[data-n=\"${k}\"]`),col=(k,q)=>{const e=g(k);if(e)e.style.color=q},cur=(x,doux=true)=>{dernierX=x;v.querySelector('.cur')?.setAttribute('x',x-24);const f=v.scrollHeight?v.querySelector('svg').getBoundingClientRect().width/R.W:1,q=x*f-v.clientWidth*(o.dech?.12:.35);try{v.scrollTo({left:q,behavior:doux?'smooth':'auto'})}catch{v.scrollLeft=q}};\n   // Recentrer la note courante après rotation : aucun appel à debut() ni à dessine().\n   if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(vivant(c)&&dernierX!==null&&R)cur(dernierX,false)});observer.observe(v);arret.push(()=>observer.disconnect())}"
  ]
]
""")
def transform(s):
    start=s.index('const liloPiano=(()=>{')
    end=s.index('/* Relances : « laquelle',start)
    piano=s[start:end]
    for old,new in PAIRS:
        if piano.count(new)==1:
            continue
        if piano.count(old)!=1:
            raise RuntimeError('V30 piano: unexpected source for '+old[:90])
        piano=piano.replace(old,new,1)
    if 'function vraiPiano()' not in piano or 'pianoScore' not in piano:
        raise RuntimeError('V30 piano: missing Claude or UI changes')
    return s[:start]+piano+s[end:]
if __name__=='__main__':
    p=Path(sys.argv[1] if len(sys.argv)>1 else 'stitch-knowledge.js')
    s=p.read_text(encoding='utf-8')
    n=transform(s)
    if transform(n)!=n:
        raise RuntimeError('V30 piano: patch not idempotent')
    if n!=s:p.write_text(n,encoding='utf-8')
    print('V30 piano: partition agrandie, commandes et micro Claude préservés')
