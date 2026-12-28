/* Contrôle local des groupes documentaires et de leur affichage réel dans Chromium.
   Aucun compte d'enfant, microphone ou appel à un site externe. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'cartes/index.json'),'utf8'));
const groups=manifest.comparaisons||[],idx=new Map(manifest.images.map(x=>[x.fichier,x])),keys=new Set(manifest.images.flatMap(x=>[x.fichier,...(x.alias||[])]));
assert(groups.length>=19);
for(const g of groups){
 assert.match(g.fichier,/^[a-z0-9-]+\.webp$/);assert(!keys.has(g.fichier),g.fichier);keys.add(g.fichier);
 assert(g.titre&&g.elements.length>=2&&g.elements.length<=(g.genre==='races'?4:3));
 assert.equal(new Set(g.elements.map(e=>e.fichier)).size,g.elements.length);
 for(const e of g.elements){assert(e.nom&&e.detail);assert(idx.has(e.fichier),e.fichier);const r=idx.get(e.fichier);assert(['photo','document','reconstitution'].includes(r.type));if(r.type!=='reconstitution')assert(r.credit&&r.source&&r.licence)}
}
const scripts=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname==='/_album-test'){res.writeHead(200,{'Content-Type':mime['.html']});res.end('<!doctype html><meta charset="utf-8"><body style="margin:10px;font:16px system-ui;background:#eef1fb"><main id="test"></main>'+scripts.map(s=>'<script src="/'+s+'"></script>').join(''));return}
 const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)
});
(async()=>{let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const executablePath=process.env.CHROMIUM_PATH||(['/usr/bin/chromium','/usr/bin/chromium-browser'].find(f=>fs.existsSync(f)));
  browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1030,height:800},serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('data:')?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/_album-test');await page.evaluate(()=>liloAlbum.charge());
  const n=await page.evaluate(groups=>{
   const main=document.querySelector('#test');main.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;';
   for(const g of groups){const c=g.fichier.startsWith('v-')?{title:g.titre,s:'Vikidia'}:stitchKnowledge.fiches().find(c=>c.title===g.titre);if(!c)throw Error('Fiche absente : '+g.titre);const el=liloAlbum.photo(c,true);if(!el||!el.dataset.comparaison)throw Error('Pas de comparaison : '+g.titre);
    const card=document.createElement('article');card.style.cssText='background:white;border-radius:12px;padding:8px;min-width:0';const t=document.createElement('h3');t.style.margin='0 0 7px';t.textContent=g.titre;card.append(t,el);main.append(card)}
   return main.querySelectorAll('[data-comparaison]').length
  },groups);
  assert.equal(n,groups.length);
  await page.waitForFunction(()=>[...document.querySelectorAll('#test img')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:30000});
  assert.equal(await page.locator('#test img').count(),groups.reduce((a,g)=>a+g.elements.length,0));
  const cred=await page.evaluate(()=>[...document.querySelectorAll('#test [data-comparaison]')].map(e=>e.legende));for(let i=0;i<groups.length;i++)for(const e of groups[i].elements)assert(cred[i].includes(e.nom));
  if(process.env.ALBUM_PREVIEW_DIR){fs.mkdirSync(process.env.ALBUM_PREVIEW_DIR,{recursive:true});for(let i=0;i<groups.length;i++)await page.locator('#test article').nth(i).screenshot({path:path.join(process.env.ALBUM_PREVIEW_DIR,`group-${i}.png`)});}
  await page.locator('#test img').first().click();await page.locator('.liloPlein[open]').waitFor();await page.locator('.liloPlein[open] button').click();
  await page.locator('.liloPlein[open]').waitFor({state:'hidden'});
  // In a narrow view, each group remains readable and individual pictures remain tappable.
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{document.querySelector('#test').style.gridTemplateColumns='1fr'});
  assert(await page.evaluate(()=>[...document.querySelectorAll('#test article')].every(a=>a.scrollWidth<=a.clientWidth+1)));
  // Verify the real album route and the existing standard-photo path.
  const target=groups.find(g=>g.titre==='Le chameau et le dromadaire');
  assert(await page.evaluate(t=>{const nom=liloAlbum.collections().find(x=>liloAlbum.cartes(x.nom).includes(t))?.nom;return nom?liloAlbum.ouvrir(nom,t):false},target.titre));
  await page.locator('.liloAlbum[open] [data-comparaison]').waitFor();
  await page.waitForFunction(()=>[...document.querySelectorAll('.liloAlbum[open] [data-comparaison] img')].every(i=>i.complete&&i.naturalWidth>0));
  await page.locator('.liloAlbum[open] [data-comparaison] img').last().click();await page.locator('.liloPlein[open]').waitFor();await page.locator('.liloPlein[open] button').click();await page.evaluate(()=>liloAlbum.fermer());
  assert(await page.evaluate(()=>{const c=stitchKnowledge.fiches().find(x=>x.title==='Le tricératops'),p=liloAlbum.photo(c,true);return p?.tagName==='IMG'&&p.dataset.type==='reconstitution'}));
  assert.deepEqual(errors,[]);
  console.log(`Chromium : ${groups.length} comparaisons, ${groups.reduce((a,g)=>a+g.elements.length,0)} images locales, crédits, zoom individuel, affichage étroit et fiche réelle : OK.`);
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
