/* Inventaire exhaustif et reproductible du registre d'images de Lilo.
 * node outils/inventaire-album.cjs [racine]
 * N'attribue aucune image automatiquement.
 */
const fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8');
const lists=['cards','savoirs'].map(n=>{
 const m=source.match(new RegExp('const '+n+'=(\\[[\\s\\S]*?\\]);'));
 if(!m)throw Error('Liste absente : '+n);
 return JSON.parse(m[1]);
});
const vk=JSON.parse(fs.readFileSync(path.join(root,'vikidia-fiches.json'),'utf8')).articles;
const slug=t=>String(t).toLowerCase().replace(/œ/g,'oe').replace(/’/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(?:le|la|les|l) /,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cards=lists.flat().map(c=>({titre:c.title,theme:c.s,fichier:slug(c.title)+'.webp'})).concat(vk.map(c=>({titre:c[0],theme:'Vikidia',fichier:'v-'+slug(c[0])+'.webp'})));
const p=path.join(root,'cartes','index.json');
const manifest=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{images:[]};
const idx=manifest.images||[];
const have=new Set(idx.flatMap(z=>[z.fichier,...(z.alias||[]).map(a=>a.endsWith('.webp')?a:a+'.webp')]));
const exact=new Map(idx.map(z=>[z.fichier,z]));
const validFile=f=>typeof f==='string'&&/^[a-z0-9-]+\.webp$/.test(f);
for(const g of manifest.comparaisons||[]){
 if(!validFile(g.fichier)||have.has(g.fichier)||!Array.isArray(g.elements)||g.elements.length<2||g.elements.length>3)continue;
 if(g.elements.some(e=>!validFile(e.fichier)||!exact.has(e.fichier)||!['photo','reconstitution','document'].includes(exact.get(e.fichier).type)||typeof e.nom!=='string'||!e.nom.trim()||typeof e.detail!=='string'||!e.detail.trim())||new Set(g.elements.map(e=>e.fichier)).size!==g.elements.length)continue;
 have.add(g.fichier);
}
const diagrammes=new Set(['Mathématiques','Français','Anglais','Espagnol','Allemand','Méthodes']);
for(const c of cards){
 c.etat=have.has(c.fichier)?'image validée':'à examiner';
 c.orientation=diagrammes.has(c.theme)?'schéma ou exemple pédagogique':'photo, archive, carte ou schéma selon le sujet';
 if(c.theme==='Dinosaures et vie ancienne')c.orientation='reconstitution pour les animaux disparus, photos de fossiles ou schéma pour les autres sujets';
 if(c.theme==='Vikidia')c.orientation='sélection éditoriale ; exclure les photos de sujet ambigu et dessins protégés';
}
const counts={};
for(const c of cards){const u=counts[c.theme]??={total:0,images:0};u.total++;if(c.etat==='image validée')u.images++}
console.log(JSON.stringify({total:cards.length,nomsDistincts:new Set(cards.map(c=>c.fichier)).size,avecImage:cards.filter(c=>c.etat==='image validée').length,parTheme:counts,cartes:cards},null,2));

