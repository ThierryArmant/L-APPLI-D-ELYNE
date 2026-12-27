const assert=require('node:assert/strict');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const run=n=>JSON.parse(execFileSync(process.execPath,[path.join(root,'outils',n),root],{encoding:'utf8',maxBuffer:20_000_000}));
const inv=run('inventaire-album.cjs'),plan=run('plan-album.cjs');
assert.equal(plan.total,inv.total);
assert.equal(plan.cartes.length,inv.cartes.length);
assert.equal(plan.avecImage,inv.avecImage);
assert.equal(plan.examines,inv.avecImage+plan.schemasValides);
assert.equal(plan.aExaminer,inv.total-plan.examines);
assert.equal(plan.schemasValides,plan.cartes.filter(c=>c.action==='schéma pédagogique validé').length);
assert(plan.schemasValides>=36);
assert.equal(Object.values(plan.orientations).reduce((a,b)=>a+b,0),inv.total);
for(let i=0;i<inv.cartes.length;i++){
 const a=inv.cartes[i],b=plan.cartes[i];
 assert.equal(b.titre,a.titre);
 assert.equal(b.fichier,a.fichier);
 assert.equal(b.etat,a.etat);
 assert(b.action&&b.visuelExistant);
 assert.equal(b.action==='ressource documentaire intégrée',a.etat==='image validée');
 if(b.action==='schéma pédagogique validé'){assert.equal(a.etat,'à examiner');assert(b.controleSchema);assert.equal(b.visuelExistant,'schéma relu et validé');}
}
console.log('Plan exhaustif : '+plan.total+' fiches ; '+plan.avecImage+' dotées d’une ressource ; '+plan.schemasValides+' schémas relus ; '+plan.aExaminer+' encore à examiner ; aucune validation automatique.');
