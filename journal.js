/* Journal privé, sans stockage WebView ni réseau. Tout contenu écrit passe au coffre natif. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const p=Number(new URL(location.href).searchParams.get('p')||0);
const native=globalThis.StitchJournal;
const profile=Number.isInteger(p)&&p>=0&&p<=3?p:0;
let inputMode='pen',finger=false,oldPin='',serial=0,epoch=0,opened=false,mode='unlock',firstPin='',spread=0,penColor='#4b2c70',erase=false,selected=0,busy=false,pages=[],pending=new Map(),saving=Promise.resolve();
if(native)native.onmessage=e=>{try{const m=JSON.parse(e.data),r=pending.get(m.id);if(!r)return;pending.delete(m.id);clearTimeout(r.timer);r.resolve(m)}catch{}};
function request(action,fields={}){
 if(!native)return Promise.reject(Error('Coffre indisponible'));
 return new Promise((resolve,reject)=>{
  const id='journal-'+Date.now().toString(36)+'-'+(++serial);
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('Coffre indisponible'))},10000);
  pending.set(id,{resolve,reject,timer});
  try{native.postMessage(JSON.stringify({id,profile,action,...fields}))}catch(e){clearTimeout(timer);pending.delete(id);reject(e)}
 });
}
const ink=['#4b2c70','#8f5cc1','#c04b8b','#c77080','#a76c2b','#214b82','#244638'];
const positions=['0 0','100% 0','0 100%','100% 100%'];
const status=t=>{$('authStatus').textContent=t};
let parentConfigured=false,recoveryStage=false,credential='',parentContinuation='book';
const compact=s=>String(s||'').replace(/\s/g,'');
const isRecovery=m=>m==='recover'||m==='recover_parent';
const credentialValid=(m,c)=>m==='recover_parent'?/^[0-9]{6}$/.test(c):/^[A-Za-z0-9_-]{43}$/.test(c);
function visibility(input,button,shown,label){
 $(input).type=shown?'text':'password';$(button).setAttribute('aria-pressed',String(shown));
 $(button).setAttribute('aria-label',(shown?'Masquer ':'Afficher ')+label);$(button).textContent=shown?'Masquer':'👁 Voir';
}
function hideSecrets(){visibility('pin','showPin',false,'le code');visibility('recoveryInput','showRecovery',false,mode==='recover_parent'?'le code parent':'la clé')}
$('showPin').onclick=()=>visibility('pin','showPin',$('pin').type==='password','le code');
$('showRecovery').onclick=()=>visibility('recoveryInput','showRecovery',$('recoveryInput').type==='password',mode==='recover_parent'?'le code parent':'la clé');
function updateCount(){const len=compact($('recoveryInput').value).length;$('recoveryLength').textContent=len+' / '+(mode==='recover_parent'?6:43)}
$('recoveryInput').oninput=updateCount;
$('pasteRecovery').onclick=async()=>{
 if(busy||!recoveryStage)return;
 const e=epoch,selectedMode=mode;
 const stillActive=()=>e===epoch&&mode===selectedMode&&recoveryStage&&!$('auth').hidden;
 try{const c=compact(await navigator.clipboard.readText());if(!stillActive())return;if(!credentialValid(mode,c)){status('Le presse-papiers ne contient pas le bon type de code.');return}$('recoveryInput').value=c;updateCount();status('Code collé.')}
 catch{if(stillActive())status('Maintiens le doigt dans le champ et choisis Coller.')}
};
$('copyRecovery').onclick=async()=>{const v=compact($('recoveryCode').textContent);if(!v)return;try{await navigator.clipboard.writeText(v);$('copyStatus').textContent='Clé copiée. Conserve-la hors de la tablette puis efface le presse-papiers.'}catch{const sel=getSelection(),range=document.createRange();range.selectNodeContents($('recoveryCode'));sel.removeAllRanges();sel.addRange(range);$('copyStatus').textContent='Clé sélectionnée : utilise Copier, puis efface le presse-papiers.'}};
function resetPanelScroll(id){
 const panel=$(id);if(!panel)return;
 const dialog=panel.querySelector('.dialog');if(dialog)dialog.scrollTop=0;
 requestAnimationFrame(()=>{if(!panel.hidden&&dialog)dialog.scrollTop=0});
}
function updateRecoveryStep(){
 if(document.activeElement===$('recoveryInput'))$('recoveryInput').blur();
 const recover=isRecovery(mode),parent=mode==='recover_parent';
 $('credentialArea').hidden=!recoveryStage;$('pinArea').hidden=recoveryStage;
 $('validate').textContent=recoveryStage?'Continuer':'Valider';
 $('credentialLabel').textContent=parent?'Code parent à six chiffres':'Clé de secours à 43 caractères';
 $('recoveryInput').placeholder=parent?'6 chiffres':'43 caractères';
 $('recoveryInput').inputMode=parent?'numeric':'text';$('recoveryInput').maxLength=parent?6:100;
 $('credentialHint').textContent=parent?'Un parent saisit son propre code sans le communiquer.':'Tu peux coller la clé. Les tirets et les underscores font partie du code.';
 $('useLongKey').hidden=!recoveryStage||!parent;
 $('useParentCode').hidden=!recoveryStage||parent||!parentConfigured;
 $('editCredential').hidden=!recover||recoveryStage;
 $('pinLabel').textContent=recover?'Nouveau code enfant (4 chiffres)':'Ton code à quatre chiffres';
 $('authHelp').textContent=mode==='create'?'Quatre chiffres que toi seule connais.':recover?(recoveryStage?'Demande de l’aide à un parent.':'Choisis un nouveau code à quatre chiffres. Les pages sont conservées.'):mode==='change'?'Saisis ton ancien code à quatre chiffres.':'';
 updateCount();hideSecrets();resetPanelScroll('auth');
}
function authMode(m){
 mode=m;firstPin='';oldPin='';credential='';recoveryStage=isRecovery(m);
 $('pin').value='';$('recoveryInput').value='';
 $('authTitle').textContent=m==='create'?'Choisis ton code':isRecovery(m)?'Retrouver mon journal':m==='change'?'Changer mon code':'Ton code secret';
 $('forgot').hidden=m!=='unlock';updateRecoveryStep();status('');
}
function backToCredential(message=''){
 recoveryStage=true;firstPin='';$('pin').value='';$('recoveryInput').value=credential;credential='';updateRecoveryStep();status(message);
}
$('useLongKey').onclick=()=>{if(!busy)authMode('recover')};
$('useParentCode').onclick=()=>{if(!busy&&parentConfigured)authMode('recover_parent')};
$('editCredential').onclick=()=>{if(!busy)backToCredential()};
async function openCover(){
 if(busy)return;busy=true;const e=++epoch;
 try{const r=await request('status');if(e!==epoch)return;if(r.status!=='ok')throw Error();parentConfigured=r.parentConfigured===true;authMode(r.exists?'unlock':'create');$('auth').hidden=false;resetPanelScroll('auth')}
 catch{if(e===epoch)$('closedStatus').textContent='Le coffre privé est indisponible.'}
 finally{busy=false}
}
// The child's PIN has its own keypad; do not ask Android to open a keyboard.
$('pin').addEventListener('pointerdown',e=>e.preventDefault());
function key(k){
 if(busy||recoveryStage)return;const el=$('pin');
 if(k==='⌫')el.value=el.value.slice(0,-1);
 else if(el.value.length<4)el.value+=k;
}
for(const k of ['1','2','3','4','5','6','7','8','9','0','⌫']){
 const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=()=>key(k);$('keypad').append(b);
}
$('auth').addEventListener('keydown',e=>{
 if(e.target===$('recoveryInput')){if(e.key==='Enter'){validate();e.preventDefault()}return}
 if(recoveryStage)return;
 if(/^[0-9]$/.test(e.key)){key(e.key);e.preventDefault()}else if(e.key==='Backspace'){key('⌫');e.preventDefault()}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){validate();e.preventDefault()}
});
$('openBtn').onclick=openCover;
$('forgot').onclick=()=>{if(!busy)authMode(parentConfigured?'recover_parent':'recover')};
$('cancel').onclick=()=>{if(busy)return;$('auth').hidden=true;$('pin').value='';$('recoveryInput').value='';credential='';firstPin='';oldPin='';hideSecrets();if(!opened)epoch++};
const denied=r=>r.wait?'Réessaie dans '+r.wait+' secondes.':r.status==='denied'?'Code incorrect. Vérifie ta saisie.':r.status==='unconfigured'?'Aucun code parent enregistré. Utilise la clé longue.':'Le journal ne peut pas être ouvert.';
async function validate(){
 if(busy)return;
 if(recoveryStage){
  const c=compact($('recoveryInput').value);
  if(!credentialValid(mode,c)){status(mode==='recover_parent'?'Saisis les six chiffres.':'Vérifie les 43 caractères (tirets et underscores compris).');return}
  credential=c;$('recoveryInput').value='';recoveryStage=false;updateRecoveryStep();status('Saisis un nouveau code à quatre chiffres.');return;
 }
 const pin=$('pin').value;
 if(!/^[0-9]{4}$/.test(pin)){status('Saisis les quatre chiffres.');return}
 if(mode==='change'&&!oldPin){oldPin=pin;$('pin').value='';status('Choisis ton nouveau code.');return}
 if((mode==='create'||isRecovery(mode)||mode==='change')&&!firstPin){firstPin=pin;$('pin').value='';status('Saisis une seconde fois ton nouveau code.');return}
 if(firstPin&&pin!==firstPin){firstPin='';$('pin').value='';status('Les codes ne correspondent pas. Recommence.');return}
 const e=epoch,action=mode;busy=true;$('pin').value='';firstPin='';hideSecrets();
 try{
  if(action==='change')await flush();
  const r=await request(action,{pin,...(action==='recover'?{recovery:credential}:action==='recover_parent'?{parentPin:credential}:action==='change'?{oldPin}:{})});
  oldPin='';
  if(e!==epoch)return;
  if(r.status!=='ok'){if(isRecovery(action))backToCredential(denied(r));else status(denied(r));return}
  if(typeof r.parentConfigured==='boolean')parentConfigured=r.parentConfigured;
  $('auth').hidden=true;$('recoveryInput').value='';credential='';hideSecrets();
  if(r.recovery){$('recoveryCode').textContent=r.recovery.match(/.{1,4}/g).join(' ');$('copyStatus').textContent='';$('recoveryNotice').hidden=false;return}
  if(action==='change'){lock();$('closedStatus').textContent='Ton code a été changé.';return}
  if(isRecovery(action)){
   if(action==='recover'&&!parentConfigured){showParentSetup('locked');return}
   lock();$('closedStatus').textContent='Nouveau code enregistré. Tu peux ouvrir ton journal.';return
  }
  await openBook(e);
 }catch{oldPin='';if(e===epoch){if(isRecovery(action))backToCredential('Impossible de valider le code. Recommence.');else status('Impossible de valider le code. Recommence.')}}
 finally{busy=false}
}
$('validate').onclick=validate;
$('recoveryDone').onclick=()=>{$('recoveryCode').textContent='';$('copyStatus').textContent='';$('recoveryNotice').hidden=true;showParentSetup('book')};
function clearParentForm(){
 for(const id of ['parentCurrent','parentPin','parentConfirm']){$(id).value='';$(id).type='password'}
 $('showParent').setAttribute('aria-pressed','false');$('showParent').setAttribute('aria-label','Afficher les codes parent');$('showParent').textContent='👁 Voir les codes';$('parentStatus').textContent='';
}
function showParentSetup(continuation){
 parentContinuation=continuation;clearParentForm();
 $('parentCurrentArea').hidden=!parentConfigured;
 $('parentTitle').textContent=parentConfigured?'Changer le code de secours parent':'Code de secours parent';
 $('cancelParent').textContent=continuation==='book'?'Plus tard':continuation==='locked'?'Terminer sans code parent':'Annuler';
 $('parentSetup').hidden=false;resetPanelScroll('parentSetup');
}
$('showParent').onclick=()=>{
 const shown=$('parentPin').type==='password';
 for(const id of ['parentCurrent','parentPin','parentConfirm'])$(id).type=shown?'text':'password';
 $('showParent').setAttribute('aria-pressed',String(shown));$('showParent').setAttribute('aria-label',shown?'Masquer les codes parent':'Afficher les codes parent');$('showParent').textContent=shown?'Masquer les codes':'👁 Voir les codes';
};
function validParent(code){return /^[0-9]{6}$/.test(code)&&new Set(code).size>=3&&!'0123456789012345'.includes(code)&&!'9876543210987654'.includes(code)&&code.slice(0,3)!==code.slice(3)}
function updateParentButton(){$('parentCode').textContent=parentConfigured?'Secours parent ✓':'Configurer le secours parent'}
async function finishParent(saved){
 const continuation=parentContinuation;clearParentForm();$('parentSetup').hidden=true;
 if(continuation==='locked'){lock();$('closedStatus').textContent=saved?'Code enfant et secours parent enregistrés. Tu peux ouvrir ton journal.':'Nouveau code enfant enregistré. Tu peux ouvrir ton journal.'}
 else if(continuation==='book')await openBook(epoch);
 else if(saved){updateParentButton();$('saveStatus').textContent='Code de secours parent enregistré.'}
}
$('saveParent').onclick=async()=>{
 if(busy)return;
 const code=$('parentPin').value,current=compact($('parentCurrent').value);
 if(!validParent(code)){$('parentStatus').textContent='Choisis six chiffres, sans suite ni répétition simple.';return}
 if(code!==$('parentConfirm').value){$('parentStatus').textContent='Les deux codes ne correspondent pas.';return}
 if(parentConfigured&&!(/^[0-9]{6}$/.test(current)||/^[A-Za-z0-9_-]{43}$/.test(current))){$('parentStatus').textContent='Saisis le code parent actuel ou la clé à 43 caractères.';return}
 busy=true;const e=epoch;
 try{
  if(opened)await flush();
  const r=await request('configure_parent',{parentPin:code,...(parentConfigured?{current}:{})});
  if(e!==epoch)return;
  if(r.status!=='ok'){$('parentStatus').textContent=r.status==='weak'?'Choisis six chiffres moins faciles à deviner.':denied(r);return}
  parentConfigured=true;await finishParent(true);
 }catch{if(e===epoch)$('parentStatus').textContent='Impossible d’enregistrer le code parent. Réessaie.'}
 finally{busy=false}
};
$('cancelParent').onclick=()=>{if(!busy)finishParent(false)};
$('parentCode').onclick=()=>{if(opened&&!busy)showParentSetup('existing')};
function readPage(i){return request('get',{page:i}).then(r=>{if(r.status!=='ok')throw Error();const v=JSON.parse(r.value);if(!Array.isArray(v.strokes))throw Error();return {date:String(v.date||'').slice(0,32),strokes:v.strokes,text:typeof v.text==='string'?v.text.slice(0,12000):''}})}
async function openBook(e){
 if(e!==epoch)return;opened=true;updateParentButton();$('closed').hidden=true;$('back').hidden=true;$('book').hidden=false;spread=0;await loadSpread(e)
}
// The paper is CSS; the permanent ink canvas is updated only with new segments.
function inkStyle(g,st){g.globalCompositeOperation=st.erase?'destination-out':'source-over';g.strokeStyle=ink.includes(st.color)?st.color:ink[0];g.lineWidth=st.erase?25:3.3;g.lineCap='round';g.lineJoin='round'}
function drawNew(page,st,from,finished=false){
 const c=page.canvas,g=c.getContext('2d'),w=c.width,h=c.height,pts=st.points;
 if(!pts.length)return;
 inkStyle(g,st);
 const point=p=>[p[0]*w,p[1]*h];
 const mid=(a,b)=>[(a[0]+b[0])/2*w,(a[1]+b[1])/2*h];
 if(from===0){const a=point(pts[0]);g.beginPath();g.moveTo(...a);g.lineTo(a[0]+.1,a[1]+.1);g.stroke()}
 for(let i=Math.max(1,from);i<pts.length;i++){
  const a=i===1?point(pts[0]):mid(pts[i-2],pts[i-1]),b=point(pts[i-1]),z=mid(pts[i-1],pts[i]);
  g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...z);g.stroke();
 }
 if(finished&&pts.length>1){g.beginPath();g.moveTo(...mid(pts[pts.length-2],pts[pts.length-1]));g.lineTo(...point(pts[pts.length-1]));g.stroke()}
 g.globalCompositeOperation='source-over';
}
function render(page){
 const c=page.canvas;c.getContext('2d').clearRect(0,0,c.width,c.height);
 for(const st of page.data.strokes)if(Array.isArray(st.points))drawNew(page,st,0,true);
}
function enqueue(page){
 if(!opened||page.dirty!==true)return saving;
 page.dirty=false;const value=JSON.stringify(page.data),e=epoch,version=(page.version||0)+1;page.version=version;
 $('saveStatus').textContent='Enregistrement…';
 // Submit immediately: native FIFO drains already submitted strokes before locking on pause.
 const write=request('put',{page:page.index,value}).then(r=>{
  if(r.status!=='ok')throw Error('Écriture refusée');
  if(e===epoch&&page.version===version)$('saveStatus').textContent='Enregistré';
 }).catch(e2=>{if(e===epoch&&page.version===version){page.dirty=true;$('saveStatus').textContent='Non enregistré — réessaie.'}throw e2});
 saving=Promise.allSettled([saving,write]).then(results=>{if(results[1].status==='rejected'&&page.version===version)throw results[1].reason});
 saving.catch(()=>{});return saving;
}
function makePage(index,data){
 const el=document.createElement('article');el.className='page';
 const photo=document.createElement('div');photo.className='photo';photo.style.backgroundPosition=positions[index%positions.length];el.append(photo);
 const label=document.createElement('label');label.textContent='Date :';const date=document.createElement('input');date.value=data.date;date.maxLength=32;date.placeholder='';label.append(date);el.append(label);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=870;canvas.setAttribute('aria-label','Page manuscrite '+(index+1));const sheet=document.createElement('div');sheet.className='sheet';
 const typed=document.createElement('textarea');typed.setAttribute('aria-label','Texte de la page '+(index+1));typed.maxLength=12000;typed.value=data.text||'';typed.spellcheck=false;typed.autocomplete='off';typed.autocapitalize='sentences';sheet.append(typed,canvas);el.append(sheet);const footer=document.createElement('div');footer.className='pagefoot';footer.textContent=String(index+1);el.append(footer);
 const page={el,canvas,sheet,typed,index,data,dirty:false};
 function sizeText(){const row=sheet.clientHeight*53/870;if(row>0){typed.style.setProperty('--line',row+'px');typed.style.setProperty('--letters',Math.max(9,row*.67)+'px');typed.style.paddingTop=(row*.15)+'px'}}
 page.observer=new ResizeObserver(sizeText);page.observer.observe(sheet);
 typed.onfocus=()=>{selected=index};
 typed.oninput=()=>{selected=index;data.text=typed.value;page.dirty=true;enqueue(page)};
 date.oninput=()=>{data.date=date.value;page.dirty=true;enqueue(page)};
 let stroke=null,ptr=null,rect=null,frame=0,drawn=0;
 function point(e){return [Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height))].map(x=>Math.round(x*10000)/10000)}
 function paint(done=false){if(frame){cancelAnimationFrame(frame);frame=0}if(stroke){drawNew(page,stroke,drawn,done);drawn=stroke.points.length}}
 function add(e){if(stroke.points.length>=2000)return;const p=point(e),last=stroke.points.at(-1);if(p[0]!==last[0]||p[1]!==last[1])stroke.points.push(p)}
 canvas.onpointerdown=e=>{
  if(!opened||busy||inputMode==='keyboard'||ptr!==null||!e.isPrimary||(e.pointerType==='touch'&&(!finger||Date.now()-lastPen<400)))return;
  if(e.pointerType==='pen')lastPen=Date.now();
  if(data.strokes.length>=2500){$('saveStatus').textContent='Page pleine : continue à la page suivante.';return}
  e.preventDefault();selected=index;ptr=e.pointerId;rect=canvas.getBoundingClientRect();canvas.setPointerCapture(ptr);drawn=0;stroke={color:penColor,erase,points:[point(e)]};data.strokes.push(stroke);paint();
 };
 canvas.onpointermove=e=>{if(e.pointerId!==ptr||!stroke)return;if(e.pointerType==='pen')lastPen=Date.now();const list=e.getCoalescedEvents?.();for(const v of (list?.length?list:[e]))add(v);if(!frame)frame=requestAnimationFrame(()=>paint())};
 const finish=e=>{if(!stroke||(e&&e.pointerId!==ptr))return;if(e?.type==='pointerup')add(e);paint(true);ptr=null;stroke=null;page.dirty=true;enqueue(page)};
 page.finish=()=>finish();
 canvas.onpointerup=finish;canvas.onpointercancel=finish;canvas.onlostpointercapture=finish;
 applyMode(page);
 render(page);return page
}
let lastPen=0;
async function loadSpread(e){
 for(const p of pages)p.observer.disconnect();$('spread').replaceChildren();pages=[];$('pageInfo').textContent=(spread*2+1)+'–'+(spread*2+2);$('prev').disabled=spread===0;$('next').disabled=spread>=2499;
 try{const values=await Promise.all([readPage(spread*2),readPage(spread*2+1)]);if(e!==epoch||!opened)return;pages=values.map((v,i)=>makePage(spread*2+i,v));$('spread').replaceChildren(...pages.map(p=>p.el));selected=spread*2}
 catch{if(e===epoch)$('saveStatus').textContent='Lecture impossible : aucune page ne sera écrasée.'}
}
async function flush(){for(const p of pages)p.finish();for(const p of pages)if(p.dirty)enqueue(p);await saving;if(pages.some(p=>p.dirty))throw Error('Page non enregistrée')}
async function changeSpread(n){if(!opened||busy||n<0||n>2499)return;busy=true;try{await flush();spread=n;await loadSpread(epoch)}catch{}finally{busy=false}}
$('prev').onclick=()=>changeSpread(spread-1);$('next').onclick=()=>changeSpread(spread+1);
for(const c of ink){const b=document.createElement('button');b.className='swatch'+(c===penColor?' selected':'');b.style.background=c;b.setAttribute('aria-label','Couleur '+c);b.onclick=()=>{penColor=c;erase=false;inputMode='pen';tool();$('colors').querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b))};$('colors').append(b)}
function applyMode(p){p.sheet.classList.toggle('keyboard',inputMode==='keyboard');p.typed.readOnly=inputMode!=='keyboard';p.typed.tabIndex=inputMode==='keyboard'?0:-1;if(inputMode!=='keyboard')p.typed.blur()}
function tool(){$('pen').classList.toggle('activeTool',inputMode==='pen'&&!erase);$('eraser').classList.toggle('activeTool',inputMode==='pen'&&erase);$('keyboard').classList.toggle('activeTool',inputMode==='keyboard');$('finger').setAttribute('aria-pressed',String(finger));for(const p of pages)applyMode(p)}
$('keyboard').onclick=()=>{for(const p of pages)p.finish();inputMode='keyboard';tool();pages.find(p=>p.index===selected)?.typed.focus()};
$('finger').onclick=()=>{finger=!finger;inputMode='pen';tool()};
$('changeCode').onclick=()=>{if(!opened||busy)return;authMode('change');$('auth').hidden=false;resetPanelScroll('auth')};

$('pen').onclick=()=>{inputMode='pen';erase=false;tool()};$('eraser').onclick=()=>{inputMode='pen';erase=true;tool()};
$('undo').onclick=()=>{const p=pages.find(x=>x.index===selected);if(p&&p.data.strokes.length){p.finish();p.data.strokes.pop();p.dirty=true;render(p);enqueue(p)}};
function lock(){
 for(const p of pages){p.finish();if(p.dirty)enqueue(p);p.observer.disconnect()}
 epoch++;opened=false;oldPin='';credential='';recoveryStage=false;clearParentForm();$('parentSetup').hidden=true;pages=[];saving=Promise.resolve();$('spread').replaceChildren();$('book').hidden=true;$('closed').hidden=false;$('back').hidden=false;$('auth').hidden=true;$('recoveryNotice').hidden=true;$('recoveryCode').textContent='';$('pin').value='';$('recoveryInput').value='';firstPin='';hideSecrets();$('copyStatus').textContent='';request('lock').catch(()=>{})
}
window.journalLock=lock;
$('closeBook').onclick=async()=>{if(busy)return;busy=true;try{await flush();lock()}catch{$('saveStatus').textContent='Enregistrement en échec. Réessaie avant de fermer.'}finally{busy=false}};
$('back').onclick=()=>{lock();location.href='index.html'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)lock()});
window.addEventListener('pagehide',lock);
if(!native){$('openBtn').disabled=true;$('closedStatus').textContent='Disponible dans le carnet Android.'}
})();
