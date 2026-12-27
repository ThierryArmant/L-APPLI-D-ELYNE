'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:720,height:480}});
  await page.setContent('<label>Musique <output id="out"></output><input id="volume" type="range" min="0" max="1" step=".05"></label>');
  await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../music-volume.js'),'utf8')});
  await page.evaluate(()=>{window.music=new Audio();window.exercise=new Audio();window.ctrl=musicVolume.create(music,document.querySelector('#volume'),document.querySelector('#out'))});
  const get=()=>page.evaluate(()=>({music:music.volume,exercise:exercise.volume,level:ctrl.get(),shown:document.querySelector('#out').textContent}));
  assert.deepEqual(await get(),{music:.7,exercise:1,level:.7,shown:'70 %'});
  await page.locator('#volume').focus();await page.keyboard.press('Home');assert.equal((await get()).music,0);
  await page.keyboard.press('End');assert.equal((await get()).music,.7);
  await page.evaluate(()=>{ctrl.set(.4);ctrl.duck();ctrl.adjust(.1)});assert.equal((await get()).music,.18);
  await page.evaluate(()=>ctrl.restore());assert.deepEqual(await get(),{music:.5,exercise:1,level:.5,shown:'50 %'});
  await page.evaluate(()=>{music.volume=1});
  await page.waitForFunction(()=>music.volume===.5);assert.equal((await get()).exercise,1);
  await page.evaluate(()=>{ctrl.set(1);ctrl.beforePlay()});assert.equal((await get()).music,.7);
  console.log('Chromium : vrai HTMLAudioElement, limite 70 %, clavier/curseur et volume des exercices intact.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
