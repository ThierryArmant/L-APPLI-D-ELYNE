/* WAKE_RELEASE_52 — veille locale, opt-in, sans historique de parole. */
const tessWake=(()=>{
 const match=value=>{
  const q=String(value||'').trim();
  const hit=/^(?:[\s\p{P}]*)(?:coucou)[\s,!.?]+(?:tess|tesse)\b[\s\p{P}]*/iu.exec(q);
  if(!hit)return /^coucou[\s,!.?]+(?:tes|test)[\s\p{P}]*$/iu.test(q)?'':null;return q.slice(hit[0].length).trim();
 };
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
    r.lang='fr-FR';r.continuous=true;r.interimResults=false;r.maxAlternatives=1;rec=r;started=Date.now();
    r.onstart=()=>{if(rec===r){clearTimeout(watchdog);show('on','🎙 Veille locale active · dis « Coucou Tess ».')}};
    r.onresult=e=>{
     if(rec!==r||!enabled||!allowed())return;
     // Ne conserve ni n’affiche les mots ambiants ; seul un appel exact déclenche Tess.
     for(let i=e.resultIndex||0;i<e.results.length;i++){
      const part=e.results[i];if(part.isFinal===false)continue;
      const tail=match(part[0]?.transcript);if(tail===null)continue;
      suspend();onWake(tail);return;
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
 return {create,match};
})();
