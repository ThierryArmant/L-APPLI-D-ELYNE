const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const browserContext=options=>vm.createContext({URL,URLSearchParams,Promise,...options});
const root=process.argv[2]; const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const sent=[];const bridge={postMessage:s=>sent.push(JSON.parse(s))};
const context=browserContext({StitchNative:bridge,Date,JSON});
vm.runInContext(read('tess-local-asr.js')+'\nglobalThis.asr=tessRecognition;',context);
vm.runInContext(read('tess-wake.js')+'\nglobalThis.wake=tessWake;',context);
assert.equal(context.wake.match('Stitch'),'');assert.equal(context.wake.match('Coucou Stich'),'');assert.equal(context.wake.match('Coco stitu'),'');assert.equal(context.wake.match('Stitch joue Santa'),'joue Santa');assert.equal(context.wake.match('Tess'),'');assert.equal(context.wake.match('je mange un sandwich'),null);
assert.equal(context.wake.control('Stitch fais dodo'),'sleep');
const r=new (context.asr.engine())();let started=0,ended=0,result='';
r.onstart=()=>started++;r.onend=()=>ended++;r.onresult=e=>result=Array.from(e.results,x=>x[0].transcript).join(' ');
r.start();const id=sent.at(-1).id;
const evt=(type,text='')=>bridge.onmessage({data:JSON.stringify({id,type,text})});
evt('start');evt('partial','joue');evt('final','joue Santa');r.stop();evt('end');
assert.equal(started,1);assert.equal(ended,1);assert.equal(result,'joue Santa');assert.equal(sent.at(-1).action,'stop');
const standby=new (context.asr.engine())();standby.wakeKeyword=true;let seen=[];let pulses=0;standby.onheartbeat=()=>pulses++;standby.onresult=e=>seen.push(Array.from(e.results,x=>x[0].transcript));standby.start();assert.equal(sent.at(-1).wake,true);const sid=sent.at(-1).id;for(const [type,text] of [['final','musique ambiante'],['heartbeat',''],['final','Stitch']])bridge.onmessage({data:JSON.stringify({id:sid,type,text})});assert.deepEqual(seen,[['musique ambiante'],['Stitch']]);assert.equal(pulses,1);standby.abort();
console.log('Tests pont natif, dialogues et réveil Stitch : OK');

(async()=>{
 const events=[],phases=[],recognizers=[];
 class Fake {constructor(){recognizers.push(this)}start(){this.onstart?.()}abort(){}stop(){this.onend?.()}}
 const recognizer={engine:()=>Fake,supported:()=>true,available:async()=>'available',isVosk:()=>false,hasSpeechTiming:()=>true};
 const env=browserContext({tessRecognition:recognizer,setTimeout,clearTimeout,Date});
 vm.runInContext(read('tess-wake.js')+'\nglobalThis.w=tessWake;',env);
 const ctl=env.w.create({allowed:()=>true,onWake:x=>events.push(x),onState:s=>phases.push(s.phase)});
 const emit=x=>{const r=recognizers.at(-1),part=Object.assign([{transcript:x}],{isFinal:true});r.onresult({resultIndex:0,results:[part]})};
 ctl.enable();await new Promise(r=>setTimeout(r,5));emit('Stitch ouvre les mathématiques');await ctl.resume();emit('les additions');ctl.endDialogue();await ctl.resume();emit('je mange un sandwich');ctl.disable();
 assert.deepEqual(events,['ouvre les mathematiques','les additions']); assert(phases.includes('dialogue'));
 console.log('Dialogue sans nouveau prénom et retour en veille : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

const aiEnv=browserContext({StitchAI:{postMessage(){}},setTimeout,clearTimeout,Date,JSON});
vm.runInContext(read('music-voice.js')+'\nglobalThis.ai=stitchAI;',aiEnv);
const choices=Array.from(aiEnv.ai.shortlist('jou luan',['joue louane','joue soprano','supprime profil'],()=>true));assert.equal(choices[0],'joue louane');assert(!choices.includes('supprime profil'));console.log('Choix IA local borné au catalogue : OK');

const tutorEnv=browserContext({});
vm.runInContext(read('tess-study.js')+'\n'+read('tess-tutor.js')+'\n'+read('music-voice.js')+'\nglobalThis.school=tessStudy;globalThis.tutor=tessTutor;globalThis.music=musicVoice;',tutorEnv);
const catalog=Array.from({length:12},(_,i)=>({g:'CM2',s:'Mathématiques',id:'table:'+(i+1),title:'Table de '+(i+1)})).concat(['Présent','Imparfait','Futur','Passé composé','Verbe'].map((title,i)=>({g:'CM2',s:'Français',id:'skill:1:'+i,title})));
for(const raw of ['donne moi la table de sept','donne moi la table de cette','donne moi la table de sete','récite moi la table de 7']){
 const r=tutorEnv.school.resolve(raw,'CM2',catalog);assert.equal(r.id,'table:7');assert.equal(r.mode,'read');
}
assert.equal(tutorEnv.school.resolve('interroge moi sur la table de cette','CM2',catalog).mode,'oral');
assert.equal(tutorEnv.school.resolve('interroge moi sur les verbes','CM2',catalog).choices.length,5);
for(const [raw,value] of [['cette','7'],['quarante deux','42'],['trois cent vingt sept','327'],['deux mille quarante','2040'],['ouvre les maths',null]])assert.equal(tutorEnv.tutor.oralCandidate(raw,{numeric:true}),value);
assert.equal(tutorEnv.tutor.oralCandidate('réponse numéro deux',{choices:['mange','manges']}),'manges');
assert.equal(tutorEnv.tutor.oralCandidate('mange',{choices:['mange','manges']}),null);
const artists=['Santa','Louane','Soprano','KATSEYE','Taylor Swift','BLACKPINK','Héléna','Imagine Dragons','Dua Lipa','Nathan Evans'];
const tracks=artists.map(artist=>({artist,title:'Exemple '+artist,filename:artist+' - Exemple.mp3'}));
for(const [raw,artist] of [['jou santa','Santa'],['joue senta','Santa'],['mets du luan','Louane'],['joue soprano','Soprano'],['joue cat sai','KATSEYE'],['écoute taylor souift','Taylor Swift'],['mets black pinque','BLACKPINK'],['joue elena','Héléna'],['joue imagine dragon','Imagine Dragons'],['joue doua lipa','Dua Lipa'],['joue wellerman','Nathan Evans']]){
 const r=tutorEnv.music.parse(raw,tracks);assert.equal(r.type,'group',raw);assert.equal(artists[r.index],artist,raw);
}
console.log('Tests contexte scolaire, réponses orales et variantes artistes : OK');

(async()=>{
 const nodes=[],workers=[],finished=[];
 class FakeWorker{constructor(){workers.push(this);this.posts=[]}postMessage(m){this.posts.push(m)}terminate(){this.dead=true}emit(d){this.onmessage({data:d})}}
 class FakeAudio{constructor(){this.state='running';this.currentTime=1;this.destination={}}createBuffer(n,length,sr){return {duration:length/sr,copyToChannel(){}}}createGain(){return {gain:{value:1},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(at){this.at=at;nodes.push(this)},stop(){this.stopped=true;this.onended?.()}}}}
 const soundEnv=browserContext({document:{hidden:false,addEventListener(){}},window:{AudioContext:FakeAudio},Worker:FakeWorker,location:{href:'https://appassets.androidplatform.net/assets/carnet/index.html'},URL,caches:{open:async()=>({match:async()=>true})},performance,console:{info(){}}});
 vm.runInContext(read('tess-sound.js')+'\nglobalThis.sound=tessSound;',soundEnv);const t=soundEnv.sound,tick=()=>new Promise(resolve=>setImmediate(resolve));
 const pcm=()=>new Float32Array(24).buffer;
 t.speak('Une phrase. Deux phrases.',x=>finished.push(x));await tick();const w=workers[0],id=w.posts.at(-1).id;
 w.emit({type:'chunk',id,sampleRate:24,pcm:pcm()});assert.equal(nodes.length,1);assert.equal(finished.length,0);
 w.emit({type:'chunk',id,sampleRate:24,pcm:pcm()});assert(nodes[1].at>nodes[0].at);nodes[0].onended();w.emit({type:'done',id});assert.equal(finished.length,0);nodes[1].onended();assert.equal(finished.length,1);
 t.speak('Ancienne réponse.',x=>finished.push(x));await tick();const old=w.posts.at(-1).id;w.emit({type:'chunk',id:old,sampleRate:24,pcm:pcm()});
 t.speak('Nouvelle réponse.',x=>finished.push(x));assert(w.posts.some(m=>m.type==='cancel'&&m.id===old));assert(nodes.at(-1).stopped);await tick();w.emit({type:'done',id:old,cancelled:true});
 const next=w.posts.at(-1).id,n=nodes.length;w.emit({type:'chunk',id:old,sampleRate:24,pcm:pcm()});assert.equal(nodes.length,n);
 w.emit({type:'chunk',id:next,sampleRate:24,pcm:pcm()});w.emit({type:'done',id:next});nodes.at(-1).onended();assert.equal(finished.length,3);
 console.log('Voix progressive, annulation et reprise du dialogue : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

;(()=>{
 const school=browserContext({});
 vm.runInContext(read('tess-study.js')+'\n'+read('stitch-knowledge.js')+'\nglobalThis.knowledge=stitchKnowledge;',school);
 const k=school.knowledge,s=k.createSession();
 assert.ok(k.stats().cards>=500);
 assert.ok(k.stats().verbs>=150);
 assert.equal(s.answer('ouvre les mathématiques','CM2',1),null);
 assert.equal(s.answer('joue Santa','CM2',1),null);
 assert.match(s.answer("c’est quoi un trou noir",'CM2',1).text,/lumière/);
 assert.match(s.answer("qu’est-ce qu’un COD",'CM2',1).text,/complément d’objet direct/i);
 assert.match(s.answer('explique-moi les heures minutes secondes','CM2',1).text,/3 600 secondes/);
 assert.match(s.answer('interroge-moi sur les heures minutes secondes','CM2',1).text,/Combien de minutes/);
 assert.match(s.answer('60','CM2',1).text,/Bravo/);
 assert.match(s.answer('soixante','CM2',1).text,/deux heures/);
 assert.match(s.answer('20','CM2',1).text,/Pas tout à fait/);
 assert.match(s.answer('120','CM2',1).text,/Bravo/);
 assert.equal(s.answer('120','CM2',2),null); // profils isolés
 assert.match(s.answer('conjugue être au présent','CM2',2).text,/nous sommes/);
 assert.match(s.answer('conjugue parler au futur','CM2',2).text,/je parlerai/);
 assert.match(s.answer('explique les dinosaures','CM2',2).text,/66 millions/);
 assert.equal(s.answer('montre une frise chronologique','CM2',2).timeline,true);
 assert.match(s.answer('qui était Louis XIV','CM2',2).text,/1643/);
 assert.match(s.answer('explique la photosynthèse','6e',2).text,/dioxygène|oxygène/);
 assert.match(s.answer('explique le théorème de Pythagore','4e',2).text,/hypoténuse/);
 assert.match(s.answer('explique la mondialisation','4e',2).text,/échanges/);
 assert.match(s.answer('explique la loi d Ohm','3e',2).text,/tension/);
 assert.ok(read('index.html').includes('stitch-knowledge.js'));
 assert.ok(read('college.html').includes('stitch-knowledge.js'));
 assert.ok(read('sw.js').includes("'stitch-knowledge.js'"));
 console.log('Tests mémoire scolaire, conjugaison, quiz adaptatif, profils et frise : OK');
})();

;(()=>{
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const school=browserContext({localStorage:storage});
 vm.runInContext(read('tess-study.js')+'\n'+read('stitch-knowledge.js')+'\nglobalThis.knowledge=stitchKnowledge;',school);
 const k=school.knowledge,s=k.createSession();
 k.progress.record(0,'CM2','Mathématiques','Fractions',false,false);
 k.progress.record(0,'CM2','Mathématiques','Fractions',true,false);
 k.progress.record(0,'CM2','Français','Accords',true,true);
 k.progress.record(1,'CM2','Histoire','Révolution',false,false);
 assert.equal(k.createMemory(storage).review(0,'CM2')[0].topic,'Fractions');
 assert.equal(k.createMemory(storage).review(1,'CM2')[0].topic,'Révolution');
 assert.equal(k.progress.review(0,'6e').length,0);
 for(let j=0;j<4;j++)k.progress.record(0,'CM2','Français','Accords',true,true);
 assert.equal(k.progress.level(0,'CM2','Français','Accords'),1);
 assert.equal(k.progress.level(0,'CM2','Mathématiques','Fractions'),0);
 assert.match(s.answer('Que dois-je réviser ?','CM2',0).text,/Fractions/);
 assert.equal(s.answer('un exercice','CM2',0).studyText,'je veux travailler Fractions');
 assert.match(s.answer('Que dois-je réviser ?','CM2',0).text,/Fractions/);
 assert.match(s.answer('une explication','CM2',0).text,/dénominateur/);
 k.progress.clear(0,['CM2']);
 assert.equal(k.progress.review(0,'CM2').length,0);
 assert.equal(k.progress.review(1,'CM2').length,1);
 assert.ok(read('index.html').includes('stitchKnowledge.progress.record'));
 assert.ok(read('college.html').includes('stitchKnowledge.progress.record'));
 assert.ok(read('tess-tutor.js').includes('state.correction()'));
 console.log('Tests suivi individuel, persistance, révision orale, séparation des profils : OK');
})();

(async()=>{
 const events=[],recognizers=[];
 class Fake {constructor(){recognizers.push(this)}start(){this.onstart?.()}abort(){}stop(){this.onend?.()}}
 const recognizer={engine:()=>Fake,supported:()=>true,available:async()=>'available',isVosk:()=>false,hasSpeechTiming:()=>true};
 const env=browserContext({tessRecognition:recognizer,setTimeout,clearTimeout,Date});
 vm.runInContext(read('tess-wake.js')+'\nglobalThis.w=tessWake;',env);
 const ctl=env.w.create({allowed:()=>true,onWake:x=>events.push(x),onState:()=>{}});
 const emit=(x,final=false)=>{const r=recognizers.at(-1),part=Object.assign([{transcript:x}],{isFinal:final});r.onresult({resultIndex:0,results:[part]})};
 ctl.enable();await new Promise(r=>setTimeout(r,5));
 recognizers.at(-1).onspeechstart();emit('Stich'); // aucun speechend ni final
 await new Promise(r=>setTimeout(r,750));assert.deepEqual(events,['']);
 ctl.endDialogue();await ctl.resume();recognizers.at(-1).onspeechstart();emit('Stitch');emit('Stitch ouvre les maths');emit('Stitch ouvre les maths',true);
 assert.deepEqual(events,['','ouvre les maths']);
 ctl.endDialogue();await ctl.resume();recognizers.at(-1).onspeechstart();emit('test');await new Promise(r=>setTimeout(r,750));assert.equal(events.length,2);
 ctl.disable();
 assert.equal(env.w.match('Bonjour Stich'),'');assert.equal(env.w.match('je mange un sandwich'),null);
 console.log('Réveil prénom bref sans fin de parole et commande complète : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

for(const raw of ['Lilo','Lilou','Coucou Lilo','Bonjour l’îlot','Salut Lilo','Coco stitu'])assert.equal(context.wake.match(raw),'',raw);
for(const raw of ['test','tes','thèse','tests','Stick','Lilo est un personnage','Lilo et Stitch','l’ilot',"l'îlot",'l ilot','Lilot','test ouvre les maths','Lilo est dans le film']) {
 assert.equal(context.wake.match(raw),null,raw);
}
for(const [raw,want] of [['Lilo c’est quoi une planète','c’est quoi une planete'],['Lilo pourquoi Saturne a des anneaux','pourquoi Saturne a des anneaux'],['Lilo stop','stop'],['Lilo j’ai fini','j’ai fini'],['Lilo on passe à autre chose','on passe a autre chose'],['Lilo fais dodo','fais dodo'],['Lilo je ne comprends pas','je ne comprends pas']])assert.equal(context.wake.match(raw),want,raw);
assert.equal(context.wake.match("L’îlot explique les fractions"),'explique les fractions');
for(const raw of ['Je visite un îlot',"L’îlot est au milieu de la mer",'un îlot','je mange un sandwich'])assert.equal(context.wake.match(raw),null,raw);
assert.equal(context.wake.control("L’îlot fais dodo"),'sleep');
assert.equal(context.wake.match('Lilou'),'');assert.equal(context.wake.match('Lilou ouvre les maths'),'ouvre les maths');assert.equal(context.wake.match('Bonjour Lilou'),'');assert.equal(context.wake.control('Lilou fais dodo'),'sleep');

;(()=>{
 const env=browserContext({URL,self:{location:{href:'https://appassets.androidplatform.net/assets/carnet/tess-engine-worker.js'}}});
 vm.runInContext(read('tess-engine-worker.js')+'\nglobalThis.voiceStyle={prosody,spokenText,sentences};',env);
 const v=env.voiceStyle,p=v.prosody('Tu as compris ?', {inference:{noise_scale:.3,length_scale:1,noise_w:.18}});
 assert.ok(p.noise>=.55&&p.noiseW>=.60);
 assert.ok(p.length>=.97&&p.length<=1.06);
 assert.ok(p.pause>v.prosody('Bravo !',{}).pause);
 assert.equal(v.spokenText('7 × 8 = 56. 3.5'), '7 fois 8 égale 56. 3,5');
 assert.equal(v.sentences('Le COD. Tu as compris ?').length,2);
 console.log('Voix française : réglages expressifs, lecture des calculs et pauses adaptées : OK');
})();

;(()=>{
 const prefs=new Map(),env=browserContext({document:{addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}});
 vm.runInContext(read('english-course.js')+'\n'+read('spanish-course.js')+'\nglobalThis.langTest={languageAccent,languageVoice,languageNormalize,enPool,enLesson,ES_COURSE};',env);
 const t=env.langTest;
 assert.equal(t.ES_COURSE.length,21);
 assert.equal(t.ES_COURSE.reduce((n,x)=>n+x.rows.length,0),142);
 assert.equal(t.languageAccent('en'),'en-GB');assert.equal(t.languageAccent('es'),'es-ES');
 prefs.set('elyne-accent-es','es-MX');assert.equal(t.languageAccent('es'),'es-MX');
 assert.equal(t.languageVoice([{lang:'es-MX',localService:false},{lang:'fr-FR',localService:true}],'es-MX'),undefined);
 assert.equal(t.languageVoice([{lang:'es-MX',localService:true,name:'Mujer'}],'es-MX').name,'Mujer');
 assert.equal(t.languageNormalize('¡Hola!','es'),'hola');
 assert.notEqual(t.languageNormalize('año','es'),t.languageNormalize('ano','es'));
 assert.ok(t.enPool(t.ES_COURSE[0],2).some(x=>x.lang==='es'&&x.listen));
 assert.ok(t.enLesson(t.ES_COURSE[0]).includes('data-lang="es"'));
 assert.ok(read('college.html').includes('spanish-course.js'));assert.ok(read('sw.js').includes("'spanish-course.js'"));
 console.log('LV1/LV2 : voix locales, accents distincts, exercices espagnols et orthographe : OK');
})();
(async()=>{assert.equal(await context.asr.available({processLocally:true,langs:['en-GB']}),'available');assert.equal(await context.asr.available({processLocally:true,langs:['es-ES']}),'available');assert.equal(await context.asr.available({processLocally:true,langs:['fr-FR']}),'available')})().catch(e=>{console.error(e);process.exitCode=1});

assert.ok(read('tess-engine-worker.js').includes("config.speaker_id_map?.F??1"));assert.ok(read('tess-sound.js').includes('locale:job.locale'));assert.ok(read('english-course.js').includes('bundledLanguageVoice(locale)'));console.log('Modèles de voix distincts : sélection de langue, vitesse et locutrice espagnole : OK');

assert.ok(read('english-course.js').includes("enAudioBox(t.rule,false,false,'fr')"));assert.ok(read('english-course.js').includes("locale:'fr-FR'"));assert.ok(read('college.html').includes('s.q.target?enAudioBox'));console.log('Pédagogie bilingue : explication française puis modèle dans la langue cible : OK');

(async()=>{
 const calls=[],status={textContent:''},env=browserContext({document:{addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:()=>null},clearTimeout,StitchNative:{},tessSound:{stop(){},speak(text,done,report,options){calls.push([options.locale,text]);done(null)}}});
 vm.runInContext(read('english-course.js')+'\nglobalThis.teach=enTeach;',env);
 await env.teach({dataset:{lang:'es',en:'Hola',fr:'Bonjour'},isConnected:true,querySelector:()=>status});
 assert.deepEqual(calls.map(x=>x[0]),['fr-FR','es-ES']);assert.equal(calls[1][1],'Hola');
 console.log('Transition réellement sollicitée français → espagnol : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

;(()=>{
 const env=browserContext({document:{addEventListener(){}},window:{addEventListener(){}}});
 vm.runInContext(read('english-course.js')+'\nglobalThis.compare=languageCompare;',env);
 assert.equal(env.compare('I am nine','I\'m nine','en').ok,true);
 assert.equal(env.compare('Hola me llamo Ana','¡Hola, me llamo Ana!','es').ok,true);
 assert.equal(env.compare('I have a dog','I have a cat','en').ok,false);
 assert.equal(Array.from(env.compare('I have a dog','I have a cat','en').missed).join(','),'cat');
 const r=new (context.asr.engine())();r.lang='es-ES';r.start();assert.equal(sent.at(-1).lang,'es-ES');r.abort();
 assert.ok(read('college.html').includes('!languagePracticeBusy()'));assert.ok(read('index.html').includes('!languagePracticeBusy()'));
 console.log('Langues : comparaison des mots, routage explicite et suspension du réveil : OK');
})();

(async()=>{
 let r;const calls=[],status={textContent:''},out={textContent:'',innerHTML:''};
 class Fake {constructor(){r=this}start(){this.onstart?.()}abort(){}stop(){}}
 const env=browserContext({document:{addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:()=>null},clearTimeout,StitchNative:{},tessRecognition:{engine:()=>Fake,available:async()=>'available'},tessSound:{stop(){},speak(text,done,report,options){calls.push([options.locale,text]);done(null)}}});
 vm.runInContext(read('english-course.js')+'\nglobalThis.repeat=enRepeat;',env);
 const host={dataset:{lang:'es',en:'Hola Ana'},isConnected:true,querySelector:s=>s==='.enStatus'?status:out};
 await env.repeat(host);assert.equal(r.lang,'es-ES');
 r.onresult({results:[Object.assign([{transcript:'Hola Ana'}],{isFinal:true})]});r.onend();
 assert.ok(out.innerHTML.includes('Tous les mots sont reconnus'));assert.equal(calls.at(-1)[0],'fr-FR');assert.ok(calls.at(-1)[1].includes('Bravo'));
 await env.repeat(host);r.onresult({results:[Object.assign([{transcript:'Hola'}],{isFinal:true})]});r.onend();
 assert.ok(out.innerHTML.includes('À réécouter : ana'));assert.ok(calls.at(-1)[1].includes('Réécoute'));
 console.log('Exercice oral simulé : retour français positif, mot à réécouter si écart : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

;(async()=>{
 const events=[],recognizers=[];
 class Fake {constructor(){recognizers.push(this)}start(){this.onstart?.()}abort(){}stop(){this.onend?.()}}
 const recognizer={engine:()=>Fake,supported:()=>true,available:async()=>'available',isVosk:()=>false,hasSpeechTiming:()=>true};
 const env=browserContext({tessRecognition:recognizer,StitchNative:{postMessage(){}},setTimeout,clearTimeout,Date});
 vm.runInContext(read('tess-wake.js')+'\nglobalThis.w=tessWake;',env);
 const ctl=env.w.create({allowed:()=>true,onWake:x=>events.push(x),onState:()=>{}});
 const emit=(x,final=true)=>{const r=recognizers.at(-1),part=Object.assign([{transcript:x}],{isFinal:final});r.onresult({resultIndex:0,results:[part]})};
 ctl.enable();await new Promise(r=>setTimeout(r,5));
 for(const q of ['un îlot','l’îlot est au milieu de la mer','je parle de Lilo','Lilo et Stitch','stick'])emit(q);
 emit('l’îlot',false);await new Promise(r=>setTimeout(r,750));assert.deepEqual(events,[]);
 emit('l’îlot');assert.deepEqual(events,['']);
 ctl.endDialogue();await ctl.resume();emit('li lo');assert.deepEqual(events,['','']);
 ctl.endDialogue();await ctl.resume();emit('Lilo joue aux capitales');assert.deepEqual(events,['','','joue aux capitales']);
 ctl.disable();
 console.log('Réveil natif : homophones isolés finaux, aucune commande implicite, phrases ambiantes rejetées : OK');
})().catch(e=>{console.error(e);process.exitCode=1});
