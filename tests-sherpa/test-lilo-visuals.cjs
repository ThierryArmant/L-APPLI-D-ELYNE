const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('lilo-visuals.js')+'\nglobalThis.V=liloVisuals',ctx);
const V=ctx.V;
for(const id of ['saturne','saturne-anneaux','saturne-particules']){
 const a=V.lookup(id);assert(a);assert(a.credit.startsWith('NASA/'));assert(a.source.startsWith('https://science.nasa.gov/photojournal/'));const b=fs.readFileSync(path.join(root,a.file));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(read('sw.js').includes(a.file));
}
assert.equal(V.lookup('constructor'),null);assert.equal(V.lookup('https://example.com/image.jpg'),null);
assert.match(V.lookup('saturne-particules').kind,/pas une photographie/);
for(const page of ['index.html','college.html']){const txt=read(page);assert(txt.indexOf('lilo-visuals.js')>=0&&txt.indexOf('lilo-visuals.js')<txt.indexOf('stitch-knowledge.js'))}
assert.equal(V.forCard({id:'savoir-culture-generale-les-anneaux-de-saturne'}).asset,'saturne');
console.log('Saturne : trois ressources locales, provenance et nature distinctes, cache et ordre des scripts : OK');

assert.equal(V.forCard({title:'Aqueduc'}).asset,'aqueduc');assert.equal(V.forCard({title:'Les aqueducs romains'}).asset,'aqueduc');assert.equal(V.forCard({title:'Colisée'}),null);assert.match(V.lookup('aqueduc').kind,/reconstitution/);assert(read('sw.js').includes('lilo-aqueduc.webp'));assert.equal(fs.readFileSync(path.join(root,'lilo-aqueduc.webp')).toString('ascii',8,12),'WEBP');console.log('Aqueduc : illustration locale identifiée et agrandissable');
