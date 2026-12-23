/* WAKE_RELEASE_57 — veille locale, opt-in, sans historique de parole. */
const tessWake=(()=>{
 const match=value=>{
  const q=String(value||'').trim();
  const hit=/^(?:[\s\p{P}]*)(?:coucou[\s,!.?]+)?(?:tess|tesse)\b[\s\p{P}]*/iu.exec(q);
  if(!hit){
   // La reconnaissance française transcrit souvent le prénom isolé « test » ou « t'es ».
   // Ces variantes ne valent qu'en appel isolé, jamais au milieu d'une conversation.
   if(/^(?:coucou[\s,!.?]+)?(?:test|tes|t[’']es|tès|tesss)[\s\p{P}]*$/iu.test(q))return '';
   const spoken=/^(?:coucou[\s,!.?]+)?(?:test|tes|t[’']es)[\s,!.?]+((?:joue|mets|met|lance|ouvre|aide|explique|reste|fais|donne|je veux|je voudrais|bonne nuit)\b.*)$/iu.exec(q);
   return spoken?spoken[1].trim():null;
  }return q.slice(hit[0].length).trim();
 };
 // Les commandes de veille sont volontairement précises : une chanson
 // « pour dormir » ne doit jamais couper le microphone.
 function control(value){
  const q=String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:coucou )?(?:tess|tesse)\b\s*/,'').replace(/\s+(?:s il te plait|merci)$/,'');
  if(/^(?:dodo|fais dodo|va dormir|endors toi|bonne nuit|coupe (?:la veille|le micro)|arrete (?:la veille|le micro))$/.test(q))return 'sleep';
  if(/^(?:veille|reste en veille|mets toi en veille|active la veille|reste a l ecoute|reste eveillee|reveille toi|ecoute moi)$/.test(q))return 'standby';
  return null;
 }
 function create({allowed,onWake,onState}){
  let enabled=false,rec=null,retry=null,watchdog=null,epoch=0,checking=false,fastFailures=0,started=0;
  const engine=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  const show=(phase,text)=>onState?.({enabled,phase,text});
  function stopRec(){clearTimeout(retry);clearTimeout(watchdog);const r=rec;rec=null;if(r)try{r.abort()}catch{}}
  function disable(message='Veille désactivée. Le micro est coupé.'){enabled=false;epoch++;checking=false;stopRec();show('off',message)}
  function suspend(){if(!enabled)return;epoch++;checking=false;stopRec();show('paused','Veille suspendue pendant l’échange.')}
  function fail(text){disable(text)}
  function launch(id){
   if(!enabled||id!==epoch)return;if(!allowed()){suspend();return}
   try{
    const R=engine(),r=new R();r.processLocally=true;if(r.processLocally!==true)throw Error('local');
    r.lang='fr-FR';r.continuous=true;r.interimResults=false;r.maxAlternatives=3;rec=r;started=Date.now();
    r.onstart=()=>{if(rec===r){clearTimeout(watchdog);show('on','🎙 Veille locale active · dis « Tess ».')}};
    r.onresult=e=>{
     if(rec!==r||!enabled||!allowed())return;
     // Ne conserve ni n’affiche les mots ambiants ; seul un appel exact déclenche Tess.
     for(let i=e.resultIndex||0;i<e.results.length;i++){
      const part=e.results[i];if(part.isFinal===false)continue;
      let tail=null;for(let j=0;j<Math.min(3,part.length||1);j++){const candidate=match(part[j]?.transcript);if(candidate!==null){tail=candidate;break}}
      if(tail===null)continue;
      show('paused','Tess a entendu son nom.');suspend();onWake(tail);return;
     }
    };
    function again(){if(rec!==r)return;clearTimeout(watchdog);rec=null;try{r.abort()}catch{}if(!enabled||!allowed()){suspend();return}fastFailures=Date.now()-started<1200?fastFailures+1:0;if(fastFailures>=4){fail('La veille ne peut pas rester ouverte. Réactive-la si nécessaire.');return}retry=setTimeout(()=>launch(id),400)}
    r.onend=again;r.onerror=e=>{if(rec!==r)return;if(['no-speech','aborted','audio-capture'].includes(e.error)){again();return}fail(e.error==='not-allowed'||e.error==='service-not-allowed'?'Micro refusé : veille désactivée.':'Veille locale indisponible : micro coupé.')};
    show('starting','Préparation de la veille locale…');watchdog=setTimeout(()=>{if(rec===r)fail('Le micro ne s’ouvre pas. Veille désactivée.')},12000);r.start();
   }catch{fail('La veille locale ne peut pas démarrer.')}
  }
  async function resume(){
   if(!enabled||checking||rec||!allowed())return;
   clearTimeout(retry);const id=++epoch;checking=true;show('starting','Vérification du micro local…');watchdog=setTimeout(()=>{if(id===epoch)fail('Le micro ne répond pas. Veille désactivée.')},8000);
   try{
    const R=engine();if(!R||typeof R.available!=='function'||!('processLocally' in new R()))throw Error('local');
    const available=await R.available({langs:['fr-FR'],processLocally:true});
    if(id!==epoch||!enabled)return;checking=false;clearTimeout(watchdog);
    if(available!=='available'){fail('Installe d’abord le français hors connexion dans Tess.');return}
    fastFailures=0;launch(id)
   }catch{if(id===epoch)fail('Ce navigateur ne permet pas la veille vocale hors connexion.')}
  }
  function enable(){if(enabled)return;enabled=true;resume()}
  return {enable,disable,suspend,resume,enabled:()=>enabled};
 }
 function transfer(profile,enabled){try{if(enabled)sessionStorage.setItem('tessWakeTransfer',JSON.stringify({profile,until:Date.now()+300000}));else sessionStorage.removeItem('tessWakeTransfer')}catch{}}
 function takeTransfer(profile){try{const v=JSON.parse(sessionStorage.getItem('tessWakeTransfer')||'null');sessionStorage.removeItem('tessWakeTransfer');return !!(v&&v.profile===profile&&v.until>Date.now())}catch{return false}}
 return {create,match,control,transfer,takeTransfer};
})();
