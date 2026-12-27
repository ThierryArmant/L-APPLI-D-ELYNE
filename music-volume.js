/* V25 : plafond uniquement sur l'élément Audio du lecteur de chansons.
 * Aucun réglage de volume Android / aucune autre piste audio n'est modifié. */
const musicVolume=(()=>{
 'use strict';
 const MAX=.70, DUCK=.18;
 function create(audio,slider,display){
  let requested=MAX,ducked=false;
  const target=()=>ducked?Math.min(requested,DUCK):requested;
  function paint(){
   const label=Math.round(requested*100)+' %';
   slider.value=String(requested);slider.setAttribute('aria-valuetext',label+' (maximum 70 %)');display.textContent=label;
  }
  function apply(){
   try{
    if(audio.volume!==target())audio.volume=target();
    // Si le moteur ne respecte pas le plafond, ne pas lancer / continuer la chanson.
    if(!Number.isFinite(audio.volume)||audio.volume>target()+.00001){audio.pause();return false}
    return true;
   }catch{audio.pause();return false}
  }
  function set(value){
   const n=Number(value);
   if(Number.isFinite(n))requested=Math.round(Math.max(0,Math.min(MAX,n))*1000)/1000;
   paint();apply();return requested;
  }
  slider.max=String(MAX);slider.min='0';
  slider.addEventListener('input',()=>set(slider.value));
  // Protection contre les changements asynchrones (reprise, chargement, ancien contrôle).
  audio.addEventListener('volumechange',()=>{if(audio.volume>target()+.00001)apply()});
  paint();apply();
  return Object.freeze({set,adjust:delta=>set(requested+Number(delta)),get:()=>requested,
   duck:()=>{ducked=true;apply()},restore:()=>{ducked=false;apply()},
   isDucked:()=>ducked,beforePlay:apply});
 }
 return Object.freeze({MAX,create});
})();
