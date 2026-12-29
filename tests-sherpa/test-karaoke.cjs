const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const C=require(path.join(root,'karaoke-core.js')),catalog=require(path.join(root,'karaoke-catalog.js'));
assert.equal(catalog.length,282);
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
const bytes=new Uint8Array(24*4);function packet(i,instr,data){bytes.set([9,instr,0,0,...data],i*24)}
packet(0,30,[0,0,63,63]);packet(1,1,[1,0]);packet(2,6,[0,1,1,1,...Array(12).fill(63)]);packet(3,38,[0,1,1,1,...Array(12).fill(63)]);
const g=new C.CDG(bytes),rgba=new Uint8ClampedArray(288*192*4);
g.seek(.01);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[255,255,255,255]);g.seek(.02);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[0,0,0,255]);g.seek(.01);g.rgba(rgba);assert.deepEqual([...rgba.slice(0,4)],[255,255,255,255]);
const fs=require('node:fs');const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),home=fs.readFileSync(path.join(root,'lilo-home-v20.js'),'utf8');
for(const f of ['karaoke.js','karaoke-core.js','karaoke-catalog.js']){assert(html.includes(f));assert(sw.includes(f))}
assert(home.includes("primaryAction('karaoke')"));assert(home.includes('openKaraoke()'));assert(html.includes('!karaoke.active()&&!languagePracticeBusy()'));
console.log('Karaoké : catalogue, LRC, synchronisation, CDG (palette/tuile/XOR/seek) et intégration OK.');
