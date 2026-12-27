const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');

// Deterministic fake time and local recognition: no recordings or copyrighted music.
function lab(){
 let now=0,id=0;const jobs=new Map(),recognizers=[],events=[];
 const setTimeout=(fn,ms=0)=>{const key=++id;jobs.set(key,{fn,at:now+ms});return key};
 const clearTimeout=key=>jobs.delete(key);
 const advance=ms=>{const end=now+ms;let steps=0;for(;;){const next=[...jobs].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;assert(++steps<1000);jobs.delete(next[0]);now=next[1].at;next[1].fn()}now=end};
 class R{constructor(){recognizers.push(this)}start(){this.onstart?.()}abort(){this.aborted=true}stop(){this.onend?.()}}
 const asr={supported:()=>true,available:async()=> 'available',engine:()=>R,isVosk:()=>false,hasSpeechTiming:()=>true,name:()=> 'local test'};
 const env=vm.createContext({tessRecognition:asr,setTimeout,clearTimeout,Date:{now:()=>now},document:{dispatchEvent:e=>events.push(e.type)},Event:class{constructor(type){this.type=type}}});
 vm.runInContext(read('tess-wake.js')+'\nglobalThis.w=tessWake;'+read('music-voice.js')+'\nglobalThis.m=musicVoice;',env);
 const emit=(r,text,final=true,alternatives=[])=>r.onresult?.({resultIndex:0,results:[Object.assign([text,...alternatives].map(transcript=>({transcript})),{isFinal:final})]});
 return {env,advance,recognizers,events,emit};
}
(async()=>{
 const {env,advance,recognizers,emit}=lab(),heard=[];let playing=true;
 const ctl=env.w.create({allowed:()=>true,musicPlaying:()=>playing,onWake:t=>heard.push(t)});
 assert.equal(env.w.matchMusic('Lilo change de chanson'),'change de chanson');
 assert.equal(env.w.matchMusic('Coucou Lilo, baisse le son'),'baisse le son');
 for(const lyric of ['la la la','Lilo est dans le film','Tess','l’îlot','Stitch','je vois Lilo','Lilo chante bien'])assert.equal(env.w.matchMusic(lyric),null,lyric);
 ctl.continueDialogue();ctl.enable();await new Promise(setImmediate);
 const music=recognizers.at(-1);assert.equal(music.wakeKeyword,true);assert.equal(music.musicPlayback,true);assert.equal(ctl.isDialogue(),false);
 emit(music,'Lilo',false);emit(music,'la la la',true,['Lilo']);emit(music,'l’îlot');advance(1000);assert.deepEqual(heard,[]);
 emit(music,'Lilo change de chanson');assert.deepEqual(heard,['change de chanson']);assert.equal(ctl.isDialogue(),false);assert.equal(music.aborted,true);
 await ctl.resume();emit(recognizers.at(-1),'Lilo');assert.deepEqual(heard,['change de chanson','']);
 await ctl.resume();const stale=recognizers.at(-1);playing=false;emit(stale,'Lilo stop');assert.equal(heard.length,2);
 ctl.suspend();await ctl.resume();const normal=recognizers.at(-1);assert.equal(normal.musicPlayback,undefined);
 emit(normal,'Lilo explique les fractions');assert.equal(ctl.isDialogue(),true);await ctl.resume();const dialogue=recognizers.at(-1);assert.equal(dialogue.wakeKeyword,undefined);
 emit(dialogue,'les demis');assert.deepEqual(heard,['change de chanson','','explique les fractions','les demis']);ctl.disable();

 // V26: musical background may never produce a final endpoint.
 const probe=lab(),requests=[],duck=[],g=probe.env.w;let wanted=true,allowed=true;
 const candidate=g.create({allowed:()=>allowed,musicPlaying:()=>wanted,onWake:t=>requests.push(t),onMusicProbe:v=>duck.push(v)});
 assert.equal(g.matchMusicAddress('Écoute Lilo'),'');
 assert.equal(g.matchMusicAddress('L’îlot arrête la musique'),'arrete la musique');
 assert.equal(g.matchMusicAddress('l’îlot'),null);
 assert.equal(g.matchMusicAddress('je vois Lilo'),null);
 candidate.enable();await new Promise(setImmediate);let stream=probe.recognizers.at(-1);
 probe.emit(stream,'Lilo',false);probe.advance(449);assert.deepEqual(duck,[]);
 probe.emit(stream,'Lilo chante bien',false);probe.advance(2000);assert.deepEqual(duck,[]);assert.deepEqual(requests,[]);
 // A candidate is first attenuated, not treated as a finished command.
 probe.emit(stream,'Lilo arrête de jouer Santa',false);probe.advance(450);
 assert.deepEqual(duck,[true]);assert.deepEqual(requests,[]);
 probe.emit(stream,'Lilo arrête de jouer Santa',true);
 assert.deepEqual(duck,[true,false]);assert.deepEqual(requests,['arrete de jouer Santa']);
 await candidate.resume();stream=probe.recognizers.at(-1);probe.advance(1600);
 probe.emit(stream,'Lilo',false);probe.advance(450);assert.equal(duck.at(-1),true);
 probe.advance(899);assert.equal(requests.length,1);probe.advance(1);
 assert.deepEqual(requests,['arrete de jouer Santa','']);assert.equal(duck.at(-1),false);
 // No partial lyrics or commands are executed. Test cancellation on playback end.
 await candidate.resume();stream=probe.recognizers.at(-1);probe.advance(4100);
 probe.emit(stream,'Lilo',false);probe.advance(450);assert.equal(duck.at(-1),true);
 wanted=false;candidate.suspend();probe.advance(1000);assert.equal(duck.at(-1),false);assert.equal(requests.length,2);
 wanted=true;await candidate.resume();stream=probe.recognizers.at(-1);probe.advance(1600);
 probe.emit(stream,'Lilo',false);probe.advance(450);assert.equal(duck.at(-1),true);
 allowed=false;probe.advance(900);assert.equal(duck.at(-1),false);assert.equal(requests.length,2);
 candidate.disable();
 // Continuous recognition can contain preceding ambient words. An explicit
 // cue can open a fresh capture, but ambient sentences are never dispatched.
 const suffix=lab(),suffixRequests=[];
 const suffixWake=suffix.env.w.create({allowed:()=>true,musicPlaying:()=>true,onWake:t=>suffixRequests.push(t)});
 suffixWake.enable();await new Promise(setImmediate);const suffixStream=suffix.recognizers.at(-1);
 suffix.emit(suffixStream,'des paroles Lilo chante bien');assert.deepEqual(suffixRequests,[]);
 suffix.emit(suffixStream,'des paroles écoute Lilo');assert.deepEqual(suffixRequests,['']);suffixWake.disable();

 const x=lab(),listen=[],commands=[];let song=true;
 const el=()=>({setAttribute(){},textContent:'',hidden:false,disabled:false});
 const voice=x.env.m.create({button:el(),setup:el(),status:el(),allowed:()=>true,oneShot:()=>song,onListening:v=>listen.push(v),onCommand:(t,o)=>commands.push([t,o.oneShot])});
 await voice.check();await voice.start('',{followup:true});let rec=x.recognizers.at(-1);
 rec.onspeechstart();x.emit(rec,'paroles ambiantes',false);x.advance(7999);assert.equal(listen.at(-1),true);
 x.advance(1);assert.equal(listen.at(-1),false);assert.equal(rec.aborted,true);assert.deepEqual(commands,[]);assert.deepEqual(x.events,['stitchDialogueIdle']);
 await voice.start();rec=x.recognizers.at(-1);rec.onspeechstart();x.emit(rec,'baisse le son',false);rec.onspeechend();x.emit(rec,'baisse le son');
 assert.deepEqual(commands,[['baisse le son',true]]);assert.equal(listen.at(-1),false);x.advance(10000);assert.equal(x.events.length,1);
 // A normal school dialogue retains its previous longer timing.
 song=false;await voice.start();rec=x.recognizers.at(-1);rec.onspeechstart();x.advance(9000);assert.equal(listen.at(-1),true);rec.onspeechend();x.emit(rec,'explique les fractions');assert.deepEqual(commands.at(-1),['explique les fractions',false]);voice.dispose();

 // Native bridge must opt in to AEC only for a music wake session.
 const sent=[],bridge={postMessage:s=>sent.push(JSON.parse(s))};const native=vm.createContext({StitchNative:bridge,Date,JSON});
 vm.runInContext(read('tests-sherpa/pilot-asr.js')+'\nglobalThis.A=tessRecognition;',native);
 const R=native.A.engine(),wake=new R();wake.wakeKeyword=true;wake.musicPlayback=true;wake.start();assert.equal(sent.at(-1).musicWake,true);wake.abort();
 const normalRec=new R();normalRec.musicPlayback=true;normalRec.start();assert.equal(sent.at(-1).musicWake,undefined);normalRec.abort();
 const kotlin=read('tests-sherpa/PilotActivity.kt');assert.match(kotlin,/lang == "fr" && wake && obj\.optBoolean\("musicWake",false\)/);assert.match(kotlin,/LiloAudioLab\.attach\(if \(s\.musicWake\) LiloAudioProfile\.ECHO else profile/);

 const html=read('index.html');assert.match(html,/musicPlaying:songIsPlaying/);assert.match(html,/onMusicProbe:active=>/);assert.match(html,/if\(!musicProbeDucked&&!micActive/);assert.match(html,/oneShot:songIsPlaying/);assert.match(html,/conversationSpoken=spoken&&!single&&!songIsPlaying\(\)/);assert.match(html,/if\(playing\)\{conversationSpoken=false;wake\.endDialogue\(\);if\(micActive\)voice\.cancel\(\)\}/);assert.match(html,/if\(!state\)\{songLevel\.restore\(\);scheduleWake\(\)\}/);assert.match(html,/audio\.muted=state/);
 // Execute the actual player handlers with a simulated audio element.
 const calls=[],uiElements={voiceStatus:{},voiceSpoken:{checked:true},tessVoiceInfo:{}};
 const ctx=vm.createContext({playing:true,conversationSpoken:true,commandActive:true,replyActive:false,replyToken:0,box:{open:true},owner:0,active:0,busy:false,backgroundPlan:null,micActive:true,musicWakeMode:false,document:{hidden:false},profileLock:{canEdit:()=>true},ui:id=>uiElements[id],songIsPlaying:()=>ctx.playing,stopTess:()=>{},suspendWake:()=>calls.push('suspend'),scheduleWake:()=>calls.push('schedule'),songLevel:{restore:()=>calls.push('restore'),duck:()=>calls.push('duck'),isDucked:()=>false},voice:{start:()=>calls.push('listen'),cancel:()=>calls.push('cancel')},wake:{endDialogue:()=>calls.push('endDialogue')},tessSound:{speak:(t,end,progress)=>{progress('Voix B3 · hors connexion');end()}},finishBackground:()=>calls.push('background')});
 const extract=(a,b)=>{const start=html.indexOf(a);assert(start>=0);const end=html.indexOf(b,start);assert(end>start);return html.slice(start,end)};
 vm.runInContext(extract(' function musicStopCommand(text){',' async function routeCommand(')+extract(' function syncMusicWake(){',' for(const event of')+extract(' function tessReply(text,after,options={}){',' tessSound.setup('),ctx);
 assert.equal(vm.runInContext('musicStopCommand("arrête de jouer Santa")',ctx),'arrête la musique');
 vm.runInContext('syncMusicWake();tessReply("C’est parti !")',ctx);
 assert.deepEqual(calls,['endDialogue','cancel','suspend','schedule','suspend','duck','restore','schedule']);assert.equal(ctx.conversationSpoken,false);
 calls.length=0;ctx.playing=false;ctx.conversationSpoken=true;vm.runInContext('syncMusicWake();tessReply("Explique les fractions.")',ctx);assert.equal(calls.at(-1),'listen');
 console.log('OK: musical cue probe and attenuation, cancellation, no partial command, fresh capture, confirmed commands, 8s bound, normal dialogue and native AEC preserved.');
})().catch(err=>{console.error(err);process.exitCode=1});
