// Les photos de lieux ne doivent pas faire disparaître les cartes utiles.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),lis=f=>fs.readFileSync(path.join(root,f),'utf8');
const {K,D}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(lis).join('\n')+'\n;return {K:stitchKnowledge,D:liloDessins}')();
const capitals=K.fiches().filter(c=>c.s==='Géographie'&&/^Capitale d/.test(c.title));
assert.equal(capitals.length,81);
for(const c of capitals)assert(D.draw(c,true).includes('carte simplifiée'),c.title+' : carte géographique absente');
const un=K.fiches().find(c=>c.s==='Mathématiques');
assert(D.draw(un));assert.equal(D.draw(un,true),'');
console.log('Album géographie : 81 cartes de capitales conservées ; les autres dessins restent disponibles.');
