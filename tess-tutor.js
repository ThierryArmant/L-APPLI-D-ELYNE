/* Lilo, tutorat pédagogique local. Les conseils sont des méthodes écrites,
   jamais le corrigé de la question. Le seul accès à la réponse attendue
   est le filtre anti-divulgation effectué par l'appelant. */
const tessTutor=(()=>{
 const norm=v=>String(v||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const generic=[
  'Relis la consigne doucement. Qu’est-ce que tu dois trouver ?',
  'Repère les mots importants. Dis avec tes mots ce que la question te demande.',
  'Compare les possibilités avec la leçon. Élimine celles qui ne conviennent pas.',
  'Essaie une proposition et explique-toi pourquoi tu l’as choisie. Tu peux te tromper.'
 ];
 const methods={
  fractions:['Imagine une unité ou un ensemble partagé en parts de même taille. Dessine-le si cela t’aide.','Repère le nombre total de parts et le nombre de parts qui t’intéressent.','Pour une quantité, cherche d’abord la valeur d’une seule part. Puis demande-toi combien de parts sont nécessaires.'],
  addition:['Une addition rassemble des quantités. Repère les dizaines et les unités de chaque nombre.','Additionne les unités entre elles. Si tu obtiens dix unités ou davantage, échange dix unités contre une dizaine.','Additionne ensuite les dizaines, sans oublier la retenue. Vérifie ton calcul avec une estimation.'],
  soustraction:['La soustraction cherche ce qui reste ou l’écart entre deux quantités. Aligne les chiffres de même rang.','Commence par les unités. Si tu n’en as pas assez, transforme une dizaine en dix unités.','Continue vers les dizaines, puis vérifie en additionnant ce qui reste et ce que tu as enlevé.'],
  multiplication:['Pense à plusieurs groupes qui contiennent le même nombre d’objets. Tu peux faire un dessin ou utiliser une addition répétée.','Décompose un des facteurs en dizaines et unités si nécessaire. Calcule chaque partie séparément.','Rassemble les produits obtenus. Vérifie que le résultat correspond au nombre de groupes.'],
  table:['Repère le nombre de groupes et le nombre dans chaque groupe. Un dessin de points peut t’aider.','Récite la table en ajoutant toujours le même nombre. Pars d’un résultat que tu connais déjà.','Si tu connais cinq fois ce nombre, ajoute ou retire un groupe pour avancer vers le calcul demandé.'],
  division:['Repère le total à partager et le nombre de groupes égaux. Dessine les groupes.','Distribue autant d’objets que possible dans chaque groupe, sans favoriser un groupe.','Vérifie avec la multiplication : le nombre de groupes fois la quantité par groupe, puis le reste, redonnent le total.'],
  calcul:['Repère le signe de calcul et les nombres. Quelle action dois-tu faire sur ces nombres ?','Écris ton calcul sur le brouillon. Travaille une étape à la fois, puis vérifie la position des chiffres.','Fais une estimation pour vérifier que ton résultat est plausible.'],
  probleme:['Raconte la situation avec tes propres mots. Qu’est-ce que tu connais déjà ?','Dessine la situation ou note les données utiles. Repère ce que tu cherches.','Choisis une opération adaptée à la situation. Puis vérifie si le résultat répond vraiment à la question.'],
  proportion:['Fais un petit tableau pour mettre en face les quantités correspondantes.','Cherche le lien entre les quantités. Essaie de passer par une seule unité.','Vérifie si la même relation fonctionne dans tout le tableau.'],
  geometrie:['Fais une figure même approximative et marque les informations données.','Cherche la propriété de la leçon qui correspond à la figure.','Vérifie que toutes les conditions de cette propriété sont réunies avant de l’appliquer.'],
  mesure:['Repère les unités utilisées dans l’énoncé et celle demandée.','Avant de calculer, vérifie que les mesures sont exprimées dans des unités compatibles.','Estime la grandeur du résultat. Cela te permettra de vérifier ton calcul.'],
  algebra:['Sur ton brouillon, repère les nombres connus et la quantité inconnue.','Écris ce que représente chaque partie de l’expression, sans faire toutes les étapes à la fois.','Fais une transformation à la fois. Vérifie que le sens de l’égalité est conservé.'],
  stats:['Organise les données dans un tableau ou une liste.','Relis précisément la grandeur statistique demandée et retrouve sa méthode dans la leçon.','Vérifie que le résultat est cohérent avec les valeurs de départ.'],
  conjugaison:['Repère le verbe de la phrase et l’indication de temps.','Cherche qui fait l’action. Remplace ce groupe par un pronom si cela t’aide.','Retrouve dans ta leçon la forme du verbe qui correspond à ce sujet et à ce temps.'],
  grammaire:['Lis toute la phrase, puis repère les groupes de mots.','Observe le rôle du mot demandé dans la phrase, pas seulement sa place.','Essaie de comparer avec une autre phrase de ta leçon qui suit la même règle.'],
  orthographe:['Lis la phrase à voix basse. Repère le mot dont l’écriture te fait hésiter.','Cherche les mots qui sont liés entre eux et les marques d’accord à vérifier.','Essaie de justifier chaque lettre qui te pose difficulté avec une règle connue.'],
  anglais:['Identifie ce que la consigne demande : comprendre, traduire ou compléter.','Repère les mots anglais que tu connais déjà et leur rôle dans la phrase.','Rappelle-toi un exemple de ta leçon. Vérifie que ta proposition donne un sens à la phrase.'],
  lecture:['Relis le passage qui parle de la situation de la question.','Cherche un élément du texte qui pourrait justifier ta proposition.','Vérifie que ta réponse s’appuie sur ce que le texte raconte, et pas uniquement sur ton imagination.'],
  repere:['Repère le lieu, l’époque ou les personnes dont parle la question.','Reviens à la frise, la carte ou au document de la leçon. Cherche un indice utile.','Compare tes hypothèses avec les informations vérifiées dans la leçon.'],
  science:['Repère ce que tu dois expliquer ou observer.','Imagine un schéma ou une situation semblable à celle de la leçon.','Choisis une explication qui correspond aux observations, puis vérifie dans la leçon.']
 };
 // TUTOR_RELEASE_75 : une seconde pour les mathématiques, 1,5 pour les autres matières.
 const delayForSubject=subject=>/\bmath(?:s|ematique|ematiques)?\b/.test(norm(subject))?1000:1500;
 function category(topic,subject,question){
  const k=norm(topic+' '+subject),q=norm(question);
  // Les questions de définition ou d'identification sont trop susceptibles
  // d'être résolues par un indice disciplinaire : rester sur la méthode de rappel.
  if(/^(quel mot|quelle definition|que signifie|qu est ce|comment s appelle|comment appelle|quel est le nom|quel terme|qui est|quelle est la date|en quelle annee)/.test(q))return 'generic';
  if(/anglais|english/.test(k))return 'anglais';
  if(/lecture|comprehension|fluence/.test(k))return 'lecture';
  if(/fraction/.test(k))return 'fractions';
  if(/proportion|pourcentage|echelle|vitesse/.test(k))return 'proportion';
  if(/probleme/.test(k))return 'probleme';
  if(/geometr|pythagore|thales|trigonom|symetr|triangle|angle|parallele/.test(k))return 'geometrie';
  if(/mesure|duree|heure|perimetre|aire|volume|conversion/.test(k))return 'mesure';
  if(/equation|fonction|calcul litteral|expression litterale|developp|factoris/.test(k))return 'algebra';
  if(/probabil|statist|moyenne|mediane/.test(k))return 'stats';
  if(/table de/.test(k))return 'table';
  if(/addition/.test(k)||/math/.test(k)&&/\d\s*\+\s*\d/.test(question))return 'addition';
  if(/soustraction/.test(k)||/math/.test(k)&&/\d\s*[−-]\s*\d/.test(question))return 'soustraction';
  if(/multiplication/.test(k)||/math/.test(k)&&/\d\s*[×*]\s*\d/.test(question))return 'multiplication';
  if(/division/.test(k)||/math/.test(k)&&/\d\s*÷\s*\d/.test(question))return 'division';
  if(/decimal|calcul|nombre|arithmet/.test(k))return 'calcul';
  if(/conjug|imparfait|present|futur|passe compose|passe simple|conditionnel|subjonctif|participe/.test(k))return 'conjugaison';
  if(/orthograph|homophon|accord|dictee/.test(k))return 'orthographe';
  if(/grammair|nature des mots|sujet|verbe|complement|pronom|adjectif|groupe|phrase/.test(k))return 'grammaire';
  if(/histoire|geograph|citoyen|emc/.test(k))return 'repere';
  if(/science|physique|chimie|svt|technologie/.test(k))return 'science';
  return 'generic';
 }
 function intent(value){
  const q=norm(value).replace(/^(?:stitch|stich|stitche|stiche|stick|stik|tess|lilou|lilo)\b\s*/,'');
  if(!q)return 'other';
  if(/\b(reponse|resultat|corrige|solution)\b/.test(q)&&/\b(donne|dis|veux|voudrais|c est quoi|quelle|quel|revele|montre|fais|trouve)\b/.test(q))return 'refuse';
  if(/\b(relis|lis|repete|reformule|consigne|question)\b/.test(q)&&!/\b(indice|aide|bloque|compris)\b/.test(q))return 'read';
  if(/\b(merci|super|genial)\b/.test(q))return 'thanks';
  if(/\b(bonjour|salut|coucou)\b/.test(q))return 'hello';
  if(/\b(triste|peur|inquiete|colere|nulle|nul|stresse|stressee)\b/.test(q))return 'support';
  if(/\b(pas a pas|methode|comment faire|etape|comment je fais|je fais quoi)\b/.test(q))return 'method';
  if(/\b(indice|aide|bloque|comprends pas|compris|difficile|sais pas|je ne sais pas|encore)\b/.test(q))return 'hint';
  if(/^(oui|d accord|j ai compris|je vais essayer|ok|c est bon)/.test(q))return 'try';
  if(/^(je pense|je crois|j ai trouve|j ai fait|j ai essaye|j ai divise|j ai multiplie|j ai relu|ma reponse|est ce que|c est |j ai mis)/.test(q))return 'attempt';
  return 'other';
 }
 /* Interprétation limitée au contexte de l'exercice. Une transcription ne
    permet pas de vérifier une orthographe ou des terminaisons homophones. */
 function oralCandidate(raw,{numeric=false,choices=[],semantic=false}={}){
  const original=String(raw||'').trim(),q=norm(original).replace(/^(?:stitch|stich|stitche|stiche|stick|stik|tess|lilou|lilo)\b\s*/,'');
  const ordinal=/^(?:je choisis (?:la )?|(?:ma |la )?reponse (?:est )?|(?:le |la )?choix )?(?:numero |option )([1-9]|un|une|deux|trois|quatre|cinq)$/.exec(q);
  if(ordinal){const n=tessStudy.numberAnswer(ordinal[1]);return choices[n-1]??null}
  if(numeric){
   const plain=original.replace(/^(?:(?:stitch|stich|tess)[, ]+)?(?:(?:ma réponse est|ma reponse est|je pense que|je dirais|c['’]est|ça fait|ca fait|le résultat est|le resultat est|je réponds|je reponds)\s+)?/i,'').replace(/[.!?]$/,'').trim();
   if(/^-?\d{1,9}(?:[.,]\d{1,6})?$/.test(plain))return plain.replace(',','.');
   const v=tessStudy.numberAnswer(plain);if(v!==null)return String(v);
   const parts=plain.split(/\s+virgule\s+/i);if(parts.length===2){const a=tessStudy.numberAnswer(parts[0]),b=tessStudy.numberAnswer(parts[1]);if(a!==null&&b!==null)return a+'.'+b}
   return null;
  }
  // Une terminaison épelée explicitement est une preuve différente d'un mot homophone.
  const spelled=q.match(/(?:^| )(?:j epelle |ca s ecrit |avec )?([a-z](?: +[a-z]){1,})$/);
  if(spelled&&!numeric){
   const letters=spelled[1].replace(/ /g,'');
   const exact=choices.filter(x=>norm(x).replace(/ /g,'').endsWith(letters));
   if(exact.length===1)return String(exact[0]);
   if(!choices.length&&q===spelled[1]&&letters.length>=3)return letters;
   return null;
  }
  if(!semantic)return null;
  const value=q.replace(/^(?:(?:ma |la )?reponse est|je pense que|je choisis|je dirais|je reponds|c est)\s+/,'');
  const matches=choices.filter(x=>norm(x)===value);return matches.length===1?String(matches[0]):null;
 }

 // Réflexion sur le sujet réel de la question, puis sur la formation du temps.
 // Les réponses intermédiaires ne contiennent jamais le verbe conjugué demandé.
 const choicesEnd=['ais','ais','ait','ions','iez','aient'],futureEnd=['ai','as','a','ons','ez','ont'];
 function conjugationPlan(m){
  if(!m||typeof m.subject!=='string'||!Number.isInteger(m.person)||m.person<0||m.person>5)return null;
  const {subject,person,verb,tense,presentNous}=m,p=m.pronoun||['je','tu','il','nous','vous','ils'][person];
  const foil=['tu','je','ils','vous','nous','il'][person];
  const clue=person===3&&/\bet moi\b/i.test(subject)?'« Moi » désigne la personne qui parle. Elle est avec Paul.':
    person===4&&/\bet toi\b/i.test(subject)?'La maîtresse parle à Jade et à Léo : « toi » désigne la personne à qui elle parle, pas la maîtresse.':
    person===2?'Repère la personne ou la chose qui fait l’action, même si d’autres noms figurent dans le groupe.':
    person===5?'Il y a plusieurs personnes qui font l’action. Regarde aussi leur genre.':'Repère la personne qui fait l’action.';
  const steps=[{question:'Dans la phrase, quel pronom remplace le sujet « '+subject+' » : '+(person%2?p+' ou '+foil:foil+' ou '+p)+' ?',answer:p,foil,clue,explanation:clue+' Le pronom est « '+p+' ».'}];
  const n=norm(tense);
  if(n==='imparfait'||n==='futur'){
   const ends=n==='imparfait'?choicesEnd:futureEnd,end=ends[person],other=ends[person===3?4:person===4?3:person===5?2:person===2?5:3];
   steps.push({question:'Avec « '+p+' », quelle terminaison choisis-tu '+(n==='imparfait'?'à l’imparfait':'au futur')+' : -'+end+' ou -'+other+' ?',answer:'-'+end,foil:'-'+other,clue:'Récite les terminaisons dans l’ordre des pronoms : '+ends.map(x=>'-'+x).join(', ')+'.',explanation:'Avec « '+p+' », on choisit -'+end+'.'});
  }else{
   const other=n==='present'?'imparfait':'présent';
   steps.push({question:'Quel temps est demandé : '+tense.toLowerCase()+' ou '+other+' ?',answer:tense.toLowerCase(),foil:other,clue:'Relis le début de la question : il indique le temps.',explanation:'Tu dois utiliser le '+tense.toLowerCase()+'.'});
  }
  let final='Tu connais le sujet et le temps. Retrouve la forme du verbe « '+verb+' » dans ta tête, puis écris-la dans la case Ta réponse.';
  if(n==='imparfait'){
   if(verb==='être'){
    steps.push({question:'Être est une exception. Quel radical utilise-t-on à l’imparfait : ét- ou êtr- ?',answer:'ét-',foil:'êtr-',clue:'On ne part pas de « nous sommes ».',explanation:'Être utilise le radical ét-.'});
   }else if(presentNous){
    steps.push({question:'Au présent, on dit « nous '+presentNous+' ». Pour former le radical de l’imparfait, quelle terminaison enlèves-tu : -ons ou -ez ?',answer:'-ons',foil:'-ez',clue:'Observe les trois dernières lettres de la forme au présent.',explanation:'Enlève -ons pour retrouver le radical.'});
   }
   final='Assemble le radical de « '+verb+' » et la terminaison que tu viens de trouver.'+(/ger$/.test(verb)?' Garde le e devant a, enlève-le devant i.':/cer$/.test(verb)?' Écris ç devant a et c devant i.':'')+' Écris le verbe dans la case Ta réponse.';
  }else if(n==='futur')final='Retrouve le radical du futur qui se termine par r, puis ajoute la terminaison choisie. Écris le verbe.';
  else if(/passe compose|plus que parfait/.test(n))final='Choisis le bon auxiliaire, conjugue-le au temps demandé et ajoute le participe passé. Vérifie les accords.';
  return {steps,final};
 }
 function conjugationRetry(m,actual){
  const plan=conjugationPlan(m);if(!plan)return '';
  if(norm(m.tense)==='imparfait'){
   const e=choicesEnd[m.person],a=String(actual||'').trim().toLowerCase();
   if(m.person===4&&a.endsWith('ions'))return 'Tu as choisi la terminaison de « nous ». Observe qui parle et à qui : « '+m.subject+' ». Quel pronom convient dans cette phrase ?';
   if(m.person===3&&a.endsWith('iez'))return 'Tu as choisi la terminaison de « vous ». Repère la personne qui parle : « '+m.subject+' ». Quel pronom convient ?';
   if(a.endsWith(e))return 'Tu as choisi la bonne terminaison. Vérifie maintenant le radical du verbe.';
  }
  return plan.steps[0].clue+' '+plan.steps[0].question;
 }
 function reflectionAnswer(raw,step){
  const q=norm(raw).replace(/^(?:lilo|lilou) +/,'').replace(/^(?:(?:je pense que|je dirais|je choisis|c est|la reponse est|avec|je reponds) +)/,'');
  const cmp=v=>norm(v).replace(/ /g,'');
  return cmp(q)===cmp(step.answer)?true:cmp(q)===cmp(step.foil)?false:null;
 }
 function remediationHint(st,n,raw=''){const r=typeof stitchRemediation!=='undefined'&&stitchRemediation.find(st.topic,st.subject);return r?stitchRemediation.response(st.topic,st.subject,raw,n,{practice:false}):nextHint(st.kind,n)}
 function nextHint(kind,n){const list=methods[kind]||generic;return list[Math.min(n,list.length-1)]}
 function guard(answer){
  const a=norm(answer);
  return value=>!a||!(' '+norm(value)+' ').includes(' '+a+' ');
 }
 const fallback=['Relis attentivement. Puis fais une tentative.','Prends ton temps. À toi de chercher.','Essaie de justifier ton choix.'];
 let state=null,utterance=null,epoch=0,pendingGuide=false;
 function armGuide(){pendingGuide=true}
 function isGuided(){return !!state?.guided}
 function canListen(st){return !st.isDone()||st.guided&&typeof st.onNext==='function'}
 function sideQuestion(raw,grade){
  const q=norm(raw).replace(/^(?:lilo|lilou|stitch|tess)\b\s*/,'');
  if(!/^(?:c est quoi|qu est ce|que signifie|que veut dire|explique|pourquoi|comment|qui est|combien)\b/.test(q)||typeof stitchKnowledge==='undefined')return null;
  const c=stitchKnowledge.find(q,grade);
  return c?.rule?{text:c.rule,subject:c.s,title:c.title,card:c}:null;
 }
 const notify=()=>document.dispatchEvent(new Event("tessTutorState"));
 const busy=()=>!!(state&&(state.listening||state.speaking));
 function follow(st){clearTimeout(st.followTimer);if(!st.auto||!canListen(st)||document.hidden)return;st.followTimer=setTimeout(()=>{if(state===st&&st.auto&&canListen(st)&&st.section.isConnected&&!st.listening&&!st.speaking&&!document.hidden)st.micro.start('',{followup:true})},70)}
 function stopSpeech(){epoch++;if(state?.chatting){state.chatting=false;if(typeof stitchAI!=='undefined')stitchAI?.cancelChat?.();}if(state?.speaking){state.speaking=false;notify()}if(typeof tessSound!=='undefined')tessSound.stop()}
 function say(text,read=false,spoken=true){
  if(!state)return;
  if(!read&&!state.safe(text))text=fallback.find(state.safe)||'…';
  state.status.textContent=text;stopSpeech();
  if(!spoken||!state.speak.checked||!state.soundAllowed()||typeof tessSound==='undefined'){follow(state);return}
  state.beforeSpeak();const st=state,token=epoch;st.speaking=true;notify();
  const parts=read&&st.languageMeta&&typeof languageSpeechParts==='function'?languageSpeechParts(text,st.languageMeta()):[{text,locale:'fr-FR'}];
  // Single cancellable playback job; one wake suspension, no gap between voices.
  const options=parts.length===1?{locale:parts[0].locale}:{parts};
  tessSound.speak(text,error=>{if(state===st&&epoch===token){st.speaking=false;notify();if(error)st.b3Info.textContent=error;follow(st)}},message=>{if(state===st&&epoch===token)st.b3Info.textContent=message},options);
 }
 function unmount(){stopSpeech();if(state){clearTimeout(state.followTimer);state.auto=false;state.micro.dispose();state=null;notify()}}
 function mount({host,topic,subject,grade='CM2',question,markHelp,isDone,safe,beforeSpeak=()=>{},soundAllowed=()=>true,daily=()=>null,guide=null,onExit=null,oralAnswer=null,questionHint=()=>'',correction=()=>'',onNext=null,profileScope=null,languageMeta=null,conjugation=null}){
  const guided=pendingGuide;pendingGuide=false;unmount();if(!host)return;
  const section=document.createElement('section');section.className='tessTutor';section.setAttribute('aria-label','Lilo, aide pédagogique');
  section.innerHTML='<div class="tessTutorHead"><strong>🎧 Lilo</strong><small>Je t’aide à trouver par toi-même.</small></div><div class="tessActions"><button type="button" class="tessListen" aria-pressed="false">🎙 Parler à Lilo</button><button type="button" class="tessRead">🔊 Relire</button><button type="button" class="tessUnderstand">🧩 Comprendre l’énoncé</button><button type="button" class="tessHint">💡 Un indice</button><button type="button" class="tessExit">■ Quitter l’exercice</button></div><p class="tessStatus" role="status" aria-live="polite">Dis-moi où tu bloques.</p><div class="tessSideVisual" hidden></div><form class="tessForm"><input maxlength="180" aria-label="Écris à Lilo" placeholder="Je ne comprends pas…"><button type="submit">Envoyer</button></form><div class="tessFoot"><label><input class="tessSpeak" type="checkbox" checked> Réponse vocale</label><button class="tessSetup" type="button" hidden>Installer le français hors connexion</button></div><button type="button" class="tessVoiceInstall">Installer la voix B3</button><small class="tessB3Info"></small><small class="tessVoiceInfo" role="status" aria-live="polite"></small><small class="tessDailyInfo"></small>';
  host.insertAdjacentElement('afterend',section);
  const el=x=>section.querySelector(x),status=el('.tessStatus'),listen=el('.tessListen'),setup=el('.tessSetup');
  const st={section,status,speak:el('.tessSpeak'),voiceInfo:el('.tessVoiceInfo'),safe,markHelp,isDone,beforeSpeak,soundAllowed,kind:category(topic,subject,question()),topic,subject,grade,question,questionHint,correction,onNext,guided,profileScope,languageMeta,hint:0,engaged:guided,phase:'start',confirmHelp:false,reflection:conjugationPlan(conjugation?.()),reflectionStep:null,reflectionTries:0};
  st.b3Info=el('.tessB3Info');state=st;st.listening=false;st.speaking=false;st.auto=guided;st.followTimer=null;
  function refreshDaily(){const info=daily();if(info)el('.tessDailyInfo').textContent=tessDay.summary(info)}
  function trySideChat(text,side){
   if(profileScope===null||typeof stitchAI==='undefined'||!stitchAI?.chatAvailable||typeof liloConversation==='undefined'||!liloConversation.eligible(text))return false;
   stopSpeech();st.micro.cancel();const token=++epoch;st.speaking=true;st.chatting=true;notify();status.textContent='Je réfléchis…';
   const valid=()=>state===st&&epoch===token&&!document.hidden&&st.section.isConnected&&!st.isDone();
   const resume=()=>say('Reprenons notre exercice. '+question(),true);
   (async()=>{
    let result={status:'fallback',text:''};
    if(await stitchAI.chatAvailable({valid,onWait:()=>{if(valid())status.textContent='Je prépare Lilo…'}})&&valid()){
     result=await stitchAI.chat({text,exercice:true,scope:'exercise:'+profileScope+':'+grade+':'+topic,grade,subject:side.subject,topic:side.title,knowledge:stitchKnowledge,valid,
      onText:value=>{if(valid()){if(!st.safe(value))throw Error('réponse non validée');status.textContent=value}},
      onSpeak:part=>new Promise(resolve=>{if(!valid()||!st.safe(part)||!st.speak.checked||!st.soundAllowed()){resolve();return}st.beforeSpeak();tessSound.speak(part,resolve,message=>{if(valid())st.b3Info.textContent=message})}),
      stopAudio:()=>tessSound.stop()});
    }
    if(!valid())return;
    st.chatting=false;st.speaking=false;notify();
    if(result.text){resume();return}
    say(side.text+' Reprenons notre exercice. '+question(),true);
   })().catch(()=>{if(valid()){st.chatting=false;st.speaking=false;notify();say(side.text+' Reprenons notre exercice. '+question(),true)}});
   return true;
  }
  function startReflection(prefix=''){
   if(!st.reflection)return false;
   markHelp();st.reflectionStep=0;st.reflectionTries=0;st.engaged=true;
   say((prefix?prefix.replace(/ Quel pronom (?:convient.*?\?|peut.*?\?)$/,'')+' ':'')+st.reflection.steps[0].question);return true;
  }
  function continueReflection(text,type){
   if(!st.reflection||st.reflectionStep===null)return false;
   const step=st.reflection.steps[st.reflectionStep];if(!step)return false;
   const result=reflectionAnswer(text,step);
   if(result===null&&!['hint','method','try','attempt','other'].includes(type))return false;
   markHelp();
   if(result===true){st.reflectionStep++;st.reflectionTries=0;
    const next=st.reflection.steps[st.reflectionStep];if(!next){st.reflectionStep=null;say('Très bien ! '+step.explanation+' '+st.reflection.final);return true}
    say('Très bien ! '+step.explanation+' '+next.question);return true;
   }
   if(result===false||type==='hint'||type==='method'){st.reflectionTries++;
    say((st.reflectionTries>1?step.explanation:step.clue)+' '+step.question);return true;
   }
   say('Choisis entre les deux propositions. '+step.question);return true;
  }
  st.startReflection=startReflection;

  function understandStatement(raw='Je ne comprends pas l’énoncé'){
   if(isDone())return;markHelp();st.engaged=true;
   const source=String(question()||'').trim().slice(0,800),math=norm(subject)==='mathematiques',fr=norm(subject)==='francais';
   if(fr&&st.reflection){startReflection('On va comprendre la consigne ensemble.');return}
   const specific=String(questionHint()||'').trim(),options=[
    {label:'Identifier ce qui est demandé',text:math?'Dis-moi ce qu’il faut trouver, sans calculer pour le moment.':fr?'Repère d’abord ce que la consigne te demande de faire : identifier, compléter, transformer ou écrire.':'Relis la consigne et dis ce que tu dois trouver.'},
    {label:'Repérer les informations',text:math?'Repère les quantités utiles et ce que chacune représente. Tu peux faire un dessin.':fr?'Relis la phrase. Repère les mots qui sont concernés par la consigne, puis explique ton choix.':'Repère les mots importants de la question.'},
    {label:'Expliquer une première étape',text:specific&&st.safe(specific)?specific:nextHint(st.kind,0)}
   ].filter(o=>st.safe(o.text));
   const fallback=options[0]?.text||'Relis la consigne. Dis-moi quel mot te pose problème.';
   const delivery=value=>{if(state!==st||isDone()||!st.section.isConnected)return;say('On ne cherche pas encore la réponse. '+value,true)};
   if(typeof stitchAI!=='undefined'&&typeof stitchAI.chooseRemediation==='function'&&options.length){
    const token=++epoch;st.speaking=true;notify();status.textContent='Je cherche comment t’expliquer cette consigne…';
    Promise.resolve(stitchAI.chooseRemediation(raw,grade+' · '+subject+' · '+topic+' · Énoncé exact : '+source,options,1800)).then(v=>{if(state!==st||token!==epoch)return;st.speaking=false;notify();delivery(options.some(o=>o.text===v)?v:fallback)},()=>{if(state===st&&token===epoch){st.speaking=false;notify();delivery(fallback)}});return;
   }
   delivery(fallback);
  }

  function command(text){
   if(state!==st)return;
   // Dans un exercice de maths/français, un homophone isolé n'est une demande
   // d'aide que si le mot ne peut pas être la réponse attendue.
   const aliasHelp=!isDone()&&/^(?:mathematiques|francais)$/.test(norm(st.subject))&&/^(?:(?:lilo|lilou) )?(?:edmond|edmon|ed moi|edemois|edemoiss|edemoi|edemoi s)$/.test(norm(text))&&st.safe('Edmond')&&st.safe(text);
   if(aliasHelp){text='aide-moi';st.voiceInfo.textContent='J’ai compris : « aide-moi »';}
   const support=typeof liloConversation!=='undefined'?liloConversation.supportReply(text,typeof stitchKnowledge!=='undefined'?stitchKnowledge:null,grade):null;if(support){st.auto=false;clearTimeout(st.followTimer);st.micro.cancel();if(typeof stitchAI!=='undefined')stitchAI?.resetChat();say(support,true);return}
   const exerciseAction=typeof tessWake!=='undefined'&&tessWake.exerciseControl(text);
   if(exerciseAction==='home'||exerciseAction==='exit'){st.auto=false;clearTimeout(st.followTimer);st.micro.cancel();stopSpeech();if(typeof stitchAI!=='undefined')stitchAI?.resetChat();document.dispatchEvent(new Event('stitchDialogueIdle'));if(onExit)onExit(exerciseAction);else status.textContent='Exercice arrêté. Tu peux revenir aux matières.';return}
   if(exerciseAction==='pause'){st.auto=false;clearTimeout(st.followTimer);st.micro.cancel();stopSpeech();document.dispatchEvent(new Event('stitchDialogueIdle'));status.textContent='On fait une pause. Tu peux reprendre quand tu veux ou dire « Lilo, retour accueil ».';return}
   if(!canListen(st))return;
   if(exerciseAction==='call'||exerciseAction==='resume'){st.auto=true;status.textContent='Je t’écoute. Tu peux demander de l’aide ou dire « arrête l’exercice ».';setTimeout(()=>{if(state===st&&!isDone()&&!st.listening&&!st.speaking)st.micro.start()},80);return}
   const control=typeof tessWake!=='undefined'&&tessWake.control(text);if(control){st.auto=false;clearTimeout(st.followTimer);document.dispatchEvent(new CustomEvent('tessWakeControl',{detail:control}));status.textContent=control==='sleep'?'Bonne nuit ! Le micro est coupé.':'Je reste en veille.';return}
   const clean=norm(text).replace(/^(?:lilo|lilou|stitch|tess)\b\s*/,'');
   if(!isDone()&&/\b(?:enonce|consigne|question)\b/.test(clean)&&/\b(?:comprends|compris|comprendre|explique|reformule|veut dire|signifie|aide)\b/.test(clean)){understandStatement(text);return}
   if(st.confirmHelp){st.confirmHelp=false;if(/^(?:oui|ouais|ok|d accord)$/.test(clean)){text='aide moi'}else if(/^non$/.test(clean)){say('D’accord. Reprenons la question.',true);return}}
   if(/^(?:edmond|edmon|ed moi|edemois|edemoiss|edemoi|edemoi s)$/.test(clean)&&st.safe(text)&&st.safe('Edmond')){st.confirmHelp=true;say('Tu veux que je t’aide ?',true);return}
   if(isDone()&&/^(?:suivant|question suivante|prochaine question|continue|on continue|continuer|oui|vas y)$/.test(clean)){onNext?.();return}
   if(!isDone()&&st.reflection){const type=intent(text);
    if(st.reflectionStep!==null&&continueReflection(text,type))return;
    if(['hint','method','refuse'].includes(type)&&startReflection(type==='refuse'?'On va chercher ensemble.':''))return;
   }
   if(!aliasHelp&&!isDone()&&typeof oralAnswer==='function'){const was=st.engaged;st.engaged=true;if(oralAnswer(text))return;st.engaged=was}
   if(!document.dispatchEvent(new CustomEvent('tessGlobalCommand',{detail:text,cancelable:true}))){st.auto=false;clearTimeout(st.followTimer);return}
   st.engaged=true;refreshDaily();const dailyIntent=typeof tessDay!=='undefined'?tessDay.intent(text):null;if(dailyIntent?.type==='why'){say(tessDay.why);return}if(dailyIntent?.type==='homework'||dailyIntent?.type==='done'){const info=daily();say((info?tessDay.summary(info):'Consulte ton agenda.')+' Nous pouvons terminer cette question, puis regarder ton agenda.');return}if(dailyIntent?.type==='reading'||dailyIntent?.type==='mood'){say('On pourra choisir une lecture ou une musique dans l’espace Lilo après cet exercice.');return}const type=intent(text);
   if(isDone()){const side=sideQuestion(text,grade);if(side){say(side.text+' Dis « question suivante » quand tu es prête.',true);return}say('Tu peux dire « question suivante » ou me poser une question.',true);return}
   const side=sideQuestion(text,grade);
   if(side&&norm(side.subject)!==norm(st.subject)&&st.safe(side.text)){
    const visual=el('.tessSideVisual');if(visual?.replaceChildren)stitchKnowledge.show(visual,{card:side.card});
    if(trySideChat(text,side))return;say(side.text+' Reprenons notre exercice. '+question(),true);return;
   }
   if(type==='read'){say(question(),true);return}
   if(type==='hello'){say('Bonjour ! Qu’est-ce qui te pose problème dans cet exercice ?');return}
   if(type==='thanks'){say('Avec plaisir. Tu peux essayer à ton rythme.');return}
   if(type==='support'){say('Tu as le droit de te tromper. Fais une petite pause si tu en as besoin. Tu peux aussi demander de l’aide à un adulte.');return}
   if(type==='try'){st.phase='attempt';say('Très bien ! Tu peux dire ta réponse, choisir une option à l’écran ou l’écrire.');return}
   if(type==='attempt'){st.phase='attempt';say('Je n’ai pas identifié ta réponse avec certitude. Répète le résultat ou dis le numéro de ton choix. Pour vérifier l’orthographe, écris la réponse.');return}
   if(type==='refuse'){markHelp();say('Je ne te donnerai pas la réponse. On va chercher ensemble. '+nextHint(st.kind,st.hint++));return}
   if(typeof stitchRemediation!=='undefined'&&stitchRemediation.isSupportRequest(text)){markHelp();say(stitchRemediation.response(st.topic,st.subject,text,0,{practice:false}));return}
   if(type==='hint'||type==='method'){markHelp();const n=st.hint++;st.phase='guided';
    if(type==='method'&&typeof guide==='function'){try{guide();say('Je t’ai ouvert une étape guidée. Essaie-la, puis reviens à ta question.');return}catch{}}
    const specific=n===0?String(questionHint()||''):'';say((specific&&st.safe(specific)?specific:remediationHint(st,n,text))+(n<1?' Dis-moi si tu veux un autre indice.':' Essaie cette étape sur ton brouillon.'));return}
   // Une règle demandée pendant l'exercice doit rester une aide, jamais le corrigé.
   if(typeof stitchKnowledge!=='undefined'&&/^(?:stitch |stich |tess |lilo |lilou )?(?:qu est ce|c est quoi|que signifie|que veut dire|explique)\b/.test(norm(text))){
    const card=stitchKnowledge.find(text,st.grade,st.subject);
    if(card&&norm(card.s)===norm(st.subject)&&card.rule&&st.safe(card.rule)){markHelp();say(card.rule+' Essaie maintenant de l’appliquer à ta question.');return}
   }
   if(typeof stitchAI!=='undefined'&&stitchAI?.chooseRemediation&&/\b(?:comment|pourquoi|explique|aide|comprendre|comprends|montre|bloque|difficile)\b/.test(norm(text))){
    const token=++epoch;st.speaking=true;notify();status.textContent='Je cherche comment t’aider…';
    const options=typeof stitchRemediation!=='undefined'?stitchRemediation.options(topic,subject,text,st.hint).filter(x=>st.safe(x.text)):[];
    stitchAI.chooseRemediation(text,grade+' · '+subject+' · '+topic+' · Énoncé : '+String(question()||'').slice(0,600),options,1800).then(action=>{if(state!==st||epoch!==token||isDone())return;st.speaking=false;notify();markHelp();st.hint++;say(action||remediationHint(st,st.hint-1,text))});return;
   }
   say('Je n’ai pas compris avec certitude. Répète ta réponse, épelle les lettres ou dis le numéro de ton choix.',true);
  }
  st.command=command;
  st.micro=musicVoice.create({silenceMs:delayForSubject(subject),button:listen,setup,status:st.voiceInfo,onCommand:command,allowed:()=>state===st&&canListen(st)&&section.isConnected&&!document.hidden,onListening:v=>{st.listening=v;notify();if(v){st.auto=true;clearTimeout(st.followTimer);stopSpeech();beforeSpeak();st.engaged=true;refreshDaily();status.textContent='Préparation du micro…'}else if(status.textContent==='Préparation du micro…')status.textContent='Écoute terminée.'}});
  el('.tessRead').onclick=()=>{st.micro.cancel();say(question(),true)};
  el('.tessUnderstand').onclick=()=>{st.micro.cancel();understandStatement()};
  el('.tessHint').onclick=()=>command('un indice');
  el('.tessExit').onclick=()=>command('quitte cet exercice');
  el('.tessForm').onsubmit=e=>{e.preventDefault();st.micro.cancel();const input=e.target.querySelector('input'),value=input.value;input.value='';if(value.trim())command(value)};
  st.speak.onchange=()=>{if(!st.speak.checked)stopSpeech()};
  if(typeof tessSound!=='undefined')tessSound.setup(el('.tessVoiceInstall'),el('.tessB3Info'));refreshDaily();st.micro.check();
  if(guided)setTimeout(()=>{if(state===st&&st.auto&&!document.hidden)say('On travaille ensemble. '+question(),true)},120);
 }
 function feedback(ok,finished,contextHint=''){
  if(!state)return false;
  const engaged=state.engaged;state.micro.cancel();const visual=state.section.querySelector('.tessSideVisual');if(visual?.replaceChildren&&typeof stitchKnowledge!=='undefined')stitchKnowledge.show(visual,null);
  if(finished&&!state.guided){for(const b of state.section.querySelectorAll('button,input'))b.disabled=true;}
  if(!ok&&!finished&&contextHint){state.engaged=true;if(state.reflection&&!/accent|cédille/i.test(contextHint)){state.startReflection(contextHint);return true}say(contextHint);return true}
  if(!engaged)return false;
  if(ok){say('Bravo, tu as réussi ! '+(state.guided?'Dis « question suivante » quand tu es prête.':'Tu peux expliquer comment tu as trouvé.'),true)}
  else if(finished){const correction=String(state.correction()||'').trim();say('Tu as essayé, c’est important. '+(correction||'Regarde la correction de ton carnet et essaie de retenir la méthode.'),true)}
  else {const specific=String(state.questionHint()||'').trim();const hint=state.hint===0&&specific&&state.safe(specific)?specific:remediationHint(state,state.hint);state.hint++;say('Pas encore, mais tu peux y arriver. '+hint+' Essaie encore.')}
  return true;
 }
 function cancel(){if(state){state.auto=false;clearTimeout(state.followTimer)}pendingGuide=false;stopSpeech();state?.micro.cancel()}
 function available(){return !!(state&&state.section.isConnected&&canListen(state))}
 function startVoice(tail=''){if(!available())return false;const st=state;if(st.listening&&!String(tail).trim()){st.micro.start();return true}if(busy()&&!(typeof tessWake!=='undefined'&&['home','exit','pause'].includes(tessWake.exerciseControl(tail))))return false;st.auto=true;st.section.scrollIntoView({block:'nearest'});if(String(tail).trim()){st.command(tail);return true}st.micro.start();return true}
 if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});document.addEventListener('pointerdown',e=>{if(state&&!state.section.contains(e.target)&&!e.target.closest?.('.focusedExercise,.focusedQuiz'))cancel()})}
 return {readQuestion:()=>{if(state&&state.section.isConnected){state.micro.cancel();say(state.question(),true)}},armGuide,isGuided,sideQuestion,mount,unmount,cancel,feedback,delayForSubject,category,intent,nextHint,guard,conjugationPlan,conjugationRetry,reflectionAnswer,available,busy,startVoice,oralCandidate};
})();
