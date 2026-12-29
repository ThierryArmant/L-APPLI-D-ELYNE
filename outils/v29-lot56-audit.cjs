const fs=require('node:fs'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8');
const {K,D,V,A}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(read).join('\n')+'\n;return {K:stitchKnowledge,D:liloDessins,V:liloVikidia,A:liloAlbum}')();
if(!V.charger(JSON.parse(read('vikidia-fiches.json'))))throw Error('Catalogue non charge');
const idx=JSON.parse(read('cartes/index.json')), exact=new Map(idx.images.map(z=>[z.fichier,z]));
const have=new Set(idx.images.flatMap(z=>[z.fichier,...(z.alias||[]).map(a=>a.endsWith('.webp')?a:a+'.webp')]));
for(const g of idx.comparaisons||[]){
 if(have.has(g.fichier)||!Array.isArray(g.elements)||g.elements.length<2||g.elements.length>(g.genre==='races'?4:3))continue;
 if(g.elements.some(e=>!exact.has(e.fichier)||!['photo','reconstitution','document'].includes(exact.get(e.fichier).type)||typeof e.nom!=='string'||!e.nom.trim()||typeof e.detail!=='string'||!e.detail.trim())||new Set(g.elements.map(e=>e.fichier)).size!==g.elements.length)continue;
 have.add(g.fichier);
}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const schemas=new Map(JSON.parse(read('outils/controle-schemas-album.json')).map(r=>[r.signatureFiche,r]));
// Périmètre officiel du lot 50 : hors Allemand (7 fiches).
const school=K.fiches().filter(c=>c.s!=='Allemand'), viki=V.liste();
const count=school.filter(c=>{if(have.has(A.slug(c.title)+'.webp'))return true;const r=schemas.get(hash(JSON.stringify(c)));if(!r||r.decision!=='schéma pédagogique validé'||r.titre!==c.title||r.theme!==c.s||r.niveau!==c.g)return false;const svg=D.draw(c);return svg&&!svg.includes('cx="240" cy="104" r="86" fill="#fff" opacity=".22"')&&r.signatureSchema===hash(svg)}).length;
const vCount=viki.filter(c=>have.has('v-'+A.slug(c.title)+'.webp')).length;
console.log(JSON.stringify({total:school.length+viki.length,examines:count+vCount,school:school.length,schoolValid:count,viki:viki.length,vikiValid:vCount}));
