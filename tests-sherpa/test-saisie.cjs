// La barre de question reste visible quand le clavier monte, et la question s'affiche au-dessus de la réponse.
// CHROMIUM=… NODE_PATH=… node tests-sherpa/test-saisie.cjs
const {chromium}=require('playwright'),assert=require('assert'),http=require('http'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),T={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css'};
const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(e?'':d)})});
srv.listen(0,async()=>{const U='http://127.0.0.1:'+srv.address().port,b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});let code=0;try{
 for(const [page,champ,cible] of [['index.html','#voiceText','#voiceStatus'],['college.html','#ctText','#ctReply']]){const p=await(await b.newContext({viewport:{width:1280,height:740}})).newPage();await p.addInitScript(()=>{for(const k of ['webkitSpeechRecognition','SpeechRecognition'])Object.defineProperty(window,k,{value:undefined})});await p.goto(U+'/'+page);await p.waitForTimeout(1500);
  // Barre d'essai : le module seul, avec un vrai champ dans une fenêtre modale.
  await p.evaluate(()=>{const d=document.createElement('dialog');d.id='essai';d.innerHTML='<div class="liloLessonStage"><p id="rep">Réponse</p></div><div style="height:900px"></div><form><input class="liloSaisie"><button type="button">OK</button></form>';document.body.append(d);d.showModal();document.activeElement?.blur?.()});await p.waitForTimeout(200);
  await p.focus('#essai .liloSaisie');await p.setViewportSize({width:1280,height:330});await p.waitForTimeout(400);let r=await p.locator('#essai .liloSaisie').boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=330,page+' : champ visible au-dessus du clavier');assert.ok(await p.evaluate(()=>liloSaisie.flottante()));
  await p.setViewportSize({width:1280,height:740});await p.waitForTimeout(400);assert.ok(!await p.evaluate(()=>liloSaisie.flottante()),page+' : la barre reprend sa place');
  await p.evaluate(()=>liloSaisie.question(document.querySelector('#rep'),'pourquoi le ciel est bleu'));assert.equal(await p.evaluate(()=>document.querySelector('#essai .liloMaQuestion').lastChild.data),'Pourquoi le ciel est bleu');assert.ok(await p.evaluate(()=>{const q=document.querySelector('#essai .liloMaQuestion'),s=document.querySelector('#essai .liloLessonStage');return q.nextElementSibling===s}));
  await p.evaluate(()=>liloSaisie.question(document.querySelector('#rep'),''));assert.equal(await p.locator('#essai .liloMaQuestion').count(),0);
  assert.equal(await p.evaluate(c=>document.querySelectorAll(c).length,champ),1);assert.equal(await p.evaluate(c=>document.querySelectorAll(c).length,cible),1);await p.close()}
 console.log('Barre de question : OK')}catch(e){console.error(e);code=1}await b.close();srv.close();process.exit(code)});
