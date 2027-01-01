/* Interprétation locale facultative : aucune commande n'est exécutée directement par le modèle. */
const stitchAI=(()=>{
 const native=globalThis.StitchAI;
 let serial=0,ready=false,working=false,chatCapable=null,nativeState=null,modelInstalled=false,nativeReason='';
 const chatController=typeof liloConversation!=='undefined'?liloConversation.create({post:m=>native?.postMessage(JSON.stringify(m))}):null;
 function observeStatus(m){nativeState=m.status;if(typeof m.modelInstalled==='boolean')modelInstalled=m.modelInstalled;if(m.status==='missing')modelInstalled=false;nativeReason=m.reason||'';ready=m.status==='ready'&&(m.chat===true||m.residentChat===true||Array.isArray(m.capabilities)&&m.capabilities.includes('chat'));if(m.status==='timeout'||m.status==='error'){chatCapable=null;return false}if(m.status==='loading'||m.status==='busy'){chatCapable=true;return false}chatCapable=m.chat===true||m.residentChat===true||Array.isArray(m.capabilities)&&m.capabilities.includes('chat');return ready}
 async function chatAvailable({valid=()=>true,onWait=()=>{}}={}){
  if(!native||!chatController||working)return false;
  const until=Date.now()+20000;
  do{
   if(!valid())return false;
   try{observeStatus(await ask('status',{},1500))}catch{return false}
   if(!valid())return false;
   if(ready)return chatCapable===true;
   if(!['loading','busy'].includes(nativeState))return false;
   onWait();await new Promise(r=>setTimeout(r,400));
  }while(Date.now()<until);
  return false;
 }
 const privateRequest=raw=>typeof liloConversation!=='undefined'&&liloConversation.needsSupport(raw);
 function chat(o){return chatController&&ready&&chatCapable===true?chatController.run(o):Promise.resolve({status:'fallback',text:''})}
 // V31 : la conversation ne dépend plus du démarrage du modèle. En arrière-plan,
 // on actualise son état ; les salutations sûres ont toujours un repli immédiat.
 let checking=null,lastCheck=0;
 async function dialogue(o){
  if(!chatController)return {status:'fallback',text:''};
  if(native&&!ready&&!checking&&Date.now()-lastCheck>5000){
   lastCheck=Date.now();checking=chatAvailable({valid:o.valid||(()=>true)}).catch(()=>false).finally(()=>{checking=null});
  }
  // Salutations immédiates. Pour une vraie question, laisser une chance au modèle
  // déjà chargé ou en préparation plutôt que de répondre trop vite « je ne sais pas ».
  if(checking&&!ready&&!liloConversation.social(o.text)){
   let timer;await Promise.race([checking,new Promise(r=>{timer=setTimeout(r,10000)})]);clearTimeout(timer);
  }
  if(o.valid&&!o.valid())return {status:'cancelled',text:''};
  return chatController.run({...o,natural:true,localOnly:!(native&&ready&&chatCapable===true&&!working)});
 }
 function rememberDirect(o){chatController?.rememberDirect(o)}
 function chatSocial(scope,text){return !!chatController?.socialContinuation(scope,text)}
 function chatHistory(scope){return !!chatController?.hasHistory(scope)}
 function chatSujet(){return chatController?.sujet?.()||null}
 function cancelChat(){chatController?.cancel()}
 function resetChat(){chatController?.reset()}
 const pending=new Map();
 if(native)native.onmessage=e=>{try{const m=JSON.parse(e.data);if(chatController?.accept(m))return;const p=pending.get(m.id);if(!p)return;if(p.stream){if(m.type==='start')return;if(m.type==='delta'){p.buffer+=String(m.text||'').slice(0,100);return}m.status=m.type==='done'&&m.status==='ok'?'ok':'error';m.text=p.buffer}pending.delete(m.id);clearTimeout(p.timer);p.resolve(m)}catch{}};
 const ask=(action,extra={},timeout=15000)=>new Promise(resolve=>{const id=Date.now().toString(36)+'-'+(++serial);let timer=setTimeout(()=>{pending.delete(id);if(action==='choose'||action==='chat')try{native.postMessage(JSON.stringify({id,action:'cancel'}))}catch{}resolve({status:'timeout'})},timeout);pending.set(id,{resolve,timer,stream:action==='chat',buffer:''});try{native.postMessage(JSON.stringify({id,action,...extra}))}catch{clearTimeout(timer);pending.delete(id);resolve({status:'error'})}});
 const normalize=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}return row[b.length]}
 function shortlist(raw,choices,known){const q=normalize(raw);if(!q||q.length>200)return [];const ranked=[...new Set(choices.filter(x=>typeof x==='string'&&x.length<=100&&!/\b(?:dodo|bonne nuit|verrou|efface|supprime|reset|code|parent|micro)\b/i.test(x)))].map(x=>{const n=normalize(x);return {x,score:distance(q,n)/Math.max(q.length,n.length,1)}}).filter(x=>x.score<=.72).sort((a,b)=>a.score-b.score);const result=[];for(const item of ranked){if(known(item.x))result.push(item.x);if(result.length>=12)break}return result}
 async function correct(raw,choices,known){if(!native||privateRequest(raw)||working||chatCapable||chatController?.busy())return null;working=true;try{if(!ready){observeStatus(await ask('status'))}if(!ready||chatCapable)return null;const shortlistChoices=shortlist(raw,choices,known);if(!shortlistChoices.length)return null;const m=await ask('choose',{text:String(raw).slice(0,200),choices:shortlistChoices,budgetMs:3500},4000);const result=m.status==='ok'?shortlistChoices[m.choice]:null;return result&&known(result)?result:null}finally{working=false}}
 async function pedagogicalIntent(raw,context){if(!native||privateRequest(raw)||working||chatCapable||chatController?.busy())return null;working=true;try{if(!ready){observeStatus(await ask('status'))}if(!ready||chatCapable)return null;const choices=['relis la question','un indice','explique la methode pas a pas'];const msg=await ask('choose',{text:('Exercice : '+context+' ; demande : '+raw).slice(0,200),choices},48000);return msg.status==='ok'?choices[msg.choice]||null:null}catch{return null}finally{working=false}}
 // L'IA choisit une action autorisée. La transcription originale est indépendante
 // de l'énoncé et n'est jamais réécrite en réponse scolaire.
 async function pilotDecision(raw,context,options,deadline=6500){
  if(!native||privateRequest(raw)||working||chatController?.busy()||!Array.isArray(options)||!options.length)return null;
  const list=options.slice(0,8).filter(o=>o&&typeof o.id==='string'&&typeof o.label==='string');
  if(!list.length)return null;
  const c=typeof context==='string'?{exercise:context}:context||{};
  working=true;
  try{
   if(!ready)observeStatus(await ask('status',{},Math.min(1500,deadline)));
   if(!ready||chatCapable!==true)return null;
   const recit=list.map((o,i)=>(i+1)+') '+String(o.label).slice(0,160)+(o.description?' — '+String(o.description).slice(0,75):'')).join('\n');
   const msg=await ask('chat',{text:String(raw).slice(0,250),sources:[{title:'Actions autorisées',recit}],context:{mode:'pilot',grade:String(c.grade||'').slice(0,30),subject:String(c.subject||'').slice(0,60),exercise:String(c.exercise||'').slice(0,800),last:String(c.last||'').slice(0,300),step:String(c.step||'').slice(0,150)},history:[],maxTokens:8},Math.max(1000,deadline));
   const n=/^\s*([1-8])\s*[.)]?\s*$/.exec(msg.text||'');
   return msg.status==='ok'&&n?list[Number(n[1])-1]?.id||null:null;
  }catch{return null}finally{working=false}
 }
 async function chooseRemediation(raw,context,options,deadline=4800){
  if(!Array.isArray(options)||!options.length)return null;
  const list=options.slice(0,8).map((o,i)=>({id:String(i),label:o.label,description:o.text}));
  const action=await pilotDecision(raw,context,list,Math.max(4800,deadline));
  return action===null?null:options[Number(action)]?.text||null;
 }
 // Diagnostic réel : aucune réponse de secours n'est comptée comme succès.
 async function runPilotDiagnostic(output){
  if(!output||output.dataset.running==='1')return;
  output.dataset.running='1';output.textContent='Vérification de la disponibilité de Ministral…';
  const actions=[{id:'help',label:'Expliquer par une petite étape ou un exemple'},{id:'reread',label:'Relire l’énoncé demandé'},{id:'clarify',label:'Demander de préciser ou de répéter ce qui est ambigu'}];
  const samples=[
   {raw:'Je ne comprends toujours pas',context:{grade:'CM2',subject:'Mathématiques',exercise:'28 élèves en quatre équipes de même taille.',last:'Il faut partager équitablement.'},expected:'help'},
   {raw:'Relis la question s’il te plaît',context:{grade:'CM2',subject:'Français',exercise:'Conjugue marcher à l’imparfait avec mes amies.'},expected:'reread'},
   {raw:'Edmond',context:{grade:'CM2',subject:'Français',exercise:'Trouve le sujet de la phrase. La transcription peut être un prénom ou une demande d’aide.'},expected:'clarify'}
  ];
  try{
   const available=await chatAvailable({valid:()=>output.isConnected!==false});
   if(!available){output.textContent='Ministral indisponible ou non chargé : aucun test effectué.';return}
   let pass=0,lines=[];
   for(let i=0;i<samples.length;i++){
    if(output.isConnected===false)return;
    const sample=samples[i];output.textContent=lines.join('\n')+'\nTest '+(i+1)+' / '+samples.length+'…';
    const id=await pilotDecision(sample.raw,sample.context,actions,12000);
    if(id===sample.expected)pass++;
    lines.push((id===sample.expected?'✓ ':id===null?'? ':'✗ ')+sample.raw+' : '+(actions.find(a=>a.id===id)?.label||'aucune décision valide'));
   }
   output.textContent=lines.join('\n')+'\n'+pass+' / '+samples.length+' décisions attendues. Test sur le modèle local, sans solution de secours.';
  }finally{output.dataset.running='0'}
 }
 function mount(anchor){
  if(!native||!anchor?.parentElement)return;
  const b=document.createElement('button');b.type='button';b.textContent='Installer l’IA locale';
  const st=document.createElement('small');anchor.parentElement.append(b,st);
  const update=()=>{
   b.hidden=modelInstalled||ready||nativeState==='loading'||nativeState==='busy';
   st.textContent=ready?'Ministral · moteur local prêt':nativeState==='error'&&modelInstalled?'Ministral · modèle présent, moteur indisponible ('+(nativeReason||'erreur native')+')':nativeState==='loading'||nativeState==='busy'?'Préparation de Ministral…':modelInstalled?'Ministral · modèle présent, non validé':'IA locale facultative';
  };
  ask('status',{},3000).then(async m=>{observeStatus(m);update();if(nativeState==='loading'){await chatAvailable();update()}});
  b.onclick=async()=>{
   b.disabled=true;st.textContent='Choisis le fichier Ministral.gguf.';
   const m=await ask('import',{},300000);
   if(m.status==='installed'||m.status==='ready'){modelInstalled=true;await chatAvailable();update()}
   else {st.textContent='Installation non terminée : sélectionne le fichier officiel de 2,15 Go.'}
   b.disabled=false;
  }
 }
 return {correct,mount,shortlist,pedagogicalIntent,chooseRemediation,pilotDecision,runPilotDiagnostic,chatAvailable,chat,dialogue,rememberDirect,chatHistory,chatSocial,chatSujet,cancelChat,resetChat};
})();
/* Commandes musicales locales : aucun service externe, aucun stockage vocal. */
const musicVoice=(()=>{
 const normalize=v=>String(v||'').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const clean=v=>normalize(v).replace(/^(?:hey |salut |dis |coucou )?(?:stitch|stich|stitche|stiche|stick|stik|tess)\b\s*/,'').replace(/\s*(?:s il te plait|merci)$/,'').replace(/\s+(?:en fond sonore|en musique de fond|en arriere plan|pendant que je travaille|pendant mes devoirs|pendant que je lis)(?:\s.*)?$/,'').replace(/^(mets|met|joue|lance) (?:moi )?(?:de la musique|la musique) (?!de |d )/,'$1 ').trim();
 const aliases={"huntr x":["kpop demon hunters","k pop demon hunters","golden en francais","les chasseuses de demons","hunter x","hunters x","hanter x","hanteur x"],"tous en scene 2":["sing 2","sing deux","tous en scene deux"],"vaeb":["vaeb","vaib","veb"],"twice":["twice","twais","touais","twaisse"],"avicii":["avici","avitchi","avit chi"],"nathan evans":["natan evans","nathan evance","natan evance","wellerman","weller man","ouelerman","welerman"],"santa":["senta","centa","sanda","santa la chanteuse","la chanteuse santa","senta la chanteuse","santah"],"louane":["luan","louan","louenne","lou anne","l ouane","lou hann","louane la chanteuse"],"helena":["elena","helena bailly","elena bailly","helena bailli"],"marine":["marine la chanteuse","marine de la star ac","marine delplace"],"soprano":["sop rano","sopranot","sopranaux","sopranno"],"katseye":["katseye","catseye","cat's eye","cats eye","cat sai","kat sai","katseil","cats aie","kat say","cat say","kat eye","cat taille"],"taylor swift":["tailor swift","taylor souift","tailleur swift","taylor swifte","taylor suisse","taylor suift"],"imagine dragons":["imagine dragon","imagine dragones","imagin dragons","imagin dragon"],"dua lipa":["doua lipa","doualipa","dua lippa","doua lippa"],"blackpink":["black pink","blak pink","black pinque","black ping","blac pink"],"rose":["rosee","rosay","rosé","rose de blackpink","rose black pink"],"bruno mars":["brunomars","bruneau mars","bruno marse"]};
 function parse(text,tracks){
  const q=(clean(text)||normalize(text)).replace(/^(?:joe|jo|joie|jou) +/,'joue ').replace(/^(?:bonjour |coucou |salut )?(?:stitch|stich|stitche|stiche|stick|stik|tess|tesse|test|tests|teste|testes|these|theses|tes|t es) +/,'').replace(/^(?:alors |dis moi |s il te plait |ensuite )+/,'');
  if(!q)return {type:'unknown'};
  if(/^(?:joe|jo|joie|jou)$/.test(q))return {type:'musicClarify'};
  const exact=(...items)=>items.includes(q);
  const action=q.replace(/^(?:(?:est ce que )?tu peux|peux tu|pourrais tu|tu pourrais|tu veux bien|je voudrais que tu|j aimerais que tu|je veux que tu|je voudrais|j aimerais|je veux) +/,'').replace(/^(?:un peu|s il te plait) +/,'').replace(/ +(un peu|stp|s il te plait|merci)$/,'');
  const control=(...items)=>items.includes(action);
  if(control('ma musique','ma bibliotheque','ma bibliotheque musicale','mes chansons','mes musiques','mes albums','mes artistes')||
     /^(?:ouvre|ouvrir|montre|montrer|affiche|afficher|presente|voir|regarder|va dans|aller dans)(?: moi)? (?:ma bibliotheque(?: musicale| de musique)?|ma musique(?: dans ma bibliotheque(?: musicale)?)?|mes musiques|mes chansons|mes albums|mes artistes|la bibliotheque musicale|la bibliotheque de musique)$/.test(action))
   return {type:'libraryView'};
  const volumeSubject='(?:le |du |ce |la |de la )?(?:son|volume|musique)';
  if(new RegExp('^(?:baisse|baisser|baisses|diminue|diminuer|reduis|reduire) (?:un peu )?'+volumeSubject+'$').test(action)||control('baisse','baisser','moins fort','moins de volume','moins de son','mets moins fort','volume plus bas','le son moins fort','c est trop fort'))return {type:'volume',delta:-.1};
  if(new RegExp('^(?:monte|monter|montes|augmente|augmenter|augmentes) (?:un peu )?'+volumeSubject+'$').test(action)||control('monte','monter','plus fort','plus de son','plus de volume','mets plus fort','volume plus haut','le son plus fort','c est trop bas'))return {type:'volume',delta:.1};
  if(control('pause','mettre en pause','mets en pause','met en pause','fais pause','fais une pause','pause la musique','mets la musique en pause','mettre la musique en pause','arrete un instant','suspend la musique'))return {type:'pause'};
  if(control('stop','faire stop','fais stop','arrete','arreter','arretes','arrete la musique','arreter la musique','stoppe la musique','stopper la musique','coupe la musique','couper la musique','coupe le son','arrete de jouer','arrete de chanter','stop la musique','stop musique'))return {type:'stop'};
  if(control('reprends','reprendre','reprends la musique','reprendre la musique','continue','continuer','continue la musique','remets la musique','relance la musique','lecture','joue'))return {type:'resume'};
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
  if(exact('bonjour','salut','coucou','bonsoir','bonjour stitch','coucou stitch','bonjour tess','coucou tess'))return {type:'talk',reply:'Bonjour ! Tu as envie de chanter, de danser ou d’écouter de la musique ?'};
  if(exact('comment ca va','comment vas tu','ca va','tu vas bien'))return {type:'talk',reply:'Je suis prêt à t’aider à choisir une musique. Et toi, comment te sens-tu ?'};
  if(exact('qui es tu','tu es qui','comment tu t appelles','quel est ton nom','tu es une vraie personne'))return {type:'talk',reply:'Je m’appelle Tess. Je suis un programme de ton carnet, pas une vraie personne. Je peux t’aider à choisir et écouter tes chansons.'};
  if(exact('merci','merci stitch','merci tess','merci beaucoup','c est gentil'))return {type:'talk',reply:'Avec plaisir !'};
  if(exact('au revoir','a bientot','bonne nuit'))return {type:'talk',reply:'À bientôt !'};
  if(exact('je vais bien','je suis contente','je suis heureuse','je suis de bonne humeur'))return {type:'talk',reply:'Super ! Tu veux écouter une chanson que tu aimes ?'};
  if(exact('je suis triste','je ne vais pas bien','je suis en colere','je suis inquiete','j ai peur'))return {type:'talk',reply:'Ce n’est pas toujours facile. Tu peux en parler à un adulte en qui tu as confiance. Si tu veux, je peux aussi t’aider à choisir une musique.'};
  if(exact('je m ennuie','je veux danser','j ai envie de danser','je veux chanter','conseille moi une chanson','que me conseilles tu','tu me conseilles quoi'))return {type:'suggest'};
  if(exact('quelle est cette chanson','c est quoi cette chanson','qui chante','qu est ce que j ecoute','quel est ce titre'))return {type:'now'};
  if(exact('quelles musiques j ai','quels artistes j ai','qui est dans ma bibliotheque','qu est ce que je peux ecouter'))return {type:'catalog'};
  if(exact('oui','oui je veux bien','oui vas y','oui merci','vas y','d accord','non','non merci','pas maintenant'))return {type:'answer',yes:!q.startsWith('non')&&q!=='pas maintenant'};
  if(exact('musique aleatoire','lecture aleatoire','mets de la musique','joue une chanson','surprends moi','mets une chanson','joue au hasard'))return {type:'random'};
  const target=q.replace(/^(?:(?:est ce que tu peux|peux tu|tu peux) )?(?:mets moi|met moi|met mio|mets mio|mets|met|joue moi|joue|lance moi|lance|je veux ecouter|je voudrais ecouter|j aimerais ecouter|fais moi ecouter|ecoute|cherche moi|cherche|trouve moi|trouve|choisis moi|choisis|propose moi|conseille moi)\b\s*/,'').replace(/^(?:une chanson de |un morceau de |des chansons de |les chansons de |une musique de |des musiques de |la musique de |une chanson d |un morceau d |la chanson |le titre |l artiste |artiste |l album |de la musique de |du |de la |de l |de |d )/,'').trim();
  if(!target||target.length<2)return {type:'unknown'};
  if(/\b(youtube|internet|spotify|tiktok|deezer|google|telecharge)\b/.test(q))return {type:'unknown'};
  const has=(v,k)=>!!k&&(' '+v+' ').includes(' '+k+' ');
  // Un fichier peut porter l'artiste, le numéro de piste, le titre et des
  // annotations dans son nom. Indexer tous ces champs, sans modifier les MP3.
  const variants=(value,artists)=>{
   const raw=String(value||'').replace(/\.(?:mp3|m4a|wav|ogg|flac|aac)$/i,'').replace(/\([^)]*\b(?:official|video|audio|lyrics|paroles|clip|remaster|album complet)\b[^)]*\)/gi,'').replace(/\[[^\]]*\]/g,'');
   const n=normalize(raw),out=new Set([n,n.replace(/^\d{1,3} +/,'')]);
   for(const v of [...out])for(const a of artists){if(a&&v.startsWith(a+' '))out.add(v.slice(a.length+1));if(a&&v.endsWith(' '+a))out.add(v.slice(0,-a.length-1))}
   for(const v of [...out]){const trimmed=v.replace(/^(?:album|titre|track|piste) +/,'').replace(/ +(?:official (?:video|audio)|lyrics|paroles|clip officiel|album complet)$/,'').trim();if(trimmed)out.add(trimmed)}
   return [...out].filter(Boolean)
  };
  const candidates=tracks.map((m,i)=>{
   const artists=[...new Set([m.artist,m.albumArtist,m.guessedArtist].map(normalize).filter(Boolean))];
   const filename=normalize(String(m.filename||'').replace(/\.[^.]+$/,''));
   const known=[...new Set([m.title,m.guessedTitle].flatMap(v=>variants(v,artists)))];
   const files=variants(m.filename,artists);
   return {i,titles:[...new Set([...known,...files])],known,artist:normalize(m.artist),album:normalize(m.album),artists,filename}
  });
  const explicitArtist=/\b(?:artiste|chanteuse|chanteur|une chanson de|des chansons de|un morceau de|du)\b/.test(q);
  const wants=/\b(?:joue|jouer|mets|met|mettre|lance|lancer|ecouter|ecoute|musique|chanson|titre|entendre|cherche|chercher|trouve|trouver|voudrais|aimerais|veux|propose|proposer|choisis|choisir)\b/.test(q);
  const artistNames=[...new Set(candidates.flatMap(m=>m.artists))];
  const canonical=key=>Object.keys(aliases).find(a=>a===key||aliases[a].some(v=>normalize(v)===key))||key;
  const artistMatches=(name,key)=>canonical(name)===key||name===key||name.startsWith(key+' ')||name.endsWith(' '+key);
  function group(key){return candidates.filter(m=>m.artists.some(a=>artistMatches(a,key))||(key.length>=3&&(m.filename===key||m.filename.startsWith(key+' '))))}
  const groupResult=(g,field='artist')=>({type:'group',field,index:g[0].i,indices:g.map(m=>m.i)});
  const trackResult=g=>g.length===1?{type:'play',index:g[0].i}:{type:'ambiguous',indices:g.map(m=>m.i)};
  const cleaned=target.replace(/^(?:(?:est ce que |est ce qu |tu |je veux que tu |j aimerais que tu |je voudrais que tu )?(?:tu )?(?:pourrais|pourrait|peux|peut) )?(?:(?:me )?(?:mettre|mettes|jouer|joues|lancer|lances|faire ecouter|fasses ecouter|ecouter|entendre) )+/,'').replace(/^(?:la chanson |le morceau |le titre |une chanson |le son )/,'').replace(/ +(?:s il te plait|maintenant|merci|pour moi)$/,'').trim();
  if(/\b(?:quels titres|quelles chansons|quels morceaux|liste (?:des |de mes |de )?(?:titres|chansons|morceaux)|montre (?:moi )?(?:les |mes )?(?:titres|chansons|morceaux))\b/.test(q)){
   const names=[...new Set([...artistNames,...Object.keys(aliases)])].filter(k=>[k,...(aliases[k]||[])].some(a=>has(q,a))&&group(k).length).sort((a,b)=>b.length-a.length);
   const chosen=names.length?group(names[0]):candidates;
   return {type:'titleCatalog',indices:chosen.map(m=>m.i)}
  }
  // Le titre complet est prioritaire, sauf demande explicite d'un artiste.
  let found=explicitArtist?[]:candidates.filter(m=>m.known.includes(cleaned)&&!m.artists.includes(cleaned));
  if(found.length)return trackResult(found);
  found=candidates.filter(m=>m.titles.some(t=>t.length>=2&&m.artists.some(a=>cleaned===t+' de '+a||cleaned===t+' '+a||cleaned===a+' '+t)));
  if(found.length)return trackResult(found);
  let g=group(canonical(cleaned));
  if(g.length)return groupResult(g);
  found=explicitArtist?[]:candidates.filter(m=>m.titles.includes(cleaned));
  if(found.length)return trackResult(found);
  g=candidates.filter(m=>m.album===cleaned);
  if(g.length&&new Set(g.map(m=>m.artist)).size===1)return groupResult(g,'album');
  if(wants&&!/\b(?:pas|arrete|stop)\b/.test(q)){
   let hits=candidates.map(m=>({m,score:Math.max(0,...m.titles.filter(t=>t.length>=3&&has(q,t)&&!artistNames.includes(t)&&!/^(?:musique|chanson|titre|album|cool|sympa|bien)$/.test(t)).map(t=>t.length+100*(m.artists.some(a=>has(q,a)))))})).filter(x=>x.score).sort((a,b)=>b.score-a.score);
   if(hits.length&&(!explicitArtist||hits[0].score>=100))return trackResult(hits.filter(x=>x.score===hits[0].score).map(x=>x.m));
   // Un titre seul peut être inclus dans « artiste - titre », ou dans un nom
   // sans séparateur. N'accepter ce rapprochement que s'il est unique.
   if(!explicitArtist&&cleaned.length>=3){
    const partial=candidates.filter(m=>m.titles.some(t=>has(t,cleaned))&&!m.artists.includes(cleaned));
    if(partial.length)return trackResult(partial);
   }
   const keys=[...new Set([...artistNames,...Object.keys(aliases)])].filter(k=>k.length>=3).sort((a,b)=>b.length-a.length);
   const names=keys.filter(k=>[k,...(aliases[k]||[])].some(a=>has(q,a))).filter(k=>group(k).length);
   if(names.length){const distinct=names.filter((k,i)=>!names.slice(0,i).some(a=>has(a,k)));if(distinct.length>1)return {type:'ambiguous'};return groupResult(group(distinct[0]))}
  }
  // Saisie du titre sans verbe : suffixe de fichier ou faute de transcription limitée.
  if(wants&&cleaned.length>=5&&cleaned.length<=60){
   const compact=v=>normalize(v).replace(/ /g,'');const dist=(a,b)=>{let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,r[j]+1,r[j-1]+Number(a[i-1]!==b[j-1]));r=n}return r[b.length]};
   const raw=compact(cleaned),near=[...new Set(artistNames.map(canonical))].map(k=>({k,n:Math.min(...[k,...(aliases[k]||[])].map(v=>dist(raw,compact(v))))})).filter(x=>x.n<=Math.min(2,Math.floor(raw.length/5))).sort((a,b)=>a.n-b.n);
   if(near.length===1)return groupResult(group(near[0].k));if(near.length>1){const tied=near.filter(x=>x.n<=near[0].n+1);if(tied.length===1)return groupResult(group(near[0].k));return {type:'ambiguous',indices:[...new Set(tied.flatMap(x=>group(x.k).map(v=>v.i)))]}}
  }
  if(!explicitArtist&&cleaned.length>=3){
   found=candidates.filter(m=>m.titles.some(t=>has(t,cleaned))&&!m.artists.includes(cleaned));if(found.length)return trackResult(found);
   const distance=(a,b)=>{let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=n}return r[b.length]};
   const key=cleaned.replace(/ /g,'');
   if(key.length>=5&&key.length<=80){let near=candidates.map(m=>({m,n:Math.min(...m.titles.filter(t=>t.length<=100).map(t=>distance(key,t.replace(/ /g,''))))})).filter(x=>x.n<=Math.min(2,Math.floor(key.length/5))).sort((a,b)=>a.n-b.n);
    if(near.length&&(!near[1]||near[0].n<near[1].n))return trackResult([near[0].m]);if(near.length>1)return {type:'ambiguous',indices:near.filter(x=>x.n===near[0].n).map(x=>x.m.i)}
   }
  }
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
 // MICRO_RELEASE_75 : écoute continue, validation volontaire, pauses tolérées.
 // Le décodeur libre reste prioritaire. Vosk utilise en parallèle un petit
 // vocabulaire de commandes réellement disponibles, sans accès réseau.
 function commandVocabulary(tracks=[],topics=[]){
  const words=['ouvre ma musique','montre ma bibliothèque musicale','ouvre ma bibliothèque','baisse le volume','baisse le son','monte le volume','augmente le son','arrête la musique','coupe la musique','pause la musique','chanson suivante','reprends la musique','ouvre mes devoirs','ouvre mes lectures','ouvre les contes de perrault','ouvre le conte de perrault','ouvre la lecture','ouvre les leçons','retour à l accueil','arrête l exercice','bonne nuit tess','joue une chanson','mets de la musique'];
  const numbers=['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze'];
  for(const n of numbers.slice(1))words.push('table de '+n,'donne moi la table de '+n,'interroge moi sur la table de '+n);
  for(const n of ['cette','sete','set'])words.push('table de '+n,'donne moi la table de '+n,'interroge moi sur la table de '+n);
  for(const t of ['additions','soustractions','multiplications','divisions','fractions','imparfait','présent','futur','passé composé','verbes','conjugaison','leçon','grammaire','dictée','mathématiques','français','anglais'])words.push('interroge moi sur '+t,'explique moi '+t,'je veux faire '+t);
  const phrase=v=>String(v||'').toLowerCase().normalize('NFC').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const names=new Set(tracks.flatMap(m=>[m.artist,m.albumArtist,m.guessedArtist]).map(phrase).filter(v=>v&&v.length<=60));
  for(const n of names){
   const variants=[n,...(aliases[normalize(n)]||[]).map(phrase)];
   for(const v of variants)for(const prefix of ['joue ','mets ','écoute ','joue moi ','mets moi ','joue du '])words.push(prefix+v);
  }
  const titles=new Set(tracks.flatMap(m=>[m.title,m.guessedTitle]).map(phrase).filter(v=>v&&v.length<=65&&!/titre[s]? à identifier|sélection/.test(v)));
  for(const t of titles)for(const prefix of ['joue ','mets '])words.push(prefix+t);
  for(const t of [...new Set(['additions','soustractions','multiplications','divisions','fractions','imparfait','présent','passé composé','dictée','mathématiques','français','anglais',...topics.map(x=>x.title||x)])].map(phrase).filter(v=>v&&v.length<=54&&!/\d/.test(v)))for(const prefix of ['travaille ','je veux faire '])words.push(prefix+t);
  return [...new Set(words.map(phrase))].filter(v=>v.split(' ').length>=2).slice(0,480);
 }
 function create({button,setup,status,onCommand,allowed,onListening=()=>{},silenceMs=1000,commandPhrases=null,commandKnown=null,oneShot=()=>false}){
  let recognition=null,timer=null,limit=null,retry=null,idle=null,noSpeech=null,hardStop=null,generation=0,preparing=false,disposed=false,listening=false,availableState=null,checkSerial=0;
  let session=null;const indicatorKey={};const indicatorPhase=phase=>{if(typeof tessIndicator!=='undefined')tessIndicator.setMic(indicatorKey,phase)};
  const engine=()=>tessRecognition.engine();
  const opts={langs:['fr-FR'],processLocally:true};
  const say=t=>status.textContent=t;
  const supported=()=>tessRecognition.supported();
  const setListening=value=>{if(listening!==value){listening=value;indicatorPhase(value?'starting':'off');onListening(value)}};
  function buttons(){
   button.textContent=preparing?'⏳ Préparation du micro…':session?.finishing?'⏳ Tess termine l’écoute…':session?'✓ J’ai terminé de parler':'🎙 Parler';
   button.setAttribute('aria-pressed',String(!!session||preparing));
   button.disabled=!!session?.finishing;
  }
  function cancel(){
   generation++;preparing=false;clearTimeout(timer);clearTimeout(limit);clearTimeout(retry);clearTimeout(idle);clearTimeout(noSpeech);clearTimeout(hardStop);
   const r=recognition;recognition=null;session=null;if(r)try{r.abort()}catch{}
   setListening(false);buttons();
  }
  function blocked(r){
   setup.hidden=!['downloadable','downloading','vosk-downloadable'].includes(r);
   setup.textContent=r==='vosk-downloadable'?'Installer l’écoute française (Vosk)':'Installer le français hors connexion';
   say(r==='vosk-downloadable'?'Installe Tess-Ecoute-FR.bin depuis Téléchargements. Le moteur écoute uniquement sur cet appareil.':r==='downloadable'||r==='downloading'?'Appuie sur « Installer le français hors connexion », puis sur Parler.':'Ce navigateur ne propose pas de micro local. Écris ta demande juste en dessous.');
  }
  async function check(){
   const serial=++checkSerial,epoch=generation;
   if(!supported()){setup.hidden=true;say('Micro local indisponible sur ce navigateur. Écris ta demande juste en dessous.');return false}
   try{const r=await tessRecognition.available(opts);if(serial!==checkSerial||epoch!==generation||disposed)return false;
    availableState=r;if(r==='available'){setup.hidden=true;say('Micro prêt · '+tessRecognition.name()+'. Appuie sur Parler.');return true}blocked(r);return false
   }catch{if(epoch===generation&&!disposed)say('Le micro local n’est pas accessible. Écris ta demande.');return false}
  }
  const combine=parts=>parts.map(x=>String(x||'').trim()).filter(Boolean).join(' ').trim();
  function transcript(s){return combine([...s.parts,...s.segment])}
  function idleDelay(s){const text=transcript(s);if(s.delayText===text&&s.delayValue)return s.delayValue;
   try{s.delayValue=Number(typeof silenceMs==='function'?silenceMs(text):silenceMs)===1500?1500:1000}catch{s.delayValue=1000} s.delayText=text;return s.delayValue;
  }
  function listeningText(s){const text=transcript(s);say('🔴 Je t’écoute. Prends ton temps. Appuie sur « J’ai terminé de parler » ou attends '+(idleDelay(s)===1500?'1,5 seconde':'1 seconde')+' de silence.'+(text?'\nTu as dit : « '+text+' »':''))}
  function armIdle(s){
   if(session!==s||s.finishing||s.speaking||(!transcript(s)&&!s.contextCandidate)||s.idleArmed)return;
   // L'instant de silence est ancré sur la fin réelle de la parole.
   // Une confirmation Vosk tardive ne fait pas repartir le chronomètre.
   s.quietSince??=Date.now();const remaining=Math.max(0,idleDelay(s)-(Date.now()-s.quietSince));
   s.idleArmed=true;idle=setTimeout(()=>{s.idleArmed=false;if(session===s&&!s.finishing&&!s.speaking)finish(s)},remaining);
  }
  function resetIdle(s){clearTimeout(idle);s.idleArmed=false}
  function deliver(s){
   if(session!==s)return;let text=transcript(s).slice(0,2000);
   // Pas de substitution d’une réponse libre reconnue ou d’une phrase en plusieurs segments.
   if(s.contextCandidate&&!s.parts.length&&s.segment.length<=1&&commandKnown){
    try{if((!text||!commandKnown(text)||/^(?:joue|mets|met|joe|jo|joie|jou|lance|écoute|ecoute)$/i.test(text.trim()))&&commandKnown(s.contextCandidate))text=s.contextCandidate}catch{}
   }cancel();
   if(!allowed()||disposed)return;
   if(!text){say('Je n’ai entendu aucun mot. Tu peux reprendre en appuyant sur Parler.');return}
   say('J’ai entendu : « '+text+' »');try{onCommand(text,{oneShot:s.bounded})}catch{say('Tess n’a pas pu traiter la demande. Réessaie ou écris-la.')}
  }
  function finish(s){
   if(session!==s||s.finishing)return;s.finishing=true;buttons();clearTimeout(limit);clearTimeout(retry);clearTimeout(timer);clearTimeout(idle);
   indicatorPhase('thinking');say('Tess termine l’écoute…');const r=recognition;
   if(!r||((tessRecognition.hasSpeechTiming?.()||tessRecognition.isVosk())&&s.lastFinal&&!s.speaking&&(!r.commandPhrases||s.contextCandidate||!commandKnown||(commandKnown(transcript(s))&&!/^(?:joue|mets|met|joe|jo|joie|jou|lance|écoute|ecoute)$/i.test(transcript(s).trim()))))){deliver(s);return}
   // stop() laisse le moteur renvoyer les derniers mots, contrairement à abort().
   timer=setTimeout(()=>deliver(s),r.commandPhrases?850:s.lastFinal?350:900);
   try{r.stop()}catch{deliver(s)}
  }
  function resume(s,r){
   if(session!==s||recognition!==r)return;
   clearTimeout(timer);recognition=null;
   if(s.finishing){deliver(s);return}
   if(!allowed()||disposed){cancel();return}
   // Garder les mots déjà reconnus, même si Chrome ferme une session entre deux phrases.
   s.parts.push(...s.segment);s.segment=[];s.speaking=false;s.quietSince??=Date.now();armIdle(s);s.failures=Date.now()-s.began<1200?s.failures+1:0;
   if(s.failures>=4){if(transcript(s)){armIdle(s);say('Micro en pause. Tess répond dans quelques secondes ou quand tu appuies sur « J’ai terminé de parler ».')}else{cancel();say('Le micro ne parvient pas à rester ouvert. Écris ta demande ou réessaie.')}return}
   listeningText(s);retry=setTimeout(()=>{if(session===s&&!s.finishing)launch(s)},220);
  }
  function launch(s){
   if(session!==s||!allowed()||disposed){if(session===s)cancel();return}
   try{
    const R=engine(),r=new R();r.processLocally=true;if(r.processLocally!==true)throw Error('local');
    r.lang='fr-FR';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
    if(commandPhrases&&tessRecognition.isVosk()&&!s.parts.length){
     try{r.commandPhrases=commandPhrases();r.oncontextresult=text=>{if(recognition!==r||session!==s)return;s.contextCandidate=text;if(!s.speaking)armIdle(s)}}catch{}
    }
    recognition=r;preparing=false;s.began=Date.now();buttons();
    r.onstart=()=>{if(recognition!==r||s.finishing)return;indicatorPhase('listening');clearTimeout(timer);if(!s.opened){s.opened=true;limit=setTimeout(()=>finish(s),90000);if(s.followup){const expire=()=>{if(session!==s||transcript(s))return;if(s.speaking){noSpeech=setTimeout(expire,3000);return}cancel();document.dispatchEvent(new Event('stitchDialogueIdle'));say('Je reste disponible. Dis « Tess » pour reprendre.')};noSpeech=setTimeout(expire,12000)}}listeningText(s);armIdle(s)};
    r.onspeechstart=()=>{if(recognition===r&&session===s){s.speaking=true;s.quietSince=null;s.lastFinal=false;s.contextCandidate=null;resetIdle(s)}};
    r.onspeechend=()=>{if(recognition===r&&session===s){s.speaking=false;s.quietSince??=Date.now();armIdle(s)}};
    r.onresult=e=>{
     if(recognition!==r||session!==s)return;
     // SpeechRecognition fournit les résultats cumulatifs de cette session.
     // Remplacer les hypothèses provisoires au lieu de dupliquer les mots.
     const results=e.results||[];s.segment=Array.from(results,result=>result?.[0]?.transcript||'');s.lastFinal=results.length>0&&Array.from(results).every(result=>result.isFinal===true);
     // Sherpa a déjà attendu un silence acoustique avant son résultat final.
     // Pour une réponse courte en maths, ou une commande connue, ne pas attendre une seconde fois.
     if(tessRecognition.hasSpeechTiming?.()&&s.lastFinal&&!s.speaking&&!/^(?:joue|mets|met|joe|jo|joie|jou|lance|écoute|ecoute)$/i.test(transcript(s).trim())&&(idleDelay(s)===1000||commandKnown?.(transcript(s)))){finish(s);return}
     if(!tessRecognition.isVosk()){
      // Chrome natif ne fournit pas toujours un repère de silence fiable.
      resetIdle(s);s.quietSince=null;if(s.lastFinal){s.speaking=false;armIdle(s)}
     }else{
      // Vosk fournit un repère de silence acoustique ; ne jamais traiter une
      // question tant que la personne continue de parler.
      if(s.lastFinal&&!s.speaking)s.quietSince??=Date.now();
      if(!s.speaking){resetIdle(s);armIdle(s)}
     }
     if(!s.finishing)listeningText(s);
    };
    r.onerror=e=>{
     if(recognition!==r||session!==s)return;const err=e?.error;
     if(s.finishing){deliver(s);return}
     if(err==='no-speech'){resume(s,r);try{r.abort()}catch{}return}
     cancel();
     if(['not-allowed','service-not-allowed','audio-capture','vosk-load','audio-init'].includes(err))say(tessRecognition.errorMessage(e));
     else if(err==='language-not-supported'){availableState=null;check()}
     else say('Reconnaissance locale indisponible. Écris ta demande ou réessaie.');
    };
    r.onend=()=>resume(s,r);
    clearTimeout(timer);timer=setTimeout(()=>{if(recognition===r){cancel();say('L’écoute locale ne s’ouvre pas. Vérifie l’autorisation du micro et le chargement du moteur.')}},tessRecognition.isVosk()?130000:12000);
    say(tessRecognition.isVosk()?'Autorise le micro si Chrome le demande. Puis Vosk se prépare localement (première ouverture : une minute environ).':'Ouverture du micro… Autorise-le si Chrome te le demande.');r.start()
   }catch{if(session===s){cancel();say('Impossible d’ouvrir le micro local. Vérifie son autorisation ou écris ta demande.')}}
  }
  function begin(epoch,seed="",followup=false,bounded=false){
   if(epoch!==generation||!allowed()||disposed){if(epoch===generation){cancel();say('Tess n’est pas prêt. Réessaie dans un instant.')}return}
   const s=session={followup,bounded,parts:seed?[seed]:[],segment:[],lastFinal:!!seed,finishing:false,speaking:false,idleArmed:false,quietSince:null,failures:0,began:Date.now()};
   // Limite de sécurité : aucune écoute perpétuelle, même en cas d’oubli.
   launch(s);
  }
  async function start(initial,options){
   const bounded=options?.oneShot===true||oneShot();
   const followup=!bounded&&options?.followup===true;
   const seed=typeof initial==='string'?initial.trim():'';
   if(session){finish(session);return}
   if(preparing){cancel();say('Micro arrêté.');return}
   if(disposed)return;if(!allowed()){say('Tess est en cours de chargement. Réessaie dans un instant.');return}
   const epoch=++generation;preparing=true;buttons();say('Préparation du micro hors connexion…');
   if(!supported()){cancel();blocked('unavailable');return}
   setListening(true);
   // V25_MUSIC_COMMAND: absolute limit, even if speech/ambient audio never stops.
   // Discard unfinished text rather than execute a partial lyric at timeout.
   if(bounded)hardStop=setTimeout(()=>{if(epoch!==generation)return;cancel();document.dispatchEvent(new Event('stitchDialogueIdle'));say('Je reste en veille. Dis « Lilo » pour reprendre.')},8000);
   if(availableState==='available'){begin(epoch,seed,followup,bounded);return}
   timer=setTimeout(()=>{if(epoch===generation){cancel();say('Le micro ne répond pas. Écris ta demande ou réessaie.')}},8000);
   try{
    const r=await tessRecognition.available(opts);
    if(epoch!==generation||disposed)return;
    if(!allowed()){cancel();say('Tess n’est pas prêt. Réessaie.');return}
    availableState=r;if(r!=='available'){cancel();blocked(r);return}
    begin(epoch,seed,followup,bounded)
   }catch{if(epoch===generation){cancel();say('Impossible de vérifier le micro hors connexion. Écris ta demande.')}}
  }
  setup.onclick=async()=>{if(!allowed()||!supported()){say('Installation du français indisponible sur cet appareil.');return}cancel();setup.disabled=true;say('Sélection du pack français…');try{const ok=await tessRecognition.install(opts,say,availableState);if(allowed()){availableState=null;if(ok)await check();else say('Installation non terminée. Choisis le pack ou réessaie.')}}catch(e){if(allowed())say(e?.message||'Impossible d’installer le français.')}finally{setup.disabled=false}};
  if(typeof document!=='undefined'&&typeof globalThis.StitchNative!=='undefined')document.addEventListener('stitchNativeResume',()=>{if(session||preparing){cancel();document.dispatchEvent(new Event('stitchDialogueIdle'));say('Stitch reste disponible. Dis son prénom.')}});
  if(typeof stitchAI!=='undefined'&&stitchAI)stitchAI.mount(setup);
  button.onclick=start;
  return {cancel,check,start,resolveCommand:async text=>{if(typeof stitchAI==='undefined'||!stitchAI||!commandKnown||!commandPhrases||commandKnown(text))return text;say('Stitch essaie de comprendre…');return await stitchAI.correct(text,commandPhrases(),commandKnown).catch(()=>null)||text},dispose:()=>{disposed=true;cancel()}};
 }
 return {parse,create,naturalSelection,commandVocabulary};
})();
