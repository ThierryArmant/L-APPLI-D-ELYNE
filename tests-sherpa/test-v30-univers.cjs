const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ids=['lessons','explore','games','personal'];
const nodes={};for(const id of ids){const attrs={'aria-expanded':'false'};nodes['#lh-world-'+id]={setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k]};nodes['#lh-panel-'+id]={hidden:true}}
const context=vm.createContext({document:{querySelector:()=>({querySelector:s=>nodes[s]}),getElementById:s=>nodes['#'+s]},liloAlbum:{},liloJeux:{jeux:()=>[{mat:'Mathématiques'}]}});
vm.runInContext(read('lilo-home-v20.js')+'\nglobalThis.H=liloHomeV20',context);const H=context.H;
function open(){return ids.filter(id=>!nodes['#lh-panel-'+id].hidden)}
assert.deepEqual(open(),[]);H.toggle('lessons');assert.deepEqual(open(),['lessons']);H.toggle('personal');assert.deepEqual(open(),['personal']);H.toggle('personal');assert.deepEqual(open(),[]);assert.equal(H.expand('bogus'),false);H.expand('explore');assert.deepEqual(open(),['explore']);H.expand(null);assert.deepEqual(open(),[]);
for(const route of ['primary','college']){
 const html=H.worlds(route,'<b>Atelier test</b>',{journalAvailable:true,lessonsExtra:'<b>Devoirs test</b>'});
 assert.equal((html.match(/class="lh-world-card"/g)||[]).length,4);assert.equal((html.match(/aria-expanded="false"/g)||[]).length,4);assert.equal((html.match(/role="region" aria-labelledby="lh-world-[^"]+" hidden/g)||[]).length,4);
 for(const label of ['Mon journal secret','Mon karaoké','Ma musique','Mes lectures plaisir','Mes récompenses','Suivi de mes progrès','Je me promène dans l’album','Atelier test','Devoirs test'])assert(html.includes(label),label);
 const personal=html.slice(html.indexOf('id="lh-panel-personal"'));assert(!personal.includes('Je me promène dans l’album'));
}
const index=read('index.html'),header=index.match(/<header>(.*?)<\/header>/s)[1],college=read('college.html'),ch=college.match(/<header>(.*?)<\/header>/s)[1];
for(const h of [header,ch]){for(const t of ['Verrouiller','Mon carnet','🎧 Lilo','Activer « Lilo »','Micro coupé.'])assert(h.includes(t),t);for(const t of ['Changer de profil','Ma musique','Mes cartes','Mes progrès'])assert(!h.includes(t),t)}
assert(index.includes('🔒 Déverrouiller mon carnet'));assert(index.includes('singleProfileIndex=selectSingleProfile()'));assert(!index.includes('Qui joue ?'));
const resolver=index.match(/function selectSingleProfile\(\)\{[\s\S]*?\n\}/)[0];
for(const [data,expected] of [[{'cm2Name2':'Élyne',cm2Avatar:'1'},2],[{'cm2Name1':'ELYNE',cm2Avatar:'0'},1],[{cm2Avatar:'3'},3],[{cm2Avatar:'99'},0],[{},0]]){
 const c=vm.createContext({avatars:['a','b','c','d'],readKey:k=>data[k]??null});assert.equal(vm.runInContext(resolver+';selectSingleProfile()',c),expected)
}
assert.match(H.styles(),/repeat\(4,minmax\(0,1fr\)\)/);assert.match(H.styles(),/@media\(orientation:portrait\)/);assert.match(H.styles(),/lilo-univers-v30.webp/);
assert(read('sw.js').includes("'lilo-univers-v30.webp'"));assert(fs.statSync(path.join(root,'lilo-univers-v30.webp')).size<300000);
for(const source of [index,college])for(const m of source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new vm.Script(m[1]);
console.log('V30 : quatre univers, ouverture exclusive, routes, six rubriques, barre Lilo, profil préservé, scripts et image hors connexion : OK (simulation et statique).');
