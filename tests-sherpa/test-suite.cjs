// « Dis-m’en plus » : chaque sujet a une carte, des parties complètes, et le dialogue les donne une par une.
const fs=require('fs'),path=require('path'),assert=require('assert'),R=path.join(__dirname,'..');
const S=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const {K,V,L}=new Function(S+';return {K:stitchKnowledge,V:liloVikidia,L:liloLongs}')();
V.charger(JSON.parse(fs.readFileSync(path.join(R,'vikidia-fiches.json'),'utf8')));V.autoriser(true);
const T=new Set([...K.fiches(),...V.liste()].map(c=>c.title));let parties=0;
for(const noms of L.noms()){
 assert(noms.some(n=>T.has(n)),'sans carte : '+noms[0]);
 const P=L.pour({title:noms[0]});assert(P.length>=3,'trop court : '+noms[0]);
 for(const [t,x] of P){assert(t&&x&&/[.!?…»]$/.test(x),'forme : '+noms[0]+' / '+t);parties++}
 const s=K.createSession(),r=s.answer("c'est quoi "+noms[0].replace(/^(Le |La |Les |L’)/,m=>m.toLowerCase()),'CM2','a');
 assert(r?.card,'pas de réponse : '+noms[0]);
 for(const [t,x] of P){const z=s.answer('dis-m’en plus','CM2','a');assert(z?.text.includes(x),noms[0]+' : '+t)}
 assert(/tout raconté/.test(s.answer('la suite','CM2','a').text));
}
for(const q of ['encore','plus','dis moi pourquoi le ciel est bleu','donne moi plus d exercices'])assert(!L.demande(q),q);
const s=K.createSession();assert(!s.accepts('dis-m’en plus','CM2','a')||!s.answer('dis-m’en plus','CM2','a')?.suite);
s.answer('parle moi du cheval','CM2','a');assert(s.accepts('dis-m’en plus','CM2','a'));assert(!s.answer('dis-m’en plus','CM2','b')?.suite,'les profils ne se mélangent pas');
console.log(L.taille()+' sujets, '+parties+' parties : OK');
