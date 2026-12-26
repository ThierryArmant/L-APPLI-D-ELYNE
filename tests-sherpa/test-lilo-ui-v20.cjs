/* Navigateur réel : aucune utilisation du microphone ni d'un compte d'enfant. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
(async()=>{let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await context.addInitScript(()=>{delete window.SpeechRecognition;delete window.webkitSpeechRecognition});
  const page=await context.newPage();page.on('pageerror',e=>console.error('Page:',e.message));
  await page.goto(origin+'/index.html?profil=0');
  await page.locator('#lh-games-title').waitFor({state:'visible',timeout:30000});
  assert.equal(await page.locator('#lh-games-title').textContent(),'J’apprends en jouant');
  await page.getByRole('button',{name:/Défis maths/}).click();
  await page.locator('.liloJeux[open]').getByRole('button',{name:/Le compte est bon/}).click();
  await page.waitForFunction(()=>liloJeux.etat()?.j?.id==='m-compte');
  await page.evaluate(()=>liloV19.close());
  await page.locator('.liloJeux[open]').waitFor({state:'hidden'});
  await page.evaluate(()=>leisure.ask('Je veux jouer au compte est bon'));
  await page.waitForFunction(()=>liloJeux.etat()?.j?.id==='m-compte',{},{timeout:20000});
  assert.equal(await page.locator('.liloJeux[open]').count(),1);
  await page.evaluate(()=>liloV19.close());
  await page.locator('.liloJeux[open]').waitFor({state:'hidden'});
  await page.waitForFunction(()=>liloVikidia.actif(),{},{timeout:30000});
  await page.evaluate(()=>leisure.ask('C’est quoi un aqueduc ?'));
  const picture=page.locator('img[src="lilo-aqueduc.webp"]').first();
  await picture.waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(()=>[...document.querySelectorAll('img[src="lilo-aqueduc.webp"]')].some(i=>i.complete&&i.naturalWidth>0));
  await page.getByRole('button',{name:/Agrandir : Comment fonctionne un aqueduc/}).click();
  await page.locator('.liloVisualZoom[open]').waitFor({state:'visible'});
  await page.locator('.liloVisualZoom[open]').getByRole('button',{name:'✕ Fermer'}).click();
  console.log('V20 navigateur : accueil, ouverture tactile et textuelle du jeu, aqueduc local, zoom : OK.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
