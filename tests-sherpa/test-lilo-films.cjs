const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8');
const manifests=new Map(),files=new Map(),temps=new Map(),actions=[];
const hash=k=>crypto.createHash('sha256').update(k).digest('hex');
let failure=false;
function page(){
 const bridge={postMessage(raw){const m=JSON.parse(raw),k=hash(m.key||'')+'/'+m.file;actions.push(m.action);let r={id:m.id,status:'ok'};
 try{switch(m.action){
 case 'filmGet':r.value=manifests.get(m.key)||null;break;
 case 'filmKeys':r.keys=[...manifests.keys()];break;
 case 'filmBegin':r.exists=files.get(k)?.length===m.size;if(!r.exists)temps.set(k,Buffer.alloc(0));break;
 case 'filmChunk':if(failure)throw Error('interrupted');assert.equal(temps.get(k).length,m.offset);temps.set(k,Buffer.concat([temps.get(k),Buffer.from(m.data,'base64')]));break;
 case 'filmEnd':assert.equal(temps.get(k).length,m.size);files.set(k,temps.get(k));temps.delete(k);break;
 case 'filmPut':{const v=JSON.parse(m.value);assert.equal(v.key,m.key);for(const c of v.clips)assert.equal(files.get(hash(m.key)+'/'+c.id).length,c.size);manifests.set(m.key,m.value);break;}
 case 'filmDelete':manifests.delete(m.key);for(const k of files.keys())if(k.startsWith(hash(m.key)+'/'))files.delete(k);break;
 default:throw Error('bad action');
 }}catch{r.status='error'}queueMicrotask(()=>this.onmessage({data:JSON.stringify(r)}))}};
 const env=vm.createContext({StitchStore:bridge,setTimeout,clearTimeout,Date,TextEncoder,crypto:crypto.webcrypto,File,Blob,btoa,navigator:{},fetch:async u=>{assert(u.startsWith('./lilo-films/'));const b=files.get(u.split('lilo-films/')[1]);return {ok:!!b,blob:async()=>new Blob([b])}}});
 vm.runInContext(read('lilo-persistence.js')+'\nglobalThis.P=liloPersistence;',env);return env.P;
}
(async()=>{
 let p=page();const key='primary:Fractions',other='college:m3';const f=new File([new Uint8Array(150000).fill(17)],'fraction.mp4',{type:'video/mp4',lastModified:123});
 const g=new File([new Uint8Array(80000).fill(24)],'fraction-2.webm',{type:'video/webm',lastModified:234});
 assert(p.filmKey('primary:Construire des phrases : be, have et présent'));assert(p.filmKey('college:es-6-saluer'));assert(!p.filmKey('primary:../state'));assert(!p.filmKey('https://example.org'));
 assert(await p.queueFilms(key,[{file:f,title:'Fractions',source:'Fichier autorisé',license:'CC'}]));
 assert.equal(actions.filter(a=>a==='filmChunk').length,3);
 assert(await p.queueFilms(key,[{file:f}],{migration:true}));assert.equal(actions.filter(a=>a==='filmChunk').length,3);
 // New WebView / no IndexedDB: manifests and actual bytes remain native.
 p=page();let records=await p.filmEntries(key);assert.equal(records.length,1);assert.equal(records[0].title,'Fractions');assert.equal(records[0].license,'CC');
 let b=await p.filmBlob(key,records[0]);assert.equal(b.type,'video/mp4');assert.equal(b.size,150000);assert.equal(new Uint8Array(await b.arrayBuffer())[149999],17);
 failure=true;await assert.rejects(p.queueFilms(key,[{file:g}]));assert.equal((await p.filmEntries(key)).length,1);failure=false;
 assert(await p.queueFilms(key,[{file:g,title:'Autre vidéo'}]));assert.equal((await p.filmEntries(key)).length,2);
 assert(await p.queueFilms(other,[{file:f}]));assert.equal((await p.filmKeys()).length,2);
 await p.removeFilms(key);assert.equal((await p.filmEntries(key)).length,0);assert.equal((await p.filmEntries(other)).length,1);
 // Test the user-visible routes and stable storage keys, including old silent buttons.
 const env=vm.createContext({guides:{Addition:[],Fractions:[]},math:['Addition','Soustraction','Multiplication','Division','Problèmes CE2','Problèmes CM1','Problèmes CM2','Fractions','Décimaux','Géométrie','Mesures','Proportionnalité','Logique','Probabilités','Durées']});
 vm.runInContext(read('videos.js')+'\nglobalThis.R={videoHelp,videoButton,eraVideos,labVideos,videoLibrary,videoTopics};',env);const R=env.R;
 const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'video-baseline.json'),'utf8'));
 for(const id of baseline.catalog)assert(R.videoLibrary[id], 'Référence vidéo perdue : '+id);
 for(const [topic,ids] of Object.entries(baseline.topics)){
  assert(R.videoTopics[topic],'Atelier vidéo perdu : '+topic);
  for(const id of ids.split(','))assert(R.videoTopics[topic].split(',').includes(id),'Ressource retirée de '+topic+' : '+id);
 }
 assert(R.videoButton(R.labVideos[0]).includes('data-key="Mati%C3%A8re%20et%20%C3%A9nergie"'));
 assert(R.videoButton([R.eraVideos[0]]).includes('data-key="Pr%C3%A9histoire"'));
 assert(R.videoButton([R.eraVideos[4]]).includes('data-key="Monarchie"'));
 assert(R.videoHelp('Fractions',0).includes('data-key="Fractions"'));
 assert(R.videoHelp('Saluer et se présenter',6).includes('data-key='));
 const safety=read('safety.js'),kt=fs.readFileSync(path.join(__dirname,'LiloStore.kt'),'utf8'),sw=read('sw.js');
 for(const stamp of ['carnet-videos-locales-v1','queueFilms','filmEntries','filmBlob','removeFilms','getAllKeys','Protéger les vidéos déjà installées'])assert(safety.includes(stamp));
 for(const stamp of ['films-v1','filmGet','filmPut','filmBegin','filmEnd','filmDelete','lilo-films/'])assert(kt.includes(stamp));
 assert(sw.includes("'videos.js'")&&sw.includes("'safety.js'"));
 console.log('Vidéos : catalogue conservé, boutons rétablis, import additif, coffre simulé, restauration sans IndexedDB, interruption et suppression ciblée : OK');
})().catch(e=>{console.error(e);process.exitCode=1});
