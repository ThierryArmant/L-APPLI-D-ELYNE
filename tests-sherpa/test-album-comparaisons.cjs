/* Contrôle des groupes documentaires, index local, rendu DOM simulé et repli packs.
   Le test navigateur réel est séparé (test-album-comparaisons-browser.cjs). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'cartes/index.json'),'utf8'));
const groups=manifest.comparaisons||[],idx=new Map(manifest.images.map(x=>[x.fichier,x])),keys=new Set(manifest.images.flatMap(x=>[x.fichier,...(x.alias||[])]));
assert(groups.length>=19);
for(const g of groups){
 assert.match(g.fichier,/^[a-z0-9-]+\.webp$/);assert(!keys.has(g.fichier),g.fichier);keys.add(g.fichier);
 assert(g.titre&&g.elements.length>=2&&g.elements.length<=(g.genre==='races'?4:3));
 assert.equal(new Set(g.elements.map(e=>e.fichier)).size,g.elements.length);
 for(const e of g.elements){assert(e.nom&&e.detail);assert(idx.has(e.fichier),e.fichier);const r=idx.get(e.fichier);assert(['photo','document','reconstitution'].includes(r.type));if(r.type!=='reconstitution')assert(r.credit&&r.source&&r.licence)}
}
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.style={};this.dataset={};this.children=[];this.attrs={};this.complete=true;this.naturalWidth=1280;}
 append(...items){items.forEach(el=>{el.parent=this;this.children.push(el)})}
 setAttribute(k,v){this.attrs[k]=v}
 replaceWith(el){if(this.parent){const i=this.parent.children.indexOf(this);this.parent.children.splice(i,1,el);el.parent=this.parent}}
 addEventListener(k,f){(this.events??={})[k]=f}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 showModal(){this.open=true}
 close(){this.open=false;this.events?.close?.()}
}
const document={createElement:t=>new Element(t),body:new Element('body')};
const requests=[];
const fetch=async p=>{requests.push(p);const f=path.join(root,p);if(!fs.existsSync(f))return {ok:false};return{ok:true,json:async()=>JSON.parse(fs.readFileSync(f,'utf8'))}};
const scripts=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'];
const {K,A}=new Function('document','fetch',scripts.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+'\n;return {K:stitchKnowledge,A:liloAlbum}') (document,fetch);
(async()=>{
 await A.charge();let pictures=0;const packImages=[];
 for(const g of groups){
  const c=g.fichier.startsWith('v-')?{title:g.titre,s:'Vikidia'}:K.fiches().find(x=>x.title===g.titre);assert(c,g.titre);
  for(const grand of [false,true]){
   const el=A.photo(c,grand);assert.equal(el.dataset.comparaison,'1');assert.equal(el.children.length,g.elements.length);assert.equal(el.attrs.role,'group');if(g.genre==='histoire'){assert(el.legende.includes('Documents historiques et photographies authentiques'));assert(!el.legende.includes('Les animaux ne sont pas représentés'));if(g.note)assert(el.legende.includes(g.note));}
   el.children.forEach((f,i)=>{
    const e=g.elements[i],im=f.children[0],z=idx.get(e.fichier);assert.equal(im.tagName,'IMG');assert.equal(im.src,'cartes/'+e.fichier);assert.equal(im.alt,e.nom);assert.equal(f.children[1].textContent,e.nom);assert(el.legende.includes(e.nom));
    assert.equal(f.children.length,grand?3:2);assert.equal(im.loading,grand?'eager':'lazy');
    if(grand){assert.equal(f.children[2].textContent,e.detail);assert.equal(im.attrs.role,'button');assert.equal(typeof im.onclick,'function');assert.equal(typeof im.onkeydown,'function');pictures++;if(z.pack)packImages.push([im,z])}
    else assert.equal(im.onclick,undefined);
   })
  }
 }
 for(const [im,z] of packImages){im.onerror();await new Promise(r=>setImmediate(r));assert(im.src.startsWith('data:image/webp;base64,UklGR'),z.fichier)}
 const a=A.photo(K.fiches().find(c=>c.title==='Le chameau et le dromadaire'),true);const im=a.children[0].children[0];im.onclick();assert.equal(document.body.children.at(-1).className,'liloPlein');assert.equal(document.body.children.at(-1).children[0].alt,'Chameau de Bactriane');document.body.children.at(-1).close();
 assert.equal(document.body.children.length,0);
 const b=A.photo(K.fiches().find(c=>c.title==='Le tricératops'),true);assert.equal(b.tagName,'IMG');assert.equal(b.dataset.type,'reconstitution');
 for(const [t,file] of [['Otarie de Californie','cmp-otarie-californie.webp'],['Mésange charbonnière','cmp-mesange-charbonniere.webp'],['Cigale grise','cmp-cigale-grise.webp'],['Souris (animal)','cmp-souris-grise.webp']])assert.equal(A.photo({title:t,s:'Vikidia'},true)?.src,'cartes/'+file);
 assert(requests.every(p=>/^cartes\/(index\.json|packs\/[a-z0-9-]+\.json)$/.test(p)));
 console.log(`DOM simulé : ${groups.length} comparaisons, ${pictures} images légendées, ${packImages.length} replis packs, zoom individuel et 4 alias Vikidia : OK.`);
})().catch(e=>{console.error(e);process.exitCode=1});
