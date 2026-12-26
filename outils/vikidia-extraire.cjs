#!/usr/bin/env node
/* Prépare la bibliothèque hors connexion tirée de Vikidia (textes sous licence CC BY-SA 3.0).
   Usage : node outils/vikidia-extraire.cjs vikidia_fr_all_nopic_AAAA-MM.zim vikidia-fiches.json
   Lit le fichier ZIM, garde le début de chaque article, écarte ébauches, homonymies et sujets inadaptés. */
const fs=require('fs'),zlib=require('zlib'),cp=require('child_process');
const nn=v=>String(v||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function ouvrir(chemin){
 const fd=fs.openSync(chemin,'r'),taille=fs.fstatSync(fd).size,lis=(p,n)=>{const b=Buffer.alloc(Math.max(0,Math.min(n,taille-p)));fs.readSync(fd,b,0,b.length,p);return b};
 const h=lis(0,80);if(h.readUInt32LE(0)!==72173914)throw Error('Ce n’est pas un fichier ZIM.');
 const nE=h.readUInt32LE(24),nC=h.readUInt32LE(28),u=k=>Number(h.readBigUInt64LE(k)),pU=u(32),pC=u(48),pM=u(56),fin=u(72)||taille;
 const mimes=lis(pM,8192).toString('latin1').split('\0');mimes.length=Math.max(1,mimes.indexOf(''));
 const tU=lis(pU,nE*8),tC=lis(pC,nC*8),pos=k=>Number(tC.readBigUInt64LE(k*8)),tri=[...Array(nC).keys()].map(pos).sort((a,b)=>a-b),suite=new Map(tri.map((p,i)=>[p,tri[i+1]??fin]));
 function entree(i){const p=Number(tU.readBigUInt64LE(i*8)),b=lis(p,4096),m=b.readUInt16LE(0),r=m===0xffff,d=r?12:16,z=b.indexOf(0,d),y=b.indexOf(0,z+1),url=b.toString('utf8',d,z);return {ns:String.fromCharCode(b[3]),url,titre:b.toString('utf8',z+1,y)||url,vers:r?b.readUInt32LE(8):null,mime:r?null:mimes[m],grappe:r?null:b.readUInt32LE(8),bloc:r?null:b.readUInt32LE(12)}}
 let cle=-1,ouvert=null;
 function contenu(e){if(cle!==e.grappe){const p=pos(e.grappe),b=lis(p,suite.get(p)-p),t=b[0]&15;let d=b.subarray(1);if(t===5)d=zlib.zstdDecompressSync(d);else if(t===4)d=cp.execFileSync('xz',['-dc','--single-stream','--quiet'],{input:d,maxBuffer:1<<30});else if(t>1)throw Error('compression inconnue '+t);const L=b[0]&16?8:4,o=k=>L===8?Number(d.readBigUInt64LE(k*8)):d.readUInt32LE(k*4);cle=e.grappe;ouvert={d,o}}return ouvert.d.subarray(ouvert.o(e.bloc),ouvert.o(e.bloc+1))}
 return {nE,entree,contenu,fermer:()=>fs.closeSync(fd)}}
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',apos:'’',laquo:'«',raquo:'»',eacute:'é',egrave:'è',agrave:'à',ccedil:'ç',ecirc:'ê',oelig:'œ',hellip:'…',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',thinsp:' ',ensp:' '};
const texte=h=>h.replace(/<sup\b[\s\S]*?<\/sup>/gi,'').replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&#x([0-9a-f]+);/gi,(_,c)=>String.fromCodePoint(parseInt(c,16))).replace(/&#(\d+);/g,(_,c)=>String.fromCodePoint(+c)).replace(/&([a-z]+);/gi,(m,c)=>ENT[c]??m).replace(/[\u00a0\u202f\u2009]/g,' ').replace(/\[\s*(?:\d+|note[^\]]*|modifier[^\]]*)\s*\]/gi,'').replace(/\s+/g,' ').replace(/\(\s*[;,]?\s*\)/g,'').replace(/ ([,.])/g,'$1').trim();
// Enlève un bloc et tout son contenu, même imbriqué.
function sansBlocs(h,balise,test){const re=new RegExp('<(/?)'+balise+'\\b([^>]*)>','gi');let s='',p=0,n=0,m;while((m=re.exec(h))){if(n){n+=m[1]?-1:/\/$/.test(m[2])?0:1;if(!n)p=re.lastIndex;continue}if(!m[1]&&test(m[2])){s+=h.slice(p,m.index);n=1}}return n?s:s+h.slice(p)}
const INTERDIT=/\b(?:sexe|sexes|sexuel\w*|sexualite|porno\w*|prostitu\w*|viol|viols|violeur|inceste|pedophil\w*|suicid\w*|automutil\w*|scarific\w*|drogue\w*|cocaine|heroine drogue|cannabis|lsd|torture\w*|decapit\w*|masturb\w*|erotique\w*|preservatif|fellation|anorexie|boulimie|tueur en serie|serial killer|bombe artisanale|explosif\w*|snuff|bdsm|strip tease|casino|poker)\b/;
const CROCHET=/^(?:Catégorie|Catigurìa|Discussion \w+|MediaWiki|Utilisateur|Vikidia|Aide|Modèle|Portail|Fichier|Discussion|MediaWiki|Spécial|Projet|Page principale|Accueil)\s*:|^(?:Accueil|Main Page)$/i;
function resume(html){
 const brut=html,ns=(brut.match(/<body[^>]*\bns-(\d+)/)||[])[1];if(ns&&ns!=='0')return {raison:'page technique ou liste'};
 // Les catégories, en bas de page, disent si l'article est une ébauche, une homonymie ou un sujet à écarter.
 const cat=nn(texte(((brut.match(/id="(?:mw-normal-)?catlinks"[\s\S]*/)||[''])[0]).replace(/<\/li>/g,' ; ').slice(0,6000)));
 if(/\bhomonymies?\b/.test(cat))return {raison:'homonymie'};if(INTERDIT.test(cat))return {raison:'sujet inadapté'};
 if(/homonymie|page d[’']homonymie/i.test((brut.match(/<(?:div|table)[^>]*(?:homonym)[^>]*>/i)||[''])[0]))return {raison:'homonymie'};
 let h=brut.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|figure|audio|video|math|svg)\b[\s\S]*?<\/\1>/gi,'');
 h=sansBlocs(h,'center',()=>true);
 const BAND=/ébauche|abbozzu|(?:tu peux|vous pouvez|n[’']hésite pas)[^.]{0,80}(?:aider|modifier|compléter|améliorer)|cet article (?:est à|doit être|manque|a besoin)|pour plus de détails|article (?:connexe|principal)|page d[’']aide/i;
 const eb=/\bebauches?\b/.test(cat)||/(?:article|cet article|page)[^<]{0,60}\bébauche\b|class="[^"]*ebauche/i.test(h);
 h=sansBlocs(h,'table',()=>true);h=sansBlocs(h,'div',a=>/infobox|bandeau|navbox|homonym|hatnote|thumb|toc|ebauche|noprint|metadata|messagebox|catlinks/i.test(a));
 const a=h.search(/<h2\b/i),tete=a>0?h.slice(0,a):h,P=[...tete.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].filter(m=>!/class="external text"[^>]*(?:action=edit|veaction)/.test(m[1])).map(m=>texte(m[1])).filter(p=>p.length>25&&!(p.length<260&&BAND.test(p)));
 let t='';for(const p of P){if(t&&t.length+p.length>620)break;t+=(t?' ':'')+p}
 if(t.length>620){const c=t.slice(0,620);t=c.slice(0,Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '))+1)}
 if(/peut désigner|peut faire référence|a plusieurs (?:sens|significations)/i.test(t.slice(0,160)))return {raison:'homonymie'};
 if(t.length<110)return {raison:'trop court'};if(!/[.!?…»]$/.test(t))return {raison:'phrase coupée'};
 return {t,eb}}
function extraire(chemin,trace=()=>{}){
 const z=ouvrir(chemin),A=[],vus=new Map(),R=[],bilan={gardés:0};const non=r=>{bilan[r]=(bilan[r]||0)+1};const E=[];
 for(let i=0;i<z.nE;i++){const e=z.entree(i);e.i=i;if(e.ns==='A'||e.ns==='C'){if(e.vers!==null)R.push(e);else if(/^text\/html/.test(e.mime||''))E.push(e)}}
 E.sort((a,b)=>a.grappe-b.grappe||a.bloc-b.bloc);let n=0;
 for(const e of E){if(++n%2000===0)trace(n+' / '+E.length);const titre=e.titre.replace(/_/g,' ').trim();if(CROCHET.test(titre)||/^(?:\d{1,4}|Années? \d+|Liste (?:de|des) .*)$/i.test(titre)){non('page technique ou liste');continue}
  if(INTERDIT.test(nn(titre))){non('sujet inadapté');continue}let r;try{r=resume(z.contenu(e).toString('utf8'))}catch(x){non('illisible');continue}
  if(r.raison){non(r.raison);continue}if(INTERDIT.test(nn(r.t))){non('sujet inadapté');continue}if(r.eb&&r.t.length<180){non('ébauche');continue}
  vus.set(e.i,A.length);A.push([titre,r.t]);bilan.gardés++}
 const red={},titres=new Set(A.map(a=>nn(a[0])));for(const e of R){let v=e.vers,k=0;while(k++<4&&!vus.has(v)){const s=z.entree(v);if(s.vers===null)break;v=s.vers}const c=nn(e.titre);if(vus.has(v)&&c&&!titres.has(c)&&!INTERDIT.test(c))red[c]=vus.get(v)}
 z.fermer();return {source:'Vikidia, l’encyclopédie des 8-13 ans',licence:'CC BY-SA 3.0',adresse:'https://fr.vikidia.org',articles:A,redirections:red,bilan}}
module.exports={extraire,resume,nn};
if(require.main===module){const [src,dst='vikidia-fiches.json']=process.argv.slice(2);if(!src){console.error('Usage : node vikidia-extraire.cjs fichier.zim [sortie.json]');process.exit(1)}const r=extraire(src,t=>process.stderr.write('\r'+t));fs.writeFileSync(dst,JSON.stringify(r));console.log('\n',r.bilan,Object.keys(r.redirections).length+' autres noms',(fs.statSync(dst).size/1e6).toFixed(1)+' Mo → '+dst)}
