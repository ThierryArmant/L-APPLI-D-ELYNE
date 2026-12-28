const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const {K,A}=new Function(fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8')+'\nreturn {K:stitchKnowledge,A:liloAlbum}')();
const ix=read('cartes/index.json'),c=K.fiches().find(x=>x.title==='Martin Luther King et Rosa Parks'),p=ix.comparaisons.find(x=>x.fichier===A.slug(c.title)+'.webp');
assert(p);assert.equal(p.elements.length,2);for(const d of p.elements){const a=ix.images.find(x=>x.fichier===d.fichier);assert(a&&a.source&&a.licence&&a.credit,d.fichier)}console.log('Deux portraits historiques reliés et crédités.');
