/* Tess, tutorat pédagogique local. Les conseils sont des méthodes écrites,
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
  if(/addition|soustraction|multiplication|division|decimal|calcul|nombre|table de|arithmet/.test(k))return 'calcul';
  if(/conjug|imparfait|present|futur|passe compose|passe simple|conditionnel|subjonctif|participe/.test(k))return 'conjugaison';
  if(/orthograph|homophon|accord|dictee/.test(k))return 'orthographe';
  if(/grammair|nature des mots|sujet|verbe|complement|pronom|adjectif|groupe|phrase/.test(k))return 'grammaire';
  if(/histoire|geograph|citoyen|emc/.test(k))return 'repere';
  if(/science|physique|chimie|svt|technologie/.test(k))return 'science';
  return 'generic';
 }
 function intent(value){
  const q=norm(value).replace(/^tess\s*/,'');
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
 function nextHint(kind,n){const list=methods[kind]||generic;return list[Math.min(n,list.length-1)]}
 function guard(answer){
  const a=norm(answer);
  return value=>!a||!(' '+norm(value)+' ').includes(' '+a+' ');
 }
 const fallback=['Relis attentivement. Puis fais une tentative.','Prends ton temps. À toi de chercher.','Essaie de justifier ton choix.'];
 let state=null,utterance=null,epoch=0;
 function stopSpeech(){epoch++;if(utterance){utterance=null;try{speechSynthesis.cancel()}catch{}}}
 function say(text,read=false,spoken=true){
  if(!state)return;
  if(!read&&!state.safe(text))text=fallback.find(state.safe)||'…';
  state.status.textContent=text;stopSpeech();
  if(!spoken||!state.speak.checked||!state.soundAllowed()||!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance)return;
  const voices=speechSynthesis.getVoices().filter(v=>v.localService===true&&/^fr([-_]|$)/i.test(v.lang));
  // Priorité aux voix féminines locales connues, sans présumer leur disponibilité.
  const v=voices.find(v=>/hortense|julie|am[eé]lie|audrey|virginie|sylvie|marie|female|femme/i.test(v.name))||voices.find(v=>v.lang==='fr-FR')||voices[0];
  if(!v){state.voiceInfo.textContent='Voix française locale indisponible : lis le message de Tess.';return}
  state.beforeSpeak();const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=.88;u.pitch=1.06;u.volume=.8;utterance=u;
  u.onend=u.onerror=()=>{if(utterance===u)utterance=null};
  try{speechSynthesis.speak(u)}catch{utterance=null}
 }
 function unmount(){stopSpeech();if(state){state.micro.dispose();state=null}}
 function mount({host,topic,subject,question,markHelp,isDone,safe,beforeSpeak=()=>{},soundAllowed=()=>true,daily=()=>null}){
  unmount();if(!host)return;
  const section=document.createElement('section');section.className='tessTutor';section.setAttribute('aria-label','Tess, aide pédagogique');
  section.innerHTML='<div class="tessTutorHead"><strong>🎧 Tess</strong><small>Je t’aide à trouver par toi-même.</small></div><div class="tessActions"><button type="button" class="tessListen" aria-pressed="false">🎙 Parler à Tess</button><button type="button" class="tessRead">🔊 Relire</button><button type="button" class="tessHint">💡 Un indice</button></div><p class="tessStatus" role="status" aria-live="polite">Dis-moi où tu bloques.</p><form class="tessForm"><input maxlength="180" aria-label="Écris à Tess" placeholder="Je ne comprends pas…"><button type="submit">Envoyer</button></form><div class="tessFoot"><label><input class="tessSpeak" type="checkbox" checked> Réponse vocale</label><button class="tessSetup" type="button" hidden>Installer le français hors connexion</button></div><small class="tessVoiceInfo"></small><small class="tessDailyInfo"></small>';
  host.insertAdjacentElement('afterend',section);
  const el=x=>section.querySelector(x),status=el('.tessStatus'),listen=el('.tessListen'),setup=el('.tessSetup');
  const st={section,status,speak:el('.tessSpeak'),voiceInfo:el('.tessVoiceInfo'),safe,markHelp,isDone,beforeSpeak,soundAllowed,kind:category(topic,subject,question()),question,hint:0,engaged:false,phase:'start'};
  state=st;
  function refreshDaily(){const info=daily();if(info)el('.tessDailyInfo').textContent=tessDay.summary(info)}
  function command(text){
   if(state!==st||isDone())return;
   st.engaged=true;refreshDaily();const dailyIntent=typeof tessDay!=='undefined'?tessDay.intent(text):null;if(dailyIntent?.type==='why'){say(tessDay.why);return}if(dailyIntent?.type==='homework'||dailyIntent?.type==='done'){const info=daily();say((info?tessDay.summary(info):'Consulte ton agenda.')+' Nous pouvons terminer cette question, puis regarder ton agenda.');return}if(dailyIntent?.type==='reading'||dailyIntent?.type==='mood'){say('On pourra choisir une lecture ou une musique dans l’espace Tess après cet exercice.');return}const type=intent(text);
   if(type==='read'){say(question(),true);return}
   if(type==='hello'){say('Bonjour ! Qu’est-ce qui te pose problème dans cet exercice ?');return}
   if(type==='thanks'){say('Avec plaisir. Tu peux essayer à ton rythme.');return}
   if(type==='support'){say('Tu as le droit de te tromper. Fais une petite pause si tu en as besoin. Tu peux aussi demander de l’aide à un adulte.');return}
   if(type==='try'){st.phase='attempt';say('Très bien ! Essaie dans la zone de réponse, puis appuie sur Vérifier.');return}
   if(type==='attempt'){st.phase='attempt';say('Explique-toi pourquoi tu as choisi cette proposition. Je ne la valide pas à ta place : utilise le bouton Vérifier quand tu es prête.');return}
   if(type==='refuse'){markHelp();say('Je ne te donnerai pas la réponse. On va chercher ensemble. '+nextHint(st.kind,st.hint++));return}
   if(type==='hint'||type==='method'){markHelp();const n=st.hint++;st.phase='guided';say(nextHint(st.kind,n)+(n<1?' Dis-moi si tu veux un autre indice.':' Essaie cette étape sur ton brouillon.'));return}
   say('Je peux relire la question, t’aider à trouver une méthode ou te donner un indice. Dis-moi ce que tu préfères.');
  }
  st.micro=musicVoice.create({button:listen,setup,status:st.voiceInfo,onCommand:command,allowed:()=>state===st&&!isDone()&&section.isConnected,onListening:v=>{if(v){stopSpeech();beforeSpeak();st.engaged=true;refreshDaily();status.textContent='Je t’écoute…'}else if(status.textContent==='Je t’écoute…')status.textContent='Écoute terminée.'}});
  el('.tessRead').onclick=()=>command('relis la question');
  el('.tessHint').onclick=()=>command('un indice');
  el('.tessForm').onsubmit=e=>{e.preventDefault();st.micro.cancel();const input=e.target.querySelector('input'),value=input.value;input.value='';if(value.trim())command(value)};
  st.speak.onchange=()=>{if(!st.speak.checked)stopSpeech()};
  refreshDaily();st.micro.check();
 }
 function feedback(ok,finished){
  if(!state)return false;
  const engaged=state.engaged;state.micro.cancel();
  if(finished){for(const b of state.section.querySelectorAll('button,input'))b.disabled=true;}
  if(!engaged)return false;
  say(ok?'Bravo, tu as réussi ! Tu peux expliquer comment tu as trouvé.':finished?'Tu as essayé, c’est important. Regarde la correction de ton carnet et essaie de retenir la méthode.':'Pas encore. Tu peux essayer une autre méthode. Dis-moi où tu bloques.');
  return true;
 }
 function cancel(){stopSpeech();state?.micro.cancel()}
 if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});document.addEventListener('pointerdown',e=>{if(state&&!state.section.contains(e.target))cancel()})}
 return {mount,unmount,cancel,feedback,category,intent,nextHint,guard};
})();
