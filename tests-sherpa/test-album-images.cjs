/* Vérifie que le lot d'images est effectivement lisible dans les ressources natives. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.join(__dirname,'..'),dir=path.join(root,'cartes');
const idx=JSON.parse(fs.readFileSync(path.join(dir,'index.json'),'utf8')).images;
const expected=["allosaure.webp","ampelosaure.webp","ankylosaure.webp","archeopteryx.webp","argentinosaure.webp","baryonyx.webp","brachiosaure.webp","carnotaure.webp","coelophysis.webp","compsognathe.webp","dilophosaure.webp","diplodocus.webp","gallimime.webp","giganotosaure.webp","ichtyosaure.webp","iguanodon.webp","maiasaura.webp","megalosaure.webp","microraptor.webp","mosasaure.webp","oviraptor.webp","pachycephalosaure.webp","parasaurolophus.webp","plateosaure.webp","plesiosaure.webp","protoceratops.webp","pteranodon.webp","quetzalcoatlus.webp","spinosaure.webp","stegosaure.webp","styracosaure.webp","therizinosaure.webp","triceratops.webp","tyrannosaure.webp","velociraptor.webp"];
const filenames=new Set();const keys=new Set();const packs=new Map();const crypto=require('node:crypto');
for(const im of idx){
  assert.match(im.fichier,/^[a-z0-9-]+\.webp$/);
  assert.ok(!filenames.has(im.fichier),'Doublon '+im.fichier);filenames.add(im.fichier);
  for(const name of [im.fichier,...(im.alias||[]).map(a=>a.endsWith('.webp')?a:a+'.webp')]){assert.match(name,/^[a-z0-9-]+\.webp$/);assert.ok(!keys.has(name),'Clé image en double '+name);keys.add(name)}
  let bytes;
  const file=path.join(dir,im.fichier);
  if(fs.existsSync(file))bytes=fs.readFileSync(file);
  else{
    assert.match(im.pack||'',/^[a-z0-9-]+\.json$/);
    if(!packs.has(im.pack)){const pack=JSON.parse(fs.readFileSync(path.join(dir,'packs',im.pack),'utf8'));assert.equal(pack.version,1);packs.set(im.pack,pack.images)}
    const base=packs.get(im.pack)[im.fichier];assert.ok(typeof base==='string',im.fichier);
    bytes=Buffer.from(base,'base64');
  }
  if(im.sha256)assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),im.sha256,im.fichier);
  assert.equal(bytes.toString('ascii',0,4),'RIFF',im.fichier);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',im.fichier);
  assert.ok(bytes.length>1000&&bytes.length<2000000,im.fichier);
  assert.ok(im.titre&&['reconstitution','photo','document','schema'].includes(im.type),im.fichier);
  if(im.type!=='reconstitution'){assert.ok(im.credit,im.fichier+' : attribution manquante');assert.ok(im.source&&im.licence,im.fichier+' : source ou licence manquante')}
}
for(const f of expected){assert.equal(idx.find(x=>x.fichier===f)?.type,'reconstitution',f)}
console.log('Album : '+idx.length+' images locales valides ; '+expected.length+' reconstitutions présentes.');

