/* Browser geometry and state test. No audio, no recordings, synthetic exercise. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const http=require('node:http'),{once}=require('node:events'),{chromium}=require('playwright');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('index.html').match(/<style>([\s\S]*?)<\/style>/)[1];
const source=read('stitch-knowledge.js');
const start=source.indexOf('const liloPiano=(()=>{'),end=source.indexOf('/* Relances : « laquelle',start);
assert.ok(start>=0&&end>start);
// Expose only the existing jouer() entry for a synthetic, silent fixture.
const block=source.slice(start,end);
assert.ok(block.includes('essai:{oreille,FORM'),'point d’entrée Claude attendu');
const piano=block.replace('essai:{oreille,FORM','essai:{jouer,oreille,FORM');
const v19=read('lilo-v19.js');
const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body></body>';
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html'});res.end(html)});
(async()=>{
 server.listen(0,'127.0.0.1');await once(server,'listening');
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1024,height:600}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.addScriptTag({content:'const liloJeux={fermer(){},consigne(){return ""}};'+piano+v19});
  await page.evaluate(()=>{
   const PS=liloPiano.essai.PS;Object.assign(PS,{charge:async()=>true,pret:()=>true,joue(){},lache(){},t:()=>0,stop(){},repos(){}});
   liloV19.bind({permitted:()=>true,speak(){},talk(){},stop(){},schedule(){}});
   liloPiano.essai.jouer({id:'synthetique',t:'Exercice de test',a:'Test',bpm:72,temps:4,d:Array(16).fill('C4/1:1 E4/1:3 D4/1:2 F4/1:4').join(' '),g:Array(16).fill('C3/4:5').join(' ')});
  });
  const score=page.locator('[data-piano-score]'),rail=page.locator('[data-piano-commandes]'),key=page.getByRole('group',{name:'Clavier de piano'});
  await rail.locator('[data-lilo-game]').waitFor();
  const metrics=()=>page.evaluate(()=>{
    const d=document.querySelector('.liloPianoPartie'),s=d.querySelector('[data-piano-score]'),r=d.querySelector('[data-piano-commandes]'),k=d.querySelector('[aria-label="Clavier de piano"]'),svg=s.querySelector('svg');
    const box=n=>{const b=n.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom}};
    return {score:box(s),rail:box(r),keyboard:box(k),svg:box(svg),scale:svg.getBoundingClientRect().height/svg.viewBox.baseVal.height,scroll:s.scrollWidth,railScroll:r.scrollWidth,railOverflow:getComputedStyle(r).overflowX,railWrap:getComputedStyle(r).flexWrap,
      note:liloPiano.essai.morceau().i(),marker:svg.querySelector('.cur').getAttribute('x')};
  });
  const first=await metrics();console.log('Piano initial : '+JSON.stringify(first));
  assert.ok(first.score.h>=200,JSON.stringify(first));
  assert.ok(first.svg.h>=220);
  assert.equal(first.railOverflow,'auto');assert.equal(first.railWrap,'nowrap');assert.ok(first.railScroll>=first.rail.w-1,'commands can scroll if needed');
  assert.equal(await rail.getByRole('button',{name:'Parler'}).count(),1);
  // Advance in exercise, then resize without rebuilding or resetting the score.
  await page.evaluate(()=>{const e=liloPiano.essai.morceau().etapes()[0];for(const z of e.N){liloPiano.touche(z.m,true);liloPiano.touche(z.m,false)}});
  const progress=await metrics();assert.equal(progress.note,1);
  for(const [w,h] of [[600,1024],[1280,720],[800,480],[1024,600]]){
    await page.setViewportSize({width:w,height:h});
    await page.waitForTimeout(100);
    const m=await metrics();assert.equal(m.note,progress.note);assert.equal(m.marker,progress.marker);
    assert.ok(m.score.bottom<=m.rail.y && m.rail.bottom<=m.keyboard.y+1,'no overlap '+JSON.stringify(m));
    assert.ok(Math.abs(m.keyboard.h-Math.max(150,Math.min(h*.37,330)))<=1,'keyboard dimensions unchanged '+JSON.stringify(m));
    assert.ok(m.svg.h>=220 && m.scroll>=m.score.w-1,JSON.stringify(m));
    console.log(w+'x'+h+' score='+Math.round(m.score.h)+' px; SVG='+Math.round(m.svg.h)+' px; keyboard='+Math.round(m.keyboard.h)+' px; note='+m.note);
  }
  assert.equal(await key.count(),1);
  assert.equal(await score.count(),1);
  assert.equal(await rail.locator('[data-lilo-game]').count(),1);
  assert.deepEqual(errors,[]);
  console.log('OK: partition, commandes, clavier inchangé, note courante conservée à chaque redimensionnement (Chromium).');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
