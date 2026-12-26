/* Jeux de cartes : logique vérifiée sous Node, sans écran ni tablette. */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),env=vm.createContext({Intl});
vm.runInContext(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+'\nglobalThis.K=stitchKnowledge;globalThis.C=liloCartes;',env);
const {K,C}=env,long=L=>L.reduce((a,b)=>b.length>a.length?b:a);
const ou=z=>z.g==='point'?z.p:z.g==='zone'?z.z[0]:z.g==='ellipse'?z.e:z.g==='ligne'?long(z.L)[Math.floor(long(z.L).length/2)]:(z.c||C.centre(z.L));
const IDF=new Set(['75','77','78','91','92','93','94','95','60']); // départements minuscules : tolérance du doigt
const proches=new Set(['La Garonne/Le Tarn','Vienne/Bratislava','Bratislava/Vienne']);let n=0;
for(const j of C.jeux()){const L=j.cibles();assert.ok(L.length>=4,j.id);assert.equal(new Set(L.map(z=>z.n)).size,L.length,'noms en double : '+j.id);
 for(const z of L)for(const p of z.L||[])for(const [x,y] of p)assert.ok(Number.isFinite(x)&&Number.isFinite(y));
 if(j.id==='mo-capitales'||j.id==='fr-tracer')continue;
 for(const a of L){const [x,y]=ou(a);assert.equal(C.juge(j,a,x,y).ok,true,j.id+' : '+a.n+' refusé à sa place');n++;for(const b of L)if(b!==a&&!proches.has(a.n+'/'+b.n)&&!(IDF.has(a.id)&&IDF.has(b.id)&&j.id==='fr-departements'))assert.equal(C.juge(j,b,x,y).ok,false,j.id+' : '+b.n+' accepté sur '+a.n)}}
// Tout le parcours d'un fleuve est jouable, source et arrivée comprises.
for(const z of C.jeu('fr-tracer').cibles()){const J=C.jalons(z);assert.ok(J.length>=12,z.n);for(const q of z.cours)assert.ok(J.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<45),z.n+' : extrémité éloignée')}
// L'enfant demande un jeu ; la musique et les questions de cours gardent leur route.
const S=()=>K.createSession();
for(const [q,id] of [['je veux jouer aux capitales','eu-capitales'],['jeu des fleuves','fr-fleuves'],['place les régions de France','fr-regions'],['jouer aux capitales du monde','mo-capitales'],['je veux suivre la Loire avec mon doigt','fr-tracer'],['on joue à la géographie','menu:Géographie'],['place les océans','mo-oceans'],['jeu des départements','fr-departements']]){assert.equal(K.isRequest(q),true,q);assert.equal(S().answer(q,'CM2',1)?.jeu,id,q)}
for(const q of ['je veux jouer de la musique','joue Stromae','joue ma chanson','mets pause'])assert.equal(C.demande(q),null,q);
assert.match(S().answer('c’est quoi la capitale de l’Espagne','CM2',1).text,/Madrid/);
console.log('Cartes : '+C.jeux().length+' jeux, '+n+' emplacements vérifiés : OK');
