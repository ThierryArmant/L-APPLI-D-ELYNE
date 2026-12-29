const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=process.argv[2]||path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
let stored=new Map(),installed=0,loaded=false;
const env=vm.createContext({localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)},liloVikidia:{autoriser:()=>{},actif:()=>loaded,installer:async url=>{assert.equal(url,'vikidia-fiches.json');installed++;loaded=true;return true},couper:()=>{loaded=false}}});
vm.runInContext(read('lilo-v19.js')+'\nglobalThis.V=liloV19;',env);
(async()=>{assert.equal(await env.V.start(),true);assert.equal(installed,1);assert.equal(await env.V.start(),true);assert.equal(installed,1);stored.set('lilo.vikidia.enabled.v1','0');loaded=false;assert.equal(await env.V.start(),false);
for(const p of ['index.html','college.html']){const s=read(p);assert.match(s,/school\.reserve\|\|school\.calcul\|\|school\.precision\|\|school\.vikidia/);assert.match(s,/lilo-jeu-parole/);assert.match(s,/liloV19\.bind\(/);assert.match(s,/liloHomeV20\.worlds\(/);assert.match(read('lilo-home-v20.js'),/games\(route\)/);assert.match(s,/liloV19\.parents\(/);for(const m of s.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)){if(m[1].trim())new vm.Script(m[1]);}}
console.log('V19 : contrôle parental persistant, garde-fous, jeux et scripts : OK (structure, pas de test tablette).')})().catch(e=>{console.error(e);process.exitCode=1});

for(const q of ['Arrête le jeu','Quitte le jeu','Je veux sortir du jeu','Lilo, ferme la partie'])assert.equal(env.V.gameExit(q),true,q);assert.equal(env.V.gameExit('Explique comment quitter le jeu'),false);

