const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const js=read('journal.js'),html=read('journal.html'),native=read('tests-sherpa/LiloJournal.kt'),activity=read('tests-sherpa/PilotActivity.kt');
new (require('node:vm').Script)(js);
assert.match(html,/Ton code secret/);assert.match(html,/Fermer le journal/);assert.match(read('index.html'),/liloHomeV20\.worlds\(/);assert.match(read('lilo-home-v20.js'),/Mon journal secret/);assert.match(read('lilo-home-v20.js'),/openPrivateJournal\(\)/);
assert.match(native,/AndroidKeyStore/);assert.match(native,/AES\/GCM\/NoPadding/);assert.match(native,/recovery/);assert.match(native,/AtomicFile/);assert.match(native,/fun lock\(\)/);
assert.doesNotMatch(js,/localStorage|indexedDB|fetch\(|console\.log/);assert.match(activity,/FLAG_SECURE/);assert.match(activity,/closeJournal\(\)/);assert.match(activity,/journal\.handle\(obj\)/);
assert.ok(fs.statSync(path.join(root,'journal-chevaux.webp')).size>1000);
console.log('Journal : structure, verrouillage, séparation du stockage web et assets OK (tests statiques; Android non testé).');

