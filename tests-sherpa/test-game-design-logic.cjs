/* Catalogue/territory and style wiring with a minimal DOM. No browser binary required. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),read=f=>fs.readFileSync(path.join(root,f),'utf8');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parent=null;this.style={cssText:'',setProperty(k,v){this[k]=v}};this.dataset={};this.handlers={};this.textContent='';this.className='';this.hidden=false;this.open=false;this.classList={add:c=>{this.className+=(this.className?' ':'')+c}}}
 get lastChild(){return this.children.at(-1)}get isConnected(){return this===doc.body||this===doc.head||!!this.parent?.isConnected}
 append(...nodes){for(const node of nodes){node.remove();node.parent=this;this.children.push(node)}}
 insertBefore(node,ref){node.remove();node.parent=this;const i=this.children.indexOf(ref);if(i<0)this.children.push(node);else this.children.splice(i,0,node)}
 replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes)}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 setAttribute(k,v){this[k]=v}addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}showModal(){this.open=true}close(){this.open=false;for(const fn of this.handlers.close||[])fn({})}
}
const walk=n=>[n,...n.children.flatMap(walk)],cls=(n,c)=>n.className.split(/\s+/).includes(c);
const doc={body:null,head:null,createElement:t=>new Element(t),getElementById:id=>walk(doc.head).find(n=>n.id===id),dispatchEvent:e=>false,addEventListener(){}};doc.head=new Element('head');doc.body=new Element('body');
const ctx=vm.createContext({document:doc,Intl,window:{addEventListener(){}},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}},setTimeout(){return 1},clearTimeout(){}});
vm.runInContext(['lilo-game-design.js','tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(read).join('\n')+'\nglobalThis.J=liloJeux;globalThis.C=liloCartes;globalThis.D=liloGameDesign;',ctx);
const D=ctx.D,J=ctx.J,C=ctx.C;assert(doc.getElementById('lilo-game-design-style'));
J.ouvrir('menu:Géographie');
let nodes=walk(doc.body);assert.deepEqual(nodes.filter(n=>cls(n,'lg-territory')).map(n=>n.textContent),['France','Europe','Monde']);
let tiles=nodes.filter(n=>cls(n,'lg-tile'));assert.equal(tiles.length,16);assert.equal(new Set(tiles.map(n=>n.dataset.jeu)).size,16);
assert(tiles.every(n=>n.children[0].style.cssText.includes('lilo-jeux-geo.webp')&&n.children[1].children[0].textContent));
assert.deepEqual(JSON.parse(JSON.stringify(D.groups(C.jeux()).map(x=>[x.name,x.items.length]))),[['France',8],['Europe',5],['Monde',3]]);
J.ouvrir('menu');nodes=walk(doc.body);tiles=nodes.filter(n=>cls(n,'lg-tile'));assert.equal(tiles.length,J.jeux().length+C.jeux().length+1);assert.equal(new Set(tiles.map(n=>n.dataset.jeu)).size,tiles.length);
for(const j of J.jeux()){const im=D.image(j);assert(im.i>=0&&im.i<16,j.id);assert(fs.existsSync(path.join(root,im.file)),j.id)}
const head=new Element('div'),score=new Element('div');head.append(score);D.header(head,{id:'eu-capitales',mat:'Géographie'},score);assert.equal(head.children.find(n=>cls(n,'lg-head-context')).children[0].textContent,'Europe');
const all=tiles.length;J.ouvrir('a-pronoms');nodes=walk(doc.body);assert.equal(nodes.filter(n=>cls(n,'lg-sort-box')).length,4);assert(nodes.some(n=>cls(n,'lg-header-art')));assert(nodes.some(n=>cls(n,'lg-card-word')));
let bytes=0;for(const f of fs.readdirSync(root).filter(f=>/^lilo-jeux-.*\.webp$/.test(f))){const data=fs.readFileSync(path.join(root,f));assert.equal(data.toString('ascii',8,12),'WEBP');bytes+=data.length}
assert(bytes<600000,'budget images');console.log(all+' catalog tiles, 16 geography tiles, 3 territories, correct game classes, '+bytes+' bytes local images : OK');
