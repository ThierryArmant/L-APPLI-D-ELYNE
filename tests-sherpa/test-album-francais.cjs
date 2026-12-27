const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const {K,D}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(x=>fs.readFileSync(path.join(root,x),'utf8')).join('\n')+'\n;return {K:stitchKnowledge,D:liloDessins}')();
const irregular={
'être':['suis es est sommes êtes sont','étais étais était étions étiez étaient','serai seras sera serons serez seront','fus fus fut fûmes fûtes furent','été'],
'avoir':['ai as a avons avez ont','avais avais avait avions aviez avaient','aurai auras aura aurons aurez auront','eus eus eut eûmes eûtes eurent','eu'],
'aller':['vais vas va allons allez vont','allais allais allait allions alliez allaient','irai iras ira irons irez iront','allai allas alla allâmes allâtes allèrent','allé'],
'faire':['fais fais fait faisons faites font','faisais faisais faisait faisions faisiez faisaient','ferai feras fera ferons ferez feront','fis fis fit fîmes fîtes firent','fait'],
'dire':['dis dis dit disons dites disent','disais disais disait disions disiez disaient','dirai diras dira dirons direz diront','dis dis dit dîmes dîtes dirent','dit'],
'voir':['vois vois voit voyons voyez voient','voyais voyais voyait voyions voyiez voyaient','verrai verras verra verrons verrez verront','vis vis vit vîmes vîtes virent','vu'],
'prendre':['prends prends prend prenons prenez prennent','prenais prenais prenait prenions preniez prenaient','prendrai prendras prendra prendrons prendrez prendront','pris pris prit prîmes prîtes prirent','pris'],
'venir':['viens viens vient venons venez viennent','venais venais venait venions veniez venaient','viendrai viendras viendra viendrons viendrez viendront','vins vins vint vînmes vîntes vinrent','venu'],
'pouvoir':['peux peux peut pouvons pouvez peuvent','pouvais pouvais pouvait pouvions pouviez pouvaient','pourrai pourras pourra pourrons pourrez pourront','pus pus put pûmes pûtes purent','pu'],
'vouloir':['veux veux veut voulons voulez veulent','voulais voulais voulait voulions vouliez voulaient','voudrai voudras voudra voudrons voudrez voudront','voulus voulus voulut voulûmes voulûtes voulurent','voulu'],
'partir':['pars pars part partons partez partent','partais partais partait partions partiez partaient','partirai partiras partira partirons partirez partiront','partis partis partit partîmes partîtes partirent','parti'],
'lire':['lis lis lit lisons lisez lisent','lisais lisais lisait lisions lisiez lisaient','lirai liras lira lirons lirez liront','lus lus lut lûmes lûtes lurent','lu'],
'écrire':['écris écris écrit écrivons écrivez écrivent','écrivais écrivais écrivait écrivions écriviez écrivaient','écrirai écriras écrira écrirons écrirez écriront','écrivis écrivis écrivit écrivîmes écrivîtes écrivirent','écrit'],
'mettre':['mets mets met mettons mettez mettent','mettais mettais mettait mettions mettiez mettaient','mettrai mettras mettra mettrons mettrez mettront','mis mis mit mîmes mîtes mirent','mis'],
'devoir':['dois dois doit devons devez doivent','devais devais devait devions deviez devaient','devrai devras devra devrons devrez devront','dus dus dut dûmes dûtes durent','dû']
};
const strip=x=>x.replace(/^(?:je |j’|j'|tu |il |nous |vous |ils )/,'');
function correct(v){
 if(irregular[v])return [...irregular[v].slice(0,4).map(s=>s.split(' ')),irregular[v][4]];
 const base=v.slice(0,-2),er=v.endsWith('er');
 assert(er||v.endsWith('ir'),v);
 const make=(r,endings)=>endings.split(' ').map(e=>{
   const next=/^[aoâ]/.test(e);
   return (er&&next&&r.endsWith('g')?r+'e':er&&next&&r.endsWith('c')?r.slice(0,-1)+'ç':r)+e;
 });
 return [make(base,er?'e es e ons ez ent':'is is it issons issez issent'),
 make(base+(er?'':'iss'),'ais ais ait ions iez aient'),
 make(v,'ai as a ons ez ont'),make(base,er?'ai as a âmes âtes èrent':'is is it îmes îtes irent'),base+(er?'é':'i')];
}
const fiches=K.fiches().filter(c=>c.s==='Français'&&c.conjugation);
assert.equal(fiches.length,157);
let count=0;const errors=[];
for(const c of fiches){
 const v=c.conjugation,expected=correct(v.verb);
 try{
 assert.equal(v.forms.length,4,v.verb);
 for(let t=0;t<4;t++){
  const forms=v.forms[t].split(', ');
  assert.deepEqual(forms.map(strip),expected[t],v.verb+' temps '+t);
  forms.forEach((f,i)=>{
   const w=strip(f);
   const p=i===0?(/^[aeiouéèêëàâîïôùûh]/i.test(w)?'j’':'je '):['','tu ','il ','nous ','vous ','ils '][i];
   assert.equal(f,p+w,v.verb+' pronom '+i);
   count++;
  });
 }
 assert.equal(v.pp,expected[4],v.verb+' participe');
 assert.equal(Boolean(v.aux),['aller','arriver','tomber','venir','partir'].includes(v.verb),v.verb+' auxiliaire usuel');
 }catch(e){errors.push(String(e));}
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log(fiches.length+' verbes / '+count+' formes vérifiées, participes et auxiliaires contrôlés.');
const french=K.fiches().filter(c=>c.s==='Français');
assert.equal(french.length,319);
const portraits=new Set(['Jean Giono','Marcel Pagnol','Antoine de Saint-Exupéry','Roald Dahl','Agatha Christie','Émile Zola','Guy de Maupassant','Charles Baudelaire','Arthur Rimbaud','Voltaire','Jean-Jacques Rousseau']);
const rules=french.filter(c=>!c.conjugation&&!portraits.has(c.title));
assert.equal(rules.length,151);
for(const c of fiches){
 const svg=D.draw(c);
 for(const label of ['Présent','Imparfait','Futur simple','Passé simple','Participe passé','Auxiliaire usuel'])assert(svg.includes(label),c.title+' '+label);
 for(const forms of c.conjugation.forms)for(const form of forms.split(', '))assert(svg.includes('>'+strip(form)+'</text>'),c.title+' '+form);
}
for(const c of rules){
 const svg=D.draw(c);
 assert(svg.includes('xml:space="preserve"')&&svg.includes('font-weight="600"')&&svg.includes('rx="6"'),c.title+' : tableau pédagogique absent');
 assert(svg.includes('\u00a0'),c.title+' : espaces insécables absents');
 assert(!svg.includes('opacity=".22"'),c.title+' : pictogramme générique');
}
const index=JSON.parse(fs.readFileSync(path.join(root,'cartes/index.json'),'utf8'));
const voltaire=index.images.find(x=>x.alias?.includes('voltaire'));
assert(voltaire&&voltaire.type==='document'&&voltaire.source.includes('portrait_de_Voltaire'), 'Portrait historique authentique de Voltaire');
const pack=JSON.parse(fs.readFileSync(path.join(root,'cartes/packs',voltaire.pack),'utf8'));
assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(pack.images[voltaire.fichier],'base64')).digest('hex'),voltaire.sha256);
console.log('151 exemples pédagogiques ; tableau intégral de chaque verbe ; portrait de Voltaire et pack hors connexion : OK.');
