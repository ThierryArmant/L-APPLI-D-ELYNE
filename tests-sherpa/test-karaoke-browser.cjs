const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const scripts=['karaoke-core.js','karaoke-catalog.js','karaoke.js'];
const pageHTML='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\' \'unsafe-inline\';style-src \'unsafe-inline\'; media-src blob:"><header>Test</header>'+scripts.map(n=>'<script src="'+n+'"></script>').join('')+'<script>let permit=true,auth=false,closeCount=0;const localFilms={authorize:async()=>auth};function start(id){return karaoke.open(id,{permitted:()=>permit,onClose:()=>closeCount++})}</script>';
const srv=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html');res.end(pageHTML)}else if(scripts.includes(req.url.slice(1))){res.setHeader('content-type','application/javascript');res.end(fs.readFileSync(path.join(root,req.url.slice(1))))}else{res.statusCode=404;res.end()}});
function silentWav(){
 const sampleRate=8000,count=sampleRate*8,b=Buffer.alloc(44+count*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sampleRate,24);b.writeUInt32LE(sampleRate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(count*2,40);return b;
}
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:800,height:1100}});
 const errors=[],network=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))network.push(r.url())});
 await page.goto(url);await page.evaluate(()=>start(0));await page.getByText('Karaoké familial',{exact:false}).first().waitFor();
 await page.locator('.ktabs').getByRole('button',{name:'Maman',exact:true}).click();
 await page.locator('#kSearch').fill('dalida');await page.getByText('Gigi l’amoroso',{exact:true}).waitFor();
 await page.locator('#kManage').click();assert.equal(await page.locator('.kadmin').isVisible(),false);
 await page.evaluate(()=>auth=true);await page.locator('#kManage').click();await page.locator('.kadmin').waitFor();
 assert.equal(await page.locator('#kBulkPanel').evaluate(e=>e.open),true);assert.equal(await page.locator('#kSinglePanel').evaluate(e=>e.open),false);
 await page.locator('#kSinglePanel summary').click();await page.waitForFunction(()=>!document.querySelector('#kBulkPanel').open);
 await page.locator('#kImportArtist').fill('Test synthétique');await page.locator('#kImportTitle').fill('Exercice local');await page.locator('#kImportSection').selectOption('maman');
 await page.locator('#kAudioFile').setInputFiles({name:'silence.wav',mimeType:'audio/wav',buffer:silentWav()});
 await page.locator('#kGuideFile').setInputFiles({name:'guide-silencieux.wav',mimeType:'audio/wav',buffer:silentWav()});
 await page.locator('#kTextFile').setInputFiles({name:'test.lrc',mimeType:'text/plain',buffer:Buffer.from('[00:01.00][A] <00:01.00>Bonjour <00:01.40>famille\n[00:03.00][B] Ligne deux\n[00:05.00][AB] Cette phrase synthétique volontairement très longue permet de vérifier que la taille des caractères s’ajuste automatiquement sans couper le début ni la fin.\n[00:06.70] La ligne suivante reste entièrement lisible pour préparer la suite, même lorsque la tablette est utilisée en orientation paysage.')});
 await page.locator('#kSave').click();await page.getByText('Chanson ajoutée : Exercice local').waitFor();
 // Import a local pair in a batch, do not overwrite a duplicate, and preserve credit.
 await page.locator('#kBulkPanel summary').click();await page.waitForFunction(()=>!document.querySelector('#kSinglePanel').open);await page.locator('#kBulkSection').selectOption('maman');
 await page.locator('#kBulkCredit').fill('Test synthétique · attribution fictive');
 const lyric=Buffer.from('[00:01.00] Ligne synthétique');
 await page.locator('#kBulkFile').setInputFiles([
  {name:'Test synthétique - Exercice groupé.wav',mimeType:'audio/wav',buffer:silentWav()},
  {name:'Test synthétique - Exercice groupé.lrc',mimeType:'text/plain',buffer:lyric},
  {name:'Test synthétique - Exercice local.wav',mimeType:'audio/wav',buffer:silentWav()},
  {name:'Test synthétique - Exercice local.lrc',mimeType:'text/plain',buffer:lyric},
  {name:'incomplet.wav',mimeType:'audio/wav',buffer:silentWav()}
 ]);
 page.once('dialog',d=>d.accept());await page.locator('#kBulkSave').click();
 await page.waitForFunction(()=>document.querySelector('#kBulkStatus').textContent==='1 installé(s) · 1 doublon(s) ignoré(s) · 0 erreur(s).');
 await page.locator('#kManageList').getByText('Exercice groupé',{exact:true}).waitFor();
 await page.locator('#kAdminClose').click();await page.locator('#kSearch').fill('Exercice local');let row=page.locator('#kResults .ksong').filter({hasText:'Exercice local'});
 await row.getByRole('button',{name:'Ajouter aux favoris : Exercice local'}).click();await page.getByRole('button',{name:'♥ Favoris'}).click();assert.equal(await row.count(),1);
 await row.getByRole('button',{name:'＋'}).click();assert.equal(await page.locator('#kQueue').getByText('Exercice local',{exact:false}).count(),1);
 await row.getByRole('button',{name:'▶',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#kDuration').textContent==='0:08');
 await page.waitForFunction(()=>document.querySelector('#kToggle').textContent==='Ⅱ Pause');
 await page.locator('#kToggle').click();
 await page.waitForFunction(()=>document.querySelector('#kToggle').textContent==='▶ Chanter');
 await page.locator('#kSeek').fill('3.2');
 await page.waitForFunction(()=>document.querySelector('#kElapsed').textContent==='0:03');
 await page.waitForFunction(()=>document.querySelector('#kCurrent [data-voice=\"B\"]')?.textContent.endsWith('Ligne deux'));
 assert.match(await page.locator('#kCurrent').textContent(),/Voix 2.*Ligne deux/);
 await page.locator('#kFull').click();await page.setViewportSize({width:1100,height:800});assert.equal(await page.locator('#kTitle').textContent(),'Exercice local');
 assert(await page.locator('#kSizeGroup').isVisible());assert.equal(await page.locator('#kSoundSettings').evaluate(e=>e.open),false);
 await page.locator('#kSeek').fill('1.5');await page.waitForFunction(()=>document.querySelector('#kCurrent').textContent.includes('Bonjour'));
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('#kCurrent')).fontSize)>65);
 const sizeBefore=await page.locator('#kCurrent').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
 await page.locator('#kSizeDown').click();await page.waitForFunction(()=>document.querySelector('#kSizeValue').textContent==='90 %');
 await page.waitForFunction(before=>parseFloat(getComputedStyle(document.querySelector('#kCurrent')).fontSize)<before,sizeBefore);
 assert.equal(await page.evaluate(()=>localStorage.getItem('karaoke-v31-lyric-size:0')),'90');
 await page.locator('#kSizeUp').click();await page.waitForFunction(()=>document.querySelector('#kSizeValue').textContent==='100 %');
 await page.locator('#kSeek').fill('5.3');await page.waitForFunction(()=>document.querySelector('#kCurrent').textContent.includes('volontairement très longue'));
 const checkFit=async()=>{await page.waitForFunction(()=>{const box=document.querySelector('#kLyrics'),c=document.querySelector('#kCurrent').getBoundingClientRect(),n=document.querySelector('#kNext').getBoundingClientRect(),b=box.getBoundingClientRect();return c.top>=b.top-1&&n.bottom<=b.bottom+1&&box.scrollHeight<=box.clientHeight+1});};
 for(const viewport of [{width:1280,height:720},{width:960,height:500},{width:800,height:420},{width:390,height:700}]){await page.setViewportSize(viewport);await checkFit();}
 await page.setViewportSize({width:1100,height:800});await checkFit();
 await page.locator('#kFull').click();assert.equal(await page.locator('#kSizeGroup').isVisible(),false);
 await page.locator('#kSources').getByRole('button',{name:'Avec voix'}).click();await page.waitForFunction(()=>document.querySelector('#kDuration').textContent==='0:08');
 await page.locator('#kSkip').click();await page.waitForFunction(()=>document.querySelector('#kQueue').textContent.includes('Aucun titre'));
 await page.getByRole('button',{name:'Disponibles',exact:true}).click();await page.locator('#kSearch').fill('Exercice groupé');
 await page.locator('#kResults .ksong').filter({hasText:'Exercice groupé'}).getByRole('button',{name:'▶',exact:true}).click();
 assert.equal(await page.locator('#kCredit').textContent(),'Crédit : Test synthétique · attribution fictive');
 await page.locator('#kClose').click();await page.evaluate(()=>start(0));await page.locator('.ktabs').getByRole('button',{name:'Maman',exact:true}).click();await page.locator('#kResults').getByText('Exercice local',{exact:true}).waitFor();
 // Favorites are private to the collection; family shares the song but not the star.
 await page.locator('.ktabs').getByRole('button',{name:'Tous en famille',exact:true}).click();await page.getByRole('button',{name:'♥ Favoris'}).click();await page.getByText('Aucun favori dans cette collection.').waitFor();
 await page.locator('#kClose').click();await page.evaluate(()=>start(1));await page.locator('.ktabs').getByRole('button',{name:'Maman',exact:true}).click();assert.equal(await page.locator('#kResults').getByText('Exercice local',{exact:true}).count(),0);
 await page.evaluate(()=>{permit=false;document.querySelector('header').inert=true});await page.waitForFunction(()=>!document.querySelector('#karaokeDialog').open);
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 console.log('Karaoké Chromium : catalogue, PIN simulé, import local, sélection, paroles, seek, sources, plein écran/rotation, file, favoris, persistance, séparation profils, verrou, zéro réseau externe OK.');
 }finally{await browser.close();srv.close()}
})().catch(err=>{console.error(err);srv.close();process.exitCode=1});
