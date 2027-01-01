const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2],built=path.join(root,'..','lilo-start-v14.html'),source=path.join(root,'tests-sherpa','native-start-v14.html'),boot=fs.readFileSync(fs.existsSync(source)?source:built,'utf8'),script=boot.match(/<script>([\s\S]*?)<\/script>/)[1];
const scope='https://appassets.androidplatform.net/assets/carnet/',expected=scope+'sw.js?native=31r6';
async function check(oldScript){
 const events=[],status={},retry={},reg={scope,active:{scriptURL:oldScript?scope+oldScript:expected,state:'activated'},async unregister(){events.push('unregister')}};
 const sw={async getRegistration(url){assert.equal(url,scope);return reg},async register(url,options){events.push('register');assert.equal(url,expected);assert.equal(options.scope,scope);assert.equal(options.updateViaCache,'none');return {active:{scriptURL:expected,state:'activated'}}}};
 const context=vm.createContext({URL,Date,Promise,setTimeout,clearTimeout,document:{getElementById:id=>id==='status'?status:retry},navigator:{serviceWorker:sw},location:{origin:'https://appassets.androidplatform.net',replace:url=>{events.push('open');assert.equal(url,scope+'index.html')}}});
 await Promise.resolve(vm.runInContext(script,context));
 if(!events.includes('open'))await new Promise(resolve=>setTimeout(resolve,300));
 assert.equal(retry.hidden,undefined,status.textContent||'bootstrap sans erreur');
 assert.deepEqual(events,oldScript?['unregister','register','open']:['open']);
}
(async()=>{await check('sw.js');await check('sw.js?native=23');await check('sw.js?native=24');await check('sw.js?native=25');await check('sw.js?native=26');await check('sw.js?native=27');await check('sw.js?native=27r2');await check('sw.js?native=28');await check('sw.js?native=29');await check('sw.js?native=30');await check('sw.js?native=31');await check(false);assert(!/localStorage\.clear|indexedDB\.deleteDatabase|caches\.delete/.test(script));assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('sw.js?native=31r6'));const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert(sw.includes('if(nativeAPK){await self.skipWaiting();return}'));assert(sw.includes('if(files.includes(f)&&!nativeAPK)'));assert(sw.includes("'tess-b3:'+root"));console.log('Démarrage natif V31 : migration du worker, version fraîche et maintien des données : OK')})().catch(e=>{console.error(e);process.exitCode=1});
