// Livrets d'images : vignettes complètes, noms de fichiers uniques, sujets reliés à une fiche.
const fs=require('fs'),path=require('path'),assert=require('assert'),R=path.join(__dirname,'..');
const S=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const {K,L}=new Function(S+';return {K:stitchKnowledge,L:liloLivret}')();const T=new Set(K.fiches().map(c=>c.title));let n=0;
for(const [id,t] of Object.entries(L.themes())){const N=new Set;for(const v of t.V){assert(v.t&&v.g&&/^[a-z0-9-]+$/.test(v.n)&&/[.!?]$/.test(v.x),id+' / '+v.t);assert(!N.has(v.n),'doublon '+v.n);N.add(v.n);n++}for(const v of t.V)assert(L.indice(v).replace(/[^a-zà-ÿ]/gi,'').length>=18,'indice trop court : '+v.t);assert(t.V.length>=10,'trop peu de vignettes pour le quiz');for(const s of t.sujets){assert(T.has(s),'fiche absente : '+s);assert.equal(L.pour({title:s}),id)}}
for(const [q,r] of [['ouvre le livret des Gaulois','gaulois'],['montre moi le livret sur les volcans','volcans'],['le livret de Rome','rome'],['les livrets',''],['mon livre de piano',null],['parle moi des Gaulois',null]])assert.strictEqual(L.demande(q),r,q);
{const I=new Set;try{for(const z of JSON.parse(fs.readFileSync(path.join(R,'cartes/index.json'),'utf8')).images)for(const f of [z.fichier,...(z.alias||[])])I.add(f)}catch{}
 let p=0;for(const t of Object.values(L.themes()))for(const v of t.V)if(v.a){if(v.a[0]==='~')assert(T.has(v.a.slice(1)),'schéma absent : '+v.a);else if(I.size){assert(I.has(v.a+'.webp'),'photo absente : '+v.a);p++}}console.log(p+' photos reliées')}
console.log(Object.keys(L.themes()).length+' livret(s), '+n+' vignettes : OK');
