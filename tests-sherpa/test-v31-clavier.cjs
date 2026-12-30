/* V31 : clavier français local, dictées et orthographe. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'lilo-saisie.js'),'utf8');
const K=new Function(source+'\nreturn liloClavier')();
assert.deepEqual(K.change('ecrivions',0,1,'é'),{value:'écrivions',caret:1});
assert.deepEqual(K.change('écr',3,3,'←'),{value:'éc',caret:2});
assert.deepEqual(K.change('nous',4,4,'Espace'),{value:'nous ',caret:5});
assert.match(K.accentHint('ecrivions','écrivions'),/accent aigu/);
assert.match(K.accentHint('garcon','garçon'),/cédille/);
assert.equal(K.accentHint('écrivait','écrivions'),'');
assert.equal(K.accentHint('e\u0301crivions','écrivions'),'');
for(const [file,terms] of Object.entries({
 'index.html':['liloClavier.mount(field)','liloClavier.accentHint(v,x)','liloClavier.close(','lilo-saisie.js?v=31-clavier'],
 'college.html':['liloClavier.mount(field)','liloClavier.mount(document.getElementById(\'dictText\'))','liloClavier.accentHint(value,s.q.x)'],
 'dictation.js':['data-mode="stylet"','data-mode="clavier"','liloClavier.modes(','liloClavier.mount($(\'#penInput\')']
})){
 const s=fs.readFileSync(path.join(root,file),'utf8');for(const t of terms)assert(s.includes(t),file+' : '+t);
}
console.log('V31 clavier : insertion, sélection, accentuation et intégration des trois écrans OK');

const vm=require('node:vm');
const spoken=[],nodes=new Map(),section={isConnected:true,setAttribute(){},querySelector(k){if(!nodes.has(k))nodes.set(k,{checked:true,textContent:'',disabled:false});return nodes.get(k)},querySelectorAll(){return []},scrollIntoView(){},contains(){return true}};
const ctx=vm.createContext({console,document:{hidden:false,addEventListener(){},dispatchEvent(){return true},createElement(){return section}},Event:class{},CustomEvent:class{},setTimeout(){return 1},clearTimeout(){},musicVoice:{create(){return {start(){},cancel(){},dispose(){},check(){}}}},tessSound:{setup(){},stop(){},speak(t,done){spoken.push(t);done()}},tessDay:{summary(){return ''},intent(){return null}}});
vm.runInContext(fs.readFileSync(path.join(root,'tess-tutor.js'),'utf8')+'\nglobalThis.T=tessTutor;',ctx);
const T=ctx.T,m={subject:'Léo et toi',person:4,pronoun:'vous',verb:'mettre',tense:'Imparfait',presentNous:'mettons'};
const plan=T.conjugationPlan(m);assert.equal(plan.steps[0].answer,'vous');assert.equal(plan.steps[1].answer,'-iez');assert(!JSON.stringify(plan).includes('mettiez'));
assert.match(T.conjugationRetry(m,'mettions'),/terminaison de « nous »/);
assert.equal(T.conjugationPlan({...m,subject:'Paul et moi',person:3,pronoun:'nous'}).steps[0].answer,'nous');
let help=0;T.mount({host:{insertAdjacentElement(){}},topic:'Imparfait',subject:'Français',question:()=> 'Imparfait · mettre avec Léo et toi',markHelp(){help++},isDone:()=>false,safe:T.guard('mettiez'),conjugation:()=>m});
assert(T.feedback(false,false,T.conjugationRetry(m,'mettions')));
assert.match(spoken.at(-1),/Léo et toi/);
T.startVoice('nous');assert.match(spoken.at(-1),/maîtresse/);
T.startVoice('vous');assert.match(spoken.at(-1),/terminaison/);
T.startVoice('i e z');assert.match(spoken.at(-1),/radical/);
T.startVoice('ons');assert.match(spoken.at(-1),/Écris le verbe/);
assert(!spoken.join(' ').includes('mettiez'));
assert(help>=4);
assert(fs.readFileSync(path.join(root,'levels.js'),'utf8').includes('La maîtresse parle à Jade, qui est avec Léo'));
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('context=cur?.[6]?.conjugaison?.context'));
console.log('V31 français : contexte des interlocuteurs, dialogue guidé, pronom, terminaison et radical sans révéler le corrigé OK');

if(process.argv.includes('--browser'))(async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:980,height:600},hasTouch:true});
  await page.setContent('<form id=f><input id=a aria-label="Ta réponse"><button>Vérifier</button></form><div id=m><button data-mode=stylet>Stylet</button><button data-mode=clavier>Clavier</button></div><div id=ink><canvas></canvas></div><div id=txt><textarea id=b></textarea></div>');
  await page.addScriptTag({content:source+'\nwindow.K=liloClavier;'});
  await page.evaluate(()=>{window.submits=0;f.onsubmit=e=>{e.preventDefault();window.submits++};K.mount(a);K.mount(b,{open:true});K.modes(m,{stylet:ink,clavier:txt});});
  await page.locator('#f + .liloKeyboardHost').getByRole('button',{name:'Clavier AZERTY'}).click();
  const keyboard=page.locator('#f + .liloKeyboardHost .liloKeys');
  for(const key of ['é','c','r','i','v','i','o','n','s'])await keyboard.locator('[data-key="'+key+'"]').click();
  assert.equal(await page.locator('#a').inputValue(),'écrivions');
  assert.equal(await page.evaluate(()=>window.submits),0);
  await page.evaluate(()=>a.setSelectionRange(0,1));
  await keyboard.locator('[data-key="è"]').click();
  assert.equal(await page.locator('#a').inputValue(),'ècrivions');
  await keyboard.locator('[data-key="Maj"]').click();
  await page.evaluate(()=>a.setSelectionRange(0,1));
  await keyboard.locator('[data-key="é"]').click();
  assert.equal(await page.locator('#a').inputValue(),'Écrivions');
  await page.locator('#m [data-mode=clavier]').click();
  const k2=page.locator('#txt .liloKeys');
  for(const key of ['b','o','n','j','o','u','r','Espace','é','!'])await k2.locator('[data-key="'+key+'"]').click();
  assert.equal(await page.locator('#b').inputValue(),'bonjour é!');
  await page.locator('#m [data-mode=stylet]').click();
  assert(await page.locator('#ink').isVisible());assert(!await page.locator('#txt').isVisible());
  await page.locator('#m [data-mode=clavier]').click();
  assert.equal(await page.locator('#b').inputValue(),'bonjour é!');
  await page.locator('#txt').getByRole('button',{name:'Stylet / clavier système'}).click();
  assert.equal(await page.locator('#b').getAttribute('inputmode'),null);
  for(const width of [360,980]){await page.setViewportSize({width,height:600});await page.locator('#f + .liloKeyboardHost').getByRole('button',{name:'Clavier AZERTY'}).click();await page.locator('#f + .liloKeyboardHost').getByRole('button',{name:'Clavier AZERTY'}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
  console.log('V31 clavier navigateur : AZERTY, accents, majuscules, sélection, stylet/clavier sans perte de texte, clavier système et largeur écran OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
