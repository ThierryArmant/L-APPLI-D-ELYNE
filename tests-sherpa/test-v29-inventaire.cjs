/* Audit global de l'album V29 : vérifie les clés réelles de l'interface et non le nombre de fichiers.
 * L'option --complet interdit toute livraison partielle. À lancer depuis le dépôt source. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const src=fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8');
const {K,A,D,L,V}=new Function(src+'\nreturn {K:stitchKnowledge,A:liloAlbum,D:liloDessins,L:liloLivret,V:liloVikidia}')();
const index=read('cartes/index.json'),reg=read('outils/controle-schemas-album.json'),key=f=>String(f).replace(/\.webp$/,'');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const photos=new Map,exact=new Map,comparisons=new Set,signatures=new Map;
for(const z of index.images){assert(!exact.has(z.fichier),z.fichier);exact.set(z.fichier,z);for(const f of [z.fichier,...(z.alias||[])]){assert(!photos.has(key(f)),f);photos.set(key(f),z)}}
for(const g of index.comparaisons){const k=key(g.fichier);assert(!photos.has(k)&&!comparisons.has(k),g.fichier);assert(g.elements.length>=2&&g.elements.length<=(g.genre==='races'?4:3),g.fichier);assert.equal(new Set(g.elements.map(e=>e.fichier)).size,g.elements.length,g.fichier);for(const e of g.elements){assert(exact.has(e.fichier)&&e.nom&&e.detail,e.fichier);assert(['photo','document','reconstitution'].includes(exact.get(e.fichier).type),e.fichier)}comparisons.add(k)}
for(const r of reg){assert(!signatures.has(r.signatureFiche),r.titre);signatures.set(r.signatureFiche,r)}
const isPhoto=k=>photos.has(k)||comparisons.has(k),cards=K.fiches(),school=cards.filter(c=>c.s!=='Allemand');assert.equal(school.length,1993);
const regByTitle=new Map(reg.map(r=>[r.theme+'|'+r.titre,r]));
const stale=[],missingSchool=[];
for(const c of school){if(isPhoto(A.slug(c.title)))continue;
 const old=regByTitle.get(c.s+'|'+c.title),r=signatures.get(hash(JSON.stringify(c)));
 if(!r||!D.draw(c)){missingSchool.push(c.title);if(old)stale.push(c.title);continue}
 assert.equal(r.titre,c.title);assert.equal(r.theme,c.s);
}
assert(V.charger(read('vikidia-fiches.json')));const allV=V.liste();assert.equal(allV.length,2835);
const missingV=allV.filter(c=>!isPhoto('v-'+A.slug(c.title))).map(c=>c.title);
const livres=[];for(const [theme,t] of Object.entries(L.themes())){let images=0,schemas=0;const missing=[];for(const v of t.V){const k=A.slug(v.a&&v.a[0]!=='~'?v.a:'livret-'+v.id+'-'+v.n);if(isPhoto(k))images++;else{if(v.a?.startsWith('~')&&D.draw(cards.find(c=>c.title===v.a.slice(1))))schemas++;missing.push(v.n)}}livres.push({theme,total:t.V.length,images,schemas,missing})}
const total=school.length+allV.length,done=total-missingSchool.length-missingV.length;
const report={total,done,school:school.length-missingSchool.length,vikidia:allV.length-missingV.length,missingSchool,stale,missingV,livres};
console.log(JSON.stringify(report,null,2));if(process.argv.includes('--complet')){assert.equal(done,4828,'Album incomplet');assert(livres.every(l=>l.images===l.total),'Photos des livrets incomplètes')}
