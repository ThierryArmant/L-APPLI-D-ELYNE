/* Compile the public, fixed game vocabulary from the current assembly, never from a child's data. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
function catalog(root){
 const source=fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8');
 const start=source.indexOf('const liloJeux=(()=>{'),end=source.indexOf('\n})();',start);
 assert(start>=0&&end>start,'liloJeux introuvable');
 const block=source.slice(start,end+6),anchor='\n return {son:SON,lecon:';
 assert(block.includes(anchor),'Catalogue des jeux modifié : adapter l’extracteur');
 const env={};
 vm.runInNewContext(block.replace(anchor,'\n globalThis.catalogue={jeux:JEUX,intros:INTRO_LANG,propre};'+anchor),env,{timeout:5000});
 const {jeux,intros,propre}=env.catalogue,rows=new Map();
 function add(locale,text,slow=false){
  text=String(text).normalize('NFC').trim().replace(/\s+/gu,' ');
  if(!/[\p{L}\p{N}]/u.test(text))return;
  assert(text.length<=500,'Clip trop long');
  const key=JSON.stringify([locale,slow,text]);
  if(!rows.has(key))rows.set(key,{key,locale,slow,text});
 }
 const languages=jeux.filter(j=>['Anglais','Espagnol'].includes(j.mat));
 assert(languages.length>=8,'Jeux de langues manquants');
 for(const j of languages){
  const locale=j.mat==='Anglais'?'en-GB':'es-ES',d=j.d;
  const word=(t,slow=false)=>add(locale,propre(t),slow);
  assert(intros[j.id]?.length===2,'Consigne bilingue manquante : '+j.id);
  add('fr-FR',intros[j.id][0]);add(locale,intros[j.id][1]);
  if(j.m==='paires'){
   for(const [a,b] of d.l){
    word(a);word(b);word(propre(a)?a+', '+b+'.':b);
   }
  }else if(j.m==='tri'){
   for(const p of d.p)word(p);
   for(const [t,i] of d.l){word(t);word(t,true);word(d.p[i]+'. '+t+'.')}
  }else if(j.m==='ordre'){
   for(const ligne of d.l){
    const words=ligne.split('|')[0].split(' ');
    for(const wordText of words)word(wordText);
    const phrase=words.join(' ').replace(/ ([.,])/g,'$1').replace(/¿ /,'¿').replace(/ \?/g,'?');
    word(phrase);word(phrase,true);
   }
  }else throw Error('Nouveau jeu à couvrir : '+j.id);
 }
 add('fr-FR','Bravo !');add('fr-FR','Réessaie tranquillement.');
 return [...rows.values()].sort((a,b)=>a.key.localeCompare(b.key,'en'));
}
module.exports={catalog};
if(require.main===module)process.stdout.write(JSON.stringify(catalog(path.resolve(process.argv[2]||'.'))));
