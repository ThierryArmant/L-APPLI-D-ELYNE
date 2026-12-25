const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2],boot=fs.readFileSync(path.join(root,'..','lilo-start-v14.html'),'utf8'),script=boot.match(/<script>([\s\S]*?)<\/script>/)[1];
const scope='https://appassets.androidplatform.net/assets/carnet/',expected=scope+'sw.js?native=16';
async function check(old){
 const events=[],status={},retry={},reg={scope,active:{scriptURL:old?scope+'sw.js':expected,state:'activated'},async unregister(){events.push('unregister')}};
 const sw={async getRegistration(url){assert.equal(url,scope);return reg},async register(url,options){events.push('register');assert.equal(url,expected);assert.equal(options.scope,scope);assert.equal(options.updateViaCache,'none');return {active:{scriptURL:expected,state:'activated'}}}};
 const context=vm.createContext({URL,Date,setTimeout,document:{getElementById:id=>id==='status'?status:retry},navigator:{serviceWorker:sw},location:{origin:'https://appassets.androidplatform.net',replace:url=>{events.push('open');assert.equal(url,scope+'index.html')}}});
 await vm.runInContext(script,context);
 assert.deepEqual(events,old?['unregister','register','open']:['open']);
}
(async()=>{await check(true);await check(false);assert(!/localStorage\.clear|indexedDB\.deleteDatabase|caches\.delete/.test(script));assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('sw.js?native=16'));const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert(sw.includes('if(nativeAPK){await self.skipWaiting();return}'));assert(sw.includes('if(files.includes(f)&&!nativeAPK)'));assert(sw.includes("'tess-b3:'+root"));console.log('Démarrage natif V16 : migration du worker, version fraîche et maintien des données : OK')})().catch(e=>{console.error(e);process.exitCode=1});
