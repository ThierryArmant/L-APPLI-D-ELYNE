/* Browser-based test, no app build. Run with Playwright installed:
   node tests-sherpa/test-game-design.cjs ROOT */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:840},deviceScaleFactor:1});
 try{
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const harness=path.join(root,'.game-design-test.html');
  fs.writeFileSync(harness,'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font-family:system-ui}*{box-sizing:border-box}</style>'+['lilo-game-design.js','tess-study.js','stitch-remediation.js','stitch-dialogue.js','english-course.js','spanish-course.js','stitch-knowledge.js'].map(x=>'<script src="'+x+'"></script>').join('')+'<body></body>');
  try{
   await page.goto(pathToFileURL(harness).href);
   await page.evaluate(()=>liloJeux.ouvrir('menu:Géographie'));
   assert.equal(await page.locator('.lg-tile').count(),16);
   assert.deepEqual(await page.locator('.lg-territory').allTextContents(),['France','Europe','Monde']);
   const geo=await page.locator('.lg-tile .lg-photo').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundImage));assert(geo.every(s=>s.includes('lilo-jeux-geo.webp')));
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'menu-geographie.png')});
   // The existing map is still displayed, and its territory is explicit.
   await page.locator('[data-jeu="fr-fleuves"]').click();assert.equal(await page.locator('dialog.liloCartes svg').count()>0,true);assert.equal(await page.locator('.lg-head-context strong').textContent(),'France');
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'jeu-geographie.png')});
   await page.evaluate(()=>{liloCartes.fermer();liloJeux.ouvrir('menu')});
   const n=await page.locator('.lg-tile').count();assert(n>=94);
   assert.equal(await page.locator('.lg-tile:not(:has(.lg-photo))').count(),0);
   await page.locator('[data-jeu="a-pronoms"]').click();assert.equal(await page.locator('.lg-sort-box').count(),4);assert(await page.locator('.lg-header-art').isVisible());
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'jeu-anglais.png')});
   await page.setViewportSize({width:540,height:830});await page.evaluate(()=>{liloJeux.fermer();liloJeux.ouvrir('menu:Géographie')});assert.equal(await page.locator('.lg-tile').count(),16);
   assert(await page.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'menu overflows at 540px');
   assert.deepEqual(errors,[]);
   console.log(n+' tuiles illustrées, France/Europe/Monde, carte native et jeu anglais rendus à 950 et 540 px : OK');
  }finally{fs.unlinkSync(harness)}
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
