#!/usr/bin/env python3
"""V20: targeted modern game presentation, after language changes and latest Claude.
Purely presentation: no quiz logic, map data, hit tests, scoring or voices changed."""
from pathlib import Path
import argparse

def one(s,a,b):
    if s.count(a)!=1: raise ValueError(f'Anchor count {s.count(a)}: {a[:90]}')
    return s.replace(a,b,1)

def knowledge(s):
    # Enable scoped visual styling of existing modals, without changing classes used by wake logic.
    for cls in ['liloCartes','liloJeux liloGeo','liloJeux liloOutils','liloJeux liloProblemes','liloJeux']:
        a=f"dlg.className='{cls}';"
        b=a+"if(typeof liloGameDesign!=='undefined')liloGameDesign.theme(dlg,"+("{mat:'Géographie'}" if cls=='liloCartes' else "{mat:'Mathématiques'}" if cls!='liloJeux' else "{}")+");"
        # geometry has two different entrances.
        n=2 if cls=='liloJeux liloGeo' else 1
        if s.count(a)!=n: raise ValueError(f'Dialog class {cls} changed: {s.count(a)}')
        s=s.replace(a,b,n)
    # Main game catalogue: precise regional sections and professional photo cards.
    a="  const dessine=()=>{r.replaceChildren(...['',...L]"
    start=s.index(a,s.index('const liloJeux='))
    end=s.index('\n  dessine();b.append(t,r,g);d.append(b)}',start)
    original=s[start:end]
    if "k.dataset.jeu=j.id;q.append(k)" not in original or "COLLEGE.has(j.id)" not in original:raise ValueError('Main menu changed')
    new="""  if(typeof liloGameDesign!=='undefined'){b.className='lg-menu';t.className='lg-menu-head';r.className='lg-menu-filters'}
  const dessine=()=>{r.replaceChildren(...['',...L].map(m=>{const k=bt(m||'Tout',()=>{cur=m;dessine()},`min-height:44px;background:${cur===m?(MAT[m]||'#1d2145'):'#fff'};color:${cur===m?'#fff':'#1d2145'};font-size:16px`);k.setAttribute('aria-pressed',cur===m);return k}));g.replaceChildren();
   for(const m of L.filter(z=>!cur||z===cur)){const title=h('h3',`margin:16px 0 8px;font-size:22px;color:${MAT[m]}`,m);title.className='lg-subject-title';g.append(title);
    const list=tous.filter(z=>z.mat===m),groups=m==='Géographie'&&typeof liloGameDesign!=='undefined'?liloGameDesign.groups(list):[{name:'',items:list}];
    for(const group of groups){if(group.name){const sub=h('h4','',group.name);sub.className='lg-territory';g.append(sub)}
     const q=h('div','display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px');
     if(typeof liloGameDesign!=='undefined'){q.className='lg-grid';q.style.gridTemplateColumns='';for(const j of group.items)q.append(liloGameDesign.button(j,()=>ouvrir(j.id),COLLEGE.has(j.id)?'Collège':''))}
     else for(const j of group.items){const k=bt('',()=>ouvrir(j.id),`border-radius:18px;padding:10px;min-height:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;line-height:1.2;color:#fff;background:${MAT[m]}`);k.append(h('span','font-size:40px;line-height:1.1',j.ic),h('span','',j.titre));if(COLLEGE.has(j.id))k.append(h('span','font-size:13px','collège'));k.dataset.jeu=j.id;q.append(k)}g.append(q)}
   }};"""
    s=s[:start]+new+s[end:]
    # Main game frame and explicit contextual header. Keep the work area interactive.
    a="const d=boite(),c=MAT[j.mat],A={j,n:0,total:0,bon:0,sol:null,vif:c};"
    s=one(s,a,a+"if(typeof liloGameDesign!=='undefined')liloGameDesign.theme(d,j);")
    a="m.append(haut,A.zone,bas);d.append(m);"
    s=one(s,a,"haut.className='lg-header';A.zone.className='lg-workspace';bas.className='lg-footer';A.dit.className='lg-feedback';m.append(haut,A.zone,bas);d.append(m);if(typeof liloGameDesign!=='undefined')liloGameDesign.header(haut,j,score);")
    # Sort/pair cards: visual-only class additions.
    s=one(s,"b.setAttribute('role','button');b.tabIndex=0;b.append(h('div',`font-weight:800;font-size:${p.length<2?44:21}px", "b.className='lg-sort-box';b.setAttribute('role','button');b.tabIndex=0;b.append(h('div',`font-weight:800;font-size:${p.length<2?44:21}px")
    s=one(s,"c={b,t,k,ok:false};b.dataset.k=k;","c={b,t,k,ok:false};b.className='lg-pair';b.dataset.k=k;")
    # Modern word text: remove only redundant emoji prefix visually, not emoji-based answer cards.
    s=one(s,"const e=etiq(cur[0][0]==='<'?'':cur[0],A.vif);","const e=etiq(cur[0][0]==='<'?'':A.langue?propre(cur[0])||cur[0]:cur[0],A.vif);e.className='lg-card-word';")
    # Geography: no changing actual map bounds or coordinates. Add contextual region above map.
    a="haut.lastChild.setAttribute('aria-label','Fermer');"
    s=one(s,a,a+"haut.className='lg-header';if(typeof liloGameDesign!=='undefined')liloGameDesign.header(haut,{...j,mat:'Géographie'},score);")
    # Maths tools menu: swap emoji tile only, keep geometry actions.
    a="const k=btn('',()=>ouvrir(id),'border-radius:18px;padding:10px;min-height:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;line-height:1.2;color:#fff;background:#2f6bff');k.append(h('span','font-size:38px;line-height:1.1',OUT[id].ic),h('span','',OUT[id].n));"
    b="const k=typeof liloGameDesign!=='undefined'?liloGameDesign.button({id:'outil:'+id,titre:OUT[id].n,mat:'Mathématiques'},()=>ouvrir(id)):btn(OUT[id].n,()=>ouvrir(id));"
    s=one(s,a,b)
    # Problem-story frame: style header/feedback, leave story-specific backgrounds.
    a="c.append(haut,en,table,dit,bas);d.append(c);"
    s=one(s,a,"haut.className='lg-header';dit.className='lg-feedback';bas.className='lg-footer';c.append(haut,en,table,dit,bas);d.append(c);")
    return s

def page(s):
    a='<script src="stitch-knowledge.js?'
    return one(s,a,'<script src="lilo-game-design.js?v=1"></script>'+a)

def sw(s):
    return one(s,"const files=['index.html'","const files=['lilo-game-design.js','lilo-jeux-geo.webp','lilo-jeux-matieres.webp','lilo-jeux-themes.webp','index.html'")

def home(s):
    a='<span class="lh-icon" aria-hidden="true">\'+icon+\'</span>'
    b='<span class="lh-icon lg-home-art" aria-hidden="true" style="\'+(typeof liloGameDesign!==\'undefined\'?liloGameDesign.photoStyle({mat}):\'\')+\'"></span>'
    return one(s,a,b)

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('root',type=Path);p=parser.parse_args().root
    transforms={'stitch-knowledge.js':knowledge,'index.html':page,'college.html':page,'sw.js':sw,'lilo-home-v20.js':home}
    out={}
    for name,f in transforms.items():
        try: out[name]=f((p/name).read_text(encoding='utf-8'))
        except ValueError as e:raise SystemExit(f'{name}: {e}; no files changed')
    for name,s in out.items():(p/name).write_text(s,encoding='utf-8')
    print('Modern game catalogue and scoped game frames applied.')
if __name__=='__main__':main()
