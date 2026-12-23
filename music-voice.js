/* Commandes musicales locales : aucun service externe, aucun stockage vocal. */
const musicVoice=(()=>{
 const normalize=v=>String(v||'').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const clean=v=>normalize(v).replace(/^(?:hey |salut |dis |coucou )?(?:tess)\b\s*/,'').replace(/\s*(?:s il te plait|merci)$/,'').trim();
 const aliases={'huntr x':['kpop demon hunters','k pop demon hunters','golden en francais','les chasseuses de demons'],'tous en scene 2':['sing 2','sing deux','tous en scene deux'],'vaeb':['vaeb','vaib'],'twice':['twice','twais'],'avicii':['avici','avitchi'],'nathan evans':['nathan evans'],'santa':['senta','la chanteuse santa','santa la chanteuse','centa']};
 function parse(text,tracks){
  const q=(clean(text)||normalize(text)).replace(/^(?:bonjour |coucou |salut )?(?:tess|tesse|test|tes) +/,'').replace(/^(?:alors |dis moi |s il te plait |ensuite )+/,'');
  if(!q)return {type:'unknown'};
  const exact=(...items)=>items.includes(q);
  if(exact('pause','mets en pause','met en pause','fais pause','pause la musique'))return {type:'pause'};
  if(exact('stop','arrete','arrete la musique','stoppe la musique','coupe la musique','arrete de jouer'))return {type:'stop'};
  if(exact('reprends','reprends la musique','continue','lecture','joue','relance la musique'))return {type:'resume'};
  if(exact('pas ca','pas celle la','une autre','un autre','une autre chanson','une autre musique','non une autre','choisis en une autre','change de musique','suivant','suivante','chanson suivante','morceau suivant','titre suivant','passe','passe a la suivante','change de chanson'))return {type:'next'};
  if(exact('precedent','precedente','chanson precedente','morceau precedent','titre precedent'))return {type:'prev'};
  if(exact('plus fort','monte le son','augmente le volume','augmente le son'))return {type:'volume',delta:.1};
  if(exact('moins fort','baisse le son','baisse le volume','moins de volume'))return {type:'volume',delta:-.1};
  if(exact('encore','repete','repete cette chanson','repete ce titre','rejoue ce morceau'))return {type:'repeat'};
  if(exact('ajoute a mes favoris','ajoute cette chanson a mes favoris','ajoute la a mes favoris','mets dans mes preferees','j aime cette chanson','j adore cette chanson','mets cette chanson dans mes preferees'))return {type:'like'};
  if(exact('mes favoris','mes chansons preferees','joue mes favoris','mets mes chansons preferees','ecoute mes favoris'))return {type:'favorites'};
  if(exact('bonjour','salut','coucou','bonsoir','bonjour tess','coucou tess'))return {type:'talk',reply:'Bonjour ! Tu as envie de chanter, de danser ou d’écouter de la musique ?'};
  if(exact('comment ca va','comment vas tu','ca va','tu vas bien'))return {type:'talk',reply:'Je suis prête à t’aider à choisir une musique. Et toi, comment te sens-tu ?'};
  if(exact('qui es tu','tu es qui','comment tu t appelles','quel est ton nom','tu es une vraie personne'))return {type:'talk',reply:'Je m’appelle Tess. Je suis un programme de ton carnet, pas une vraie personne. Je peux t’aider à choisir et écouter tes chansons.'};
  if(exact('merci','merci tess','merci beaucoup','c est gentil'))return {type:'talk',reply:'Avec plaisir !'};
  if(exact('au revoir','a bientot','bonne nuit'))return {type:'talk',reply:'À bientôt !'};
  if(exact('je vais bien','je suis contente','je suis heureuse','je suis de bonne humeur'))return {type:'talk',reply:'Super ! Tu veux écouter une chanson que tu aimes ?'};
  if(exact('je suis triste','je ne vais pas bien','je suis en colere','je suis inquiete','j ai peur'))return {type:'talk',reply:'Ce n’est pas toujours facile. Tu peux en parler à un adulte en qui tu as confiance. Si tu veux, je peux aussi t’aider à choisir une musique.'};
  if(exact('je m ennuie','je veux danser','j ai envie de danser','je veux chanter','conseille moi une chanson','que me conseilles tu','tu me conseilles quoi'))return {type:'suggest'};
  if(exact('quelle est cette chanson','c est quoi cette chanson','qui chante','qu est ce que j ecoute','quel est ce titre'))return {type:'now'};
  if(exact('quelles musiques j ai','quelles chansons j ai','quels artistes j ai','qui est dans ma bibliotheque','qu est ce que je peux ecouter'))return {type:'catalog'};
  if(exact('oui','oui je veux bien','oui vas y','oui merci','vas y','d accord','non','non merci','pas maintenant'))return {type:'answer',yes:!q.startsWith('non')&&q!=='pas maintenant'};
  if(exact('musique aleatoire','lecture aleatoire','mets de la musique','joue une chanson','surprends moi','mets une chanson','joue au hasard'))return {type:'random'};
  const target=q.replace(/^(?:(?:est ce que tu peux|peux tu|tu peux) )?(?:mets moi|met moi|met mio|mets mio|mets|met|joue moi|joue|lance moi|lance|je veux ecouter|je voudrais ecouter|j aimerais ecouter|fais moi ecouter|ecoute|cherche moi|cherche|trouve moi|trouve|choisis moi|choisis|propose moi|conseille moi)\b\s*/,'').replace(/^(?:une chanson de |un morceau de |des chansons de |les chansons de |une musique de |des musiques de |la musique de |une chanson d |un morceau d |la chanson |le titre |l artiste |artiste |l album |de la musique de |du |de la |de l |de |d )/,'').trim();
  if(!target||target.length<2)return {type:'unknown'};
  if(/\b(youtube|internet|spotify|tiktok|deezer|google|telecharge)\b/.test(q))return {type:'unknown'};
  const has=(v,k)=>!!k&&(' '+v+' ').includes(' '+k+' ');
  const candidates=tracks.map((m,i)=>({i,titles:[m.title,m.guessedTitle].map(normalize).filter(Boolean),artist:normalize(m.artist),album:normalize(m.album),artists:[m.artist,m.albumArtist,m.guessedArtist].map(normalize).filter(Boolean),filename:normalize(String(m.filename||'').replace(/\.[^.]+$/,''))}));
  const explicitArtist=/\b(?:artiste|chanteuse|chanteur|une chanson de|des chansons de|un morceau de|du)\b/.test(q);
  const wants=/\b(?:joue|jouer|mets|met|mettre|lance|lancer|ecouter|ecoute|musique|chanson|titre|entendre|cherche|chercher|trouve|trouver|voudrais|aimerais|veux|propose|proposer|choisis|choisir)\b/.test(q);
  const artistNames=[...new Set(candidates.flatMap(m=>m.artists))];
  const canonical=key=>Object.keys(aliases).find(a=>a===key||aliases[a].includes(key))||key;
  const artistMatches=(name,key)=>name===key||name.startsWith(key+' ')||name.endsWith(' '+key);
  function group(key){return candidates.filter(m=>m.artists.some(a=>artistMatches(a,key))||(key.length>=3&&(m.filename===key||m.filename.startsWith(key+' '))))}
  const groupResult=(g,field='artist')=>({type:'group',field,index:g[0].i,indices:g.map(m=>m.i)});
  const trackResult=g=>g.length===1?{type:'play',index:g[0].i}:{type:'ambiguous'};
  // Un titre exact ou titre + artiste l'emporte sur une mention de l'artiste.
  let found=explicitArtist?[]:candidates.filter(m=>m.titles.includes(target));
  if(found.length)return trackResult(found);
  found=candidates.filter(m=>m.titles.some(t=>t.length>=2&&m.artists.some(a=>target===t+' de '+a||target===t+' '+a||target===a+' '+t)));
  if(found.length)return trackResult(found);
  let g=group(canonical(target));
  if(g.length)return groupResult(g);
  g=candidates.filter(m=>m.album===target);
  if(g.length&&new Set(g.map(m=>m.artist)).size===1)return groupResult(g,'album');
  // Recherche d'une mention complète du titre dans une phrase libre.
  if(wants&&!/\b(?:pas|arrete|stop)\b/.test(q)){
   let hits=candidates.map(m=>({m,score:Math.max(0,...m.titles.filter(t=>t.length>=3&&has(q,t)&&!artistNames.includes(t)&&!/^(?:musique|chanson|titre|album|cool|sympa|bien)$/.test(t)).map(t=>t.length+100*(m.artists.some(a=>has(q,a)))))})).filter(x=>x.score).sort((a,b)=>b.score-a.score);
   if(hits.length&&(!explicitArtist||hits[0].score>=100))return trackResult(hits.filter(x=>x.score===hits[0].score).map(x=>x.m));
   const keys=[...new Set([...artistNames,...Object.keys(aliases)])].filter(k=>k.length>=3).sort((a,b)=>b.length-a.length);
   const names=keys.filter(k=>[k,...(aliases[k]||[])].some(a=>has(q,a))).filter(k=>group(k).length);
   if(names.length){const distinct=names.filter((k,i)=>!names.slice(0,i).some(a=>has(a,k)));if(distinct.length>1)return {type:'ambiguous'};return groupResult(group(distinct[0]))}
  }
  found=candidates.filter(m=>m.titles.some(t=>t.startsWith(target+' ')));
  if(found.length)return trackResult(found);
  // Intention naturelle : une ambiance ou une chanson à choisir, pas un titre inventé.
  const selection=naturalSelection(q);
  if(selection)return selection;
  return {type:'unknown'};
 }
 // MUSIC_RELEASE_49
 function naturalSelection(q){
  if(/\b(youtube|tiktok|spotify|internet|google|deezer|telecharge|site|video)\b/.test(q))return null;
  const music=/\b(musiques?|chansons?|morceaux?|titres?|sons?|quelque chose|un truc)\b/.test(q);
  const wants=/\b(mets|met|joue|lance|trouve|cherche|choisis|propose|conseille|ecouter|ecoute|entendre|envie|voudrais|aimerais|donne|surprends)\b/.test(q);
  if(!music||(!wants&&!/^(?:une|un|de la|des) /.test(q)))return null;
  const calm=/\b(calme|douce|doux|tranquille|paisible|relax|relaxante|reposante|apaisante|detendre|reposer|dormir|chill|reconfortante)\b/.test(q);
  const energy=/\b(danse|danser|bouge|bouger|dynamique|rythmee|rythme|energi[eq][a-z]*|joyeuse|joyeux|entrainante|ambianc[eé]|peche|motiver|motivation|festive|sport)\b/.test(q);
  const broad=/\b(cool|sympa|sympathique|bien|bonne|jolie|beau|belle|geniale|top|super|preferee|plait|plaisir|au hasard|n importe|un truc|quelque chose)\b/.test(q)||/\b(?:une|un|de la|des) (?:musique|chanson|morceau|titre|son)\s*$/.test(q);
  if(!calm&&!energy&&!broad)return null;
  const mood=calm?'calm':energy?'energy':'any';
  const suggests=/\b(propose|conseille|que me conseilles|tu me conseilles)\b/.test(q);
  return {type:suggests?'moodSuggest':'moodPlay',mood};
 }
 // MICRO_RELEASE_56 : écoute continue, validation volontaire, pauses tolérées.
 function create({button,setup,status,onCommand,allowed,onListening=()=>{},silenceMs=1000}){
  let recognition=null,timer=null,limit=null,retry=null,idle=null,generation=0,preparing=false,disposed=false,listening=false,availableState=null,checkSerial=0;
  let session=null;
  const engine=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  const opts={langs:['fr-FR'],processLocally:true};
  const say=t=>status.textContent=t;
  const supported=()=>{try{const R=engine();return !!R&&typeof R.available==='function'&&'processLocally' in new R()}catch{return false}};
  const setListening=value=>{if(listening!==value){listening=value;onListening(value)}};
  function buttons(){
   button.textContent=preparing?'⏳ Préparation du micro…':session?.finishing?'⏳ Tess termine l’écoute…':session?'✓ J’ai terminé de parler':'🎙 Parler';
   button.setAttribute('aria-pressed',String(!!session||preparing));
   button.disabled=!!session?.finishing;
  }
  function cancel(){
   generation++;preparing=false;clearTimeout(timer);clearTimeout(limit);clearTimeout(retry);clearTimeout(idle);
   const r=recognition;recognition=null;session=null;if(r)try{r.abort()}catch{}
   setListening(false);buttons();
  }
  function blocked(r){setup.hidden=!(r==='downloadable'||r==='downloading');say(r==='downloadable'||r==='downloading'?'Appuie sur « Installer le français hors connexion », puis sur Parler.':'Ce navigateur ne propose pas le micro français hors connexion. Écris ta demande juste en dessous.')}
  async function check(){
   const serial=++checkSerial,epoch=generation;
   if(!supported()){setup.hidden=true;say('Micro local indisponible sur ce navigateur. Écris ta demande juste en dessous.');return false}
   try{const r=await engine().available(opts);if(serial!==checkSerial||epoch!==generation||disposed)return false;
    availableState=r;if(r==='available'){setup.hidden=true;say('Micro prêt. Appuie sur Parler.');return true}blocked(r);return false
   }catch{if(epoch===generation&&!disposed)say('Le micro local n’est pas accessible. Écris ta demande.');return false}
  }
  const combine=parts=>parts.map(x=>String(x||'').trim()).filter(Boolean).join(' ').trim();
  function transcript(s){return combine([...s.parts,...s.segment])}
  function idleDelay(s){try{return Number(typeof silenceMs==='function'?silenceMs(transcript(s)):silenceMs)===1500?1500:1000}catch{return 1000}}
  function listeningText(s){const text=transcript(s);say('🔴 Je t’écoute. Prends ton temps. Appuie sur « J’ai terminé de parler » ou attends '+(idleDelay(s)===1500?'1,5 seconde':'1 seconde')+' de silence.'+(text?'\nTu as dit : « '+text+' »':''))}
  function armIdle(s){
   if(session!==s||s.finishing||s.speaking||!transcript(s)||s.idleArmed)return;
   s.idleArmed=true;idle=setTimeout(()=>{s.idleArmed=false;if(session===s&&!s.finishing&&!s.speaking)finish(s)},idleDelay(s));
  }
  function resetIdle(s){clearTimeout(idle);s.idleArmed=false}
  function deliver(s){
   if(session!==s)return;const text=transcript(s).slice(0,2000);cancel();
   if(!allowed()||disposed)return;
   if(!text){say('Je n’ai entendu aucun mot. Tu peux reprendre en appuyant sur Parler.');return}
   say('J’ai entendu : « '+text+' »');try{onCommand(text)}catch{say('Tess n’a pas pu traiter la demande. Réessaie ou écris-la.')}
  }
  function finish(s){
   if(session!==s||s.finishing)return;s.finishing=true;buttons();clearTimeout(limit);clearTimeout(retry);clearTimeout(timer);clearTimeout(idle);
   say('Tess termine l’écoute…');const r=recognition;
   if(!r){deliver(s);return}
   // stop() laisse le moteur renvoyer les derniers mots, contrairement à abort().
   timer=setTimeout(()=>deliver(s),s.lastFinal?350:900);
   try{r.stop()}catch{deliver(s)}
  }
  function resume(s,r){
   if(session!==s||recognition!==r)return;
   clearTimeout(timer);recognition=null;
   if(s.finishing){deliver(s);return}
   if(!allowed()||disposed){cancel();return}
   // Garder les mots déjà reconnus, même si Chrome ferme une session entre deux phrases.
   s.parts.push(...s.segment);s.segment=[];s.speaking=false;armIdle(s);s.failures=Date.now()-s.began<1200?s.failures+1:0;
   if(s.failures>=4){if(transcript(s)){armIdle(s);say('Micro en pause. Tess répond dans quelques secondes ou quand tu appuies sur « J’ai terminé de parler ».')}else{cancel();say('Le micro ne parvient pas à rester ouvert. Écris ta demande ou réessaie.')}return}
   listeningText(s);retry=setTimeout(()=>{if(session===s&&!s.finishing)launch(s)},220);
  }
  function launch(s){
   if(session!==s||!allowed()||disposed){if(session===s)cancel();return}
   try{
    const R=engine(),r=new R();r.processLocally=true;if(r.processLocally!==true)throw Error('local');
    r.lang='fr-FR';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;recognition=r;preparing=false;s.began=Date.now();buttons();
    r.onstart=()=>{if(recognition!==r||s.finishing)return;clearTimeout(timer);listeningText(s);armIdle(s)};
    r.onspeechstart=()=>{if(recognition===r&&session===s){s.speaking=true;resetIdle(s)}};
    r.onspeechend=()=>{if(recognition===r&&session===s){s.speaking=false;armIdle(s)}};
    r.onresult=e=>{
     if(recognition!==r||session!==s)return;
     // SpeechRecognition fournit les résultats cumulatifs de cette session.
     // Remplacer les hypothèses provisoires au lieu de dupliquer les mots.
     const results=e.results||[];s.segment=Array.from(results,result=>result?.[0]?.transcript||'');s.lastFinal=results.length>0&&Array.from(results).every(result=>result.isFinal===true);
     resetIdle(s);if(s.lastFinal){s.speaking=false;armIdle(s)}
     
     if(!s.finishing)listeningText(s);
    };
    r.onerror=e=>{
     if(recognition!==r||session!==s)return;const err=e?.error;
     if(s.finishing){deliver(s);return}
     if(err==='no-speech'){resume(s,r);try{r.abort()}catch{}return}
     cancel();
     if(err==='not-allowed'||err==='service-not-allowed')say('Micro refusé. Autorise le micro pour le Carnet dans les paramètres de Chrome et de l’appareil.');
     else if(err==='audio-capture')say('Aucun micro détecté. Vérifie le micro de l’appareil.');
     else if(err==='language-not-supported'){availableState=null;check()}
     else say('Reconnaissance locale indisponible. Écris ta demande ou réessaie.');
    };
    r.onend=()=>resume(s,r);
    clearTimeout(timer);timer=setTimeout(()=>{if(recognition===r){cancel();say('Le micro ne s’ouvre pas. Vérifie son autorisation dans Chrome.')}},12000);
    say('Ouverture du micro… Autorise-le si Chrome te le demande.');r.start()
   }catch{if(session===s){cancel();say('Impossible d’ouvrir le micro local. Vérifie son autorisation ou écris ta demande.')}}
  }
  function begin(epoch,seed=""){
   if(epoch!==generation||!allowed()||disposed){if(epoch===generation){cancel();say('Tess n’est pas prête. Réessaie dans un instant.')}return}
   const s=session={parts:seed?[seed]:[],segment:[],lastFinal:!!seed,finishing:false,speaking:false,idleArmed:false,failures:0,began:Date.now()};
   // Limite de sécurité : aucune écoute perpétuelle, même en cas d’oubli.
   limit=setTimeout(()=>finish(s),90000);launch(s);
  }
  async function start(initial){
   const seed=typeof initial==='string'?initial.trim():'';
   if(session){finish(session);return}
   if(preparing){cancel();say('Micro arrêté.');return}
   if(disposed)return;if(!allowed()){say('Tess est en cours de chargement. Réessaie dans un instant.');return}
   const epoch=++generation;preparing=true;buttons();say('Préparation du micro hors connexion…');
   if(!supported()){cancel();blocked('unavailable');return}
   setListening(true);
   if(availableState==='available'){begin(epoch,seed);return}
   timer=setTimeout(()=>{if(epoch===generation){cancel();say('Le micro ne répond pas. Écris ta demande ou réessaie.')}},8000);
   try{
    const r=await engine().available(opts);
    if(epoch!==generation||disposed)return;
    if(!allowed()){cancel();say('Tess n’est pas prête. Réessaie.');return}
    availableState=r;if(r!=='available'){cancel();blocked(r);return}
    begin(epoch,seed)
   }catch{if(epoch===generation){cancel();say('Impossible de vérifier le micro hors connexion. Écris ta demande.')}}
  }
  setup.onclick=async()=>{if(!allowed()||!supported()||typeof engine().install!=='function'){say('Installation du français indisponible sur cet appareil.');return}cancel();setup.disabled=true;say('Installation du français hors connexion…');try{const ok=await engine().install(opts);if(allowed()){availableState=null;if(ok)await check();else say('Installation incomplète. Vérifie la connexion et réessaie.')}}catch{if(allowed())say('Impossible d’installer le français.')}finally{setup.disabled=false}};
  button.onclick=start;
  return {cancel,check,start,dispose:()=>{disposed=true;cancel()}};
 }
 return {parse,create,naturalSelection};
})();
