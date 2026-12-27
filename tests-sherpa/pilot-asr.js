/* TESS_ASR_RELEASE_75 — Stitch : Sherpa natif, sans repli réseau. */
const tessRecognition=(()=>{
 let active=null,seq=0;
 const native=globalThis.StitchNative;
 const send=(action,id,lang,wake=false,musicWake=false)=>native?.postMessage(JSON.stringify({action,id,...(lang?{lang,wake,bridge:'14',...(wake&&musicWake?{musicWake:true}:{})}: {})}));
 class Recognition {
  constructor(){this.processLocally=true;this.lang='fr-FR';this.continuous=true;this.interimResults=true;this.maxAlternatives=1;this.wakeKeyword=false;this._id='';this._finals=[];}
  start(){if(active){active.abort()}this._id=Date.now().toString(36)+'-'+(++seq);this._finals=[];active=this;send('start',this._id,this.lang,this.wakeKeyword,this.musicPlayback===true)}
  stop(){if(active===this)send('stop',this._id)}
  abort(){if(active!==this)return;active=null;send('abort',this._id);this._finals=[]}
  _event(m){
   if(m.type==='start'){this.onstart?.();return}
   if(m.type==='processing'){this.onprocessing?.();return}
   if(m.type==='heartbeat'){this.onheartbeat?.();return}
   if(m.type==='speechstart'){this.onspeechstart?.();return}
   if(m.type==='speechend'){this.onspeechend?.();return}
   if(m.type==='error'){active=null;this.onerror?.({error:m.text});return}
   if(m.type==='end'){active=null;this.onend?.();return}
   if(m.type!=='final'&&m.type!=='partial')return;
   const item=(text,final)=>Object.assign([{transcript:text,confidence:1}],{isFinal:final});
   const final=m.type==='final';
   // La veille ne conserve jamais les phrases précédentes.
   if(this.wakeKeyword){this.onresult?.({resultIndex:0,results:[item(m.text,final)]});return}
   if(final)this._finals.push(m.text);
   const results=[...this._finals.map(x=>item(x,true)),...(!final?[item(m.text,false)]:[])];
   this.onresult?.({resultIndex:Math.max(0,results.length-1),results});
  }
 }
 if(native)native.onmessage=e=>{try{const m=JSON.parse(e.data);if(active&&m.id===active._id)active._event(m)}catch{}};
 return {
  supported:()=>!!native, available:async o=>native&&o?.processLocally===true&&(!o.langs||o.langs.every(l=>/^(fr|en|es)(?:[-_]|$)/i.test(l)))?'available':'unavailable',
  engine:()=>Recognition, install:async()=>!!native,isVosk:()=>false,hasSpeechTiming:()=>true,
  name:()=> 'Sherpa · hors connexion',
  errorMessage:e=>e?.error==='not-allowed'?'Autorise le microphone de Mon carnet dans Android.':'Le moteur local ne répond pas. Réessaie ou écris ta demande.'
 };
})();
