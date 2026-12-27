/* Poser une question : la barre de saisie reste visible au-dessus du clavier, et la question reste affichée avec la réponse.
   Rien n'est enregistré : la question disparaît à la fermeture de la fenêtre. */
const liloSaisie=(()=>{
 const CHAMPS='#lh-question,#voiceText,#ctText,.liloSaisie';let form=null,cale=null,plein=0,repli=0;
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
