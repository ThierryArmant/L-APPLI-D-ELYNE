/* WAKE_RELEASE_75 — veille locale, opt-in, sans historique de parole. */
const tessWake=(()=>{
 // Les appels explicites restent permis, mais pas les homophones courants.
 const folded=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const normalizeTail=v=>folded(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 // Le moteur natif a déjà reconnu « l’îlot » à la place du prénom.
 // Un homophone isolé ET final peut ouvrir l'écoute locale, sans exécuter de commande.
 // Jamais de déclenchement provisoire, ni au milieu d'une phrase.
 const nativeFinalAlias=v=>/^(?:l ilot|lilot|li lo|li lou|lhloo)$/.test(normalizeTail(v));
 const match=value=>{
  const q=folded(value).replace(/^[\s\p{P}]+/u,'');
  const greet=/^(?:coucou|coco|salut|bonjour|hey)\b[\s\p{P}]+/iu.exec(q);
  const rest=greet?q.slice(greet[0].length):q;
  // « îlot » est un nom commun : seul, il ne suffit pas sans salutation.
  const strong=/^(?:lilou|lilo|stitch|stich|stitche|stiche|stitu|stitue|stch|stitchh|tess|tesse)(?=$|[\s\p{P}])/iu.exec(rest);
  const ambiguous=/^(?:l[’']?\s*ilot|li\s+lo(?:u)?|lhloo|stick|stik)(?=$|[\s\p{P}])/iu.exec(rest);
  const hit=strong||ambiguous;if(!hit)return null;
  const tail=rest.slice(hit[0].length).replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'').trim();
  if(!tail)return strong||greet?'':null;
  const t=normalizeTail(tail);
  if(/^(?:edmond|edmon|ed moi|edemois|edemoiss|edemoi|edemoi s)$/.test(t))return 'aide-moi';
  // Une demande explicite, pas une phrase qui parle de Lilo à la troisième personne.
  const addressed=/^(?:joue|mets|met|lance|ouvre|aide|explique|m expliquer|reste|fais|faire|donne|interroge|questionne|apprends|relis|lis|raconte|parle moi|baisse|baisser|diminue|diminuer|monte|monter|augmente|augmenter|moins fort|plus fort|arrete|arreter|stop|stoppe|pause|coupe|reprends|continue|suivant|precedent|peux tu|tu peux|tu sais|pourrais tu|est ce que|c est quoi|c est qui|qu est ce|que veut dire|que signifie|qui est|qui etait|qui a|pourquoi|comment|quel|quelle|quels|quelles|combien|ou est|ou sont|quand|retour|quitte|quitter|reviens|revenir|accueil|montre|affiche|je t aime|je t adore|tu m aimes|j ai joue|j ai passe|je veux|je voudrais|j aimerais|je ne veux|je ne comprends|j ai pas compris|je n ai pas compris|j ai une question|je suis|j ai fini|je sais pas|je ne sais pas|j en ai marre|on arrete|on reprend|on continue|on passe|on peut|autre chose|ca suffit|bonne nuit|dodo)\b/.test(t);
  return addressed||control(tail)||dialogueControl(tail)?tail:null;
 };
 // V26_MUSIC_WAKE — Musical mode: explicit address only. A partial can open a bounded probe,
 // but its text is never dispatched as a command.
 const matchMusic=value=>{
  const q=folded(value).replace(/^[\s\p{P}]+/u,'');
  const m=/^(?:(?:coucou|salut|bonjour|hey|ecoute)\b[\s\p{P}]+)?lilo(?=$|[\s\p{P}])/iu.exec(q);
  if(!m)return null;
  const tail=q.slice(m[0].length).replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'').trim();
  if(!tail)return '';
  const normal=match('Lilo '+tail);if(normal!==null)return normal;
  return /^(?:change de (?:chanson|musique)|(?:chanson|titre|morceau) (?:suivante?|precedente?)|une autre (?:chanson|musique)|repete (?:ce titre|cette chanson)|encore|ajoute (?:ce titre|cette chanson) a mes favoris|mes favoris)(?: (?:s il te plait|merci))?$/.test(normalizeTail(tail))?tail:null;
 };
 // Native recognition can render the name as a near homophone. Accept these
 // only when paired with a greeting or an explicit player command (never alone).
 const matchMusicAddress=value=>{
  const exact=matchMusic(value);if(exact!==null)return exact;
  const q=normalizeTail(value);
  const a=/^(?:(coucou|salut|bonjour|ecoute) )?(?:lilou|li lo|li lou|l ilot|lilot|lhloo)(?: (.*))?$/.exec(q);
  if(!a)return null;
  const tail=a[2]||'';
  if(!tail)return a[1]?'':null;
  return /^(?:arrete(?:r)?|stop|stoppe|pause|coupe|baisse|diminue|monte|augmente|change de|reprends|continue|suivant|precedent|chanson suivante|titre suivant)\b/.test(tail)?tail:null;
 };
 // During continuous music the result can include a prefix of ambient
 // lyrics. A salutation + name at the end can only open a fresh capture,
 // never dispatch an ambient sentence as a command.
 const musicCueSuffix=value=>/(?:^| )(?:ecoute|coucou|salut|bonjour) (?:lilo|lilou|li lo|li lou|l ilot|lilot|lhloo)$/.test(normalizeTail(value));
 // Les commandes de veille sont volontairement précises : une chanson
 // « pour dormir » ne doit jamais couper le microphone.
 function control(value){
  const q=String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:coucou )?(?:lilou|lilo|li lo|li lou|l ilot|lilot|lhloo|stitch|stich|stitche|stiche|stick|stik|tess|tesse)\b\s*/,'').replace(/\s+(?:s il te plait|merci)$/,'');
  if(/^(?:dodo|fais dodo|va dormir|endors toi|bonne nuit|coupe (?:la veille|le micro)|arrete (?:la veille|le micro))$/.test(q))return 'sleep';
  if(/^(?:veille|reste en veille|mets toi en veille|active la veille|reste a l ecoute|reste eveillee|reveille toi|ecoute moi)$/.test(q))return 'standby';
  return null;
 }
 function dialogueControl(value){
  const q=folded(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:coucou )?(?:lilou|lilo|li lo|li lou|l ilot|lilot|lhloo|stitch|stich|tess|tesse) +/,'').replace(/ (?:s il te plait|merci|stp)$/,'');
  if(/^(?:stop|stoppe|arrete|arreter|on arrete|on s arrete|c est bon|ca suffit|j ai fini|on a fini|merci c est bon|arrete de parler|ne parle plus|tais toi|(?:je veux|j aimerais|on peut|est ce qu on peut) (?:arreter|terminer)(?: (?:la conversation|le dialogue|de parler))?|arrete (?:la conversation|le dialogue)|fin (?:du dialogue|de la conversation)|je ne veux plus parler|je veux faire autre chose|on passe a autre chose|autre chose|laisse moi tranquille)$/.test(q))return 'stop';
  return null;
 }
 // Limité aux exercices : « stop » ne doit pas arrêter les exercices
 // ou la musique en dehors du contexte auquel l'enfant s'adresse.
 function exerciseControl(value){
  if(match(value)==='')return 'call';
  const q=folded(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:coucou )?(?:lilou|lilo|li lo|li lou|l ilot|lilot|lhloo|stitch|stich|stitche|stiche|stick|stik|tess|tesse|test|tests|teste|tes|these|theses|t es) +/,'').replace(/ (?:s il te plait|merci|stp)$/,'');
  if(/^(?:accueil|retour|retour (?:a l |a |au )?accueil|(?:reviens|revenir|retourne|retourner|va|aller) (?:a l |a |au )?accueil|(?:reviens|retourne|va) (?:au |a la )?(?:menu|page principale)|(?:je veux )?(?:sortir|quitter|revenir a l accueil)|toutes les matieres|je veux faire autre chose|on passe a autre chose|passons a autre chose|je veux changer de matiere|change de matiere|une autre matiere|autre chose)$/.test(q))return 'home';
  if(/^(?:pause|une pause|fais (?:une )?pause|faire une pause|(?:je veux|j aimerais|on peut|est ce qu on peut) (?:faire|prendre) une pause|je suis fatiguee?)$/.test(q))return 'pause';
  if(dialogueControl(value)==='stop')return 'exit';
  if(/^(?:stop|arrete|arreter|on arrete|on s arrete|arrete moi|arrete (?:l |cet |les )?(?:interrogation|exercice|exercices)|arrete de (?:m interroger|me poser des questions)|ne m interroge plus|je veux arreter(?: l exercice| les exercices)?|j en ai assez|j en ai marre|je ne veux plus (?:repondre|faire (?:cet |l )exercice)|je ne veux plus travailler|ca suffit|quitte (?:l |cet )?exercice|sortir de (?:l |cet )?exercice|sors de la|fin de l exercice|j ai termine|j ai fini l exercice|je veux quitter l exercice|arrete les questions|arrete ce jeu|quitte|quitter|je veux sortir)$/.test(q))return 'exit';
  if(/^(?:reprends|reprendre|continue|continuer|on reprend|on continue|reprends l exercice|reprendre l exercice|reprends l interrogation)$/.test(q))return 'resume';
  return null;
 }
 function create({allowed,onWake,onState,onMusicProbe=()=>{},musicPlaying=()=>false}){
  let enabled=false,rec=null,retry=null,watchdog=null,shortTimer=null,dialogueTimer=null,flushTimer=null,pulseTimer=null,epoch=0,checking=false,fastFailures=0,unhealthyRestarts=0,started=0,biasAllowed=true,nextDialogue=false,runningDialogue=false;
  let probeTimer=null,probeDeadline=null,probePending=false,probeDucked=false,probeCooldownUntil=0;
  function resetProbe(){
   clearTimeout(probeTimer);clearTimeout(probeDeadline);probeTimer=null;probeDeadline=null;probePending=false;
   if(probeDucked){probeDucked=false;probeCooldownUntil=Math.max(probeCooldownUntil,Date.now()+1500);onMusicProbe(false)}
  }
  const engine=()=>tessRecognition.engine();
  const show=(phase,text)=>{if(typeof tessIndicator!=='undefined')tessIndicator.wake({enabled,phase,text});onState?.({enabled,phase,text})};
  function stopRec(){resetProbe();clearTimeout(retry);retry=null;clearTimeout(watchdog);clearTimeout(shortTimer);clearTimeout(dialogueTimer);clearTimeout(flushTimer);clearTimeout(pulseTimer);runningDialogue=false;const r=rec;rec=null;if(r)try{r.abort()}catch{}}
  function disable(message='Veille désactivée. Le micro est coupé.'){enabled=false;nextDialogue=false;epoch++;checking=false;stopRec();show('off',message)}
  function suspend(){if(!enabled)return;epoch++;checking=false;stopRec();show('paused','Veille suspendue pendant l’échange.')}
  function fail(text){disable(text)}
  function launch(id){
   if(!enabled||id!==epoch)return;if(!allowed()){suspend();return}
   let biased=false;
   const strict=!!musicPlaying(),dialogue=nextDialogue&&!strict;nextDialogue=false;runningDialogue=dialogue;
   try{
    const R=engine(),r=new R();r.processLocally=true;if(r.processLocally!==true)throw Error('local');
    r.lang='fr-FR';r.continuous=true;r.interimResults=true;r.maxAlternatives=5;if(!dialogue)r.wakeKeyword=true;if(strict)r.musicPlayback=true;
    // Accentuer le prénom dans le moteur local si ce navigateur le permet.
    try{if(!dialogue&&biasAllowed&&'phrases' in r&&typeof globalThis.SpeechRecognitionPhrase==='function'){r.phrases=[new SpeechRecognitionPhrase('Lilo',8),new SpeechRecognitionPhrase('Coucou Lilo',5)];biased=true}}catch{}
    rec=r;started=Date.now();let pendingShort=false,speechActive=false,latest='',quietSince=0,finishing=false;const local=tessRecognition.hasSpeechTiming?.()||tessRecognition.isVosk();
    const diag=event=>{try{globalThis.StitchNative?.postMessage(JSON.stringify({action:'wakeDiagnostic',id:r._id||'wake',event}))}catch{}};
    const wakeNow=tail=>{if(rec!==r||!enabled||!allowed()||strict!==!!musicPlaying()){diag('gate-blocked');return false}diag('accepted');pendingShort=false;clearTimeout(shortTimer);nextDialogue=!strict&&!control(tail)&&!dialogueControl(tail);suspend();show('heard','✓ Lilo t’a entendu. Je t’écoute.');onWake(tail);return true};
    // Après une interaction, une nouvelle demande est acceptée sans le prénom.
    // Les paroles sont uniquement conservées en mémoire le temps de cet échange.
    function dialogueText(raw){const tail=match(raw);return tail===null?String(raw||'').trim():tail}
    function expireDialogue(){
      if(rec!==r)return;
      if(latest.trim()&&!speechActive){finishDialogue();return}
      nextDialogue=false;suspend();resume();
    }
    function finishDialogue(){
      if(rec!==r||finishing||speechActive||!latest.trim())return;
      finishing=true;clearTimeout(shortTimer);clearTimeout(dialogueTimer);
      flushTimer=setTimeout(()=>{if(rec===r)wakeNow(dialogueText(latest))},local?400:650);
      try{r.stop()}catch{wakeNow(dialogueText(latest))}
    }
    function armDialogue(){
      if(rec!==r||speechActive||finishing||!latest.trim())return;
      quietSince ||= Date.now();clearTimeout(shortTimer);
      shortTimer=setTimeout(finishDialogue,Math.max(0,(local?850:1000)-(Date.now()-quietSince)));
    }
    // Un appel très bref n'aboutit pas toujours à un résultat final.
    // Ne jamais lancer une commande provisoire : seule la forme du prénom
    // isolé peut déclencher l'écoute après un court silence.
    // Le prénom isolé peut rester un résultat provisoire si le moteur ne
    // produit pas de fin de parole (bruit ambiant, consonne finale courte).
    // Seulement pour les variantes explicites de Lilo, attendre une
    // transcription stable. Aucune commande provisoire n'est exécutée.
    let stableName=false;
    const reliableName=raw=>/^[\s\p{P}]*(?:(?:coucou|coco|salut|bonjour)[\s,!.?]+)?(?:lilou|lilo|stitch|stich|stitche|stiche|stitu|stitue|stch|stitchh)[\s\p{P}]*$/iu.test(folded(raw));
    function armShort(ms=local?200:500){clearTimeout(shortTimer);if(speechActive&&(native||!stableName))return;shortTimer=setTimeout(()=>{if(pendingShort&&(!speechActive||!native&&stableName))wakeNow('')},speechActive?Math.max(ms,700):ms)}
    // Android streams can remain open: the bridge emits a heartbeat every 2 s
    // after reading audio. A forced renewal every 20 s created capture gaps.
    // Recover only from a missing heartbeat, end or a recoverable capture error.
    function pulse(){clearTimeout(pulseTimer);pulseTimer=setTimeout(()=>{if(rec===r)again('heartbeat-timeout')},7000)}
    const native=typeof globalThis.StitchNative!=='undefined';
    let firstBeat=null;
    r.onheartbeat=()=>{if(rec===r&&native){firstBeat??=Date.now();if(Date.now()-firstBeat>=10000)unhealthyRestarts=0;pulse()}};
    r.onstart=()=>{if(rec===r){clearTimeout(watchdog);if(native)pulse();if(dialogue){show('dialogue','🎙 Dialogue actif · Je t’écoute.');dialogueTimer=setTimeout(expireDialogue,12000)}else show('on',strict?'🎙 Musique · dis « Lilo » pour une commande.':'🎙 Veille locale active · dis « Lilo ».')}};
    r.onresult=e=>{
     if(rec!==r||!enabled)return;if(!allowed()||strict!==!!musicPlaying()){resetProbe();if(!dialogue)diag('gate-blocked');return}
     if(strict){
      for(let i=e.resultIndex||0;i<e.results.length;i++){
       const part=e.results[i],raw=part[0]?.transcript;
       const tail=matchMusicAddress(raw);
       if(part.isFinal===true){
        // Best final hypothesis only. Never dispatch a partial command.
        resetProbe();
        diag(tail===null?'no-match-final':tail===''?'candidate-short':'candidate-command');
        if(tail!==null&&wakeNow(tail))return;
        if(tail===null&&musicCueSuffix(raw)&&Date.now()>=probeCooldownUntil){probeCooldownUntil=Date.now()+4000;if(wakeNow(''))return}
        continue;
       }
       if(tail===null&&!musicCueSuffix(raw)){resetProbe();continue}
       if(probePending||Date.now()<probeCooldownUntil)continue;
       // A continuous song can prevent the final endpoint. Wait for a stable
       // explicit address; a contradictory update cancels this preparation.
       probePending=true;
       probeTimer=setTimeout(()=>{
        probeTimer=null;
        if(rec!==r||!enabled||!allowed()||!musicPlaying()){resetProbe();return}
        probeDucked=true;onMusicProbe(true);diag('candidate-partial');
        // If reducing the playback still cannot produce a final endpoint,
        // hand over to a fresh, muted, bounded command capture; no partial text.
        probeDeadline=setTimeout(()=>{
         if(rec!==r||!enabled||!allowed()||!musicPlaying()){resetProbe();return}
         probeCooldownUntil=Date.now()+4000;
         wakeNow('');
        },900);
       },450);
      }
      return;
     }
     if(dialogue){const results=Array.from(e.results||[]);const text=results.map(x=>String(x?.[0]?.transcript||'').trim()).filter(Boolean).join(' ');if(!text)return;latest=text;if(results.length&&results.every(x=>x.isFinal===true)){wakeNow(dialogueText(latest));return}if(!speechActive)armDialogue();return}
     for(let i=e.resultIndex||0;i<e.results.length;i++){
      const part=e.results[i];let tail=null,reliable=false;
      for(let j=0;j<Math.min(5,part.length||1);j++){const raw=part[j]?.transcript;let candidate=match(raw);if(candidate===null&&native&&local&&part.isFinal===true&&nativeFinalAlias(raw))candidate='';if(candidate!==null){tail=candidate;reliable=reliableName(raw);break}}
      if(part.isFinal!==false){pendingShort=false;stableName=false;clearTimeout(shortTimer);diag(tail===null?'no-match-final':tail===''?'candidate-short':'candidate-command');if(tail===''&&speechActive&&!tessRecognition.hasSpeechTiming?.()){pendingShort=true;continue}if(tail!==null&&wakeNow(tail))return;continue}
      // Ne retient qu'un booléen, jamais le contenu des paroles ambiantes.
      pendingShort=tail===''&&reliable;stableName=pendingShort;if(pendingShort){diag('candidate-partial');armShort()}else clearTimeout(shortTimer);
     }
    };
    r.onspeechstart=()=>{speechActive=true;pendingShort=false;stableName=false;quietSince=0;clearTimeout(shortTimer);if(dialogue){clearTimeout(dialogueTimer);dialogueTimer=setTimeout(expireDialogue,30000)}};
    r.onspeechend=()=>{speechActive=false;if(dialogue){quietSince=Date.now();armDialogue();return}if(rec===r&&pendingShort)armShort(local?200:150)};
    function again(reason='end'){
     if(rec!==r)return;
     // A broken native session must not turn a stale partial into a command.
     // A normal end after our explicit stop still completes a dialogue.
     if(!native||reason==='end'&&finishing){
      if(dialogue&&latest.trim()&&wakeNow(dialogueText(latest)))return;
      if(pendingShort&&wakeNow(''))return;
     }
     if(native){diag(reason==='heartbeat-timeout'?'restart-heartbeat':reason==='end'?'restart-end':'restart-capture');if(dialogue)nextDialogue=true}
     clearTimeout(shortTimer);clearTimeout(watchdog);clearTimeout(dialogueTimer);clearTimeout(flushTimer);clearTimeout(pulseTimer);
     resetProbe();runningDialogue=false;rec=null;try{r.abort()}catch{}
     if(!enabled||!allowed()){suspend();return}
     fastFailures=Date.now()-started<1200?fastFailures+1:0;
     if(fastFailures>=4||native&&++unhealthyRestarts>=4){fail('La veille ne peut pas rester ouverte. Réactive-la si nécessaire.');return}
     retry=setTimeout(()=>{retry=null;launch(id)},200)
    }
    r.onend=()=>again('end');r.onerror=e=>{if(rec!==r)return;if(e.error==='phrases-not-supported'&&biasAllowed){biasAllowed=false;again('capture');return}if(['no-speech','aborted','audio-capture'].includes(e.error)){again('capture');return}fail(tessRecognition.errorMessage(e)+' Veille désactivée, micro coupé.')};
    show('starting','Préparation de la veille locale…');watchdog=setTimeout(()=>{if(rec===r)fail('Le micro ne s’ouvre pas. Veille désactivée.')},tessRecognition.isVosk()?130000:12000);r.start();
   }catch{if(biased&&enabled&&id===epoch){biasAllowed=false;stopRec();retry=setTimeout(()=>{retry=null;launch(id)},200)}else fail('La veille locale ne peut pas démarrer.')}
  }
  async function resume(){
   if(!enabled||checking||rec||retry!==null||!allowed())return;
   clearTimeout(retry);retry=null;const id=++epoch;checking=true;show('starting','Vérification du micro local…');watchdog=setTimeout(()=>{if(id===epoch)fail('Le micro ne répond pas. Veille désactivée.')},8000);
   try{
    if(!tessRecognition.supported())throw Error('local');
    const available=await tessRecognition.available({langs:['fr-FR'],processLocally:true});
    if(id!==epoch||!enabled)return;checking=false;clearTimeout(watchdog);
    if(available!=='available'){fail(available==='vosk-downloadable'?'Ouvre Lilo et installe l’écoute française (Vosk).':'Installe d’abord le français hors connexion dans Lilo.');return}
    fastFailures=0;unhealthyRestarts=0;launch(id)
   }catch{if(id===epoch)fail('Ce navigateur ne permet pas la veille vocale hors connexion.')}
  }
  function enable(){if(enabled)return;enabled=true;resume()}
  if(typeof document!=='undefined'&&typeof globalThis.StitchNative!=='undefined')document.addEventListener('stitchNativeResume',()=>{if(enabled){nextDialogue=nextDialogue||runningDialogue;suspend();resume()}});
  return {enable,disable,suspend,resume,continueDialogue:()=>{nextDialogue=!musicPlaying()},endDialogue:()=>{nextDialogue=false},isDialogue:()=>!musicPlaying()&&(nextDialogue||runningDialogue),enabled:()=>enabled};
 }
 function transfer(profile,enabled){try{if(enabled)sessionStorage.setItem('tessWakeTransfer',JSON.stringify({profile,until:Date.now()+300000}));else sessionStorage.removeItem('tessWakeTransfer')}catch{}}
 function takeTransfer(profile){try{const v=JSON.parse(sessionStorage.getItem('tessWakeTransfer')||'null');sessionStorage.removeItem('tessWakeTransfer');return !!(v&&v.profile===profile&&v.until>Date.now())}catch{return false}}
 // Préférence explicite par profil. Aucun son ni texte n'est conservé.
 function remember(profile,enabled){try{const key='stitch-wake-opt-in:'+profile;if(enabled)localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch{}}
 function preference(profile){try{return localStorage.getItem('stitch-wake-opt-in:'+profile)==='1'}catch{return false}}
 function transferDialogue(profile,active){try{if(active)sessionStorage.setItem('stitchDialogueTransfer',JSON.stringify({profile,until:Date.now()+30000}));else sessionStorage.removeItem('stitchDialogueTransfer')}catch{}}
 function takeDialogueTransfer(profile){try{const v=JSON.parse(sessionStorage.getItem('stitchDialogueTransfer')||'null');sessionStorage.removeItem('stitchDialogueTransfer');return !!(v&&v.profile===profile&&v.until>Date.now())}catch{return false}}
 return {create,match,matchMusic,matchMusicAddress,control,dialogueControl,exerciseControl,transfer,takeTransfer,remember,preference,transferDialogue,takeDialogueTransfer};
})();

