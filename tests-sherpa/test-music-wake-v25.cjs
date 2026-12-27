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

 const html=read('index.html');assert.match(html,/musicPlaying:songIsPlaying/);assert.match(html,/oneShot:songIsPlaying/);assert.match(html,/conversationSpoken=spoken&&!single&&!songIsPlaying\(\)/);assert.match(html,/if\(playing\)\{conversationSpoken=false;wake\.endDialogue\(\);if\(micActive\)voice\.cancel\(\)\}/);assert.match(html,/if\(!state\)\{songLevel\.restore\(\);scheduleWake\(\)\}/);assert.match(html,/audio\.muted=state/);
 // Execute the actual player handlers with a simulated audio element.
 const calls=[],uiElements={voiceStatus:{},voiceSpoken:{checked:true},tessVoiceInfo:{}};
 const ctx=vm.createContext({playing:true,conversationSpoken:true,commandActive:true,replyActive:false,replyToken:0,box:{open:true},owner:0,active:0,busy:false,backgroundPlan:null,micActive:true,musicWakeMode:false,document:{hidden:false},profileLock:{canEdit:()=>true},ui:id=>uiElements[id],songIsPlaying:()=>ctx.playing,stopTess:()=>{},suspendWake:()=>calls.push('suspend'),scheduleWake:()=>calls.push('schedule'),songLevel:{restore:()=>calls.push('restore'),duck:()=>calls.push('duck'),isDucked:()=>false},voice:{start:()=>calls.push('listen'),cancel:()=>calls.push('cancel')},wake:{endDialogue:()=>calls.push('endDialogue')},tessSound:{speak:(t,end,progress)=>{progress('Voix B3 · hors connexion');end()}},finishBackground:()=>calls.push('background')});
 const extract=(a,b)=>{const start=html.indexOf(a);assert(start>=0);const end=html.indexOf(b,start);assert(end>start);return html.slice(start,end)};
 vm.runInContext(extract(' function syncMusicWake(){',' for(const event of')+extract(' function tessReply(text,after,options={}){',' tessSound.setup('),ctx);
 vm.runInContext('syncMusicWake();tessReply("C’est parti !")',ctx);
 assert.deepEqual(calls,['endDialogue','cancel','suspend','schedule','suspend','duck','restore','schedule']);assert.equal(ctx.conversationSpoken,false);
 calls.length=0;ctx.playing=false;ctx.conversationSpoken=true;vm.runInContext('syncMusicWake();tessReply("Explique les fractions.")',ctx);assert.equal(calls.at(-1),'listen');
 console.log('OK: final strict, alias/lyrics rejected, one command, hard 8s bound, normal dialogue unchanged, native AEC flag, player wiring.');
})().catch(err=>{console.error(err);process.exitCode=1});
