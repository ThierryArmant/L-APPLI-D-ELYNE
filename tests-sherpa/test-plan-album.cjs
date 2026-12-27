const assert=require('node:assert/strict');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const run=n=>JSON.parse(execFileSync(process.execPath,[path.join(root,'outils',n),root],{encoding:'utf8',maxBuffer:20_000_000}));
const inv=run('inventaire-album.cjs'),plan=run('plan-album.cjs');
assert.equal(plan.total,inv.total);
assert.equal(plan.cartes.length,inv.cartes.length);
assert.equal(plan.avecImage,inv.avecImage);
assert.equal(plan.aExaminer,inv.total-inv.avecImage);
assert.equal(Object.values(plan.orientations).reduce((a,b)=>a+b,0),inv.total);
for(let i=0;i<inv.cartes.length;i++){
 const a=inv.cartes[i],b=plan.cartes[i];
 assert.equal(b.titre,a.titre);
 assert.equal(b.fichier,a.fichier);
 assert.equal(b.etat,a.etat);
 assert(b.action&&b.visuelExistant);
 assert.equal(b.action==='ressource documentaire intégrée',a.etat==='image validée');
}
console.log('Plan exhaustif : '+plan.total+' fiches ; '+plan.avecImage+' dotées d’une ressource ; '+plan.aExaminer+' encore à examiner ; aucune validation automatique.');
