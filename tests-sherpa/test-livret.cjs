// Livrets d'images : vignettes complètes, noms de fichiers uniques, sujets reliés à une fiche.
const fs=require('fs'),path=require('path'),assert=require('assert'),R=path.join(__dirname,'..');
const S=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const {K,L}=new Function(S+';return {K:stitchKnowledge,L:liloLivret}')();const T=new Set(K.fiches().map(c=>c.title));let n=0;
for(const [id,t] of Object.entries(L.themes())){const N=new Set;for(const v of t.V){assert(v.t&&v.g&&/^[a-z0-9-]+$/.test(v.n)&&/[.!?]$/.test(v.x),id+' / '+v.t);assert(!N.has(v.n),'doublon '+v.n);N.add(v.n);n++}for(const s of t.sujets){assert(T.has(s),'fiche absente : '+s);assert.equal(L.pour({title:s}),id)}}
console.log(Object.keys(L.themes()).length+' livret(s), '+n+' vignettes : OK');
