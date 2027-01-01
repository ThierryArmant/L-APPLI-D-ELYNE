/* Poser une question : la barre de saisie reste visible au-dessus du clavier, et la question reste affichée avec la réponse.
   Rien n'est enregistré : la question disparaît à la fermeture de la fenêtre. */
const liloSaisie=(()=>{
 const CHAMPS='#lh-question,#voiceText,#ctText,.liloSaisie,.tessForm input';let form=null,cale=null,plein=0,repli=0;
 const hauteur=()=>globalThis.visualViewport?.height||innerHeight;
 // Clavier ouvert : la fenêtre a perdu au moins 150 pixels depuis la dernière fois où aucun champ n'était actif.
 const ouvert=()=>plein-hauteur()>150;
 const style=()=>{if(document.getElementById('liloSaisieCss'))return;const s=document.createElement('style');s.id='liloSaisieCss';s.textContent=`
 .liloSaisieFlottante{position:fixed!important;left:50%!important;top:var(--ls-haut,10px)!important;transform:translateX(-50%)!important;width:min(94vw,860px)!important;margin:0!important;z-index:2147483000!important;display:flex!important;gap:10px!important;align-items:center!important;background:#fff!important;border:3px solid #235a91!important;border-radius:18px!important;padding:10px!important;box-sizing:border-box!important;box-shadow:0 10px 40px rgba(15,30,60,.35)!important}
 .liloSaisieFlottante input{flex:1!important;min-width:0!important;width:auto!important;min-height:52px!important;font-size:20px!important;margin:0!important}
 .liloSaisieFlottante label{flex:1!important;min-width:0!important;display:flex!important;gap:8px!important;align-items:center!important;margin:0!important}
 .liloSaisieFlottante button{min-height:52px!important;flex:none!important;margin:0!important}
 .liloMaQuestion{margin:0 0 8px;scroll-margin-top:14px;padding:9px 14px;border-radius:14px 14px 14px 4px;background:#e4ecfb;color:#1b3653;font:700 18px/1.35 system-ui,sans-serif;overflow-wrap:anywhere}
 .liloMaQuestion small{display:block;font-size:14px;font-weight:600;color:#4a617d}`;document.head.append(s)};
 function flotte(f){if(form===f)return place();pose();style();const r=f.getBoundingClientRect();cale=document.createElement('div');cale.style.cssText=`height:${Math.round(r.height)}px`;cale.setAttribute('aria-hidden','true');f.after(cale);f.classList.add('liloSaisieFlottante');form=f;place()}
 const place=()=>form?.style.setProperty('--ls-haut',Math.round((globalThis.visualViewport?.offsetTop||0)+10)+'px');
 function pose(){if(!form)return;form.classList.remove('liloSaisieFlottante');form.style.removeProperty('--ls-haut');cale?.remove();form=cale=null}
 function regarde(){const a=document.activeElement,champ=a?.matches?.(CHAMPS)?a:null;if(!champ){const v=a?.matches?.('input,textarea,[contenteditable]');if(!v)plein=Math.max(hauteur(),innerHeight);return pose()}ouvert()?flotte(champ.closest('form')||champ.parentElement):pose()}
 const bloc=c=>c?.closest?.('.liloLessonStage')||c;
 // La question posée, au-dessus de la réponse. C'est aussi ce que le micro a compris.
 function question(cible,texte,oral=false){if(!cible)return;cible=bloc(cible);let q=cible.parentElement.querySelector(':scope > .liloMaQuestion');const t=String(texte||'').trim().slice(0,200);if(!t){q?.remove();return}style();if(!q){q=document.createElement('p');q.className='liloMaQuestion';cible.before(q)}const s=document.createElement('small');s.textContent=oral?'J’ai entendu':'Ta question';q.replaceChildren(s,document.createTextNode(t[0].toUpperCase()+t.slice(1)))}
 // Après l'envoi, on range le clavier et on montre la réponse.
 function montre(cible){cible=bloc(cible);document.activeElement?.blur?.();pose();setTimeout(()=>(cible?.parentElement?.querySelector(':scope > .liloMaQuestion')||cible)?.scrollIntoView?.({block:'start',behavior:'smooth'}),120)}
 if(typeof document!=='undefined'&&document.addEventListener){plein=hauteur();const plus=()=>{clearTimeout(repli);repli=setTimeout(regarde,60)};document.addEventListener('focusin',plus);document.addEventListener('focusout',plus);addEventListener('resize',plus);globalThis.visualViewport?.addEventListener('resize',plus);globalThis.visualViewport?.addEventListener('scroll',place);addEventListener('orientationchange',()=>{plein=0;setTimeout(()=>{plein=Math.max(plein,hauteur())},400)})}
 return {question,montre,flottante:()=>!!form};
})();


/* Français : clavier AZERTY local, indépendant du clavier manuscrit Android.
   Aucun stockage : le texte et le tracé restent ceux de l'exercice en cours. */
const liloClavier=(()=>{
 const controls=new WeakMap();
 const rows=['a z e r t y u i o p','q s d f g h j k l m','w x c v b n','é è ê ë à â ä ù û ü î ï ô ö ç œ æ','’ - , . ! ? : ;'].map(s=>s.split(' '));
 function change(value,start,end,key){
  const v=String(value??''),a=Math.max(0,Math.min(v.length,start??v.length)),b=Math.max(a,Math.min(v.length,end??a));
  if(key==='←'){const from=a===b?Math.max(0,a-1):a;return {value:v.slice(0,from)+v.slice(b),caret:from}}
  const t=key==='Espace'?' ':key;
  return {value:v.slice(0,a)+t+v.slice(b),caret:a+t.length};
 }
 const french=v=>String(v??'').normalize('NFC').toLowerCase().trim().replace(/’/g,"'").replace(/\s+/g,' ').replace(/[.!?]$/,'');
 const without=v=>v.normalize('NFD').replace(/\p{M}/gu,'');
 function accentHint(actual,expected){
  const a=french(actual),e=french(expected);
  if(a===e||without(a)!==without(e))return '';
  const dif=[...e].filter((c,i)=>c!==[...a][i]);
  const names={'é':'aigu sur un e','è':'grave sur un e','ê':'circonflexe sur un e','ë':'tréma sur un e','à':'grave sur un a','â':'circonflexe sur un a','ù':'grave sur un u','û':'circonflexe sur un u','î':'circonflexe sur un i','ï':'tréma sur un i','ô':'circonflexe sur un o','ç':'cédille sous le c'};
  if(dif.length===1&&names[dif[0]])return 'Tu as presque trouvé ! Il faut '+(dif[0]==='ç'?'une ':'un accent ')+names[dif[0]]+'.';
  return 'Tu as presque trouvé ! Vérifie les accents de ta réponse.';
 }
 function style(){
  if(document.getElementById('liloClavierCss'))return;
  const s=document.createElement('style');s.id='liloClavierCss';s.textContent=
  '.liloInkMode,.liloKeysBar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center}.liloInkMode button,.liloKeysBar button{min-height:42px;font-weight:650}.liloInkMode button[aria-pressed=true],.liloKeysBar button[aria-pressed=true]{background:#e5e3fc;color:#29206d;border:2px solid #5542a0}.liloInkMode [hidden],.liloKeys[hidden],.liloInputPanel[hidden]{display:none!important}.liloKeys{background:#eef1f7;border:1px solid #c8d2e3;border-radius:12px;padding:8px;display:grid;gap:5px;margin:8px 0}.liloKeysRow{display:flex;justify-content:center;gap:4px;flex-wrap:wrap}.liloKeysRow button{min-height:40px;min-width:0;flex:0 1 8.6%;padding:5px 2px;margin:0;font:650 clamp(14px,2.4vw,19px)/1.2 system-ui,sans-serif;border:1px solid #c2cce0;background:#fff;color:#202b48;border-radius:8px;box-shadow:none}.liloKeysRow button[data-key="Espace"]{flex:1 1 35%;max-width:60%}.liloKeysRow button[data-key="←"],.liloKeysRow button[data-key="Maj"]{flex:0 1 17%}.liloKeysRow.liloAccentRow button{flex:0 1 8.6%}.liloInputPanel textarea{display:block;width:100%;box-sizing:border-box}.liloKeysHelp{font-size:.82rem;color:#425471;margin:3px 0}.liloInkModeLabel{font-weight:650}';
  document.head.append(s);
 }
 function mount(field,{anchor=field?.closest('form')||field,open=false}={}){
  if(!field||!anchor||controls.has(field))return controls.get(field);
  style();
  const host=document.createElement('div');host.className='liloKeyboardHost';
  const bar=document.createElement('div');bar.className='liloKeysBar';
  const pad=document.createElement('div');pad.className='liloKeys';pad.hidden=true;pad.setAttribute('role','group');pad.setAttribute('aria-label','Clavier français AZERTY');
  const built=document.createElement('button'),system=document.createElement('button');built.type=system.type='button';built.textContent='⌨ Clavier AZERTY';system.textContent='✎ Stylet / clavier système';
  built.setAttribute('aria-expanded','false');built.setAttribute('aria-pressed','false');system.setAttribute('aria-pressed','true');bar.append(built,system);
  let shift=false,shown=false;
  const original=field.getAttribute('inputmode');
  const setMode=(active,focus=false)=>{
   if(field.disabled||field.readOnly)active=false;
   shown=active;pad.hidden=!active;built.setAttribute('aria-expanded',String(active));built.setAttribute('aria-pressed',String(active));system.setAttribute('aria-pressed',String(!active));
   if(active){field.setAttribute('inputmode','none');if(document.activeElement===field)field.blur()}
   else {if(original===null)field.removeAttribute('inputmode');else field.setAttribute('inputmode',original);if(focus&&!field.disabled&&!field.readOnly)field.focus()}
  };
  const labels=[];const key=(k)=>{
   const b=document.createElement('button');b.type='button';b.dataset.key=k;b.textContent=k;b.setAttribute('aria-label',k==='←'?'Effacer le caractère précédent':k==='Maj'?'Basculer les majuscules':k);
   b.addEventListener('pointerdown',e=>e.preventDefault());
   b.addEventListener('click',()=>{
    if(!shown||field.disabled||field.readOnly)return;
    if(k==='Maj'){shift=!shift;b.setAttribute('aria-pressed',String(shift));for(const [el,c] of labels)el.textContent=shift?c.toUpperCase():c;return}
    const result=change(field.value,field.selectionStart,field.selectionEnd,shift?k.toUpperCase()=== 'ESPACE'?'Espace':k.toUpperCase():k);
    if(field.maxLength>=0&&result.value.length>field.maxLength)return;
    field.value=result.value;field.setSelectionRange(result.caret,result.caret);field.dispatchEvent(new Event('input',{bubbles:true}));
   });
   if(k==='Maj')b.setAttribute('aria-pressed','false');else if(/^\p{L}$/u.test(k))labels.push([b,k]);
   return b;
  };
  for(let i=0;i<rows.length;i++){const line=document.createElement('div');line.className='liloKeysRow'+(i===3?' liloAccentRow':'');for(const k of rows[i])line.append(key(k));pad.append(line)}
  const last=document.createElement('div');last.className='liloKeysRow';for(const k of ['Maj','Espace','←'])last.append(key(k));pad.append(last);
  built.onclick=()=>setMode(!shown);system.onclick=()=>setMode(false,true);host.append(bar,pad);anchor.after(host);
  const api={close:()=>setMode(false),open:()=>setMode(true),host};
  controls.set(field,api);if(open)setMode(true);return api;
 }
 function modes(bar,panels,defaultMode='stylet'){
  if(!bar)return null;style();const buttons=Array.from(bar.querySelectorAll('button[data-mode]'));
  function choose(mode){for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));for(const [name,el] of Object.entries(panels))if(el)el.hidden=name!==mode;return mode}
  for(const b of buttons)b.addEventListener('click',()=>choose(b.dataset.mode));choose(defaultMode);return {choose};
 }
 function close(field){controls.get(field)?.close()}
 return {change,accentHint,mount,modes,close};
})();


/* Réponse scolaire : utiliser la fenêtre réellement visible au-dessus de
   l'IME Android plutôt que laisser le WebView déplacer tout l'exercice. */
const liloExerciseKeyboard=(()=>{
 const root=()=>document.documentElement,scope='.focusedExercise,.focusedQuiz,.dictation';
 let field=null,exercise=null,full=0,compact=false,timer=0,orientationTimer=0;
 const viewport=()=>({height:globalThis.visualViewport?.height||innerHeight,top:globalThis.visualViewport?.offsetTop||0});
 const eligible=a=>a?.matches?.('input,textarea')&&!a.closest('.tessTutor,.tessForm,.liloSaisieFlottante')&&!a.disabled&&!a.readOnly&&a.getAttribute('inputmode')!=='none'&&!/^(checkbox|radio|range|button|submit|file|hidden|color|date|time)$/i.test(a.type||'')&&a.closest(scope);
 function style(){
  if(document.getElementById('liloExerciseKeyboardCss'))return;
  const e=document.createElement('style');e.id='liloExerciseKeyboardCss';e.textContent=`
   .liloKeyboardActive body{padding-bottom:12px!important}
   .liloKeyboardActive .liloKeyboardExercise{padding:8px!important;margin-top:0!important;min-height:0!important}
   .liloKeyboardActive .liloKeyboardExercise .liloExerciseGrid{display:block!important;grid-template-columns:1fr!important}
   .liloKeyboardActive .liloKeyboardExercise .liloExerciseSidebar,.liloKeyboardActive .liloKeyboardExercise .tessTutor,.liloKeyboardActive .liloKeyboardExercise .liloKeysBar,.liloKeyboardActive .liloKeyboardExercise .exerciseTop,.liloKeyboardActive .liloKeyboardExercise .quizTop,.liloKeyboardActive .liloKeyboardExercise progress,.liloKeyboardActive .liloKeyboardExercise .practiceHelp,.liloKeyboardActive .liloKeyboardExercise .difficultyNotice,.liloKeyboardActive .liloKeyboardExercise .exerciseExit,.liloKeyboardActive .liloKeyboardExercise .levelInfo{display:none!important}
   .liloKeyboardActive .liloKeyboardExercise .exerciseInstruction,.liloKeyboardActive .liloKeyboardExercise .exerciseContext{padding:5px 10px!important;margin:0 0 5px!important}
   .liloKeyboardActive .liloKeyboardExercise .exerciseInstruction strong,.liloKeyboardActive .liloKeyboardExercise .exerciseContext p{font-size:15px!important;line-height:1.25!important;margin:0!important}
   .liloKeyboardActive .liloKeyboardExercise .questionCard,.liloKeyboardActive .liloKeyboardExercise [aria-label="Question de l’étape"]{padding:7px 12px!important;margin:0 0 6px!important}
   .liloKeyboardActive .liloKeyboardExercise .questionHeading{margin:0 0 3px!important}
   .liloKeyboardActive .liloKeyboardExercise .questionCard h2,.liloKeyboardActive .liloKeyboardExercise [aria-label="Question de l’étape"] h2{font-size:clamp(17px,2.4vw,23px)!important;line-height:1.25!important;margin:0!important}
   .liloKeyboardActive .liloKeyboardExercise .questionHeading .listenQuestion{min-height:28px!important;padding:3px 8px!important;font-size:13px!important}
   .liloKeyboardActive .liloKeyboardExercise .answerCard{padding:6px 10px!important;margin:0!important}
   .liloKeyboardActive .liloKeyboardExercise .answerLabel{margin:0 0 3px!important;font-size:14px!important}
   .liloKeyboardActive .liloKeyboardExercise input:not([type=checkbox]):not([type=radio]),.liloKeyboardActive .liloKeyboardExercise textarea{scroll-margin:10px;font-size:17px!important}
   .liloKeyboardActive .liloKeyboardExercise input:not([type=checkbox]):not([type=radio]){padding:7px 10px!important;min-height:36px!important}
   .liloKeyboardActive .liloKeyboardExercise textarea{min-height:60px!important;max-height:160px!important}
  `;document.head.append(e)
 }
 function reset(){root().classList.remove('liloKeyboardActive');exercise?.classList.remove('liloKeyboardExercise');compact=false;field=exercise=null}
 function place(){
  if(!field?.isConnected||!eligible(field)||document.activeElement!==field){reset();return}
  const v=viewport(),question=exercise.querySelector('.questionCard,[aria-label="Question de l’étape"],#penInstruction'),a=field.getBoundingClientRect(),q=question?.getBoundingClientRect();
  // Si les deux zones tiennent, garder l'énoncé et la saisie ensemble.
  const top=q&&a.bottom-q.top<=v.height-18?q.top:a.top;
  if(top<v.top+6||a.bottom>v.top+v.height-8){
   const delta=top-v.top-8;
   if(Math.abs(delta)>2)window.scrollBy({top:delta,left:0,behavior:'instant'});
  }
 }
 function update(){
  const a=document.activeElement,zone=eligible(a),v=viewport();
  if(!zone){reset();full=Math.max(v.height,innerHeight);return}
  if(field!==a){reset();field=a;exercise=zone}
  if(!full)full=Math.max(v.height,innerHeight);
  const open=full-v.height>90||innerHeight-v.height>90;
  if(open&&!compact){style();root().classList.add('liloKeyboardActive');exercise.classList.add('liloKeyboardExercise');compact=true;requestAnimationFrame(()=>requestAnimationFrame(place))}
  else if(open){requestAnimationFrame(place)}
  else if(compact){root().classList.remove('liloKeyboardActive');exercise.classList.remove('liloKeyboardExercise');compact=false}
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(update,100)}
 if(typeof document!=='undefined'&&typeof window!=='undefined'){
  full=Math.max(viewport().height,innerHeight);
  document.addEventListener('focusin',()=>{schedule()});
  document.addEventListener('focusout',schedule);
  globalThis.visualViewport?.addEventListener('resize',schedule);window.addEventListener('resize',schedule);
  window.addEventListener('orientationchange',()=>{reset();full=0;clearTimeout(orientationTimer);orientationTimer=setTimeout(()=>{if(!eligible(document.activeElement))full=Math.max(viewport().height,innerHeight);schedule()},350)});
  document.addEventListener('submit',e=>{const a=document.activeElement;if(eligible(a)&&e.target.contains(a)){a.blur();reset()}},true);
 }
 return {active:()=>compact};
})();
