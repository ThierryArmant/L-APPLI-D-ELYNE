/* Catalogue de supports locaux, indépendants du modèle de langage. */
const liloVisuals=(()=>{
 const assets=Object.freeze({
  'aqueduc':Object.freeze({file:'lilo-aqueduc.webp',title:'Comment fonctionne un aqueduc ?',label:'L’eau descend doucement dans un canal aménagé au sommet. Les arches permettent de franchir un obstacle.',kind:'Illustration pédagogique originale — reconstitution',credit:'Mon carnet · illustration générée',id:'aqueduc-2026'}),
  'saturne':Object.freeze({file:'lilo-saturne.webp',title:'Saturne et ses anneaux',label:'Observe la planète et ses vastes anneaux.',kind:'Photographie composite en couleurs naturelles · Cassini, 6 octobre 2004',credit:'NASA/JPL/Space Science Institute',source:'https://science.nasa.gov/photojournal/the-greatest-saturn-portrait-yet/',id:'PIA06193'}),
  'saturne-anneaux':Object.freeze({file:'lilo-saturne-anneaux.webp',title:'Au plus près des anneaux',label:'On distingue plusieurs bandes et des espaces entre elles.',kind:'Photographie en couleurs naturelles · Cassini, 21 juin 2004',credit:'NASA/JPL/Space Science Institute',source:'https://science.nasa.gov/photojournal/ringscape-in-color/',id:'PIA05421'}),
  'saturne-particules':Object.freeze({file:'lilo-saturne-particules.webp',title:'Les morceaux de glace',label:'Les anneaux contiennent surtout des morceaux de glace, de tailles variées. Ils ne forment pas une surface solide.',kind:'Illustration scientifique, pas une photographie des particules · 2007',credit:'NASA/JPL/University of Colorado · Marty Peterson, d’après William K. Hartmann',source:'https://science.nasa.gov/photojournal/saturns-recycling-rings/',id:'PIA10081'})
 });
 const stages=['saturne','saturne-anneaux','saturne-particules'];
 const lookup=key=>typeof key==='string'&&Object.hasOwn(assets,key)?assets[key]:null;
 function el(tag,text,css){const n=document.createElement(tag);if(text)n.textContent=text;if(css)n.style.cssText=css;return n}
 function button(label,fn){const n=el('button',label,'padding:10px 14px;border:1px solid #5765a0;border-radius:12px;background:#243660;color:#fff;font-weight:700;min-height:44px');n.type='button';n.onclick=fn;return n}
 function open(host,key){
  if(!lookup(key))return false;
  const old=host.querySelector?.('.liloVisualZoom');if(old){old.close?.();old.remove()}
  const dialog=el('dialog',null,'box-sizing:border-box;width:min(95vw,1100px);max-width:95vw;max-height:92dvh;background:#101b32;color:#fff;border:1px solid #879ce1;border-radius:20px;padding:14px;overflow:auto;');
  dialog.className='liloVisualZoom';dialog.setAttribute('aria-label','Explorer les images');
  const top=el('div',null,'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap');
  const heading=el('h2',null,'margin:0;color:#e3ecff;font-size:1.25rem');
  top.append(heading,button('✕ Fermer',()=>dialog.close()));
  const steps=el('div',null,'display:flex;gap:6px;flex-wrap:wrap;margin:8px 0');
  const viewport=el('div',null,'width:100%;height:min(53dvh,560px);overflow:auto;background:#050914;border-radius:12px;touch-action:none;overscroll-behavior:contain;position:relative');
  const image=el('img',null,'display:block;max-width:none;object-fit:contain;user-select:none;-webkit-user-drag:none;');image.draggable=false;
  viewport.append(image);
  const controls=el('div',null,'display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:8px 0');
  const percent=el('span','100 %','font-variant-numeric:tabular-nums;min-width:52px;text-align:center');
  let scale=1,baseW=0,baseH=0,current=key,start=null;
  function fit(){
   baseW=Math.min(viewport.clientWidth||600,(viewport.clientHeight||300)*(image.naturalWidth||1)/(image.naturalHeight||1));
   baseH=baseW*(image.naturalHeight||1)/(image.naturalWidth||1);
   zoom(1);
  }
  function zoom(value,x=viewport.clientWidth/2,y=viewport.clientHeight/2){
   const next=Math.max(1,Math.min(5,value)),ratio=next/scale;
   const sx=(viewport.scrollLeft+x)*ratio-x,sy=(viewport.scrollTop+y)*ratio-y;scale=next;
   image.style.width=baseW*scale+'px';image.style.height=baseH*scale+'px';
   image.style.marginLeft=baseW*scale<viewport.clientWidth?'auto':'0';image.style.marginRight=image.style.marginLeft;
   image.style.marginTop=baseH*scale<viewport.clientHeight?Math.max(0,(viewport.clientHeight-baseH*scale)/2)+'px':'0';
   viewport.scrollLeft=Math.max(0,sx);viewport.scrollTop=Math.max(0,sy);percent.textContent=Math.round(scale*100)+' %';
  }
  controls.append(button('−',()=>zoom(scale/1.35)),percent,button('+',()=>zoom(scale*1.35)),button('Vue entière',()=>zoom(1)));
  const caption=el('p',null,'margin:7px 0;line-height:1.5;font-size:1.04rem;');
  const credit=el('small',null,'display:block;color:#aebce0;line-height:1.4;overflow-wrap:anywhere;');
  const stageButtons=[];
  function show(k){
   const a=lookup(k);if(!a)return;current=k;scale=1;heading.textContent=a.title;image.alt=a.title;caption.textContent=a.label;credit.textContent=a.kind+' · '+a.credit+' · '+a.id;
   stageButtons.forEach(([id,b])=>{b.setAttribute('aria-pressed',String(id===k));b.style.background=id===k?'#007caa':'#243660'});
   image.onload=fit;image.src=a.file;if(image.complete&&image.naturalWidth)fit();
  }
  for(const [i,k] of (stages.includes(key)?stages:[]).entries()){const b=button(['1 · Planète','2 · Anneaux','3 · Particules'][i],()=>show(k));b.setAttribute('aria-pressed','false');stageButtons.push([k,b]);steps.append(b)}
  function distance(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)}
  viewport.addEventListener('touchstart',e=>{
   const t=e.touches;if(t.length===2){start={type:'pinch',length:distance(t),scale};e.preventDefault()}else if(t.length===1){start={type:'pan',x:t[0].clientX,y:t[0].clientY,left:viewport.scrollLeft,top:viewport.scrollTop}}
  },{passive:false});
  viewport.addEventListener('touchmove',e=>{
   if(!start)return;const t=e.touches;if(t.length===2&&start.type==='pinch'){const r=viewport.getBoundingClientRect();zoom(start.scale*distance(t)/Math.max(1,start.length),(t[0].clientX+t[1].clientX)/2-r.left,(t[0].clientY+t[1].clientY)/2-r.top);e.preventDefault()}
   else if(t.length===1&&start.type==='pan'&&scale>1){viewport.scrollLeft=start.left+start.x-t[0].clientX;viewport.scrollTop=start.top+start.y-t[0].clientY;e.preventDefault()}
  },{passive:false});
  viewport.addEventListener('touchend',()=>{start=null});viewport.addEventListener('touchcancel',()=>{start=null});
  viewport.addEventListener('dblclick',e=>{const r=viewport.getBoundingClientRect();zoom(scale>1?1:2,e.clientX-r.left,e.clientY-r.top)});
  dialog.append(top,steps,viewport,controls,caption,credit);host.append(dialog);dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();show(current);return true;
 }
 function render(host,spec){
  if(!host||typeof document==='undefined')return false;
  const key=typeof spec==='string'?spec:spec?.asset,a=lookup(key);if(!a)return false;
  const panel=el('figure',null,'margin:12px auto;max-width:680px;background:#101b32;color:#fff;border-radius:16px;padding:12px;box-shadow:0 6px 18px #101b3229;');
  const preview=button('',()=>open(panel,key));preview.style.cssText='display:block;width:100%;padding:0;border:0;border-radius:12px;background:#050914;cursor:zoom-in;overflow:hidden';preview.setAttribute('aria-label','Agrandir : '+a.title);
  const img=el('img',null,'display:block;width:100%;max-height:300px;object-fit:contain');img.src=a.file;img.alt=a.title;preview.append(img);
  const title=el('figcaption',a.title,'font-weight:750;margin:8px 0 4px;color:#b9e8ff;font-size:1.1rem');
  const label=el('p',typeof spec?.label==='string'?spec.label:a.label,'margin:4px 0 8px;line-height:1.45');
  const foot=el('small',a.kind+' · '+a.credit,'display:block;color:#b0bddb;');
  panel.append(preview,title,label,button(stages.includes(key)?'🔎 Explorer les 3 niveaux':'🔎 Agrandir l’illustration',()=>open(panel,key)),foot);host.append(panel);host.hidden=false;return true;
 }
 function forCard(card){if(card?.id==='savoir-culture-generale-les-anneaux-de-saturne')return {asset:'saturne'};if(/\baqueducs?\b/i.test(card?.title||''))return {asset:'aqueduc'};return null}
 return {lookup,render,open,forCard};
})();
