/* V24: exact catalogue, real WAV bank (if generated), simulated WebView/worker.
 * A known tap must not enqueue synthesis even if a previous inference is busy. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {catalog}=require('./game-audio-catalog.cjs'),rows=catalog(root),key=(locale,text,slow=false)=>JSON.stringify([locale,slow,text]);
const known=new Set(rows.map(r=>r.key));
for(const [locale,word] of [['en-GB','dog'],['en-GB','apple'],['en-GB','teddy bear'],['es-ES','el perro'],['en-GB','He'],['en-GB','My name is Lilo.'],['es-ES','¿Cómo estás?']])assert(known.has(key(locale,word)),word);
assert(known.has(key('en-GB','My name is Lilo.',true)));
assert(known.has(key('fr-FR','Bravo !')));
const bank=path.join(root,'lang-game-audio'),manifestPath=path.join(bank,'manifest.json');
let manifest={version:1,clips:Object.fromEntries(rows.map((r,i)=>[r.key,i.toString(16).padStart(24,'0')+'.wav']))};
if(fs.existsSync(manifestPath)){
 manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 assert.equal(manifest.version,1);assert.deepEqual(new Set(Object.keys(manifest.clips)),known);
 assert.equal(new Set(Object.values(manifest.clips)).size,rows.length);
 for(const name of Object.values(manifest.clips)){
  assert(/^[a-f0-9]{24}\.wav$/.test(name));
  const wav=fs.readFileSync(path.join(bank,name));assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');assert(wav.length>44);
 }
 console.log(rows.length+' completed WAV files checked against the exact catalogue');
}
// Real game IIFE, simplified DOM. Hover is intentionally debounced; clicks are not.
const source=fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8'),start=source.indexOf('const liloJeux=(()=>{'),end=source.indexOf('\n})();',start);
let evts=[],timers=new Map(),seq=0;
class Evt{constructor(type,o={}){this.type=type;this.detail=o.detail;this.cancelable=o.cancelable}preventDefault(){if(this.cancelable)this.defaultPrevented=true}}
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.style={cssText:''};this.dataset={};this.handlers={};this.parent=null;this.textContent='';this.hidden=false;this.open=false}
 get isConnected(){return this===doc.body||!!this.parent?.isConnected}
 setAttribute(k,v){this[k]=v}
 append(...nodes){for(const node of nodes){node.remove();node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const n of this.children)n.parent=null;this.children=[];this.append(...nodes)}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
 fire(type,extra={}){for(const fn of this.handlers[type]||[])fn({pointerType:'pen',...extra})}
 showModal(){this.open=true}close(){this.open=false;this.fire('close')}
 animate(){return {}}cloneNode(){const n=new El(this.tagName);n.textContent=this.textContent;return n}
 getBoundingClientRect(){return {left:0,top:0,width:20,height:20,right:20,bottom:20}}
}
const doc={body:null,hidden:false,createElement:t=>new El(t),addEventListener(){},dispatchEvent(e){if(e.type==='lilo-jeu-prononce'){evts.push(e.detail);e.preventDefault()}return !e.defaultPrevented}};doc.body=new El('body');
const env=vm.createContext({Intl,document:doc,window:{addEventListener(){}},Event:Evt,CustomEvent:Evt,localStorage:{getItem:()=>null,setItem(){}},setTimeout:(fn,delay)=>{timers.set(++seq,{fn,delay});return seq},clearTimeout:id=>timers.delete(id)});
vm.runInContext(source.slice(start,end+6)+';globalThis.J=liloJeux;',env);
const flatten=n=>[n,...n.children.flatMap(flatten)];
for(const id of ['a-animaux','a-nourriture','a-maison','e-mots']){
 evts=[];env.J.ouvrir(id);const A=env.J.etat(),j=A.j;
 const img=flatten(A.zone).find(e=>e.tagName==='BUTTON'&&!/[\p{L}\p{N}]/u.test(e.textContent)&&e.textContent);
 assert(img,id+' has a pictogram');
 const expected=j.d.l.find(([a])=>a===img.textContent)[1];
 const before=evts.length;img.onclick();
 assert.equal(evts.length,before+1,'immediate event on pictogram '+id);
 assert.equal(evts.at(-1).texte,expected);assert(known.has(key(evts.at(-1).langue,expected)));
 // Different game: memory mode must not say hidden answers on hover.
 env.J.fermer();env.J.ouvrir(id);const B=env.J.etat(),mode=flatten(B.main).find(e=>e.textContent.includes('Mode mémoire'));mode.onclick();
 const hidden=flatten(B.zone).find(e=>e.textContent==='❔');assert(hidden);
 evts=[];hidden.fire('pointerenter');for(const [tid,t] of [...timers])if(t.delay===300){timers.delete(tid);t.fn()}assert.equal(evts.length,0);
 hidden.onclick();assert.equal(evts.length,1,'revealed card only');
 env.J.fermer();
}
console.log('Pictograms: immediate correct word; concealed memory cards remain silent');
// Runtime V24 independent audio route, not a physical latency benchmark.
(async()=>{
 const plays=[],workers=[],requests=[],ends=[],states=[],decodes=[];let checks=0,defer=null,listener={};
 const flush=()=>new Promise(r=>setImmediate(r));
 const flushMany=async()=>{for(let i=0;i<5;i++)await flush()};
 class AC{
  constructor(){this.state='running';this.currentTime=1;this.destination={}}
  createBufferSource(){const node={playbackRate:{},connect(){},start(at){node.at=at;plays.push(node)},stop(){node.stopped=true;node.onended?.()}};return node}
  createGain(){return {gain:{},connect(){}}}
  createBuffer(ch,len,sr){return {duration:len/sr,length:len,numberOfChannels:ch,copyToChannel(){}}}
  async decodeAudioData(bytes){decodes.push(bytes.byteLength);return {duration:.25,length:100,numberOfChannels:1}}
 }
 class Worker{
  constructor(){this.posts=[];workers.push(this)}
  postMessage(m){this.posts.push(m)}
  terminate(){this.terminated=true}
 }
 const ctx=vm.createContext({URL,location:{href:'https://appassets.androidplatform.net/assets/carnet/index.html'},window:{AudioContext:AC},document:{hidden:false,addEventListener:(event,fn)=>listener[event]=fn,dispatchEvent(){}},Event:Evt,performance:{now:()=>1},console:{info(){}},tessIndicator:{setSpeech:p=>states.push(p)},Worker,caches:{open:async()=>{checks++;return {match:async()=>true}}},fetch:async url=>{
  assert(url.startsWith('https://appassets.androidplatform.net/assets/carnet/lang-game-audio/'));requests.push(url);
  if(url.endsWith('manifest.json'))return {ok:true,json:async()=>manifest};
  if(defer)await defer;
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(100)};
 }});
 vm.runInContext(fs.readFileSync(path.join(root,'tess-sound.js'),'utf8')+';globalThis.S=tessSound;',ctx);
 const S=ctx.S;
 S.speak('A long French response',e=>ends.push(['old',e]));await flushMany();assert.equal(workers.length,1);assert.equal(checks,1);
 const oldJob=workers[0].posts[0].id;
 S.speak('dog',e=>ends.push(['dog',e]),undefined,{locale:'en-GB',gameClip:true});await flushMany();
 assert.equal(plays.length,1);assert.equal(checks,1,'no B3 pack check on known clip');assert.equal(workers[0].posts.filter(p=>p.text).length,1,'no queued synthesis');
 // Cancelled worker failure may not stop an independent known clip.
 workers[0].onerror();assert.equal(plays[0].stopped,undefined);plays[0].onended();assert.deepEqual(ends.at(-1),['dog',null]);
 const initial=decodes.length;
 S.speak('dog',()=>{},undefined,{locale:'en-GB',gameClip:true});await flushMany();assert.equal(decodes.length,initial,'replay decoded RAM clip');plays.at(-1).onended();
 S.speak('ignored',e=>ends.push(['pair',e]),undefined,{gameClip:true,parts:[{locale:'es-ES',text:'el perro'},{locale:'fr-FR',text:'Bravo !'}]});await flushMany();
 const [first,second]=plays.slice(-2);assert.equal(second.at,first.at+first.buffer.duration);first.onended();assert.notEqual(ends.at(-1)[0],'pair');second.onended();assert.deepEqual(ends.at(-1),['pair',null]);
 // Rapid clicks: earlier asynchronous decode cannot start after the newer tap.
 let resolve;defer=new Promise(r=>resolve=r);const before=plays.length;
 S.speak('apple',()=>{},undefined,{locale:'en-GB',gameClip:true});await flushMany();
 defer=null;S.speak('dog',()=>{},undefined,{locale:'en-GB',gameClip:true});await flushMany();resolve();await flushMany();assert.equal(plays.length,before+1);
 // Hidden app stops in-flight clip and prevents later playback.
 ctx.document.hidden=true;listener.visibilitychange();assert(plays.at(-1).stopped);ctx.document.hidden=false;
 S.speak('an unlisted word',()=>{},undefined,{locale:'en-GB',gameClip:true});await flushMany();assert.equal(workers.at(-1).posts.at(-1).locale,'en-GB');assert.equal(checks,2);
 S.stop();assert.equal(workers.at(-1).posts.at(-1).type,'cancel');
 console.log('Known tap bypasses blocked worker, cached replay, bilingual order, quick taps, hide, correct-language fallback: OK');
})().catch(error=>{console.error(error);process.exitCode=1});
