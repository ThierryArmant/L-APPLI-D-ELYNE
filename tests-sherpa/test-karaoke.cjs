const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const C=require(path.join(root,'karaoke-core.js')),catalog=require(path.join(root,'karaoke-catalog.js'));
assert.equal(catalog.length,370);
assert(catalog.some(x=>x.section==='enfant'&&x.artist==='Nathan Evans'&&x.title==='Wellerman'));
assert(catalog.filter(x=>x.artist==='Jean-Jacques Goldman').length>=20);
assert(catalog.filter(x=>x.artist==='Daniel Balavoine').length>=13);
assert(catalog.filter(x=>x.section==='maman'&&x.artist==='Dalida').length>=35);
assert(catalog.some(x=>x.artist==='Toto Cutugno'&&x.section==='maman'));
assert(catalog.some(x=>x.artist==='Santa'&&x.section==='enfant'));
assert.equal(new Set(catalog.map(x=>x.section+'|'+C.key(x.artist,x.title))).size,catalog.length);
const lrc=C.parseLrc('[ar:Test]\n[offset:100]\n[00:02.03][00:06.03] Une ligne\n[00:01.00][A] <00:01.00>Bonjour <00:01.50>famille\n[00:01.00][B] Salut\n[00:99.00] Invalid');
assert.equal(lrc.length,4);assert.equal(lrc[0].at,.9);assert.equal(lrc[0].voice,'A');assert.equal(lrc[0].text,'Bonjour famille');assert.equal(lrc[0].words[1].at,1.4);
assert.equal(lrc[1].voice,'B');assert.equal(C.activeLine(lrc,0),-1);assert.equal(C.activeLine(lrc,1.1),0);assert.equal(C.activeLine(lrc,3),2);
assert.equal(C.normalize('Sarà perché ti amo'),'sara perche ti amo');assert.equal(C.validMedia({name:'test.exe',size:50},'audio'),false);
assert.notEqual(C.key('Традиционный','Калинка'),C.key('Традиционный','Коробейники'));
const file=(name,size=24)=>({name,size});
const batch=C.planBatch([file('Traditionnel - Exemple.mp3'),file('traditionnel - exemple.LRC'),file('Vidéo.mp4'),file('Nom incomplet.mp3'),file('Ambigu.mp3'),file('Ambigu.wav'),file('Ambigu.lrc'),file('CDG.mp3'),file('CDG.cdg'),file('Autre.exe'),file('Incorrect.cdg',23)]);
assert.equal(batch.tracks.length,3);assert.equal(batch.errors.length,4);
assert.deepEqual(batch.tracks.map(x=>[x.title,x.artist,x.format]),[['Exemple','Traditionnel','lrc'],['Vidéo','','video'],['CDG','','cdg']]);
assert.equal(C.planBatch([file('Morceau.mp3'),file('Morceau.lrc'),file('Morceau.cdg')]).tracks.length,0);
assert.equal(C.planBatch([file('Morceau.mp4'),file('Morceau.mp3'),file('Morceau.lrc')]).tracks.length,0);
assert.throws(()=>C.planBatch(Array(601).fill(file('a.mp4'))));
const bytes=new Uint8Array(24*4);function packet(i,instr,data){bytes.set([9,instr,0,0,...data],i*24)}
packet(0,30,[0,0,63,63]);packet(1,1,[1,0]);packet(2,6,[0,1,1,1,...Array(12).fill(63)]);packet(3,38,[0,1,1,1,...Array(12).fill(63)]);
const g=new C.CDG(bytes),rgba=new Uint8ClampedArray(288*192*4);
g.seek(.01);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[255,255,255,255]);g.seek(.02);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[0,0,0,255]);g.seek(.01);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[255,255,255,255]);
const fs=require('node:fs');const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),home=fs.readFileSync(path.join(root,'lilo-home-v20.js'),'utf8');
for(const f of ['karaoke.js','karaoke-core.js','karaoke-catalog.js']){assert(html.includes(f));assert(sw.includes(f))}
assert(home.includes("primaryAction('karaoke')"));assert(home.includes('openKaraoke()'));assert(html.includes('!karaoke.active()&&!languagePracticeBusy()'));
const karaoke=fs.readFileSync(path.join(root,'karaoke.js'),'utf8');
assert(karaoke.includes('id="kBulkFile" type="file" multiple'));
// Android's document picker must not filter unregistered LRC/CDG MIME types.
for(const id of ['kBulkFile','kTextFile','kCDGFile']){const field=karaoke.match(new RegExp('<input[^>]*id="'+id+'"[^>]*>'))?.[0];assert(field&&!/\baccept=/.test(field),id+' : pas de filtre MIME Android');}
assert.equal(C.planBatch([{name:'Exemple.mp3',size:24,type:'audio/mpeg'},{name:'Exemple.lrc',size:24,type:'application/octet-stream'}]).tracks.length,1);
assert.equal(C.planBatch([{name:'malware.exe',size:24,type:'application/octet-stream'}]).tracks.length,0);
assert(karaoke.includes('if(!live())return'));assert(karaoke.includes('item.credit'));assert(karaoke.includes('doublon(s) ignoré(s)'));
assert(karaoke.includes('id="kSizeDown"')&&karaoke.includes('id="kSizeUp"'));assert(karaoke.includes('karaoke-v31-lyric-size:'));assert(karaoke.includes('function fitLyrics()'));assert(karaoke.includes('id="kSinglePanel"'));
console.log('Karaoké : catalogue, LRC, synchronisation, CDG, import groupé local, attribution et intégration OK.');
