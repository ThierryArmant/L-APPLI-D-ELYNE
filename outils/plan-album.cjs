/* File de travail exhaustive de l'album : aucune attribution automatique d'image.
 * node outils/plan-album.cjs [racine] > plan-album.json
 * Le registre d'images reste la seule preuve d'intégration. Les orientations sont des
 * propositions à relire : un schéma techniquement disponible n'est pas "validé".
 */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=process.argv[2]||path.join(__dirname,'..'),lis=f=>fs.readFileSync(path.join(root,f),'utf8');
const inv=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'inventaire-album.cjs'),root],{encoding:'utf8',maxBuffer:20_000_000}));
const {K,D}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(lis).join('\n')+'\n;return {K:stitchKnowledge,D:liloDessins}')();
const originals=K.fiches(),articles=JSON.parse(lis('vikidia-fiches.json')).articles;
const viki=new Map(articles.map(a=>[a[0],a]));
const {createHash}=require('node:crypto'),hash=s=>createHash('sha256').update(s).digest('hex');
const revue=fs.existsSync(path.join(root,'outils/controle-schemas-album.json'))?JSON.parse(lis('outils/controle-schemas-album.json')):[];
const schemas=new Map(revue.map(r=>[r.signatureFiche,r]));
if(schemas.size!==revue.length)throw Error('Doublon dans le registre des schémas');
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').toLowerCase();
const skol=new Set(['Mathématiques','Français','Anglais','Espagnol','Allemand','Méthodes','EMI','EMC']);
const candidates=new Map(),history=new Map();
for(const f of fs.readdirSync(path.join(root,'outils/photos')).filter(f=>f.endsWith('.json')).sort()){
 let rows;try{rows=JSON.parse(lis('outils/photos/'+f))}catch{continue}
 if(!Array.isArray(rows))continue;
 for(const r of rows){
  if(!r.fichier)continue;
  if(r.wiki)candidates.set(r.fichier,r.wiki);
  if(r.etat)history.set(r.fichier,{fichierControle:f,etat:r.etat,motif:r.motif||''})
 }
}
function classer(c,o){
 const v=viki.get(c.titre),desc=norm(c.theme==='Vikidia'?v?.[1]:o?.rule).slice(0,320),title=norm(c.titre);
 if(c.etat==='image validée')return 'ressource documentaire intégrée';
 if(c.theme==='Vikidia'&&v?.[2])return 'relire les restrictions parentales avant toute proposition';
 if(c.theme==='Dinosaures et vie ancienne')return 'fossile, frise ou reconstitution signalée selon le sujet';
 if(skol.has(c.theme))return 'schéma ou exemple scolaire à contrôler';
 // Les concepts et œuvres de fiction n'appellent ni portrait inventé ni image protégée.
 if(/(?:personnage fictif|personnage imaginaire|lieu fictif|monde imaginaire|ville imaginaire|roman|serie televisee|dessin anime|jeu video|manga|film|bande dessinee)/.test(desc.slice(0,190)))return 'fiction ou œuvre : illustration libre pertinente à examiner, sinon schéma/texte';
 if(c.theme==='Géographie'||/\b(?:est|sont) (?:un|une|le|la|des) (?:ville|commune|pays|region|archipel|ile|fleuve|lac|chaine de montagnes|montagne|volcan|departement|province|chateau|monument|cathedrale|musee)\b/.test(desc))return 'photo de lieu réel ou carte documentaire';
 if(/\b(?:animal disparu|espece eteinte|espece disparue|s est eteint|a disparu|eteinte depuis|fossile)\b/.test(desc))return 'vérifier si espèce disparue : fossile ou reconstitution signalée';
 if(/\b(?:est|sont) (?:un|une|des) (?:espece|famille|genre|animal|mammifere|oiseau|reptile|poisson|insecte|plante|arbre|fleur|champignon)\b/.test(desc))return 'photo authentique du vivant';
 if(/\b(?:est|etait|fut) (?:un|une|le|la) (?:roi|reine|homme politique|femme politique|acteur|actrice|artiste|peintre|scientifique|ecrivain|ecrivaine|compositeur|musicien|philosophe|sportif|sportive|footballeur|personnalite|empereur|pape)\b/.test(desc)||/\b(?:ne|nee) (?:le|en|a)\b/.test(desc.slice(0,150)))return 'portrait photographique ou document historique authentique';
 if(['Sciences','SVT','Physique-chimie','Espace et astronomie','Technologie'].includes(c.theme))return 'document scientifique réel ou schéma explicatif à contrôler';
 if(c.theme==='Histoire')return 'archives, objets, lieux historiques ou frise à sélectionner';
 return 'orientation éditoriale manuelle (photo, document, schéma ou texte)';
}
const result=inv.cartes.map((c,i)=>{
 const o=i<originals.length?originals[i]:null;
 if(o&&(c.theme!==o.s||c.titre!==o.title))throw Error('Inventaire des sources désynchronisé : '+c.titre);
 const svg=o?D.draw(o):'',generique=svg.includes('cx="240" cy="104" r="86" fill="#fff" opacity=".22"');
 const r=o?schemas.get(hash(JSON.stringify(o))):null;
 const reviewed=c.etat!=='image validée'&&r&&r.decision==='schéma pédagogique validé'&&r.titre===c.titre&&r.theme===c.theme&&r.niveau===o.g&&r.signatureSchema===hash(svg)&&svg&&!generique;
 const action=reviewed?'schéma pédagogique validé':classer(c,o);
 return {...c,...(o?{niveau:o.g}:{}),action,...(reviewed?{controleSchema:r.note}:{}),visuelExistant:c.etat==='image validée'?'registre':reviewed?'schéma relu et validé':!o?'non évalué dans l’encyclopédie':!svg?'aucun dessin':generique?'pictogramme générique':'dessin disponible, non validé visuellement',...(candidates.has(c.fichier)?{recherchePreparee:candidates.get(c.fichier)}:{}),...(history.has(c.fichier)?{dernierControle:history.get(c.fichier)}:{})}
});
const counts={};for(const c of result)counts[c.action]=(counts[c.action]||0)+1;
if(result.length!==inv.total)throw Error('Inventaire incomplet');
const schemasValides=result.filter(c=>c.action==='schéma pédagogique validé').length,examines=inv.avecImage+schemasValides;
console.log(JSON.stringify({total:inv.total,avecImage:inv.avecImage,schemasValides,examines,aExaminer:inv.total-examines,orientations:counts,cartes:result},null,2))
