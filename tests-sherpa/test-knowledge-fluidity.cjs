/* Differential validation: no ranking change is allowed. Builds only synthetic
   Vikidia fixtures; actual pedagogical cards come from the supplied two files. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const original=process.argv[3],optimized=process.argv[4];if(!original||!optimized)throw Error('Usage: node test-knowledge-fluidity.cjs ROOT ORIGINAL OPTIMIZED');
const deps=['tess-study.js','stitch-remediation.js','stitch-dialogue.js'].map(x=>fs.readFileSync(path.join(root,x),'utf8')).join('\n');
function init(file){
 const s=fs.readFileSync(file,'utf8');
 assert.equal(s.split('return {createMemory,').length,2,'knowledge export anchor');
 const vAnchor=s.includes('return {autoriser,permis:()=>permis,ADULTE,oral,')?'return {autoriser,permis:()=>permis,ADULTE,oral,':'return {ADULTE,oral,';
 assert.equal(s.split(vAnchor).length,2,'Vikidia export anchor');
 const code=s.replace('return {createMemory,','return {__test:{index,classe},createMemory,').replace(vAnchor,'return {__map:()=>Array.from(T||[]),'+vAnchor.slice(8));
 const env=vm.createContext({Intl});const start=performance.now();
 vm.runInContext(deps+'\n'+code+'\nglobalThis.K=stitchKnowledge;globalThis.V=liloVikidia;',env);
 return {K:env.K,V:env.V,initMs:performance.now()-start};
}
const old=init(original),fast=init(optimized),cases=[],seen=new Set();
function add(q,g='',s=''){
 if(!q||!String(q).trim())return;
 const k=JSON.stringify([q,g,s]);if(seen.has(k))return;seen.add(k);cases.push([q,g,s]);
}
for(const {c,phrases} of old.K.__test.index){
 const g=c.g.split(',')[0].replace(/^CM$/,'CM2');
 add(c.title,g,c.s);add('explique-moi '+c.title,g,'');
 for(const p of phrases)add(p.n,g,'');
 for(const [q] of c.qa||[])add(q,g,'');
}
for(const q of ['','la','a la','le et les','et le','je ne sais pas','qui est Louis quatorze','Louis 14','explique les planètes','laquille','Jupiter','c est quoi un aqueduc','cherche un mot inexistant xyzzy','quel temps fait il','quelle heure est il','combien font 2 fois 3','conjugue être au présent','je veux jouer aux capitales','mots avec accents œuf, Noël','plus que parfait'])for(const g of ['CM2','6e','3e',''])add(q,g);
const rank=(K,c)=>JSON.stringify(K.__test.classe(c[0],c[1],c[2],false).map(x=>[x.c.id,x.titre,x.score]));
const rankNew=(K,c)=>JSON.stringify(K.__test.classe(c[0],c[1],c[2],true).map(x=>[x.c.id,x.titre,x.score]));
for(const c of cases.slice(0,200)){rank(old.K,c);rank(fast.K,c)}
let oldMs=0,newMs=0;
for(let i=0;i<cases.length;i++){
 const c=cases[i];let a,b,start;
 // Interleave to reduce CPU/VM temperature and load bias.
 if(i%2===0){start=performance.now();a=rank(old.K,c);oldMs+=performance.now()-start;start=performance.now();b=rank(fast.K,c);newMs+=performance.now()-start}
 else{start=performance.now();b=rank(fast.K,c);newMs+=performance.now()-start;start=performance.now();a=rank(old.K,c);oldMs+=performance.now()-start}
 assert.equal(b,a,'ranking '+JSON.stringify(c));
 assert.equal(rankNew(fast.K,c),rankNew(old.K,c),'new-only ranking '+JSON.stringify(c));
}
const articles=[['Le Chien','A',''],['Chien','B','c'],['Les Chiens','C',''],['Chîen','D',''],['L’École','E',''],['École','F',''],['Des tableaux','G',''],['Du tableau','H','']];
for(let i=articles.length;i<38579;i++)articles.push([(i%3===0?'Le ':i%3===1?'Les ':'')+'Sujet synthétique '+i+(i%7===0?'s':''),'Texte fictif '+i,'']);
const source={relue:true,articles,redirections:{'le toutou':1,'chiens':0,'un sujet alternatif':22,'ecole':4},licence:'CC BY-SA 3.0'};
let start=performance.now();assert(old.V.charger(source));const oldLoad=performance.now()-start;start=performance.now();assert(fast.V.charger(source));const fastLoad=performance.now()-start;
assert.equal(JSON.stringify(fast.V.__map()),JSON.stringify(old.V.__map()),'every key and insertion priority must be identical');
assert.equal(typeof old.V.autoriser,typeof fast.V.autoriser);
const parentalGate=typeof fast.V.autoriser==='function';
if(parentalGate){
 for(const V of [old.V,fast.V]){
  assert.equal(V.permis(),true,'reviewed library enabled by default');
  assert(V.chercher('c’est quoi un chien'),'reviewed article accessible');
  V.autoriser(true);
  assert(V.chercher('c’est quoi un chien'),'positive lookup after explicit consent');
 }
}
for(const q of ['c’est quoi un chien','parle-moi du toutou','c’est quoi l’école','c’est quoi le sujet alternatif','parle moi des tableaux','c’est quoi le sujet synthétique 1000','c’est quoi une notion absente'])assert.equal(JSON.stringify(fast.V.chercher(q)),JSON.stringify(old.V.chercher(q)),q);
if(parentalGate)for(const V of [old.V,fast.V]){V.autoriser(false);assert.equal(V.chercher('c’est quoi un chien'),null,'revoked parental consent');}
old.V.couper();fast.V.couper();assert.equal(fast.V.actif(),false);assert.equal(fast.V.taille(),0);
console.log(JSON.stringify({cards:old.K.stats().cards,cases:cases.length,rankingComparisons:cases.length*2,oldMs:Math.round(oldMs),fastMs:Math.round(newMs),speedup:+(oldMs/newMs).toFixed(2),startupOldMs:Math.round(old.initMs),startupFastMs:Math.round(fast.initMs),parentalGateTested:parentalGate,syntheticVikidiaArticles:articles.length,oldLoadMs:Math.round(oldLoad),fastLoadMs:Math.round(fastLoad)}));
