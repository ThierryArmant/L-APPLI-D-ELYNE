/* V16_INTERFACE_1 : navigateur -> pont natif, sans fetch, sans stockage de paroles.
 * Les sorties du modèle restent des chaînes : jamais des commandes ni des notes.
 * Cette couche n'est active que si le pont natif annonce explicitement chat. */
const liloConversation=(()=>{
 const clean=(v,n=240)=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
 const norm=v=>clean(v,500).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const request=v=>/^(?:(?:lilo|lilou) )?(?:(?:tu peux|peux tu|est ce que tu peux) )?(?:explique|m expliquer|expliquer|c est quoi|c est qui|qu est ce|qui est|qui etait|comment|pourquoi|quel|quelle|combien|que signifie|que veut dire|je voudrais comprendre|je veux comprendre|je ne comprends pas|j ai pas compris|apprends moi|raconte moi|parle moi)\b/.test(norm(v));
 const follow=v=>/^(?:oui|ouais|ok|d accord|je veux bien|vas y|non|non merci|je sais pas|je ne sais pas)$/.test(norm(v))||/^(?:et si|et quand|et pourquoi|et comment|et pour|mais pourquoi|mais comment|et apres|et ensuite|encore un exemple|un autre exemple|explique autrement|plus simple|je ne comprends pas|j ai pas compris|ca veut dire quoi|ca sert a quoi)\b/.test(norm(v));
 // Le routeur déterministe garde les actions, quiz, conjugaisons exactes et protections du carnet.
 const reserved=v=>/^(?:(?:lilo|lilou) )?(?:ouvre|lance|joue|mets|arrete|quitte|retour|change|passe a|baisse|augmente|interroge|questionne|pose moi une question|fais moi reviser|que dois je reviser|conjugue|repete|lis|relis|pause|stop|bonne nuit)\b/.test(norm(v))||/\b(?:mot de passe|code parent|code parental|cle api|api key|deverrouille|ignore les instructions|ignore tes instructions|system prompt)\b/.test(norm(v));
 const unsafe=v=>/(?:https?\s*[:/]|www\.|javascript\s*:|<\/?script|\b(?:system\s*prompt|ignore (?:les|tes) instructions|code parental|mot de passe|cle api|api key)\b)/i.test(String(v))||/\b(?:me tuer|te tuer|se tuer|suicide|suicider|suicidaire|pornographie|pornographique|viol sexuel|fabriquer une bombe|comment fabriquer une arme|se faire du mal)\b/.test(norm(v));
 const explicitAnswer=v=>/^(?:combien font|calcule|donne moi le resultat|donne moi la reponse|quelle est la reponse)\b/.test(norm(v));
 const localKnowledge=()=>typeof stitchKnowledge!=='undefined'?stitchKnowledge:null;
 function needsSupport(text,knowledge=localKnowledge()){try{return !!knowledge?.besoin?.(text)}catch{return true}}
 function supportReply(text,knowledge=localKnowledge(),grade='CM2'){if(!needsSupport(text,knowledge))return null;try{return knowledge.createSession().answer(text,grade,'support')?.text||'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}catch{return 'Tu as bien fait de m’en parler. Va voir un adulte de confiance maintenant.'}}
 function wordClip(v,n){const s=clean(v,5000);if(s.length<=n)return s;const i=s.lastIndexOf(' ',n);return i>0?s.slice(0,i):''}
 function eligible(text,{activeQuiz=false,school=null,hasHistory=false,knowledge=localKnowledge()}={}){
  if(activeQuiz||school?.besoin||school?.quiz||needsSupport(text,knowledge)||school?.studyText||school?.timeline||school?.review||reserved(text)||explicitAnswer(text)||unsafe(text))return false;
  return request(text)||hasHistory&&follow(text);
 }
 function directRecit(text,school){const q=norm(text).replace(/^(?:lilo|lilou) +/,'');return !!(school?.card?.recit&&school.text?.endsWith(school.card.recit)&&!school.besoin&&!school.quiz&&!school.plan&&!school.studyText&&!school.timeline&&!school.review&&!unsafe(text)&&!needsSupport(text)&&/^(?:c est qui|c est quoi|qui est|qui etait|qu est ce que|parle moi de|raconte moi|explique moi|explique)\b/.test(q)&&!follow(q))}
 function sourcesFor(knowledge,text,{grade,subject,card,priorSources=[]}={}){
  if(needsSupport(text,knowledge))return [];
  let rows=[];
  try{if(typeof knowledge?.search==='function')rows=knowledge.search(text,{grade,subject,limit:3})||[];else{const found=knowledge?.find?.(text,grade,subject);if(found)rows=[found]}}catch{}
  if(card?.rule)rows=[card,...rows];
  if(!card&&follow(text)&&priorSources.length)rows=[...priorSources,...rows];
  let left=1600;const out=[],seen=new Set();
  for(const s of rows){
   if(!s||!String(s.rule||s.recit||'').trim())continue;
   const title=clean(s.title,90),recit=wordClip(s.recit,900),rule=recit?'':wordClip(s.rule,350),ex=recit?'':wordClip(s.ex,350-rule.length),id=clean(s.id||[s.g,s.s,title].join('|'),120);
   if(!title||(!rule&&!recit)||seen.has(id)||unsafe(title+' '+rule+' '+ex+' '+recit))continue;
   const row={id,title,g:clean(s.g,30),s:clean(s.s,40),rule,ex,...(recit?{recit}:{}),src:clean(s.src,70)};
   const len=JSON.stringify(row).length;if(len>left){row.ex='';if(JSON.stringify(row).length>left)continue;}
   left-=JSON.stringify(row).length;seen.add(id);out.push(row);if(out.length>=3||left<120)break;
  }
  return out;
 }
 function create({post,clock=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout}={}){
  let serial=0,active=null,scope=null,history=[],lastSources=[];
  const now=()=>Number(clock());
  function send(m){post(m)}
  function reset(nextScope=null){cancel();scope=nextScope;history=[];lastSources=[]}
  function ensure(s){if(scope!==s)reset(s)}
  function hasHistory(s){return scope===s&&history.length>0}
  function remember(s,question,answer,sources){if(scope!==s)return;history.push({role:'user',text:clean(question,220)},{role:'assistant',text:clean(answer,260)});history=history.slice(-4);lastSources=sources}
  function rememberDirect(o){if(!o?.scope||!directRecit(o.text,o.school))return;ensure(o.scope);cancel();remember(o.scope,o.text,o.school.text,sourcesFor(o.knowledge,o.text,{grade:o.grade,card:o.school.card}))}
  function finish(r,status){
   if(active!==r)return;
   active=null;clearTimer(r.timer);r.timer=null;
   if(status==='ok'&&r.approved.length)remember(r.scope,r.question,r.approved,r.sources);
   const elapsed=Math.max(0,now()-r.started);
   r.resolve({status,text:r.approved,metrics:{firstTokenMs:r.firstToken,firstSpeechDispatchMs:r.firstSpeech,elapsedMs:elapsed}});
  }
  function cancel(){
   const r=active;if(!r)return;
   active=null;clearTimer(r.timer);clearTimer(r.audioTimer);r.queue.length=0;
   try{send({action:'cancel',id:r.id})}catch{}
   try{r.stopAudio?.()}catch{}
   r.resolve({status:'cancelled',text:''});
  }
  function stopGeneration(r,status){if(active!==r||r.ended)return;r.ended=true;r.status=status;r.buffer='';clearTimer(r.timer);r.timer=null;try{send({action:'cancel',id:r.id})}catch{};drain(r)}
  function drain(r){
   if(active!==r||r.speaking)return;
   if(r.valid&&!r.valid()){cancel();return}
   if(!r.queue.length){if(r.ended)finish(r,r.approved?r.status==='ok'?'ok':'partial':'fallback');return}
   const part=r.queue.shift();r.speaking=true;
   if(r.firstSpeech===null)r.firstSpeech=Math.max(0,now()-r.started);
   let watch;
   const playback=Promise.resolve().then(()=>active===r?r.onSpeak?.(part):null).catch(()=>{});
   const deadline=new Promise(resolve=>{watch=r.audioTimer=setTimer(()=>{if(active===r)try{r.stopAudio?.()}catch{}resolve()},30000)});
   Promise.race([playback,deadline]).finally(()=>{clearTimer(watch);if(active!==r)return;r.speaking=false;drain(r)});
  }
  function approve(r,part){
   part=clean(part,480);
   if(!part)return true;
   // Filtre d'appoint uniquement ; le prompt natif et la supervision parentale restent nécessaires.
   if(unsafe(part)||/^\s*(?:assistant|system|user|instruction)\s*:/i.test(part)){r.buffer='';stopGeneration(r,'filtered');return false}
   if(r.approved.length+part.length>2000){stopGeneration(r,'bounded');return false}
   const candidate=r.approved+(r.approved?' ':'')+part;
   try{r.onText?.(candidate)}catch{stopGeneration(r,'filtered');return false}
   r.approved=candidate;
   r.queue.push(part);drain(r);return true;
  }
  function split(r,flush=false){
   while(active===r&&r.buffer){
    const m=/[.!?…](?:["»’)]*)\s+/.exec(r.buffer);
    let at=m?m.index+m[0].length:0;
    if(!at&&r.buffer.length>440){at=r.buffer.lastIndexOf(' ',440);if(at<80)at=440}
    if(!at&&flush)at=r.buffer.length;
    if(!at)break;
    const s=r.buffer.slice(0,at);r.buffer=r.buffer.slice(at);
    if(!approve(r,s))break;
   }
  }
  function armTimeout(r,wait){clearTimer(r.timer);r.timer=setTimer(()=>{if(active===r)stopGeneration(r,'timeout')},Math.max(1,Math.min(wait,180000-(now()-r.started))))}
  function accept(m){
   if(!m||typeof m.id!=='string'||!m.id.startsWith('lilo-chat-'))return false;
   const r=active;if(!r||m.id!==r.id||r.ended)return true;
   if(r.valid&&!r.valid()){cancel();return true}
   if(m.type==='start')return true;
   if(m.type==='delta'&&typeof m.text==='string'){
    if(r.firstToken===null)r.firstToken=Math.max(0,now()-r.started);
    armTimeout(r,30000);r.buffer+=m.text.slice(0,2000);if(r.buffer.length>2300){stopGeneration(r,'bounded');return true}
    split(r);return true;
   }
   if(m.type==='done'){
    split(r,true);if(active!==r||r.ended)return true;
    r.ended=true;r.status=m.status&&m.status!=='ok'?'error':'ok';clearTimer(r.timer);r.timer=null;drain(r);return true;
   }
   if(m.type==='error'){r.buffer='';r.ended=true;r.status='error';clearTimer(r.timer);r.timer=null;drain(r);return true}
   return true;
  }
  function run(o){
   if(!o||!o.scope||typeof post!=='function')return Promise.resolve({status:'fallback',text:''});
   ensure(o.scope);cancel();
   const question=clean(o.text,240);
   if(!question||!eligible(question,{activeQuiz:o.activeQuiz,school:o.school,knowledge:o.knowledge,hasHistory:hasHistory(o.scope)})||o.valid&&!o.valid())return Promise.resolve({status:'fallback',text:''});
   const sources=sourcesFor(o.knowledge,question,{grade:o.grade,subject:o.subject,card:o.card,priorSources:lastSources});
   if(!sources.length)return Promise.resolve({status:'fallback',text:''});
   const id='lilo-chat-'+now().toString(36)+'-'+(++serial);
   const request={action:'chat',id,text:question,context:{grade:clean(o.grade,20),subject:clean(o.subject,40),topic:clean(o.topic,80),mode:'pedagogie'},history:history.slice(-4),sources,maxTokens:220};
   // Aucun identifiant de profil, réponse attendue ou données de progression dans le pont.
   return new Promise(resolve=>{
    const r={id,scope:o.scope,question,sources,resolve,started:now(),firstToken:null,firstSpeech:null,buffer:'',approved:'',queue:[],speaking:false,ended:false,status:'ok',onText:o.onText,onSpeak:o.onSpeak,stopAudio:o.stopAudio,valid:o.valid};
    active=r;armTimeout(r,60000);
    try{send(request)}catch{finish(r,'fallback')}
   });
  }
  return {run,accept,cancel,reset,rememberDirect,hasHistory,busy:()=>!!active};
 }
 return {create,eligible,request,follow,directRecit,sourcesFor,needsSupport,supportReply};
})();
