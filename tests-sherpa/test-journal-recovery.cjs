const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const html=read('journal.html'),js=read('journal.js'),kt=read('tests-sherpa/LiloJournal.kt');
assert.match(kt,/journal-pin-v1:/);
assert.match(kt,/journal-parent-v1:/);
assert.match(kt,/recover_parent/);
assert.match(kt,/require\(unlocked==p\)/);
assert.doesNotMatch(js,/localStorage|indexedDB|fetch\(|console\.log/);
assert.match(html,/max-height:calc\(100dvh/);
class El{
 constructor(tag='DIV'){this.tagName=tag.toUpperCase();this.value='';this.type='text';this.hidden=false;this.children=[];this.textContent='';this.style={setProperty(){}};this.classList={toggle(){}};this.attrs={};this.clientHeight=450}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(){} append(...a){this.children.push(...a)} replaceChildren(...a){this.children=a} querySelector(selector){if(selector==='.dialog')return this.dialog??(this.dialog=new El());return null} querySelectorAll(){return this.children} blur(){} focus(){} getContext(){return {clearRect(){}}}
}
const els=new Map();
for(const m of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bid="([^"]+)"[^>]*>/gi)){
 const el=new El(m[1]);el.hidden=/\bhidden\b/.test(m[0]);el.type=/type="([^"]+)"/.exec(m[0])?.[1]||'text';els.set(m[2],el)
}
const $=id=>{assert.ok(els.has(id),id);return els.get(id)};
const fixture={pin:'1357',parent:null,key:'Abc_-'.repeat(8)+'abc',open:false,requests:[],reads:0};
const native={postMessage(raw){
 const q=JSON.parse(raw);fixture.requests.push(q.action);
 let r={id:q.id,status:'ok'};
 switch(q.action){
 case 'status':r.exists=true;r.parentConfigured=Boolean(fixture.parent);break;
 case 'recover':
  if(q.recovery!==fixture.key){r.status='denied';break}
  fixture.pin=q.pin;fixture.open=true;r.parentConfigured=Boolean(fixture.parent);break;
 case 'recover_parent':
  fixture.open=false;
  if(q.parentPin!==fixture.parent){r.status='denied';break}
  fixture.pin=q.pin;r.parentConfigured=true;break;
 case 'unlock':
  if(q.pin!==fixture.pin){r.status='denied';break}
  fixture.open=true;r.parentConfigured=Boolean(fixture.parent);break;
 case 'configure_parent':
  if(!fixture.open||(fixture.parent&&q.current!==fixture.parent&&q.current!==fixture.key)){r.status='denied';break}
  fixture.parent=q.parentPin;r.parentConfigured=true;break;
 case 'lock':fixture.open=false;break;
 case 'get':assert.ok(fixture.open,'page read while locked');fixture.reads++;r.value=JSON.stringify({date:'test',text:'une page fictive',strokes:[]});break;
 default:throw Error(q.action);
 }
 queueMicrotask(()=>native.onmessage({data:JSON.stringify(r)}));
}};
const context={StitchJournal:native,document:{getElementById:$,createElement:t=>new El(t),addEventListener(){}},location:{href:'https://test.invalid/journal.html?p=0'},URL,setTimeout,clearTimeout,queueMicrotask,ResizeObserver:class{observe(){} disconnect(){}},navigator:{clipboard:{readText:async()=>fixture.key.match(/.{1,4}/g).join(' ')}},window:{addEventListener(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
vm.runInNewContext(js,context);
const click=id=>$(id).onclick();
const fill=(id,v)=>{$(id).value=v;$(id).oninput?.()};
const enter=async pin=>{fill('pin',pin);await click('validate')};
const reset=async pin=>{await click('validate');await enter(pin);await enter(pin)};
(async()=>{
 $('auth').querySelector('.dialog').scrollTop=500;await click('openBtn');assert.equal($('auth').querySelector('.dialog').scrollTop,0);await click('forgot');
 assert.equal($('pinArea').hidden,true);assert.equal($('credentialArea').hidden,false);
 await click('pasteRecovery');assert.equal($('recoveryLength').textContent,'43 / 43');
 await click('showRecovery');assert.equal($('recoveryInput').type,'text');
 fill('recoveryInput','x'.repeat(43));await reset('2468');
 assert.equal($('credentialArea').hidden,false);assert.equal($('recoveryInput').value,'x'.repeat(43));assert.match($('authStatus').textContent,/incorrect/);
 await click('pasteRecovery');await reset('2468');
 assert.equal($('parentSetup').hidden,false);assert.equal($('book').hidden,true);assert.equal(fixture.reads,0);
 fill('parentPin','123456');fill('parentConfirm','123456');await click('saveParent');assert.match($('parentStatus').textContent,/sans suite/);
 fill('parentPin','629413');fill('parentConfirm','629414');await click('saveParent');assert.match($('parentStatus').textContent,/correspondent/);
 fill('parentConfirm','629413');await click('showParent');assert.equal($('parentPin').type,'text');
 await click('saveParent');assert.equal(fixture.parent,'629413');assert.equal($('parentPin').value,'');assert.equal($('parentPin').type,'password');assert.equal($('closed').hidden,false);assert.equal(fixture.open,false);assert.equal(fixture.reads,0);
 await click('openBtn');await click('forgot');assert.match($('credentialLabel').textContent,/six chiffres/);
 fill('recoveryInput','000000');await reset('3579');assert.match($('authStatus').textContent,/incorrect/);assert.equal($('recoveryInput').value,'000000');
 fill('recoveryInput','629413');await reset('3579');assert.equal(fixture.pin,'3579');assert.equal(fixture.reads,0);assert.equal(fixture.open,false);
 await click('openBtn');await enter('3579');assert.equal($('book').hidden,false);assert.equal(fixture.reads,2);
 await click('parentCode');assert.equal($('parentCurrentArea').hidden,false);fill('parentPin','837195');fill('parentConfirm','837195');
 await click('saveParent');assert.match($('parentStatus').textContent,/actuel/);
 fill('parentCurrent',fixture.key);await click('saveParent');assert.equal(fixture.parent,'837195');
 await click('parentCode');fill('parentCurrent','837195');fill('parentPin','174529');context.window.journalLock();assert.equal($('parentCurrent').value,'');assert.equal($('parentPin').value,'');assert.equal($('parentSetup').hidden,true);
 console.log('OK : ancien secours, oeil et collage, erreur préservée, configuration parent, reset sans ouvrir de page, rotation protégée, verrouillage des champs (pont natif simulé).');
})().catch(e=>{console.error(e);process.exitCode=1});
