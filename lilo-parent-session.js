/* Suivi pédagogique volontaire. Aucun réseau, stockage, capture d'écran ou micro.
   Contrat de données pour un futur transport authentifié, pas un mécanisme d'authentification. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.liloParentSession=api;
})(typeof globalThis==='undefined'?this:globalThis,function(){
 'use strict';
 const subjects=new Set(['maths','francais','histoire','geographie','sciences','anglais','espagnol','lecture']);
 const activities=new Set(['exercice','quiz','jeu','lecon']);
 const operations=new Set(['+','-','×','÷']);
 const grades=new Set(['CE2','CM1','CM2','6e','5e','4e','3e']);
 const safeNumber=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e9;
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000;
 const copy=x=>JSON.parse(JSON.stringify(x));
 function questionModel(value){
  if(!value||typeof value!=='object'||!subjects.has(value.subject)||!activities.has(value.activity)||!grades.has(value.grade))return null;
  const {subject,activity,grade}=value;
  if(!count(value.index)||value.index<1||!count(value.total)||value.total<value.index||!count(value.level)||value.level>99)return null;
  const data={subject,activity,grade,index:value.index,total:value.total,level:value.level};
  // Aucun texte libre ni identifiant de profil. Les opérations sont construites par l'application.
  if(value.operation!==undefined){
   const op=value.operation;
   if(subject!=='maths'||!op||!operations.has(op.sign)||!safeNumber(op.left)||!safeNumber(op.right))return null;
   data.operation={sign:op.sign,left:op.left,right:op.right};
  }
  return data;
 }
 function create({emit=()=>{},now=Date.now,onState=()=>{},canShare=()=>false,maxSessionMs=60*60*1000,maxIdleMs=15*60*1000}={}){
  if(typeof emit!=='function'||typeof now!=='function'||typeof canShare!=='function'||typeof onState!=='function')throw new TypeError('Configuration invalide');
  if(!Number.isFinite(maxSessionMs)||!Number.isFinite(maxIdleMs)||maxSessionMs<=0||maxIdleMs<=0||maxSessionMs>60*60*1000||maxIdleMs>15*60*1000)throw new RangeError('Durée invalide');
  let session=null;
  function notify(event){
   // Aucun objet de l'exercice original ne franchit cette frontière.
   try{emit(copy(event))}catch{stop('transport');return false}return true;
  }
  function stop(reason='manual'){
   if(!session)return false;
   session=null;
   try{onState(false)}catch{}
   try{emit({type:'closed',reason:['manual','hidden','locked','idle','expired','transport','profile'].includes(reason)?reason:'manual'})}catch{}
   return true;
  }
  function valid(){
   if(!session)return false;
   let allowed=false;try{allowed=canShare()===true}catch{}
   if(!allowed){stop('locked');return false}
   const t=now();
   if(t<session.started||t-session.started>=maxSessionMs){stop('expired');return false}
   if(t-session.touched>=maxIdleMs){stop('idle');return false}
   return true;
  }
  function state(){
   if(!session)return null;
   return {type:'activity',elapsedSeconds:Math.max(0,Math.floor((now()-session.started)/1000)),
    progress:{...session.progress},question:session.question?copy(session.question):null,
    response:session.response?copy(session.response):null};
  }
  function publish(){return valid()&&notify(state())}
  function start({approved=false}={}){
   if(approved!==true||session)return false;
   let allowed=false;try{allowed=canShare()===true}catch{}
   if(!allowed)return false;
   const t=now();
   session={started:t,touched:t,progress:{attempted:0,correct:0,hints:0},question:null,response:null,scored:false};
   // L'indicateur visible doit être posé AVANT tout envoi.
   try{onState(true)}catch{stop('transport');return false}
   return publish();
  }
  function question(input){
   if(!valid())return false;
   const q=questionModel(input);if(!q)return false;
   session.question=q;session.response=null;session.scored=false;session.touched=now();return publish();
  }
  function answer({value,correct,confirmed=false}={}){
   if(!valid()||!session.question||session.scored||confirmed!==true||typeof correct!=='boolean')return false;
   // Ne transmet que des valeurs numériques effectivement confirmées; pas de transcription.
   if(value!==undefined&&(!session.question.operation||!safeNumber(value)))return false;
   session.scored=true;session.progress.attempted++;session.progress.correct+=Number(correct);
   session.response={correct,...(value!==undefined?{value}:{})};session.touched=now();return publish();
  }
  function hint(){
   if(!valid()||!session.question||session.scored)return false;
   session.progress.hints++;session.touched=now();return publish();
  }
  function clearActivity(){
   if(!valid())return false;
   session.question=null;session.response=null;session.scored=false;return publish();
  }
  function snapshot(){return valid()?state():null}
  return Object.freeze({start,stop,question,answer,hint,clearActivity,snapshot,check:valid});
 }
 return Object.freeze({create,questionModel});
});
