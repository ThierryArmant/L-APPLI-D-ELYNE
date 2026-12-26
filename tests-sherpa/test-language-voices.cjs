/* V20 language integration test. Real JS logic with simulated DOM/audio backend.
   No microphone, external request or real model loading. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const prefs=new Map(),seq=[],timers=new Map();let tick=0;
class Event {constructor(type,options={}){this.type=type;this.detail=options.detail;this.cancelable=options.cancelable;this.defaultPrevented=false}preventDefault(){if(this.cancelable)this.defaultPrevented=true}}
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.style={cssText:''};this.dataset={};this.handlers={};this.parent=null;this.textContent='';this.hidden=false;this.open=false}
 get isConnected(){return this===doc.body||!!this.parent?.isConnected}
 setAttribute(k,v){this[k]=v}
 append(...nodes){for(const node of nodes){node.remove();node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes)}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
 fire(type,extra={}){for(const fn of this.handlers[type]||[])fn({pointerType:'pen',...extra})}
 showModal(){this.open=true}close(){this.open=false;this.fire('close')}
 animate(){return {}}
 setPointerCapture(){}
 cloneNode(){const n=new Element(this.tagName);n.textContent=this.textContent;return n}
 getBoundingClientRect(){return {left:0,top:0,width:20,height:20,right:20,bottom:20}}
}
const doc={body:null,hidden:false,createElement:t=>new Element(t),addEventListener(){},dispatchEvent(e){if(e.type==='lilo-jeu-prononce'){seq.push(e.detail);e.preventDefault()}return !e.defaultPrevented}};doc.body=new Element('body');
let ctx=vm.createContext({Intl,document:doc,window:{addEventListener(){}},Event,CustomEvent:Event,localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)},setTimeout:(fn,delay)=>{timers.set(++tick,{fn,delay});return tick},clearTimeout:id=>timers.delete(id)});
const run=names=>vm.runInContext(names.map(read).join('\n')+'\nglobalThis.J=liloJeux;globalThis.K=stitchKnowledge;globalThis.parts=languageSpeechParts;globalThis.opts=languageGameOptions;',ctx);
run(['english-course.js','spanish-course.js','tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js']);
const plain=x=>JSON.parse(JSON.stringify(x));
const flush=delay=>{for(const [id,t] of [...timers])if(t.delay===delay){timers.delete(id);t.fn()}};
const flatten=n=>[n,...n.children.flatMap(flatten)];
const words=s=>String(s).replace(/[^\p{L}\p{N}\s’'.,!?¿¡-]/gu,'').replace(/\s+/g,' ').trim();
const games=ctx.J.jeux().filter(j=>['Anglais','Espagnol'].includes(j.mat));
assert.equal(games.length,8);
for(const j of games){
 seq.length=0;ctx.J.ouvrir(j.id);const A=ctx.J.etat();assert(A,j.id);assert.equal(seq.length,1,j.id+' intro');
 assert.deepEqual(plain(seq[0].parts.map(p=>p.locale)),['fr-FR',j.mat==='Anglais'?'en-GB':'es-ES']);
 assert(seq[0].parts.every(p=>p.text.length>10));ctx.J.fermer();
}
seq.length=0;ctx.J.ouvrir('a-pronoms');let A=ctx.J.etat();
assert.match(seq[0].parts[0].text,/pronoms personnels/i);assert.match(seq[0].parts[1].text,/He, she, it or they/);
const current=A.main.children[0],word=words(current.textContent);
current.fire('pointerenter');flush(300);assert.equal(seq.at(-1).texte,word);assert.equal(seq.at(-1).langue,'en-GB');assert(!A.trad.hidden);assert.match(A.trad.textContent,/ — /);assert.equal(A.n,0);assert.equal(A.bon,0);
const boxes=A.zone.children[0].children;const it=boxes.find(b=>b.children[0].textContent==='It');
const before=seq.length;it.fire('pointerenter',{pointerType:'touch'});flush(300);assert.equal(seq.length,before,'touch is not hover');
it.fire('pointerenter');flush(300);assert.equal(seq.at(-1).texte,'It');assert.match(A.trad.textContent,/chose/);assert.equal(A.n,0);
it.onclick();assert.equal(seq.at(-1).parts[0].locale,'en-GB');assert.match(seq.at(-1).parts[0].text,/^It\b/);assert.equal(seq.at(-1).parts[1].locale,'fr-FR');
ctx.J.fermer();
seq.length=0;ctx.J.ouvrir('e-mots');A=ctx.J.etat();const button=flatten(A.zone).find(e=>e.tagName==='BUTTON'&&/^[a-záéíóúñ]/i.test(e.textContent));
assert(button);button.fire('pointerenter');flush(300);assert.equal(seq.at(-1).langue,'es-ES');assert(!A.trad.hidden);assert.equal(A.n,0);
button.onclick();assert.equal(seq.at(-1).langue,'es-ES');ctx.J.fermer();
seq.length=0;ctx.J.ouvrir('a-phrases');A=ctx.J.etat();const wb=flatten(A.zone).find(e=>e.tagName==='BUTTON'&&/^[a-z]/i.test(e.textContent));assert(wb);wb.onclick();assert.equal(seq.at(-1).langue,'en-GB');assert.equal(seq.at(-1).texte,wb.textContent);ctx.J.fermer();
assert.deepEqual(plain(ctx.parts('Que signifie « The weather » ?', {lang:'en',audio:'The weather'})),[{text:'Que signifie',locale:'fr-FR'},{text:'The weather',locale:'en-GB'}]);
assert.deepEqual(plain(ctx.parts('Que signifie « el perro » ?', {lang:'es',audio:'el perro'})),[{text:'Que signifie',locale:'fr-FR'},{text:'el perro',locale:'es-ES'}]);
assert.deepEqual(plain(ctx.parts('Écoute le mot.',{lang:'en',audio:'dog',listen:true})),[{text:'Écoute le mot.',locale:'fr-FR'}]);
assert.equal(ctx.opts({parts:[{locale:'fr-FR',text:'bonjour'},{locale:'xx-ZZ',text:'bad'}]}),null);
for(const [f,isPrimary] of [['index.html',true],['college.html',false]]){
 const html=read(f),handler=html.split('\n').find(l=>l.includes("document.addEventListener('lilo-jeu-prononce'"));assert(handler,f);
 const calls=[];let cb,allowed=true,open=true,suspended=false;
 const env=vm.createContext({languageGameOptions:ctx.opts,document:{hidden:false,querySelector:s=>s==='header'?{inert:false}:null,addEventListener:(type,fn)=>cb=fn},profileLock:{canEdit:()=>allowed},active:1,permitted:()=>allowed,liloV19:{active:()=>open},conversationSpoken:true,voice:{cancel(){}},suspendWake:()=>suspended=true,suspend:()=>suspended=true,tessReply:(t,d,o)=>{calls.push(o);d()},reply:(t,o)=>{calls.push(o);o.onComplete?.()}});
 vm.runInContext(handler,env);
 let finished=0;
 const e=new Event('lilo-jeu-prononce',{cancelable:true,detail:{parts:[{locale:'fr-FR',text:'Consigne'},{locale:'en-GB',text:'Instructions'}],done:()=>finished++}});cb(e);assert(e.defaultPrevented);assert(suspended);assert.equal(finished,1);assert.deepEqual(plain(calls[0].parts.map(p=>p.locale)),['fr-FR','en-GB']);
 allowed=false;cb(e);assert.equal(calls.length,1,'profile lock');allowed=true;open=false;cb(e);assert.equal(calls.length,1,'closed game');
 assert(html.includes('languageVoiceOptions(school.langue)')&&html.includes('languageMeta:()=>'),f);
}
console.log('8 jeux : consignes bilingues, survol/toucher, traduction, garde profil, question cachée : OK');

(async()=>{
 const loads=[],phonemes=[],messages=[],sessions=[];let modelLang='';
 const configs={'fr-FR':{espeak:{voice:'fr-fr'},audio:{sample_rate:22050}},'en-GB':{espeak:{voice:'en-gb'},audio:{sample_rate:22050}},'es-ES':{espeak:{voice:'es'},audio:{sample_rate:22050},speaker_id_map:{F:2}}};
 const self={location:{href:'https://appassets.androidplatform.net/assets/carnet/tess-engine-worker.js'},postMessage:d=>messages.push(d)};
 const env=vm.createContext({self,URL,importScripts(){},fetch:async str=>{
  assert(str.startsWith('https://appassets.androidplatform.net/'),'local only');
  if(str.endsWith('piper_phonemize.data'))return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};
  const locale=str.match(/language-voices\/([^/]+)\//)?.[1];if(!configs[locale])return {ok:false};
  if(str.endsWith('voice.json'))return {ok:true,json:async()=>configs[locale]};
  modelLang=locale;loads.push(locale);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};
 },ort:{env:{wasm:{}},Tensor:class {constructor(type,data){this.data=data}},InferenceSession:{create:async()=>{const s={locale:modelLang,inputNames:modelLang==='es-ES'?['sid']:[],released:false,release:async()=>{s.released=true},run:async feeds=>{if(s.locale==='es-ES')assert.equal(feeds.sid.data[0],2n);return {output:{data:new Float32Array([.1,.2])}}}};sessions.push(s);return s}}},createPiperPhonemize:async o=>({callMain:args=>{phonemes.push([args[1],JSON.parse(args[3])[0].text]);o.print(JSON.stringify({phoneme_ids:[1,2]}))}})});
 vm.runInContext(read('tess-engine-worker.js')+'\nglobalThis.wait=()=>queue;',env);
 self.onmessage({data:{id:42,text:'ignored',parts:[{locale:'fr-FR',text:'Bonjour.'},{locale:'en-GB',text:'Hello.'},{locale:'es-ES',text:'Hola.'}]}});
 await env.wait();assert.deepEqual(loads,['fr-FR','en-GB','es-ES']);assert.deepEqual(phonemes.map(x=>x[0]),['fr-fr','en-gb','es']);assert.equal(messages.filter(x=>x.type==='chunk').length,3);assert.equal(messages.filter(x=>x.type==='done').length,1);assert(!messages.at(-1).error);assert(sessions[0].released&&sessions[1].released&&!sessions[2].released);
 const oldLoads=loads.length;self.onmessage({data:{id:43,parts:[{locale:'es-AR',text:'Hola'}]}});await env.wait();assert(messages.at(-1).error);assert.equal(loads.length,oldLoads,'unsupported locale cannot fall back');
 self.onmessage({data:{id:44,parts:[{locale:'fr-FR',text:'Bonjour'},{locale:'en-GB',text:'Hello'}]}});self.onmessage({data:{type:'cancel',id:44}});await env.wait();assert(messages.at(-1).cancelled);assert.equal(loads.length,oldLoads);
 console.log('Worker réel, backend simulé : modèles et phonèmes par langue, locutrice espagnole, annulation et refus de locale inconnue : OK');
})().catch(error=>{console.error(error);process.exitCode=1});
