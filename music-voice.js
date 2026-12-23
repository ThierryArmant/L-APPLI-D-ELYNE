/* Commandes musicales locales : aucun service externe, aucun stockage vocal. */
const musicVoice=(()=>{
 const normalize=v=>String(v||'').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const clean=v=>normalize(v).replace(/^(?:hey |salut |dis |coucou )?(?:tess)\b\s*/,'').replace(/\s*(?:s il te plait|merci)$/,'').trim();
 const aliases={'huntr x':['kpop demon hunters','k pop demon hunters','golden en francais','les chasseuses de demons'],'tous en scene 2':['sing 2','sing deux','tous en scene deux'],'vaeb':['vaeb','vaib'],'twice':['twice','twais'],'avicii':['avici','avitchi'],'nathan evans':['nathan evans']};
 function parse(text,tracks){
  const q=clean(text)||normalize(text);
  if(!q)return {type:'unknown'};
  const exact=(...items)=>items.includes(q);
  if(exact('pause','mets en pause','met en pause','fais pause','pause la musique'))return {type:'pause'};
  if(exact('stop','arrete','arrete la musique','stoppe la musique','coupe la musique','arrete de jouer'))return {type:'stop'};
  if(exact('reprends','reprends la musique','continue','lecture','joue','relance la musique'))return {type:'resume'};
  if(exact('suivant','suivante','chanson suivante','morceau suivant','titre suivant','passe','passe a la suivante','change de chanson'))return {type:'next'};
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
  if(exact('oui','oui je veux bien','vas y','d accord','non','non merci','pas maintenant'))return {type:'answer',yes:!q.startsWith('non')&&q!=='pas maintenant'};
  if(exact('musique aleatoire','lecture aleatoire','mets de la musique','joue une chanson','surprends moi','mets une chanson','joue au hasard'))return {type:'random'};
  const target=q.replace(/^(?:(?:est ce que tu peux|peux tu|tu peux) )?(?:mets moi|met moi|mets|met|joue moi|joue|lance moi|lance|je veux ecouter|je voudrais ecouter|fais moi ecouter|ecoute|cherche|trouve)\b\s*/,'').replace(/^(?:une chanson de |un morceau de |des chansons de |la chanson |le titre |l album |de la musique de |du |de la |de l |de |d )/,'').trim();
  if(!target||target.length<2)return {type:'unknown'};
  const candidates=tracks.map((m,i)=>({i,title:normalize(m.title),artist:normalize(m.artist),album:normalize(m.album)}));
  // Une correspondance exacte de titre prévaut. Les artistes/albums ne sélectionnent
  // que des pistes issues de la bibliothèque du profil courant.
  let found=candidates.filter(m=>m.title===target);
  if(found.length===1)return {type:'play',index:found[0].i};
  if(found.length>1)return {type:'ambiguous'};
  let group=candidates.filter(m=>m.artist===target||(aliases[m.artist]||[]).includes(target));
  if(group.length)return {type:'group',field:'artist',index:group[0].i};
  group=candidates.filter(m=>m.album===target);
  if(group.length&&new Set(group.map(m=>m.artist)).size===1)return {type:'group',field:'album',index:group[0].i};
  // Préfixe de mots, pas de rapprochement flou ni de recherche externe.
  found=candidates.filter(m=>m.title.startsWith(target+' ')||target===m.title+' de '+m.artist||target===m.title+' '+m.artist);
  if(found.length===1)return {type:'play',index:found[0].i};
  if(found.length>1)return {type:'ambiguous'};
  return {type:'unknown'};
 }
 function create({button,setup,status,onCommand,allowed,onListening=()=>{}}){
  let recognition=null,timer=null,generation=0,preparing=false,disposed=false;
  const engine=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  const opts={langs:['fr-FR'],processLocally:true};
  const say=t=>status.textContent=t;
  const supported=()=>{try{const R=engine();return !!R&&typeof R.available==='function'&&'processLocally' in R.prototype}catch{return false}};
  function buttons(){button.textContent=recognition||preparing?'■ Arrêter l’écoute':'🎙 Parler';button.setAttribute('aria-pressed',String(!!recognition||preparing))}
  function cancel(){generation++;preparing=false;clearTimeout(timer);const r=recognition;recognition=null;if(r){try{r.abort()}catch{}onListening(false)}buttons()}
  async function check(){if(!supported()){setup.hidden=true;say('Micro local indisponible sur ce navigateur. Tu peux écrire ta demande.');return false}try{const r=await engine().available(opts);setup.hidden=!(r==='downloadable'||r==='downloading');if(r==='available'){say('Micro prêt. Appuie sur Parler.');return true}say(r==='downloadable'||r==='downloading'?'Le français hors connexion doit être installé une seule fois.':'Micro local indisponible. Tu peux écrire ta demande.');return false}catch{say('Le micro local n’est pas accessible.');return false}}
  async function start(){
   if(recognition||preparing){cancel();say('Micro arrêté.');return}
   if(!allowed()||disposed)return;
   const epoch=++generation;preparing=true;buttons();
   if(!supported()){preparing=false;buttons();say('Micro local indisponible. Écris ta demande.');return}
   let r;
   try{
    // Ne jamais lancer la reconnaissance si le pack local n'est pas disponible.
    const available=await engine().available(opts);
    if(epoch!==generation||!allowed())return;
    if(available!=='available'){preparing=false;buttons();setup.hidden=!(available==='downloadable'||available==='downloading');say('Installe le français hors connexion, ou écris ta demande.');return}
    const R=engine();r=new R();r.processLocally=true;if(r.processLocally!==true)throw Error('local');
    r.lang='fr-FR';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;recognition=r;preparing=false;buttons();
    r.onstart=()=>{if(recognition!==r)return;onListening(true);say('Je t’écoute…')};
    r.onresult=e=>{if(recognition!==r||!allowed())return;const text=e.results?.[0]?.[0]?.transcript||'';clearTimeout(timer);recognition=null;try{r.stop()}catch{}onListening(false);buttons();onCommand(text)};
    r.onerror=()=>{if(recognition!==r)return;cancel();say('Je n’ai pas entendu. Réessaie ou écris ta demande.')};
    r.onend=()=>{if(recognition!==r)return;cancel();say('Écoute terminée. Réessaie si besoin.')};
    timer=setTimeout(()=>{if(recognition===r){cancel();say('Écoute terminée.')}},10000);
    r.start()
   }catch{if(epoch===generation){cancel();say('Micro local indisponible ou non autorisé. Écris ta demande.')}}
  }
  setup.onclick=async()=>{if(!allowed()||!supported()||typeof engine().install!=='function')return;setup.disabled=true;say('Installation du français hors connexion…');try{await engine().install(opts);if(allowed())await check()}catch{if(allowed())say('Impossible d’installer le français.')}finally{setup.disabled=false}};
  button.onclick=start;
  return {cancel,check,dispose:()=>{disposed=true;cancel()}};
 }
 return {parse,create};
})();
